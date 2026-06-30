import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Clock, 
  CheckSquare, 
  Calendar, 
  ArrowRight, 
  ArrowLeft, 
  X, 
  Zap, 
  Mic, 
  Smile, 
  Flame, 
  HelpCircle, 
  CheckCircle2, 
  Mail, 
  Play,
  RotateCcw
} from "lucide-react";

interface OnboardingFlowProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OnboardingFlow({ isOpen, onClose }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Simulated state for interactive Step 2 (Smart Task input)
  const [simulatedInput, setSimulatedInput] = useState("Write project proposal by tomorrow night high priority");
  const [isDeconstructing, setIsDeconstructing] = useState(false);
  const [simulatedTaskOutput, setSimulatedTaskOutput] = useState<any>(null);

  // Simulated state for interactive Step 3 (Immediate Action widget)
  const [immediateActionCompleted, setImmediateActionCompleted] = useState(false);

  // Simulated state for interactive Step 5 (Chat Assistant)
  const [simulatedChatHistory, setSimulatedChatHistory] = useState<Array<{role: 'user' | 'model', text: string}>>([
    { role: 'model', text: "Hey! Let's handle this backlog. What is causing the most stress right now?" }
  ]);
  const [isChatTyping, setIsChatTyping] = useState(false);

  if (!isOpen) return null;

  // Run the deconstruction simulator
  const handleSimulateDeconstruct = () => {
    setIsDeconstructing(true);
    setTimeout(() => {
      setSimulatedTaskOutput({
        title: "Draft Project Proposal",
        deadline: "Tomorrow 9:00 PM",
        priority: "high",
        reason: "Tackling the introduction first breaks the blank-page syndrome and secures momentum.",
        subtasks: [
          { title: "Outline core objectives", minutes: 15 },
          { title: "Write executive summary", minutes: 30 },
          { title: "Review criteria checkbox list", minutes: 10 }
        ]
      });
      setIsDeconstructing(false);
    }, 1200);
  };

  // Reset interactive states
  const resetInteractiveStep = (step: number) => {
    if (step === 1) {
      setSimulatedTaskOutput(null);
      setSimulatedInput("Write project proposal by tomorrow night high priority");
    } else if (step === 2) {
      setImmediateActionCompleted(false);
    } else if (step === 4) {
      setSimulatedChatHistory([
        { role: 'model', text: "Hey! Let's handle this backlog. What is causing the most stress right now?" }
      ]);
    }
  };

  const steps = [
    // STEP 1: Introduce the Agent
    {
      title: "Rescue Your Schedule",
      subtitle: "Meet your proactive AI schedule co-pilot",
      content: (
        <div className="space-y-5 text-center py-4">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center bg-emerald-50 border border-emerald-100 rounded-3xl text-emerald-600 shadow-sm">
            <motion.div
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0]
              }}
              transition={{ 
                repeat: Infinity,
                duration: 4,
                ease: "easeInOut"
              }}
            >
              <Zap size={48} className="text-emerald-500 fill-emerald-100" />
            </motion.div>
            <span className="absolute -top-1 -right-1 flex h-5 w-5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-5 w-5 bg-emerald-500 items-center justify-center text-[9px] font-bold text-white">🚨</span>
            </span>
          </div>

          <div className="space-y-2.5 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              An AI Agent Built for Deadlines
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              Welcome to <b>The Last-Minute Life Saver</b>. Unlike standard calendar apps that just watch you fail, this co-pilot continuously looks for crunch risks, cuts bloated scope, drafts postponement requests, and outlines bite-sized daily tracks to keep you calm and in control.
            </p>
          </div>

          <div className="bg-emerald-50/50 border border-emerald-100/80 p-4 rounded-2xl max-w-sm mx-auto text-left flex items-start gap-3">
            <Sparkles className="text-emerald-600 shrink-0 mt-0.5 animate-pulse" size={16} />
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Proactive Mindset</span>
              <p className="text-[11px] text-slate-600 leading-normal">
                When stress goes high, working memory goes low. Our algorithms structure your day so you can focus on exactly one step at a time.
              </p>
            </div>
          </div>
        </div>
      )
    },

    // STEP 2: Smart Task Deconstruction (Interactive Tutorial)
    {
      title: "Deconstruct Your Deadlines",
      subtitle: "Tutorial: Speak or type to draft structured roadmaps",
      content: (
        <div className="space-y-4 text-left">
          <p className="text-slate-500 text-xs leading-relaxed text-center max-w-lg mx-auto mb-2">
            Add any messy task naturally. The co-pilot extracts the deadline, auto-assigns the priority, breaks down subtasks, and provides AI reasoning.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 space-y-4 max-w-lg mx-auto">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Try entering a task:</label>
                <button 
                  onClick={() => resetInteractiveStep(1)}
                  className="text-[10px] text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-1"
                >
                  <RotateCcw size={10} /> Reset
                </button>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={simulatedInput}
                  onChange={(e) => setSimulatedInput(e.target.value)}
                  placeholder="e.g. Finish writing history essay by Thursday noon..."
                  className="w-full pr-10 pl-3.5 py-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-xl text-xs text-slate-800 transition-all font-medium"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mic size={14} />
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSimulateDeconstruct}
                disabled={isDeconstructing || !simulatedInput.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-400 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isDeconstructing ? "Gemini is analyzing..." : "Deconstruct Task (Simulate)"}
                <Sparkles size={12} />
              </button>
            </div>

            {/* Simulated Deconstruction Output */}
            <AnimatePresence mode="wait">
              {simulatedTaskOutput ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-white border border-emerald-100 p-4 rounded-xl space-y-3"
                >
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <span className="text-[10px] font-extrabold text-emerald-700 uppercase tracking-wide bg-emerald-50 px-2 py-0.5 rounded">
                      AI Proposal Output
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 font-medium">Priority: {simulatedTaskOutput.priority}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Extracted Title</span>
                      <p className="font-bold text-slate-800">{simulatedTaskOutput.title}</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold">Auto-set Deadline</span>
                      <p className="font-semibold text-slate-700 flex items-center gap-1">
                        <Clock size={10} /> {simulatedTaskOutput.deadline}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] bg-slate-50 border border-slate-100 p-2.5 rounded-lg text-slate-600 italic">
                    💡 <b>AI Agent logic:</b> "{simulatedTaskOutput.reason}"
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider font-bold block">Generated Subtasks Execution Track</span>
                    <div className="space-y-1">
                      {simulatedTaskOutput.subtasks.map((sub: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-[10px] bg-slate-50 border border-slate-100 px-2 py-1.5 rounded text-slate-700">
                          <span className="truncate pr-2">✓ {sub.title}</span>
                          <span className="font-mono text-slate-400 text-[9px] shrink-0">{sub.minutes}m</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ) : isDeconstructing ? (
                <div className="py-8 text-center bg-white rounded-xl border border-dashed border-slate-200">
                  <div className="w-5 h-5 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-[11px] text-slate-400">Extracting entity structures and estimated efforts...</p>
                </div>
              ) : (
                <div className="py-8 text-center bg-white rounded-xl border border-dashed border-slate-200 text-slate-400 text-[11px]">
                  Click the button above to test how Gemini parses and estimates your workload.
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )
    },

    // STEP 3: The "What to Do Right Now" Anchor Widget
    {
      title: "One Task to Rule Them All",
      subtitle: "Tutorial: Defeating cognitive overload",
      content: (
        <div className="space-y-4 text-left">
          <p className="text-slate-500 text-xs leading-relaxed text-center max-w-lg mx-auto">
            When deadlines pile up, choosing what to do leads to procrastination. The <b>"What to do right now"</b> widget isolates the single most crucial step you need to start immediately.
          </p>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm max-w-lg mx-auto space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600">What to do right now</span>
              </div>
              <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-100">
                Critical Focus
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 block font-semibold">From task: Write chemistry report</span>
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <CheckSquare size={14} className="text-emerald-500" />
                  Draft Chapter 4 calculations sheet
                </h4>
                <p className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Clock size={10} />
                  Estimated: 15 minutes
                </p>
              </div>

              <button
                onClick={() => setImmediateActionCompleted(!immediateActionCompleted)}
                className={`px-4 py-2 rounded-xl text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
                  immediateActionCompleted 
                    ? "bg-emerald-100 border-emerald-200 text-emerald-700" 
                    : "bg-emerald-50 hover:bg-emerald-600 border-emerald-200 hover:border-emerald-500 text-emerald-700 hover:text-white"
                }`}
              >
                {immediateActionCompleted ? "✓ Completed!" : "Complete Step!"}
              </button>
            </div>

            <AnimatePresence>
              {immediateActionCompleted && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-emerald-50 border border-emerald-100 p-3 rounded-xl text-center space-y-1"
                >
                  <p className="text-[11px] font-bold text-emerald-800 flex items-center justify-center gap-1.5">
                    <Smile size={14} /> Feel the high of checking off small victories!
                  </p>
                  <p className="text-[10px] text-slate-500 leading-normal">
                    Completing this step instantly triggers a background recalculation. Your co-pilot automatically updates advice, schedules, and stress metrics!
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )
    },

    // STEP 4: Continuously Optimized Daily Timeline
    {
      title: "Hourly Optimized Roadmap",
      subtitle: "Tutorial: Continuous scheduling and healthy integration",
      content: (
        <div className="space-y-4 text-center py-2">
          <p className="text-slate-500 text-xs leading-relaxed max-w-lg mx-auto">
            The AI Agent constructs a fluid, customized timeline for your day, interleaving strict deadlines with restorative habits to prevent burnout.
          </p>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-5 max-w-lg mx-auto space-y-3 text-left">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Daily Timeline Flow</span>
              <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded font-bold">Hourly Dynamic</span>
            </div>

            <div className="space-y-2">
              <div className="flex items-start gap-3 bg-white border border-slate-100 p-2.5 rounded-xl">
                <span className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[9px] font-mono text-slate-500 shrink-0 font-bold">09:00 AM</span>
                <div className="min-w-0">
                  <span className="px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 text-[8px] font-extrabold uppercase rounded tracking-wider">Tackling Blocker</span>
                  <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">Chapters 4 Review Equations</h4>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white border border-slate-100 p-2.5 rounded-xl border-l-3 border-l-amber-500">
                <span className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[9px] font-mono text-slate-500 shrink-0 font-bold">11:15 AM</span>
                <div className="min-w-0">
                  <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 text-[8px] font-extrabold uppercase rounded tracking-wider">Mindset Habit</span>
                  <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">Hydration & Deep Breathing Stretch</h4>
                </div>
              </div>

              <div className="flex items-start gap-3 bg-white border border-slate-100 p-2.5 rounded-xl opacity-60">
                <span className="px-2 py-1 bg-slate-50 border border-slate-200 rounded text-[9px] font-mono text-slate-500 shrink-0 font-bold">02:00 PM</span>
                <div className="min-w-0">
                  <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 text-[8px] font-extrabold uppercase rounded tracking-wider">Draft Phase</span>
                  <h4 className="text-xs font-bold text-slate-800 truncate mt-0.5">Outline Executive Summary Section</h4>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 text-center leading-normal italic pt-1">
              💡 <b>Tip:</b> As you complete items, this list keeps rearranging itself proactively!
            </p>
          </div>
        </div>
      )
    },

    // STEP 5: AI Emergency Adviser Chat (Interactive Tutorial)
    {
      title: "Emergency Co-Pilot Chat",
      subtitle: "Tutorial: Quick tactics & extension request drafting",
      content: (
        <div className="space-y-4 text-left">
          <p className="text-slate-500 text-xs leading-relaxed text-center max-w-lg mx-auto">
            Need an extra day or want to cut task scope to save your grades? The <b>Adviser Chat</b> has visibility over your tasks and streaks. It can instantly draft tactical emails.
          </p>

          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden max-w-lg mx-auto flex flex-col h-60 shadow-sm">
            {/* Simulated Chat Window */}
            <div className="p-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wider">Adviser Chat Simulator</span>
              <button 
                onClick={() => resetInteractiveStep(4)}
                className="text-[9px] text-emerald-600 font-bold flex items-center gap-0.5"
              >
                <RotateCcw size={8} /> Restart Chat
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-3.5 text-[11px] bg-slate-50/50">
              {simulatedChatHistory.map((chat, idx) => (
                <div key={idx} className={`flex gap-2 max-w-[85%] ${chat.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                  <div className={`w-5 h-5 rounded-full shrink-0 flex items-center justify-center text-[9px] font-bold ${
                    chat.role === 'user' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                  }`}>
                    {chat.role === 'user' ? 'U' : 'AI'}
                  </div>
                  <div className={`p-2.5 rounded-xl border leading-relaxed ${
                    chat.role === 'user' ? 'bg-emerald-600 text-white border-emerald-500 rounded-tr-none' : 'bg-white text-slate-700 border-slate-200 rounded-tl-none'
                  }`}>
                    {chat.role === 'model' && chat.text.includes("Dear") ? (
                      <div className="font-mono bg-slate-50 border border-slate-150 p-2 rounded text-[10px] whitespace-pre-line text-slate-600">
                        {chat.text}
                      </div>
                    ) : (
                      <span>{chat.text}</span>
                    )}
                  </div>
                </div>
              ))}

              {isChatTyping && (
                <div className="flex gap-2 max-w-[85%]">
                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 shrink-0 flex items-center justify-center text-[9px]">AI</div>
                  <div className="bg-white border border-slate-200 px-3 py-2 rounded-xl text-slate-400">
                    <span className="inline-block animate-bounce mr-0.5">•</span>
                    <span className="inline-block animate-bounce mr-0.5 delay-100">•</span>
                    <span className="inline-block animate-bounce delay-200">•</span>
                  </div>
                </div>
              )}
            </div>

            {/* Simulated clickable inputs */}
            <div className="p-2 border-t border-slate-100 bg-white flex gap-1.5 overflow-x-auto max-w-full">
              <button
                disabled={isChatTyping || simulatedChatHistory.length > 1}
                onClick={() => {
                  const newUserMsg = { role: 'user' as const, text: "Draft an email for a 1-day extension" };
                  setSimulatedChatHistory(prev => [...prev, newUserMsg]);
                  setIsChatTyping(true);
                  setTimeout(() => {
                    setSimulatedChatHistory(prev => [...prev, {
                      role: 'model' as const,
                      text: "Dear Professor,\n\nI am reaching out regarding my current workload. Due to unavoidable overlap in deadlines, I would highly appreciate a brief 1-day extension on the Project Proposal. I can submit an MVP version right now, or deliver the polished result by Friday morning.\n\nThank you,\n[Name]"
                    }]);
                    setIsChatTyping(false);
                  }, 1500);
                }}
                className="px-2.5 py-1 text-[9px] font-semibold bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg shrink-0 transition-all cursor-pointer"
              >
                ✉️ Extension SOS Draft
              </button>
              <button
                disabled={isChatTyping || simulatedChatHistory.length > 1}
                onClick={() => {
                  const newUserMsg = { role: 'user' as const, text: "How can I cut scope on my history essay?" };
                  setSimulatedChatHistory(prev => [...prev, newUserMsg]);
                  setIsChatTyping(true);
                  setTimeout(() => {
                    setSimulatedChatHistory(prev => [...prev, {
                      role: 'model' as const,
                      text: "Let's streamline! ⚡ Instead of writing 15 points, focus on just 3 primary arguments with 1 solid case study. You'll cut drafting time by 60% while meeting all the marking rubric necessities."
                    }]);
                    setIsChatTyping(false);
                  }, 1500);
                }}
                className="px-2.5 py-1 text-[9px] font-semibold bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 border border-slate-200 rounded-lg shrink-0 transition-all cursor-pointer"
              >
                ✂️ Scope Cutting Tips
              </button>
            </div>
          </div>
        </div>
      )
    },

    // STEP 6: Get Started
    {
      title: "You're Fully Equipped!",
      subtitle: "Welcoming you to a stress-free environment",
      content: (
        <div className="space-y-5 text-center py-4">
          <div className="w-20 h-20 bg-emerald-50 border border-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            >
              <Smile size={44} className="text-emerald-500" />
            </motion.div>
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-slate-900 tracking-tight">
              Calm and Clear Awaits
            </h3>
            <p className="text-slate-500 text-xs leading-relaxed">
              No matter how tight your deadline is, the first rule is to breathe. You now know how to deconstruct tasks, isolate your immediate anchor focus, follow the optimized timeline, and use the emergency chat adviser.
            </p>
          </div>

          <div className="max-w-sm mx-auto bg-emerald-50 border border-emerald-100 p-4 rounded-xl text-left text-xs text-emerald-800 flex items-center gap-3">
            <Flame className="text-amber-500 shrink-0" size={18} />
            <div>
              <p className="font-bold">Proactive Streak Challenge</p>
              <p className="text-[11px] text-slate-600 leading-normal">
                Finish at least 1 subtask today to kickstart your stress resistance. Let's conquer the clock!
              </p>
            </div>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl bg-white border border-slate-200 rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Onboarding Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100">
              <Sparkles size={14} />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-bold text-slate-400">Step {currentStep + 1} of {steps.length}</span>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-mono font-semibold">TUTORIAL GUIDE</span>
            </div>
          </div>
          
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg transition-all cursor-pointer"
            title="Close Tutorial"
          >
            <X size={16} />
          </button>
        </div>

        {/* Dynamic Step Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 md:px-8 bg-white">
          <div className="text-center md:text-left space-y-1 mb-5">
            <h2 className="text-xl md:text-2xl font-sans font-extrabold text-slate-900 tracking-tight">
              {steps[currentStep].title}
            </h2>
            <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wide">
              {steps[currentStep].subtitle}
            </p>
          </div>

          <div>
            {steps[currentStep].content}
          </div>
        </div>

        {/* Action Controls Footer */}
        <div className="px-6 py-4 border-t border-slate-150 flex justify-between items-center bg-slate-50 shrink-0">
          {/* Progress dots */}
          <div className="flex gap-1.5">
            {steps.map((_, idx) => (
              <span 
                key={idx} 
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStep 
                    ? "bg-emerald-600 w-4" 
                    : idx < currentStep 
                      ? "bg-emerald-300" 
                      : "bg-slate-200"
                }`}
              />
            ))}
          </div>

          <div className="flex gap-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft size={13} /> Back
              </button>
            )}

            <button
              onClick={handleNext}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-none cursor-pointer"
            >
              {currentStep === steps.length - 1 ? (
                <>Get Started! <Play size={12} className="fill-white" /></>
              ) : (
                <>Next <ArrowRight size={13} /></>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
