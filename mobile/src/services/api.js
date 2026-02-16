import axios from 'axios';

/**
 * Service API avec Axios
 * Configuration centralisée des appels HTTP
 */

// Configuration de base
const API_BASE_URL = 'http://localhost:3000/api';
const TIMEOUT = 10000;

/**
 * Instance Axios configurée
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Intercepteur de requêtes
 * Permet d'ajouter des headers, tokens, logs, etc.
 */
apiClient.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Intercepteur de réponses
 * Gestion centralisée des erreurs
 */
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.url}`, response.data);
    return response;
  },
  (error) => {
    if (error.response) {
      // Erreur du serveur (4xx, 5xx)
      console.error('[API Error]', error.response.status, error.response.data);
    } else if (error.request) {
      // Pas de réponse du serveur
      console.error('[API No Response]', error.request);
    } else {
      // Erreur de configuration
      console.error('[API Config Error]', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Service API
 */
class TaskAPI {
  /**
   * Récupère toutes les tâches ou celles après une date
   */
  static async getTasks(params = {}) {
    try {
      const response = await apiClient.get('/tasks', { params });
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Récupère les tâches après une date spécifique
   */
  static async getTasksAfter(date) {
    return this.getTasks({ after: date.toISOString() });
  }

  /**
   * Crée une nouvelle tâche
   */
  static async createTask(taskData) {
    try {
      const response = await apiClient.post('/tasks', taskData);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Met à jour une tâche
   */
  static async updateTask(id, updates) {
    try {
      const response = await apiClient.put(`/tasks/${id}`, updates);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Supprime une tâche
   */
  static async deleteTask(id) {
    try {
      const response = await apiClient.delete(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Supprime toutes les tâches
   */
  static async deleteAllTasks() {
    try {
      const response = await apiClient.delete('/tasks');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Récupère les statistiques
   */
  static async getStatistics() {
    try {
      const response = await apiClient.get('/statistics');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Démarre la simulation
   */
  static async startSimulation() {
    try {
      const response = await apiClient.post('/simulate');
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Gestion centralisée des erreurs
   */
  static handleError(error) {
    if (error.response) {
      return {
        message: error.response.data.error || 'Erreur serveur',
        status: error.response.status,
        data: error.response.data
      };
    } else if (error.request) {
      return {
        message: 'Pas de réponse du serveur. Vérifiez votre connexion.',
        status: 0
      };
    } else {
      return {
        message: error.message || 'Erreur inconnue',
        status: -1
      };
    }
  }
}

export default TaskAPI;
export { API_BASE_URL };
