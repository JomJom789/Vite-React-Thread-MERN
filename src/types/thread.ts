
export type ThreadStatus = 'pending' | 'approved' | 'rejected';

export interface ThreadComment {
  id: string;
  content: string;
  author: string;
  email: string;
  createdAt: string;
  imageUrl?: string;
  parentId?: string;
  replies?: ThreadComment[];
}

export interface Thread {
  id: string;
  content: string;
  imageUrl: string;
  status: ThreadStatus;
  createdAt: string;
  author: string;
  email: string;
  pinned?: boolean;
  comments: ThreadComment[];
}
