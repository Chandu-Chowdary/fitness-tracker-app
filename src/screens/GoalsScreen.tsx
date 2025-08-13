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
  FlatList,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { Goal } from '../types';
import { StorageService } from '../utils/storage';
import { generateId, calculateGoalProgress, formatDateDisplay } from '../utils/helpers';

interface GoalCardProps {
  goal: Goal;
  onUpdate: () => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, onUpdate }) => {
  const progress = calculateGoalProgress(goal);
  const progressAnim = new Animated.Value(progress);

  React.useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const handleMarkComplete = async () => {
    if (goal.isCompleted) return;
    
    Alert.alert(
      'Mark as Complete',
      'Are you sure you want to mark this goal as completed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Complete',
          onPress: async () => {
            await StorageService.updateGoal(goal.id, { 
              isCompleted: true, 
              current: goal.target 
            });
            onUpdate();
          },
        },
      ]
    );
  };

  const getGoalIcon = () => {
    switch (goal.type) {
      case 'steps': return 'walk';
      case 'weight': return 'scale';
      case 'calories': return 'flame';
      case 'workouts': return 'fitness';
      default: return 'trophy';
    }
  };

  const getGoalColor = () => {
    if (goal.isCompleted) return '#34C759';
    if (progress >= 75) return '#FF9500';
    return '#007AFF';
  };

  return (
    <TouchableOpacity 
      style={[styles.goalCard, goal.isCompleted && styles.completedGoal]}
      onPress={handleMarkComplete}
    >
      <View style={styles.goalHeader}>
        <View style={styles.goalInfo}>
          <Ionicons name={getGoalIcon()} size={24} color={getGoalColor()} />
          <View style={styles.goalText}>
            <Text style={[styles.goalTitle, goal.isCompleted && styles.completedText]}>
              {goal.title}
            </Text>
            <Text style={styles.goalDeadline}>
              Due: {formatDateDisplay(goal.deadline)}
            </Text>
          </View>
        </View>
        {goal.isCompleted && (
          <Ionicons name="checkmark-circle" size={24} color="#34C759" />
        )}
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {goal.current} / {goal.target}
          </Text>
          <Text style={styles.progressPercent}>
            {Math.round(progress)}%
          </Text>
        </View>
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                  extrapolate: 'clamp',
                }),
                backgroundColor: getGoalColor(),
              },
            ]}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const goalTypes = [
  { key: 'steps' as const, label: 'Steps', unit: 'steps' },
  { key: 'weight' as const, label: 'Weight Loss', unit: 'kg' },
  { key: 'calories' as const, label: 'Calories', unit: 'cal' },
  { key: 'workouts' as const, label: 'Workouts', unit: 'sessions' },
];

export default function GoalsScreen() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newGoal, setNewGoal] = useState({
    type: 'steps' as Goal['type'],
    title: '',
    target: '',
    deadline: '',
  });

  const loadGoals = async () => {
    try {
      const savedGoals = await StorageService.getGoals();
      setGoals(savedGoals.sort((a, b) => 
        a.isCompleted === b.isCompleted ? 0 : a.isCompleted ? 1 : -1
      ));
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadGoals();
    }, [])
  );

  const handleAddGoal = async () => {
    if (!newGoal.title || !newGoal.target || !newGoal.deadline) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      const goal: Goal = {
        id: generateId(),
        type: newGoal.type,
        title: newGoal.title,
        target: parseInt(newGoal.target),
        current: 0,
        deadline: newGoal.deadline,
        isCompleted: false,
      };

      await StorageService.saveGoal(goal);
      await loadGoals();
      
      setShowAddModal(false);
      setNewGoal({ type: 'steps', title: '', target: '', deadline: '' });
      
      Alert.alert('Success', 'Goal created successfully!');
    } catch (error) {
      console.error('Error saving goal:', error);
      Alert.alert('Error', 'Failed to save goal');
    }
  };

  const getDefaultDeadline = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1);
    return date.toISOString().split('T')[0];
  };

  const activeGoals = goals.filter(goal => !goal.isCompleted);
  const completedGoals = goals.filter(goal => goal.isCompleted);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Progress Overview */}
        <View style={styles.overviewContainer}>
          <Text style={styles.overviewTitle}>Your Progress</Text>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>{activeGoals.length}</Text>
              <Text style={styles.overviewLabel}>Active Goals</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>{completedGoals.length}</Text>
              <Text style={styles.overviewLabel}>Completed</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewValue}>
                {activeGoals.length > 0 
                  ? Math.round(activeGoals.reduce((sum, goal) => sum + calculateGoalProgress(goal), 0) / activeGoals.length)
                  : 0}%
              </Text>
              <Text style={styles.overviewLabel}>Avg Progress</Text>
            </View>
          </View>
        </View>

        {/* Active Goals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Active Goals</Text>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <Ionicons name="add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {activeGoals.length > 0 ? (
            <FlatList
              data={activeGoals}
              renderItem={({ item }) => <GoalCard goal={item} onUpdate={loadGoals} />}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="trophy-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No active goals</Text>
              <Text style={styles.emptySubtext}>Set your first goal to start tracking your progress</Text>
            </View>
          )}
        </View>

        {/* Completed Goals */}
        {completedGoals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Completed Goals</Text>
            <FlatList
              data={completedGoals}
              renderItem={({ item }) => <GoalCard goal={item} onUpdate={loadGoals} />}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          </View>
        )}
      </ScrollView>

      {/* Add Goal Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>New Goal</Text>
            <TouchableOpacity onPress={handleAddGoal}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.fieldLabel}>Goal Type</Text>
            <FlatList
              data={goalTypes}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    newGoal.type === item.key && styles.typeButtonSelected
                  ]}
                  onPress={() => setNewGoal({ ...newGoal, type: item.key })}
                >
                  <Text style={[
                    styles.typeButtonText,
                    newGoal.type === item.key && styles.typeButtonTextSelected
                  ]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.key}
              style={styles.typeSelector}
            />

            <Text style={styles.fieldLabel}>Goal Title</Text>
            <TextInput
              style={styles.input}
              value={newGoal.title}
              onChangeText={(text) => setNewGoal({ ...newGoal, title: text })}
              placeholder="e.g., Walk 10,000 steps daily"
            />

            <Text style={styles.fieldLabel}>
              Target ({goalTypes.find(t => t.key === newGoal.type)?.unit})
            </Text>
            <TextInput
              style={styles.input}
              value={newGoal.target}
              onChangeText={(text) => setNewGoal({ ...newGoal, target: text })}
              placeholder="10000"
              keyboardType="numeric"
            />

            <Text style={styles.fieldLabel}>Deadline</Text>
            <TextInput
              style={styles.input}
              value={newGoal.deadline}
              onChangeText={(text) => setNewGoal({ ...newGoal, deadline: text })}
              placeholder={getDefaultDeadline()}
            />
            <Text style={styles.fieldHint}>Format: YYYY-MM-DD</Text>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  overviewContainer: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  overviewLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  completedGoal: {
    opacity: 0.7,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  goalInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  goalText: {
    marginLeft: 12,
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  goalDeadline: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  progressSection: {
    gap: 8,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 14,
    color: '#666',
  },
  progressPercent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: '#e9ecef',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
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
    flex: 1,
    padding: 16,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  fieldHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    fontSize: 16,
  },
  typeSelector: {
    marginBottom: 8,
  },
  typeButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  typeButtonSelected: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#666',
  },
  typeButtonTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
});
