import { useState, useEffect, useCallback } from 'react';

export function useHabits() {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('paresh-habits-may2026');
    if (saved) {
      try {
        setTicks(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse habits", e);
      }
    }
    setIsLoaded(true);
  }, []);

  const toggleTick = useCallback((key: string) => {
    setTicks((prev) => {
      const nextState = !prev[key];
      const next = { ...prev };
      
      if (nextState) {
        next[key] = true;
      } else {
        delete next[key];
      }
      
      localStorage.setItem('paresh-habits-may2026', JSON.stringify(next));
      return next;
    });
  }, []);

  return { ticks, toggleTick, isLoaded };
}
