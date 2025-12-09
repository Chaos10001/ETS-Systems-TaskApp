import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  Animated,
  TouchableOpacity,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Ionicons } from "@expo/vector-icons";

// Import components
import {
  BoldText,
  RegularText,
  MediumText,
} from "../../../component/common/text";
import { CustomButton } from "../../../component/common/btn";
import Dashboard from "../../../component/specific/dashboard";
import { TaskList } from "../../../component/specific/taskList";
import { TaskForm } from "../../../component/specific/taskForm";
import { SearchFilter } from "../../../component/specific/searchBar";

// Import store and types
import { useTaskStore } from "../../../store/store";
import { Task, TaskFormData, TaskStatus } from "../../../type/index";

const HomeScreen: React.FC = () => {
  const {
    filter,
    activeTab,
    setFilter,
    setActiveTab,
    addTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    getFilteredTasks,
    getTaskCounts,
    getOverdueTasks,
    getTodayTasks,
    getUpcomingTasks,
    getRecentTasks,
  } = useTaskStore();

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [headerExpanded, setHeaderExpanded] = useState(true);

  const headerHeight = React.useRef(new Animated.Value(1)).current;
  const fabScale = React.useRef(new Animated.Value(1)).current;

  const taskCounts = getTaskCounts();
  const currentTasks = getFilteredTasks();
  const overdueTasks = getOverdueTasks();
  const todayTasks = getTodayTasks();
  const upcomingTasks = getUpcomingTasks();
  const recentTasks = getRecentTasks();

  useEffect(() => {
    // Animate header on tab change
    Animated.spring(headerHeight, {
      toValue: headerExpanded ? 1 : 0.7,
      useNativeDriver: false,
      tension: 100,
      friction: 8,
    }).start();
  }, [activeTab, headerExpanded]);

  useEffect(() => {
    // Animate FAB on scroll or interaction
    const pulseAnimation = () => {
      Animated.sequence([
        Animated.timing(fabScale, {
          toValue: 1.1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(fabScale, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();
    };

    // Pulse FAB when tasks change
    pulseAnimation();
  }, [taskCounts.total]);

  const handleCreateTask = (taskData: TaskFormData) => {
    addTask(taskData);
    setActiveTab("ongoing");
    setShowTaskForm(false);

    // Show success feedback
    Alert.alert(
      "Task Created! 🎉",
      `"${taskData.title}" has been added to your tasks.`,
      [{ text: "Great!", style: "default" }]
    );
  };

  const handleEditTask = (taskData: TaskFormData) => {
    if (editingTask) {
      updateTask(editingTask.id, taskData);
      setEditingTask(null);
      setShowTaskForm(false);

      Alert.alert(
        "Task Updated! ✅",
        `"${taskData.title}" has been successfully updated.`,
        [{ text: "Perfect!", style: "default" }]
      );
    }
  };

  const handleEditPress = (task: Task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleFormClose = () => {
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const handleStatusChange = (taskId: string, newStatus: TaskStatus) => {
    const task = currentTasks.find((t) => t.id === taskId);
    if (task) {
      updateTaskStatus(taskId, newStatus);

      const messages = {
        completed: `Great job! "${task.title}" is now completed! 🎉`,
        cancelled: `"${task.title}" has been cancelled.`,
        ongoing: `"${task.title}" is back in progress.`,
      };

      Alert.alert("Status Updated", messages[newStatus], [
        { text: "OK", style: "default" },
      ]);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const getEmptyMessage = (): string => {
    const hasSearch = filter.search.length > 0;
    const hasFilters = filter.priority || filter.category;

    if (hasSearch || hasFilters) {
      return `No ${activeTab} tasks match your current filters.`;
    }

    switch (activeTab) {
      case "ongoing":
        return taskCounts.total === 0
          ? "Welcome to your task manager! 🚀\nCreate your first task to get started."
          : "All caught up! No ongoing tasks right now.\nTime to add some goals?";
      case "completed":
        return "No completed tasks yet.\nStart finishing some tasks to see your achievements here! 💪";
      case "cancelled":
        return "No cancelled tasks.\nThat's great - you're staying committed! 🌟";
      default:
        return "No tasks found.";
    }
  };

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getMotivationalMessage = (): string => {
    if (overdueTasks.length > 0) {
      return `⚠️ You have ${overdueTasks.length} overdue task${
        overdueTasks.length > 1 ? "s" : ""
      }. Let's tackle them!`;
    }

    if (todayTasks.length > 0) {
      return `📅 ${todayTasks.length} task${
        todayTasks.length > 1 ? "s" : ""
      } due today. You've got this!`;
    }

    if (taskCounts.ongoing === 0 && taskCounts.total > 0) {
      return "🎉 Amazing! All your tasks are complete. Time to set new goals!";
    }

    if (taskCounts.ongoing === 0) {
      return "✨ Ready to be productive? Let's create your first task!";
    }

    const completionRate = Math.round(
      (taskCounts.completed / taskCounts.total) * 100
    );
    if (completionRate >= 80) {
      return `🔥 ${completionRate}% completion rate! You're absolutely crushing it!`;
    } else if (completionRate >= 50) {
      return `💪 ${completionRate}% completion rate! Keep up the great work!`;
    }

    return `🎯 You have ${taskCounts.ongoing} active task${
      taskCounts.ongoing > 1 ? "s" : ""
    }. Let's make progress!`;
  };

  const getTaskCountsByPriority = () => {
    return {
      high: currentTasks.filter((task) => task.priority === "high").length,
      medium: currentTasks.filter((task) => task.priority === "medium").length,
      low: currentTasks.filter((task) => task.priority === "low").length,
    };
  };

  const getTaskCountsByCategory = () => {
    const counts: Record<string, number> = {};
    currentTasks.forEach((task) => {
      counts[task.category] = (counts[task.category] || 0) + 1;
    });
    return counts;
  };

  const HeaderComponent = React.useMemo(
    () => (
      <>
        {/* Animated Header */}
        <Animated.View
          style={[
            styles.headerContainer,
            {
              height: headerHeight.interpolate({
                inputRange: [0, 1],
                outputRange: [hp("20%"), hp("32%")],
              }),
            },
          ]}
        >
          <LinearGradient
            colors={["#6366f1", "#8b5cf6", "#a855f7"]}
            style={styles.headerGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.headerTopBar}>
              <View style={styles.headerLeft}>
                <TouchableOpacity style={styles.profileContainer}>
                  <LinearGradient
                    colors={["#10b981", "#059669"]}
                    style={styles.avatar}
                  >
                    <Ionicons name="person" size={20} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>

                <View>
                  <RegularText size="sm" color="rgba(255, 255, 255, 0.8)">
                    {getGreeting()}
                  </RegularText>
                  <BoldText size="md" color="white">
                    Task Master
                  </BoldText>
                </View>
              </View>

              <View style={styles.headerRight}>
                <TouchableOpacity
                  style={styles.notificationButton}
                  onPress={() => setHeaderExpanded(!headerExpanded)}
                >
                  <Ionicons
                    name={headerExpanded ? "chevron-up" : "chevron-down"}
                    size={24}
                    color="#fff"
                  />
                  {(overdueTasks.length > 0 || todayTasks.length > 0) && (
                    <View style={styles.notificationBadge}>
                      <RegularText
                        size="xs"
                        color="#fff"
                        style={styles.badgeText}
                      >
                        {overdueTasks.length + todayTasks.length}
                      </RegularText>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {headerExpanded && (
              <Animated.View style={styles.titleSection}>
                <BoldText size="xl" color="white" style={styles.mainTitle}>
                  Your Productivity Hub
                </BoldText>
                <RegularText
                  size="sm"
                  color="rgba(255, 255, 255, 0.9)"
                  style={styles.subtitle}
                >
                  {getMotivationalMessage()}
                </RegularText>
              </Animated.View>
            )}

            {headerExpanded && (
              <BlurView intensity={30} tint="light" style={styles.quickStats}>
                <View style={styles.statItem}>
                  <BoldText size="lg" color="white">
                    {upcomingTasks.length}
                  </BoldText>
                  <RegularText size="xs" color="rgba(255, 255, 255, 0.8)">
                    Upcoming
                  </RegularText>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <BoldText size="lg" color="white">
                    {Math.round(
                      taskCounts.total > 0
                        ? (taskCounts.completed / taskCounts.total) * 100
                        : 0
                    )}
                    %
                  </BoldText>
                  <RegularText size="xs" color="rgba(255, 255, 255, 0.8)">
                    Complete
                  </RegularText>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <BoldText size="lg" color="white">
                    {recentTasks.length}
                  </BoldText>
                  <RegularText size="xs" color="rgba(255, 255, 255, 0.8)">
                    Recent
                  </RegularText>
                </View>
              </BlurView>
            )}
          </LinearGradient>
        </Animated.View>

        {/* Dashboard */}
        <Dashboard
          taskCounts={taskCounts}
          activeTab={activeTab}
          onTabPress={setActiveTab}
          overdueCount={overdueTasks.length}
          todayCount={todayTasks.length}
        />

        {/* Search and Filter */}
        <SearchFilter
          filter={filter}
          onFilterChange={(newFilter) => setFilter(newFilter)}
          onClearFilter={() =>
            setFilter({ search: "", sortBy: "dueDate", sortOrder: "asc" })
          }
          placeholder={`Search ${activeTab} tasks...`}
          taskCounts={{
            byPriority: getTaskCountsByPriority(),
            byCategory: getTaskCountsByCategory(),
          }}
        />
      </>
    ),
    [
      headerExpanded,
      getGreeting,
      getMotivationalMessage,
      overdueTasks.length,
      todayTasks.length,
      headerHeight,
      taskCounts,
      activeTab,
      recentTasks.length,
      upcomingTasks.length,
      filter,
      getTaskCountsByPriority,
      getTaskCountsByCategory,
    ]
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#6366f1" />

      {/* Main Content - Using FlatList instead of ScrollView to avoid nesting with TaskList */}
      <View style={styles.flatListWrapper}>
        <TaskList
          tasks={currentTasks}
          onStatusChange={handleStatusChange}
          onEdit={handleEditPress}
          onDelete={deleteTask}
          currentStatus={activeTab}
          emptyMessage={getEmptyMessage()}
          headerComponent={HeaderComponent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#6366f1"
              colors={["#6366f1"]}
            />
          }
        />
      </View>

      {/* Floating Action Button */}
      <Animated.View
        style={[styles.fabContainer, { transform: [{ scale: fabScale }] }]}
      >
        <TouchableOpacity
          style={styles.fab}
          onPress={() => setShowTaskForm(true)}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={["#6366f1", "#8b5cf6"]}
            style={styles.fabGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="add" size={32} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Task Form Modal */}
      <TaskForm
        visible={showTaskForm}
        onClose={handleFormClose}
        onSubmit={editingTask ? handleEditTask : handleCreateTask}
        editTask={editingTask}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  flatListWrapper: {
    flex: 1,
  },
  headerContainer: {
    overflow: "hidden",
  },
  headerGradient: {
    flex: 1,
    paddingTop: hp("1%"),
  },
  headerTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: wp("5%"),
    paddingTop: hp("1%"),
    marginBottom: hp("1%"),
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("3%"),
  },
  profileContainer: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  avatar: {
    width: wp("12%"),
    height: wp("12%"),
    borderRadius: wp("6%"),
    alignItems: "center",
    justifyContent: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  notificationButton: {
    width: wp("12%"),
    height: wp("12%"),
    borderRadius: wp("6%"),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: -hp("0.5%"),
    right: -wp("1%"),
    backgroundColor: "#ef4444",
    borderRadius: wp("2.5%"),
    minWidth: wp("5%"),
    height: wp("5%"),
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  badgeText: {
    fontWeight: "800",
    fontSize: 10,
  },
  titleSection: {
    paddingHorizontal: wp("5%"),
    paddingBottom: hp("2%"),
    alignItems: "center",
  },
  mainTitle: {
    fontWeight: "900",
    textAlign: "center",
    marginBottom: hp("1%"),
    letterSpacing: 0.5,
  },
  subtitle: {
    textAlign: "center",
    lineHeight: 20,
    paddingHorizontal: wp("8%"),
  },
  quickStats: {
    flexDirection: "row",
    marginHorizontal: wp("5%"),
    marginBottom: hp("1%"),
    borderRadius: 16,
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("4%"),
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    marginVertical: hp("0.5%"),
  },

  fabContainer: {
    position: "absolute",
    bottom: hp("3%"),
    right: wp("5%"),
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  fab: {
    width: wp("16%"),
    height: wp("16%"),
    borderRadius: wp("8%"),
    overflow: "hidden",
  },
  fabGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default HomeScreen;
