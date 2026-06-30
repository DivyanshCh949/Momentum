import React, { useState, useEffect } from "react";
import { Sparkles, HelpCircle, ShieldAlert } from "lucide-react";

import { Task, Habit, ScheduleItem, Message, AIAdvice } from "./types";
import Sidebar from "./components/Sidebar";
import TodayDashboard from "./components/TodayDashboard";
import TasksManager from "./components/TasksManager";
import CalendarView from "./components/CalendarView";
import GoalsTracker from "./components/GoalsTracker";
import AssistantChat from "./components/AssistantChat";
import OnboardingFlow from "./components/OnboardingFlow";

// Seed Data for visual polish and immediate usability demo
const SEED_TASKS: Task[] = [
  {
    id: "task_seed_1",
    title: "Final Chemistry prep sheet",
    originalText: "Prep chemistry sheet before Friday 5pm with high priority",
    deadline: "In 6 hours! (Today, 6:00 PM)",
    priority: "critical",
    importanceScore: 9,
    estimatedEffort: 90,
    urgencyScore: 49,
    aiReasoning: "The deadline is incredibly close with zero completed steps. Your cortisol is probably rising — let's focus on low-hanging fruit to build traction.",
    isCompleted: false,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    subtasks: [
      { id: "sub_seed_1", title: "Review chapter 4 organic synthesis notes", isCompleted: false, estimatedMinutes: 30 },
      { id: "sub_seed_2", title: "Solve previous year midterm calculations", isCompleted: false, estimatedMinutes: 40 },
      { id: "sub_seed_3", title: "Synthesize summary formula cheat card", isCompleted: false, estimatedMinutes: 20 },
    ]
  },
  {
    id: "task_seed_2",
    title: "Submit team project report",
    originalText: "Submit the team project report by Friday 5 PM",
    deadline: "Friday, 5:00 PM",
    priority: "high",
    importanceScore: 8,
    estimatedEffort: 120,
    urgencyScore: 38,
    aiReasoning: "A medium-effort team assignment with 3 days left. Tackling one step per day avoids an eleventh-hour crunch.",
    isCompleted: false,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
    subtasks: [
      { id: "sub_seed_4", title: "Compile feedback comments from teammates", isCompleted: true, estimatedMinutes: 30 },
      { id: "sub_seed_5", title: "Draft executive summary and conclusions", isCompleted: false, estimatedMinutes: 45 },
      { id: "sub_seed_6", title: "Polish reference index and citation blocks", isCompleted: false, estimatedMinutes: 20 },
      { id: "sub_seed_7", title: "Assemble PDF and submit on classroom portal", isCompleted: false, estimatedMinutes: 25 },
    ]
  }
];

const SEED_HABITS: Habit[] = [
  {
    id: "habit_seed_1",
    title: "Study/Focus for 30 minutes",
    frequency: "daily",
    streak: 4,
    lastCompletedDate: new Date(Date.now() - 3600000 * 24).toISOString().split("T")[0], // completed yesterday
    aiEncouragement: "Amazing consistency! Focus muscles are built one day at a time."
  },
  {
    id: "habit_seed_2",
    title: "Drink 3 Liters of Water",
    frequency: "daily",
    streak: 7,
    lastCompletedDate: new Date(Date.now() - 3600000 * 24).toISOString().split("T")[0],
    aiEncouragement: "Hydrated cells = hydrated intelligence. Your brain runs beautifully today!"
  },
  {
    id: "habit_seed_3",
    title: "Diaphragmatic stress-relief breathing",
    frequency: "daily",
    streak: 0,
    aiEncouragement: "Calming your nervous system is the ultimate hack for high-urgency focus."
  }
];

const SEED_SCHEDULE: ScheduleItem[] = [
  {
    id: "sched_seed_1",
    timeSlot: "09:00 AM - 10:00 AM",
    title: "Organic synthesis chapter 4 review",
    type: "task",
    referenceId: "task_seed_1",
    reason: "Your cognitive peak is in the morning. Knocking out this heavy conceptual block early minimizes deadline stress."
  },
  {
    id: "sched_seed_2",
    timeSlot: "10:15 AM - 10:30 AM",
    title: "Mindful breathing reset",
    type: "break",
    reason: "A quick 15-minute rest and stretching breaks down mental blocks and keeps your focus fresh."
  },
  {
    id: "sched_seed_3",
    timeSlot: "11:00 AM - 12:00 PM",
    title: "Midterm calculation exercises",
    type: "task",
    referenceId: "task_seed_1",
    reason: "Applying theory to actual equations cements the notes you just studied. Perfect tactical order!"
  },
  {
    id: "sched_seed_4",
    timeSlot: "02:00 PM - 02:45 PM",
    title: "Draft executive summary section",
    type: "task",
    referenceId: "task_seed_2",
    reason: "Afternoon slump is perfect for draft writing. Don't seek perfection here — just build initial momentum."
  },
  {
    id: "sched_seed_5",
    timeSlot: "04:30 PM - 04:50 PM",
    title: "Hydration & Walk reset",
    type: "habit",
    referenceId: "habit_seed_2",
    reason: "Staying hydrated is critical to maintaining vigilance as you enter the final afternoon sprint."
  }
];

