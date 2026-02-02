export interface Task {
  id: number;
  title: string;
  description: string;
  projectId: number;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  createdBy: number;
  assignedTo?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTaskRequest {
  title: string;
  description: string;
  projectId: number;
  status?: string;
  assignedTo?: number;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string;
  status?: string;
  assignedTo?: number;
}
