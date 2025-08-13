import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  RefreshControl,
  Alert,
} from 'react-native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { HealthMetric, DailyStats } from '../types';
import { StorageService } from '../utils/storage';
import { getLastWeekData, formatDateDisplay } from '../utils/helpers';
import { StepTracker } from '../services/StepTracker';

const screenWidth = Dimensions.get('window').width;

interface QuickStatCardProps {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onPress?: () => void;
}

const QuickStatCard: React.FC<QuickStatCardProps> = ({ title, value, icon, color, onPress }) => (
  <TouchableOpacity style={[styles.statCard, { borderLeftColor: color }]} onPress={onPress}>
    <View style={styles.statCardContent}>
      <Ionicons name={icon} size={24} color={color} />
      <View style={styles.statCardText}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  </TouchableOpacity>
);

export default function DashboardScreen() {
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [stepsData, setStepsData] = useState<any>(null);
  const [weightData, setWeightData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [isStepTrackingActive, setIsStepTrackingActive] = useState(false);
  const [realTimeSteps, setRealTimeSteps] = useState(0);

  const loadDashboardData = async () => {
    try {
      // Load today's stats
      const today = await StorageService.getTodayStats();
      setTodayStats(today);

      // Always get the most current step count from the pedometer
      const currentSteps = await StepTracker.getTodaySteps();
      setRealTimeSteps(currentSteps);
      
      // Check if tracking is active
      setIsStepTrackingActive(StepTracker.isTrackingSteps());

      // Load steps chart data
      const stepsMetrics = await StorageService.getHealthMetricsByType('steps');
      const stepsWeekData = getLastWeekData(stepsMetrics);
      
      if (stepsWeekData.length > 0) {
        setStepsData({
          labels: stepsWeekData.map(d => d.label),
          datasets: [{
            data: stepsWeekData.map(d => d.value),
            strokeWidth: 3,
            color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
          }]
        });
      }

      // Load weight chart data
      const weightMetrics = await StorageService.getHealthMetricsByType('weight');
      const recentWeights = weightMetrics.slice(-7); // Last 7 entries
      
      if (recentWeights.length > 0) {
        setWeightData({
          labels: recentWeights.map((_, index) => `W${index + 1}`),
          datasets: [{
            data: recentWeights.map(w => w.value),
          }]
        });
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
      
      // Set up interval to update real-time steps every 10 seconds
      const interval = setInterval(async () => {
        if (StepTracker.isTrackingSteps()) {
          const currentSteps = await StepTracker.getTodaySteps();
          setRealTimeSteps(currentSteps);
        }
      }, 10000);

      return () => clearInterval(interval);
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const toggleStepTracking = async () => {
    try {
      if (isStepTrackingActive) {
        StepTracker.stopTracking();
        setIsStepTrackingActive(false);
        Alert.alert('Step Tracking Stopped', 'Automatic step counting has been disabled.');
      } else {
        const started = await StepTracker.startTracking();
        if (started) {
          setIsStepTrackingActive(true);
          // Get current accurate step count
          const currentSteps = await StepTracker.getTodaySteps();
          setRealTimeSteps(currentSteps);
          Alert.alert('Step Tracking Started!', `Currently at ${currentSteps.toLocaleString()} steps today. The app will now track your movement automatically.`);
        } else {
          Alert.alert('Error', 'Could not start step tracking. Please check permissions.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong with step tracking.');
    }
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#007AFF',
    },
  };

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>Good morning!</Text>
        <Text style={styles.date}>{formatDateDisplay(new Date().toISOString())}</Text>
      </View>

      {/* Step Tracking Control */}
      <View style={styles.trackingContainer}>
        <TouchableOpacity 
          style={[styles.trackingButton, isStepTrackingActive && styles.trackingButtonActive]}
          onPress={toggleStepTracking}
        >
          <Ionicons 
            name={isStepTrackingActive ? "pause" : "play"} 
            size={20} 
            color={isStepTrackingActive ? "#fff" : "#007AFF"} 
          />
          <Text style={[styles.trackingButtonText, isStepTrackingActive && styles.trackingButtonTextActive]}>
            {isStepTrackingActive ? "Stop Auto Tracking" : "Start Auto Tracking"}
          </Text>
        </TouchableOpacity>
        {isStepTrackingActive && (
          <Text style={styles.trackingStatus}>🟢 Counting your steps automatically</Text>
        )}
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <TouchableOpacity style={[styles.statCard, { borderLeftColor: "#007AFF" }]}>
          <View style={styles.statCardContent}>
            <Ionicons name="walk" size={24} color="#007AFF" />
            <View style={styles.statCardText}>
              <Text style={styles.statValue}>
                {realTimeSteps.toLocaleString()}
              </Text>
              <Text style={styles.statTitle}>
                Steps {isStepTrackingActive ? "(Live)" : "(Today)"}
              </Text>
            </View>
            {isStepTrackingActive && (
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
              </View>
            )}
          </View>
        </TouchableOpacity>
        <QuickStatCard
          title="Calories"
          value={todayStats?.calories.toString() || '0'}
          icon="flame"
          color="#FF3B30"
        />
        <QuickStatCard
          title="Water"
          value={`${todayStats?.water || 0}ml`}
          icon="water"
          color="#34C759"
        />
        <QuickStatCard
          title="Sleep"
          value={`${todayStats?.sleep || 0}h`}
          icon="moon"
          color="#5856D6"
        />
      </View>

      {/* Steps Chart */}
      {stepsData && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Steps This Week</Text>
          <LineChart
            data={stepsData}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        </View>
      )}

      {/* Weight Chart */}
      {weightData && (
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Weight Trend</Text>
          <BarChart
            data={weightData}
            width={screenWidth - 32}
            height={220}
            chartConfig={{
              ...chartConfig,
              color: (opacity = 1) => `rgba(255, 59, 48, ${opacity})`,
            }}
            style={styles.chart}
          />
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.actionsContainer}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="add-circle" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Log Workout</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="scale" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Add Weight</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="trophy" size={24} color="#007AFF" />
            <Text style={styles.actionText}>Set Goal</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  date: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  statsContainer: {
    padding: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statCardText: {
    marginLeft: 12,
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  chartContainer: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  actionsContainer: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
  },
  actionText: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
    textAlign: 'center',
  },
  trackingContainer: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  trackingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#007AFF',
    backgroundColor: '#fff',
  },
  trackingButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  trackingButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
    marginLeft: 8,
  },
  trackingButtonTextActive: {
    color: '#fff',
  },
  trackingStatus: {
    fontSize: 14,
    color: '#34C759',
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '500',
  },
  liveIndicator: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34C759',
  },
});