const SEED_ADVICE: AIAdvice = {
  generalTips: [
    "Prioritize Chemistry synthesis review first. The 6-hour window is a high-cortisol zone — tackle it in bite-sized blocks.",
    "Drafting MVP versions of reports rather than polishing slide details prevents you from missing the submission entirely.",
    "Don't skip breathing resets. Stress blocks working memory. Relaxing your shoulders right now actually makes you study faster."
  ],
  immediateAction: "Solve chemistry equation calculations to clear the hardest conceptual blocker.",
  reminderEscalation: {
    taskId: "task_seed_1",
    title: "Chemistry Prep Sheet",
    warning: "0% subtasks done with less than 6 hours left!",
    suggestion: "cut-scope",
    text: "You are running extremely close on this prep sheet and haven't checked off chapters yet. I suggest cutting the formatting/review phase entirely. Focus strictly on writing down the formulas for Chapter 4 and doing 3 calculations. This guarantees 80% marks with 20% of the normal time!"
  }
};

const SEED_MESSAGES: Message[] = [
  {
    id: "msg_seed_1",
    role: "model",
    text: "Hello! I am your <b>Last-Minute Life Saver co-pilot</b>. 🚨\n\nI have evaluated your current queue. You have a **Chemistry Prep Sheet** due in **6 hours** with zero steps completed. Let's not panic. I've formulated a proactive action plan for you.\n\nType or speak to me (using the mic button) if you want to draft a postponement request, cut task scope, or need a step-by-step breakdown!",
    createdAt: new Date().toISOString()
  }
];

