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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { Workout } from '../types';
import { StorageService } from '../utils/storage';
import { generateId, formatDateDisplay } from '../utils/helpers';

interface WorkoutCardProps {
  workout: Workout;
}

const WorkoutCard: React.FC<WorkoutCardProps> = ({ workout }) => (
  <View style={styles.workoutCard}>
    <View style={styles.workoutHeader}>
      <Ionicons name="fitness" size={24} color="#007AFF" />
      <View style={styles.workoutInfo}>
        <Text style={styles.workoutType}>{workout.type}</Text>
        <Text style={styles.workoutDate}>{formatDateDisplay(workout.date)}</Text>
      </View>
      <View style={styles.workoutStats}>
        <Text style={styles.duration}>{workout.duration} min</Text>
        <Text style={styles.calories}>{workout.calories} cal</Text>
      </View>
    </View>
    {workout.notes && (
      <Text style={styles.workoutNotes}>{workout.notes}</Text>
    )}
  </View>
);

const workoutTypes = [
  'Running', 'Walking', 'Cycling', 'Swimming', 'Weightlifting',
  'Yoga', 'Pilates', 'HIIT', 'Boxing', 'Dancing', 'Other'
];

export default function WorkoutsScreen() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newWorkout, setNewWorkout] = useState({
    type: '',
    duration: '',
    calories: '',
    notes: '',
  });

  const loadWorkouts = async () => {
    try {
      const savedWorkouts = await StorageService.getWorkouts();
      setWorkouts(savedWorkouts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (error) {
      console.error('Error loading workouts:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [])
  );

  const handleAddWorkout = async () => {
    if (!newWorkout.type || !newWorkout.duration || !newWorkout.calories) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      const workout: Workout = {
        id: generateId(),
        date: new Date().toISOString().split('T')[0],
        type: newWorkout.type,
        duration: parseInt(newWorkout.duration),
        calories: parseInt(newWorkout.calories),
        notes: newWorkout.notes,
      };

      await StorageService.saveWorkout(workout);
      await loadWorkouts();
      
      setShowAddModal(false);
      setNewWorkout({ type: '', duration: '', calories: '', notes: '' });
      
      Alert.alert('Success', 'Workout logged successfully!');
    } catch (error) {
      console.error('Error saving workout:', error);
      Alert.alert('Error', 'Failed to save workout');
    }
  };

  const getTotalStats = () => {
    const thisWeek = workouts.filter(workout => {
      const workoutDate = new Date(workout.date);
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return workoutDate >= oneWeekAgo;
    });

    const totalWorkouts = thisWeek.length;
    const totalDuration = thisWeek.reduce((sum, w) => sum + w.duration, 0);
    const totalCalories = thisWeek.reduce((sum, w) => sum + w.calories, 0);

    return { totalWorkouts, totalDuration, totalCalories };
  };

  const stats = getTotalStats();

  return (
    <View style={styles.container}>
      {/* Weekly Stats */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>This Week</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>Workouts</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalDuration}</Text>
            <Text style={styles.statLabel}>Minutes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{stats.totalCalories}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>
        </View>
      </View>

      {/* Workouts List */}
      <View style={styles.workoutsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Workouts</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddModal(true)}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={workouts}
          renderItem={({ item }) => <WorkoutCard workout={item} />}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.workoutsList}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="fitness-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No workouts yet</Text>
              <Text style={styles.emptySubtext}>Tap the + button to log your first workout</Text>
            </View>
          }
        />
      </View>

      {/* Add Workout Modal */}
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
            <Text style={styles.modalTitle}>Log Workout</Text>
            <TouchableOpacity onPress={handleAddWorkout}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.fieldLabel}>Workout Type *</Text>
            <FlatList
              data={workoutTypes}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    newWorkout.type === item && styles.typeButtonSelected
                  ]}
                  onPress={() => setNewWorkout({ ...newWorkout, type: item })}
                >
                  <Text style={[
                    styles.typeButtonText,
                    newWorkout.type === item && styles.typeButtonTextSelected
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item}
              style={styles.typeSelector}
            />

            <Text style={styles.fieldLabel}>Duration (minutes) *</Text>
            <TextInput
              style={styles.input}
              value={newWorkout.duration}
              onChangeText={(text) => setNewWorkout({ ...newWorkout, duration: text })}
              placeholder="30"
              keyboardType="numeric"
            />

            <Text style={styles.fieldLabel}>Calories Burned *</Text>
            <TextInput
              style={styles.input}
              value={newWorkout.calories}
              onChangeText={(text) => setNewWorkout({ ...newWorkout, calories: text })}
              placeholder="200"
              keyboardType="numeric"
            />

            <Text style={styles.fieldLabel}>Notes (optional)</Text>
            <TextInput
              style={[styles.input, styles.notesInput]}
              value={newWorkout.notes}
              onChangeText={(text) => setNewWorkout({ ...newWorkout, notes: text })}
              placeholder="How did the workout feel?"
              multiline
              numberOfLines={3}
            />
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
  statsContainer: {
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
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  workoutsSection: {
    flex: 1,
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
  workoutsList: {
    paddingBottom: 20,
  },
  workoutCard: {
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
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  workoutInfo: {
    flex: 1,
    marginLeft: 12,
  },
  workoutType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  workoutDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  workoutStats: {
    alignItems: 'flex-end',
  },
  duration: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  calories: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  workoutNotes: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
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
  input: {
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    fontSize: 16,
  },
  notesInput: {
    height: 80,
    textAlignVertical: 'top',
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
