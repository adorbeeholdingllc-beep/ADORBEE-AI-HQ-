import React from 'react';
import {
  LayoutDashboard,
  Bot,
  Mic,
  Users,
  Network,
  CheckSquare,
  Target,
  ShieldCheck,
  GitBranch,
  Lightbulb,
  Cpu,
  MessageSquareCode,
  Database,
  BarChart3,
  CalendarClock,
  FileText,
  Settings
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  pendingApprovalsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  pendingApprovalsCount
}) => {
  const groups = [
    {
      title: 'Executive & Workforce',
      items: [
        { id: 'command_center', label: 'Command Center', icon: LayoutDashboard },
        { id: 'voice', label: 'Voice Agent', icon: Mic, highlight: true },
        { id: 'atlas', label: 'ATLAS (AI CEO)', icon: Bot, highlight: true },
        { id: 'workforce', label: 'AI Workforce', icon: Users },
        { id: 'departments', label: 'Departments', icon: Network },
      ]
    },
    {
      title: 'Execution & Engine',
      items: [
        { id: 'tasks', label: 'Tasks & Engine', icon: CheckSquare },
        { id: 'goals', label: 'Company Goals', icon: Target },
        { 
          id: 'approvals', 
          label: 'Approvals', 
          icon: ShieldCheck, 
          badge: pendingApprovalsCount > 0 ? pendingApprovalsCount : undefined,
          badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
        },
        { id: 'workflows', label: 'Workflows', icon: GitBranch },
      ]
    },
    {
      title: 'Intelligence & Data',
      items: [
        { id: 'recommendations', label: 'AI Decisions', icon: Lightbulb },
        { id: 'capabilities', label: 'CONNECT Capabilities', icon: Cpu },
        { id: 'activity', label: 'Agent Collab Bus', icon: MessageSquareCode },
        { id: 'context', label: 'Business Brain & Memory', icon: Database },
        { id: 'performance', label: 'Workforce Performance', icon: BarChart3 },
      ]
    },
    {
      title: 'Governance & System',
      items: [
        { id: 'scheduled', label: 'Scheduled AI Ops', icon: CalendarClock },
        { id: 'audit', label: 'Audit & Observability', icon: FileText },
        { id: 'settings', label: 'Settings & Policies', icon: Settings },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-slate-900/80 border-r border-slate-800/50 backdrop-blur-md flex flex-col shrink-0 overflow-y-auto">
      <div className="p-3.5 space-y-5">
        {groups.map((group, idx) => (
          <div key={idx}>
            <div className="px-3 mb-2 text-[10px] font-bold tracking-widest text-slate-500 uppercase">
              {group.title}
            </div>
            <nav className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-slate-800/60 text-white rounded-xl border border-slate-700/50 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/30 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                          isActive
                            ? 'bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.7)]'
                            : 'bg-slate-700 group-hover:bg-slate-500'
                        }`}
                      />
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                          isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-300'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                        {item.badge}
                      </span>
                    )}

                    {item.highlight && !item.badge && (
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.6)]"></span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      {/* Sleek bottom telemetry monitor */}
      <div className="mt-auto p-4">
        <div className="bg-slate-800/30 border border-slate-700/30 rounded-2xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Synapse Link</p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">LIVE</span>
            </div>
          </div>
          <div className="flex items-end justify-between pt-0.5">
            <div>
              <span className="text-xs font-mono font-semibold text-white">ISOLATION GUARD</span>
              <p className="text-[10px] text-slate-500">CONNECT Contracts Only</p>
            </div>
            <div className="flex gap-1 items-end h-4 pb-0.5">
              <div className="w-1 h-2 bg-slate-700 rounded-full"></div>
              <div className="w-1 h-3.5 bg-slate-700 rounded-full"></div>
              <div className="w-1 h-2.5 bg-indigo-500 rounded-full"></div>
              <div className="w-1 h-4 bg-indigo-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

