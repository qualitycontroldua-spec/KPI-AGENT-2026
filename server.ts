import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_CCM_FOLDER_ID = '1ngjLU_YbcBndght2gbmoX7Zx_jVC9DAT';
const FOLDER_ID_PATTERN = /^[A-Za-z0-9_-]{10,80}$/;

const SESSION_SIGNING_KEY =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

// Precomputed salted scrypt digest fallback when AGENT_DEFAULT_PASSCODE env var is unset
const DEFAULT_AGENT_PASSCODE_SCRYPT_HASH =
  'fa86e7e1b9daf2c33683f8d0aaa1f2cf:dbeb6e97fbd860a8c404f1f2dc3fcd9be13f7935d368915b9a01ceee48fb83753cab62c0c1f1b1f814bfddd31ced03c6becd4b79cebf93319d0fd22ad7823268';

const customAgentPasswordHashes = new Map<string, string>();

interface AgentDirectoryRecord {
  key: string;
  perner: string;
  nik: string;
  nama: string;
  tl: string;
  posisi: string;
}

interface AgentDirectoryCache {
  fetchedAtMs: number;
  records: AgentDirectoryRecord[];
}

let agentDirectoryCache: AgentDirectoryCache | null = null;
const AGENT_DIRECTORY_TTL_MS = 5 * 60 * 1000;

interface SessionTokenPayload {
  role: 'agent' | 'non-agent';
  agent?: {
    key: string;
    perner: string;
    nik: string;
    nama: string;
    tl: string;
    posisi: string;
  };
  iat: number;
  exp: number;
}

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

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, hexHash] = parts;
  if (!salt || !hexHash) return false;
  try {
    const expected = Buffer.from(hexHash, 'hex');
    const actual = crypto.scryptSync(password, salt, 64);
    if (expected.length !== actual.length) return false;
    return crypto.timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}

function verifyAgentPasscode(agentKey: string, candidate: string): boolean {
  const customHash = customAgentPasswordHashes.get(agentKey);
  if (customHash) {
    return verifyScryptHash(candidate, customHash);
  }

  const envPasscode = process.env.AGENT_DEFAULT_PASSCODE?.trim();
  if (envPasscode) {
    const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
    const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
    return crypto.timingSafeEqual(expectedDigest, candidateDigest);
  }

  return verifyScryptHash(candidate, DEFAULT_AGENT_PASSCODE_SCRYPT_HASH);
}

