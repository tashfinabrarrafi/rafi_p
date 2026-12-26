import type {CmsData} from '../data/cmsTypes';

export interface AuthStatus {
  configured: boolean;
  envOverride: boolean;
  authenticated: boolean;
  username: string | null;
}

export interface UploadResult {
  url: string;
  fileName: string;
  size: number;
  mime: string;
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const json = (await res.json()) as {error?: string};
    return json.error || fallback;
  } catch {
    return fallback;
  }
}

export async function getAuthStatus(token: string | null): Promise<AuthStatus> {
  const res = await fetch('/api/admin/auth/status', {
    cache: 'no-store',
    headers: token ? {Authorization: `Bearer ${token}`} : undefined,
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not verify admin status.'));
  }
  return (await res.json()) as AuthStatus;
}

export async function setupAdmin(
  username: string,
  password: string,
): Promise<{token: string; username: string}> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Setup failed.'));
  }
  return (await res.json()) as {token: string; username: string};
}

export async function loginAdmin(
  username: string,
  password: string,
): Promise<{token: string; username: string}> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({username, password}),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Sign in failed.'));
  }
  return (await res.json()) as {token: string; username: string};
}

export async function logoutAdmin(token: string | null): Promise<void> {
  if (!token) return;
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`},
  }).catch(() => {});
}

export async function updateCredentials(
  token: string,
  payload: {currentPassword: string; newUsername: string; newPassword?: string},
): Promise<{token: string; username: string}> {
  const res = await fetch('/api/admin/auth/credentials', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not update credentials.'));
  }
  return (await res.json()) as {token: string; username: string};
}

export async function saveCmsData(
  token: string,
  data: CmsData,
): Promise<CmsData> {
  const res = await fetch('/api/admin/cms', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({data}),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to save changes.'));
  }
  const json = (await res.json()) as {data: CmsData};
  return json.data;
}

export async function resetCmsData(token: string): Promise<void> {
  const res = await fetch('/api/admin/cms/reset', {
    method: 'POST',
    headers: {Authorization: `Bearer ${token}`},
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Failed to reset content.'));
  }
}

export async function uploadMediaFile(
  token: string,
  file: File,
): Promise<UploadResult> {
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': file.type || 'application/octet-stream',
      'X-File-Name': encodeURIComponent(file.name),
    },
    body: file,
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Upload failed.'));
  }
  return (await res.json()) as UploadResult;
}

export type InquirySource = 'lets-talk' | 'contact';

export interface InquiryItem {
  id: string;
  source: InquirySource;
  name: string;
  contact: string;
  subject: string;
  message: string;
  read: boolean;
  archived: boolean;
  createdAt: string;
}

export interface InquiriesResponse {
  items: InquiryItem[];
  unreadCount: number;
}

export async function submitInquiry(payload: {
  source: InquirySource;
  name: string;
  contact: string;
  subject?: string;
  message: string;
}): Promise<void> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not send message. Please try again.'));
  }
}

export async function fetchInquiries(token: string): Promise<InquiriesResponse> {
  const res = await fetch('/api/admin/inquiries', {
    cache: 'no-store',
    headers: {Authorization: `Bearer ${token}`},
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not load messages.'));
  }
  return (await res.json()) as InquiriesResponse;
}

export async function updateInquiry(
  token: string,
  id: string,
  patch: {read?: boolean; archived?: boolean},
): Promise<{item: InquiryItem; unreadCount: number}> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not update message.'));
  }
  return (await res.json()) as {item: InquiryItem; unreadCount: number};
}

export async function deleteInquiry(
  token: string,
  id: string,
): Promise<{ok: boolean; unreadCount: number}> {
  const res = await fetch(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {Authorization: `Bearer ${token}`},
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not delete message.'));
  }
  return (await res.json()) as {ok: boolean; unreadCount: number};
}
