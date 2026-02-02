export interface Message {
  id: number;
  content: string;
  projectId: number;
  userId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateMessageRequest {
  content: string;
  projectId: number;
}
