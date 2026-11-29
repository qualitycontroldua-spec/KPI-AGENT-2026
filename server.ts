import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_CCM_FOLDER_ID = '1ngjLU_YbcBndght2gbmoX7Zx_jVC9DAT';
const FOLDER_ID_PATTERN = /^[A-Za-z0-9_-]{10,80}$/;

interface RawDriveEntry {
  kind: 'folder' | 'file';
  id: string;
  name: string;
}

interface CcmRawDriveFile {
  monthFolderName: string;
  monthFolderId: string;
  category: 'KONSELING' | 'VERIFIKASI';
  subFolderName: string;
  subFolderId: string;
  fileId: string;
  fileName: string;
}

interface CcmDriveCacheEntry {
  fetchedAt: string;
  fetchedAtMs: number;
  rootFolderId: string;
  monthsDiscovered: { id: string; name: string }[];
  entries: CcmRawDriveFile[];
}

const ccmCache = new Map<string, CcmDriveCacheEntry>();
const CACHE_TTL_MS = 20_000;

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function parseEmbeddedFolderViewHtml(html: string): RawDriveEntry[] {
  const entries: RawDriveEntry[] = [];
  const regex =
    /href="https:\/\/drive\.google\.com\/(drive\/folders|file\/d)\/([A-Za-z0-9_-]+)[^"]*"[^>]*>[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const kind = match[1].includes('folders') ? 'folder' : 'file';
    const id = match[2];
    const name = decodeHtmlEntities(match[3]).trim();
    if (id && name) {
      entries.push({ kind, id, name });
    }
  }
  return entries;
}

async function fetchDriveFolderEntries(folderId: string): Promise<RawDriveEntry[]> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`;
  const response = await fetch(url, {
    headers: {
      'User-Agent': 'ActivityQC2Dashboard/1.0',
    },
  });
  if (!response.ok) {
    throw new Error(`Google Drive folder HTTP ${response.status}`);
  }
  const html = await response.text();
  return parseEmbeddedFolderViewHtml(html);
}

function inferCcmCategory(folderName: string): 'KONSELING' | 'VERIFIKASI' {
  const upper = folderName.toUpperCase();
  if (upper.includes('VERIF')) return 'VERIFIKASI';
  return 'KONSELING';
}

async function scanCcmDriveFolder(rootFolderId: string): Promise<CcmDriveCacheEntry> {
  const rootItems = await fetchDriveFolderEntries(rootFolderId);
  const monthFolders = rootItems.filter((item) => item.kind === 'folder');

  const monthResults = await Promise.all(
    monthFolders.map(async (monthFolder) => {
      const children = await fetchDriveFolderEntries(monthFolder.id);
      const subFolders = children.filter((c) => c.kind === 'folder');
      const directFiles = children.filter((c) => c.kind === 'file');

      const records: CcmRawDriveFile[] = [];

      for (const file of directFiles) {
        records.push({
          monthFolderName: monthFolder.name,
          monthFolderId: monthFolder.id,
          category: inferCcmCategory(file.name),
          subFolderName: monthFolder.name,
          subFolderId: monthFolder.id,
          fileId: file.id,
          fileName: file.name,
        });
      }

      const subFilesArrays = await Promise.all(
        subFolders.map(async (subFolder) => {
          const files = await fetchDriveFolderEntries(subFolder.id);
          const category = inferCcmCategory(subFolder.name);
          return files
            .filter((f) => f.kind === 'file')
            .map((file) => ({
              monthFolderName: monthFolder.name,
              monthFolderId: monthFolder.id,
              category,
              subFolderName: subFolder.name,
              subFolderId: subFolder.id,
              fileId: file.id,
              fileName: file.name,
            }));
        })
      );

      for (const arr of subFilesArrays) {
        records.push(...arr);
      }

      return records;
    })
  );

  return {
    fetchedAt: new Date().toISOString(),
    fetchedAtMs: Date.now(),
    rootFolderId,
    monthsDiscovered: monthFolders.map((m) => ({ id: m.id, name: m.name })),
    entries: monthResults.flat(),
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  app.get('/api/ccm-drive', async (req, res) => {
    const rawFolderId =
      typeof req.query.folderId === 'string' && req.query.folderId.trim()
        ? req.query.folderId.trim()
        : DEFAULT_CCM_FOLDER_ID;

    if (!FOLDER_ID_PATTERN.test(rawFolderId)) {
      res.status(400).json({ error: 'ID folder Google Drive tidak valid.' });
      return;
    }

    const forceRefresh = req.query.refresh === '1';
    const cached = ccmCache.get(rawFolderId);
    if (!forceRefresh && cached && Date.now() - cached.fetchedAtMs < CACHE_TTL_MS) {
      res.json({
        rootFolderId: cached.rootFolderId,
        fetchedAt: cached.fetchedAt,
        monthsDiscovered: cached.monthsDiscovered,
        entries: cached.entries,
        source: 'live-drive-cache',
      });
      return;
    }

    try {
      const scanned = await scanCcmDriveFolder(rawFolderId);
      ccmCache.set(rawFolderId, scanned);
      res.json({
        rootFolderId: scanned.rootFolderId,
        fetchedAt: scanned.fetchedAt,
        monthsDiscovered: scanned.monthsDiscovered,
        entries: scanned.entries,
        source: 'live-drive',
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gagal membaca folder Google Drive CCM.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
