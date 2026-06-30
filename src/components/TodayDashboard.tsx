import React, { useState } from "react";
import { 
  CheckCircle2, 
  Clock, 
  HelpCircle, 
  ChevronRight, 
  AlertTriangle, 
  ExternalLink, 
  Copy, 
  Check, 
  CalendarDays, 
  RefreshCw,
  Coffee,
  CheckSquare,
  Sparkles,
  Zap
} from "lucide-react";
import { Task, Habit, ScheduleItem, AIAdvice } from "../types";

interface TodayDashboardProps {
  tasks: Task[];
  habits: Habit[];
  schedule: ScheduleItem[];
  advice: AIAdvice | null;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onCompleteHabit: (habitId: string, customAdvice: string) => void;
  onRegenerateSchedule: () => void;
  onRegenerateAdvice: () => void;
  onCutTaskScope: (taskId: string, newTitle: string, explanation: string) => void;
  onRescheduleTask: (taskId: string, newDeadline: string) => void;
  isLoadingSchedule: boolean;
  isLoadingAdvice: boolean;
  isDemo: boolean;
}

export default function TodayDashboard({
  tasks,
  habits,
  schedule,
  advice,
  onToggleSubtask,
  onCompleteHabit,
  onRegenerateSchedule,
  onRegenerateAdvice,
  onCutTaskScope,
  onRescheduleTask,
  isLoadingSchedule,
  isLoadingAdvice,
  isDemo
}: TodayDashboardProps) {
  const [copiedText, setCopiedText] = useState(false);
  const [activeEscalationAction, setActiveEscalationAction] = useState<'cut' | 'help' | 'reschedule' | null>(null);

  // Derive the next immediate action if advice is not loaded or missing
  const getNextActionFromTasks = () => {
    // Find the highest priority, uncompleted task with nearest deadline
    const pendingTasks = tasks.filter(t => !t.isCompleted);
    if (pendingTasks.length === 0) return null;

    // Sort by priority rating
    const sorted = [...pendingTasks].sort((a, b) => {
      const priorityWeights = { critical: 4, high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    });

    const primaryTask = sorted[0];
    const nextSub = primaryTask.subtasks.find(s => !s.isCompleted) || primaryTask.subtasks[0];

    return {
      taskId: primaryTask.id,
      taskTitle: primaryTask.title,
      subtaskId: nextSub?.id || "",
      subtaskTitle: nextSub?.title || "Complete overall task",
      estimatedMinutes: nextSub?.estimatedMinutes || 30,
      priority: primaryTask.priority,
      reason: primaryTask.aiReasoning
    };
  };

  const nextAction = getNextActionFromTasks();

  const handleCopyHelpDraft = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Helper to format date nicely
  const formattedDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm uppercase tracking-wider">
            <Zap size={16} />
            The Last-Minute Life Saver Co-pilot
          </div>
          <h2 className="text-2xl md:text-3xl font-sans font-bold text-slate-900 tracking-tight">
            Let's nail those deadlines today.
          </h2>
          <p className="text-slate-500 text-sm md:text-base">
            It is <span className="text-slate-950 font-bold">{formattedDate}</span>. Don't worry about the clock — we'll break it down step-by-step.
          </p>
        </div>
        
        <div className="flex gap-3 relative z-10">
          <button
            onClick={onRegenerateAdvice}
            disabled={isLoadingAdvice}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-slate-100 disabled:bg-slate-50/40 text-slate-700 hover:text-slate-900 rounded-xl text-xs font-semibold border border-slate-200 transition-all duration-200"
          >
            <RefreshCw size={14} className={isLoadingAdvice ? "animate-spin" : ""} />
            Re-Assess Tasks
          </button>
          <button
            onClick={onRegenerateSchedule}
            disabled={isLoadingSchedule}
            className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/50 text-white rounded-xl text-xs font-semibold shadow-none transition-all duration-200"
          >
            <Sparkles size={14} className={isLoadingSchedule ? "animate-spin" : ""} />
            Optimize Daily Plan
          </button>
        </div>
      </div>

      {/* Autonomous Next Immediate Action Widget */}
      {nextAction && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:border-slate-300 transition-all duration-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                AI Agent Suggests: What to do right now
              </h3>
            </div>
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
              nextAction.priority === 'critical' || nextAction.priority === 'high'
                ? 'bg-rose-50 text-rose-700 border border-rose-100'
                : 'bg-amber-50 text-amber-700 border border-amber-100'
            }`}>
              {nextAction.priority} Focus
            </span>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1.5 flex-1">
              <span className="text-xs text-slate-500">From task: <span className="text-slate-800 font-semibold">{nextAction.taskTitle}</span></span>
              <h4 className="text-lg font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <CheckSquare size={18} className="text-emerald-500" />
                {nextAction.subtaskTitle}
              </h4>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 pt-0.5">
                <Clock size={12} />
                Takes ~{nextAction.estimatedMinutes} minutes
              </p>
              {nextAction.reason && (
                <div className="mt-3 text-xs bg-slate-50 border border-slate-100 p-3.5 rounded-xl text-slate-600 italic">
                  " {nextAction.reason} "
                </div>
              )}
            </div>

            <div className="flex items-center shrink-0">
              <button
                onClick={() => onToggleSubtask(nextAction.taskId, nextAction.subtaskId)}
                className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-xl text-xs font-bold border border-emerald-200 hover:border-emerald-500 transition-all duration-300"
              >
                <CheckCircle2 size={15} />
                I'm Done With This Step!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context-Aware Escalation / Panic Warning Box */}
      {advice?.reminderEscalation && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
          
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-100 border border-amber-200 rounded-xl text-amber-800 shrink-0 mt-0.5">
              <AlertTriangle size={22} />
            </div>
            
            <div className="space-y-3 flex-1">
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Dead-End Avoidance Protocol Tripped
                </h4>
                <h3 className="text-lg font-sans font-bold text-slate-900 tracking-tight">
                  "{advice.reminderEscalation.title}" deadline is extremely tight
                </h3>
                <p className="text-xs font-semibold text-amber-700">
                  ⚠️ Status: {advice.reminderEscalation.warning}
                </p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                {advice.reminderEscalation.text}
              </p>

              {/* Proactive Help Options */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  onClick={() => setActiveEscalationAction(activeEscalationAction === 'cut' ? null : 'cut')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                    activeEscalationAction === 'cut'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  ✂️ Cut Scope
                </button>
                <button
                  onClick={() => setActiveEscalationAction(activeEscalationAction === 'help' ? null : 'help')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                    activeEscalationAction === 'help'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  🤝 Ask for Help
                </button>
                <button
                  onClick={() => setActiveEscalationAction(activeEscalationAction === 'reschedule' ? null : 'reschedule')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                    activeEscalationAction === 'reschedule'
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  🕒 Reschedule Plan
                </button>
              </div>

              {/* Interactive Scope Cutting */}
              {activeEscalationAction === 'cut' && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 animate-fadeIn text-slate-800">
                  <p className="text-xs text-slate-600">
                    The AI suggests reducing the complexity of <b>{advice.reminderEscalation.title}</b>. Focus strictly on finishing a bare-bones version to avoid missing the window entirely.
                  </p>
                  <div className="p-3 bg-slate-50 rounded-lg text-xs border border-slate-200 text-amber-800 font-mono">
                    Suggested Scope: "Draft MVP of {advice.reminderEscalation.title} (Core Elements Only)"
                  </div>
                  <button
                    onClick={() => {
                      if (advice.reminderEscalation) {
                        onCutTaskScope(
                          advice.reminderEscalation.taskId, 
                          `[Scope-Cut] ${advice.reminderEscalation.title}`,
                          "Auto-adjusted to essential deliverables based on close deadline and remaining time."
                        );
                        setActiveEscalationAction(null);
                      }
                    }}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg transition-all"
                  >
                    Accept Scope Reduction
                  </button>
                </div>
              )}

              {/* Copying SOS Help draft */}
              {activeEscalationAction === 'help' && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 animate-fadeIn text-slate-800">
                  <p className="text-xs text-slate-600">
                    Copy this pre-drafted SOS to delegate or request collaboration on this bottleneck:
                  </p>
                  <textarea
                    readOnly
                    className="w-full h-24 p-2.5 bg-slate-50 text-xs border border-slate-200 rounded-lg text-slate-700 font-mono resize-none focus:outline-none"
                    value={`Hey! I'm running a bit behind on "${advice.reminderEscalation.title}" which is due soon. Do you happen to have 10-15 minutes to take a quick look with me or help me proofread/review the key elements? Would appreciate it a ton!`}
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleCopyHelpDraft(`Hey! I'm running a bit behind on "${advice.reminderEscalation?.title}" which is due soon. Do you happen to have 10-15 minutes to take a quick look with me or help me proofread/review the key elements? Would appreciate it a ton!`)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg border border-slate-300 transition-all"
                    >
                      {copiedText ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                      {copiedText ? "Copied SOS Draft!" : "Copy SOS Draft"}
                    </button>
                  </div>
                </div>
              )}

              {/* Rescheduling task */}
              {activeEscalationAction === 'reschedule' && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 animate-fadeIn text-slate-800">
                  <p className="text-xs text-slate-600">
                    Need a bit of breathing room? Let's delay the target window to tomorrow or later to reduce your cortisol spike. Select a new target deadline:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        if (advice.reminderEscalation) {
                          onRescheduleTask(advice.reminderEscalation.taskId, "Tomorrow, 5:00 PM");
                          setActiveEscalationAction(null);
                        }
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[11px] text-slate-700 rounded border border-slate-200 transition-all"
                    >
                      Tomorrow, 5:00 PM
                    </button>
                    <button
                      onClick={() => {
                        if (advice.reminderEscalation) {
                          onRescheduleTask(advice.reminderEscalation.taskId, "In 2 Days, 12:00 PM");
                          setActiveEscalationAction(null);
                        }
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[11px] text-slate-700 rounded border border-slate-200 transition-all"
                    >
                      In 2 Days
                    </button>
                    <button
                      onClick={() => {
                        if (advice.reminderEscalation) {
                          onRescheduleTask(advice.reminderEscalation.taskId, "Next Monday, 9:00 AM");
                          setActiveEscalationAction(null);
                        }
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-slate-50 text-[11px] text-slate-700 rounded border border-slate-200 transition-all"
                    >
                      Next Monday
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

      {/* Grid: Daily Plan & AI Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Daily Schedule Plan Timeline */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <CalendarDays className="text-emerald-500" size={20} />
              <h3 className="text-lg font-sans font-bold text-slate-900 tracking-tight">
                Daily AI-Generated Plan
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">Chronological View</span>
          </div>

          {isLoadingSchedule ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3.5 text-center">
              <RefreshCw size={28} className="text-emerald-500 animate-spin" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800 animate-pulse">Running Scheduling Algorithm...</p>
                <p className="text-xs text-slate-400">Optimizing cognitive breaks & priority ordering...</p>
              </div>
            </div>
          ) : schedule.length > 0 ? (
            <div className="relative border-l border-slate-200 ml-4 space-y-6 pl-6 pt-2">
              {schedule.map((item, index) => {
                let badgeStyle = "bg-slate-100 text-slate-600 border-slate-200";
                let Icon = Coffee;

                if (item.type === 'task') {
                  badgeStyle = "bg-rose-50 text-rose-700 border-rose-100";
                  Icon = CheckSquare;
                } else if (item.type === 'habit') {
                  badgeStyle = "bg-emerald-50 text-emerald-700 border-emerald-100";
                  Icon = Zap;
                }

                return (
                  <div key={item.id || index} className="relative group">
                    {/* Circle Anchor */}
                    <span className={`absolute -left-[31px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                      item.type === 'task' ? 'bg-rose-500' : item.type === 'habit' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`} />
                    
                    <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2 group-hover:border-slate-200 transition-all duration-150">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                          <Clock size={12} className="text-slate-400" />
                          {item.timeSlot}
                        </span>
                        <span className={`px-2 py-0.5 border rounded text-[9px] font-bold uppercase tracking-wider ${badgeStyle}`}>
                          {item.type}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Icon size={14} className="opacity-75" />
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed font-sans">
                        💡 <span className="text-slate-800 font-semibold">Why now:</span> {item.reason}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 space-y-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <CalendarDays className="mx-auto text-slate-400" size={32} />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-700">No Optimized Schedule Yet</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">Click "Optimize Daily Plan" above to let the AI arrange tasks & habits with dynamic rest breaks.</p>
              </div>
            </div>
          )}
        </div>

        {/* AI Co-pilot General Advice Widget */}
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 pb-3">
              Proactive Coaching Insights
            </h3>

            {isLoadingAdvice ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3.5 text-center">
                <RefreshCw size={24} className="text-emerald-500 animate-spin" />
                <p className="text-xs text-slate-400">Scanning stress limits & progress trends...</p>
              </div>
            ) : advice?.generalTips && advice.generalTips.length > 0 ? (
              <div className="space-y-4">
                {advice.generalTips.map((tip, index) => (
                  <div key={index} className="flex gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <span className="text-emerald-600 font-bold">0{index + 1}.</span>
                    <p className="text-slate-600 leading-normal font-sans">{tip}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="flex gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <span className="text-emerald-600 font-bold">01.</span>
                  <p className="text-slate-600 leading-normal">
                    Break tasks into steps taking less than 20 mins. It reduces cognitive friction and gets you through the hardest initial start line.
                  </p>
                </div>
                <div className="flex gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <span className="text-emerald-600 font-bold">02.</span>
                  <p className="text-slate-600 leading-normal">
                    Streaks build muscle memory. Even if you complete just 1 minute of a habit, mark it done to keep the streak visual rolling.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Stats Widget */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Crisis Prevention Stats
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-1">
                <span className="text-xs text-slate-500 block">Total Active</span>
                <span className="text-2xl font-bold font-mono text-slate-900">
                  {tasks.filter(t => !t.isCompleted).length}
                </span>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl space-y-1">
                <span className="text-xs text-slate-500 block">Critical Alerts</span>
                <span className={`text-2xl font-bold font-mono ${
                  tasks.filter(t => !t.isCompleted && t.priority === 'critical').length > 0
                    ? 'text-rose-600 animate-pulse'
                    : 'text-slate-400 font-semibold'
                }`}>
                  {tasks.filter(t => !t.isCompleted && t.priority === 'critical').length}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
