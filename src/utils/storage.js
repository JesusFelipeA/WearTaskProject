// utils/storage.js - Módulo de persistencia de datos con AsyncStorage
// Maneja el almacenamiento local de tareas, registros y configuración

import AsyncStorage from '@react-native-async-storage/async-storage';

// Claves de almacenamiento
const STORAGE_KEYS = {
  TASKS: '@weartask_tasks',
  RECORDS: '@weartask_records',
  SETTINGS: '@weartask_settings',
  HISTORY: '@weartask_history',
};

/**
 * Función: getTasks
 * Obtiene la lista de tareas almacenadas en AsyncStorage.
 * @returns {Array} Lista de tareas o array vacío si no hay datos.
 */
export async function getTasks() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.TASKS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al obtener tareas:', error);
    return [];
  }
}

/**
 * Función: saveTasks
 * Guarda la lista de tareas en AsyncStorage.
 * @param {Array} tasks - Lista de tareas a guardar.
 * @returns {boolean} True si se guardó correctamente, False si hubo error.
 */
export async function saveTasks(tasks) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error('Error al guardar tareas:', error);
    return false;
  }
}

/**
 * Función: addTask
 * Agrega una nueva tarea al almacenamiento local.
 * Genera un ID único basado en timestamp y asigna estado pendiente.
 * @param {Object} task - Objeto con nombre, descripción y categoría de la tarea.
 * @returns {Object} La tarea creada con ID y fecha, o null si falló.
 */
export async function addTask(task) {
  try {
    const tasks = await getTasks();
    const newTask = {
      id: Date.now().toString(),
      name: task.name,
      description: task.description || '',
      category: task.category || 'General',
      status: 'pendiente',
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    tasks.push(newTask);
    await saveTasks(tasks);
    // Registrar en historial
    await addToHistory('tarea_creada', newTask);
    return newTask;
  } catch (error) {
    console.error('Error al agregar tarea:', error);
    return null;
  }
}

/**
 * Función: completeTask
 * Marca una tarea como completada con la fecha actual.
 * @param {string} taskId - ID de la tarea a completar.
 * @returns {boolean} True si se completó correctamente.
 */
export async function completeTask(taskId) {
  try {
    const tasks = await getTasks();
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, status: 'completada', completedAt: new Date().toISOString() };
      }
      return task;
    });
    await saveTasks(updatedTasks);
    const completedTask = updatedTasks.find(t => t.id === taskId);
    if (completedTask) {
      await addToHistory('tarea_completada', completedTask);
    }
    return true;
  } catch (error) {
    console.error('Error al completar tarea:', error);
    return false;
  }
}

/**
 * Función: deleteTask
 * Elimina una tarea del almacenamiento local.
 * @param {string} taskId - ID de la tarea a eliminar.
 * @returns {boolean} True si se eliminó correctamente.
 */
export async function deleteTask(taskId) {
  try {
    const tasks = await getTasks();
    const filteredTasks = tasks.filter(task => task.id !== taskId);
    await saveTasks(filteredTasks);
    await addToHistory('tarea_eliminada', { id: taskId });
    return true;
  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    return false;
  }
}

/**
 * Función: getRecords
 * Obtiene los registros de actividad almacenados.
 * @returns {Array} Lista de registros o array vacío.
 */
export async function getRecords() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.RECORDS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al obtener registros:', error);
    return [];
  }
}

/**
 * Función: addRecord
 * Agrega un nuevo registro de actividad (inicio/fin de tarea, nota rápida, etc.).
 * @param {Object} record - Datos del registro.
 * @returns {Object} El registro creado o null si falló.
 */
export async function addRecord(record) {
  try {
    const records = await getRecords();
    const newRecord = {
      id: Date.now().toString(),
      type: record.type || 'nota',
      content: record.content || '',
      category: record.category || 'General',
      timestamp: new Date().toISOString(),
      duration: record.duration || 0,
    };
    records.push(newRecord);
    await AsyncStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(records));
    await addToHistory('registro_guardado', newRecord);
    return newRecord;
  } catch (error) {
    console.error('Error al agregar registro:', error);
    return null;
  }
}

/**
 * Función: getHistory
 * Obtiene el historial completo de acciones realizadas.
 * @returns {Array} Lista de acciones del historial.
 */
export async function getHistory() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error al obtener historial:', error);
    return [];
  }
}

/**
 * Función: addToHistory
 * Agrega una entrada al historial de acciones.
 * @param {string} action - Tipo de acción realizada.
 * @param {Object} data - Datos asociados a la acción.
 */
export async function addToHistory(action, data) {
  try {
    const history = await getHistory();
    history.push({
      action,
      data,
      timestamp: new Date().toISOString(),
    });
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
  } catch (error) {
    console.error('Error al agregar al historial:', error);
  }
}

/**
 * Función: getSettings
 * Obtiene la configuración de la aplicación.
 * Incluye tema, notificaciones, categorías personalizadas, etc.
 * @returns {Object} Objeto de configuración.
 */
export async function getSettings() {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : {
      theme: 'light',
      notifications: true,
      defaultCategory: 'General',
      language: 'es',
      fontSize: 'medium',
    };
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    return {
      theme: 'light',
      notifications: true,
      defaultCategory: 'General',
      language: 'es',
      fontSize: 'medium',
    };
  }
}

/**
 * Función: saveSettings
 * Guarda la configuración de la aplicación en AsyncStorage.
 * @param {Object} settings - Objeto con la configuración a guardar.
 * @returns {boolean} True si se guardó correctamente.
 */
export async function saveSettings(settings) {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    await addToHistory('configuracion_actualizada', settings);
    return true;
  } catch (error) {
    console.error('Error al guardar configuración:', error);
    return false;
  }
}

/**
 * Función: getStatsByCategory
 * Calcula estadísticas agrupadas por categoría de tarea.
 * Retorna conteo de tareas por categoría y porcentaje de completadas.
 * @returns {Object} Estadísticas por categoría.
 */
export async function getStatsByCategory() {
  try {
    const tasks = await getTasks();
    const stats = {};
    tasks.forEach(task => {
      if (!stats[task.category]) {
        stats[task.category] = { total: 0, completadas: 0, pendientes: 0 };
      }
      stats[task.category].total += 1;
      if (task.status === 'completada') {
        stats[task.category].completadas += 1;
      } else {
        stats[task.category].pendientes += 1;
      }
    });
    return stats;
  } catch (error) {
    console.error('Error al calcular estadísticas:', error);
    return {};
  }
}

/**
 * Función: clearAllData
 * Elimina todos los datos almacenados (para función de reset).
 * @returns {boolean} True si se eliminaron correctamente.
 */
export async function clearAllData() {
  try {
    await AsyncStorage.multiRemove(Object.values(STORAGE_KEYS));
    return true;
  } catch (error) {
    console.error('Error al limpiar datos:', error);
    return false;
  }
}