function signSessionToken(payload: Omit<SessionTokenPayload, 'iat' | 'exp'>): string {
  const now = Date.now();
  const fullPayload: SessionTokenPayload = {
    ...payload,
    iat: now,
    exp: now + 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySessionToken(token: string): SessionTokenPayload | null {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const encoded = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SIGNING_KEY)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (parsed.role !== 'agent' && parsed.role !== 'non-agent') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function normalizeIdCode(raw: string | undefined): string {
  if (!raw) return '';
  let cleaned = raw.trim().replace(/^[‘’'`]+/, '');
  if (!cleaned || cleaned === '-' || cleaned === '—') return '';
  if (/^\d+\.0+$/.test(cleaned)) {
    cleaned = cleaned.replace(/\.0+$/, '');
  }
  const alnum = cleaned.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return alnum.length >= 3 ? alnum : '';
}

function normalizeNameKey(raw: string | undefined): string {
  if (!raw) return '';
  return raw
    .toLowerCase()
    .replace(/[.,/\\()[\]{}'"`_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cur += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n') {
      row.push(cur);
      rows.push(row);
      row = [];
      cur = '';
    } else if (ch !== '\r') {
      cur += ch;
    }
  }
  if (cur.length > 0 || row.length > 0) {
    row.push(cur);
    rows.push(row);
  }
  return rows;
}

async function fetchPublicCsvRows(url: string): Promise<string[][]> {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'ActivityQC2Dashboard/1.0' },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const txt = await res.text();
  if (txt.trimStart().startsWith('<!DOCTYPE') || txt.trimStart().startsWith('<html')) {
    throw new Error('Sheet is private');
  }
  return parseCsvRows(txt);
}

async function loadAgentDirectory(force = false): Promise<AgentDirectoryRecord[]> {
  if (
    !force &&
    agentDirectoryCache &&
    Date.now() - agentDirectoryCache.fetchedAtMs < AGENT_DIRECTORY_TTL_MS &&
    agentDirectoryCache.records.length > 0
  ) {
    return agentDirectoryCache.records;
  }

  const byId = new Map<string, AgentDirectoryRecord>();
  const byName = new Map<string, AgentDirectoryRecord>();
  const records: AgentDirectoryRecord[] = [];

  const upsert = (
    namaRaw: string,
    pernerRaw?: string,
    nikRaw?: string,
    tlRaw?: string,
    posisiRaw?: string
  ) => {
    const nama = namaRaw.trim();
    const nameKey = normalizeNameKey(nama);
    const perner = normalizeIdCode(pernerRaw);
    const nik = normalizeIdCode(nikRaw);
    if (!nameKey || (!perner && !nik)) return;

    let rec =
      (perner ? byId.get(perner) : undefined) ??
      (nik ? byId.get(nik) : undefined) ??
      byName.get(nameKey);

    if (!rec) {
      rec = {
        key: `name:${nameKey}`,
        perner,
        nik,
        nama,
        tl: (tlRaw ?? '').trim(),
        posisi: (posisiRaw ?? '').trim(),
      };
      records.push(rec);
    }

    if (perner && !rec.perner) rec.perner = perner;
    if (nik && !rec.nik) rec.nik = nik;
    if (tlRaw && tlRaw.trim() && !rec.tl) rec.tl = tlRaw.trim();
    if (posisiRaw && posisiRaw.trim() && !rec.posisi) rec.posisi = posisiRaw.trim();

    if (rec.perner) byId.set(rec.perner, rec);
    if (rec.nik) byId.set(rec.nik, rec);
    byName.set(nameKey, rec);
  };

  const sources = [
    {
      name: 'Detail Cuti',
      url: 'https://docs.google.com/spreadsheets/d/13IRW5MLIagDZKYAruMdlGzMHu6N1KYJA/export?format=csv&gid=1701023135',
      kind: 'cuti' as const,
    },
    {
      name: 'SDM NIK',
      url: 'https://docs.google.com/spreadsheets/d/1d1PMybZplnvWIfOFfmxlPyQlNavgiCQy/export?format=csv&gid=1862247167',
      kind: 'sdm' as const,
    },
    {
      name: 'Absen Nov',
      url: 'https://docs.google.com/spreadsheets/d/1E8L5_B6SmeZzMlxdbY0G1I730W3IofWD/export?format=csv&gid=1997704431',
      kind: 'absen' as const,
    },
    {
      name: 'KPI Support',
      url: 'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out:csv&sheet=KPI_SUPPORT',
      kind: 'kpi' as const,
    },
    {
      name: 'KPI QAD',
      url: 'https://docs.google.com/spreadsheets/d/1qtnMvVCgYUBPmG95Z_SaoH6zBesub4FqHbcNOIqwdGM/gviz/tq?tqx=out:csv&sheet=KPI_QAD',
      kind: 'kpi' as const,
    },
  ];

  const settled = await Promise.allSettled(
    sources.map(async (src) => ({ src, rows: await fetchPublicCsvRows(src.url) }))
  );

  for (const item of settled) {
    if (item.status !== 'fulfilled') continue;
    const { src, rows } = item.value;
    if (rows.length < 2) continue;

    // Locate header row (some sheets have a title row first)
    let headerIdx = 0;
    for (let r = 0; r < Math.min(8, rows.length); r++) {
      const upper = rows[r].map((c) => c.trim().toUpperCase());
      if (upper.includes('NAMA') || upper.includes('NAMA LENGKAP')) {
        headerIdx = r;
        break;
      }
    }

    const headers = rows[headerIdx].map((h) => h.trim().toUpperCase());
    let namaIdx = headers.findIndex((h) => h === 'NAMA' || h === 'NAMA LENGKAP');
    let pernerIdx = headers.findIndex((h) => h === 'PERNER');
    let nikIdx = headers.findIndex((h) => h === 'NIK' || h.includes('NIK'));
    const tlIdx = headers.findIndex((h) => h === 'TL' || h === 'ATASAN');
    const posisiIdx = headers.findIndex(
      (h) => h === 'JABATAN' || h === 'POSISI' || h === 'NAMA POSISI'
    );

    if (src.kind === 'sdm') {
      if (nikIdx === -1) nikIdx = 1;
      if (namaIdx === -1) namaIdx = 2;
    }

    if (namaIdx === -1 && pernerIdx === -1 && nikIdx === -1) continue;

    for (let r = headerIdx + 1; r < rows.length; r++) {
      const cols = rows[r];
      const nama = namaIdx >= 0 ? (cols[namaIdx] ?? '').trim() : '';
      const perner = pernerIdx >= 0 ? cols[pernerIdx] : '';
      const nik = nikIdx >= 0 ? cols[nikIdx] : '';
      const tl = tlIdx >= 0 ? cols[tlIdx] : '';
      const posisi =
        posisiIdx >= 0
          ? cols[posisiIdx]
          : src.kind === 'kpi'
            ? src.name.replace('KPI ', '')
            : '';

      if (!nama || /^(TOTAL|RATA|JUMLAH|NO)$/i.test(nama)) continue;
      upsert(nama, perner, nik, tl, posisi);
    }
  }

  if (records.length > 0) {
    agentDirectoryCache = {
      fetchedAtMs: Date.now(),
      records,
    };
  }

  return records;
}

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

  app.use(express.json({ limit: '64kb' }));

  app.post('/api/auth/agent-login', async (req, res) => {
    const rawIdentifier =
      typeof req.body?.identifier === 'string' ? req.body.identifier : '';
    const rawPassword =
      typeof req.body?.password === 'string' ? req.body.password : '';

    const normalizedId = normalizeIdCode(rawIdentifier);
    if (!normalizedId) {
      res.status(400).json({
        error: 'Masukkan PERNER atau NIK Anda yang valid.',
      });
      return;
    }

    if (!rawPassword.trim()) {
      res.status(400).json({
        error: 'Masukkan password akun agent Anda.',
      });
      return;
    }

    try {
      const directory = await loadAgentDirectory();
      if (directory.length === 0) {
        res.status(503).json({
          error:
            'Direktori PERNER/NIK sedang disinkronkan dari Google Sheets. Silakan coba lagi sebentar.',
        });
        return;
      }

      const matched = directory.find(
        (rec) => rec.perner === normalizedId || rec.nik === normalizedId
      );

      if (!matched) {
        res.status(401).json({
          error:
            'PERNER atau NIK tidak ditemukan di database QC2. Pastikan nomor yang dimasukkan sudah benar.',
        });
        return;
      }

      if (!verifyAgentPasscode(matched.key, rawPassword.trim())) {
        res.status(401).json({
          error: 'Password tidak sesuai. Periksa kembali password Anda.',
        });
        return;
      }

      const token = signSessionToken({
        role: 'agent',
        agent: matched,
      });

      res.json({
        token,
        role: 'agent',
        agent: matched,
        usingCustomPassword: customAgentPasswordHashes.has(matched.key),
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memverifikasi login agent.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/auth/agent-change-password', (req, res) => {
    const authHeader = req.headers.authorization ?? '';
    const bearer = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const session = bearer ? verifySessionToken(bearer) : null;

    if (!session || session.role !== 'agent' || !session.agent) {
      res.status(401).json({ error: 'Sesi agent tidak valid atau telah berakhir.' });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword.trim() : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword.trim() : '';

    if (!currentPassword || !verifyAgentPasscode(session.agent.key, currentPassword)) {
      res.status(401).json({ error: 'Password saat ini tidak sesuai.' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ error: 'Password baru minimal 6 karakter.' });
      return;
    }

    customAgentPasswordHashes.set(session.agent.key, hashPasswordScrypt(newPassword));
    res.json({ ok: true });
  });

  app.post('/api/auth/non-agent-enter', (_req, res) => {
    const token = signSessionToken({
      role: 'non-agent',
    });
    res.json({
      token,
      role: 'non-agent',
    });
  });

  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization ?? '';
    const bearer = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : '';
    const session = bearer ? verifySessionToken(bearer) : null;
    if (!session) {
      res.status(401).json({ error: 'Sesi tidak ditemukan atau sudah berakhir.' });
      return;
    }
    res.json({
      role: session.role,
      agent: session.agent ?? null,
    });
  });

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

