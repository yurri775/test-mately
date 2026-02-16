const mongoose = require('mongoose');
const logger = require('../utils/logger');

/**
 * Configuration MongoDB avec options avancées
 * Gestion de la connexion et des événements
 */
const connectDB = async () => {
  try {
    const options = {
      // Options de connexion
      maxPoolSize: 10,
      minPoolSize: 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 5000,
      family: 4, // IPv4
      
      // Options de performance
      autoIndex: process.env.NODE_ENV !== 'production',
      
      // Options de retry
      retryWrites: true,
      retryReads: true
    };

    const conn = await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/test-mately',
      options
    );

    logger.info(`MongoDB connecté: ${conn.connection.host}`);
    logger.info(`Base de données: ${conn.connection.name}`);

    // Gestion des événements de connexion
    mongoose.connection.on('error', (err) => {
      logger.error('Erreur MongoDB:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB déconnecté');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnecté');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('MongoDB déconnecté suite à l\'arrêt de l\'application');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    logger.error('Erreur de connexion MongoDB:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
