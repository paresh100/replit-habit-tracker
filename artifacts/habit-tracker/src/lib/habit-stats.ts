import { SECTIONS, WEEKLY_HABITS, DAYS_IN_MAY } from './habits-data';

export function getHabitCurrentStreak(habitId: string, ticks: Record<string, boolean>, todayDay: number): number {
  let count = 0;
  for (let d = todayDay; d >= 1; d--) {
    if (ticks[`${habitId}-${d}`]) count++;
    else break;
  }
  return count;
}

export function getHabitLongestStreak(habitId: string, ticks: Record<string, boolean>): number {
  let max = 0, cur = 0;
  for (let d = 1; d <= DAYS_IN_MAY; d++) {
    if (ticks[`${habitId}-${d}`]) { cur++; if (cur > max) max = cur; }
    else cur = 0;
  }
  return max;
}

export function getNotification(percent: number): string {
  if (percent === 0) return "Every journey begins with a single step.";
  if (percent > 100) return "Beyond your goal — amazing effort!";
  if (percent >= 90) return "So close! Keep going!";
  if (percent >= 75) return "Excellent progress — stay motivated!";
  if (percent >= 60) return "Fantastic progress — stay focused!";
  if (percent >= 45) return "Every effort counts on the way to success.";
  if (percent >= 25) return "A solid beginning — stay on track!";
  return "Every journey begins with a single step.";
}

export function getDailyProgress(ticks: Record<string, boolean>): Array<{ day: number; percent: number; done: number; total: number }> {
  const allHabits = SECTIONS.flatMap(s => s.habits);
  const total = allHabits.length;
  return Array.from({ length: DAYS_IN_MAY }, (_, i) => {
    const day = i + 1;
    const done = allHabits.filter(h => ticks[`${h.id}-${day}`]).length;
    return { day, percent: Math.round((done / total) * 100), done, total };
  });
}

export function getTopHabits(ticks: Record<string, boolean>): Array<{ name: string; count: number }> {
  return SECTIONS.flatMap(s => s.habits)
    .map(h => ({
      name: h.name,
      count: Array.from({ length: DAYS_IN_MAY }, (_, i) => ticks[`${h.id}-${i + 1}`] ? 1 : 0 as number).reduce((a, b) => a + b, 0),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

export function getMostConsistentHabits(ticks: Record<string, boolean>, todayDay: number): Array<{ name: string; streak: number }> {
  return SECTIONS.flatMap(s => s.habits)
    .map(h => ({ name: h.name, streak: getHabitCurrentStreak(h.id, ticks, todayDay) }))
    .filter(h => h.streak > 0)
    .sort((a, b) => b.streak - a.streak)
    .slice(0, 8);
}

export function computeStats(ticks: Record<string, boolean>, goals: Record<string, number>) {
  let dailyDone = 0, dailyTotal = 0;
  let weeklyDone = 0, weeklyTotal = 0;
  let monthlyDone = 0;
  const monthlyTotal = 2;

  SECTIONS.forEach(section => {
    section.habits.forEach(habit => {
      for (let i = 1; i <= DAYS_IN_MAY; i++) {
        dailyTotal++;
        if (ticks[`${habit.id}-${i}`]) dailyDone++;
      }
    });
  });

  WEEKLY_HABITS.forEach(habit => {
    const goal = goals[`weekly-${habit.id}`] ?? habit.defaultGoal;
    weeklyTotal += goal;
    for (let i = 1; i <= 5; i++) {
      if (ticks[`weekly-${habit.id}-w${i}`]) weeklyDone++;
    }
  });

  if (ticks['monthly-travel']) monthlyDone++;
  if (ticks['monthly-take-portraits']) monthlyDone++;

  const overallDone = dailyDone + weeklyDone + monthlyDone;
  const overallTotal = dailyTotal + weeklyTotal + monthlyTotal;
  const overallPercent = overallTotal > 0 ? Math.round((overallDone / overallTotal) * 100) : 0;

  return { dailyDone, dailyTotal, weeklyDone, weeklyTotal, monthlyDone, monthlyTotal, overallDone, overallTotal, overallPercent };
}