export default function App() {
  const [currentView, setCurrentView] = useState<'today' | 'tasks' | 'calendar' | 'goals' | 'assistant'>('today');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  
  // State buckets
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  // System/Config indicators
  const [apiKeyOk, setApiKeyOk] = useState(true);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(false);
  const [isLoadingAdvice, setIsLoadingAdvice] = useState(false);
  const [isGeneratingChat, setIsGeneratingChat] = useState(false);

  // Initialize from LocalStorage or seed data
  useEffect(() => {
    const storedTasks = localStorage.getItem("lifesaver_tasks");
    const storedHabits = localStorage.getItem("lifesaver_habits");
    const storedSchedule = localStorage.getItem("lifesaver_schedule");
    const storedAdvice = localStorage.getItem("lifesaver_advice");
    const storedMessages = localStorage.getItem("lifesaver_messages");

    if (storedTasks) setTasks(JSON.parse(storedTasks));
    else {
      setTasks(SEED_TASKS);
      localStorage.setItem("lifesaver_tasks", JSON.stringify(SEED_TASKS));
    }

    if (storedHabits) setHabits(JSON.parse(storedHabits));
    else {
      setHabits(SEED_HABITS);
      localStorage.setItem("lifesaver_habits", JSON.stringify(SEED_HABITS));
    }

    if (storedSchedule) setSchedule(JSON.parse(storedSchedule));
    else {
      setSchedule(SEED_SCHEDULE);
      localStorage.setItem("lifesaver_schedule", JSON.stringify(SEED_SCHEDULE));
    }

    if (storedAdvice) setAdvice(JSON.parse(storedAdvice));
    else {
      setAdvice(SEED_ADVICE);
      localStorage.setItem("lifesaver_advice", JSON.stringify(SEED_ADVICE));
    }

    if (storedMessages) setMessages(JSON.parse(storedMessages));
    else {
      setMessages(SEED_MESSAGES);
      localStorage.setItem("lifesaver_messages", JSON.stringify(SEED_MESSAGES));
    }

    const onboardingCompleted = localStorage.getItem("lifesaver_onboarding_completed");
    if (!onboardingCompleted) {
      setIsOnboardingOpen(true);
      localStorage.setItem("lifesaver_onboarding_completed", "true");
    }
  }, []);

  // Save changes helper
  const saveTasks = (updated: Task[]) => {
    setTasks(updated);
    localStorage.setItem("lifesaver_tasks", JSON.stringify(updated));
  };

  const saveHabits = (updated: Habit[]) => {
    setHabits(updated);
    localStorage.setItem("lifesaver_habits", JSON.stringify(updated));
  };

  const saveSchedule = (updated: ScheduleItem[]) => {
    setSchedule(updated);
    localStorage.setItem("lifesaver_schedule", JSON.stringify(updated));
  };

  const saveAdvice = (updated: AIAdvice | null) => {
    setAdvice(updated);
    if (updated) localStorage.setItem("lifesaver_advice", JSON.stringify(updated));
    else localStorage.removeItem("lifesaver_advice");
  };

  const saveMessages = (updated: Message[]) => {
    setMessages(updated);
    localStorage.setItem("lifesaver_messages", JSON.stringify(updated));
  };

  // Action: Add Task
  const handleAddTask = (newTask: Task) => {
    const updated = [newTask, ...tasks];
    saveTasks(updated);
    // Trigger proactive re-planning
    triggerProactiveReplan(updated, habits);
  };

  // Action: Delete Task
  const handleDeleteTask = (taskId: string) => {
    const updated = tasks.filter(t => t.id !== taskId);
    saveTasks(updated);
    triggerProactiveReplan(updated, habits);
  };

  // Action: Toggle Subtask checkbox
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        const updatedSubtasks = t.subtasks.map(s => {
          if (s.id === subtaskId) {
            return { ...s, isCompleted: !s.isCompleted };
          }
          return s;
        });

        // If all subtasks are complete, mark the task itself as complete
        const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every(s => s.isCompleted);
        return { 
          ...t, 
          subtasks: updatedSubtasks,
          isCompleted: allDone
        };
      }
      return t;
    });

    saveTasks(updated);
    // Auto re-assess advice immediately so the "Next Action" bubble changes right after completion!
    triggerProactiveReplan(updated, habits);
  };

  // Action: Cut Task Scope (from proactive advice button)
  const handleCutTaskScope = (taskId: string, newTitle: string, explanation: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          title: newTitle,
          aiReasoning: explanation,
          // Let's shorten subtasks or make them simpler
          subtasks: t.subtasks.map((sub, idx) => {
            if (idx >= 2) return { ...sub, title: `[CUT] ${sub.title} (Skipped for time)`, isCompleted: true };
            return sub;
          })
        };
      }
      return t;
    });

    saveTasks(updated);
    triggerProactiveReplan(updated, habits);
  };

  // Action: Reschedule Task
  const handleRescheduleTask = (taskId: string, newDeadline: string) => {
    const updated = tasks.map(t => {
      if (t.id === taskId) {
        return {
          ...t,
          deadline: newDeadline,
          priority: "medium" as const, // reduce priority stress
          aiReasoning: `Deadline rescheduled to ${newDeadline} to restore calm and focus.`
        };
      }
      return t;
    });

    saveTasks(updated);
    triggerProactiveReplan(updated, habits);
  };

  // Action: Add Habit
  const handleAddHabit = (newHabit: Habit) => {
    const updated = [newHabit, ...habits];
    saveHabits(updated);
  };

  // Action: Delete Habit
  const handleDeleteHabit = (habitId: string) => {
    const updated = habits.filter(h => h.id !== habitId);
    saveHabits(updated);
  };

  // Action: Check off habit
  const handleCompleteHabit = (habitId: string, customAdvice: string) => {
    const todayStr = new Date().toISOString().split("T")[0];
    const updated = habits.map(h => {
      if (h.id === habitId) {
        return {
          ...h,
          streak: h.streak + 1,
          lastCompletedDate: todayStr,
          aiEncouragement: customAdvice
        };
      }
      return h;
    });
    saveHabits(updated);
  };

  // Proactive automated trigger for AI schedule & advice re-planning
  const triggerProactiveReplan = (currentTasks: Task[], currentHabits: Habit[]) => {
    regenerateSchedule(currentTasks, currentHabits);
    regenerateAdvice(currentTasks, currentHabits);
  };

  // Endpoint Trigger: Optimize schedule hourly timeline
  const regenerateSchedule = async (currentTasks = tasks, currentHabits = habits) => {
    setIsLoadingSchedule(true);
    try {
      const response = await fetch("/api/schedule/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: currentTasks.filter(t => !t.isCompleted),
          habits: currentHabits,
          currentLocalTime: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error("API schedule failed");

      const data = await response.json();
      if (Array.isArray(data)) {
        const mapped = data.map((item: any, idx: number) => ({
          id: `sched_${Date.now()}_${idx}`,
          ...item
        }));
        saveSchedule(mapped);
      }
      setApiKeyOk(true);
    } catch (error) {
      console.warn("Unable to connect to AI scheduler, keeping cached plan:", error);
      setApiKeyOk(false);
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  // Endpoint Trigger: Co-pilot insights and panic warnings
  const regenerateAdvice = async (currentTasks = tasks, currentHabits = habits) => {
    setIsLoadingAdvice(true);
    try {
      const response = await fetch("/api/advice/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: currentTasks,
          habits: currentHabits,
          currentLocalTime: new Date().toISOString()
        })
      });

      if (!response.ok) throw new Error("API advice failed");

      const data = await response.json();
      saveAdvice(data);
      setApiKeyOk(true);
    } catch (error) {
      console.warn("Unable to connect to AI advisor, maintaining baseline co-pilot tips:", error);
      setApiKeyOk(false);
    } finally {
      setIsLoadingAdvice(false);
    }
  };

  // Endpoint Trigger: Conversational Assistant
  const handleSendMessage = async (text: string) => {
    const userMsg: Message = {
      id: `msg_user_${Date.now()}`,
      role: "user",
      text,
      createdAt: new Date().toISOString()
    };

    const nextMessages = [...messages, userMsg];
    saveMessages(nextMessages);
    setIsGeneratingChat(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          tasks: tasks.filter(t => !t.isCompleted),
          habits
        })
      });

      if (!response.ok) throw new Error("Chat api request failed");

      const data = await response.json();
      const modelMsg: Message = {
        id: `msg_model_${Date.now()}`,
        role: "model",
        text: data.text || "I was able to process your workload background context but couldn't formulate a textual summary. Let me know what step to tackle next!",
        createdAt: new Date().toISOString()
      };
      
      saveMessages([...nextMessages, modelMsg]);
      setApiKeyOk(true);
    } catch (error) {
      console.error("AI Assistant response failed:", error);
      setApiKeyOk(false);
      
      // Conversational offline-fallback
      const modelMsg: Message = {
        id: `msg_model_err_${Date.now()}`,
        role: "model",
        text: "I am having trouble establishing a connection to the Gemini server right now. Let's tackle the **Chemistry synthesis review** due soon to prevent stress build-up. Let me know if you checked off a subtask!",
        createdAt: new Date().toISOString()
      };
      saveMessages([...nextMessages, modelMsg]);
    } finally {
      setIsGeneratingChat(false);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      
      {/* Sidebar navigation */}
      <Sidebar 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        tasks={tasks}
        apiKeyOk={apiKeyOk}
        onShowTutorial={() => setIsOnboardingOpen(true)}
      />

      {/* Main content viewport */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        
        {/* Global sticky header */}
        <header className="px-8 py-4 border-b border-slate-200 flex items-center justify-between shrink-0 bg-white shadow-sm">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
              The Last-Minute Life Saver
            </h1>
            <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Prototype Active
            </span>
          </div>

          <div className="text-xs text-slate-500 font-mono hidden sm:block">
            Proactive AI Co-Pilot
          </div>
        </header>

        {/* Dynamic section viewport */}
        <div className="flex-1 overflow-y-auto px-8 py-6 max-w-7xl w-full mx-auto">
          {currentView === 'today' && (
            <TodayDashboard
              tasks={tasks}
              habits={habits}
              schedule={schedule}
              advice={advice}
              onToggleSubtask={handleToggleSubtask}
              onCompleteHabit={handleCompleteHabit}
              onRegenerateSchedule={() => regenerateSchedule()}
              onRegenerateAdvice={() => regenerateAdvice()}
              onCutTaskScope={handleCutTaskScope}
              onRescheduleTask={handleRescheduleTask}
              isLoadingSchedule={isLoadingSchedule}
              isLoadingAdvice={isLoadingAdvice}
              isDemo={!apiKeyOk}
            />
          )}

          {currentView === 'tasks' && (
            <TasksManager
              tasks={tasks}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onToggleSubtask={handleToggleSubtask}
              apiKeyOk={apiKeyOk}
            />
          )}

          {currentView === 'calendar' && (
            <CalendarView
              tasks={tasks}
              habits={habits}
            />
          )}

          {currentView === 'goals' && (
            <GoalsTracker
              habits={habits}
              onAddHabit={handleAddHabit}
              onDeleteHabit={handleDeleteHabit}
              onCompleteHabit={handleCompleteHabit}
            />
          )}

          {currentView === 'assistant' && (
            <AssistantChat
              messages={messages}
              tasks={tasks}
              habits={habits}
              onSendMessage={handleSendMessage}
              isGeneratingChat={isGeneratingChat}
            />
          )}
        </div>
      </main>

      {/* Interactive Onboarding Flow */}
      <OnboardingFlow 
        isOpen={isOnboardingOpen} 
        onClose={() => setIsOnboardingOpen(false)} 
      />
    </div>
  );
}
