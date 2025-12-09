import React from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { BoldText, RegularText, MediumText } from "../common/text";
import { Ionicons } from "@expo/vector-icons";
import { TaskStatus } from "../../type/index";

interface DashboardProps {
  taskCounts: {
    ongoing: number;
    completed: number;
    cancelled: number;
    total: number;
  };
  activeTab: TaskStatus;
  onTabPress: (tab: TaskStatus) => void;
  overdueCount?: number;
  todayCount?: number;
}

interface DashboardCardProps {
  title: string;
  subtitle: string;
  count: number;
  icon: string;
  colors: string[];
  isActive: boolean;
  onPress: () => void;
  size: "large" | "small";
  badge?: {
    count: number;
    color: string;
    label: string;
  };
}

const { width } = Dimensions.get("window");

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  subtitle,
  count,
  icon,
  colors,
  isActive,
  onPress,
  size,
  badge,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;
  const glowAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      glowAnim.setValue(0);
    }
  }, [isActive]);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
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

  const animatedGlow = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.3],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Animated.View
          style={[
            styles.cardContainer,
            size === "large" ? styles.largeCard : styles.smallCard,
            {
              shadowOpacity: isActive ? animatedGlow : 0.15,
              shadowColor: colors[0],
            },
          ]}
        >
          <LinearGradient
            colors={colors}
            style={[styles.card, isActive && styles.activeCard]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            {/* Background Pattern */}
            <View style={styles.backgroundPattern}>
              <Ionicons
                name={icon as any}
                size={size === "large" ? 140 : 100}
                color="rgba(255, 255, 255, 0.08)"
                style={styles.backgroundIcon}
              />
            </View>

            {/* Active Indicator */}
            {isActive && (
              <View style={styles.activeIndicator}>
                <BlurView
                  intensity={20}
                  tint="light"
                  style={styles.activeIndicatorInner}
                >
                  <View style={styles.activeDot} />
                </BlurView>
              </View>
            )}

            {/* Badge */}
            {badge && badge.count > 0 && (
              <View style={[styles.badge, { backgroundColor: badge.color }]}>
                <RegularText size="xs" color="#ffffff" style={styles.badgeText}>
                  {badge.count}
                </RegularText>
              </View>
            )}

            {/* Content */}
            <View style={styles.cardContent}>
              {/* Icon */}
              <View style={styles.iconContainer}>
                <View style={styles.iconWrapper}>
                  <Ionicons
                    name={icon as any}
                    size={size === "large" ? 32 : 24}
                    color="#ffffff"
                  />
                </View>
              </View>

              {/* Text Content */}
              <View style={styles.textContent}>
                {/* Count */}
                <View style={styles.countContainer}>
                  <BoldText
                    size={size === "large" ? "2xl" : "xl"}
                    color="#ffffff"
                    style={styles.count}
                  >
                    {count}
                  </BoldText>
                  <RegularText
                    size="sm"
                    color="rgba(255, 255, 255, 0.8)"
                    style={styles.countLabel}
                  >
                    task{count !== 1 ? "s" : ""}
                  </RegularText>
                </View>

                {/* Title */}
                <MediumText
                  size={size === "large" ? "md" : "sm"}
                  color="#ffffff"
                  style={styles.title}
                  numberOfLines={2}
                >
                  {title}
                </MediumText>

                {/* Subtitle */}
                <RegularText
                  size="xs"
                  color="rgba(255, 255, 255, 0.7)"
                  style={styles.subtitle}
                  numberOfLines={1}
                >
                  {subtitle}
                </RegularText>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const Dashboard: React.FC<DashboardProps> = ({
  taskCounts,
  activeTab,
  onTabPress,
  overdueCount = 0,
  todayCount = 0,
}) => {
  const getCompletionRate = () => {
    if (taskCounts.total === 0) return 0;
    return Math.round((taskCounts.completed / taskCounts.total) * 100);
  };

  const dashboardItems = [
    {
      key: "ongoing" as TaskStatus,
      title: "Active Tasks",
      subtitle: overdueCount > 0 ? `${overdueCount} overdue` : "Keep going!",
      count: taskCounts.ongoing,
      icon: "flash",
      colors: ["#6366f1", "#8b5cf6", "#a855f7"],
      size: "large" as const,
      badge:
        overdueCount > 0
          ? {
              count: overdueCount,
              color: "#ef4444",
              label: "Overdue",
            }
          : undefined,
    },
    {
      key: "completed" as TaskStatus,
      title: "Completed",
      subtitle: `${getCompletionRate()}% success rate`,
      count: taskCounts.completed,
      icon: "checkmark-circle",
      colors: ["#10b981", "#059669", "#047857"],
      size: "small" as const,
    },
    {
      key: "cancelled" as TaskStatus,
      title: "Cancelled",
      subtitle: "Learn and improve",
      count: taskCounts.cancelled,
      icon: "close-circle",
      colors: ["#ef4444", "#dc2626", "#b91c1c"],
      size: "small" as const,
    },
  ];

  return (
    <View style={styles.container}>
      {/* Stats Header */}
      <View style={styles.statsHeader}>
        <BlurView intensity={90} tint="light" style={styles.statsBlur}>
          <View style={styles.statsContent}>
            <View style={styles.statItem}>
              <BoldText size="xl" color="#1f2937" style={styles.statNumber}>
                {taskCounts.total}
              </BoldText>
              <RegularText size="sm" color="#6b7280" style={styles.statLabel}>
                Total Tasks
              </RegularText>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <BoldText size="xl" color="#10b981" style={styles.statNumber}>
                {getCompletionRate()}%
              </BoldText>
              <RegularText size="sm" color="#6b7280" style={styles.statLabel}>
                Completed
              </RegularText>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.statItem}>
              <BoldText size="xl" color="#6366f1" style={styles.statNumber}>
                {todayCount}
              </BoldText>
              <RegularText size="sm" color="#6b7280" style={styles.statLabel}>
                Due Today
              </RegularText>
            </View>
          </View>
        </BlurView>
      </View>

      {/* Dashboard Cards */}
      <View style={styles.cardsContainer}>
        {/* Main Card */}
        <View style={styles.mainCardContainer}>
          <DashboardCard
            title={dashboardItems[0].title}
            subtitle={dashboardItems[0].subtitle}
            count={dashboardItems[0].count}
            icon={dashboardItems[0].icon}
            colors={dashboardItems[0].colors}
            size={dashboardItems[0].size}
            badge={dashboardItems[0].badge}
            isActive={activeTab === dashboardItems[0].key}
            onPress={() => onTabPress(dashboardItems[0].key)}
          />
        </View>

        {/* Side Cards */}
        <View style={styles.sideCardsContainer}>
          {dashboardItems.slice(1).map((item) => (
            <DashboardCard
              key={item.key}
              title={item.title}
              subtitle={item.subtitle}
              count={item.count}
              icon={item.icon}
              colors={item.colors}
              size={item.size}
              badge={item.badge}
              isActive={activeTab === item.key}
              onPress={() => onTabPress(item.key)}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp("4%"),
    paddingVertical: hp("2%"),
  },
  statsHeader: {
    marginBottom: hp("3%"),
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  statsBlur: {
    backgroundColor: "rgba(255, 255, 255, 0.9)",
  },
  statsContent: {
    flexDirection: "row",
    paddingVertical: hp("2.5%"),
    paddingHorizontal: wp("4%"),
  },
  statItem: {
    flex: 1,
    alignItems: "center",
  },
  statNumber: {
    fontWeight: "800",
    marginBottom: hp("0.5%"),
  },
  statLabel: {
    textAlign: "center",
    fontWeight: "500",
  },
  statDivider: {
    width: 1,
    backgroundColor: "rgba(107, 114, 128, 0.2)",
    marginVertical: hp("1%"),
  },
  cardsContainer: {
    flexDirection: "row",
    gap: wp("4%"),
    height: hp("25%"),
  },
  mainCardContainer: {
    flex: 1.3,
  },
  sideCardsContainer: {
    flex: 1,
    gap: hp("2%"),
  },
  cardContainer: {
    borderRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 16,
    elevation: 8,
  },
  largeCard: {
    height: "100%",
  },
  smallCard: {
    height: hp("11%"),
  },
  card: {
    flex: 1,
    borderRadius: 24,
    overflow: "hidden",
    position: "relative",
  },
  activeCard: {
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  backgroundPattern: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: "hidden",
  },
  backgroundIcon: {
    position: "absolute",
    right: -30,
    top: -20,
  },
  activeIndicator: {
    position: "absolute",
    top: wp("3%"),
    right: wp("3%"),
    width: wp("6%"),
    height: wp("6%"),
    borderRadius: wp("3%"),
    overflow: "hidden",
  },
  activeIndicatorInner: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  activeDot: {
    width: wp("2%"),
    height: wp("2%"),
    borderRadius: wp("1%"),
    backgroundColor: "#ffffff",
  },
  badge: {
    position: "absolute",
    top: -hp("1%"),
    right: -wp("2%"),
    borderRadius: wp("4%"),
    minWidth: wp("8%"),
    height: wp("8%"),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: wp("2%"),
    borderWidth: 2,
    borderColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  badgeText: {
    fontWeight: "700",
    fontSize: 12,
  },
  cardContent: {
    flex: 1,
    padding: wp("4%"),
    justifyContent: "space-between",
  },
  iconContainer: {
    alignItems: "flex-start",
  },
  iconWrapper: {
    width: wp("14%"),
    height: wp("14%"),
    borderRadius: wp("7%"),
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  textContent: {
    flex: 1,
    justifyContent: "flex-end",
  },
  countContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: hp("0.8%"),
    gap: wp("2%"),
  },
  count: {
    fontWeight: "900",
    letterSpacing: -0.5,
  },
  countLabel: {
    fontWeight: "500",
  },
  title: {
    marginBottom: hp("0.5%"),
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  subtitle: {
    fontStyle: "italic",
    fontWeight: "400",
  },
});

export default Dashboard;
