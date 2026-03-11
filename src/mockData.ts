import { Message, Decision, ChatMessage } from './types';

export const mockMessages: Message[] = [
  {
    id: '1',
    account: 'gmail.com',
    sender: 'Melissa Haendel',
    subject: 'Project Kickoff',
    snippet: 'Hi team, looking forward to our kickoff meeting tomorrow at 10 AM...',
    body: 'Hi team,\n\nLooking forward to our kickoff meeting tomorrow at 10 AM. We will be discussing the initial architecture and the local-first approach.\n\nBest,\nMelissa',
    tags: ['work', 'project-x'],
    priority: 'high',
    date: '2026-03-10T10:00:00Z',
    isRead: false,
    isFlagged: false,
    mailbox: 'INBOX',
    threadId: 't1'
  },
  {
    id: '1-1',
    account: 'gmail.com',
    sender: 'You',
    subject: 'Re: Project Kickoff',
    snippet: 'Sounds great! I will be there.',
    body: 'Sounds great! I will be there. I have some thoughts on the SQLite WAL mode we should discuss.',
    tags: ['work'],
    priority: 'normal',
    date: '2026-03-10T10:15:00Z',
    isRead: true,
    isFlagged: false,
    mailbox: 'Sent',
    threadId: 't1'
  },
  {
    id: '1-2',
    account: 'gmail.com',
    sender: 'Melissa Haendel',
    subject: 'Re: Project Kickoff',
    snippet: 'Perfect. See you then.',
    body: 'Perfect. See you then.',
    tags: ['work'],
    priority: 'normal',
    date: '2026-03-10T10:30:00Z',
    isRead: true,
    isFlagged: false,
    mailbox: 'INBOX',
    threadId: 't1'
  },
  {
    id: '2',
    account: 'exchange.com',
    sender: 'Finance Dept',
    subject: '↩ Invoice #4521',
    snippet: 'Your invoice for the last month is now available for review...',
    body: 'Dear user,\n\nYour invoice for the last month is now available for review in the portal.\n\nRegards,\nFinance',
    tags: ['finance'],
    priority: 'normal',
    date: '2026-03-11T08:30:00Z',
    isRead: true,
    isFlagged: false,
    mailbox: 'INBOX',
  },
  {
    id: '3',
    account: 'gmail.com',
    sender: 'Newsletter',
    subject: 'Weekly Tech Roundup',
    snippet: 'This week in tech: Gemma 3 is here, local LLMs are taking over...',
    body: 'Welcome to your weekly tech roundup. Today we cover the release of Gemma 3 and how it changes local inference.',
    tags: ['newsletter', 'reading'],
    priority: 'low',
    date: '2026-03-11T09:00:00Z',
    isRead: false,
    isFlagged: false,
    mailbox: 'INBOX',
  }
];

export const mockDecisions: Decision[] = [
  {
    id: 'd1',
    messageId: '1',
    proposedAction: 'flag',
    confidence: 95,
    ruleName: 'High Priority Sender',
    reason: 'Sender Melissa Haendel is marked as a key collaborator.',
    status: 'pending',
    decidedAt: '2026-03-11T10:05:00Z',
  },
  {
    id: 'd2',
    messageId: '2',
    proposedAction: 'move',
    targetMailbox: 'Finance',
    confidence: 88,
    ruleName: 'Finance Auto-Sort',
    reason: 'Subject contains "Invoice" and sender is from Finance Dept.',
    status: 'pending',
    decidedAt: '2026-03-11T10:06:00Z',
  },
  {
    id: 'd3',
    messageId: '3',
    proposedAction: 'mark_read',
    confidence: 72,
    ruleName: 'Newsletter Cleanup',
    reason: 'Identified as a newsletter based on tags and sender pattern.',
    status: 'pending',
    decidedAt: '2026-03-11T10:07:00Z',
  }
];

export const mockHistory: Decision[] = [
  {
    id: 'h1',
    messageId: '1',
    proposedAction: 'flag',
    confidence: 90,
    ruleName: 'Manual Rule',
    reason: 'User previously flagged similar messages.',
    status: 'applied',
    decidedAt: '2026-03-09T15:00:00Z',
  }
];
