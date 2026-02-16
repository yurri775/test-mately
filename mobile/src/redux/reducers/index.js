import { combineReducers } from 'redux';
import taskReducer from './taskReducer';

/**
 * Root reducer
 * Combine tous les reducers de l'application
 */
const rootReducer = combineReducers({
  tasks: taskReducer,
  // Possibilité d'ajouter d'autres reducers ici
  // auth: authReducer,
  // ui: uiReducer,
});

export default rootReducer;
