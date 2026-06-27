# EduAI — Frontend

SPA en **React 19 + Vite 8 (TypeScript)** para EduAI: una plataforma que genera cuestionarios con IA a partir del material del curso, los califica con feedback diagnóstico por concepto y muestra a los docentes en qué temas falla la clase.

Actualmente funciona con datos mock; el backend .NET aún no está conectado.

## Requisitos

- Node.js 20+
- npm

## Comandos

```bash
npm install       # Instalar dependencias
npm run dev       # Servidor de desarrollo con HMR
npm run build     # tsc -b (chequeo de tipos) y luego vite build
npm run preview   # Previsualizar el build de producción
npm run lint      # ESLint (config plano en eslint.config.js)
```

`npm run build` corre `tsc -b` primero, así que un error de tipos hace fallar el build. No hay runner de tests configurado.

## Arquitectura

- **`src/App.tsx`** hace de router: guarda el estado de sesión y alterna entre `LoginScreen`, `TeacherDashboard` y `StudentQuiz` según el rol del usuario.
- **`src/services/api.ts`** es la capa de datos (mock-first). Las pantallas solo acceden a datos a través de sus funciones (`login`, `fetchQuiz`, `submitQuiz`, `fetchAnalytics`). Hoy devuelven JSON mock; al integrar el backend basta con reemplazar el cuerpo por `fetch(...)` sin cambiar las firmas.
- **`src/types/`** define los contratos de datos (`Quiz`, `GradeResult`, `ClassAnalytics`) que reflejan lo que expondrá el backend.
- **`src/mocks/`** contiene los datos de prueba que alimentan la capa de API.

El estilizado usa **Tailwind CSS v4** (vía `@tailwindcss/vite`); se usan clases utilitarias directamente en el JSX.

Ver `CLAUDE.md` para más detalle de convenciones y estado del código.
