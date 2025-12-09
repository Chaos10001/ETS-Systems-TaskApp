import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Animated,
} from 'react-native';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { BoldText, RegularText, MediumText } from '../common/text';
import { CustomButton } from '../common/btn';
import { Ionicons } from '@expo/vector-icons';
import { FilterOptions, Priority, PRIORITIES, CATEGORIES } from '../../type/index';

interface SearchFilterProps {
  filter: FilterOptions;
  onFilterChange: (filter: Partial<FilterOptions>) => void;
  onClearFilter: () => void;
  placeholder?: string;
  taskCounts?: {
    byPriority: Record<Priority, number>;
    byCategory: Record<string, number>;
  };
}

export const SearchFilter: React.FC<SearchFilterProps> = ({
  filter,
  onFilterChange,
  onClearFilter,
  placeholder = 'Search tasks, categories, or descriptions...',
  taskCounts,
}) => {
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [tempFilters, setTempFilters] = useState(filter);
  
  const filterIconAnim = React.useRef(new Animated.Value(1)).current;
  const searchAnim = React.useRef(new Animated.Value(0)).current;

  const hasActiveFilters = !!(filter.priority || filter.category || filter.sortBy !== 'dueDate');

  React.useEffect(() => {
    Animated.timing(searchAnim, {
      toValue: searchFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [searchFocused]);

  const handleFilterPress = () => {
    setTempFilters(filter);
    Animated.sequence([
      Animated.timing(filterIconAnim, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(filterIconAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    setShowFilterModal(true);
  };

  const handleApplyFilters = () => {
    onFilterChange(tempFilters);
    setShowFilterModal(false);
  };

  const handleResetFilters = () => {
    const resetFilters = {
      search: filter.search,
      sortBy: 'dueDate' as const,
      sortOrder: 'asc' as const,
    };
    setTempFilters(resetFilters);
    onFilterChange(resetFilters);
    setShowFilterModal(false);
  };

  const getActiveFiltersCount = (): number => {
    let count = 0;
    if (filter.priority) count++;
    if (filter.category) count++;
    if (filter.sortBy && filter.sortBy !== 'dueDate') count++;
    return count;
  };

  const animatedBorderColor = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#e5e7eb', '#6366f1'],
  });

  const animatedShadowOpacity = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.05, 0.15],
  });

  const renderQuickFilters = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.quickFiltersContainer}
      contentContainerStyle={styles.quickFiltersContent}
    >
      {PRIORITIES.map((priority) => (
        <TouchableOpacity
          key={priority.value}
          style={[
            styles.quickFilterChip,
            filter.priority === priority.value && {
              backgroundColor: priority.color,
              borderColor: priority.color,
            },
          ]}
          onPress={() =>
            onFilterChange({
              priority: filter.priority === priority.value ? undefined : priority.value,
            })
          }
        >
          <Ionicons
            name={priority.icon as any}
            size={14}
            color={filter.priority === priority.value ? '#ffffff' : priority.color}
          />
          <RegularText
            size="xs"
            color={filter.priority === priority.value ? '#ffffff' : priority.color}
            style={styles.chipText}
          >
            {priority.label}
          </RegularText>
          {taskCounts?.byPriority[priority.value] && (
            <View
              style={[
                styles.chipBadge,
                {
                  backgroundColor: filter.priority === priority.value
                    ? 'rgba(255, 255, 255, 0.3)'
                    : `${priority.color}20`,
                },
              ]}
            >
              <RegularText
                size="xs"
                color={filter.priority === priority.value ? '#ffffff' : priority.color}
                style={styles.chipBadgeText}
              >
                {taskCounts.byPriority[priority.value]}
              </RegularText>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderFilterModal = () => (
    <Modal
      visible={showFilterModal}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowFilterModal(false)}
    >
      <LinearGradient
        colors={['#f8fafc', '#f1f5f9']}
        style={styles.modalContainer}
      >
        {/* Modal Header */}
        <BlurView intensity={100} tint="light" style={styles.modalHeader}>
          <View style={styles.modalHeaderContent}>
            <TouchableOpacity
              onPress={() => setShowFilterModal(false)}
              style={styles.modalCloseButton}
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            
            <View style={styles.modalHeaderText}>
              <BoldText size="lg" color="#1f2937">
                Filter & Sort Tasks
              </BoldText>
              <RegularText size="sm" color="#6b7280">
                Customize your task view
              </RegularText>
            </View>
            
            <TouchableOpacity
              onPress={handleResetFilters}
              style={styles.resetButton}
            >
              <RegularText size="sm" color="#6366f1" style={styles.resetText}>
                Reset
              </RegularText>
            </TouchableOpacity>
          </View>
        </BlurView>

        <ScrollView
          style={styles.modalContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Priority Filter */}
          <View style={styles.filterSection}>
            <BoldText size="md" color="#1f2937" style={styles.sectionTitle}>
              Filter by Priority
            </BoldText>
            <View style={styles.priorityGrid}>
              {PRIORITIES.map((priority) => (
                <TouchableOpacity
                  key={priority.value}
                  style={[
                    styles.priorityOption,
                    tempFilters.priority === priority.value && {
                      backgroundColor: priority.color,
                      borderColor: priority.color,
                    },
                  ]}
                  onPress={() =>
                    setTempFilters(prev => ({
                      ...prev,
                      priority: prev.priority === priority.value ? undefined : priority.value,
                    }))
                  }
                >
                  <View style={styles.priorityIndicator}>
                    <View
                      style={[
                        styles.priorityDot,
                        { backgroundColor: priority.color },
                      ]}
                    />
                  </View>
                  
                  <View style={styles.priorityContent}>
                    <MediumText
                      size="sm"
                      color={tempFilters.priority === priority.value ? '#ffffff' : '#374151'}
                      style={styles.priorityLabel}
                    >
                      {priority.label} Priority
                    </MediumText>
                    {taskCounts?.byPriority[priority.value] && (
                      <RegularText
                        size="xs"
                        color={tempFilters.priority === priority.value ? 'rgba(255, 255, 255, 0.8)' : '#6b7280'}
                      >
                        {taskCounts.byPriority[priority.value]} tasks
                      </RegularText>
                    )}
                  </View>
                  
                  {tempFilters.priority === priority.value && (
                    <Ionicons name="checkmark" size={20} color="#ffffff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          
          <View style={styles.filterSection}>
            <BoldText size="md" color="#1f2937" style={styles.sectionTitle}>
              Filter by Category
            </BoldText>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((category) => (
                <TouchableOpacity
                  key={category.value}
                  style={[
                    styles.categoryOption,
                    tempFilters.category === category.value && {
                      backgroundColor: category.color,
                      borderColor: category.color,
                    },
                  ]}
                  onPress={() =>
                    setTempFilters(prev => ({
                      ...prev,
                      category: prev.category === category.value ? undefined : category.value,
                    }))
                  }
                >
                  <Ionicons
                    name={category.icon as any}
                    size={24}
                    color={tempFilters.category === category.value ? '#ffffff' : category.color}
                  />
                  <MediumText
                    size="sm"
                    color={tempFilters.category === category.value ? '#ffffff' : '#374151'}
                    style={styles.categoryLabel}
                  >
                    {category.value}
                  </MediumText>
                  {taskCounts?.byCategory[category.value] && (
                    <RegularText
                      size="xs"
                      color={tempFilters.category === category.value ? 'rgba(255, 255, 255, 0.8)' : '#6b7280'}
                    >
                      {taskCounts.byCategory[category.value]}
                    </RegularText>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

       
          <View style={styles.filterSection}>
            <BoldText size="md" color="#1f2937" style={styles.sectionTitle}>
              Sort Tasks
            </BoldText>
            <View style={styles.sortOptions}>
              {[
                { key: 'dueDate', label: 'Due Date', icon: 'calendar-outline' },
                { key: 'priority', label: 'Priority', icon: 'flag-outline' },
                { key: 'createdAt', label: 'Created Date', icon: 'time-outline' },
              ].map((option) => (
                <TouchableOpacity
                  key={option.key}
                  style={[
                    styles.sortOption,
                    tempFilters.sortBy === option.key && styles.sortOptionActive,
                  ]}
                  onPress={() =>
                    setTempFilters(prev => ({ ...prev, sortBy: option.key as any }))
                  }
                >
                  <Ionicons
                    name={option.icon as any}
                    size={20}
                    color={tempFilters.sortBy === option.key ? '#6366f1' : '#6b7280'}
                  />
                  <MediumText
                    size="sm"
                    color={tempFilters.sortBy === option.key ? '#6366f1' : '#374151'}
                  >
                    {option.label}
                  </MediumText>
                  {tempFilters.sortBy === option.key && (
                    <TouchableOpacity
                      onPress={() =>
                        setTempFilters(prev => ({
                          ...prev,
                          sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
                        }))
                      }
                      style={styles.sortOrderButton}
                    >
                      <Ionicons
                        name={
                          tempFilters.sortOrder === 'asc'
                            ? 'chevron-up'
                            : 'chevron-down'
                        }
                        size={16}
                        color="#6366f1"
                      />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </ScrollView>

       
        <BlurView intensity={100} tint="light" style={styles.modalFooter}>
          <View style={styles.modalButtonContainer}>
            <CustomButton
              title="Reset All"
              variant="ghost"
              onPress={handleResetFilters}
              style={styles.modalButton}
            />
            <CustomButton
              title="Apply Filters"
              onPress={handleApplyFilters}
              style={styles.modalButton}
              icon="checkmark"
            />
          </View>
        </BlurView>
      </LinearGradient>
    </Modal>
  );

  return (
    <View style={styles.container}>
   
      <View style={styles.searchSection}>
        <Animated.View
          style={[
            styles.searchContainer,
            {
              borderColor: animatedBorderColor,
              shadowOpacity: animatedShadowOpacity,
            },
          ]}
        >
          <Ionicons
            name="search-outline"
            size={20}
            color={searchFocused ? '#6366f1' : '#9ca3af'}
            style={styles.searchIcon}
          />
          
          <TextInput
            style={styles.searchInput}
            value={filter.search}
            onChangeText={(text) => onFilterChange({ search: text })}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
          
          {filter.search?.length > 0 && (
            <TouchableOpacity
              style={styles.clearSearchButton}
              onPress={() => onFilterChange({ search: '' })}
            >
              <Ionicons name="close-circle" size={20} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </Animated.View>

    
        <Animated.View style={{ transform: [{ scale: filterIconAnim }] }}>
          <TouchableOpacity
            style={[styles.filterButton, hasActiveFilters && styles.filterButtonActive]}
            onPress={handleFilterPress}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={hasActiveFilters ? '#ffffff' : '#6366f1'}
            />
            {getActiveFiltersCount() > 0 && (
              <View style={styles.filterBadge}>
                <RegularText size="xs" color="#ffffff" style={styles.filterBadgeText}>
                  {getActiveFiltersCount()}
                </RegularText>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      </View>

     
      {renderQuickFilters()}

  
      {hasActiveFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.activeFiltersContainer}
          contentContainerStyle={styles.activeFiltersContent}
        >
          {filter.priority && (
            <View style={styles.activeFilterChip}>
              <RegularText size="xs" color="#6366f1">
                {PRIORITIES.find(p => p.value === filter.priority)?.label} Priority
              </RegularText>
              <TouchableOpacity
                onPress={() => onFilterChange({ priority: undefined })}
                style={styles.removeFilterButton}
              >
                <Ionicons name="close" size={12} color="#6366f1" />
              </TouchableOpacity>
            </View>
          )}

          {filter.category && (
            <View style={styles.activeFilterChip}>
              <RegularText size="xs" color="#8b5cf6">
                {filter.category}
              </RegularText>
              <TouchableOpacity
                onPress={() => onFilterChange({ category: undefined })}
                style={styles.removeFilterButton}
              >
                <Ionicons name="close" size={12} color="#8b5cf6" />
              </TouchableOpacity>
            </View>
          )}

          {filter.sortBy && filter.sortBy !== 'dueDate' && (
            <View style={styles.activeFilterChip}>
              <RegularText size="xs" color="#10b981">
                Sort by {filter.sortBy === 'createdAt' ? 'Date' : 'Priority'}
              </RegularText>
              <TouchableOpacity
                onPress={() => onFilterChange({ sortBy: 'dueDate', sortOrder: 'asc' })}
                style={styles.removeFilterButton}
              >
                <Ionicons name="close" size={12} color="#10b981" />
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}

      {renderFilterModal()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('2%'),
  },
  searchSection: {
    flexDirection: 'row',
    gap: wp('3%'),
    marginBottom: hp('1.5%'),
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingHorizontal: wp('4%'),
    borderWidth: 2,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    elevation: 4,
  },
  searchIcon: {
    marginRight: wp('2%'),
  },
  searchInput: {
    flex: 1,
    paddingVertical: hp('1.8%'),
    fontSize: 16,
    color: '#1f2937',
  },
  clearSearchButton: {
    padding: wp('1%'),
  },
  filterButton: {
    width: wp('12%'),
    height: wp('12%'),
    borderRadius: wp('6%'),
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#6366f1',
    position: 'relative',
  },
  filterButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  filterBadge: {
    position: 'absolute',
    top: -hp('0.8%'),
    right: -wp('1%'),
    backgroundColor: '#ef4444',
    borderRadius: wp('2.5%'),
    minWidth: wp('5%'),
    height: wp('5%'),
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: wp('1%'),
  },
  filterBadgeText: {
    fontWeight: '700',
    fontSize: 10,
  },
  quickFiltersContainer: {
    marginBottom: hp('1%'),
  },
  quickFiltersContent: {
    paddingRight: wp('4%'),
  },
  quickFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1%'),
    marginRight: wp('2%'),
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: wp('1%'),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  chipText: {
    fontWeight: '600',
  },
  chipBadge: {
    borderRadius: wp('2%'),
    paddingHorizontal: wp('1.5%'),
    paddingVertical: hp('0.2%'),
  },
  chipBadgeText: {
    fontWeight: '700',
    fontSize: 10,
  },
  activeFiltersContainer: {
    marginTop: hp('1%'),
  },
  activeFiltersContent: {
    paddingRight: wp('4%'),
  },
  activeFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('0.8%'),
    marginRight: wp('2%'),
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: wp('1%'),
  },
  removeFilterButton: {
    padding: wp('0.5%'),
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(229, 231, 235, 0.5)',
  },
  modalHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('5%'),
    paddingTop: hp('6%'),
    paddingBottom: hp('2%'),
  },
  modalCloseButton: {
    width: wp('10%'),
    height: wp('10%'),
    borderRadius: wp('5%'),
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalHeaderText: {
    flex: 1,
    alignItems: 'center',
  },
  resetButton: {
    paddingHorizontal: wp('3%'),
    paddingVertical: hp('1%'),
  },
  resetText: {
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: wp('5%'),
  },
  filterSection: {
    marginBottom: hp('4%'),
  },
  sectionTitle: {
    marginBottom: hp('1.5%'),
    fontWeight: '700',
  },
  priorityGrid: {
    gap: hp('1%'),
  },
  priorityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: wp('3%'),
  },
  priorityIndicator: {
    width: wp('4%'),
    alignItems: 'center',
  },
  priorityDot: {
    width: wp('3%'),
    height: wp('3%'),
    borderRadius: wp('1.5%'),
  },
  priorityContent: {
    flex: 1,
  },
  priorityLabel: {
    marginBottom: hp('0.2%'),
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp('2%'),
  },
  categoryOption: {
    alignItems: 'center',
    paddingVertical: hp('1.5%'),
    paddingHorizontal: wp('4%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: hp('0.5%'),
    minWidth: wp('28%'),
    marginBottom: hp('1%'),
  },
  categoryLabel: {
    textAlign: 'center',
    marginBottom: hp('0.2%'),
  },
  sortOptions: {
    gap: hp('1%'),
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: wp('4%'),
    paddingVertical: hp('1.5%'),
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    gap: wp('3%'),
  },
  sortOptionActive: {
    borderColor: '#6366f1',
    backgroundColor: '#f0f4ff',
  },
  sortOrderButton: {
    marginLeft: 'auto',
    padding: wp('1%'),
  },
  modalFooter: {
    paddingHorizontal: wp('5%'),
    paddingVertical: hp('2%'),
    borderTopWidth: 1,
    borderTopColor: 'rgba(229, 231, 235, 0.5)',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    gap: wp('3%'),
  },
  modalButton: {
    flex: 1,
  },
});