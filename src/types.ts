export interface SubTask {
  id: string;
  title: string;
  isCompleted: boolean;
  estimatedMinutes: number;
}

export interface Task {
  id: string;
  title: string;
  originalText: string;
  deadline: string; // ISO string or user-friendly string
  priority: 'low' | 'medium' | 'high' | 'critical';
  subtasks: SubTask[];
  importanceScore: number; // 1 to 10 scale
  estimatedEffort: number; // total estimated minutes
  urgencyScore: number; // Calculated score based on proximity to deadline and importance
  aiReasoning: string; // Proactive explanation of why this was prioritized
  isCompleted: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly';
  streak: number;
  lastCompletedDate?: string; // YYYY-MM-DD format
  aiEncouragement?: string; // Personalized motivation from Gemini
}

export interface ScheduleItem {
  id: string;
  timeSlot: string; // e.g., "09:00 AM - 10:15 AM"
  title: string;
  type: 'task' | 'habit' | 'break';
  referenceId?: string; // connects to task or habit
  reason: string; // why it's scheduled here
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  createdAt: string;
}

export interface AIAdvice {
  generalTips: string[];
  immediateAction: string;
  reminderEscalation?: {
    taskId: string;
    title: string;
    warning: string;
    suggestion: 'cut-scope' | 'ask-help' | 'reschedule';
    text: string;
  };
}
