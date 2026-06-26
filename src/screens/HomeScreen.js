// screens/HomeScreen.js - Pantalla principal de la aplicación WearTask
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { getTasks, getRecords } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [taskCount, setTaskCount] = useState({ pendientes: 0, completadas: 0 });
  const [recordCount, setRecordCount] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    loadData();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    try {
      const tasks = await getTasks();
      const records = await getRecords();
      const pendientes = tasks.filter(t => t.status === 'pendiente').length;
      const completadas = tasks.filter(t => t.status === 'completada').length;
      setTaskCount({ pendientes, completadas });
      setRecordCount(records.length);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar los datos locales.');
    }
  };

  const menuItems = [
    {
      id: '1',
      title: 'Iniciar actividad',
      description: 'Iniciar una tarea o temporizador',
      icon: '▶',
      color: '#10B981',
      screen: 'StartActivity',
    },
    {
      id: '2',
      title: 'Guardar registro',
      description: 'Guardar nota o registro rápido',
      icon: '✎',
      color: '#6C63FF',
      screen: 'SaveRecord',
    },
    {
      id: '3',
      title: 'Resumen',
      description: 'Ver tareas y registros activos',
      icon: '≡',
      color: '#F59E0B',
      screen: 'ShowInfo',
    },
    {
      id: '4',
      title: 'Estadísticas',
      description: 'Gráficas de productividad',
      icon: '↗',
      color: '#8B5CF6',
      screen: 'ChartInfo',
    },
    {
      id: '5',
      title: 'Historial',
      description: 'Actividades completadas',
      icon: '◷',
      color: '#3B82F6',
      screen: 'History',
    },
    {
      id: '6',
      title: 'Configuración',
      description: 'Ajustes y preferencias',
      icon: '⚙',
      color: '#6B7280',
      screen: 'Settings',
    },
  ];

  const navigateToScreen = screenName => {
    try {
      navigation.navigate(screenName);
    } catch (error) {
      Alert.alert('Error de navegación', 'No se pudo abrir la pantalla solicitada.');
    }
  };

  const formatTime = () =>
    currentTime.toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
    });

  const formatDate = () =>
    currentTime.toLocaleDateString('es-MX', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    });

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Header con reloj y stats */}
      <View style={styles.header}>
        <Text style={styles.timeText}>{formatTime()}</Text>
        <Text style={styles.dateText}>{formatDate()}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{taskCount.pendientes}</Text>
            <Text style={styles.statLabel}>Pendientes</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{taskCount.completadas}</Text>
            <Text style={styles.statLabel}>Completadas</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{recordCount}</Text>
            <Text style={styles.statLabel}>Registros</Text>
          </View>
        </View>
      </View>

      {/* Menú de funciones */}
      <Text style={styles.sectionTitle}>Funciones</Text>
      <View style={styles.menuGrid}>
        {menuItems.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[styles.menuCard, { borderLeftColor: item.color }]}
            onPress={() => navigateToScreen(item.screen)}
            activeOpacity={0.75}
          >
            <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
              <Text style={[styles.iconText, { color: item.color }]}>
                {item.icon}
              </Text>
            </View>
            <View style={styles.menuTextContainer}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <Text style={styles.menuArrow}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECEEF5',
  },
  contentContainer: {
    padding: 14,
    paddingBottom: 28,
  },

  // Header
  header: {
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    padding: 18,
    paddingBottom: 16,
    marginBottom: 14,
    alignItems: 'center',
    overflow: 'hidden',
  },
  timeText: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
    lineHeight: 42,
    marginBottom: 2,
  },
  dateText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: '100%',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 1,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 20,
  },
  statLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.45)',
    fontWeight: '500',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },

  // Sección
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginLeft: 2,
  },

  // Menu
  menuGrid: {
    gap: 7,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 11,
    paddingHorizontal: 13,
    borderLeftWidth: 3.5,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 22,
    textAlign: 'center',
  },
  menuTextContainer: {
    flex: 1,
    gap: 1,
  },
  menuTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  menuDescription: {
    fontSize: 10,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  menuArrow: {
    fontSize: 20,
    color: '#D1D5DB',
    lineHeight: 22,
  },
});