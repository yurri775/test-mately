import React, { useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, SafeAreaView, StatusBar } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import TaskList from '../components/TaskList';
import {
  fetchTasks,
  startSimulation,
  initializeSocket,
  disconnectSocket,
  deleteAllTasks
} from '../redux/actions/taskActions';

/**
 * HomeScreen - Écran principal de l'application
 * 
 * Utilise Redux pour la gestion d'état
 * Socket.io pour les mises à jour temps réel
 * Axios pour les appels HTTP
 */
const HomeScreen = () => {
  const dispatch = useDispatch();
  
  // Sélecteurs Redux
  const tasks = useSelector(state => state.tasks.tasks);
  const newTaskIds = useSelector(state => state.tasks.newTaskIds);
  const loading = useSelector(state => state.tasks.loading);
  const socketConnected = useSelector(state => state.tasks.socketConnected);
  const simulationRunning = useSelector(state => state.tasks.simulationRunning);
  const error = useSelector(state => state.tasks.error);
  
  /**
   * Initialisation: charger les tâches et connecter Socket.io
   */
  useEffect(() => {
    // Charger les tâches initiales
    dispatch(fetchTasks());
    
    // Initialiser Socket.io pour les mises à jour temps réel
    dispatch(initializeSocket());
    
    // Cleanup à la destruction du composant
    return () => {
      dispatch(disconnectSocket());
    };
  }, [dispatch]);
  
  /**
   * Afficher les erreurs
   */
  useEffect(() => {
    if (error) {
      Alert.alert('Erreur', error);
    }
  }, [error]);
  
  /**
   * Rafraîchissement manuel
   */
  const handleRefresh = () => {
    dispatch(fetchTasks());
  };
  
  /**
   * Lancer la simulation
   */
  const handleSimulate = async () => {
    if (simulationRunning) {
      Alert.alert(
        'Simulation en cours',
        'Une simulation est déjà en cours. Veuillez attendre qu\'elle se termine.'
      );
      return;
    }
    
    try {
      const response = await dispatch(startSimulation());
      Alert.alert(
        'Simulation démarrée',
        response.message || '10 tâches seront créées sur 50 secondes',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert(
        'Erreur',
        'Impossible de démarrer la simulation. Vérifiez que le serveur est démarré.'
      );
    }
  };
  
  /**
   * Supprimer toutes les tâches
   */
  const handleClearAll = () => {
    Alert.alert(
      'Confirmation',
      'Êtes-vous sûr de vouloir supprimer toutes les tâches ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(deleteAllTasks());
            } catch (error) {
              Alert.alert('Erreur', 'Impossible de supprimer les tâches');
            }
          }
        }
      ]
    );
  };
  
  /**
   * Afficher les détails d'une tâche
   */
  const handleTaskPress = (task) => {
    Alert.alert(
      task.title,
      `Statut: ${task.status}\nPriorité: ${task.priority}\nTags: ${task.tags?.join(', ') || 'Aucun'}`,
      [{ text: 'OK' }]
    );
  };
  
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Test Mately</Text>
          <Text style={styles.headerSubtitle}>Gestionnaire de tâches collaboratif</Text>
        </View>
        
        {/* Indicateur Socket.io */}
        <View style={styles.connectionIndicator}>
          <View style={[
            styles.connectionDot,
            { backgroundColor: socketConnected ? '#10B981' : '#EF4444' }
          ]} />
          <Text style={styles.connectionText}>
            {socketConnected ? 'Connecté' : 'Déconnecté'}
          </Text>
        </View>
      </View>
      
      {/* Liste des tâches */}
      <View style={styles.listContainer}>
        <TaskList
          tasks={tasks}
          newTaskIds={newTaskIds}
          onRefresh={handleRefresh}
          refreshing={loading}
          loading={loading}
          onTaskPress={handleTaskPress}
        />
      </View>
      
      {/* Footer avec boutons d'action */}
      <View style={styles.footer}>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.button, styles.simulateButton]}
            onPress={handleSimulate}
            disabled={simulationRunning}
          >
            <Text style={styles.buttonText}>
              {simulationRunning ? 'Simulation en cours...' : 'Simuler des ajouts'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.button, styles.clearButton]}
            onPress={handleClearAll}
          >
            <Text style={[styles.buttonText, styles.clearButtonText]}>
              Tout supprimer
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Informations techniques */}
        <View style={styles.techInfo}>
          <Text style={styles.techInfoText}>
            Stack: React Native + Redux + Axios + Socket.io
          </Text>
          <Text style={styles.techInfoText}>
            Backend: Node.js + MongoDB + Socket.io
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  connectionIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  connectionText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  simulateButton: {
    backgroundColor: '#3B82F6',
  },
  clearButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  clearButtonText: {
    color: '#EF4444',
  },
  techInfo: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  techInfoText: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 16,
  },
});

export default HomeScreen;
