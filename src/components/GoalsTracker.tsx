import React, { useState } from "react";
import { 
  Target, 
  Plus, 
  Trash2, 
  Flame, 
  CheckCircle, 
  Sparkles, 
  Smile, 
  TrendingUp,
  Award
} from "lucide-react";
import { Habit } from "../types";

interface GoalsTrackerProps {
  habits: Habit[];
  onAddHabit: (habit: Habit) => void;
  onDeleteHabit: (habitId: string) => void;
  onCompleteHabit: (habitId: string, customAdvice: string) => void;
}

export default function GoalsTracker({
  habits,
  onAddHabit,
  onDeleteHabit,
  onCompleteHabit
}: GoalsTrackerProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newFrequency, setNewFrequency] = useState<'daily' | 'weekly'>('daily');
  const [celebratedHabit, setCelebratedHabit] = useState<string | null>(null);
  const [encouragementText, setEncouragementText] = useState("");

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newHabit: Habit = {
      id: `habit_${Date.now()}`,
      title: newTitle.trim(),
      frequency: newFrequency,
      streak: 0,
      aiEncouragement: "Build muscle memory! Start small and let consistency compound."
    };

    onAddHabit(newHabit);
    setNewTitle("");
  };

  // Pre-compiled highly tailored empathetic AI co-pilot encouragement quotes to prevent slow roundtrips while keeping consistency
  const getEncouragementForHabit = (title: string, currentStreak: number) => {
    const quotes = [
      `Consistency over intensity. Completing this step on streak Day ${currentStreak} is a massive win for your future self!`,
      `The hardest part is simply starting, and you just did that. No guilt, no stress — only compounding progress.`,
      `Even a 5-minute effort is infinitely better than 0. You are keeping the momentum alive. Proud of you!`,
      `Your brain learns from consistency. Checking this off reinforces your capability. Keep this streak hot!`,
      `You are making high performance look effortless. Small daily deposits are building massive leverage.`,
      `No pressure, no judgment. You showed up today, and that's the only standard that matters.`
    ];

    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("study") || lowerTitle.includes("work") || lowerTitle.includes("code")) {
      return `Academic excellence is built in quiet daily efforts, not 2:00 AM panic-crams. Checking off '${title}' today keeps you fully prepared. Streak: ${currentStreak}!`;
    }
    if (lowerTitle.includes("exercise") || lowerTitle.includes("run") || lowerTitle.includes("gym") || lowerTitle.includes("walk")) {
      return `Physical movement resets stress levels and flushes cortisol. Awesome job doing '${title}' to support both mind and body. Streak is up to ${currentStreak}!`;
    }
    if (lowerTitle.includes("hydrate") || lowerTitle.includes("water")) {
      return `Hydration is cognitive fuel. Your brain runs on water, and you're keeping it top-tier. Day ${currentStreak} strong!`;
    }
    if (lowerTitle.includes("meditate") || lowerTitle.includes("breathe") || lowerTitle.includes("sleep")) {
      return `Stopping to center yourself is critical when executing under heavy loads. Great job taking care of your mental state today. Streak: ${currentStreak}!`;
    }

    // fallback random quote
    const randomIdx = Math.floor(Math.random() * quotes.length);
    return quotes[randomIdx];
  };

  const handleCompleteWithAI = (habit: Habit) => {
    const todayStr = new Date().toISOString().split("T")[0];
    if (habit.lastCompletedDate === todayStr) {
      // already complete today
      return;
    }

    const nextStreak = habit.streak + 1;
    const advice = getEncouragementForHabit(habit.title, nextStreak);
    
    setEncouragementText(advice);
    setCelebratedHabit(habit.id);
    onCompleteHabit(habit.id, advice);

    // clear toast after 8 seconds
    setTimeout(() => {
      setCelebratedHabit(null);
    }, 8000);
  };

  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div className="space-y-8 pb-12">
      
      {/* Tracker Intro and Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Habit Form Side */}
        <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm h-fit space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <Target size={18} className="text-emerald-600" />
              Establish a Mindset Goal
            </h2>
            <p className="text-xs text-slate-500">
              Forming positive daily habits protects you from eleventh-hour burnout.
            </p>
          </div>

          <form onSubmit={handleCreateHabit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Goal Title</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Code for 30 mins, Hydrate daily"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 focus:border-emerald-500 focus:bg-white rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none text-xs transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Frequency</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setNewFrequency('daily')}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    newFrequency === 'daily'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Daily
                </button>
                <button
                  type="button"
                  onClick={() => setNewFrequency('weekly')}
                  className={`py-2 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                    newFrequency === 'weekly'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-none transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus size={14} /> Add Habit Goal
            </button>
          </form>
        </div>

        {/* Habit List side */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="text-lg font-sans font-bold text-slate-900 tracking-tight flex items-center gap-2">
              Habits Arena
            </h3>
            <span className="text-xs text-slate-500">Track milestones and AI blessings</span>
          </div>

          {/* Real-time Toast Encouragement Banner */}
          {celebratedHabit && (
            <div className="bg-emerald-50/50 p-5 rounded-xl border border-emerald-200/80 shadow-none flex items-start gap-4 animate-fadeIn">
              <div className="p-3 bg-white border border-emerald-200 rounded-xl text-emerald-600 shrink-0">
                <Sparkles size={18} className="animate-spin" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 flex items-center gap-1.5">
                  <Award size={12} /> Proactive AI Cheerleader Blessing
                </h4>
                <p className="text-xs text-slate-700 leading-relaxed font-sans italic">
                  "{encouragementText}"
                </p>
              </div>
            </div>
          )}

          {habits.length === 0 ? (
            <div className="text-center py-24 bg-slate-50 border border-dashed border-slate-200 rounded-2xl space-y-4">
              <Target size={36} className="mx-auto text-slate-350" />
              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-slate-600">Habits catalog is currently empty.</p>
                <p className="text-xs text-slate-450 max-w-sm mx-auto font-medium">Create a daily routine goal to train your task stamina and prevent procrastination.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {habits.map((habit) => {
                const isCompletedToday = habit.lastCompletedDate === todayStr;

                return (
                  <div
                    key={habit.id}
                    className={`bg-white border border-slate-200 rounded-2xl p-5 space-y-4 relative overflow-hidden group hover:border-slate-300 transition-all duration-150 ${
                      isCompletedToday ? "border-emerald-300 bg-emerald-50/10" : ""
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <div className="space-y-1">
                        <span className="px-2 py-0.5 border border-slate-150 bg-slate-50 rounded text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                          {habit.frequency}
                        </span>
                        <h4 className="text-base font-bold text-slate-900 tracking-tight pt-1">
                          {habit.title}
                        </h4>
                      </div>

                      <button
                        onClick={() => onDeleteHabit(habit.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Streaks counter */}
                    <div className="flex items-center gap-4 border-t border-slate-100 pt-3.5 justify-between">
                      <div className="flex items-center gap-1.5">
                        <Flame size={18} className={habit.streak > 0 ? "text-amber-500 animate-pulse" : "text-slate-400"} />
                        <span className="text-xs text-slate-500 font-medium">
                          Streak: <b className="font-mono text-slate-800 text-sm">{habit.streak}</b> days
                        </span>
                      </div>

                      <button
                        onClick={() => handleCompleteWithAI(habit)}
                        disabled={isCompletedToday}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 border transition-all cursor-pointer ${
                          isCompletedToday
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700 cursor-not-allowed"
                            : "bg-white hover:bg-emerald-600 border-slate-200 text-slate-700 hover:text-white"
                        }`}
                      >
                        <CheckCircle size={14} />
                        {isCompletedToday ? "Locked Today" : "Done Today"}
                      </button>
                    </div>

                    {/* Last encouragement line */}
                    {habit.aiEncouragement && !isCompletedToday && (
                      <p className="text-[11px] text-slate-400 truncate italic pt-1">
                        💬 {habit.aiEncouragement}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
