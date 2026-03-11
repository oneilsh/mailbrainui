/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MessageSquare, 
  Settings as SettingsIcon, 
  Inbox, 
  CheckCircle2, 
  XCircle, 
  ExternalLink, 
  ChevronDown, 
  ChevronRight,
  Send,
  X,
  Filter,
  Mail,
  Flag,
  Check,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { mockMessages, mockDecisions, mockHistory } from './mockData';
import { Message, Decision, ChatMessage, Priority, Action } from './types';

// --- Components ---

const StatusDot = ({ status }: { status: 'idle' | 'syncing' | 'error' }) => {
  const colors = {
    idle: 'bg-success',
    syncing: 'bg-warning animate-pulse-amber',
    error: 'bg-danger'
  };
  return <div className={`w-2 h-2 rounded-full ${colors[status]}`} />;
};

const ConfidenceBar = ({ value }: { value: number }) => {
  let color = 'bg-danger';
  if (value >= 80) color = 'bg-success';
  else if (value >= 50) color = 'bg-warning';
  
  return (
    <div className="w-full bg-border rounded-full h-1.5 overflow-hidden">
      <div 
        className={`h-full ${color} transition-all duration-500`} 
        style={{ width: `${value}%` }}
      />
    </div>
  );
};

const Tag = ({ text, ...props }: { text: string, [key: string]: any }) => (
  <span {...props} className="px-2 py-0.5 bg-accent/10 text-accent rounded-full text-[10px] uppercase font-semibold tracking-wider">
    {text}
  </span>
);

// --- Tabs ---

