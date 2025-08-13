import AsyncStorage from '@react-native-async-storage/async-storage';
import { HealthMetric, Workout, Goal, DailyStats } from '../types';

const STORAGE_KEYS = {
  HEALTH_METRICS: 'health_metrics',
  WORKOUTS: 'workouts',
  GOALS: 'goals',
  DAILY_STATS: 'daily_stats',
} as const;

export class StorageService {
  // Health Metrics
  static async saveHealthMetric(metric: HealthMetric): Promise<void> {
    try {
      const existingMetrics = await this.getHealthMetrics();
      const updatedMetrics = [...existingMetrics, metric];
      await AsyncStorage.setItem(STORAGE_KEYS.HEALTH_METRICS, JSON.stringify(updatedMetrics));
    } catch (error) {
      console.error('Error saving health metric:', error);
    }
  }

  static async getHealthMetrics(): Promise<HealthMetric[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.HEALTH_METRICS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting health metrics:', error);
      return [];
    }
  }

  static async getHealthMetricsByType(type: HealthMetric['type']): Promise<HealthMetric[]> {
    const metrics = await this.getHealthMetrics();
    return metrics.filter(metric => metric.type === type);
  }

  // Workouts
  static async saveWorkout(workout: Workout): Promise<void> {
    try {
      const existingWorkouts = await this.getWorkouts();
      const updatedWorkouts = [...existingWorkouts, workout];
      await AsyncStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(updatedWorkouts));
    } catch (error) {
      console.error('Error saving workout:', error);
    }
  }

  static async getWorkouts(): Promise<Workout[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.WORKOUTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting workouts:', error);
      return [];
    }
  }

  // Goals
  static async saveGoal(goal: Goal): Promise<void> {
    try {
      const existingGoals = await this.getGoals();
      const updatedGoals = [...existingGoals, goal];
      await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(updatedGoals));
    } catch (error) {
      console.error('Error saving goal:', error);
    }
  }

  static async getGoals(): Promise<Goal[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.GOALS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting goals:', error);
      return [];
    }
  }

  static async updateGoal(goalId: string, updatedGoal: Partial<Goal>): Promise<void> {
    try {
      const goals = await this.getGoals();
      const goalIndex = goals.findIndex(goal => goal.id === goalId);
      if (goalIndex !== -1) {
        goals[goalIndex] = { ...goals[goalIndex], ...updatedGoal };
        await AsyncStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
      }
    } catch (error) {
      console.error('Error updating goal:', error);
    }
  }

  // Daily Stats
  static async saveDailyStats(stats: DailyStats): Promise<void> {
    try {
      const existingStats = await this.getDailyStats();
      const existingIndex = existingStats.findIndex(s => s.date === stats.date);
      
      if (existingIndex !== -1) {
        existingStats[existingIndex] = stats;
      } else {
        existingStats.push(stats);
      }
      
      await AsyncStorage.setItem(STORAGE_KEYS.DAILY_STATS, JSON.stringify(existingStats));
    } catch (error) {
      console.error('Error saving daily stats:', error);
    }
  }

  static async getDailyStats(): Promise<DailyStats[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.DAILY_STATS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting daily stats:', error);
      return [];
    }
  }

  static async getTodayStats(): Promise<DailyStats | null> {
    const today = new Date().toISOString().split('T')[0];
    const allStats = await this.getDailyStats();
    return allStats.find(stats => stats.date === today) || null;
  }
}
