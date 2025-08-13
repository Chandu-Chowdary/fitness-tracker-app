export interface HealthMetric {
  id: string;
  date: string;
  value: number;
  type: 'weight' | 'steps' | 'calories' | 'water' | 'sleep';
}

export interface Workout {
  id: string;
  date: string;
  type: string;
  duration: number; // in minutes
  calories: number;
  notes?: string;
}

export interface Goal {
  id: string;
  type: 'weight' | 'steps' | 'calories' | 'workouts';
  target: number;
  current: number;
  deadline: string;
  title: string;
  isCompleted: boolean;
}

export interface DailyStats {
  date: string;
  steps: number;
  calories: number;
  water: number; // in ml
  workouts: number;
  sleep: number; // in hours
}

export type RootStackParamList = {
  Main: undefined;
  AddMetric: { type: HealthMetric['type'] };
  AddWorkout: undefined;
  Goals: undefined;
  Profile: undefined;
};

export type TabParamList = {
  Dashboard: undefined;
  Workouts: undefined;
  Goals: undefined;
  Profile: undefined;
};
