export interface Project {
  progress: number;
  id: number;
  name: string;
  description: string;
  ownerId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
}

export interface ProjectMember {
  id: number;
  projectId: number;
  userId: number;
  role: string;
}
