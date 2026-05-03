import React, { useMemo } from 'react';
import { Link } from 'wouter';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useHabits } from '@/hooks/use-habits';
import { useGoals } from '@/hooks/use-goals';
import { getDailyProgress, getTopHabits, getMostConsistentHabits, computeStats } from '@/lib/habit-stats';
import { DEFAULT_GOALS, getTodayDay } from '@/lib/habits-data';
import { LayoutGrid, TableProperties, TrendingUp, Flame, Trophy, Star, CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

const SECTION_COLORS = ['#0ea5e9', '#f97316', '#a855f7', '#10b981'];

export default function Dashboard() {
  const { ticks, isLoaded } = useHabits();
  const { goals } = useGoals(DEFAULT_GOALS);
  const todayDay = getTodayDay();

  const stats = useMemo(() => computeStats(ticks, goals), [ticks, goals]);
  const dailyProgress = useMemo(() => getDailyProgress(ticks), [ticks]);
  const topHabits = useMemo(() => getTopHabits(ticks), [ticks]);
  const consistentHabits = useMemo(() => getMostConsistentHabits(ticks, todayDay), [ticks, todayDay]);

  if (!isLoaded) return null;

  const maxBar = Math.max(...dailyProgress.map(d => d.percent), 1);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Top Nav */}
      <nav className="border-b border-border bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center gap-1 h-14">
          <span className="font-serif font-bold text-primary mr-4 text-lg">Paresh's Habit Tracker</span>
          <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            <TableProperties className="w-4 h-4" />
            Tracker
          </Link>
          <Link href="/dashboard" className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground transition-colors">
            <LayoutGrid className="w-4 h-4" />
            Dashboard
          </Link>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-10 space-y-8">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-primary tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <CalendarDays className="w-4 h-4" />
              May 2026 — Day {todayDay} of 31
            </p>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Daily Habits"
            value={`${stats.dailyDone} / ${stats.dailyTotal}`}
            icon={<Flame className="w-5 h-5 text-orange-500" />}
            color="border-orange-200 bg-orange-50"
          />
          <StatCard
            label="Weekly Habits"
            value={`${stats.weeklyDone} / ${stats.weeklyTotal}`}
            icon={<TrendingUp className="w-5 h-5 text-sky-500" />}
            color="border-sky-200 bg-sky-50"
          />
          <StatCard
            label="Monthly Habits"
            value={`${stats.monthlyDone} / ${stats.monthlyTotal}`}
            icon={<Star className="w-5 h-5 text-yellow-500" />}
            color="border-yellow-200 bg-yellow-50"
          />
          <div className="bg-primary text-primary-foreground rounded-2xl border border-primary p-5 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold opacity-80">Overall Progress</span>
              <Trophy className="w-5 h-5 opacity-80" />
            </div>
            <span className="text-3xl font-mono font-bold">{stats.overallPercent}%</span>
            <div className="h-2 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white/70 rounded-full transition-all duration-700"
                style={{ width: `${stats.overallPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          {/* Top Habits */}
          <div className="lg:col-span-1 bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Top Habits</h2>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground pb-2 border-b border-border">
                <span>Habit</span>
                <span>Count</span>
              </div>
              {topHabits.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Start ticking habits to see your top performers.</p>
              )}
              {topHabits.map((h, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded-full bg-primary/10 text-primary text-[10px] font-bold">{i + 1}</span>
                    <span className="text-sm font-medium truncate">{h.name}</span>
                  </div>
                  <span className="ml-2 font-mono text-sm font-bold text-primary flex-shrink-0">{h.count}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Daily Progress Chart */}
          <div className="lg:col-span-2 bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Daily Progress</h2>
            {stats.dailyDone === 0 ? (
              <div className="flex items-center justify-center h-48 text-muted-foreground text-sm">
                Start ticking habits to see your daily progress chart.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={dailyProgress} barCategoryGap="20%" margin={{ top: 4, right: 4, left: -20, bottom: 4 }}>
                  <XAxis
                    dataKey="day"
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    interval={2}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={v => `${v}%`}
                    domain={[0, 100]}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload as { day: number; percent: number; done: number; total: number };
                      return (
                        <div className="bg-popover border border-border rounded-xl px-3 py-2 shadow-lg text-sm">
                          <p className="font-bold text-foreground">May {d.day}</p>
                          <p className="text-muted-foreground">{d.done}/{d.total} habits — <span className="font-semibold text-primary">{d.percent}%</span></p>
                        </div>
                      );
                    }}
                  />
                  <Bar dataKey="percent" radius={[4, 4, 0, 0]} maxBarSize={20}>
                    {dailyProgress.map((entry, index) => (
                      <Cell
                        key={index}
                        fill={entry.day === todayDay ? 'hsl(var(--primary))' : entry.percent >= 60 ? '#10b981' : entry.percent >= 30 ? '#f97316' : '#e2e8f0'}
                        fillOpacity={entry.percent === 0 ? 0.3 : 1}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500 inline-block" />≥60% days</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-orange-500 inline-block" />30–59%</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-slate-200 inline-block" />&lt;30%</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary inline-block" />Today</span>
            </div>
          </div>

          {/* Most Consistent Habits */}
          <div className="lg:col-span-1 bg-card rounded-2xl border border-border shadow-sm p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Most Consistent</h2>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-muted-foreground pb-2 border-b border-border">
                <span>Habit</span>
                <span>Streak</span>
              </div>
              {consistentHabits.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6">Build a streak by ticking the same habit multiple days in a row.</p>
              )}
              {consistentHabits.map((h, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0">
                  <span className="text-sm font-medium truncate mr-2">{h.name}</span>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Flame className="w-3.5 h-3.5 text-orange-500" />
                    <span className="font-mono text-sm font-bold text-orange-600">{h.streak}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section Breakdown */}
        <div className="bg-card rounded-2xl border border-border shadow-sm p-6">
          <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Section Breakdown</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { label: 'Morning', color: '#0ea5e9', bgClass: 'bg-sky-50 border-sky-200' },
              { label: 'Afternoon', color: '#f97316', bgClass: 'bg-orange-50 border-orange-200' },
              { label: 'Evening', color: '#a855f7', bgClass: 'bg-purple-50 border-purple-200' },
              { label: 'Others', color: '#10b981', bgClass: 'bg-emerald-50 border-emerald-200' },
            ].map((section, si) => {
              const sectionData = ['morning', 'afternoon', 'evening', 'others'][si];
              const habits = (['morning', 'afternoon', 'evening', 'others'] as const).map((s, i) => i === si);
              const sec = ['morning', 'afternoon', 'evening', 'others'][si];
              const sectionHabits = (sec === 'morning' ? [
                'morning-pages', 'meditation', 'table-tennis', 'drink-1l-water-am', 'photography-work', 'youtube-video'
              ] : sec === 'afternoon' ? [
                'gym', 'ai-automation', 'online-biz-dev', 'ai-animation-general', 'ai-animation-movies', 'drink-1l-water-pm'
              ] : sec === 'evening' ? [
                'learn-japanese', 'bed-by-1030', 'masters', 'read-90m', 'learn-new-topic'
              ] : [
                'random-acts', 'daily-journal', 'gratitude-journal', 'app-dev', 'wins-of-day', 'what-i-failed', 'table-tennis-vis', 'success-vis'
              ]);

              let done = 0, total = 0;
              sectionHabits.forEach(id => {
                for (let d = 1; d <= 31; d++) {
                  total++;
                  if (ticks[`${id}-${d}`]) done++;
                }
              });
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;

              return (
                <div key={si} className={cn("rounded-xl border p-4", section.bgClass)}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: section.color }}>{section.label}</span>
                    <span className="text-xl font-mono font-bold" style={{ color: section.color }}>{pct}%</span>
                  </div>
                  <div className="h-2 bg-white/70 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: section.color }} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 font-mono">{done} / {total} ticks</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className={cn("rounded-2xl border p-5 flex flex-col gap-2", color)}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</span>
        {icon}
      </div>
      <span className="text-2xl font-mono font-bold text-foreground">{value}</span>
    </div>
  );
}
