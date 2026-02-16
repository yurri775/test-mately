const Task = require('../models/Task');
const logger = require('../utils/logger');

/**
 * Controller pour gérer la logique métier des tâches
 * Séparation claire entre routes et logique
 */
class TaskController {
  /**
   * Récupère toutes les tâches ou celles après une date
   */
  async getTasks(req, res) {
    try {
      const { after, limit = 20, status, priority } = req.query;
      
      let tasks;
      
      if (after) {
        // Validation de la date
        const afterDate = new Date(after);
        if (isNaN(afterDate.getTime())) {
          return res.status(400).json({ 
            success: false,
            error: 'Format de date invalide' 
          });
        }
        
        tasks = await Task.findAfterDate(afterDate, parseInt(limit));
      } else {
        // Recherche avancée avec filtres
        const filters = {};
        if (status) filters.status = status;
        if (priority) filters.priority = priority;
        
        tasks = await Task.advancedSearch(filters).limit(parseInt(limit));
      }
      
      logger.info(`${tasks.length} tâches récupérées`);
      
      res.json({
        success: true,
        count: tasks.length,
        tasks
      });
    } catch (error) {
      logger.error('Erreur getTasks:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erreur serveur lors de la récupération des tâches' 
      });
    }
  }

  /**
   * Crée une nouvelle tâche
   */
  async createTask(req, res) {
    try {
      const taskData = req.body;
      
      const task = new Task(taskData);
      await task.save();
      
      logger.info(`Tâche créée: ${task._id}`);
      
      // Émettre via Socket.io (géré dans les routes)
      if (req.io) {
        req.io.emit('task:created', task);
      }
      
      res.status(201).json({
        success: true,
        task
      });
    } catch (error) {
      logger.error('Erreur createTask:', error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Données invalides',
          details: Object.values(error.errors).map(e => e.message)
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors de la création de la tâche'
      });
    }
  }

  /**
   * Met à jour une tâche
   */
  async updateTask(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const task = await Task.findByIdAndUpdate(
        id,
        { ...updates, updatedAt: Date.now() },
        { new: true, runValidators: true }
      );
      
      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée'
        });
      }
      
      logger.info(`Tâche mise à jour: ${id}`);
      
      if (req.io) {
        req.io.emit('task:updated', task);
      }
      
      res.json({
        success: true,
        task
      });
    } catch (error) {
      logger.error('Erreur updateTask:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors de la mise à jour'
      });
    }
  }

  /**
   * Supprime une tâche
   */
  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      
      const task = await Task.findByIdAndDelete(id);
      
      if (!task) {
        return res.status(404).json({
          success: false,
          error: 'Tâche non trouvée'
        });
      }
      
      logger.info(`Tâche supprimée: ${id}`);
      
      if (req.io) {
        req.io.emit('task:deleted', { id });
      }
      
      res.json({
        success: true,
        message: 'Tâche supprimée avec succès'
      });
    } catch (error) {
      logger.error('Erreur deleteTask:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors de la suppression'
      });
    }
  }

  /**
   * Supprime toutes les tâches (pour les tests)
   */
  async deleteAllTasks(req, res) {
    try {
      const result = await Task.deleteMany({});
      
      logger.info(`${result.deletedCount} tâches supprimées`);
      
      if (req.io) {
        req.io.emit('tasks:cleared');
      }
      
      res.json({
        success: true,
        message: 'Toutes les tâches ont été supprimées',
        deletedCount: result.deletedCount
      });
    } catch (error) {
      logger.error('Erreur deleteAllTasks:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors de la suppression'
      });
    }
  }

  /**
   * Récupère les statistiques
   */
  async getStatistics(req, res) {
    try {
      const stats = await Task.getStatistics();
      
      res.json({
        success: true,
        statistics: stats
      });
    } catch (error) {
      logger.error('Erreur getStatistics:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors de la récupération des statistiques'
      });
    }
  }

  /**
   * Démarre la simulation de création de tâches
   */
  async startSimulation(req, res, io) {
    try {
      res.json({
        success: true,
        message: 'Simulation démarrée: 10 tâches seront créées sur 50 secondes',
        tasksCount: 10,
        interval: '5 secondes'
      });
      
      // Démarrer la simulation en arrière-plan
      this.simulateTaskCreation(io);
    } catch (error) {
      logger.error('Erreur startSimulation:', error);
      res.status(500).json({
        success: false,
        error: 'Erreur serveur lors du démarrage de la simulation'
      });
    }
  }

  /**
   * Fonction de simulation qui crée des tâches et les émet via Socket.io
   */
  simulateTaskCreation(io) {
    const taskTemplates = [
      { title: 'Implémenter l\'authentification JWT', status: 'todo', priority: 'high', tags: ['backend', 'security'] },
      { title: 'Créer la page de profil utilisateur', status: 'in_progress', priority: 'medium', tags: ['frontend', 'ui'] },
      { title: 'Corriger le bug de navigation sur iOS', status: 'todo', priority: 'high', tags: ['mobile', 'bug'] },
      { title: 'Optimiser les requêtes MongoDB avec agrégation', status: 'in_progress', priority: 'medium', tags: ['backend', 'performance'] },
      { title: 'Écrire les tests unitaires pour l\'API', status: 'todo', priority: 'high', tags: ['backend', 'tests'] },
      { title: 'Mettre à jour la documentation technique', status: 'done', priority: 'low', tags: ['documentation'] },
      { title: 'Réviser le design système avec Redux', status: 'in_progress', priority: 'medium', tags: ['frontend', 'architecture'] },
      { title: 'Configurer le pipeline CI/CD avec GitHub Actions', status: 'todo', priority: 'high', tags: ['devops'] },
      { title: 'Implémenter la recherche full-text avec Elasticsearch', status: 'todo', priority: 'medium', tags: ['backend', 'search'] },
      { title: 'Préparer la démo client avec Socket.io temps réel', status: 'in_progress', priority: 'high', tags: ['demo', 'websockets'] }
    ];
    
    let index = 0;
    const interval = setInterval(async () => {
      try {
        if (index >= taskTemplates.length) {
          clearInterval(interval);
          logger.info('Simulation terminée: 10 tâches créées');
          io.emit('simulation:completed');
          return;
        }
        
        const template = taskTemplates[index];
        const task = new Task({
          title: `[${index + 1}/10] ${template.title}`,
          status: template.status,
          priority: template.priority,
          tags: template.tags,
          estimatedTime: Math.floor(Math.random() * 8) + 1
        });
        
        await task.save();
        logger.info(`Tâche ${index + 1}/10 créée: ${task.title}`);
        
        // Émettre la nouvelle tâche en temps réel via Socket.io
        io.emit('task:created', task);
        
        index++;
      } catch (error) {
        logger.error('Erreur lors de la création de tâche simulée:', error);
      }
    }, 5000);
  }
}

module.exports = new TaskController();
