import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Sparkles, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Radio, 
  ExternalLink,
  MessageSquare,
  Search,
  Mic
} from 'lucide-react';
import { NotificationItem, ApprovalRequest } from '../types';

interface NavbarProps {
  pendingApprovals: ApprovalRequest[];
  notifications: NotificationItem[];
  onNavigate: (view: string, subId?: string) => void;
  onOpenChat: () => void;
  onOpenVoice?: () => void;
  onMarkNotificationRead: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  pendingApprovals,
  notifications,
  onNavigate,
  onOpenChat,
  onOpenVoice,
  onMarkNotificationRead
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 sm:h-20 border-b border-slate-800/40 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-4 sm:px-8 flex items-center justify-between">
      {/* Brand & CONNECT OS link status */}
      <div className="flex items-center gap-4 sm:gap-6">
        <div 
          onClick={() => onNavigate('command_center')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-4 h-4 bg-white/30 rounded-sm rotate-45"></div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-white">
                ADORBEE AI HQ
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase bg-slate-800/50 text-indigo-300 border border-slate-700/50">
                Workforce OS
              </span>
            </div>
          </div>
        </div>

        {/* Clean status badge from Sleek theme */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
            CONNECT Operational
          </span>
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Voice Agent Launcher Button */}
        <button
          onClick={onOpenVoice || (() => onNavigate('voice'))}
          className="px-3.5 py-2 bg-gradient-to-r from-rose-600/90 via-indigo-600/90 to-cyan-600/90 hover:from-rose-500 hover:to-cyan-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 transition-all active:scale-[0.98] border border-indigo-400/30 group"
          title="Speak with ATLAS AI CEO Voice Agent"
        >
          <div className="relative">
            <Mic className="w-3.5 h-3.5 text-white group-hover:scale-110 transition-transform" />
            <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping"></span>
          </div>
          <span className="hidden sm:inline font-bold">Voice Agent</span>
        </button>

        {/* Quick Founder Chat Button */}
        <button
          onClick={onOpenChat}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700/60 rounded-xl text-xs font-semibold shadow-md flex items-center gap-2 transition-all active:scale-[0.98]"
          title="Direct Consult with ATLAS or AI Employees"
        >
          <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
          <span className="hidden sm:inline">Ask ATLAS</span>
        </button>

        {/* Pending Approvals Pill */}
        {pendingApprovals.length > 0 && (
          <button
            onClick={() => onNavigate('approvals')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 transition-all text-xs font-semibold shadow-sm animate-pulse"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>{pendingApprovals.length} Approval{pendingApprovals.length > 1 ? 's' : ''}</span>
          </button>
        )}

        {/* Notifications Drawer */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800/70 shadow-2xl z-50 overflow-hidden backdrop-blur-xl">
              <div className="p-4 border-b border-slate-800/60 flex items-center justify-between">
                <div className="font-semibold text-sm text-white flex items-center gap-2">
                  <span>HQ Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-slate-400 hover:text-slate-200"
                >
                  Close
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/40">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No active notifications
                  </div>
                ) : (
                  notifications.map(notif => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        onMarkNotificationRead(notif.id);
                        if (notif.linkTo?.view) {
                          onNavigate(notif.linkTo.view, notif.linkTo.id);
                          setShowNotifications(false);
                        }
                      }}
                      className={`p-3.5 text-xs hover:bg-slate-800/40 cursor-pointer transition-colors ${
                        !notif.read ? 'bg-indigo-950/20' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-medium text-slate-200">{notif.title}</span>
                        <span className="text-[10px] text-slate-500 whitespace-nowrap">{notif.timestamp}</span>
                      </div>
                      <p className="mt-1 text-slate-400 text-[11px] leading-relaxed">{notif.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Founder Identity matching Sleek Interface Header */}
        <div className="flex items-center gap-3 pl-3 border-l border-slate-800/60">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-white font-medium">Alex Rivera</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Founder / CEO</p>
          </div>
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700/60 p-0.5 shadow-sm">
            <div className="w-full h-full rounded-lg bg-gradient-to-tr from-indigo-600 via-indigo-500 to-slate-500 flex items-center justify-center font-bold text-xs text-white">
              F
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

