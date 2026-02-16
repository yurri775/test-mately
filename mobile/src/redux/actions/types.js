/**
 * Types d'actions Redux pour la gestion des tâches
 * Centralisation des constantes pour éviter les erreurs de typage
 */

// Actions de récupération
export const FETCH_TASKS_REQUEST = 'FETCH_TASKS_REQUEST';
export const FETCH_TASKS_SUCCESS = 'FETCH_TASKS_SUCCESS';
export const FETCH_TASKS_FAILURE = 'FETCH_TASKS_FAILURE';

// Actions de création
export const CREATE_TASK_REQUEST = 'CREATE_TASK_REQUEST';
export const CREATE_TASK_SUCCESS = 'CREATE_TASK_SUCCESS';
export const CREATE_TASK_FAILURE = 'CREATE_TASK_FAILURE';

// Actions de mise à jour
export const UPDATE_TASK_REQUEST = 'UPDATE_TASK_REQUEST';
export const UPDATE_TASK_SUCCESS = 'UPDATE_TASK_SUCCESS';
export const UPDATE_TASK_FAILURE = 'UPDATE_TASK_FAILURE';

// Actions de suppression
export const DELETE_TASK_REQUEST = 'DELETE_TASK_REQUEST';
export const DELETE_TASK_SUCCESS = 'DELETE_TASK_SUCCESS';
export const DELETE_TASK_FAILURE = 'DELETE_TASK_FAILURE';

// Actions temps réel via Socket.io
export const TASK_CREATED_REALTIME = 'TASK_CREATED_REALTIME';
export const TASK_UPDATED_REALTIME = 'TASK_UPDATED_REALTIME';
export const TASK_DELETED_REALTIME = 'TASK_DELETED_REALTIME';
export const TASKS_CLEARED_REALTIME = 'TASKS_CLEARED_REALTIME';

// Actions Socket.io
export const SOCKET_CONNECTED = 'SOCKET_CONNECTED';
export const SOCKET_DISCONNECTED = 'SOCKET_DISCONNECTED';
export const SOCKET_ERROR = 'SOCKET_ERROR';

// Actions de simulation
export const START_SIMULATION_REQUEST = 'START_SIMULATION_REQUEST';
export const START_SIMULATION_SUCCESS = 'START_SIMULATION_SUCCESS';
export const START_SIMULATION_FAILURE = 'START_SIMULATION_FAILURE';
export const SIMULATION_COMPLETED = 'SIMULATION_COMPLETED';

// Actions UI
export const SET_LOADING = 'SET_LOADING';
export const SET_ERROR = 'SET_ERROR';
export const CLEAR_ERROR = 'CLEAR_ERROR';
export const MARK_TASK_AS_NEW = 'MARK_TASK_AS_NEW';
export const CLEAR_NEW_TASKS = 'CLEAR_NEW_TASKS';
