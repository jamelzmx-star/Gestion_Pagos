# ⚡ Control de Empleados v2.0

Sistema de control de asistencia y pagos semanales. Mobile-first, sin servidor, listo para GitHub Pages.

## 🚀 Inicio rápido

```bash
npm install
npm run dev
```

## 🏗 Build para producción

```bash
npm run build
# Los archivos quedan en /dist — súbelos a GitHub Pages
```

## 📦 Deploy en GitHub Pages

1. Haz push del repositorio a GitHub
2. Ve a **Settings → Pages → Source: GitHub Actions**
3. O usa el paquete `dist/` directamente en la rama `gh-pages`

> ⚠️ El proyecto usa `HashRouter` (`/#/ruta`) para compatibilidad con GitHub Pages sin servidor.

## 🔑 Credenciales demo

| Usuario      |  PIN   |

| Juan García  | `1111` |
| Pedro López  | `2222` |
| Ana Martínez | `3333` |

## 🗂 Estructura del proyecto

```
src/
├── context/
│   └── AppContext.jsx      # Estado global + localStorage
├── components/
│   ├── Layout.jsx          # Shell con sidebar + mobile nav
│   ├── Modal.jsx           # Modal reutilizable
│   ├── Toast.jsx           # Notificaciones
│   └── PrivateRoute.jsx    # Protección de rutas
├── pages/
│   ├── Login.jsx           # Selección de usuario + PIN pad
│   ├── admin/
│   │   ├── Dashboard.jsx   # Tabla semanal de asistencia
│   │   ├── Users.jsx       # Gestión de empleados
│   │   ├── Loans.jsx       # Préstamos
│   │   ├── Finance.jsx     # Gráficas y reportes
│   │   └── Export.jsx      # PDF y backup JSON
│   └── employee/
│       ├── Daily.jsx       # Registro diario
│       └── Loans.jsx       # Ver mis préstamos
└── utils/
    └── helpers.js          # Fechas, formato, colores
```

## 🎨 Stack

- **React 19** + **Vite**
- **React Router 7** (HashRouter)
- **Recharts** — gráficas de línea y barras
- **localStorage** — persistencia sin backend
- CSS puro con variables — sin Tailwind ni UI libs

## 💡 Funcionalidades clave

- 🔐 Login con PIN de 4 dígitos por empleado
- 📊 Dashboard semanal con tabla de asistencia interactiva
- 🗓 Navegación entre semanas (atrás/adelante)
- 🔒 Cierre de semanas que bloquea edición
- 💳 Gestión de préstamos por empleado
- 📈 Gráficas de gasto semanal y mensual
- 📤 Exportar reporte semanal a PDF
- 💾 Backup/Restore completo en JSON
- 📱 Mobile-first con bottom navigation

## 📌 Notas técnicas

- Todos los datos se guardan en `localStorage` bajo la clave `empleados_v2`
- El build usa `base: './'` para rutas relativas en GH Pages
- Sin dependencias de servidor ni autenticación externa
