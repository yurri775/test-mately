import React from 'react';
import { FlatList, View, Text, StyleSheet, RefreshControl } from 'react-native';
import TaskItem from './TaskItem';

/**
 * Composant TaskList
 * Liste optimisée avec FlatList
 */
const TaskList = ({ tasks, newTaskIds, onRefresh, refreshing, loading, onTaskPress }) => {
  const renderTask = ({ item }) => {
    const isNew = newTaskIds.includes(item._id);
    return <TaskItem task={item} isNew={isNew} onPress={() => onTaskPress?.(item)} />;
  };
  
  const keyExtractor = (item) => item._id;
  
  const renderSeparator = () => <View style={styles.separator} />;
  
  const renderEmptyList = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chargement des tâches...</Text>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>[ ]</Text>
        <Text style={styles.emptyText}>Aucune tâche pour le moment</Text>
        <Text style={styles.emptySubtext}>
          Appuyez sur "Simuler des ajouts" pour créer des tâches de test
        </Text>
      </View>
    );
  };
  
  const renderHeader = () => {
    if (tasks.length === 0) return null;
    
    return (
      <View style={styles.header}>
        <Text style={styles.headerText}>
          {tasks.length} tâche{tasks.length > 1 ? 's' : ''}
        </Text>
      </View>
    );
  };
  
  return (
    <FlatList
      data={tasks}
      renderItem={renderTask}
      keyExtractor={keyExtractor}
      ItemSeparatorComponent={renderSeparator}
      ListEmptyComponent={renderEmptyList}
      ListHeaderComponent={renderHeader}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#3B82F6"
          colors={['#3B82F6']}
        />
      }
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={true}
      updateCellsBatchingPeriod={50}
    />
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    paddingVertical: 8,
    flexGrow: 1,
  },
  separator: {
    height: 4,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
    color: '#D1D5DB',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TaskList;
