export type ProjectStatus = 'PENDING' | 'BUILDING' | 'DEPLOYING' | 'READY' | 'FAILED';

export interface Project {
  id: string;
  name: string;
  repoUrl: string;
  status: ProjectStatus;
  url?: string;
  error?: string;
  port?: number;
}

export interface CreateProjectInput {
  name: string;
  repoUrl: string;
  port?: number;
}
