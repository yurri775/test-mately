const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

/**
 * Middleware pour injecter Socket.io dans req
 */
const attachSocketIO = (io) => {
  return (req, res, next) => {
    req.io = io;
    next();
  };
};

/**
 * Configuration des routes avec Socket.io
 */
const configureRoutes = (io) => {
  // Attacher Socket.io à toutes les routes
  router.use(attachSocketIO(io));

  /**
   * GET /tasks
   * Query params: after, limit, status, priority
   */
  router.get('/tasks', taskController.getTasks);

  /**
   * POST /tasks
   * Body: { title, status, priority, tags, estimatedTime }
   */
  router.post('/tasks', taskController.createTask);

  /**
   * PUT /tasks/:id
   * Body: { title?, status?, priority?, tags?, estimatedTime? }
   */
  router.put('/tasks/:id', taskController.updateTask);

  /**
   * DELETE /tasks/:id
   */
  router.delete('/tasks/:id', taskController.deleteTask);

  /**
   * DELETE /tasks
   * Supprime toutes les tâches
   */
  router.delete('/tasks', taskController.deleteAllTasks);

  /**
   * GET /statistics
   * Retourne les statistiques des tâches
   */
  router.get('/statistics', taskController.getStatistics);

  /**
   * POST /simulate
   * Démarre la simulation de création de tâches
   */
  router.post('/simulate', (req, res) => {
    taskController.startSimulation(req, res, io);
  });

  return router;
};

module.exports = configureRoutes;
