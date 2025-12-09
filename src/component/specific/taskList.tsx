import React from "react";
import {
  View,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Dimensions,
  RefreshControl,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { BoldText, RegularText, MediumText } from "../common/text";
import { Ionicons } from "@expo/vector-icons";
import { Task, TaskStatus, CATEGORIES, PRIORITIES } from "../../type/index";

interface TaskListProps {
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  currentStatus: TaskStatus;
  emptyMessage: string;
  headerComponent?: React.ReactElement;
  refreshControl?: React.ReactElement;
}

interface TaskItemProps {
  item: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  currentStatus: TaskStatus;
  index: number;
}

const { width } = Dimensions.get("window");

const TaskItem: React.FC<TaskItemProps> = ({
  item,
  onStatusChange,
  onEdit,
  onDelete,
  currentStatus,
  index,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(new Animated.Value(50)).current;

  React.useEffect(() => {
    const delay = index * 100;

    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 500,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
      tension: 300,
      friction: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 300,
      friction: 4,
    }).start();
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Task",
      `Are you sure you want to delete "${item.title}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Animated.timing(scaleAnim, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }).start(() => {
              onDelete(item.id);
            });
          },
        },
      ]
    );
  };

  const getPriorityConfig = () => {
    return PRIORITIES.find((p) => p.value === item.priority) || PRIORITIES[1];
  };

  const getCategoryConfig = () => {
    return CATEGORIES.find((c) => c.value === item.category) || CATEGORIES[0];
  };

  const isOverdue = () => {
    if (!item.dueDate || item.status !== "ongoing") return false;
    return new Date(item.dueDate) < new Date();
  };

  const getDaysUntilDue = () => {
    if (!item.dueDate) return null;
    const today = new Date();
    const dueDate = new Date(item.dueDate);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const formatRelativeDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  const priorityConfig = getPriorityConfig();
  const categoryConfig = getCategoryConfig();
  const daysUntilDue = getDaysUntilDue();
  const overdue = isOverdue();

  return (
    <Animated.View
      style={[
        styles.taskItemContainer,
        {
          transform: [{ scale: scaleAnim }, { translateY: slideAnim }],
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => onEdit(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={["#ffffff", "#fafafa"]}
          style={[styles.taskItem, overdue && styles.overdueItem]}
        >
          {/* Priority Strip */}
          <View
            style={[
              styles.priorityStrip,
              { backgroundColor: priorityConfig.color },
            ]}
          />

          {/* Main Content */}
          <View style={styles.taskContent}>
            {/* Header Row */}
            <View style={styles.headerRow}>
              {/* Left Side - Category & Priority */}
              <View style={styles.leftBadges}>
                <View
                  style={[
                    styles.categoryBadge,
                    { backgroundColor: `${categoryConfig.color}15` },
                  ]}
                >
                  <Ionicons
                    name={categoryConfig.icon as any}
                    size={12}
                    color={categoryConfig.color}
                  />
                  <RegularText
                    size="xs"
                    color={categoryConfig.color}
                    style={styles.badgeText}
                  >
                    {item.category}
                  </RegularText>
                </View>

                <View style={styles.priorityBadge}>
                  <Ionicons
                    name={priorityConfig.icon as any}
                    size={10}
                    color={priorityConfig.color}
                  />
                  <RegularText
                    size="xs"
                    color={priorityConfig.color}
                    style={styles.badgeText}
                  >
                    {priorityConfig.label.toUpperCase()}
                  </RegularText>
                </View>
              </View>

              {/* Right Side - Status Indicators */}
              <View style={styles.rightBadges}>
                {overdue && (
                  <View style={styles.overdueBadge}>
                    <Ionicons name="warning" size={10} color="#ffffff" />
                    <RegularText
                      size="xs"
                      color="#ffffff"
                      style={styles.badgeText}
                    >
                      OVERDUE
                    </RegularText>
                  </View>
                )}

                {item.status === "completed" && (
                  <View style={styles.completedBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={12}
                      color="#10b981"
                    />
                  </View>
                )}
              </View>
            </View>

            {/* Task Title */}
            <BoldText
              size="md"
              color="#1f2937"
              numberOfLines={2}
              style={[
                styles.title,
                item.status === "completed" && styles.completedTitle,
              ]}
            >
              {item.title}
            </BoldText>

            {/* Description */}
            <RegularText
              size="sm"
              color="#6b7280"
              numberOfLines={3}
              style={[
                styles.description,
                item.status === "completed" && styles.completedText,
              ]}
            >
              {item.description}
            </RegularText>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.dateInfo}>
                <Ionicons name="time-outline" size={14} color="#9ca3af" />
                <RegularText size="xs" color="#9ca3af">
                  {item.status === "completed" && item.completedAt
                    ? `Completed ${formatRelativeDate(item.completedAt)}`
                    : `Created ${formatRelativeDate(item.createdAt)}`}
                </RegularText>
              </View>

              {item.dueDate && item.status === "ongoing" && (
                <View style={styles.dueDateInfo}>
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={
                      overdue
                        ? "#ef4444"
                        : daysUntilDue !== null && daysUntilDue <= 3
                        ? "#f59e0b"
                        : "#9ca3af"
                    }
                  />
                  <RegularText
                    size="xs"
                    color={
                      overdue
                        ? "#ef4444"
                        : daysUntilDue !== null && daysUntilDue <= 3
                        ? "#f59e0b"
                        : "#9ca3af"
                    }
                    style={styles.dueDateText}
                  >
                    {daysUntilDue !== null && daysUntilDue === 0
                      ? "Due today"
                      : daysUntilDue !== null && daysUntilDue === 1
                      ? "Due tomorrow"
                      : daysUntilDue !== null && daysUntilDue > 0
                      ? `${daysUntilDue} days left`
                      : overdue
                      ? `${Math.abs(daysUntilDue!)} days overdue`
                      : "Past due"}
                  </RegularText>
                </View>
              )}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            {currentStatus === "ongoing" && (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.completeButton]}
                  onPress={() => onStatusChange(item.id, "completed")}
                >
                  <Ionicons name="checkmark" size={16} color="#ffffff" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => onStatusChange(item.id, "cancelled")}
                >
                  <Ionicons name="close" size={16} color="#ffffff" />
                </TouchableOpacity>
              </>
            )}

            {currentStatus !== "ongoing" && (
              <TouchableOpacity
                style={[styles.actionButton, styles.restoreButton]}
                onPress={() => onStatusChange(item.id, "ongoing")}
              >
                <Ionicons name="refresh" size={16} color="#ffffff" />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              style={[styles.actionButton, styles.editButton]}
              onPress={() => onEdit(item)}
            >
              <Ionicons name="pencil" size={16} color="#ffffff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.deleteButton]}
              onPress={handleDelete}
            >
              <Ionicons name="trash" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const EmptyState: React.FC<{ message: string; currentStatus: TaskStatus }> = ({
  message,
  currentStatus,
}) => {
  const getEmptyStateConfig = () => {
    switch (currentStatus) {
      case "ongoing":
        return {
          icon: "rocket",
          title: "Ready to Start?",
          gradient: ["#6366f1", "#8b5cf6"],
          suggestion:
            "Create your first task to begin your productivity journey!",
        };
      case "completed":
        return {
          icon: "trophy",
          title: "No Victories Yet",
          gradient: ["#10b981", "#059669"],
          suggestion:
            "Complete some ongoing tasks to see your achievements here!",
        };
      case "cancelled":
        return {
          icon: "refresh",
          title: "Clean Slate",
          gradient: ["#ef4444", "#dc2626"],
          suggestion: "That's good! No cancelled tasks means you're on track.",
        };
      default:
        return {
          icon: "document-text",
          title: "Nothing Here",
          gradient: ["#6b7280", "#4b5563"],
          suggestion: "Start by creating some tasks.",
        };
    }
  };

  const config = getEmptyStateConfig();
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <View style={styles.emptyStateContainer}>
      <Animated.View
        style={[
          styles.emptyIconContainer,
          { transform: [{ scale: pulseAnim }] },
        ]}
      >
        <LinearGradient
          colors={config.gradient}
          style={styles.emptyIconGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={config.icon as any} size={48} color="#ffffff" />
        </LinearGradient>
      </Animated.View>

      <BoldText size="xl" color="#1f2937" style={styles.emptyTitle}>
        {config.title}
      </BoldText>

      <RegularText size="md" color="#6b7280" style={styles.emptyMessage}>
        {message}
      </RegularText>

      <RegularText size="sm" color="#9ca3af" style={styles.emptySuggestion}>
        {config.suggestion}
      </RegularText>
    </View>
  );
};

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onStatusChange,
  onEdit,
  onDelete,
  currentStatus,
  emptyMessage,
  headerComponent,
  refreshControl,
}) => {
  const renderItem = ({ item, index }: { item: Task; index: number }) => (
    <TaskItem
      item={item}
      onStatusChange={onStatusChange}
      onEdit={onEdit}
      onDelete={onDelete}
      currentStatus={currentStatus}
      index={index}
    />
  );

  const renderSeparator = () => <View style={styles.separator} />;

  const renderEmptyState = () => (
    <EmptyState message={emptyMessage} currentStatus={currentStatus} />
  );

  return (
    <FlatList
      data={tasks}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={headerComponent}
      contentContainerStyle={[
        styles.container,
        tasks.length === 0 && styles.emptyContainer,
      ]}
      ListEmptyComponent={renderEmptyState}
      ItemSeparatorComponent={renderSeparator}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      windowSize={10}
      refreshControl={refreshControl}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp("4%"),
    paddingBottom: hp("15%"),
    paddingTop: hp("1%"),
  },
  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  separator: {
    height: hp("1.5%"),
  },
  taskItemContainer: {
    marginHorizontal: wp("1%"),
  },
  taskItem: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    position: "relative",
  },
  overdueItem: {
    shadowColor: "#ef4444",
    shadowOpacity: 0.15,
  },
  priorityStrip: {
    height: hp("0.6%"),
    width: "100%",
  },
  taskContent: {
    padding: wp("5%"),
    paddingBottom: wp("4%"),
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: hp("1.2%"),
  },
  leftBadges: {
    flexDirection: "row",
    gap: wp("2%"),
  },
  rightBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("2%"),
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("2.5%"),
    paddingVertical: hp("0.4%"),
    borderRadius: 12,
    gap: wp("1%"),
  },
  priorityBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
  },
  overdueBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ef4444",
    paddingHorizontal: wp("2%"),
    paddingVertical: hp("0.3%"),
    borderRadius: 8,
    gap: wp("1%"),
  },
  completedBadge: {
    padding: wp("1%"),
  },
  badgeText: {
    fontWeight: "600",
    letterSpacing: 0.3,
  },
  title: {
    marginBottom: hp("0.8%"),
    lineHeight: 24,
  },
  completedTitle: {
    textDecorationLine: "line-through",
    opacity: 0.7,
  },
  description: {
    marginBottom: hp("1.2%"),
    lineHeight: 22,
  },
  completedText: {
    opacity: 0.6,
  },
  footer: {
    marginTop: hp("0.5%"),
  },
  dateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1.5%"),
    marginBottom: hp("0.5%"),
  },
  dueDateInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1.5%"),
  },
  dueDateText: {
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: wp("2.5%"),
    paddingHorizontal: wp("5%"),
    paddingBottom: wp("5%"),
  },
  actionButton: {
    width: wp("10%"),
    height: wp("10%"),
    borderRadius: wp("5%"),
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  completeButton: {
    backgroundColor: "#10b981",
  },
  cancelButton: {
    backgroundColor: "#ef4444",
  },
  restoreButton: {
    backgroundColor: "#6366f1",
  },
  editButton: {
    backgroundColor: "#6b7280",
  },
  deleteButton: {
    backgroundColor: "#ef4444",
  },
  emptyStateContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("10%"),
    paddingHorizontal: wp("10%"),
  },
  emptyIconContainer: {
    marginBottom: hp("4%"),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyIconGradient: {
    width: wp("24%"),
    height: wp("24%"),
    borderRadius: wp("12%"),
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    marginBottom: hp("2%"),
    textAlign: "center",
    fontWeight: "800",
  },
  emptyMessage: {
    textAlign: "center",
    lineHeight: 24,
    marginBottom: hp("1.5%"),
  },
  emptySuggestion: {
    textAlign: "center",
    lineHeight: 20,
    fontStyle: "italic",
  },
});
