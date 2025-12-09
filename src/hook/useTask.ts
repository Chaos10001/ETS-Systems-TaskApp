// import { useState, useEffect } from 'react';

// export const useTasks = () => {
//   const [tasks, setTasks] = useState([
//     {
//       id: 1,
//       title: "Throw out trash",
//       description: "Take out the garbage from kitchen and living room",
//       status: "ongoing", // ongoing, completed, cancelled
//       createdAt: new Date().toISOString(),
//     },
//     {
//       id: 2,
//       title: "Buy groceries",
//       description: "Get milk, bread, eggs, and vegetables from the store",
//       status: "ongoing",
//       createdAt: new Date().toISOString(),
//     },
//     {
//       id: 3,
//       title: "Finish project report",
//       description: "Complete the quarterly project report for client review",
//       status: "completed",
//       createdAt: new Date().toISOString(),
//     },
//   ]);

//   const [filter, setFilter] = useState('');

//   const addTask = (taskData) => {
//     const newTask = {
//       id: Date.now(),
//       ...taskData,
//       status: "ongoing",
//       createdAt: new Date().toISOString(),
//     };
//     setTasks(prev => [newTask, ...prev]);
//   };

//   const updateTaskStatus = (taskId, newStatus) => {
//     setTasks(prev =>
//       prev.map(task =>
//         task.id === taskId ? { ...task, status: newStatus } : task
//       )
//     );
//   };

//   const deleteTask = (taskId) => {
//     setTasks(prev => prev.filter(task => task.id !== taskId));
//   };

//   const editTask = (taskId, updatedData) => {
//     setTasks(prev =>
//       prev.map(task =>
//         task.id === taskId ? { ...task, ...updatedData } : task
//       )
//     );
//   };

//   const getFilteredTasks = (status) => {
//     let filteredTasks = tasks.filter(task => task.status === status);
    
//     if (filter) {
//       filteredTasks = filteredTasks.filter(task =>
//         task.title.toLowerCase().includes(filter.toLowerCase()) ||
//         task.description.toLowerCase().includes(filter.toLowerCase())
//       );
//     }
    
//     return filteredTasks;
//   };

//   const getTaskCounts = () => ({
//     ongoing: tasks.filter(task => task.status === 'ongoing').length,
//     completed: tasks.filter(task => task.status === 'completed').length,
//     cancelled: tasks.filter(task => task.status === 'cancelled').length,
//   });

//   return {
//     tasks,
//     filter,
//     setFilter,
//     addTask,
//     updateTaskStatus,
//     deleteTask,
//     editTask,
//     getFilteredTasks,
//     getTaskCounts,
//   };
// };