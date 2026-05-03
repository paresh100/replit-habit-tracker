import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'paresh-habits-goals-may2026';

export function useGoals(defaults: Record<string, number>) {
  const [goals, setGoals] = useState<Record<string, number>>(defaults);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Record<string, number>;
        setGoals({ ...defaults, ...parsed });
      } catch {
        setGoals(defaults);
      }
    }
    setIsLoaded(true);
  }, []);

  const setGoal = useCallback((id: string, value: number) => {
    setGoals(prev => {
      const next = { ...prev, [id]: value };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { goals, setGoal, isLoaded };
}
