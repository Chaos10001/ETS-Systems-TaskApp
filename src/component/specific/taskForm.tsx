import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Vibration,
} from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Speech from "expo-speech";
import { BoldText, RegularText, MediumText } from "../common/text";
import { CustomButton } from "../common/btn";
import { CustomTextInput } from "../common/textInput";
import { Ionicons } from "@expo/vector-icons";
import { Task, TaskFormData, CATEGORIES, PRIORITIES } from "../../type/index";

interface TaskFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskData: TaskFormData | TaskFormData[]) => void;
  editTask?: Task | null;
  enableVoiceInput?: boolean;
}

interface SpeechRecognitionResult {
  text: string;
  isFinal: boolean;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  visible,
  onClose,
  onSubmit,
  editTask,
  enableVoiceInput = true,
}) => {
  const [formData, setFormData] = useState<TaskFormData>({
    title: "",
    description: "",
    priority: "medium",
    category: "Personal",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voiceInputText, setVoiceInputText] = useState("");
  const [voiceRecognitionResult, setVoiceRecognitionResult] =
    useState<SpeechRecognitionResult | null>(null);

  const slideAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 1,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      slideAnim.setValue(0);
    }
  }, [visible]);

  useEffect(() => {
    if (editTask && visible) {
      setFormData({
        title: editTask.title,
        description: editTask.description,
        priority: editTask.priority,
        category: editTask.category,
        dueDate: editTask.dueDate,
      });
    } else if (!editTask) {
      setFormData({
        title: "",
        description: "",
        priority: "medium",
        category: "Personal",
      });
    }
    setErrors({});
    setVoiceInputText("");
    setVoiceRecognitionResult(null);
  }, [editTask, visible]);

  useEffect(() => {
    return () => {
      if (isListening) {
        stopListening();
      }
    };
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = "Task title is required";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    } else if (formData.title.trim().length > 100) {
      newErrors.title = "Title must be less than 100 characters";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    } else if (formData.description.trim().length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    } else if (formData.description.trim().length > 500) {
      newErrors.description = "Description must be less than 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSubmit = async () => {
  if (!validateForm()) return;

  setIsSubmitting(true);
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));
    onSubmit({
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      category: formData.category,
      dueDate: formData.dueDate,
    });
    handleClose();
  } catch (error) {
    console.error("Error submitting form:", error);
  } finally {
    setIsSubmitting(false);
  }
};

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      priority: "medium",
      category: "Personal",
    });
    setErrors({});
    setIsSubmitting(false);
    setVoiceInputText("");
    setVoiceRecognitionResult(null);

    // Stop listening if active
    if (isListening) {
      stopListening();
    }

    onClose();
  };

  // Speech Recognition Functions
  const startListening = async () => {
    try {


      setIsListening(true);
      setIsProcessingVoice(true);
      setVoiceInputText("");
      setVoiceRecognitionResult(null);

      Vibration.vibrate(50);


      simulateSpeechRecognition();

      // Play start sound
      Speech.speak("Listening...", { rate: 1.2 });
    } catch (error) {
      console.error("Error starting speech recognition:", error);
      setIsListening(false);
      setIsProcessingVoice(false);
    }
  };

  const stopListening = () => {
    setIsListening(false);
    setIsProcessingVoice(false);
    Vibration.vibrate(100);

    // Process the final recognized text
    if (voiceRecognitionResult?.text) {
      processVoiceInput(voiceRecognitionResult.text);
    }
  };

  const simulateSpeechRecognition = () => {
    const simulatedTexts = [
      "Buy groceries and call mom tomorrow",
      "Finish the project report by Friday high priority",
      "Schedule dentist appointment and book flights",
    ];

    const randomText =
      simulatedTexts[Math.floor(Math.random() * simulatedTexts.length)];

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex <= randomText.length) {
        const partialText = randomText.substring(0, currentIndex);
        setVoiceInputText(partialText);
        setVoiceRecognitionResult({
          text: partialText,
          isFinal: currentIndex === randomText.length,
        });
        currentIndex++;
      } else {
        clearInterval(interval);
        stopListening();
      }
    }, 50);

    setTimeout(() => {
      if (isListening) {
        clearInterval(interval);
        stopListening();
      }
    }, 10000);
  };

