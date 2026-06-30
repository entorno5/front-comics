# vcomics-db — Frontend

React 18 + Vite 5. Consume el backend `back_java/comics` en `http://localhost:8080`.

## Requisitos

- Node.js 18+
- Backend Java corriendo (ver abajo)

## Comandos

```bash
# Desarrollo (HMR en http://localhost:5173)
npm run dev

# Build de producción
npm run build

# Preview del build
npm run preview

# Lint
npm run lint

# Tests (ejecución única)
npm test

# Tests en modo watch
npm run test:watch

# Tests con cobertura
npm run test:coverage
```

## Backend Java (mock — sin MongoDB)

```bash
cd c:\Users\vponce\Documents\practicas\back_java\comics
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=mock"
```

Arranca en `http://localhost:8080`. Carga 5 cómics de seed en memoria.

## Tests

- Framework: **Vitest 4** + **@testing-library/react** + **happy-dom**
- Archivos en `src/test/` → `services/`, `components/`, `pages/`
- **Cada spec nueva debe incluir sus tests** antes de cerrarse.

> `happy-dom` es obligatorio en lugar de `jsdom` — conflicto ESM con `@asamuzakjp/css-color` (dependencia interna de jsdom en versiones recientes).
