# 🏃‍♂️ Fitness Tracker App

A comprehensive React Native fitness tracking application built with TypeScript and Expo. Track your health metrics, log workouts, set goals, and visualize your progress with beautiful charts.

## ✨ Features

### 📊 Dashboard
- Real-time health metrics overview
- Interactive charts for steps and weight tracking
- Quick stats for daily activities
- Refreshable data with pull-to-refresh

### 💪 Workout Tracking
- Log various workout types (Running, Cycling, Yoga, etc.)
- Track duration and calories burned
- Add personal notes to workouts
- Weekly workout statistics

### 🎯 Goal Setting
- Set personalized fitness goals
- Track progress with animated progress bars
- Multiple goal types (steps, weight, calories, workouts)
- Mark goals as completed

### 👤 Profile & Data Management
- Quick metric logging
- Personal profile management
- Data visualization
- Settings and preferences

## 🛠️ Tech Stack

- **React Native** - Cross-platform mobile development
- **TypeScript** - Type-safe JavaScript
- **Expo** - Development platform and tools
- **React Navigation** - Navigation between screens
- **React Native Chart Kit** - Beautiful charts and graphs
- **AsyncStorage** - Local data persistence
- **Expo Vector Icons** - Icon library

## 📱 Screenshots

The app features a modern, iOS-inspired design with:
- Clean, intuitive interface
- Smooth animations
- Color-coded metrics
- Professional charts and graphs

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd FitnessTracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - Scan the QR code with Expo Go app (Android)
   - Scan the QR code with Camera app (iOS)
   - Or press `a` for Android emulator
   - Or press `i` for iOS simulator

## 📂 Project Structure

```
FitnessTracker/
├── src/
│   ├── types/
│   │   └── index.ts          # TypeScript type definitions
│   ├── utils/
│   │   ├── storage.ts        # AsyncStorage service
│   │   └── helpers.ts        # Utility functions
│   ├── navigation/
│   │   └── TabNavigator.tsx  # Bottom tab navigation
│   └── screens/
│       ├── DashboardScreen.tsx  # Main dashboard
│       ├── WorkoutsScreen.tsx   # Workout logging
│       ├── GoalsScreen.tsx      # Goal management
│       └── ProfileScreen.tsx    # Profile & settings
├── App.tsx                   # Root component
├── package.json
└── README.md
```

## 🎨 Key Components

### Dashboard Features
- **Quick Stats Cards**: Display daily metrics with color coding
- **Charts**: Line charts for steps, bar charts for weight
- **Quick Actions**: Fast access to common tasks

### Workout Management
- **Workout Cards**: Display workout history with details
- **Add Workout Modal**: Form for logging new workouts
- **Weekly Statistics**: Aggregated workout data

### Goal Tracking
- **Animated Progress Bars**: Visual progress indicators
- **Goal Cards**: Comprehensive goal information
- **Goal Creation**: Form for setting new goals

### Data Storage
- **AsyncStorage**: Persistent local storage
- **Type-safe APIs**: Strongly typed data operations
- **Data validation**: Input validation and error handling

## 🎯 Usage Guide

### Adding Health Metrics
1. Go to Profile tab
2. Tap any metric card (Weight, Steps, etc.)
3. Enter the value and save

### Logging Workouts
1. Navigate to Workouts tab
2. Tap the + button
3. Select workout type, duration, and calories
4. Add optional notes

### Setting Goals
1. Go to Goals tab
2. Tap the + button
3. Choose goal type and target
4. Set a deadline
5. Track progress on the dashboard

### Viewing Progress
- Dashboard shows current day stats
- Charts display weekly trends
- Goals screen shows completion percentage

## 🔧 Configuration

### Customizing Charts
Edit chart configurations in `src/screens/DashboardScreen.tsx`:

```typescript
const chartConfig = {
  backgroundColor: '#ffffff',
  backgroundGradientFrom: '#ffffff',
  backgroundGradientTo: '#ffffff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 122, 255, ${opacity})`,
  // ... more options
};
```

### Adding New Workout Types
Modify the `workoutTypes` array in `src/screens/WorkoutsScreen.tsx`:

```typescript
const workoutTypes = [
  'Running', 'Walking', 'Cycling', 'Swimming',
  'Your New Workout Type', // Add here
  // ... existing types
];
```

## 📊 Data Models

### Health Metric
```typescript
interface HealthMetric {
  id: string;
  date: string;
  value: number;
  type: 'weight' | 'steps' | 'calories' | 'water' | 'sleep';
}
```

### Workout
```typescript
interface Workout {
  id: string;
  date: string;
  type: string;
  duration: number; // minutes
  calories: number;
  notes?: string;
}
```

### Goal
```typescript
interface Goal {
  id: string;
  type: 'weight' | 'steps' | 'calories' | 'workouts';
  target: number;
  current: number;
  deadline: string;
  title: string;
  isCompleted: boolean;
}
```

## 🚧 Future Enhancements

- [ ] **Cloud Sync**: Backup data to cloud storage
- [ ] **Social Features**: Share progress with friends
- [ ] **Notifications**: Reminders and achievements
- [ ] **Advanced Charts**: Monthly/yearly views
- [ ] **Exercise Library**: Guided workout routines
- [ ] **Nutrition Tracking**: Meal logging and calorie counting
- [ ] **Wearable Integration**: Sync with fitness devices
- [ ] **Export Data**: CSV/PDF export functionality

## 🐛 Troubleshooting

### Common Issues

1. **Metro bundler issues**
   ```bash
   npx expo start --clear
   ```

2. **Charts not displaying**
   - Ensure react-native-svg is properly installed
   - Restart the development server

3. **AsyncStorage warnings**
   - These are development warnings and don't affect functionality
   - Consider upgrading to newer AsyncStorage versions

4. **Navigation issues**
   - Ensure all screen imports are correct
   - Check that navigation dependencies are installed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Developer

Built with ❤️ using React Native, TypeScript, and Expo.

---

**Happy tracking! 🎯💪**
