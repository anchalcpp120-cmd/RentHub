export interface CommentModel {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
  replies?: ReplyModel[];
}

export interface ReplyModel {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}
