import { HealthMetric, Goal } from '../types';

export const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

export const formatDate = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const formatDateDisplay = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const calculateGoalProgress = (goal: Goal): number => {
  return Math.min((goal.current / goal.target) * 100, 100);
};

export const getWeeklyAverage = (metrics: HealthMetric[]): number => {
  if (metrics.length === 0) return 0;
  
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const recentMetrics = metrics.filter(metric => 
    new Date(metric.date) >= oneWeekAgo
  );
  
  if (recentMetrics.length === 0) return 0;
  
  const sum = recentMetrics.reduce((total, metric) => total + metric.value, 0);
  return sum / recentMetrics.length;
};

export const getLastWeekData = (metrics: HealthMetric[]) => {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return formatDate(date);
  });

  return last7Days.map(date => {
    const dayMetrics = metrics.filter(metric => metric.date === date);
    const total = dayMetrics.reduce((sum, metric) => sum + metric.value, 0);
    return {
      date,
      value: total,
      label: new Date(date).toLocaleDateString('en-US', { weekday: 'short' })
    };
  });
};

export const validateWeight = (weight: number): boolean => {
  return weight > 0 && weight < 1000; // reasonable weight range in kg
};

export const validateSteps = (steps: number): boolean => {
  return steps >= 0 && steps <= 100000; // reasonable daily steps
};

export const validateCalories = (calories: number): boolean => {
  return calories >= 0 && calories <= 10000; // reasonable daily calories
};

export const validateWater = (water: number): boolean => {
  return water >= 0 && water <= 10000; // reasonable daily water in ml
};

export const validateSleep = (sleep: number): boolean => {
  return sleep >= 0 && sleep <= 24; // hours of sleep
};
