import React, { useMemo, useState, useRef, useCallback } from 'react';
import { Link } from 'wouter';
import { useHabits } from '@/hooks/use-habits';
import { useGoals } from '@/hooks/use-goals';
import {
  SECTIONS, WEEKLY_HABITS, MONTHLY_HABITS, WEEKS, DAYS_IN_MAY,
  DEFAULT_GOALS, QUOTES, isWeekend, getTodayDay,
} from '@/lib/habits-data';
import {
  getHabitCurrentStreak, getHabitLongestStreak, getNotification, computeStats,
} from '@/lib/habit-stats';
import { Check, Flame, Trophy, Calendar as CalendarIcon, Star, Pencil, LayoutGrid, TableProperties } from 'lucide-react';
import { cn } from '@/lib/utils';

function getQuoteOfDay() {
  const now = new Date();
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
  return QUOTES[dayOfYear % QUOTES.length];
}

interface GoalPillProps {
  habitId: string;
  goal: number;
  maxGoal: number;
  onSave: (id: string, value: number) => void;
}

function GoalPill({ habitId, goal, maxGoal, onSave }: GoalPillProps) {
  const [editing, setEditing] = useState(false);
  const [inputVal, setInputVal] = useState(String(goal));
  const inputRef = useRef<HTMLInputElement>(null);

  const startEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    setInputVal(String(goal));
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }, [goal]);

  const commit = useCallback(() => {
    const parsed = parseInt(inputVal, 10);
    const clamped = isNaN(parsed) || parsed < 1 ? 1 : parsed > maxGoal ? maxGoal : parsed;
    onSave(habitId, clamped);
    setEditing(false);
  }, [inputVal, habitId, maxGoal, onSave]);

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') setEditing(false);
  }, [commit]);

  if (editing) {
    return (
      <span className="inline-flex items-center gap-1 bg-primary/10 border border-primary/30 text-primary px-2 py-0.5 rounded-full text-[10px] font-mono">
        <span className="text-[9px] text-muted-foreground">Goal</span>
        <input
          ref={inputRef}
          type="number"
          min={1}
          max={maxGoal}
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onBlur={commit}
          onKeyDown={onKeyDown}
          className="w-8 bg-transparent outline-none font-bold text-center [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          autoFocus
        />
      </span>
    );
  }

  return (
    <button
      onClick={startEdit}
      title="Click to edit goal"
      className="group/pill inline-flex items-center gap-1 bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary px-2 py-0.5 rounded-full text-[10px] font-mono transition-colors cursor-pointer flex-shrink-0"
    >
      <span>{goal}</span>
      <Pencil className="w-2.5 h-2.5 opacity-0 group-hover/pill:opacity-70 transition-opacity" />
    </button>
  );
}