const processVoiceInput = (text: string) => {
  if (!text.trim()) return;

  setIsProcessingVoice(true);

  const processedTasks = parseNaturalLanguageToTasks(text);

  if (processedTasks.length === 1) {
    const task = processedTasks[0];
    setFormData((prev) => ({
      ...prev,
      title: task.title,
      description: task.description || prev.description,
      priority: task.priority || prev.priority,
      dueDate: task.dueDate || prev.dueDate,
    }));
    Speech.speak("Task created. Please review and save.", { rate: 1.1 });
  } else if (processedTasks.length > 1) {
    const firstTask = processedTasks[0];
    setFormData((prev) => ({
      ...prev,
      title: firstTask.title,
      description: firstTask.description || prev.description,
      priority: firstTask.priority || prev.priority,
      dueDate: firstTask.dueDate || prev.dueDate,
    }));

  
    Speech.speak(
      `Found ${processedTasks.length} tasks. First task populated. Please review and save.`,
      { rate: 1.1 }
    );
  }

  setIsProcessingVoice(false);
};
  const parseNaturalLanguageToTasks = (text: string): TaskFormData[] => {
    const separators = [" and ", " then ", " also ", " plus ", ", ", "; "];
    let sentences = [text];

    separators.forEach((separator) => {
      sentences = sentences.flatMap((sentence) =>
        sentence.split(separator).filter((s) => s.trim().length > 0)
      );
    });

    // Parse each sentence into a task
    const tasks: TaskFormData[] = sentences.map((sentence) => {
      const trimmedSentence = sentence.trim();

      // Extract priority keywords
      const priorityKeywords = {
        high: "high",
        urgent: "high",
        important: "high",
        medium: "medium",
        normal: "medium",
        low: "low",
        optional: "low",
      };

      let priority = "medium";
      for (const [keyword, value] of Object.entries(priorityKeywords)) {
        if (trimmedSentence.toLowerCase().includes(keyword)) {
          priority = value;
          break;
        }
      }

      // Extract date keywords (simple implementation)
      let dueDate: string | undefined;
      const dateKeywords = [
        { keyword: "tomorrow", days: 1 },
        { keyword: "today", days: 0 },
        { keyword: "next week", days: 7 },
        { keyword: "this week", days: 3 },
      ];

      for (const { keyword, days } of dateKeywords) {
        if (trimmedSentence.toLowerCase().includes(keyword)) {
          const date = new Date();
          date.setDate(date.getDate() + days);
          dueDate = date.toISOString();
          break;
        }
      }

      // Extract category based on keywords
      let category = "Personal";
      const categoryKeywords = {
        work: "Work",
        office: "Work",
        project: "Work",
        personal: "Personal",
        home: "Personal",
        shopping: "Shopping",
        buy: "Shopping",
        grocery: "Shopping",
        health: "Health",
        doctor: "Health",
        fitness: "Health",
        finance: "Finance",
        bank: "Finance",
        bill: "Finance",
        education: "Education",
        study: "Education",
        learn: "Education",
      };

      for (const [keyword, cat] of Object.entries(categoryKeywords)) {
        if (trimmedSentence.toLowerCase().includes(keyword)) {
          category = cat;
          break;
        }
      }

      // Clean up the sentence for title (remove date/priority indicators)
      let title = trimmedSentence;
      const wordsToRemove = [
        ...Object.keys(priorityKeywords),
        ...dateKeywords.map((d) => d.keyword),
      ];
      wordsToRemove.forEach((word) => {
        title = title.replace(new RegExp(`\\b${word}\\b`, "gi"), "").trim();
      });

      // Capitalize first letter
      title = title.charAt(0).toUpperCase() + title.slice(1);

      return {
        title,
        description: `Created via voice input: "${trimmedSentence}"`,
        priority: priority as "low" | "medium" | "high",
        category,
        dueDate,
      };
    });

    return tasks;
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setFormData((prev) => ({ ...prev, dueDate: selectedDate.toISOString() }));
    }
  };

  const clearDueDate = () => {
    setFormData((prev) => ({ ...prev, dueDate: undefined }));
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderPrioritySelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Priority Level
      </MediumText>
      <View style={styles.priorityGrid}>
        {PRIORITIES.map((priority) => {
          const isSelected = formData.priority === priority.value;
          return (
            <TouchableOpacity
              key={priority.value}
              style={[
                styles.priorityButton,
                isSelected && {
                  backgroundColor: priority.color,
                  borderColor: priority.color,
                  shadowColor: priority.color,
                  shadowOpacity: 0.3,
                },
              ]}
              onPress={() =>
                setFormData((prev) => ({ ...prev, priority: priority.value }))
              }
            >
              <Ionicons
                name={priority.icon as any}
                size={18}
                color={isSelected ? "#ffffff" : priority.color}
              />
              <MediumText
                size="sm"
                color={isSelected ? "#ffffff" : priority.color}
                style={styles.priorityText}
              >
                {priority.label}
              </MediumText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderCategorySelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Category
      </MediumText>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map((category) => {
          const isSelected = formData.category === category.value;
          return (
            <TouchableOpacity
              key={category.value}
              style={[
                styles.categoryButton,
                isSelected && {
                  backgroundColor: category.color,
                  borderColor: category.color,
                },
              ]}
              onPress={() =>
                setFormData((prev) => ({ ...prev, category: category.value }))
              }
            >
              <Ionicons
                name={category.icon as any}
                size={20}
                color={isSelected ? "#ffffff" : category.color}
              />
              <RegularText
                size="xs"
                color={isSelected ? "#ffffff" : category.color}
                style={styles.categoryText}
              >
                {category.value}
              </RegularText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const renderDateSelector = () => (
    <View style={styles.selectorContainer}>
      <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
        Due Date (Optional)
      </MediumText>
      <TouchableOpacity
        style={styles.dateSelector}
        onPress={() => setShowDatePicker(true)}
      >
        <View style={styles.dateSelectorContent}>
          <Ionicons name="calendar-outline" size={20} color="#6366f1" />
          <RegularText size="sm" color="#374151" style={styles.dateText}>
            {formData.dueDate
              ? formatDate(formData.dueDate)
              : "Select due date"}
          </RegularText>
        </View>
        {formData.dueDate && (
          <TouchableOpacity
            onPress={clearDueDate}
            style={styles.clearDateButton}
          >
            <Ionicons name="close-circle" size={20} color="#ef4444" />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    </View>
  );

  const renderVoiceInputSection = () => {
    if (!enableVoiceInput || editTask) return null;

    return (
      <View style={styles.voiceInputContainer}>
        <MediumText size="sm" color="#374151" style={styles.sectionLabel}>
          Voice Input
        </MediumText>

        <TouchableOpacity
          style={[
            styles.voiceInputButton,
            isListening && styles.voiceInputButtonActive,
          ]}
          onPress={isListening ? stopListening : startListening}
          disabled={isProcessingVoice}
        >
          <View style={styles.voiceButtonContent}>
            <Ionicons
              name={isListening ? "mic-off" : "mic"}
              size={24}
              color={isListening ? "#ef4444" : "#6366f1"}
            />
            <View style={styles.voiceButtonTextContainer}>
              <BoldText size="sm" color="#374151">
                {isListening ? "Stop Recording" : "Speak Your Task"}
              </BoldText>
              <RegularText size="xs" color="#6b7280">
                {isListening
                  ? "Tap to stop or speak now..."
                  : "Tap and speak naturally"}
              </RegularText>
            </View>
          </View>

          {isListening && (
            <View style={styles.recordingIndicator}>
              <Animated.View style={styles.recordingPulse} />
              <RegularText size="xs" color="#ef4444">
                ● REC
              </RegularText>
            </View>
          )}
        </TouchableOpacity>

        {voiceInputText ? (
          <View style={styles.voiceInputPreview}>
            <View style={styles.voiceInputPreviewHeader}>
              <Ionicons name="chatbubble-outline" size={16} color="#6b7280" />
              <RegularText
                size="xs"
                color="#6b7280"
                style={styles.previewLabel}
              >
                Voice Input Preview
              </RegularText>
            </View>
            <View style={styles.voiceInputTextContainer}>
              <RegularText size="sm" color="#374151">
                {voiceInputText}
                {isListening && (
                  <Animated.Text style={styles.cursor}>▋</Animated.Text>
                )}
              </RegularText>
            </View>

            {voiceRecognitionResult?.isFinal && (
              <TouchableOpacity
                style={styles.applyVoiceButton}
                onPress={() => processVoiceInput(voiceRecognitionResult.text)}
              >
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
                <RegularText
                  size="sm"
                  color="#10b981"
                  style={styles.applyVoiceText}
                >
                  Apply to form
                </RegularText>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          isListening && (
            <View style={styles.listeningHint}>
              <Ionicons name="information-circle" size={16} color="#f59e0b" />
              <RegularText size="xs" color="#f59e0b">
                Speak naturally like: "Buy groceries and call mom tomorrow"
              </RegularText>
            </View>
          )
        )}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <LinearGradient colors={["#f8fafc", "#f1f5f9"]} style={styles.container}>
        <Animated.View
          style={[
            styles.content,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1000, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.keyboardView}
          >
            {/* Header */}
            <BlurView intensity={100} tint="light" style={styles.header}>
              <View style={styles.headerContent}>
                <TouchableOpacity
                  onPress={handleClose}
                  style={styles.closeButton}
                >
                  <Ionicons name="close" size={24} color="#374151" />
                </TouchableOpacity>

                <View style={styles.headerTextContainer}>
                  <BoldText
                    size="lg"
                    color="#1f2937"
                    style={styles.headerTitle}
                  >
                    {editTask ? "Edit Task" : "Create New Task"}
                  </BoldText>
                  <RegularText size="sm" color="#6b7280">
                    {editTask
                      ? "Update task details"
                      : "Add a new task to your list"}
                  </RegularText>
                </View>

                {enableVoiceInput && !editTask && (
                  <TouchableOpacity
                    onPress={isListening ? stopListening : startListening}
                    style={styles.headerVoiceButton}
                    disabled={isProcessingVoice}
                  >
                    <Ionicons
                      name="mic"
                      size={20}
                      color={isListening ? "#ef4444" : "#6366f1"}
                    />
                  </TouchableOpacity>
                )}
              </View>
            </BlurView>

            {/* Form Content */}
            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Voice Input Section */}
              {renderVoiceInputSection()}

              {/* Title Input */}
              <CustomTextInput
                label="Task Title"
                placeholder="What needs to be done?"
                value={formData.title}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, title: text }))
                }
                error={errors.title}
                maxLength={100}
                showCharCount
                required
                leftIcon="create-outline"
              />

              {/* Description Input */}
              <CustomTextInput
                label="Description"
                placeholder="Provide more details about this task..."
                value={formData.description}
                onChangeText={(text) =>
                  setFormData((prev) => ({ ...prev, description: text }))
                }
                error={errors.description}
                multiline
                maxLength={500}
                showCharCount
                required
                leftIcon="document-text-outline"
                hint="Be specific about what you want to accomplish"
              />

              {/* Priority Selector */}
              {renderPrioritySelector()}

              {/* Category Selector */}
              {renderCategorySelector()}

              {/* Date Selector */}
              {renderDateSelector()}

              {/* Form Summary */}
              <View style={styles.summaryContainer}>
                <BoldText size="sm" color="#374151" style={styles.summaryTitle}>
                  Task Preview
                </BoldText>
                <View style={styles.summaryContent}>
                  <View style={styles.summaryRow}>
                    <RegularText size="xs" color="#6b7280">
                      Priority:
                    </RegularText>
                    <View style={styles.summaryPriority}>
                      <Ionicons
                        name={
                          PRIORITIES.find((p) => p.value === formData.priority)
                            ?.icon as any
                        }
                        size={12}
                        color={
                          PRIORITIES.find((p) => p.value === formData.priority)
                            ?.color
                        }
                      />
                      <RegularText size="xs" color="#374151">
                        {
                          PRIORITIES.find((p) => p.value === formData.priority)
                            ?.label
                        }
                      </RegularText>
                    </View>
                  </View>

                  <View style={styles.summaryRow}>
                    <RegularText size="xs" color="#6b7280">
                      Category:
                    </RegularText>
                    <View style={styles.summaryCategory}>
                      <Ionicons
                        name={
                          CATEGORIES.find((c) => c.value === formData.category)
                            ?.icon as any
                        }
                        size={12}
                        color={
                          CATEGORIES.find((c) => c.value === formData.category)
                            ?.color
                        }
                      />
                      <RegularText size="xs" color="#374151">
                        {formData.category}
                      </RegularText>
                    </View>
                  </View>

                  {formData.dueDate && (
                    <View style={styles.summaryRow}>
                      <RegularText size="xs" color="#6b7280">
                        Due:
                      </RegularText>
                      <RegularText size="xs" color="#374151">
                        {formatDate(formData.dueDate)}
                      </RegularText>
                    </View>
                  )}

                  {formData.title.includes("via voice input") && (
                    <View style={styles.summaryRow}>
                      <RegularText size="xs" color="#6b7280">
                        Source:
                      </RegularText>
                      <View style={styles.voiceSourceBadge}>
                        <Ionicons name="mic" size={10} color="#6366f1" />
                        <RegularText size="xs" color="#6366f1">
                          Voice Input
                        </RegularText>
                      </View>
                    </View>
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Footer */}
            <BlurView intensity={100} tint="light" style={styles.footer}>
              <View style={styles.buttonContainer}>
                <CustomButton
                  title="Cancel"
                  variant="ghost"
                  onPress={handleClose}
                  style={styles.cancelButton}
                  disabled={isSubmitting || isListening}
                />
                <CustomButton
                  title={editTask ? "Update Task" : "Create Task"}
                  onPress={handleSubmit}
                  style={styles.submitButton}
                  loading={isSubmitting}
                  icon={editTask ? "checkmark" : "add"}
                  disabled={isListening}
                />
              </View>
            </BlurView>

            {/* Date Picker */}
            {showDatePicker && (
              <DateTimePicker
                value={
                  formData.dueDate ? new Date(formData.dueDate) : new Date()
                }
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
          </KeyboardAvoidingView>
        </Animated.View>
      </LinearGradient>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "rgba(229, 231, 235, 0.5)",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: wp("5%"),
    paddingTop: hp("6%"),
    paddingBottom: hp("2%"),
  },
  closeButton: {
    width: wp("12%"),
    height: wp("12%"),
    borderRadius: wp("6%"),
    backgroundColor: "rgba(107, 114, 128, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextContainer: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    marginBottom: hp("0.5%"),
  },
  headerVoiceButton: {
    width: wp("12%"),
    height: wp("12%"),
    borderRadius: wp("6%"),
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: wp("5%"),
    paddingTop: hp("2%"),
    paddingBottom: hp("4%"),
  },
  voiceInputContainer: {
    marginBottom: hp("3%"),
  },
  voiceInputButton: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    paddingVertical: hp("2%"),
    paddingHorizontal: wp("4%"),
    marginBottom: hp("1%"),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  voiceInputButtonActive: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  voiceButtonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("3%"),
  },
  voiceButtonTextContainer: {
    flex: 1,
  },
  recordingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp("1%"),
    marginTop: hp("1%"),
  },
  recordingPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#ef4444",
  },
  voiceInputPreview: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: wp("3%"),
    marginTop: hp("1%"),
  },
  voiceInputPreviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
    marginBottom: hp("1%"),
  },
  previewLabel: {
    fontWeight: "600",
  },
  voiceInputTextContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: wp("3%"),
    marginBottom: hp("1%"),
  },
  cursor: {
    color: "#6366f1",
    opacity: 0.8,
  },
  applyVoiceButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: wp("1%"),
    paddingVertical: hp("1%"),
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#10b981",
  },
  applyVoiceText: {
    fontWeight: "600",
  },
  listeningHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
    padding: wp("3%"),
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    borderRadius: 8,
    marginTop: hp("1%"),
  },
  voiceSourceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    paddingHorizontal: wp("2%"),
    paddingVertical: hp("0.3%"),
    borderRadius: 12,
  },
  selectorContainer: {
    marginBottom: hp("3%"),
  },
  sectionLabel: {
    marginBottom: hp("1.2%"),
    fontWeight: "600",
  },
  priorityGrid: {
    flexDirection: "row",
    gap: wp("2%"),
  },
  priorityButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("3%"),
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    gap: wp("2%"),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  priorityText: {
    fontWeight: "600",
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: wp("2%"),
  },
  categoryButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: hp("1.2%"),
    paddingHorizontal: wp("3%"),
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    gap: hp("0.5%"),
    minWidth: wp("25%"),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryText: {
    fontWeight: "600",
    textAlign: "center",
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp("1.5%"),
    paddingHorizontal: wp("4%"),
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dateSelectorContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("3%"),
  },
  dateText: {
    fontWeight: "500",
  },
  clearDateButton: {
    padding: wp("1%"),
  },
  summaryContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: wp("4%"),
    marginTop: hp("2%"),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTitle: {
    marginBottom: hp("1%"),
  },
  summaryContent: {
    gap: hp("0.8%"),
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryPriority: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
  },
  summaryCategory: {
    flexDirection: "row",
    alignItems: "center",
    gap: wp("1%"),
  },
  footer: {
    paddingHorizontal: wp("5%"),
    paddingVertical: hp("2%"),
    borderTopWidth: 1,
    borderTopColor: "rgba(229, 231, 235, 0.5)",
  },
  buttonContainer: {
    flexDirection: "row",
    gap: wp("3%"),
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 2,
  },
});
