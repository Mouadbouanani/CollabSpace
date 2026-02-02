export interface Notification {
  id: number;
  type: string;
  message: string;
  relatedId?: number;
  read: boolean;
  createdAt: Date;
}

export interface CreateNotificationRequest {
  type: string;
  message: string;
  relatedId?: number;
  userId: number;
}