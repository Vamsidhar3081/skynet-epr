import type { PersonListItem, EPRRecord, EPRSummary } from '../types';

const BASE = '/api';

export interface RequestSession {
  userId?: string;
  userRole?: string;
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  session?: RequestSession
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string> ?? {}),
  };
  if (session?.userId) headers['x-user-id'] = session.userId;
  if (session?.userRole) headers['x-user-role'] = session.userRole;

  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Request failed' }));
    throw new Error((err as { error?: string }).error ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getPeople(
    params?: { role?: string; search?: string },
    session?: RequestSession
  ): Promise<PersonListItem[]> {
    const qs = new URLSearchParams();
    if (params?.role) qs.set('role', params.role);
    if (params?.search) qs.set('search', params.search);
    const query = qs.toString() ? `?${qs}` : '';
    return request<PersonListItem[]>(`/people${query}`, {}, session);
  },

  getEPRs(personId: string, session?: RequestSession): Promise<EPRRecord[]> {
    return request<EPRRecord[]>(`/epr?personId=${encodeURIComponent(personId)}`, {}, session);
  },

  getEPR(id: string, session?: RequestSession): Promise<EPRRecord> {
    return request<EPRRecord>(`/epr/${encodeURIComponent(id)}`, {}, session);
  },

  createEPR(body: Record<string, unknown>, session?: RequestSession): Promise<EPRRecord> {
    return request<EPRRecord>('/epr', { method: 'POST', body: JSON.stringify(body) }, session);
  },

  updateEPR(
    id: string,
    body: Record<string, unknown>,
    session?: RequestSession
  ): Promise<EPRRecord> {
    return request<EPRRecord>(
      `/epr/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(body) },
      session
    );
  },

  getSummary(personId: string, session?: RequestSession): Promise<EPRSummary> {
    return request<EPRSummary>(`/epr/summary/${encodeURIComponent(personId)}`, {}, session);
  },

  assistRemarks(
    ratings: {
      overallRating: number;
      technicalSkillsRating: number;
      nonTechnicalSkillsRating: number;
    },
    session?: RequestSession
  ): Promise<{ suggestedRemarks: string }> {
    return request<{ suggestedRemarks: string }>(
      '/epr/assist',
      { method: 'POST', body: JSON.stringify(ratings) },
      session
    );
  },
};
