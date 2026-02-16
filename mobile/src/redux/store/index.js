import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import logger from 'redux-logger';
import rootReducer from '../reducers';

/**
 * Configuration du store Redux
 * Middleware: thunk pour les actions asynchrones, logger pour le debug
 */

const middleware = [thunk];

// Ajouter le logger seulement en développement
if (__DEV__) {
  middleware.push(logger);
}

const store = createStore(
  rootReducer,
  applyMiddleware(...middleware)
);

export default store;
