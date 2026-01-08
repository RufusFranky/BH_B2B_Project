export type ApiUser = {
  id: string;
  email: string;
  role: 'ADMIN' | 'DEALER';
  firstName: string;
  lastName: string;
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE';
  forcePasswordChange?: boolean;
};

async function apiFetch(path: string, options: RequestInit = {}) {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    credentials: 'include'
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || 'Request failed') as any;
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (payload: { email: string; password: string; role: 'DEALER' | 'ADMIN' }) =>
    apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => apiFetch('/auth/logout', { method: 'POST' }),
  me: () => apiFetch('/auth/me'),
  forgotPassword: (payload: { email: string }) => apiFetch('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload: { token: string; newPassword: string }) => apiFetch('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  changePassword: (payload: { currentPassword: string; newPassword: string; confirmPassword: string }) =>
    apiFetch('/auth/change-password', { method: 'POST', body: JSON.stringify(payload) }),

  adminDealers: () => apiFetch('/admin/dealers'),
  adminCreateDealer: (payload: any) => apiFetch('/admin/dealers', { method: 'POST', body: JSON.stringify(payload) }),
  adminSetDealerStatus: (id: string, status: string) => apiFetch(`/admin/dealers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
};
