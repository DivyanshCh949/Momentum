import React, { useState } from "react";
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  AlertTriangle, 
  Smile, 
  CheckSquare, 
  Flame,
  ShieldCheck
} from "lucide-react";
import { Task, Habit } from "../types";

interface CalendarViewProps {
  tasks: Task[];
  habits: Habit[];
}

export default function CalendarView({ tasks, habits }: CalendarViewProps) {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  // Generate date objects for the current viewed week (Monday to Sunday)
  const getWeekDates = () => {
    const dates = [];
    const today = new Date();
    // Get first day of current week (Monday)
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1); // Adjust when Sunday
    const startOfWeek = new Date(today.setDate(diff + (currentWeekOffset * 7)));

    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(startOfWeek);
      nextDay.setDate(startOfWeek.getDate() + i);
      dates.push(nextDay);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  // Simple heuristic helper to match task deadlines to calendar dates
  const getTasksForDate = (date: Date) => {
    const dateStr = date.toDateString();
    
    return tasks.filter(task => {
      if (task.isCompleted) return false;
      
      const deadlineLower = task.deadline.toLowerCase();
      const taskCreatedDate = new Date(task.createdAt);

      // Match "today", "tomorrow", or specific days of week
      if (deadlineLower.includes("today") && dateStr === new Date().toDateString()) {
        return true;
      }
      
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      if (deadlineLower.includes("tomorrow") && dateStr === tomorrow.toDateString()) {
        return true;
      }

      // Try checking if date name is in deadline (e.g. "Friday")
      const dayName = date.toLocaleDateString("en-US", { weekday: "long" }).toLowerCase();
      if (deadlineLower.includes(dayName)) {
        // Double check matching week offset to prevent scheduling all future Fridays on this Friday
        const diffInDays = Math.round((date.getTime() - taskCreatedDate.getTime()) / (1000 * 3600 * 24));
        if (diffInDays >= -3 && diffInDays <= 7) {
          return true;
        }
      }

      // Check ISO parse fallback if possible
      try {
        const parsedDeadline = new Date(task.deadline);
        if (!isNaN(parsedDeadline.getTime()) && parsedDeadline.toDateString() === dateStr) {
          return true;
        }
      } catch (e) {
        // fallback
      }

      // Fallback: If deadline doesn't match, map heavy high/critical tasks on today/tomorrow
      if (indexDateToTodayRelative(date) === 0 && (deadlineLower.includes("hour") || task.priority === 'critical')) {
        return true;
      }

      return false;
    });
  };

  const indexDateToTodayRelative = (date: Date) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const target = new Date(date);
    target.setHours(0,0,0,0);
    return Math.round((target.getTime() - today.getTime()) / (1000 * 3600 * 24));
  };

  // Calculate day stress levels based on task load and priority weights
  const calculateDayStress = (dayTasks: Task[]) => {
    let score = 0;
    dayTasks.forEach(t => {
      if (t.priority === 'critical') score += 15;
      else if (t.priority === 'high') score += 10;
      else if (t.priority === 'medium') score += 5;
      else score += 2;
    });

    if (score >= 20) return { label: "High Crunch Risk", color: "text-rose-700 bg-rose-50 border-rose-100", icon: Flame };
    if (score >= 8) return { label: "Moderate Load", color: "text-amber-700 bg-amber-50 border-amber-100", icon: AlertTriangle };
    return { label: "Calm / Clear", color: "text-emerald-700 bg-emerald-50 border-emerald-100", icon: ShieldCheck };
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Calendar Header Nav */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 border border-slate-150 rounded-xl text-slate-700">
            <Calendar size={22} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Timeline Calendar</h2>
            <p className="text-xs text-slate-500 font-medium">Manage task load distribution across the week</p>
          </div>
        </div>

        {/* Pager */}
        <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-xl border border-slate-200 self-stretch sm:self-auto justify-between">
          <button
            onClick={() => setCurrentWeekOffset(prev => prev - 1)}
            className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-xs font-semibold text-slate-700 px-3">
            {currentWeekOffset === 0 ? "This Week" : currentWeekOffset === 1 ? "Next Week" : `Week Offset: ${currentWeekOffset}`}
          </span>
          <button
            onClick={() => setCurrentWeekOffset(prev => prev + 1)}
            className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Bento Grid layout of Days */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {weekDates.map((date, index) => {
          const isToday = date.toDateString() === new Date().toDateString();
          const dayTasks = getTasksForDate(date);
          const stress = calculateDayStress(dayTasks);
          const StressIcon = stress.icon;

          return (
            <div 
              key={index} 
              className={`flex flex-col min-h-[360px] bg-white border rounded-2xl p-4 space-y-4 hover:border-slate-300 transition-all shadow-sm ${
                isToday ? "border-emerald-500/30 ring-1 ring-emerald-500/10 bg-emerald-50/10" : "border-slate-200"
              }`}
            >
              {/* Day details */}
              <div className="border-b border-slate-100 pb-3 space-y-1">
                <span className="text-xs text-slate-400 font-medium block">
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <div className="flex items-baseline justify-between">
                  <span className={`text-2xl font-sans font-bold tracking-tight ${
                    isToday ? "text-emerald-600" : "text-slate-900"
                  }`}>
                    {date.getDate()}
                  </span>
                  {isToday && (
                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">
                      Today
                    </span>
                  )}
                </div>
              </div>

              {/* Stress risk gauge */}
              <div className={`p-2 rounded-lg border text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${stress.color}`}>
                <StressIcon size={12} />
                {stress.label}
              </div>

              {/* Task list inside day */}
              <div className="flex-1 space-y-2 overflow-y-auto max-h-[220px] pr-1">
                {dayTasks.length === 0 ? (
                  <div className="py-12 text-center text-[11px] text-slate-400 space-y-1 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                    <Smile className="mx-auto text-slate-300" size={16} />
                    <span>No deadlines</span>
                  </div>
                ) : (
                  dayTasks.map(task => {
                    let dotColor = "bg-emerald-500";
                    if (task.priority === 'critical') dotColor = "bg-rose-500";
                    else if (task.priority === 'high') dotColor = "bg-amber-500";
                    else if (task.priority === 'medium') dotColor = "bg-emerald-500";

                    return (
                      <div 
                        key={task.id} 
                        className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl space-y-1 shadow-sm group hover:border-slate-200 transition-all"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                          <h4 className="text-[11px] font-semibold text-slate-800 truncate flex-1">
                            {task.title}
                          </h4>
                        </div>
                        <p className="text-[9px] font-mono text-slate-400 flex items-center gap-1">
                          <Clock size={10} />
                          {task.deadline}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Habit display overlay */}
              {habits.length > 0 && indexDateToTodayRelative(date) <= 0 && (
                <div className="border-t border-slate-100 pt-3 space-y-1.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 block">Recurring Habits</span>
                  <div className="flex flex-wrap gap-1">
                    {habits.slice(0, 3).map(habit => (
                      <span 
                        key={habit.id} 
                        title={`${habit.title} (Streak: ${habit.streak})`}
                        className="px-1.5 py-0.5 bg-slate-50 border border-slate-150 text-[10px] text-slate-600 rounded cursor-help font-medium hover:border-slate-300 transition-all"
                      >
                        🔥 {habit.streak} {habit.title.substring(0, 6)}...
                      </span>
                    ))}
                  </div>
                </div>
              )}

            </div>
          );
        })}
      </div>

    </div>
  );
}
