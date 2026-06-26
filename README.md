# WearTask

> Aplicación de productividad diseñada específicamente para dispositivos wearable, construida con React Native CLI.

**Materia:** Desarrollo de Dispositivos Inteligentes (DDI) — Programación de Aplicaciones Wearables
**Actividad:** 5
**Institución:** Universidad Tecnológica del Valle de Toluca
**Fecha:** 17 de junio de 2026

---

## Tabla de contenidos

- [Descripción](#descripción)
- [Características](#características)
- [Tecnologías utilizadas](#tecnologías-utilizadas)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Instalación](#instalación)
- [Uso](#uso)
- [Generación del APK](#generación-del-apk)
- [Errores conocidos y soluciones](#errores-conocidos-y-soluciones)
- [Autores](#autores)
- [Referencias](#referencias)

---

## Descripción

**WearTask** es una aplicación de productividad diseñada específicamente para dispositivos wearable. Su nombre combina *Wear* (wearable) y *Task* (tarea), reflejando su propósito central: gestionar tareas y actividades de manera eficiente desde un dispositivo de muñeca.

El avance acelerado de la tecnología wearable ha transformado la manera en que las personas interactúan con la información digital. Sin embargo, la mayoría de las aplicaciones de productividad existentes están diseñadas para smartphones y luego adaptadas de manera deficiente a wearables, resultando en interfaces sobrecargadas y difíciles de navegar. WearTask resuelve esta necesidad ofreciendo una experiencia de usuario fluida y funcional en un entorno de pantalla reducida.

### Objetivo

Proporcionar una herramienta de productividad compacta y funcional para dispositivos wearables que permita a los usuarios:

- Gestionar tareas y actividades
- Registrar notas rápidas
- Visualizar su progreso de productividad

Todo ello desde la muñeca, priorizando la rapidez de interacción, la simplicidad de la interfaz y la accesibilidad inmediata.

---

## Características

WearTask implementa **seis funcionalidades principales**, cada una diseñada como una pantalla independiente accesible desde el menú principal.

### 1. Iniciar Actividad

Permite al usuario crear una nueva tarea seleccionando un nombre y una categoría (General, Trabajo, Estudio, Ejercicio, Hogar, Personal), e inicia un temporizador que rastrea la duración de la actividad en tiempo real. Al detener la actividad, se guarda automáticamente un registro con la duración calculada en minutos y segundos en el almacenamiento local mediante `AsyncStorage`. La pantalla muestra el temporizador en formato `HH:MM:SS` con actualización cada segundo.

### 2. Guardar Registro

Facilita la creación rápida de diferentes tipos de registros: notas, recordatorios, ideas y pendientes. Incluye:

- Selector visual de tipo de registro con iconos
- Campo de texto multilínea con límite de 500 caracteres y contador visible
- Selector de categoría por chips
- Dos opciones de guardado: normal y guardado rápido (nota directa en General)

Cada registro se almacena con timestamp y se registra en el historial.

### 3. Mostrar Información

Presenta las tareas y registros almacenados mediante un sistema de tabs (**Tareas / Registros**). Incluye filtros por estado (Todas, Pendientes, Completadas), indicadores visuales de estado con puntos de color y acciones rápidas para completar y eliminar tareas con confirmación. La vista de registros muestra tipo, contenido, categoría y duración. Incluye *pull-to-refresh*.

### 4. Graficar Información

Genera visualizaciones gráficas de productividad mediante dos gráficas SVG:

- **Gráfica de barras**: muestra tareas por categoría (pendientes en naranja y completadas en verde) con líneas de guía
- **Gráfica circular**: muestra el porcentaje de tareas completadas

Presenta tarjetas de resumen con: total de tareas, completadas, pendientes y porcentaje de eficiencia.

### 5. Historial

Muestra un registro cronológico de todas las acciones realizadas: tareas creadas, completadas y eliminadas; registros guardados; cambios de configuración. Cada entrada muestra un icono de color según el tipo de acción, descripción y timestamp. Permite filtrar por tipo de acción y limpiar el historial con doble confirmación.

### 6. Configuración

Permite personalizar preferencias:

- **Notificaciones** (Switch toggle)
- **Categoría por defecto** (6 opciones)
- **Tamaño de fuente** (pequeño, mediano, grande)
- **Información de la app** (versión, framework, plataforma)
- **Gestión de datos** con opción de eliminar todos los datos con doble confirmación

Los cambios se guardan automáticamente en `AsyncStorage`.

---

## Tecnologías utilizadas

| Herramienta | Versión | Descripción |
|-------------|---------|-------------|
| **React Native CLI** | 0.73.6 | Framework oficial de Meta para desarrollo de aplicaciones móviles nativas con JavaScript, sin dependencias de Expo |
| **Android Studio / SDK** | Plataforma 33+ | Entorno de desarrollo con SDK de Android, herramientas de compilación Gradle 8+ y emulador AVD |
| **JDK** | 17 | Java Development Kit necesario para compilar el código nativo de Android con Gradle |
| **Node.js** | v18+ | Entorno de ejecución para JavaScript, necesario para Metro Bundler y gestión de dependencias con npm |
| **Gradle** | 8+ | Sistema de construcción automatizada para Android que compila el APK nativo |

### Librerías principales

- `react-native-svg` — Gráficas vectoriales
- `@react-navigation` — Navegación entre pantallas
- `@react-native-async-storage/async-storage` — Persistencia de datos locales

---

## Estructura del proyecto

```
WearTaskAppRN/
├── index.js                          # Punto de entrada
├── App.js                            # Navegación principal (Stack Navigator con 7 pantallas)
├── app.json
├── package.json
├── android/                          # Configuración nativa de Android
│   └── app/build/outputs/apk/release/
└── src/
    ├── utils/
    │   └── storage.js                # Persistencia con AsyncStorage
    └── screens/
        ├── HomeScreen.js             # Menú con 6 funciones, reloj, estadísticas
        ├── StartActivityScreen.js    # Temporizador + crear tareas
        ├── SaveRecordScreen.js       # Notas rápidas y recordatorios
        ├── ShowInfoScreen.js         # Tareas y registros con filtros
        ├── ChartInfoScreen.js        # Gráficas SVG de productividad
        ├── HistoryScreen.js          # Historial cronológico de acciones
        └── SettingsScreen.js         # Configuración de la app
```

### Descripción de archivos principales

#### `index.js` — Punto de entrada

```javascript
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
```

#### `App.js` — Navegación principal

Stack Navigator con 7 pantallas: Home, StartActivity, SaveRecord, ShowInfo, ChartInfo, History, Settings. Header personalizado: fondo `#4A90D9`, texto blanco.

#### `storage.js` — Persistencia con AsyncStorage

Funciones disponibles:

- `getTasks`, `saveTasks`, `addTask`, `completeTask`, `deleteTask`
- `getRecords`, `addRecord`
- `getHistory`, `addToHistory`
- `getSettings`, `saveSettings`
- `getStatsByCategory`
- `clearAllData`

---

## Instalación

### Requisitos previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v18 o superior
- **Android Studio** con el SDK de Android configurado
- **JDK 17**
- Un dispositivo físico Android con depuración USB activada, o un emulador AVD

### Configuración del entorno

1. **Configurar variables de entorno** para Android SDK:

   ```bash
   export ANDROID_HOME=$HOME/Android/Sdk
   export PATH=$PATH:$ANDROID_HOME/emulator
   export PATH=$PATH:$ANDROID_HOME/platform-tools
   ```

2. **Clonar o descomprimir el proyecto** y entrar al directorio:

   ```bash
   cd WearTaskAppRN
   ```

3. **Instalar dependencias**:

   ```bash
   npm install
   ```

---

## Uso

### Ejecutar en modo desarrollo

Conecta un dispositivo por USB o inicia un emulador AVD, luego ejecuta:

```bash
npx react-native run-android
```

Este comando:

1. Inicia Metro Bundler
2. Compila el código JavaScript
3. Lo empaqueta junto con el código nativo de Android usando Gradle
4. Genera un APK de depuración
5. Lo instala en el dispositivo conectado o emulador activo

### Iniciar Metro Bundler manualmente (opcional)

```bash
npx react-native start
```

---

## Generación del APK

### APK de depuración

```bash
npx react-native run-android
```

### APK de release (producción)

```bash
cd android
./gradlew assembleRelease
```

El APK optimizado y firmado se generará en:

```
android/app/build/outputs/apk/release/app-release.apk
```

Este archivo puede instalarse directamente en cualquier dispositivo Android sin necesidad de aplicaciones intermediarias como Expo Go.

---

## Errores conocidos y soluciones

Durante el desarrollo y las pruebas se identificaron y resolvieron los siguientes errores:

### 1. Error de resolución de módulo

**Error:** `Unable to resolve ../utils/storage from src/screens/HomeScreen.js`

**Causa:** Metro Bundler no podía encontrar el archivo `storage.js` porque estaba ubicado en `utils/` (raíz) en lugar de `src/utils/`.

**Solución:**

```bash
move utils\storage.js src\utils\storage.js
```

### 2. Incompatibilidad con Expo Go

**Error:** `Project is incompatible with this version of Expo Go` (SDK 50 vs SDK 54/56)

**Causa:** La aplicación fue creada con SDK 50 pero Expo Go en el teléfono tenía SDK 54/56.

**Solución:** Se migró el proyecto completo de Expo a React Native CLI, eliminando la dependencia de Expo Go. La aplicación se compila directamente como APK nativo usando:

```bash
npx react-native run-android
# o
./gradlew assembleRelease
```

### 3. Error de navegación (TypeError)

**Error:** `TypeError` al presionar botones del menú en `HomeScreen`. La función `navigation.navigate()` fallaba porque el componente no recibía correctamente la prop `navigation`.

**Solución:** Se implementó un bloque `try-catch` dentro de `navigateToScreen()` para manejar errores de navegación, mostrando un `Alert` al usuario en lugar de cerrar la app. Se verificó que `HomeScreen` esté correctamente envuelto en el `Stack.Navigator` para recibir la prop `navigation`.

### 4. Memory leak en el temporizador

**Error:** El temporizador en `StartActivityScreen` continuaba ejecutándose después de navegar fuera de la pantalla, causando el warning `Can't perform a React state update on an unmounted component`.

**Solución:** Se implementó un `useEffect` de limpieza que llama a `clearInterval(timerRef.current)` cuando el componente se desmonta. El temporizador se almacena en `useRef` en lugar de `useState` para evitar re-renderizados innecesarios:

```javascript
useEffect(() => {
  return () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };
}, []);
```

### 5. Datos nulos en AsyncStorage

**Error:** Al ejecutar la app por primera vez sin datos almacenados, `AsyncStorage.getItem` retornaba `null`, causando `JSON.parse(null)` y un error que impedía renderizar las pantallas.

**Solución:** Se añadió un operador ternario en cada función de lectura:

```javascript
const data = await AsyncStorage.getItem(KEY);
return data ? JSON.parse(data) : valorPorDefecto;
```

Cada función retorna un valor por defecto apropiado: arrays vacíos para listas y un objeto de configuración predeterminada para `getSettings`.

---

## Autores

| Nombre | Matrícula |
|--------|-----------|
| Jesús Felipe Avilés | 222310418 |
| Jesús Reza González | 222310429 |

**Institución:** Universidad Tecnológica del Valle de Toluca
**Campus:** Santa María Atarasquillo, Lerma

---

## Referencias

- Meta Platforms, Inc. (2024). *React Native: A framework for building native apps using React.* https://reactnative.dev/
- Meta Platforms, Inc. (2024). *React Native CLI: Getting Started.* https://reactnative.dev/docs/environment-setup
- React Navigation. (2024). *React Navigation: Routing and navigation for React Native apps.* https://reactnavigation.org/
- Statista. (2023). *Wearable technology market size worldwide from 2018 to 2028.* https://www.statista.com/
- React Native Async Storage. (2024). *@react-native-async-storage/async-storage.* https://github.com/react-native-async-storage/async-storage
- Software Mansion. (2024). *react-native-svg: SVG library for React Native.* https://github.com/software-mansion/react-native-svg
- Google. (2024). *Android Developers: Build your app.* https://developer.android.com/build
- Gradle. (2024). *Gradle Build Tool.* https://gradle.org/
