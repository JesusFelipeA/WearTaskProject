// screens/ChartInfoScreen.js - Función 4: Graficar Información
// Muestra gráficas y estadísticas de productividad usando SVG
// Genera gráficas de barras y circulares con datos reales del almacenamiento

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import Svg, { Rect, Circle, Text as SvgText, Line, G, Path } from 'react-native-svg';
import { getTasks, getRecords, getStatsByCategory } from '../utils/storage';

const screenWidth = Dimensions.get('window').width;

/**
 * Componente: ChartInfoScreen
 * Genera gráficas visuales de la productividad del usuario:
 * - Gráfica de barras: Tareas por categoría (pendientes vs completadas)
 * - Gráfica circular: Proporción de tareas completadas vs pendientes
 * - Resumen numérico de estadísticas generales
 * Los datos se obtienen del almacenamiento local en tiempo real.
 */
export default function ChartInfoScreen() {
  const [stats, setStats] = useState({});
  const [totalTasks, setTotalTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [pendingTasks, setPendingTasks] = useState(0);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    loadStats();
  }, []);

  /**
   * Función: loadStats
   * Carga estadísticas desde AsyncStorage y actualiza el estado.
   * Calcula totales y porcentajes para las gráficas.
   */
  const loadStats = async () => {
    try {
      const categoryStats = await getStatsByCategory();
      const tasks = await getTasks();
      const records = await getRecords();
      setStats(categoryStats);
      setTotalTasks(tasks.length);
      setCompletedTasks(tasks.filter(t => t.status === 'completada').length);
      setPendingTasks(tasks.filter(t => t.status === 'pendiente').length);
      setTotalRecords(records.length);
    } catch (error) {
      Alert.alert('Error', 'No se pudieron cargar las estadísticas.');
    }
  };

  /**
   * Función: renderBarChart
   * Genera una gráfica de barras SVG mostrando tareas por categoría.
   * Cada barra tiene una sección para pendientes y otra para completadas.
   * @returns {JSX.Element} Gráfica de barras en SVG.
   */
  const renderBarChart = () => {
    const categories = Object.keys(stats);
    if (categories.length === 0) {
      return (
        <View style={styles.noDataContainer}>
          <Text style={styles.noDataText}>No hay datos para graficar</Text>
          <Text style={styles.noDataSubtext}>Crea algunas tareas primero</Text>
        </View>
      );
    }

    const chartWidth = screenWidth - 64;
    const chartHeight = 180;
    const barWidth = chartWidth / categories.length * 0.6;
    const gap = chartWidth / categories.length;
    const maxValue = Math.max(...categories.map(c => stats[c].total), 1);

    return (
      <Svg width={chartWidth} height={chartHeight}>
        {/* Líneas de guía */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
          const y = chartHeight - 30 - (chartHeight - 40) * ratio;
          return (
            <G key={`guide-${index}`}>
              <Line
                x1={0}
                y1={y}
                x2={chartWidth}
                y2={y}
                stroke="#E0E0E0"
                strokeWidth={0.5}
              />
              <SvgText
                x={-2}
                y={y + 3}
                fontSize={8}
                fill="#AAAAAA"
                textAnchor="end"
              >
                {Math.round(maxValue * ratio)}
              </SvgText>
            </G>
          );
        })}

        {/* Barras */}
        {categories.map((category, index) => {
          const { completadas, pendientes } = stats[category];
          const totalBarHeight = (stats[category].total / maxValue) * (chartHeight - 40);
          const completedHeight = (completadas / Math.max(stats[category].total, 1)) * totalBarHeight;
          const pendingHeight = totalBarHeight - completedHeight;
          const x = index * gap + (gap - barWidth) / 2;

          return (
            <G key={`bar-${index}`}>
              {/* Barra de pendientes (arriba) */}
              <Rect
                x={x}
                y={chartHeight - 30 - totalBarHeight}
                width={barWidth}
                height={pendingHeight}
                fill="#FF9800"
                rx={2}
              />
              {/* Barra de completadas (abajo) */}
              <Rect
                x={x}
                y={chartHeight - 30 - completedHeight}
                width={barWidth}
                height={completedHeight}
                fill="#4CAF50"
                rx={2}
              />
              {/* Etiqueta de categoría */}
              <SvgText
                x={x + barWidth / 2}
                y={chartHeight - 10}
                fontSize={9}
                fill="#666666"
                textAnchor="middle"
              >
                {category.length > 6 ? category.substring(0, 6) + '..' : category}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    );
  };

  /**
   * Función: renderPieChart
   * Genera una gráfica circular SVG mostrando proporción de tareas.
   * Usa arcos SVG para representar las secciones completadas y pendientes.
   * @returns {JSX.Element} Gráfica circular en SVG.
   */
  const renderPieChart = () => {
    if (totalTasks === 0) return null;

    const size = 140;
    const center = size / 2;
    const radius = 55;
    const strokeWidth = 20;

    const completedRatio = completedTasks / totalTasks;
    const completedAngle = completedRatio * 360;

    // Punto inicial del arco de completadas (desde arriba, -90 grados)
    const startAngle = -90;
    const endAngle = startAngle + completedAngle;

    const polarToCartesian = (angle) => {
      const rad = (angle * Math.PI) / 180;
      return {
        x: center + radius * Math.cos(rad),
        y: center + radius * Math.sin(rad),
      };
    };

    const start = polarToCartesian(startAngle);
    const end = polarToCartesian(endAngle);
    const largeArcFlag = completedAngle > 180 ? 1 : 0;

    return (
      <Svg width={size} height={size}>
        {/* Fondo circular (pendientes) */}
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke="#FF9800"
          strokeWidth={strokeWidth}
        />
        {/* Arco de completadas */}
        {completedTasks > 0 && (
          <Path
            d={`M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`}
            fill="none"
            stroke="#4CAF50"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
        )}
        {/* Texto central */}
        <SvgText
          x={center}
          y={center - 4}
          fontSize={20}
          fontWeight="bold"
          fill="#333333"
          textAnchor="middle"
        >
          {Math.round(completedRatio * 100)}%
        </SvgText>
        <SvgText
          x={center}
          y={center + 12}
          fontSize={9}
          fill="#888888"
          textAnchor="middle"
        >
          Completadas
        </SvgText>
      </Svg>
    );
  };

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Tarjetas de resumen */}
      <View style={styles.summaryGrid}>
        <View style={[styles.summaryCard, { borderLeftColor: '#4A90D9' }]}>
          <Text style={styles.summaryNumber}>{totalTasks}</Text>
          <Text style={styles.summaryLabel}>Total Tareas</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: '#4CAF50' }]}>
          <Text style={styles.summaryNumber}>{completedTasks}</Text>
          <Text style={styles.summaryLabel}>Completadas</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: '#FF9800' }]}>
          <Text style={styles.summaryNumber}>{pendingTasks}</Text>
          <Text style={styles.summaryLabel}>Pendientes</Text>
        </View>
        <View style={[styles.summaryCard, { borderLeftColor: '#9C27B0' }]}>
          <Text style={styles.summaryNumber}>{completionRate}%</Text>
          <Text style={styles.summaryLabel}>Eficiencia</Text>
        </View>
      </View>

      {/* Gráfica de barras */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Tareas por Categoría</Text>
        <Text style={styles.chartSubtitle}>Naranja = Pendientes | Verde = Completadas</Text>
        <View style={styles.chartContainer}>
          {renderBarChart()}
        </View>
      </View>

      {/* Gráfica circular */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Proporción de Completadas</Text>
        <View style={styles.pieContainer}>
          {totalTasks > 0 ? renderPieChart() : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>Sin datos</Text>
            </View>
          )}
        </View>
      </View>

      {/* Estadísticas de registros */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>Registros de Actividad</Text>
        <Text style={styles.recordStat}>Total de registros: {totalRecords}</Text>
      </View>
    </ScrollView>
  );
}

// Nota: Se usa Path para el arco circular. En producción, se importaría de react-native-svg.
// Para simplificar, se usa Circle como fallback.

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F8',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },

  // Summary cards
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  summaryIconBg: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A2E',
    lineHeight: 28,
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#9CA3AF',
    marginTop: 2,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  summaryAccentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 14,
  },

  // Chart cards
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  chartSubtitle: {
    fontSize: 11,
    fontWeight: '500',
    color: '#9CA3AF',
    letterSpacing: 0.2,
    marginBottom: 14,
  },
  chartContainer: {
    alignItems: 'center',
  },
  pieContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    gap: 14,
  },

  // No data state
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 28,
    gap: 6,
  },
  noDataIconBg: {
    width: 44,
    height: 44,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  noDataText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '700',
  },
  noDataSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    fontWeight: '400',
  },

  recordStat: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
  },
});
