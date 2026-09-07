import React, { useState } from 'react';
import {
  X,
  Bot,
  Send,
  Radio,
  Sparkles,
  Users
} from 'lucide-react';
import { AIEmployee } from '../types';

interface ChatModalProps {
  isOpen: boolean;
  employees: AIEmployee[];
  onClose: () => void;
  onSendChat: (agentId: string, message: string) => Promise<string>;
}

export const ChatModal: React.FC<ChatModalProps> = ({
  isOpen,
  employees,
  onClose,
  onSendChat
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>('emp-atlas');
  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState<{ sender: 'user' | 'agent'; text: string; time: string; agentCode?: string }[]>([
    {
      sender: 'agent',
      text: 'Greetings, Founder. I am ATLAS, your AI CEO. How can I assist with corporate strategy, workforce coordination, or CONNECT analysis today?',
      time: 'Just now',
      agentCode: 'ATLAS'
    }
  ]);

  if (!isOpen) return null;

  const currentAgent = employees.find(e => e.id === selectedAgentId) || employees[0];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    const userText = inputMessage.trim();
    setInputMessage('');
    setMessages(prev => [
      ...prev,
      { sender: 'user', text: userText, time: 'Just now' }
    ]);

    try {
      setIsSending(true);
      const reply = await onSendChat(selectedAgentId, userText);
      setMessages(prev => [
        ...prev,
        {
          sender: 'agent',
          text: reply,
          time: 'Just now',
          agentCode: currentAgent?.codeName || 'AI'
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'agent',
          text: 'Error consulting AI agent. Please check backend connection.',
          time: 'Just now',
          agentCode: currentAgent?.codeName || 'AI'
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6">
      <div className="bg-slate-950/95 border border-slate-800/80 rounded-3xl max-w-2xl w-full h-[620px] flex flex-col shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Top bar */}
        <div className="p-5 border-b border-slate-800/80 bg-slate-950/90 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <img
                src={currentAgent?.avatar}
                alt={currentAgent?.name}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-2xl object-cover border border-slate-700/80 shadow-sm"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-slate-950"></span>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">{currentAgent?.codeName}</span>
                <span className="text-[10px] text-slate-400 font-mono">({currentAgent?.role})</span>
              </div>
              <div className="text-[11px] text-indigo-400 truncate max-w-xs font-medium">
                {currentAgent?.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Target Agent Selector */}
            <select
              value={selectedAgentId}
              onChange={e => setSelectedAgentId(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
            >
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.codeName} - {emp.department.split(' ')[0]}
                </option>
              ))}
            </select>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages body */}
        <div className="flex-1 p-5 overflow-y-auto space-y-3.5 text-xs">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-indigo-600 text-white rounded-br-none shadow-sm'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-200 rounded-bl-none shadow-sm'
                }`}
              >
                <div className="font-semibold text-[10px] mb-1 opacity-75">
                  {m.sender === 'user' ? 'Founder' : m.agentCode || 'AI Agent'}
                </div>
                <div>{m.text}</div>
              </div>
            </div>
          ))}

          {isSending && (
            <div className="flex justify-start">
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-xs text-slate-400 flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                <span>{currentAgent?.codeName} is reasoning...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={handleSend} className="p-3.5 bg-slate-950/90 border-t border-slate-800 flex gap-2 text-xs">
          <input
            type="text"
            value={inputMessage}
            onChange={e => setInputMessage(e.target.value)}
            placeholder={`Ask ${currentAgent?.codeName} for strategy, advice, or status...`}
            disabled={isSending}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            disabled={isSending || !inputMessage.trim()}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold flex items-center gap-1.5 shadow-xl shadow-indigo-600/20 active:scale-[0.98] transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
