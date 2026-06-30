import { 
  Calendar, 
  CheckSquare, 
  HelpCircle, 
  Home, 
  Target, 
  AlertTriangle, 
  ShieldAlert, 
  Sparkles 
} from "lucide-react";
import { Task } from "../types";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: 'today' | 'tasks' | 'calendar' | 'goals' | 'assistant') => void;
  tasks: Task[];
  apiKeyOk: boolean;
  onShowTutorial: () => void;
}

export default function Sidebar({ currentView, onViewChange, tasks, apiKeyOk, onShowTutorial }: SidebarProps) {
  const pendingCriticalTasksCount = tasks.filter(
    t => !t.isCompleted && (t.priority === 'critical' || t.priority === 'high')
  ).length;

  const menuItems = [
    { id: 'today', name: 'Today Dashboard', icon: Home, badge: 0 },
    { id: 'tasks', name: 'Smart Tasks', icon: CheckSquare, badge: pendingCriticalTasksCount },
    { id: 'calendar', name: 'Timeline Calendar', icon: Calendar, badge: 0 },
    { id: 'goals', name: 'Habits & Goals', icon: Target, badge: 0 },
    { id: 'assistant', name: 'AI Life Saver Chat', icon: HelpCircle, badge: 0 },
  ] as const;

  return (
    <aside className="w-80 bg-white border-r border-slate-200 text-slate-800 flex flex-col h-full shrink-0">
      {/* Brand Logo and Title */}
      <div className="p-6 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500 rounded-xl text-white">
            <ShieldAlert size={22} />
          </div>
          <div>
            <h1 className="font-sans font-bold text-base tracking-tight text-slate-900 leading-tight">
              LifeSaver Co-Pilot
            </h1>
            <p className="text-[10px] font-bold text-emerald-600 tracking-wider uppercase">
              Proactive Mode Active
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                isActive
                  ? "bg-emerald-50 text-emerald-850 shadow-none border border-emerald-100"
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className={isActive ? "text-emerald-600" : "text-slate-400"} />
                <span>{item.name}</span>
              </div>
              {item.badge > 0 && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-rose-100 text-rose-700 border border-rose-200 rounded-full">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Onboarding Trigger */}
      <div className="px-4 pb-4">
        <button
          onClick={onShowTutorial}
          className="w-full flex items-center gap-3 px-4 py-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 hover:border-emerald-200 text-emerald-800 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-sm"
        >
          <Sparkles size={14} className="text-emerald-600 animate-pulse" />
          <span>Interactive Onboarding Tour</span>
        </button>
      </div>

      {/* API Key Status Banner / Warning */}
      <div className="p-4 border-t border-slate-100 bg-slate-50">
        {apiKeyOk ? (
          <div className="flex items-center gap-2.5 px-3 py-2 bg-emerald-50 border border-emerald-100 rounded-xl">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <div className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <Sparkles size={12} className="text-emerald-600" />
              Gemini Co-Pilot Connected
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-center gap-2 text-amber-700 font-bold text-xs">
              <AlertTriangle size={14} className="text-amber-500" />
              API Key Config Needed
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Please configure your <b>GEMINI_API_KEY</b> in AI Studio's <b>Settings &gt; Secrets</b>.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
