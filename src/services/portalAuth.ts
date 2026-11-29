export interface VerifiedAgentIdentity {
  key: string;
  perner: string;
  nik: string;
  nama: string;
  tl: string;
  posisi: string;
}

export type PortalSession =
  | {
      role: 'agent';
      token: string;
      agent: VerifiedAgentIdentity;
      usingCustomPassword: boolean;
    }
  | {
      role: 'non-agent';
      token: string;
    };

export function detectInitialPortalTab(): 'agent' | 'non-agent' {
  if (typeof window === 'undefined') return 'agent';
  try {
    const params = new URLSearchParams(window.location.search);
    const portal = (params.get('portal') ?? params.get('role') ?? '')
      .trim()
      .toLowerCase();
    if (portal === 'non-agent' || portal === 'admin' || portal === 'viewer') {
      return 'non-agent';
    }
    if (portal === 'agent') {
      return 'agent';
    }
  } catch {
    // Ignore URL parsing errors
  }
  return 'agent';
}

export async function loginAgentWithPerner(
  identifier: string,
  password: string
): Promise<Extract<PortalSession, { role: 'agent' }>> {
  const res = await fetch('/api/auth/agent-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    role?: string;
    agent?: VerifiedAgentIdentity;
    usingCustomPassword?: boolean;
    error?: string;
  };

  if (!res.ok || !data.token || data.role !== 'agent' || !data.agent) {
    throw new Error(
      data.error ?? 'Gagal masuk ke portal agent. Periksa PERNER/NIK dan password Anda.'
    );
  }

  return {
    role: 'agent',
    token: data.token,
    agent: data.agent,
    usingCustomPassword: Boolean(data.usingCustomPassword),
  };
}

export async function changeAgentPassword(
  token: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const res = await fetch('/api/auth/agent-change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };

  if (!res.ok || !data.ok) {
    throw new Error(data.error ?? 'Gagal memperbarui password agent.');
  }
}

export async function enterNonAgentPortal(): Promise<
  Extract<PortalSession, { role: 'non-agent' }>
> {
  const res = await fetch('/api/auth/non-agent-enter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  const data = (await res.json().catch(() => ({}))) as {
    token?: string;
    role?: string;
    error?: string;
  };

  if (!res.ok || !data.token || data.role !== 'non-agent') {
    throw new Error(
      data.error ?? 'Gagal membuka sesi Non-Agent. Silakan coba lagi.'
    );
  }

  return {
    role: 'non-agent',
    token: data.token,
  };
}
