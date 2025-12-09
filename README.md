# Task Management App 📋

A beautiful, feature-rich task management application built with React Native and Expo. Stay organized, boost productivity, and track your goals with an intuitive and visually appealing interface.

## ✨ Features

### Core Functionality

- **Create Tasks** - Easily add new tasks with detailed descriptions
- **Task Status Management** - Track tasks through three states: Ongoing, Completed, and Cancelled
- **Task Editing** - Update task details anytime
- **Task Deletion** - Remove tasks you no longer need
- **Task Organization** - Categorize tasks and set priorities

### Task Properties

- **Title & Description** - Comprehensive task details with character limits
- **Priority Levels** - High, Medium, Low priority classification
- **Categories** - Organize tasks by Work, Personal, Learning, Health, Finance, Shopping, and more
- **Due Dates** - Set optional due dates for task deadlines
- **Status Tracking** - Track completion dates and creation timestamps

### Smart Features

- **Dashboard Overview** - Visual cards showing task statistics and completion rates
- **Quick Stats** - View upcoming tasks, completion percentage, and recently completed items
- **Search & Filter** - Find tasks quickly with powerful search capabilities
- **Filter Options**:
  - By priority level
  - By category
  - By completion status
- **Sorting Options**:
  - Sort by due date
  - Sort by priority
  - Sort by creation date
- **Overdue Tracking** - Get alerts for tasks past their due date
- **Today's Tasks** - Quick view of tasks due today
- **Completion Rate** - Monitor your productivity with completion percentage

### User Experience

- **Animated Transitions** - Smooth, delightful animations throughout the app
- **Pull-to-Refresh** - Update task list with a simple swipe
- **Motivational Messages** - Dynamic messages based on your productivity
- **Empty States** - Helpful guidance when no tasks exist
- **Visual Feedback** - Color-coded priorities and status indicators
- **Persistent Storage** - Tasks are saved locally and persist between sessions

## 🛠️ Tech Stack

- **Framework**: React Native 0.79.6
- **State Management**: Zustand with AsyncStorage persistence
- **UI Framework**: Expo 53.0.22
- **Navigation**: React Navigation 7.1.17
- **Styling**: React Native StyleSheet with responsive design
- **Animations**: React Native Animated API
- **Date Picking**: React Native Community DateTimePicker
- **Icons**: Expo Vector Icons (Ionicons)
- **Responsive Design**: React Native Responsive Screen
- **Visual Effects**: Expo Linear Gradient, Expo Blur

## 📱 Installation

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your mobile device (for testing)

### Setup Instructions

