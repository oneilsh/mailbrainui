export type Priority = 'low' | 'normal' | 'high';
export type Action = 'none' | 'flag' | 'mark_read' | 'move';
export type DecisionStatus = 'pending' | 'applied' | 'rejected' | 'auto_approved';

export interface Message {
  id: string;
  account: string;
  sender: string;
  subject: string;
  snippet: string;
  body?: string;
  tags: string[];
  priority: Priority;
  date: string;
  isRead: boolean;
  isFlagged: boolean;
  mailbox: string;
  threadId?: string;
}

export interface Decision {
  id: string;
  messageId: string;
  proposedAction: Action;
  targetMailbox?: string;
  confidence: number;
  ruleName: string;
  reason: string;
  status: DecisionStatus;
  decidedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actionsTaken?: string[];
  timestamp: string;
}
