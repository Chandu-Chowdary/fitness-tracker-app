import { Pedometer } from 'expo-sensors';
import * as Location from 'expo-location';
import { StorageService } from '../utils/storage';
import { generateId, formatDate } from '../utils/helpers';

export class StepTracker {
  private static subscription: any = null;
  private static isTracking = false;
  private static todaySteps = 0;

  /**
   * Start automatic step tracking
   */
  static async startTracking(): Promise<boolean> {
    try {
      // Check if pedometer is available
      const isAvailable = await Pedometer.isAvailableAsync();
      if (!isAvailable) {
        console.warn('Pedometer is not available on this device');
        return false;
      }

      // Request permissions
      const { status } = await Pedometer.requestPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Pedometer permission not granted');
        return false;
      }

      // Get today's date
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());

      // Get current total steps for today
      const todayStepCount = await Pedometer.getStepCountAsync(startOfDay, today);
      this.todaySteps = todayStepCount?.steps || 0;

      // Start listening for step updates (watchStepCount gives incremental steps)
      this.subscription = Pedometer.watchStepCount(async (result) => {
        // Get the actual total for today instead of adding incremental
        const currentTotal = await Pedometer.getStepCountAsync(startOfDay, new Date());
        this.todaySteps = currentTotal?.steps || 0;
        this.updateDailyStats(this.todaySteps);
      });

      this.isTracking = true;
      console.log('Step tracking started successfully');
      return true;
    } catch (error) {
      console.error('Error starting step tracking:', error);
      return false;
    }
  }

  /**
   * Stop step tracking
   */
  static stopTracking(): void {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    this.isTracking = false;
    console.log('Step tracking stopped');
  }

  /**
   * Get current step count for today
   */
  static async getTodaySteps(): Promise<number> {
    try {
      const today = new Date();
      const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      
      const result = await Pedometer.getStepCountAsync(startOfDay, today);
      const steps = result?.steps || 0;
      
      // Update cached value
      this.todaySteps = steps;
      return steps;
    } catch (error) {
      console.error('Error getting today steps:', error);
      return this.todaySteps; // Return cached value if API fails
    }
  }

  /**
   * Get step history for a date range
   */
  static async getStepHistory(startDate: Date, endDate: Date): Promise<number> {
    try {
      const result = await Pedometer.getStepCountAsync(startDate, endDate);
      return result?.steps || 0;
    } catch (error) {
      console.error('Error getting step history:', error);
      return 0;
    }
  }

  /**
   * Update daily stats with current step count
   */
  private static async updateDailyStats(steps: number): Promise<void> {
    try {
      const today = formatDate(new Date());
      let currentStats = await StorageService.getTodayStats();
      
      if (!currentStats) {
        currentStats = {
          date: today,
          steps: 0,
          calories: 0,
          water: 0,
          workouts: 0,
          sleep: 0,
        };
      }

      // Only update if steps actually increased (avoid unnecessary saves)
      if (currentStats.steps !== steps) {
        // Update steps and estimated calories (rough calculation: 1 step ≈ 0.04 calories)
        currentStats.steps = steps;
        const estimatedCalories = Math.round(steps * 0.04);
        
        // Only update calories if not manually set to a higher value
        if (currentStats.calories < estimatedCalories) {
          currentStats.calories = estimatedCalories;
        }

        await StorageService.saveDailyStats(currentStats);
      }
    } catch (error) {
      console.error('Error updating daily stats:', error);
    }
  }

  /**
   * Check if step tracking is currently active
   */
  static isTrackingSteps(): boolean {
    return this.isTracking;
  }

  /**
   * Get current step count without API call (cached value)
   */
  static getCurrentSteps(): number {
    return this.todaySteps;
  }
}

export class LocationTracker {
  private static subscription: any = null;
  private static isTracking = false;
  private static currentLocation: Location.LocationObject | null = null;

  /**
   * Start location tracking for distance calculation
   */
  static async startTracking(): Promise<boolean> {
    try {
      // Request location permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Location permission not granted');
        return false;
      }

      // Start watching location
      this.subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Update every 10 meters
        },
        (location) => {
          this.currentLocation = location;
          // You can add distance calculation logic here
        }
      );

      this.isTracking = true;
      console.log('Location tracking started');
      return true;
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return false;
    }
  }

  /**
   * Stop location tracking
   */
  static stopTracking(): void {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
    this.isTracking = false;
    console.log('Location tracking stopped');
  }

  /**
   * Get current location
   */
  static getCurrentLocation(): Location.LocationObject | null {
    return this.currentLocation;
  }

  /**
   * Check if location tracking is active
   */
  static isTrackingLocation(): boolean {
    return this.isTracking;
  }
}
