// // component/specific/TaskTabView.js
// import React, { useState } from 'react';
// import { StyleSheet, View, SafeAreaView } from 'react-native';
// import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
// import { BoldText } from '../common/text';
// import { CustomButton } from '../common/btn';
// // import { EnhancedTaskList } from './taskList';
// import { TaskFormData } from '../../type';
// import { SearchBar } from 'react-native-screens';

// export const TaskTabView = ({ 
//   activeTab, 
//   tasks, 
//   filter, 
//   setFilter,
//   onStatusChange, 
//   onEdit, 
//   onDelete, 
//   onCreateTask 
// }) => {
//   const [showTaskForm, setShowTaskForm] = useState(false);
//   const [editingTask, setEditingTask] = useState(null);

//   const handleCreateTask = (taskData) => {
//     onCreateTask(taskData);
//     setShowTaskForm(false);
//   };

//   const handleEditTask = (taskData) => {
//     onEdit(editingTask.id, taskData);
//     setEditingTask(null);
//     setShowTaskForm(false);
//   };

//   const handleEditPress = (task) => {
//     setEditingTask(task);
//     setShowTaskForm(true);
//   };

//   const handleFormClose = () => {
//     setShowTaskForm(false);
//     setEditingTask(null);
//   };

//   const getEmptyMessage = () => {
//     switch (activeTab) {
//       case 'ongoing':
//         return 'No ongoing tasks. Create a new task to get started!';
//       case 'completed':
//         return 'No completed tasks yet. Complete some ongoing tasks!';
//       case 'cancelled':
//         return 'No cancelled tasks. Cancel some ongoing tasks if needed.';
//       default:
//         return 'No tasks found.';
//     }
//   };

//   const getTabTitle = () => {
//     switch (activeTab) {
//       case 'ongoing':
//         return 'Ongoing Tasks';
//       case 'completed':
//         return 'Completed Tasks';
//       case 'cancelled':
//         return 'Cancelled Tasks';
//       default:
//         return 'Tasks';
//     }
//   };

//   return (
//     <View style={styles.container}>
//       <View style={styles.contentHeader}>
//         <BoldText size="lg" color="#333">
//           {getTabTitle()}
//         </BoldText>
//         <CustomButton
//           title="+ New Task"
//           size="small"
//           onPress={() => setShowTaskForm(true)}
//         />
//       </View>

//       <SearchBar
//         value={filter}
//         onChangeText={setFilter}
//         placeholder={`Search ${activeTab} tasks...`}
//       />

//       <TaskList
//         tasks={tasks}
//         onStatusChange={onStatusChange}
//         onEdit={handleEditPress}
//         onDelete={onDelete}
//         currentStatus={activeTab}
//         emptyMessage={getEmptyMessage()}
//       />

//       <TaskForm
//         visible={showTaskForm}
//         onClose={handleFormClose}
//         onSubmit={editingTask ? handleEditTask : handleCreateTask}
//         editTask={editingTask}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   contentHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: wp('4%'),
//     marginBottom: hp('1%'),
//     marginTop: hp('2%'),
//   },
// });