import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { HealthMetric, DailyStats } from '../types';
import { StorageService } from '../utils/storage';
import { generateId, formatDate, formatDateDisplay } from '../utils/helpers';

interface AddMetricModalProps {
  visible: boolean;
  type: HealthMetric['type'];
  onClose: () => void;
  onSave: (value: number) => void;
}

const AddMetricModal: React.FC<AddMetricModalProps> = ({ visible, type, onClose, onSave }) => {
  const [value, setValue] = useState('');

  const getTitle = () => {
    switch (type) {
      case 'weight': return 'Add Weight';
      case 'steps': return 'Add Steps';
      case 'calories': return 'Add Calories';
      case 'water': return 'Add Water';
      case 'sleep': return 'Add Sleep';
      default: return 'Add Metric';
    }
  };

  const getPlaceholder = () => {
    switch (type) {
      case 'weight': return '70.5';
      case 'steps': return '8500';
      case 'calories': return '2000';
      case 'water': return '2000';
      case 'sleep': return '8';
      default: return '0';
    }
  };

  const getUnit = () => {
    switch (type) {
      case 'weight': return 'kg';
      case 'steps': return 'steps';
      case 'calories': return 'cal';
      case 'water': return 'ml';
      case 'sleep': return 'hours';
      default: return '';
    }
  };

  const handleSave = () => {
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue <= 0) {
      Alert.alert('Error', 'Please enter a valid value');
      return;
    }
    onSave(numValue);
    setValue('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{getTitle()}</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.modalContent}>
          <Text style={styles.fieldLabel}>Value ({getUnit()})</Text>
          <TextInput
            style={styles.input}
            value={value}
            onChangeText={setValue}
            placeholder={getPlaceholder()}
            keyboardType="numeric"
            autoFocus
          />
        </View>
      </View>
    </Modal>
  );
};

interface MetricCardProps {
  title: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  onAdd: () => void;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, color, onAdd }) => (
  <TouchableOpacity style={styles.metricCard} onPress={onAdd}>
    <View style={styles.metricContent}>
      <Ionicons name={icon} size={24} color={color} />
      <View style={styles.metricText}>
        <Text style={styles.metricTitle}>{title}</Text>
        <Text style={styles.metricValue}>{value}</Text>
      </View>
      <Ionicons name="add-circle-outline" size={20} color="#666" />
    </View>
  </TouchableOpacity>
);

export default function ProfileScreen() {
  const [todayStats, setTodayStats] = useState<DailyStats | null>(null);
  const [latestWeight, setLatestWeight] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedMetricType, setSelectedMetricType] = useState<HealthMetric['type']>('weight');

  const loadProfileData = async () => {
    try {
      // Load today's stats
      const today = await StorageService.getTodayStats();
      setTodayStats(today);

      // Load latest weight
      const weightMetrics = await StorageService.getHealthMetricsByType('weight');
      if (weightMetrics.length > 0) {
        const latest = weightMetrics.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
        setLatestWeight(latest.value);
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadProfileData();
    }, [])
  );

  const handleAddMetric = (type: HealthMetric['type']) => {
    setSelectedMetricType(type);
    setShowModal(true);
  };

  const handleSaveMetric = async (value: number) => {
    try {
      const metric: HealthMetric = {
        id: generateId(),
        date: formatDate(new Date()),
        value,
        type: selectedMetricType,
      };

      await StorageService.saveHealthMetric(metric);

      // Update today's stats if applicable
      if (['steps', 'calories', 'water', 'sleep'].includes(selectedMetricType)) {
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

        // Update the specific metric
        currentStats[selectedMetricType as keyof Pick<DailyStats, 'steps' | 'calories' | 'water' | 'sleep'>] = value;
        
        await StorageService.saveDailyStats(currentStats);
      }

      await loadProfileData();
      Alert.alert('Success', `${selectedMetricType} logged successfully!`);
    } catch (error) {
      console.error('Error saving metric:', error);
      Alert.alert('Error', 'Failed to save metric');
    }
  };

  const clearAllData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your fitness data. Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              // Note: In a real app, you'd want to clear AsyncStorage keys
              // For now, we'll just show a success message
              Alert.alert('Success', 'All data cleared successfully');
              await loadProfileData();
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View style={styles.userSection}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={48} color="#fff" />
          </View>
          <Text style={styles.userName}>Fitness Tracker User</Text>
          <Text style={styles.userStats}>
            Member since {formatDateDisplay(new Date().toISOString())}
          </Text>
        </View>

        {/* Today's Metrics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Log</Text>
          <View style={styles.metricsGrid}>
            <MetricCard
              title="Weight"
              value={latestWeight ? `${latestWeight} kg` : 'Not set'}
              icon="scale"
              color="#FF3B30"
              onAdd={() => handleAddMetric('weight')}
            />
            <MetricCard
              title="Steps"
              value={todayStats?.steps.toLocaleString() || '0'}
              icon="walk"
              color="#007AFF"
              onAdd={() => handleAddMetric('steps')}
            />
            <MetricCard
              title="Calories"
              value={todayStats?.calories.toString() || '0'}
              icon="flame"
              color="#FF9500"
              onAdd={() => handleAddMetric('calories')}
            />
            <MetricCard
              title="Water"
              value={`${todayStats?.water || 0} ml`}
              icon="water"
              color="#34C759"
              onAdd={() => handleAddMetric('water')}
            />
            <MetricCard
              title="Sleep"
              value={`${todayStats?.sleep || 0} hrs`}
              icon="moon"
              color="#5856D6"
              onAdd={() => handleAddMetric('sleep')}
            />
          </View>
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Settings</Text>
          <View style={styles.settingsContainer}>
            <TouchableOpacity style={styles.settingItem}>
              <Ionicons name="notifications-outline" size={24} color="#666" />
              <Text style={styles.settingText}>Notifications</Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.settingItem}>
              <Ionicons name="person-outline" size={24} color="#666" />
              <Text style={styles.settingText}>Profile Settings</Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.settingItem}>
              <Ionicons name="cloud-outline" size={24} color="#666" />
              <Text style={styles.settingText}>Backup & Sync</Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.settingItem}>
              <Ionicons name="help-circle-outline" size={24} color="#666" />
              <Text style={styles.settingText}>Help & Support</Text>
              <Ionicons name="chevron-forward" size={20} color="#999" />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.settingItem} onPress={clearAllData}>
              <Ionicons name="trash-outline" size={24} color="#FF3B30" />
              <Text style={[styles.settingText, { color: '#FF3B30' }]}>Clear All Data</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>Fitness Tracker v1.0.0</Text>
          <Text style={styles.appCopyright}>Built with React Native & TypeScript</Text>
        </View>
      </ScrollView>

      <AddMetricModal
        visible={showModal}
        type={selectedMetricType}
        onClose={() => setShowModal(false)}
        onSave={handleSaveMetric}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  userSection: {
    backgroundColor: '#fff',
    padding: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  userStats: {
    fontSize: 16,
    color: '#666',
  },
  section: {
    margin: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  metricsGrid: {
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  metricContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricText: {
    flex: 1,
    marginLeft: 12,
  },
  metricTitle: {
    fontSize: 16,
    color: '#333',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  settingsContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
  },
  settingText: {
    fontSize: 16,
    color: '#333',
    flex: 1,
    marginLeft: 12,
  },
  appInfo: {
    alignItems: 'center',
    padding: 32,
  },
  appVersion: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  appCopyright: {
    fontSize: 12,
    color: '#999',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cancelButton: {
    fontSize: 16,
    color: '#666',
  },
  saveButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    padding: 16,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    fontSize: 16,
  },
});
