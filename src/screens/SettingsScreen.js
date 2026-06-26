// screens/SettingsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
} from 'react-native';
import { getSettings, saveSettings, clearAllData } from '../utils/storage';

export default function SettingsScreen() {
  const [settings, setSettings] = useState({
    notifications: true,
    defaultCategory: 'General',
    fontSize: 'medium',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await getSettings();
      setSettings(savedSettings);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar la configuración.');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    const previous = settings;
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings); // optimistic update
    try {
      const success = await saveSettings(newSettings);
      if (!success) {
        setSettings(previous); // revertir si falla
        Alert.alert('Error', 'No se pudo guardar la configuración.');
      }
    } catch (error) {
      setSettings(previous);
      Alert.alert('Error', 'Ocurrió un error al actualizar la configuración.');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Eliminar todos los datos',
      '¿Seguro? Se borrarán tareas, registros, historial y configuración.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () =>
            Alert.alert(
              'Confirmar eliminación',
              'Esta acción es irreversible.',
              [
                { text: 'No', style: 'cancel' },
                {
                  text: 'Sí, eliminar todo',
                  style: 'destructive',
                  onPress: async () => {
                    try {
                      await clearAllData();
                      await loadSettings();
                      Alert.alert('Listo', 'Todos los datos han sido borrados.');
                    } catch (error) {
                      Alert.alert('Error', 'No se pudieron eliminar los datos.');
                    }
                  },
                },
              ],
            ),
        },
      ],
    );
  };

  const categories = ['General', 'Trabajo', 'Estudio', 'Ejercicio', 'Hogar', 'Personal'];
  const fontSizes = [
    { key: 'small',  label: 'Pequeño' },
    { key: 'medium', label: 'Mediano' },
    { key: 'large',  label: 'Grande'  },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Notificaciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notificaciones</Text>
        <Text style={styles.sectionDescription}>
          Controla qué alertas quieres recibir
        </Text>
        <View style={[styles.settingRow, styles.settingRowLast]}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Alertas de tareas</Text>
            <Text style={styles.settingDescription}>
              Recibe avisos de tareas pendientes
            </Text>
          </View>
          <Switch
            value={settings.notifications}
            onValueChange={value => updateSetting('notifications', value)}
            trackColor={{ false: '#E5E7EB', true: '#6C63FF' }}
            thumbColor="#FFFFFF"
            ios_backgroundColor="#E5E7EB"
          />
        </View>
      </View>

      {/* Categoría por defecto */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categoría por defecto</Text>
        <Text style={styles.sectionDescription}>
          Asignada automáticamente a nuevas tareas
        </Text>
        <View style={styles.categoryContainer}>
          {categories.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryOption,
                settings.defaultCategory === cat && styles.categoryOptionSelected,
              ]}
              onPress={() => updateSetting('defaultCategory', cat)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.categoryOptionText,
                  settings.defaultCategory === cat && styles.categoryOptionTextSelected,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Tamaño de fuente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tamaño de texto</Text>
        <Text style={styles.sectionDescription}>
          Ajusta la legibilidad del contenido
        </Text>
        <View style={styles.fontSizeContainer}>
          {fontSizes.map(size => (
            <TouchableOpacity
              key={size.key}
              style={[
                styles.fontSizeOption,
                settings.fontSize === size.key && styles.fontSizeOptionSelected,
              ]}
              onPress={() => updateSetting('fontSize', size.key)}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.fontSizeText,
                  settings.fontSize === size.key && styles.fontSizeTextSelected,
                ]}
              >
                {size.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Información */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acerca de la app</Text>
        <Text style={styles.sectionDescription}>
          Detalles técnicos y versión instalada
        </Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Versión</Text>
          {/* infoBadge aplicado correctamente aquí */}
          <Text style={styles.infoBadge}>1.0.0 · Actual</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Framework</Text>
          <Text style={styles.infoValue}>React Native CLI</Text>
        </View>
        <View style={[styles.infoRow, styles.infoRowLast]}>
          <Text style={styles.infoLabel}>Plataforma</Text>
          <Text style={styles.infoValue}>Wearable</Text>
        </View>
      </View>

      {/* Zona de riesgo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Zona de riesgo</Text>
        <Text style={styles.sectionDescription}>
          Esta acción no se puede deshacer
        </Text>
        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleClearData}
          activeOpacity={0.8}
        >
          <Text style={styles.dangerButtonText}>Eliminar todos los datos</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ECEEF5',
  },
  loadingText: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  container: {
    flex: 1,
    backgroundColor: '#ECEEF5',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 36,
    gap: 10,
  },

  // Secciones
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  sectionDescription: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: '500',
    marginBottom: 14,
  },

  // Setting rows
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  settingRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A2E',
  },

  // Category chips
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryOption: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  categoryOptionSelected: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  categoryOptionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7280',
  },
  categoryOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Font size
  fontSizeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  fontSizeOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  fontSizeOptionSelected: {
    backgroundColor: '#1A1A2E',
    borderColor: '#1A1A2E',
  },
  fontSizeText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  fontSizeTextSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },

  // Info rows
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 12,
    color: '#1A1A2E',
    fontWeight: '600',
  },
  infoBadge: {
    fontSize: 10,
    fontWeight: '700',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 20,
    backgroundColor: '#D1FAE5',
    color: '#059669',
    overflow: 'hidden',
  },

  // Danger
  dangerButton: {
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FECACA',
  },
  dangerButtonText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.1,
  },
});