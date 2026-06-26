// App.js - Punto de entrada principal de la aplicación WearTask
// Aplicación de productividad para dispositivos wearables
// Desarrollada con React Native CLI

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Importación de pantallas
import HomeScreen from './src/screens/HomeScreen';
import StartActivityScreen from './src/screens/StartActivityScreen';
import SaveRecordScreen from './src/screens/SaveRecordScreen';
import ShowInfoScreen from './src/screens/ShowInfoScreen';
import ChartInfoScreen from './src/screens/ChartInfoScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createNativeStackNavigator();

// Paleta centralizada — un solo lugar para cambiar colores globales
const COLORS = {
  background: '#ECEEF5',
  surface:    '#FFFFFF',
  primary:    '#1A1A2E',
  accent:     '#6C63FF',
  textPrimary:'#1A1A2E',
  textMuted:  '#9CA3AF',
};

/**
 * Componente principal de la aplicación WearTask.
 * Configura la navegación entre las diferentes pantallas.
 */
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          // Header oscuro premium, consistente con timerContainer y wearable header
          headerStyle: {
            backgroundColor: COLORS.primary,
          },
          headerTintColor: COLORS.surface,
          headerTitleStyle: {
            fontSize: 15,
            fontWeight: '700',
            letterSpacing: 0.2,
          },
          headerTitleAlign: 'center',
          // Fondo de pantalla unificado
          contentStyle: {
            backgroundColor: COLORS.background,
          },
          // Animación más suave
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'WearTask' }}
        />
        <Stack.Screen
          name="StartActivity"
          component={StartActivityScreen}
          options={{ title: 'Iniciar actividad' }}
        />
        <Stack.Screen
          name="SaveRecord"
          component={SaveRecordScreen}
          options={{ title: 'Guardar registro' }}
        />
        <Stack.Screen
          name="ShowInfo"
          component={ShowInfoScreen}
          options={{ title: 'Resumen' }}
        />
        <Stack.Screen
          name="ChartInfo"
          component={ChartInfoScreen}
          options={{ title: 'Estadísticas' }}
        />
        <Stack.Screen
          name="History"
          component={HistoryScreen}
          options={{ title: 'Historial' }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Configuración' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}