export default function Home() {
  const { ticks, toggleTick, isLoaded: habitsLoaded } = useHabits();
  const { goals, setGoal, isLoaded: goalsLoaded } = useGoals(DEFAULT_GOALS);
  const quote = useMemo(() => getQuoteOfDay(), []);
  const todayDay = useMemo(() => getTodayDay(), []);

  const stats = useMemo(() => computeStats(ticks, goals), [ticks, goals]);

  if (!habitsLoaded || !goalsLoaded) return null;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 font-sans selection:bg-primary/20">

      {/* Nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-[1600px] mx-auto px-6 flex items-center gap-1 h-14">
          <span className="font-serif font-bold text-primary mr-4 text-lg">Paresh's Habit Tracker</span>
          <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground transition-colors">
            <TableProperties className="w-4 h-4" />
            Tracker
          </Link>
          <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <LayoutGrid className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </nav>

      {/* Header */}
      <header className="pt-10 pb-6 px-6 md:px-12 max-w-[1600px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-primary mb-2">
              May 2026
            </h1>
            <p className="text-muted-foreground font-light flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 opacity-70" />
              Daily Habit Tracker — click any cell to mark done
            </p>
          </div>

          <div className="bg-card shadow-sm border border-border rounded-2xl p-4 flex gap-6 md:gap-8 flex-shrink-0">
            <StatMini label="Daily" value={stats.dailyDone} total={stats.dailyTotal} />
            <StatMini label="Weekly" value={stats.weeklyDone} total={stats.weeklyTotal} />
            <StatMini label="Monthly" value={stats.monthlyDone} total={stats.monthlyTotal} />
            <div className="flex flex-col pl-4 border-l border-border">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">Overall</span>
              <span className="text-2xl font-mono font-medium text-primary">{stats.overallPercent}%</span>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-primary/5 to-transparent border-l-4 border-primary p-5 rounded-r-2xl italic text-lg text-foreground/80 font-serif">
          "{quote}"
        </div>
      </header>

      <main className="px-6 md:px-12 max-w-[1600px] mx-auto space-y-10">

        {/* Daily Habits Grid */}
        <section>
          <div className="flex items-center gap-3 mb-3">
            <Flame className="w-5 h-5 text-orange-500" />
            <h2 className="text-xl font-bold tracking-tight">Daily Rituals</h2>
            <span className="text-xs text-muted-foreground flex items-center gap-1 ml-1">
              <Pencil className="w-3 h-3" /> Click <strong>Goal</strong> pill to edit target
            </span>
          </div>

          <div className="bg-card rounded-3xl border border-border shadow-sm overflow-x-auto hide-scrollbar">
            <div className="min-w-[1500px] p-5">

              {/* Column Headers */}
              <div className="flex items-end mb-3">
                {/* Habit name col */}
                <div className="w-[200px] shrink-0" />
                {/* Goal col */}
                <div className="w-[44px] shrink-0 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground pb-2">Goal</div>
                {/* Day cells */}
                <div className="flex-1 flex px-2">
                  {WEEKS.map((week, wi) => (
                    <div key={week.label} className={cn("flex flex-col", wi < WEEKS.length - 1 ? "pr-2 mr-2 border-r border-border/50" : "")}>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase mb-1.5 tracking-widest text-center">{week.label}</span>
                      <div className="flex gap-0.5">
                        {week.days.map(day => (
                          <div key={day} className="w-7 flex flex-col items-center">
                            <span className={cn(
                              "text-[10px] mb-1 font-medium w-5 h-5 flex items-center justify-center rounded-full",
                              day === todayDay ? "bg-primary text-primary-foreground font-bold" : isWeekend(day) ? "bg-muted text-muted-foreground/60" : "text-foreground/60"
                            )}>
                              {day}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                {/* Right stat headers */}
                <div className="w-[380px] shrink-0 flex items-end pb-2">
                  <span className="w-[55px] text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">%</span>
                  <span className="w-[55px] text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">Count</span>
                  <span className="w-[55px] text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">L.Streak</span>
                  <span className="w-[55px] text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">C.Streak</span>
                  <span className="flex-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground pl-2">Motivation</span>
                </div>
              </div>

              {/* Sections */}
              {SECTIONS.map((section, si) => (
                <div key={section.id} className={cn("mb-6 last:mb-0", si > 0 ? "pt-5 border-t border-border/40" : "")}>
                  <div className="mb-3">
                    <span className={cn("px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-full", section.theme)}>
                      {section.title}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {section.habits.map(habit => {
                      const goal = goals[habit.id] ?? habit.defaultGoal;
                      let doneCount = 0;
                      for (let i = 1; i <= DAYS_IN_MAY; i++) {
                        if (ticks[`${habit.id}-${i}`]) doneCount++;
                      }
                      const percent = Math.min(100, Math.round((doneCount / goal) * 100));
                      const longestStreak = getHabitLongestStreak(habit.id, ticks);
                      const currentStreak = getHabitCurrentStreak(habit.id, ticks, todayDay);
                      const notification = getNotification(percent);

                      return (
                        <div key={habit.id} className="flex items-center group hover:bg-muted/30 py-1 px-1 -mx-1 rounded-xl transition-colors">
                          {/* Name */}
                          <div className="w-[200px] shrink-0 pr-2">
                            <span className="text-sm font-medium truncate block">{habit.name}</span>
                          </div>

                          {/* Goal pill */}
                          <div className="w-[44px] shrink-0 flex justify-center">
                            <GoalPill habitId={habit.id} goal={goal} maxGoal={DAYS_IN_MAY} onSave={setGoal} />
                          </div>

                          {/* Day cells */}
                          <div className="flex-1 flex px-2">
                            {WEEKS.map((week, wi) => (
                              <div key={week.label} className={cn("flex gap-0.5", wi < WEEKS.length - 1 ? "pr-2 mr-2 border-r border-border/50" : "")}>
                                {week.days.map(day => {
                                  const key = `${habit.id}-${day}`;
                                  const isDone = ticks[key];
                                  return (
                                    <button
                                      key={day}
                                      onClick={() => toggleTick(key)}
                                      className={cn(
                                        "w-7 h-7 rounded-md flex items-center justify-center transition-all duration-150 focus:outline-none hover:scale-110 active:scale-95",
                                        isDone
                                          ? cn(section.fillTheme, "shadow-sm scale-105")
                                          : cn("bg-muted hover:bg-border", isWeekend(day) ? "opacity-50" : "")
                                      )}
                                      aria-label={`Toggle ${habit.name} May ${day}`}
                                    >
                                      {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                          </div>

                          {/* Stats */}
                          <div className="w-[380px] shrink-0 flex items-center">
                            {/* % bar */}
                            <div className="w-[55px] flex flex-col items-center gap-1">
                              <span className="text-[11px] font-bold font-mono">{percent}%</span>
                              <div className="w-10 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className={cn("h-full rounded-full transition-all duration-500", section.fillTheme)} style={{ width: `${percent}%` }} />
                              </div>
                            </div>
                            {/* Count */}
                            <div className="w-[55px] text-center">
                              <span className="text-[11px] font-mono font-medium">{doneCount}<span className="text-muted-foreground">/{goal}</span></span>
                            </div>
                            {/* Longest streak */}
                            <div className="w-[55px] text-center">
                              <span className={cn("text-[11px] font-mono font-bold", longestStreak > 0 ? "text-amber-600" : "text-muted-foreground/50")}>
                                {longestStreak > 0 ? longestStreak : '—'}
                              </span>
                            </div>
                            {/* Current streak */}
                            <div className="w-[55px] text-center">
                              <span className={cn("text-[11px] font-mono font-bold", currentStreak > 0 ? "text-orange-500" : "text-muted-foreground/50")}>
                                {currentStreak > 0 ? `🔥${currentStreak}` : '—'}
                              </span>
                            </div>
                            {/* Notification */}
                            <div className="flex-1 pl-2">
                              <span className="text-[10px] text-muted-foreground italic leading-tight">{notification}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Weekly & Monthly */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <section>
            <div className="flex items-center gap-3 mb-5">
              <Trophy className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-bold tracking-tight">Weekly Habits</h2>
            </div>
            <div className="bg-card rounded-3xl border border-border shadow-sm p-6">
              <div className="flex mb-4">
                <div className="flex-1" />
                <div className="flex gap-3">
                  {WEEKS.map(w => (
                    <div key={w.label} className="w-10 text-center text-[10px] font-bold text-muted-foreground uppercase">{w.label}</div>
                  ))}
                  <div className="w-16 text-right text-[10px] font-bold text-muted-foreground uppercase">Goal</div>
                </div>
              </div>
              <div className="space-y-3">
                {WEEKLY_HABITS.map(habit => {
                  const goalKey = `weekly-${habit.id}`;
                  const goal = goals[goalKey] ?? habit.defaultGoal;
                  let doneCount = 0;
                  for (let i = 1; i <= 5; i++) if (ticks[`weekly-${habit.id}-w${i}`]) doneCount++;
                  return (
                    <div key={habit.id} className="flex items-center">
                      <div className="flex-1 text-sm font-medium">{habit.name}</div>
                      <div className="flex items-center gap-3">
                        {WEEKS.map((w, i) => {
                          const key = `weekly-${habit.id}-w${i + 1}`;
                          const isDone = ticks[key];
                          return (
                            <button
                              key={w.label}
                              onClick={() => toggleTick(key)}
                              className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 focus:outline-none hover:scale-110 active:scale-95",
                                isDone ? "bg-primary text-primary-foreground shadow-md scale-105" : "bg-muted hover:bg-border"
                              )}
                            >
                              {isDone && <Check className="w-5 h-5 stroke-[3]" />}
                            </button>
                          );
                        })}
                        <div className="w-16 flex justify-end">
                          <GoalPill habitId={goalKey} goal={goal} maxGoal={5} onSave={setGoal} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-5">
              <Star className="w-5 h-5 text-yellow-500" />
              <h2 className="text-xl font-bold tracking-tight">Monthly Habits</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MONTHLY_HABITS.map(habit => {
                const key = `monthly-${habit.id}`;
                const isDone = ticks[key];
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleTick(key)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-4 p-8 rounded-3xl border transition-all duration-300 focus:outline-none group",
                      isDone ? "bg-primary text-primary-foreground border-primary shadow-lg scale-[1.02]" : "bg-card border-border hover:border-primary/50 hover:bg-muted/30"
                    )}
                  >
                    <div className={cn("w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300", isDone ? "bg-white/20" : "bg-muted group-hover:bg-border")}>
                      {isDone ? <Check className="w-7 h-7 stroke-[3]" /> : <div className="w-4 h-4 rounded-full bg-muted-foreground/30" />}
                    </div>
                    <span className="font-serif text-lg font-bold">{habit.name}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function StatMini({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-1">{label}</span>
      <span className="text-2xl font-mono font-medium">{value}<span className="text-muted-foreground/50 text-lg">/{total}</span></span>
    </div>
  );
}
