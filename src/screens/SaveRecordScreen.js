// screens/SaveRecordScreen.js - Función 2: Guardar Registro
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { addRecord } from '../utils/storage';

export default function SaveRecordScreen() {
  const [content, setContent] = useState('');
  const [recordType, setRecordType] = useState('nota');
  const [category, setCategory] = useState('General');
  const [isSaving, setIsSaving] = useState(false);

  const recordTypes = [
    { key: 'nota',         label: 'Nota',         icon: '✎', color: '#6C63FF' },
    { key: 'recordatorio', label: 'Recordatorio',  icon: '◷', color: '#F59E0B' },
    { key: 'idea',         label: 'Idea',          icon: '◈', color: '#10B981' },
    { key: 'pendiente',    label: 'Pendiente',     icon: '◉', color: '#EF4444' },
  ];

  const categories = ['General', 'Trabajo', 'Estudio', 'Ejercicio', 'Hogar', 'Personal'];

  const saveRecord = async () => {
    if (!content.trim()) {
      Alert.alert('Campo requerido', 'Por favor ingresa el contenido del registro.');
      return;
    }
    if (content.trim().length > 500) {
      Alert.alert('Límite excedido', 'El registro no puede superar los 500 caracteres.');
      return;
    }

    setIsSaving(true);
    try {
      const record = await addRecord({
        type: recordType,
        content: content.trim(),
        category,
      });

      if (record) {
        Alert.alert(
          'Registro guardado',
          `Se guardó tu ${recordTypes.find(r => r.key === recordType).label} correctamente.`,
        );
        setContent('');
        setRecordType('nota');
        setCategory('General');
      } else {
        Alert.alert('Error', 'No se pudo guardar el registro. Inténtalo de nuevo.');
      }
    } catch (error) {
      Alert.alert('Error', 'Ocurrió un error al guardar: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const quickSave = async () => {
    if (!content.trim()) {
      Alert.alert('Campo requerido', 'Escribe algo antes de guardar.');
      return;
    }
    try {
      await addRecord({
        type: 'nota',
        content: content.trim(),
        category: 'General',
      });
      Alert.alert('Guardado rápido', 'Nota guardada correctamente.');
      setContent('');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar: ' + error.message);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {/* Tipo de registro */}
      <Text style={styles.sectionTitle}>Tipo de registro</Text>
      <View style={styles.typeContainer}>
        {recordTypes.map(type => {
          const isSelected = recordType === type.key;
          return (
            <TouchableOpacity
              key={type.key}
              style={[
                styles.typeCard,
                isSelected && { backgroundColor: type.color, borderColor: type.color },
              ]}
              onPress={() => setRecordType(type.key)}
              activeOpacity={0.75}
            >
              {/* Icono con color dinámico — blanco si seleccionado, color propio si no */}
              <Text style={[styles.typeIcon, { color: isSelected ? '#FFFFFF' : type.color }]}>
                {type.icon}
              </Text>
              <Text style={[styles.typeLabel, isSelected && styles.typeLabelSelected]}>
                {type.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Contenido */}
      <Text style={styles.sectionTitle}>Contenido</Text>
      <TextInput
        style={styles.contentInput}
        placeholder="Escribe tu nota, idea o recordatorio..."
        placeholderTextColor="#B0B7C3"
        value={content}
        onChangeText={setContent}
        multiline
        maxLength={500}
        textAlignVertical="top"
      />
      <Text style={styles.charCount}>{content.length} / 500</Text>

      {/* Categoría */}
      <Text style={styles.sectionTitle}>Categoría</Text>
      <View style={styles.categoryContainer}>
        {categories.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[
              styles.categoryChip,
              category === cat && styles.categoryChipSelected,
            ]}
            onPress={() => setCategory(cat)}
            activeOpacity={0.75}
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

      {/* Botones */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={saveRecord}
          disabled={isSaving}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Guardando...' : 'Guardar registro'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickButton}
          onPress={quickSave}
          activeOpacity={0.8}
        >
          <Text style={styles.quickButtonText}>Guardado rápido</Text>
        </TouchableOpacity>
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
    padding: 18,
    paddingBottom: 36,
  },

  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    letterSpacing: 0.7,
    textTransform: 'uppercase',
    marginBottom: 10,
  },

  // Type cards
  typeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  typeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typeLabelSelected: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  typeIcon: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 18,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4B5563',
  },

  // Textarea
  contentInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 13,
    fontSize: 13,
    color: '#1A1A2E',
    minHeight: 108,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    lineHeight: 21,
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 10,
    fontWeight: '500',
    color: '#B0B7C3',
    textAlign: 'right',
    marginTop: 5,
    marginBottom: 18,
  },

  // Category chips
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 22,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 5,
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

  // Buttons
  buttonContainer: {
    gap: 9,
  },
  saveButton: {
    backgroundColor: '#6C63FF',
    borderRadius: 14,
    padding: 15,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#C4C0F7',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  quickButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#6C63FF',
  },
  quickButtonText: {
    color: '#6C63FF',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
});