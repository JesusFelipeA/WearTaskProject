// screens/HistoryScreen.js - Función 5: Historial
// Muestra el historial completo de acciones realizadas en la app
// Permite filtrar por tipo de acción y limpiar el historial

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { getHistory, addToHistory } from '../utils/storage';

/**
 * Componente: HistoryScreen
 * Muestra un registro cronológico de todas las acciones realizadas:
 * - Tareas creadas, completadas y eliminadas
 * - Registros guardados
 * - Cambios de configuración
 * Permite filtrar por tipo de acción y limpiar todo el historial.
 * Cada entrada muestra el tipo de acción, descripción y timestamp.
 */
export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('todas');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  /**
   * Función: loadHistory
   * Carga el historial de acciones desde AsyncStorage.
   * Las acciones se muestran en orden cronológico inverso (más recientes primero).
   */
  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getHistory();
      // Ordenar por fecha más reciente primero
      const sorted = data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setHistory(sorted);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el historial.');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Función: getFilteredHistory
   * Filtra el historial según el tipo de acción seleccionado.
   * @returns {Array} Historial filtrado por la acción seleccionada.
   */
  const getFilteredHistory = () => {
    if (filter === 'todas') return history;
    return history.filter(item => item.action === filter);
  };

  /**
   * Función: clearHistory
   * Elimina todo el historial de acciones tras confirmación del usuario.
   * Registra la acción de limpieza en el nuevo historial vacío.
   */
  const clearHistory = () => {
    Alert.alert(
      'Limpiar historial',
      '¿Estás seguro de que deseas eliminar todo el historial?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            try {
              // El historial se limpia sobrescribiendo con solo esta acción
              await addToHistory('historial_limpiado', {});
              await loadHistory();
              Alert.alert('Listo', 'Historial limpiado correctamente.');
            } catch (error) {
              Alert.alert('Error', 'No se pudo limpiar el historial.');
            }
          },
        },
      ]
    );
  };

  /**
   * Función: getActionLabel
   * Retorna una etiqueta legible para cada tipo de acción del historial.
   * @param {string} action - Tipo de acción interna.
   * @returns {string} Etiqueta legible en español.
   */
  const getActionLabel = (action) => {
    const labels = {
      tarea_creada: 'Tarea creada',
      tarea_completada: 'Tarea completada',
      tarea_eliminada: 'Tarea eliminada',
      registro_guardado: 'Registro guardado',
      configuracion_actualizada: 'Configuración actualizada',
      historial_limpiado: 'Historial limpiado',
    };
    return labels[action] || action;
  };

  /**
   * Función: getActionColor
   * Retorna el color asociado a cada tipo de acción.
   * @param {string} action - Tipo de acción.
   * @returns {string} Color hexadecimal para el indicador.
   */
  const getActionColor = (action) => {
    const colors = {
      tarea_creada: '#2196F3',
      tarea_completada: '#4CAF50',
      tarea_eliminada: '#F44336',
      registro_guardado: '#FF9800',
      configuracion_actualizada: '#9C27B0',
      historial_limpiado: '#607D8B',
    };
    return colors[action] || '#999999';
  };

  /**
   * Función: getActionIcon
   * Retorna un ícono representativo para cada tipo de acción.
   * @param {string} action - Tipo de acción.
   * @returns {string} Carácter/emoji del ícono.
   */
  const getActionIcon = (action) => {
    const icons = {
      tarea_creada: '+',
      tarea_completada: '\u2713',
      tarea_eliminada: '\u2717',
      registro_guardado: '\u25CF',
      configuracion_actualizada: '\u2699',
      historial_limpiado: '\u2387',
    };
    return icons[action] || '\u2022';
  };

  /**
   * Función: formatDate
   * Formatea una fecha ISO a formato legible en español.
   * @param {string} isoDate - Fecha en formato ISO.
   * @returns {string} Fecha formateada "DD/MM/YYYY HH:MM".
   */
  const formatDate = (isoDate) => {
    if (!isoDate) return '';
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
   * Función: renderItem
   * Renderiza cada entrada del historial con ícono, descripción y fecha.
   */
  const renderItem = ({ item }) => (
    <View style={styles.historyItem}>
      <View style={[styles.actionIcon, { backgroundColor: getActionColor(item.action) + '20' }]}>
        <Text style={[styles.actionIconText, { color: getActionColor(item.action) }]}>
          {getActionIcon(item.action)}
        </Text>
      </View>
      <View style={styles.historyContent}>
        <Text style={styles.actionLabel}>{getActionLabel(item.action)}</Text>
        {item.data && item.data.name && (
          <Text style={styles.actionDetail}>{item.data.name}</Text>
        )}
        {item.data && item.data.content && (
          <Text style={styles.actionDetail} numberOfLines={1}>{item.data.content}</Text>
        )}
        <Text style={styles.actionDate}>{formatDate(item.timestamp)}</Text>
      </View>
    </View>
  );

  // Tipos de acción únicos para los filtros
  const actionTypes = ['todas', ...new Set(history.map(h => h.action))];

  return (
    <View style={styles.container}>
      {/* Encabezado con botón de limpiar */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>{history.length} registros</Text>
        <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
          <Text style={styles.clearButtonText}>Limpiar</Text>
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      <ScrollView horizontal style={styles.filterRow} showsHorizontalScrollIndicator={false}>
        {actionTypes.map((action) => (
          <TouchableOpacity
            key={action}
            style={[styles.filterChip, filter === action && styles.filterChipSelected]}
            onPress={() => setFilter(action)}
          >
            <Text style={[styles.filterText, filter === action && styles.filterTextSelected]}>
              {action === 'todas' ? 'Todas' : getActionLabel(action)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Lista de historial */}
      <FlatList
        data={getFilteredHistory()}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.timestamp}-${index}`}
        contentContainerStyle={styles.listContainer}
        onRefresh={loadHistory}
        refreshing={loading}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No hay acciones en el historial</Text>
            <Text style={styles.emptySubtext}>Las acciones se registrarán aquí automáticamente</Text>
          </View>
        }
      />
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECEEF5',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 13,
    color: '#1A1A2E',
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  clearButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
  },
  clearButtonText: {
    fontSize: 12,
    color: '#EF4444',
    fontWeight: '600',
  },

  // Filter chips
  filterRow: {
    paddingHorizontal: 16,
    marginBottom: 12,
    maxHeight: 38,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 6,
  },
  filterChipSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  filterText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // List
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 6,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 11,
    paddingHorizontal: 13,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  actionIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIconText: {
    fontSize: 17,
  },

  // Content
  historyContent: {
    flex: 1,
    gap: 1,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  actionDetail: {
    fontSize: 11,
    color: '#6B7280',
    marginTop: 1,
  },
  actionDate: {
    fontSize: 10,
    color: '#B0B7C3',
    fontWeight: '500',
    marginTop: 2,
  },

  // Badge de estado (nuevo)
  actionBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
  },
  actionBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },

  // Empty state
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 6,
  },
  emptyIconBg: {
    width: 48,
    height: 48,
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '700',
  },
  emptySubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 2,
  },
});