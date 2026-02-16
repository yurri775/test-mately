import { io } from 'socket.io-client';

/**
 * Service Socket.io pour la communication temps réel
 * Gestion de la connexion et des événements
 */

const SOCKET_URL = 'http://localhost:3000';

class SocketService {
  constructor() {
    this.socket = null;
    this.connected = false;
    this.listeners = new Map();
  }

  /**
   * Initialise et connecte le socket
   */
  connect() {
    if (this.socket && this.connected) {
      console.log('[Socket.io] Déjà connecté');
      return this.socket;
    }

    console.log('[Socket.io] Connexion en cours...');

    this.socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
      timeout: 10000
    });

    // Événements de connexion
    this.socket.on('connect', () => {
      console.log('[Socket.io] Connecté', this.socket.id);
      this.connected = true;
      this.emit('connected');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket.io] Déconnecté', reason);
      this.connected = false;
      this.emit('disconnected', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('[Socket.io] Erreur de connexion', error);
      this.connected = false;
      this.emit('error', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('[Socket.io] Reconnecté après', attemptNumber, 'tentative(s)');
      this.connected = true;
      this.emit('reconnected', attemptNumber);
    });

    this.socket.on('reconnect_attempt', (attemptNumber) => {
      console.log('[Socket.io] Tentative de reconnexion', attemptNumber);
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('[Socket.io] Erreur de reconnexion', error);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('[Socket.io] Échec de reconnexion');
      this.emit('reconnect_failed');
    });

    return this.socket;
  }

  /**
   * Déconnecte le socket
   */
  disconnect() {
    if (this.socket) {
      console.log('[Socket.io] Déconnexion manuelle');
      this.socket.disconnect();
      this.socket = null;
      this.connected = false;
      this.listeners.clear();
    }
  }

  /**
   * Écoute un événement
   */
  on(event, callback) {
    if (!this.socket) {
      console.warn('[Socket.io] Socket non initialisé. Appelez connect() d\'abord.');
      return;
    }

    console.log(`[Socket.io] Écoute de l'événement: ${event}`);
    this.socket.on(event, callback);

    // Sauvegarder pour cleanup
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  /**
   * Arrête d'écouter un événement
   */
  off(event, callback) {
    if (!this.socket) return;

    console.log(`[Socket.io] Arrêt écoute: ${event}`);
    this.socket.off(event, callback);

    // Retirer du tracking
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  /**
   * Émet un événement vers le serveur
   */
  emit(event, data) {
    if (!this.socket || !this.connected) {
      console.warn('[Socket.io] Impossible d\'émettre, socket déconnecté');
      return;
    }

    console.log(`[Socket.io] Émission: ${event}`, data);
    this.socket.emit(event, data);
  }

  /**
   * Vérifie si le socket est connecté
   */
  isConnected() {
    return this.connected && this.socket && this.socket.connected;
  }

  /**
   * Demande une synchronisation des tâches
   */
  requestSync() {
    this.emit('sync:request');
  }

  /**
   * Nettoie tous les listeners
   */
  removeAllListeners() {
    if (!this.socket) return;

    console.log('[Socket.io] Suppression de tous les listeners');
    this.listeners.forEach((callbacks, event) => {
      callbacks.forEach(callback => {
        this.socket.off(event, callback);
      });
    });
    this.listeners.clear();
  }
}

// Instance singleton
const socketService = new SocketService();

export default socketService;