1. **Clone the repository**

   ```bash
   cd "Task management"
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Run on your device**
   - Android: Press `a` in the terminal or run `npm run android`
   - iOS: Press `i` in the terminal or run `npm run ios`
   - Web: Press `w` in the terminal or run `npm run web`

## 🚀 Usage

### Creating a Task

1. Tap the floating action button (+ icon) in the bottom-right
2. Fill in the task details:
   - Enter a title (3-100 characters)
   - Add a description (10-500 characters)
   - Select priority level
   - Choose a category
   - Optionally set a due date
3. Tap "Create Task" to save

### Managing Tasks

- **Complete Task**: Tap the checkmark icon on an ongoing task
- **Cancel Task**: Tap the X icon to cancel an ongoing task
- **Restore Task**: Tap the refresh icon on completed/cancelled tasks
- **Edit Task**: Tap the pencil icon to modify task details
- **Delete Task**: Tap the trash icon to permanently remove a task

### Searching and Filtering

1. Use the search bar to find tasks by title, description, or category
2. Tap the filter icon to:
   - Filter by priority level
   - Filter by category
   - Change sort order (ascending/descending)
3. Active filters appear as removable chips below the search bar

### Dashboard Navigation

- Tap the large "Active Tasks" card to view ongoing tasks
- Tap "Completed" or "Cancelled" cards to view those task groups
- View completion rate, overdue count, and today's tasks in the header

## 📁 Project Structure

```
Task management/
├── src/
│   ├── component/
│   │   ├── common/              # Reusable components
│   │   │   ├── btn.tsx         # Custom button component
│   │   │   ├── text.tsx        # Text components (Bold, Regular, Medium)
│   │   │   └── textInput.tsx   # Custom input field
│   │   └── specific/            # Feature-specific components
│   │       ├── dashboard.tsx   # Dashboard cards and overview
│   │       ├── taskList.tsx    # Task list with animations
│   │       ├── taskForm.tsx    # Task creation/editing modal
│   │       ├── taskTab.tsx     # Tab navigation
│   │       └── searchBar.tsx   # Search and filter component
│   ├── hook/
│   │   └── useTask.ts          # Custom task hooks
│   ├── navigation/
│   │   ├── auth/               # Authentication stack
│   │   ├── main/               # Main app stack
│   │   └── root/               # Root navigation
│   ├── screen/
│   │   ├── auth/               # Auth screens (Login, SignUp)
│   │   └── main/               # Main app screens
│   │       └── home/           # Home screen
│   ├── store/
│   │   └── store.ts            # Zustand state management
│   └── type/
│       └── index.ts            # TypeScript type definitions
├── App.tsx                      # Root app component
├── app.json                     # Expo configuration
├── package.json                 # Dependencies
└── tsconfig.json               # TypeScript configuration
```

## 🎨 Design Highlights

### Color Scheme

- **Primary**: Indigo (#6366f1)
- **Secondary**: Purple (#8b5cf6)
- **Success**: Emerald (#10b981)
- **Danger**: Red (#ef4444)
- **Warning**: Amber (#f59e0b)

### Animations

- Smooth card scaling and transitions
- Entry animations for task list items
- Glow effects for active dashboard cards
- FAB pulsing feedback
- Pull-to-refresh animations

### Responsive Design

- Optimized for all screen sizes
- Uses percentage-based dimensions
- Adaptive layouts for different orientations

## 🔧 State Management

The app uses **Zustand** for state management with the following features:

```typescript
// Store features:
- Add/update/delete tasks
- Change task status
- Filter and search tasks
- Sort tasks
- Get task statistics
- Track overdue/today/upcoming tasks
- Persist data to AsyncStorage
```

Data persists locally on the device, so tasks are retained between app sessions.

## 📋 Task Properties

```typescript
interface Task {
  id: string; // Unique identifier
  title: string; // Task name
  description: string; // Detailed description
  status: "ongoing" | "completed" | "cancelled";
  priority: "low" | "medium" | "high";
  category: string; // Work, Personal, etc.
  dueDate?: string; // ISO date string (optional)
  createdAt: string; // Creation timestamp
  updatedAt: string; // Last update timestamp
  completedAt?: string; // Completion timestamp (optional)
}
```

## 🎯 Key Functions

### Dashboard

- Shows task count overview
- Displays completion rate
- Highlights overdue tasks
- Quick access to task status groups

### Task List

- Virtualized rendering for performance
- Smooth animations on item entry
- Color-coded priority and category badges
- Status indicators and action buttons
- Relative date formatting

### Search & Filter

- Real-time search across title, description, category
- Multi-filter selection
- Dynamic filter display
- Quick filter chips for priorities

### Task Form

- Form validation with error messages
- Character count indicators
- Priority and category selectors
- Date picker with native UI
- Task preview before submission

## 🔐 Data Storage

All task data is stored locally using **AsyncStorage**, which provides:

- Persistent storage across app sessions
- Automatic backup to device storage
- No server dependency
- Fast local access

## 📊 Statistics Tracking

The app provides insights including:

- **Total task count** - All tasks across all statuses
- **Completion rate** - Percentage of completed tasks
- **Overdue count** - Tasks past their due date
- **Today's tasks** - Tasks due today
- **Upcoming tasks** - Tasks due in the next 7 days
- **Recent tasks** - Last 5 completed tasks

## 🚦 Getting Started Tips

1. **First Time Setup**: Create a few sample tasks to explore features
2. **Set Priorities**: Categorize tasks by priority to focus on what matters
3. **Use Filters**: Try filtering by priority or category to organize views
4. **Track Progress**: Watch your completion rate increase as you finish tasks
5. **Explore Categories**: Assign tasks to different categories for organization

## 🐛 Troubleshooting

**Tasks not saving?**

- Check that AsyncStorage has proper permissions
- Restart the app

**App crashes when creating task?**

- Ensure all required fields are filled
- Check character limits are not exceeded

**Animations not smooth?**

- Reduce device processes
- Update to latest Expo version

## 📝 Future Enhancements

Potential features for future versions:

- Cloud synchronization
- Task reminders and notifications
- Recurring tasks
- Task attachments
- Collaboration features
- Dark mode
- Custom themes
- Subtasks
- Time tracking
- Analytics dashboard
