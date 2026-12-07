import type { CreateProjectRequest, Project, ProjectsApi } from '../types/project';
import { ApiError } from './errors';

const BASE = '/api';

/** Calls the API and returns the parsed JSON, or throws an ApiError. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new ApiError(res.status, text || res.statusText);
  }
  return res.json() as Promise<T>;
}

export const httpApi: ProjectsApi = {
  /** Sends the project creation request to the API. */
  createProject: (input: CreateProjectRequest) =>
    request<Project>('/projects', { method: 'POST', body: JSON.stringify(input) }),
  /** Fetches the current state of a project by its id. */
  getProject: (id: string) => request<Project>(`/projects/${encodeURIComponent(id)}`),
};
