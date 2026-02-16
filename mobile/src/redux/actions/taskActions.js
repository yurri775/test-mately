import TaskAPI from '../../services/api';
import socketService from '../../services/socket';
import * as types from './types';

/**
 * Actions Redux pour la gestion des tâches
 * Utilise Axios pour les appels HTTP et Socket.io pour le temps réel
 */

/**
 * Actions de récupération des tâches
 */
export const fetchTasks = (params = {}) => async (dispatch) => {
  dispatch({ type: types.FETCH_TASKS_REQUEST });
  
  try {
    const response = await TaskAPI.getTasks(params);
    
    dispatch({
      type: types.FETCH_TASKS_SUCCESS,
      payload: response.tasks
    });
    
    return response.tasks;
  } catch (error) {
    dispatch({
      type: types.FETCH_TASKS_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Récupère les tâches après une date
 */
export const fetchTasksAfter = (date) => async (dispatch) => {
  dispatch({ type: types.FETCH_TASKS_REQUEST });
  
  try {
    const response = await TaskAPI.getTasksAfter(date);
    
    // Marquer les nouvelles tâches
    if (response.tasks && response.tasks.length > 0) {
      response.tasks.forEach(task => {
        dispatch({
          type: types.MARK_TASK_AS_NEW,
          payload: task._id
        });
      });
      
      // Retirer le marqueur après 2 secondes
      setTimeout(() => {
        dispatch({ type: types.CLEAR_NEW_TASKS });
      }, 2000);
    }
    
    dispatch({
      type: types.FETCH_TASKS_SUCCESS,
      payload: response.tasks,
      append: true // Ajouter aux tâches existantes
    });
    
    return response.tasks;
  } catch (error) {
    dispatch({
      type: types.FETCH_TASKS_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Crée une nouvelle tâche
 */
export const createTask = (taskData) => async (dispatch) => {
  dispatch({ type: types.CREATE_TASK_REQUEST });
  
  try {
    const response = await TaskAPI.createTask(taskData);
    
    dispatch({
      type: types.CREATE_TASK_SUCCESS,
      payload: response.task
    });
    
    return response.task;
  } catch (error) {
    dispatch({
      type: types.CREATE_TASK_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Met à jour une tâche
 */
export const updateTask = (id, updates) => async (dispatch) => {
  dispatch({ type: types.UPDATE_TASK_REQUEST });
  
  try {
    const response = await TaskAPI.updateTask(id, updates);
    
    dispatch({
      type: types.UPDATE_TASK_SUCCESS,
      payload: response.task
    });
    
    return response.task;
  } catch (error) {
    dispatch({
      type: types.UPDATE_TASK_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Supprime une tâche
 */
export const deleteTask = (id) => async (dispatch) => {
  dispatch({ type: types.DELETE_TASK_REQUEST });
  
  try {
    await TaskAPI.deleteTask(id);
    
    dispatch({
      type: types.DELETE_TASK_SUCCESS,
      payload: id
    });
  } catch (error) {
    dispatch({
      type: types.DELETE_TASK_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Supprime toutes les tâches
 */
export const deleteAllTasks = () => async (dispatch) => {
  try {
    await TaskAPI.deleteAllTasks();
    
    dispatch({
      type: types.TASKS_CLEARED_REALTIME
    });
  } catch (error) {
    dispatch({
      type: types.SET_ERROR,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Démarre la simulation
 */
export const startSimulation = () => async (dispatch) => {
  dispatch({ type: types.START_SIMULATION_REQUEST });
  
  try {
    const response = await TaskAPI.startSimulation();
    
    dispatch({
      type: types.START_SIMULATION_SUCCESS,
      payload: response
    });
    
    return response;
  } catch (error) {
    dispatch({
      type: types.START_SIMULATION_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

/**
 * Actions Socket.io temps réel
 */

/**
 * Initialise la connexion Socket.io et les listeners
 */
export const initializeSocket = () => (dispatch) => {
  // Connecter le socket
  socketService.connect();
  
  // Événements de connexion
  socketService.on('connected', (data) => {
    console.log('[Redux] Socket connecté', data);
    dispatch({ type: types.SOCKET_CONNECTED, payload: data });
  });
  
  socketService.on('disconnected', (reason) => {
    console.log('[Redux] Socket déconnecté', reason);
    dispatch({ type: types.SOCKET_DISCONNECTED, payload: reason });
  });
  
  socketService.on('error', (error) => {
    console.error('[Redux] Socket erreur', error);
    dispatch({ type: types.SOCKET_ERROR, payload: error });
  });
  
  // Événements métier - Nouvelle tâche créée
  socketService.on('task:created', (task) => {
    console.log('[Redux] Nouvelle tâche reçue', task);
    
    dispatch({
      type: types.TASK_CREATED_REALTIME,
      payload: task
    });
    
    // Marquer comme nouvelle
    dispatch({
      type: types.MARK_TASK_AS_NEW,
      payload: task._id
    });
    
    // Retirer le marqueur après 2 secondes
    setTimeout(() => {
      dispatch({ type: types.CLEAR_NEW_TASKS });
    }, 2000);
  });
  
  // Tâche mise à jour
  socketService.on('task:updated', (task) => {
    console.log('[Redux] Tâche mise à jour', task);
    dispatch({
      type: types.TASK_UPDATED_REALTIME,
      payload: task
    });
  });
  
  // Tâche supprimée
  socketService.on('task:deleted', (data) => {
    console.log('[Redux] Tâche supprimée', data);
    dispatch({
      type: types.TASK_DELETED_REALTIME,
      payload: data.id
    });
  });
  
  // Toutes les tâches supprimées
  socketService.on('tasks:cleared', () => {
    console.log('[Redux] Toutes les tâches supprimées');
    dispatch({
      type: types.TASKS_CLEARED_REALTIME
    });
  });
  
  // Simulation terminée
  socketService.on('simulation:completed', () => {
    console.log('[Redux] Simulation terminée');
    dispatch({
      type: types.SIMULATION_COMPLETED
    });
  });
};

/**
 * Déconnecte Socket.io
 */
export const disconnectSocket = () => (dispatch) => {
  socketService.removeAllListeners();
  socketService.disconnect();
  dispatch({ type: types.SOCKET_DISCONNECTED });
};

/**
 * Actions UI
 */
export const setLoading = (isLoading) => ({
  type: types.SET_LOADING,
  payload: isLoading
});

export const setError = (error) => ({
  type: types.SET_ERROR,
  payload: error
});

export const clearError = () => ({
  type: types.CLEAR_ERROR
});
