import * as types from '../actions/types';

/**
 * État initial du reducer
 */
const initialState = {
  tasks: [],
  newTaskIds: [],
  loading: false,
  error: null,
  socketConnected: false,
  simulationRunning: false,
  lastFetchDate: null,
  statistics: null
};

/**
 * Reducer Redux pour la gestion des tâches
 * Gestion immutable de l'état
 */
const taskReducer = (state = initialState, action) => {
  switch (action.type) {
    // Fetch tasks
    case types.FETCH_TASKS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };

    case types.FETCH_TASKS_SUCCESS: {
      let tasks;
      
      if (action.append) {
        // Ajouter les nouvelles tâches sans doublons
        const existingIds = new Set(state.tasks.map(t => t._id));
        const newTasks = action.payload.filter(t => !existingIds.has(t._id));
        tasks = [...newTasks, ...state.tasks];
      } else {
        // Remplacer toutes les tâches
        tasks = action.payload;
      }
      
      // Trier par date décroissante
      tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      // Mettre à jour lastFetchDate
      const lastFetchDate = tasks.length > 0 
        ? new Date(tasks[0].createdAt)
        : state.lastFetchDate;
      
      return {
        ...state,
        tasks,
        lastFetchDate,
        loading: false,
        error: null
      };
    }

    case types.FETCH_TASKS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };

    // Create task
    case types.CREATE_TASK_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };

    case types.CREATE_TASK_SUCCESS: {
      const tasks = [action.payload, ...state.tasks];
      tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      return {
        ...state,
        tasks,
        loading: false,
        error: null,
        lastFetchDate: new Date(action.payload.createdAt)
      };
    }

    case types.CREATE_TASK_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };

    // Update task
    case types.UPDATE_TASK_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };

    case types.UPDATE_TASK_SUCCESS: {
      const tasks = state.tasks.map(task =>
        task._id === action.payload._id ? action.payload : task
      );
      
      return {
        ...state,
        tasks,
        loading: false,
        error: null
      };
    }

    case types.UPDATE_TASK_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };

    // Delete task
    case types.DELETE_TASK_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };

    case types.DELETE_TASK_SUCCESS: {
      const tasks = state.tasks.filter(task => task._id !== action.payload);
      
      return {
        ...state,
        tasks,
        loading: false,
        error: null
      };
    }

    case types.DELETE_TASK_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };

    // Real-time events
    case types.TASK_CREATED_REALTIME: {
      // Éviter les doublons
      const exists = state.tasks.some(t => t._id === action.payload._id);
      if (exists) return state;
      
      const tasks = [action.payload, ...state.tasks];
      tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      return {
        ...state,
        tasks,
        lastFetchDate: new Date(action.payload.createdAt)
      };
    }

    case types.TASK_UPDATED_REALTIME: {
      const tasks = state.tasks.map(task =>
        task._id === action.payload._id ? action.payload : task
      );
      
      return {
        ...state,
        tasks
      };
    }

    case types.TASK_DELETED_REALTIME: {
      const tasks = state.tasks.filter(task => task._id !== action.payload);
      
      return {
        ...state,
        tasks
      };
    }

    case types.TASKS_CLEARED_REALTIME:
      return {
        ...state,
        tasks: [],
        lastFetchDate: null
      };

    // Socket events
    case types.SOCKET_CONNECTED:
      return {
        ...state,
        socketConnected: true
      };

    case types.SOCKET_DISCONNECTED:
      return {
        ...state,
        socketConnected: false
      };

    case types.SOCKET_ERROR:
      return {
        ...state,
        socketConnected: false,
        error: action.payload
      };

    // Simulation
    case types.START_SIMULATION_REQUEST:
      return {
        ...state,
        simulationRunning: true,
        error: null
      };

    case types.START_SIMULATION_SUCCESS:
      return {
        ...state,
        simulationRunning: true
      };

    case types.START_SIMULATION_FAILURE:
      return {
        ...state,
        simulationRunning: false,
        error: action.payload
      };

    case types.SIMULATION_COMPLETED:
      return {
        ...state,
        simulationRunning: false
      };

    // UI
    case types.SET_LOADING:
      return {
        ...state,
        loading: action.payload
      };

    case types.SET_ERROR:
      return {
        ...state,
        error: action.payload
      };

    case types.CLEAR_ERROR:
      return {
        ...state,
        error: null
      };

    case types.MARK_TASK_AS_NEW: {
      if (!state.newTaskIds.includes(action.payload)) {
        return {
          ...state,
          newTaskIds: [...state.newTaskIds, action.payload]
        };
      }
      return state;
    }

    case types.CLEAR_NEW_TASKS:
      return {
        ...state,
        newTaskIds: []
      };

    default:
      return state;
  }
};

export default taskReducer;
