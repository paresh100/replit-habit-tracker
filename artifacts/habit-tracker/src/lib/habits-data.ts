export const DAYS_IN_MAY = 31;
export const START_DAY_OF_WEEK = 5; // Friday (0=Sun)

export const WEEKS = [
  { label: 'W1', days: [1, 2, 3, 4, 5, 6, 7] },
  { label: 'W2', days: [8, 9, 10, 11, 12, 13, 14] },
  { label: 'W3', days: [15, 16, 17, 18, 19, 20, 21] },
  { label: 'W4', days: [22, 23, 24, 25, 26, 27, 28] },
  { label: 'W5', days: [29, 30, 31] },
];

export type HabitDef = { id: string; name: string; defaultGoal: number };

export type SectionDef = {
  id: string;
  title: string;
  theme: string;
  fillTheme: string;
  fillColor: string;
  habits: HabitDef[];
};

export const SECTIONS: SectionDef[] = [
  {
    id: 'morning',
    title: 'MORNING',
    theme: 'bg-sky-100 text-sky-800 border-sky-200',
    fillTheme: 'bg-sky-500 text-white',
    fillColor: '#0ea5e9',
    habits: [
      { id: 'morning-pages', name: 'Morning Pages', defaultGoal: 31 },
      { id: 'meditation', name: 'Meditation', defaultGoal: 31 },
      { id: 'table-tennis', name: 'Table Tennis', defaultGoal: 15 },
      { id: 'drink-1l-water-am', name: 'Drink 1L Water', defaultGoal: 31 },
      { id: 'photography-work', name: 'Photography Work', defaultGoal: 10 },
      { id: 'youtube-video', name: 'YouTube Video', defaultGoal: 10 },
    ],
  },
  {
    id: 'afternoon',
    title: 'AFTERNOON',
    theme: 'bg-orange-100 text-orange-800 border-orange-200',
    fillTheme: 'bg-orange-500 text-white',
    fillColor: '#f97316',
    habits: [
      { id: 'gym', name: 'Gym', defaultGoal: 21 },
      { id: 'ai-automation', name: 'AI Automation', defaultGoal: 30 },
      { id: 'online-biz-dev', name: 'Online Business Dev', defaultGoal: 12 },
      { id: 'ai-animation-general', name: 'AI Animation- General', defaultGoal: 31 },
      { id: 'ai-animation-movies', name: 'AI Animation- Movies', defaultGoal: 5 },
      { id: 'drink-1l-water-pm', name: 'Drink 1L Water', defaultGoal: 31 },
    ],
  },
  {
    id: 'evening',
    title: 'EVENING',
    theme: 'bg-purple-100 text-purple-800 border-purple-200',
    fillTheme: 'bg-purple-500 text-white',
    fillColor: '#a855f7',
    habits: [
      { id: 'learn-japanese', name: 'Learn Japanese', defaultGoal: 10 },
      { id: 'bed-by-1030', name: 'Bed By 10:30pm', defaultGoal: 28 },
      { id: 'masters', name: 'Masters', defaultGoal: 25 },
      { id: 'read-90m', name: 'Read 90 mins minimum', defaultGoal: 31 },
      { id: 'learn-new-topic', name: 'Learn A New Topic/Subject', defaultGoal: 31 },
    ],
  },
  {
    id: 'others',
    title: 'OTHERS',
    theme: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    fillTheme: 'bg-emerald-500 text-white',
    fillColor: '#10b981',
    habits: [
      { id: 'random-acts', name: 'Random Acts Of Kindness', defaultGoal: 31 },
      { id: 'daily-journal', name: 'Daily Journal', defaultGoal: 31 },
      { id: 'gratitude-journal', name: 'Gratitude Journal', defaultGoal: 50 },
      { id: 'app-dev', name: 'App Development', defaultGoal: 4 },
      { id: 'wins-of-day', name: 'Wins Of The Day', defaultGoal: 10 },
      { id: 'what-i-failed', name: 'What I Failed', defaultGoal: 10 },
      { id: 'table-tennis-vis', name: 'Table Tennis Visualisation', defaultGoal: 31 },
      { id: 'success-vis', name: 'Success Visualisation', defaultGoal: 31 },
    ],
  },
];

export const WEEKLY_HABITS: HabitDef[] = [
  { id: 'self-reflection', name: 'Self Reflection', defaultGoal: 5 },
  { id: 'deep-breathing', name: 'Deep Breathing', defaultGoal: 5 },
  { id: 'photograph', name: 'Photograph', defaultGoal: 5 },
  { id: 'make-video', name: 'Make A Video', defaultGoal: 5 },
];

export const MONTHLY_HABITS = [
  { id: 'travel', name: 'Travel' },
  { id: 'take-portraits', name: 'Take Portraits' },
];

export const QUOTES = [
  "Every step forward is a step closer.",
  "Starting is success in progress.",
  "Consistency is the key to success.",
  "Progress, not perfection.",
  "Show up every day, no matter what.",
  "Discipline bridges the gap between goals and results.",
  "One habit at a time builds a lifetime.",
  "Small daily improvements lead to stunning results.",
  "You don't rise to goals, you fall to your systems.",
  "Done is better than perfect.",
  "Momentum builds momentum.",
  "Every rep counts.",
  "Better every day.",
];

export const DEFAULT_GOALS: Record<string, number> = {};
SECTIONS.forEach(s => s.habits.forEach(h => { DEFAULT_GOALS[h.id] = h.defaultGoal; }));
WEEKLY_HABITS.forEach(h => { DEFAULT_GOALS[`weekly-${h.id}`] = h.defaultGoal; });

export function isWeekend(dayNum: number) {
  const dow = (START_DAY_OF_WEEK + dayNum - 1) % 7;
  return dow === 6 || dow === 0;
}

export function getTodayDay(): number {
  const now = new Date();
  if (now.getMonth() === 4 && now.getFullYear() === 2026) return now.getDate();
  return DAYS_IN_MAY;
}
