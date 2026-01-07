
export interface User {
  id: string;
  name: string;
  email: string;
  color: string;
}

export interface DocumentMetadata {
  id: string;
  title: string;
  updatedAt: number;
  ownerId: string;
}

export interface DocumentContent extends DocumentMetadata {
  content: string; // HTML or JSON from Editor
  version: number;
}

export enum SyncMessageType {
  UPDATE = 'UPDATE',
  CURSOR = 'CURSOR',
  JOIN = 'JOIN',
  LEAVE = 'LEAVE'
}

export interface SyncMessage {
  type: SyncMessageType;
  documentId: string;
  userId: string;
  payload: any;
  timestamp: number;
}
