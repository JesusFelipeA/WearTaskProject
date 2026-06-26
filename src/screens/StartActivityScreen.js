// screens/StartActivityScreen.js - Función 1: Iniciar Actividad
// Permite iniciar una tarea con temporizador y seguimiento de tiempo
// Diseñada para uso rápido en dispositivos wearables

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { addTask, addRecord } from '../utils/storage';

/**
 * Componente: StartActivityScreen
 * Función principal que permite:
 * - Crear una nueva tarea seleccionando categoría
 * - Iniciar un temporizador para rastrear la duración
 * - Guardar la actividad con su duración al finalizar
 * Maneja validaciones de entrada y errores de almacenamiento.
 */
export default function StartActivityScreen() {
  const [taskName, setTaskName] = useState('');
  const [category, setCategory] = useState('General');
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentTask, setCurrentTask] = useState(null);
  const timerRef = useRef(null);

  const categories = ['General', 'Trabajo', 'Estudio', 'Ejercicio', 'Hogar', 'Personal'];

  // Efecto para limpiar el temporizador al desmontar
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  /**
   * Función: startActivity
   * Inicia una nueva actividad/tarea con el nombre y categoría dados.
   * Valida que el nombre no esté vacío antes de crear la tarea.
   * Inicia el temporizador para rastrear la duración.
   */
  const startActivity = async () => {
    // Validación de entrada
    if (!taskName.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa el nombre de la actividad.');
      return;
    }

    try {
      const task = await addTask({
        name: taskName.trim(),
        description: `Actividad iniciada en categoría: ${category}`,
        category: category,
      });

      if (task) {
        setCurrentTask(task);
        setIsRunning(true);
        setElapsedTime(0);

        // Iniciar temporizador
        timerRef.current = setInterval(() => {
          setElapsedTime((prev) => prev + 1);
        }, 1000);

        Alert.alert('Actividad iniciada', `"${taskName}" se ha iniciado correctamente.`);
      } else {
        Alert.alert('Error', 'No se pudo crear la tarea. Inténtalo de nuevo.');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error al iniciar la actividad: ' + error.message);
    }
  };

  /**
   * Función: stopActivity
   * Detiene el temporizador y guarda un registro de la actividad completada.
   * Calcula la duración total en minutos y segundos.
   * Registra la actividad en el almacenamiento local.
   */
  const stopActivity = async () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);

    try {
      // Guardar registro con la duración
      await addRecord({
        type: 'actividad',
        content: currentTask ? currentTask.name : taskName,
        category: category,
        duration: elapsedTime,
      });

      Alert.alert(
        'Actividad detenida',
        `Duración: ${formatDuration(elapsedTime)}\nRegistro guardado exitosamente.`
      );

      // Reiniciar estado
      setTaskName('');
      setElapsedTime(0);
      setCurrentTask(null);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro: ' + error.message);
    }
  };

  /**
   * Función: formatDuration
   * Convierte segundos a formato legible (HH:MM:SS).
   * @param {number} seconds - Cantidad de segundos transcurridos.
   * @returns {string} Duración en formato HH:MM:SS.
   */
  const formatDuration = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Temporizador */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatDuration(elapsedTime)}</Text>
        <Text style={styles.timerLabel}>
          {isRunning ? 'En progreso...' : 'Listo para iniciar'}
        </Text>
      </View>

      {/* Formulario de actividad */}
      {!isRunning ? (
        <View style={styles.formContainer}>
          <Text style={styles.label}>Nombre de la Actividad</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Revisar correos"
            value={taskName}
            onChangeText={setTaskName}
            maxLength={50}
          />

          <Text style={styles.label}>Categoría</Text>
          <View style={styles.categoryContainer}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryChip,
                  category === cat && styles.categoryChipSelected,
                ]}
                onPress={() => setCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === cat && styles.categoryTextSelected,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.startButton} onPress={startActivity}>
            <Text style={styles.startButtonText}>Iniciar Actividad</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.activeContainer}>
          <View style={styles.activeInfo}>
            <Text style={styles.activeTaskName}>{currentTask?.name}</Text>
            <Text style={styles.activeCategory}>Categoría: {category}</Text>
          </View>
          <TouchableOpacity style={styles.stopButton} onPress={stopActivity}>
            <Text style={styles.stopButtonText}>Detener Actividad</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECEEF5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 36,
  },

  // Timer
  timerContainer: {
    alignItems: 'center',
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 28,
    paddingBottom: 24,
    marginBottom: 18,
    overflow: 'hidden',
  },
  timerBadge: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 8,
  },
  timerText: {
    fontSize: 52,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    lineHeight: 52,
  },
  timerLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '500',
    marginTop: 8,
  },
  pulseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
  },
  pulseDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#10B981',
  },
  pulseText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },

  // Form
  formContainer: {
    gap: 14,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    paddingHorizontal: 14,
    fontSize: 13,
    color: '#1A1A2E',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  inputFocused: {
    borderColor: '#6C63FF',
  },

  // Category chips
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryChipSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6B7280',
  },
  categoryTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Start button — verde semántico de acción positiva
  startButton: {
    backgroundColor: '#10B981',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // Active state
  activeContainer: {
    gap: 12,
  },
  activeInfo: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  activeTaskName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  activeCategory: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
  },

  // Stop button — tint rojo suave, no agresivo
  stopButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FECACA',
  },
  stopButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '700',
  },
});