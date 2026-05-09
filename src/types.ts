export type Note = {
  id: string;
  title: string;
  subject: string;
  fileUrl: string;
  fileName: string;
  uploaderName: string;
  uploaderId: string;
  uploadDate: number;
  likesCount: number;
  searchKeywords: string[];
};

export type Comment = {
  id: string;
  content: string;
  authorName: string;
  authorId: string;
  createdAt: number;
};
