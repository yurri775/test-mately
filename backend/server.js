require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/database');
const configureRoutes = require('./routes/tasks');
const logger = require('./utils/logger');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

/**
 * Configuration CORS pour Express et Socket.io
 */
const corsOptions = {
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * Configuration Socket.io pour temps réel
 */
const io = new Server(server, {
  cors: corsOptions,
  pingTimeout: 60000,
  pingInterval: 25000,
  transports: ['websocket', 'polling']
});

/**
 * Middleware de logging
 */
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

/**
 * Routes API avec Socket.io injecté
 */
app.use('/api', configureRoutes(io));

/**
 * Route de santé
 */
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    connections: {
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      socketio: io.engine.clientsCount
    }
  });
});

/**
 * Gestion 404
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route non trouvée'
  });
});

/**
 * Gestion globale des erreurs
 */
app.use((err, req, res, next) => {
  logger.error('Erreur non gérée:', err);
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Erreur serveur interne'
  });
});

/**
 * Gestion des événements Socket.io
 */
io.on('connection', (socket) => {
  logger.info(`Client Socket.io connecté: ${socket.id}`);
  
  // Informer le client de sa connexion
  socket.emit('connected', {
    socketId: socket.id,
    timestamp: new Date().toISOString()
  });
  
  // Gestion de la déconnexion
  socket.on('disconnect', (reason) => {
    logger.info(`Client déconnecté: ${socket.id}, raison: ${reason}`);
  });
  
  // Gestion des erreurs Socket.io
  socket.on('error', (error) => {
    logger.error(`Erreur Socket.io ${socket.id}:`, error);
  });
  
  // Événement custom: demande de synchronisation
  socket.on('sync:request', async () => {
    try {
      const Task = require('./models/Task');
      const tasks = await Task.find().sort({ createdAt: -1 }).limit(50);
      socket.emit('sync:response', { tasks });
    } catch (error) {
      logger.error('Erreur sync:request:', error);
      socket.emit('sync:error', { error: error.message });
    }
  });
});

/**
 * Démarrage du serveur
 */
const startServer = async () => {
  try {
    // Connexion à MongoDB
    await connectDB();
    
    // Créer le dossier logs s'il n'existe pas
    const fs = require('fs');
    if (!fs.existsSync('./logs')) {
      fs.mkdirSync('./logs');
    }
    
    // Démarrer le serveur HTTP
    server.listen(PORT, () => {
      logger.info(`Serveur démarré sur le port ${PORT}`);
      logger.info(`API REST: http://localhost:${PORT}/api`);
      logger.info(`Socket.io: ws://localhost:${PORT}`);
      logger.info('');
      logger.info('Endpoints disponibles:');
      logger.info('  GET    /api/tasks?after=<date>  - Récupérer les tâches');
      logger.info('  POST   /api/tasks               - Créer une tâche');
      logger.info('  PUT    /api/tasks/:id           - Modifier une tâche');
      logger.info('  DELETE /api/tasks/:id           - Supprimer une tâche');
      logger.info('  DELETE /api/tasks               - Supprimer toutes les tâches');
      logger.info('  GET    /api/statistics          - Statistiques');
      logger.info('  POST   /api/simulate            - Lancer la simulation');
      logger.info('  GET    /health                  - Health check');
      logger.info('');
      logger.info('Socket.io événements:');
      logger.info('  task:created    - Nouvelle tâche créée');
      logger.info('  task:updated    - Tâche mise à jour');
      logger.info('  task:deleted    - Tâche supprimée');
      logger.info('  tasks:cleared   - Toutes les tâches supprimées');
      logger.info('  sync:request    - Demander synchronisation');
    });
  } catch (error) {
    logger.error('Erreur au démarrage:', error);
    process.exit(1);
  }
};

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  logger.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception:', err);
  process.exit(1);
});

startServer();

module.exports = { app, server, io };
