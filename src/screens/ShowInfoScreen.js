// screens/ShowInfoScreen.js - Función 3: Mostrar Información
// Muestra las tareas y registros activos con opciones de filtrado
// Permite completar y eliminar tareas

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  FlatList,
} from 'react-native';
import { getTasks, completeTask, deleteTask, getRecords } from '../utils/storage';

/**
 * Componente: ShowInfoScreen
 * Muestra la información de tareas y registros con:
 * - Tabs para alternar entre Tareas y Registros
 * - Filtrado por estado (pendiente/completada) en tareas
 * - Acciones rápidas: completar y eliminar tareas
 * - Detalle expandible de cada elemento
 */
export default function ShowInfoScreen() {
  const [activeTab, setActiveTab] = useState('tareas');
  const [tasks, setTasks] = useState([]);
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('todas');
  const [loading, setLoading] = useState(true);

  // Cargar datos al montar el componente
  useEffect(() => {
    loadData();
  }, []);

  /**
   * Función: loadData
   * Carga tareas y registros desde AsyncStorage.
   * Actualiza el estado del componente con los datos obtenidos.
   * Maneja errores de lectura del almacenamiento.
   */
  const loadData = async () => {
    setLoading(true);
    try {
      const loadedTasks = await getTasks();
      const loadedRecords = await getRecords();
      setTasks(loadedTasks);
      setRecords(loadedRecords);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los datos.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función: handleCompleteTask
   * Marca una tarea como completada y actualiza la lista.
   * @param {string} taskId - ID de la tarea a completar.
   */
  const handleCompleteTask = async (taskId) => {
    try {
      const success = await completeTask(taskId);
      if (success) {
        Alert.alert('Completada', 'Tarea marcada como completada.');
        await loadData();
      } else {
        Alert.alert('Error', 'No se pudo completar la tarea.');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error al completar la tarea.');
    }
  };

  /**
   * Función: handleDeleteTask
   * Elimina una tarea tras confirmación del usuario.
   * @param {string} taskId - ID de la tarea a eliminar.
   */
  const handleDeleteTask = (taskId) => {
    Alert.alert(
      'Eliminar tarea',
      '¿Estás seguro de que deseas eliminar esta tarea?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask(taskId);
              Alert.alert('Eliminada', 'Tarea eliminada correctamente.');
              await loadData();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la tarea.');
            }
          },
        },
      ]
    );
  };

  /**
   * Función: getFilteredTasks
   * Filtra las tareas según el filtro seleccionado.
   * @returns {Array} Tareas filtradas por estado.
   */
  const getFilteredTasks = () => {
    if (filter === 'pendientes') {
      return tasks.filter(t => t.status === 'pendiente');
    }
    if (filter === 'completadas') {
      return tasks.filter(t => t.status === 'completada');
    }
    return tasks;
  };

  /**
   * Función: formatDate
   * Formatea una fecha ISO a formato legible.
   * @param {string} isoDate - Fecha en formato ISO.
   * @returns {string} Fecha formateada "DD/MM/YYYY HH:MM"
   */
  const formatDate = (isoDate) => {
    if (!isoDate) return 'N/A';
    const date = new Date(isoDate);
    return date.toLocaleDateString('es-MX', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /**
   * Función: renderTaskItem
   * Renderiza un elemento individual de la lista de tareas.
   * Muestra nombre, categoría, estado y botones de acción.
   */
  const renderTaskItem = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <View style={[styles.statusDot, { backgroundColor: item.status === 'completada' ? '#4CAF50' : '#FF9800' }]} />
        <Text style={styles.itemTitle}>{item.name}</Text>
      </View>
      <Text style={styles.itemCategory}>{item.category}</Text>
      <Text style={styles.itemDate}>Creada: {formatDate(item.createdAt)}</Text>
      {item.status === 'completada' && (
        <Text style={styles.itemDate}>Completada: {formatDate(item.completedAt)}</Text>
      )}
      {item.status === 'pendiente' && (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.completeButton}
            onPress={() => handleCompleteTask(item.id)}
          >
            <Text style={styles.completeButtonText}>Completar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteTask(item.id)}
          >
            <Text style={styles.deleteButtonText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  /**
   * Función: renderRecordItem
   * Renderiza un elemento individual de la lista de registros.
   */
  const renderRecordItem = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemHeader}>
        <Text style={styles.recordType}>
          {item.type === 'nota' ? '📝' : item.type === 'actividad' ? '▶' : item.type === 'recordatorio' ? '🔔' : '📌'}
        </Text>
        <Text style={styles.itemTitle}>{item.content}</Text>
      </View>
      <Text style={styles.itemCategory}>{item.category} - {item.type}</Text>
      <Text style={styles.itemDate}>{formatDate(item.timestamp)}</Text>
      {item.duration > 0 && (
        <Text style={styles.itemDate}>
          Duración: {Math.floor(item.duration / 60)}m {item.duration % 60}s
        </Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Tabs de navegación */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'tareas' && styles.tabActive]}
          onPress={() => setActiveTab('tareas')}
        >
          <Text style={[styles.tabText, activeTab === 'tareas' && styles.tabTextActive]}>
            Tareas ({tasks.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'registros' && styles.tabActive]}
          onPress={() => setActiveTab('registros')}
        >
          <Text style={[styles.tabText, activeTab === 'registros' && styles.tabTextActive]}>
            Registros ({records.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Filtros (solo para tareas) */}
      {activeTab === 'tareas' && (
        <View style={styles.filterContainer}>
          {['todas', 'pendientes', 'completadas'].map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, filter === f && styles.filterChipSelected]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextSelected]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Lista de elementos */}
      <FlatList
        data={activeTab === 'tareas' ? getFilteredTasks() : records}
        renderItem={activeTab === 'tareas' ? renderTaskItem : renderRecordItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {activeTab === 'tareas' ? 'No hay tareas registradas' : 'No hay registros guardados'}
            </Text>
            <Text style={styles.emptySubtext}>
              Crea una desde Iniciar Actividad o Guardar Registro
            </Text>
          </View>
        }
        onRefresh={loadData}
        refreshing={loading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECEEF5',
  },

  // Tabs
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 14,
    borderRadius: 14,
    padding: 4,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: '#1A1A2E',
  },
  tabText: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },

  // Filters
  filterContainer: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipSelected: {
    backgroundColor: '#F59E0B',
    borderColor: '#F59E0B',
  },
  filterText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // List
  listContainer: {
    paddingHorizontal: 14,
    paddingBottom: 24,
    gap: 8,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 13,
    borderLeftWidth: 3.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 5,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A2E',
    flex: 1,
  },
  recordType: {
    fontSize: 16,
  },

  // Badge de estado (reemplaza el texto plano)
  statusBadge: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 20,
    overflow: 'hidden',
  },

  itemCategory: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 1,
  },
  itemDate: {
    fontSize: 10,
    color: '#B0B7C3',
    fontWeight: '500',
  },

  // Action buttons — tint en lugar de sólido
  actionRow: {
    flexDirection: 'row',
    gap: 7,
    marginTop: 10,
  },
  completeButton: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#D1FAE5',
  },
  completeButtonText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '700',
  },
  deleteButton: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: '700',
  },

  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 36,
    gap: 5,
  },
  emptyIconBg: {
    width: 48,
    height: 48,
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '700',
  },
  emptySubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});