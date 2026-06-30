import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Mic, 
  MicOff, 
  Sparkles, 
  Clock, 
  AlertTriangle, 
  CheckSquare, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw,
  Info
} from "lucide-react";
import { Task, SubTask } from "../types";
import { SpeechRecognizer } from "../utils/speech";

interface TasksManagerProps {
  tasks: Task[];
  onAddTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  apiKeyOk: boolean;
}

export default function TasksManager({
  tasks,
  onAddTask,
  onDeleteTask,
  onToggleSubtask,
  apiKeyOk
}: TasksManagerProps) {
  const [inputText, setInputText] = useState("");
  const [isDictating, setIsDictating] = useState(false);
  const [recognizer] = useState(() => new SpeechRecognizer());
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Stored preview draft returned from AI before final confirmation
  const [draftTask, setDraftTask] = useState<Partial<Task> | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  // Toggle voice dictation
  const handleDictation = () => {
    if (isDictating) {
      recognizer.stop();
      setIsDictating(false);
    } else {
      setIsDictating(true);
      recognizer.start(
        (text) => {
          setInputText((prev) => (prev ? prev + " " + text : text));
        },
        () => setIsDictating(false),
        (err) => {
          console.error("Mic error:", err);
          setIsDictating(false);
        }
      );
    }
  };

  // Hit the backend to deconstruct task
  const handleDeconstruct = async () => {
    if (!inputText.trim()) return;
    setIsAnalyzing(true);
    setDraftTask(null);

    try {
      const response = await fetch("/api/tasks/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: inputText,
          currentLocalTime: new Date().toISOString()
        })
      });

      if (!response.ok) {
        throw new Error("Failed to analyze text");
      }

      const data = await response.json();
      
      // Build a full draft task representation
      const generatedDraft: Partial<Task> = {
        title: data.title || "Untitled Task",
        originalText: inputText,
        deadline: data.deadline || "Tomorrow, 5:00 PM",
        priority: data.priority || "medium",
        importanceScore: data.importanceScore || 5,
        estimatedEffort: data.estimatedEffort || 60,
        aiReasoning: data.aiReasoning || "Extracted and planned according to user prompt details.",
        isCompleted: false,
        subtasks: (data.subtasks || []).map((sub: any, idx: number) => ({
          id: `sub_${Date.now()}_${idx}`,
          title: sub.title || `Sub-step ${idx + 1}`,
          isCompleted: false,
          estimatedMinutes: sub.estimatedMinutes || 15
        }))
      };

      setDraftTask(generatedDraft);
    } catch (error) {
      console.error("AI Analysis failed, applying fallback schema:", error);
      // Clean fallback so app remains interactive even without API response
      const fallbackDraft: Partial<Task> = {
        title: inputText.length > 30 ? inputText.substring(0, 30) + "..." : inputText,
        originalText: inputText,
        deadline: "Tomorrow, 5:00 PM",
        priority: "medium",
        importanceScore: 6,
        estimatedEffort: 45,
        aiReasoning: "Fallback parsing completed. Complete this task step-by-step.",
        isCompleted: false,
        subtasks: [
          { id: `sub_${Date.now()}_1`, title: "Research & Plan core focus", isCompleted: false, estimatedMinutes: 15 },
          { id: `sub_${Date.now()}_2`, title: "Write initial draft structure", isCompleted: false, estimatedMinutes: 20 },
          { id: `sub_${Date.now()}_3`, title: "Review and refine deliverables", isCompleted: false, estimatedMinutes: 10 }
        ]
      };
      setDraftTask(fallbackDraft);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Confirm and insert task into local list
  const handleConfirmTask = () => {
    if (!draftTask) return;
    
    const newTask: Task = {
      id: `task_${Date.now()}`,
      title: draftTask.title || "Untitled Task",
      originalText: draftTask.originalText || inputText,
      deadline: draftTask.deadline || "Tomorrow, 5:00 PM",
      priority: draftTask.priority || "medium",
      subtasks: (draftTask.subtasks || []) as SubTask[],
      importanceScore: draftTask.importanceScore || 5,
      estimatedEffort: draftTask.estimatedEffort || 45,
      urgencyScore: calculateUrgencyScore(draftTask.priority || "medium", draftTask.importanceScore || 5),
      aiReasoning: draftTask.aiReasoning || "",
      isCompleted: false,
      createdAt: new Date().toISOString()
    };

    onAddTask(newTask);
    setDraftTask(null);
    setInputText("");
  };

  // Score formula matching: Priority weight (critical=40, high=30, medium=20, low=10) + Importance weight
  const calculateUrgencyScore = (priority: 'low' | 'medium' | 'high' | 'critical', importance: number) => {
    const priorityWeights = { critical: 40, high: 30, medium: 20, low: 10 };
    return (priorityWeights[priority] || 20) + importance;
  };

  // Sort tasks by custom priority score
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.isCompleted && !b.isCompleted) return 1;
    if (!a.isCompleted && b.isCompleted) return -1;
    
    const scoreA = calculateUrgencyScore(a.priority, a.importanceScore);
    const scoreB = calculateUrgencyScore(b.priority, b.importanceScore);
    return scoreB - scoreA; // highest score first
  });

  return (
    <div className="space-y-8 pb-12">
      
      {/* Smart Task Input Header */}
      <div className="bg-white border border-slate-200 p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
        <div className="space-y-1.5">
          <h2 className="text-xl md:text-2xl font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles size={20} className="text-emerald-500" />
            Deconstruct a Task with Proactive AI
          </h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            Speak or type your task (e.g., <b>"Write research project report by Thursday evening, high importance"</b>). The AI agent will extract the metadata and prepare structured action steps.
          </p>
        </div>

        {/* Input area */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="e.g., Submit chemistry assignment before Friday 3pm..."
              className="w-full pr-12 pl-4 py-3.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none text-sm transition-all"
            />
            
            {recognizer.isSupported() && (
              <button
                onClick={handleDictation}
                title="Voice Dictation"
                className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-lg transition-all ${
                  isDictating 
                    ? "bg-emerald-50 text-emerald-600 animate-pulse border border-emerald-200" 
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
              >
                {isDictating ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
            )}
          </div>

          <button
            onClick={handleDeconstruct}
            disabled={isAnalyzing || !inputText.trim()}
            className="px-6 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-600/40 text-white rounded-xl text-sm font-semibold transition-all shrink-0 flex items-center justify-center gap-2 shadow-none"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw size={16} className="animate-spin" />
                Planning...
              </>
            ) : (
              <>
                Deconstruct
              </>
            )}
          </button>
        </div>

        {/* Smart AI Preview Panel */}
        {draftTask && (
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-1 bg-emerald-50 rounded border border-emerald-100 text-emerald-600">
                  <Sparkles size={14} />
                </span>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">AI Deconstruction Proposal</h4>
              </div>
              <span className="text-[10px] text-slate-400 font-mono italic">Editable Preview</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Draft details */}
              <div className="space-y-3.5 md:col-span-2">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block">Proposed Title</label>
                  <input
                    type="text"
                    value={draftTask.title || ""}
                    onChange={(e) => setDraftTask({ ...draftTask, title: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block">Deadline</label>
                    <input
                      type="text"
                      value={draftTask.deadline || ""}
                      onChange={(e) => setDraftTask({ ...draftTask, deadline: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wide text-slate-400 block">Priority</label>
                    <select
                      value={draftTask.priority || "medium"}
                      onChange={(e: any) => setDraftTask({ ...draftTask, priority: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs text-slate-700 focus:outline-none"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>

                {/* AI Reasoning Text */}
                <div className="p-3 bg-white border border-slate-150 rounded-lg text-xs italic text-slate-600">
                  💡 <b>AI Reasoning:</b> {draftTask.aiReasoning}
                </div>
              </div>

              {/* Subtask preview list */}
              <div className="bg-white border border-slate-200 p-4 rounded-xl space-y-3 flex flex-col justify-between">
                <div>
                  <h5 className="text-[10px] font-bold uppercase tracking-wide text-slate-400 mb-2 block">Actionable Subtasks</h5>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {draftTask.subtasks?.map((sub, idx) => (
                      <div key={sub.id} className="flex justify-between items-center text-xs bg-slate-50 px-2.5 py-2 rounded border border-slate-100">
                        <span className="text-slate-700 truncate pr-2">{sub.title}</span>
                        <span className="text-[10px] text-slate-400 shrink-0 font-mono">{sub.estimatedMinutes}m</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleConfirmTask}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg shadow-none transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus size={14} /> Accept Plan & Save Task
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Task List Workspace */}
      <div className="space-y-5">
        
        {/* Sorting Explainer Banner */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 flex-wrap gap-2">
          <h3 className="text-lg font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
            Active Priority Queue
            <button 
              onClick={() => setShowFormulaInfo(!showFormulaInfo)}
              className="text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              title="Urgency Algorithm Info"
            >
              <Info size={16} />
            </button>
          </h3>
          <span className="text-xs text-slate-500 font-medium">Sorted by dynamic AI priority score</span>
        </div>

        {showFormulaInfo && (
          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-xs text-slate-700 leading-relaxed animate-fadeIn">
            ℹ️ <b>Last-Minute Priority Scoring Algorithm:</b>
            <p className="mt-1 text-slate-600">
              To keep your stress low, tasks are ranked using a real-time matrix:
              <code className="block bg-white border border-slate-200 p-2 my-1.5 rounded text-emerald-700 font-mono font-bold">
                Priority Score = [Priority Weight (Critical=40, High=30, Med=20, Low=10)] + [Importance Level (1-10)]
              </code>
              Completing subtasks raises progress bars, feeding back into your co-pilot as you clear bottleneck risks!
            </p>
          </div>
        )}

        {sortedTasks.length === 0 ? (
          <div className="text-center py-20 bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-4">
            <CheckSquare size={36} className="mx-auto text-slate-400" />
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-slate-600">Your task list is beautifully empty.</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">Add a task using smart dictation or typing to let Gemini structure an optimal roadmap.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {sortedTasks.map((task) => {
              const isExpanded = expandedTaskId === task.id;
              
              // Count subtask progress
              const totalSubs = task.subtasks.length;
              const completedSubs = task.subtasks.filter(s => s.isCompleted).length;
              const progressPct = totalSubs > 0 ? Math.round((completedSubs / totalSubs) * 100) : 0;

              // Color mapping for left borders & indicator highlights
              let urgencyColor = "border-l-emerald-500";
              let badgeBg = "bg-emerald-50 text-emerald-700 border-emerald-100";
              
              if (task.priority === 'critical') {
                urgencyColor = "border-l-rose-500";
                badgeBg = "bg-rose-50 text-rose-700 border-rose-100";
              } else if (task.priority === 'high') {
                urgencyColor = "border-l-amber-500";
                badgeBg = "bg-amber-50 text-amber-700 border-amber-100";
              } else if (task.priority === 'medium') {
                urgencyColor = "border-l-emerald-500";
                badgeBg = "bg-emerald-50 text-emerald-700 border-emerald-100";
              }

              return (
                <div
                  key={task.id}
                  className={`bg-white border border-slate-200 rounded-2xl border-l-4 ${urgencyColor} ${
                    task.isCompleted ? "opacity-60 bg-slate-50/50" : ""
                  } shadow-sm transition-all duration-200 overflow-hidden`}
                >
                  <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 border text-[9px] font-bold uppercase tracking-wider rounded ${badgeBg}`}>
                          {task.priority}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          Priority Score: {calculateUrgencyScore(task.priority, task.importanceScore)}
                        </span>
                        {task.isCompleted && (
                          <span className="px-2 py-0.5 bg-emerald-100 border border-emerald-200 text-emerald-800 text-[9px] font-bold uppercase tracking-wider rounded">
                            Done
                          </span>
                        )}
                      </div>

                      <h4 className={`text-lg font-bold text-slate-900 tracking-tight ${task.isCompleted ? "line-through text-slate-400" : ""}`}>
                        {task.title}
                      </h4>
                      
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock size={12} className="text-slate-400" />
                          Due: <span className="text-slate-700 font-semibold">{task.deadline}</span>
                        </span>
                        <span>Effort: <span className="text-slate-700">{task.estimatedEffort} min</span></span>
                        <span>Steps: <span className="text-slate-700">{completedSubs}/{totalSubs} completed</span></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      {/* Overall Progress Slider */}
                      <div className="w-24 bg-slate-100 border border-slate-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-emerald-600 h-full transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono font-bold text-slate-700 w-8 text-right">
                        {progressPct}%
                      </span>

                      {/* Expand / Actions */}
                      <button
                        onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                        className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all"
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>

                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-50 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {/* Expanded roadmap containing subtasks */}
                  {isExpanded && (
                    <div className="bg-slate-50/50 p-5 border-t border-slate-100 space-y-4 animate-slideDown">
                      <div className="space-y-1">
                        <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Co-pilot Roadmap</h5>
                        {task.aiReasoning && (
                          <p className="text-xs text-slate-600 leading-normal bg-white border border-slate-200 p-3 rounded-xl italic">
                            💡 "{task.aiReasoning}"
                          </p>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Subtask Execution</h5>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                          {task.subtasks.map((sub) => (
                            <button
                              key={sub.id}
                              onClick={() => onToggleSubtask(task.id, sub.id)}
                              className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all duration-200 ${
                                sub.isCompleted
                                  ? "bg-emerald-50/60 border-emerald-100 text-slate-400"
                                  : "bg-white border-slate-200 text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span className={`w-4 h-4 rounded border flex items-center justify-center transition-all shrink-0 ${
                                  sub.isCompleted 
                                    ? "bg-emerald-600 border-emerald-600 text-white" 
                                    : "border-slate-300 group-hover:border-slate-400"
                                }`}>
                                  {sub.isCompleted && "✓"}
                                </span>
                                <span className={`text-xs truncate ${sub.isCompleted ? "line-through text-slate-400" : ""}`}>
                                  {sub.title}
                                </span>
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 shrink-0 flex items-center gap-1 ml-2">
                                <Clock size={10} />
                                {sub.estimatedMinutes}m
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