const MessagesTab = () => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState<'approve' | 'reject' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'needs_review' | 'reviewed' | 'all'>('needs_review');
  const [showHistory, setShowHistory] = useState(false);

  const handleApprove = (id: string) => {
    setProcessingId(id);
    setTimeout(() => setProcessingId(null), 2000);
  };

  const handleBulkAction = (type: 'approve' | 'reject') => {
    setIsBulkProcessing(type);
    setTimeout(() => {
      setIsBulkProcessing(null);
      setSelectedIds(new Set());
    }, 2500);
  };

  // Filter messages based on the selected filter and search query
  const filteredMessages = mockMessages.filter(msg => {
    const decision = mockDecisions.find(d => d.messageId === msg.id) || mockHistory.find(h => h.messageId === msg.id);
    
    // Filter by status
    if (filter === 'needs_review') {
      if (!decision || decision.status !== 'pending') return false;
    } else if (filter === 'reviewed') {
      if (!decision || decision.status === 'pending') return false;
    }

    // Search query
    const searchLower = searchQuery.toLowerCase();
    return (
      msg.sender.toLowerCase().includes(searchLower) ||
      msg.subject.toLowerCase().includes(searchLower) ||
      msg.tags.some(t => t.toLowerCase().includes(searchLower))
    );
  }).filter(msg => !msg.id.includes('-')); // Hide individual thread replies from the main list

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredMessages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredMessages.map(m => m.id)));
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters & Actions */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-surface p-1 rounded-full border border-border shadow-sm">
          {[
            { id: 'needs_review', label: 'Needs Review' },
            { id: 'reviewed', label: 'Reviewed' },
            { id: 'all', label: 'All Messages' },
          ].map(f => (
            <button 
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all ${
                filter === f.id ? 'bg-accent text-white shadow-sm' : 'text-ink/40 hover:text-ink/60'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/40" size={14} />
            <input 
              type="text" 
              placeholder="Search messages..."
              className="pl-9 pr-4 py-2 bg-surface border border-border rounded-full text-xs focus:ring-1 focus:ring-accent w-64 shadow-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="text-[10px] uppercase font-bold tracking-widest text-ink/40 hover:text-accent flex items-center gap-1"
          >
            <RefreshCw size={12} /> {showHistory ? 'Hide History' : 'Show History'}
          </button>
        </div>
      </div>

      {/* Messages Table */}
      <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden">
        <div className="p-4 border-bottom border-border flex items-center justify-between bg-background/30">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                checked={selectedIds.size === filteredMessages.length && filteredMessages.length > 0}
                onChange={toggleSelectAll}
              />
              <span className="text-xs font-semibold uppercase tracking-wider text-ink/60">Select All</span>
            </label>
            <div className="h-4 w-[1px] bg-border" />
            <button 
              onClick={() => handleBulkAction('approve')}
              disabled={selectedIds.size === 0 || !!isBulkProcessing}
              className="text-xs font-semibold uppercase tracking-wider text-success hover:text-success/80 disabled:opacity-50 flex items-center gap-1 relative overflow-hidden px-2 py-1 rounded"
            >
              {isBulkProcessing === 'approve' ? (
                <>
                  <RefreshCw size={14} className="animate-spin" /> 
                  <span>Processing {selectedIds.size}</span>
                  <div className="absolute bottom-0 left-0 h-[1px] bg-success animate-progress w-full" />
                </>
              ) : (
                <><CheckCircle2 size={14} /> Approve Selected</>
              )}
            </button>
            <button 
              onClick={() => handleBulkAction('reject')}
              disabled={selectedIds.size === 0 || !!isBulkProcessing}
              className="text-xs font-semibold uppercase tracking-wider text-danger hover:text-danger/80 disabled:opacity-50 flex items-center gap-1 relative overflow-hidden px-2 py-1 rounded"
            >
              {isBulkProcessing === 'reject' ? (
                <>
                  <RefreshCw size={14} className="animate-spin" /> 
                  <span>Processing {selectedIds.size}</span>
                  <div className="absolute bottom-0 left-0 h-[1px] bg-danger animate-progress w-full" />
                </>
              ) : (
                <><XCircle size={14} /> Reject Selected</>
              )}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background/10 text-[11px] uppercase tracking-widest text-ink/40 font-bold">
                <th className="px-4 py-3 w-10"></th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Sender</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Tags</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.map((message) => {
                const decision = mockDecisions.find(d => d.messageId === message.id) || mockHistory.find(h => h.messageId === message.id);
                const isExpanded = expandedId === message.id;
                
                return (
                  <React.Fragment key={message.id}>
                    <tr 
                      className={`border-t border-border hover:bg-background/20 cursor-pointer transition-colors ${isExpanded ? 'bg-background/30' : ''}`}
                      onClick={() => setExpandedId(isExpanded ? null : message.id)}
                    >
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                          checked={selectedIds.has(message.id)}
                          onChange={() => toggleSelect(message.id)}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-ink/60">{message.account}</td>
                      <td className="px-4 py-3 text-xs font-semibold">{message.sender}</td>
                      <td className="px-4 py-3 text-xs">
                        {message.subject.startsWith('↩') ? (
                          <span className="text-accent mr-1">↩</span>
                        ) : null}
                        {message.subject}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {message.tags.map(t => <Tag key={t} text={t} />)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {decision ? (
                          <span className={`text-xs font-bold uppercase tracking-tighter ${decision.status === 'pending' ? 'text-accent' : 'text-success'}`}>
                            {decision.proposedAction === 'move' ? `move → ${decision.targetMailbox}` : decision.proposedAction}
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase font-bold text-ink/20">No Action</span>
                        )}
                      </td>
                    </tr>
                    <AnimatePresence>
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="p-0">
                            <motion.div 
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden bg-background/10 border-t border-border"
                            >
                              <div className="p-6 space-y-8">
                                {/* Decision Details (if exists) */}
                                {decision && decision.status === 'pending' && (
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-border/50">
                                    <div className="space-y-4">
                                      <label className="text-[10px] uppercase font-bold tracking-widest text-ink/40 block mb-1">Decision Context</label>
                                      <div className="flex gap-6">
                                        <div>
                                          <label className="text-[10px] font-bold text-ink/30 block mb-1">Priority</label>
                                          <span className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded ${
                                            message.priority === 'high' ? 'bg-danger/10 text-danger' : 'bg-ink/10 text-ink/60'
                                          }`}>
                                            {message.priority}
                                          </span>
                                        </div>
                                        <div className="flex-1">
                                          <label className="text-[10px] font-bold text-ink/30 block mb-1">Confidence</label>
                                          <div className="flex items-center gap-2">
                                            <ConfidenceBar value={decision.confidence} />
                                            <span className="text-[10px] font-bold">{decision.confidence}%</span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="space-y-4">
                                      <div>
                                        <label className="text-[10px] font-bold text-ink/30 block mb-1">Triggered Rule</label>
                                        <p className="text-xs font-semibold text-accent">{decision.ruleName}</p>
                                      </div>
                                      <div>
                                        <label className="text-[10px] font-bold text-ink/30 block mb-1">LLM Reasoning</label>
                                        <p className="text-xs text-ink/70 leading-relaxed">{decision.reason}</p>
                                      </div>
                                    </div>
                                    <div className="flex flex-col justify-end items-end gap-3">
                                      <button 
                                        onClick={() => handleApprove(message.id)}
                                        disabled={processingId === message.id}
                                        className="w-full py-2 bg-accent text-white rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-accent/90 transition-colors flex items-center justify-center gap-2 relative overflow-hidden"
                                      >
                                        {processingId === message.id ? (
                                          <>
                                            <RefreshCw size={14} className="animate-spin" /> Processing
                                            <div className="absolute bottom-0 left-0 h-[2px] bg-white/30 animate-progress w-full" />
                                          </>
                                        ) : (
                                          <><Check size={14} /> Approve & Apply</>
                                        )}
                                      </button>
                                      <button className="w-full py-2 border border-border text-ink/60 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-background transition-colors flex items-center justify-center gap-2">
                                        <ExternalLink size={14} /> Open in Mail
                                      </button>
                                    </div>
                                  </div>
                                )}

                                {/* Deep Dive Insights */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                  <div className="col-span-3 space-y-6">
                                    <div className="space-y-4">
                                      <label className="text-[10px] uppercase font-bold tracking-widest text-ink/40 block">Conversation Thread</label>
                                      <div className="space-y-4">
                                        {mockMessages.filter(m => m.threadId === message.threadId || m.id === message.id).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((threadMsg) => (
                                          <div key={threadMsg.id} className={`p-4 rounded-xl border ${threadMsg.sender === 'You' ? 'bg-accent/5 border-accent/20 ml-8' : 'bg-surface border-border mr-8'}`}>
                                            <div className="flex justify-between items-center mb-2">
                                              <span className="text-xs font-bold">{threadMsg.sender}</span>
                                              <span className="text-[10px] text-ink/40">{new Date(threadMsg.date).toLocaleString()}</span>
                                            </div>
                                            <p className="text-xs text-ink/80 leading-relaxed">{threadMsg.body}</p>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="space-y-6">
                                    <div className="p-4 bg-surface border border-border rounded-xl space-y-4 technical-grid">
                                      <label className="text-[10px] uppercase font-bold tracking-widest text-ink/40 block border-b border-border pb-2">AI Insights</label>
                                      
                                      <div className="space-y-3">
                                        <div>
                                          <label className="text-[9px] font-bold text-ink/30 uppercase block mb-1">Sentiment</label>
                                          <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-success" />
                                            <span className="text-[11px] font-bold text-success uppercase">Positive / Professional</span>
                                          </div>
                                        </div>
                                        
                                        <div>
                                          <label className="text-[9px] font-bold text-ink/30 uppercase block mb-1">Key Entities</label>
                                          <div className="flex flex-wrap gap-1">
                                            {['Project X', 'Melissa', '10 AM', 'SQLite'].map(e => (
                                              <span key={e} className="text-[9px] bg-ink/5 px-1.5 py-0.5 rounded font-mono">{e}</span>
                                            ))}
                                          </div>
                                        </div>

                                        <div>
                                          <label className="text-[9px] font-bold text-ink/30 uppercase block mb-1">Suggested Next Steps</label>
                                          <ul className="text-[10px] space-y-1 text-ink/60 list-disc pl-3">
                                            <li>Confirm meeting invite</li>
                                            <li>Prepare SQLite WAL notes</li>
                                            <li>Review architecture docs</li>
                                          </ul>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="p-4 border border-dashed border-border rounded-xl">
                                      <label className="text-[9px] font-bold text-ink/30 uppercase block mb-2">Metadata</label>
                                      <div className="space-y-1 text-[9px] font-mono text-ink/40">
                                        <div className="flex justify-between"><span>ID:</span> <span>{message.id}</span></div>
                                        <div className="flex justify-between"><span>Thread:</span> <span>{message.threadId || 'N/A'}</span></div>
                                        <div className="flex justify-between"><span>Mailbox:</span> <span>{message.mailbox}</span></div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision History (Collapsible) */}
      {showHistory && (
        <div className="space-y-3 pt-4 border-t border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] uppercase font-black tracking-[0.2em] text-ink/30">Decision History Log</h3>
          </div>
          <div className="bg-surface rounded-2xl shadow-sm border border-border overflow-hidden opacity-60 grayscale-[0.5]">
             <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-background/10 text-[10px] uppercase tracking-widest text-ink/40 font-bold">
                  <th className="px-4 py-2">Decided At</th>
                  <th className="px-4 py-2">Sender</th>
                  <th className="px-4 py-2">Subject</th>
                  <th className="px-4 py-2">Action</th>
                  <th className="px-4 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {mockHistory.map(h => {
                  const msg = mockMessages.find(m => m.id === h.messageId)!;
                  return (
                    <tr key={h.id} className="border-t border-border text-[11px]">
                      <td className="px-4 py-2 text-ink/40">{new Date(h.decidedAt).toLocaleDateString()}</td>
                      <td className="px-4 py-2 font-semibold">{msg.sender}</td>
                      <td className="px-4 py-2">{msg.subject}</td>
                      <td className="px-4 py-2 uppercase font-bold text-accent">{h.proposedAction}</td>
                      <td className="px-4 py-2">
                        <span className="px-2 py-0.5 bg-success/10 text-success rounded-full font-bold uppercase text-[9px]">
                          {h.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const SettingsTab = () => {
  return (
    <div className="max-w-2xl mx-auto">
      {/* UI Preferences */}
      <div className="space-y-6">
        <h3 className="text-[11px] uppercase font-black tracking-[0.2em] text-ink/30">UI Preferences</h3>
        <div className="bg-surface rounded-2xl border border-border p-6 space-y-6">
          {[
            { label: 'Include content on sync', desc: 'Fetch full body during initial sync' },
          ].map(pref => (
            <div key={pref.label} className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-ink">{pref.label}</div>
                <div className="text-xs text-ink/40">{pref.desc}</div>
              </div>
              <div className="w-10 h-5 bg-accent rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full" />
              </div>
            </div>
          ))}
          <div className="pt-4 space-y-4 border-t border-border">
            <div>
              <label className="text-[10px] uppercase font-bold tracking-widest text-ink/40 block mb-2">Sync Limit</label>
              <input type="range" className="w-full accent-accent" />
              <div className="flex justify-between text-[10px] text-ink/40 mt-1">
                <span>50 msgs</span>
                <span>500 msgs</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'messages' | 'settings'>('messages');
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState({ imported: 0, total: 120, processed: 0 });
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleSync = () => {
    setIsSyncing(true);
    setSyncProgress({ imported: 0, total: 120, processed: 0 });
    
    // Simulate progress
    const interval = setInterval(() => {
      setSyncProgress(prev => {
        const nextImported = Math.min(prev.imported + Math.floor(Math.random() * 20), prev.total);
        const nextProcessed = Math.min(prev.processed + Math.floor(Math.random() * 15), nextImported);
        
        if (nextProcessed === prev.total) {
          clearInterval(interval);
          setTimeout(() => setIsSyncing(false), 500);
        }
        
        return { ...prev, imported: nextImported, processed: nextProcessed };
      });
    }, 400);
  };
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'assistant', content: 'Hello! I can help you manage your inbox. Try asking "Show me all unread emails from Melissa".', timestamp: new Date().toISOString() }
  ]);
  const [chatInput, setChatInput] = useState('');

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date().toISOString()
    };
    
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Simulate assistant response
    setTimeout(() => {
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `I found 1 unread email from Melissa Haendel. Would you like me to flag it?`,
        timestamp: new Date().toISOString()
      };
      setChatMessages(prev => [...prev, assistantMsg]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background text-ink selection:bg-accent/20 relative overflow-hidden">
      {/* Scanline Effect */}
      <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] animate-scanline bg-gradient-to-b from-transparent via-ink to-transparent h-20 w-full" />
      
      {/* TopBar */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-border">
        {isSyncing && (
          <div className="absolute bottom-0 left-0 h-[2px] bg-accent animate-progress z-50" />
        )}
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center text-white font-black text-lg">M</div>
              <span className="font-black tracking-tighter text-xl">Mailbrain</span>
            </div>
            <div className="flex items-center gap-3 px-3 py-1.5 bg-surface rounded-full border border-border shadow-sm">
              <StatusDot status={isSyncing ? 'syncing' : 'idle'} />
              <div className="flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink/60 leading-none">
                  {isSyncing ? 'Syncing...' : 'Idle'}
                </span>
                {isSyncing && (
                  <div className="flex gap-3 mt-1">
                    <span className="text-[9px] font-mono text-ink/40">
                      IMP: <span className="text-accent">{syncProgress.imported}</span>/{syncProgress.total}
                    </span>
                    <span className="text-[9px] font-mono text-ink/40">
                      PRC: <span className="text-success">{syncProgress.processed}</span>/{syncProgress.total}
                    </span>
                  </div>
                )}
              </div>
              <div className="w-[1px] h-3 bg-border" />
              <span className="text-[11px] font-medium text-ink/40 italic">
                {isSyncing ? 'Processing stream' : 'Last sync: 42 saved'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <nav className="flex gap-1">
              {[
                { id: 'messages', label: 'Messages', icon: Mail },
                { id: 'settings', label: 'Settings', icon: SettingsIcon },
              ].map(tab => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 ${
                    activeTab === tab.id ? 'bg-accent text-white shadow-md' : 'text-ink/40 hover:text-ink/80'
                  }`}
                >
                  <tab.icon size={14} />
                  {tab.label}
                </button>
              ))}
            </nav>
            <button 
              onClick={handleSync}
              disabled={isSyncing}
              className="px-4 py-2 border border-accent text-accent rounded-full text-xs font-bold uppercase tracking-widest hover:bg-accent hover:text-white transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} /> 
              {isSyncing ? 'Syncing' : 'Sync Inbox'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1200px] mx-auto px-6 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'messages' && <MessagesTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </motion.div>
      </main>

      {/* Chat FAB */}
      <button 
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-8 right-8 w-14 h-14 bg-accent text-white rounded-full shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40"
      >
        <MessageSquare size={24} />
      </button>

      {/* Chat Overlay */}
      <AnimatePresence>
        {isChatOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsChatOpen(false)}
              className="fixed inset-0 bg-ink/20 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full sm:w-[380px] bg-surface shadow-2xl z-50 flex flex-col border-l border-border"
            >
              <div className="p-6 border-b border-border flex items-center justify-between bg-background/30">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-accent/10 text-accent rounded-lg flex items-center justify-center">
                    <MessageSquare size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-black tracking-tight">Mailbrain Assistant</h3>
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-success" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-ink/40">Online</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-background rounded-full transition-colors text-ink/40">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {chatMessages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-accent text-white rounded-tr-none' 
                        : 'bg-background text-ink rounded-tl-none border border-border'
                    }`}>
                      {msg.content}
                      {msg.actionsTaken && (
                        <div className="mt-3 pt-3 border-t border-white/20 space-y-1">
                          {msg.actionsTaken.map((action, i) => (
                            <div key={i} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider opacity-80">
                              <Check size={12} /> {action}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-6 border-t border-border bg-background/30">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="Ask anything about your mail..."
                    className="w-full pl-4 pr-12 py-3 bg-surface border border-border rounded-xl text-xs focus:ring-2 focus:ring-accent focus:border-accent shadow-sm"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  />
                  <button 
                    onClick={handleSendMessage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-accent text-white rounded-lg hover:bg-accent/90 transition-colors"
                  >
                    <Send size={16} />
                  </button>
                </div>
                <p className="text-[10px] text-ink/30 mt-3 text-center font-medium">
                  Powered by Gemma 3 4B • Local Inference
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
