# TraveLens AI ✈️

![TraveLens Interaction Demo](./assets/screenshot.png)
*(Revisa `assets/travelens_demo.webp` para la versión interactiva o de video)*

TraveLens es una aplicación de primer nivel que funciona como buscador y planificador de destinos turísticos utilizando integrando IA generativa interactiva. Todo el ciclo de vida del proyecto (*AI-Driven SDLC*) fue estructurado a través de ingeniería de prompts enfocada en roles interactivos para simular un verdadero equipo de desarrollo de ciclo completo.

---

## 🏛️ Project Architecture
El proyecto está construido sobre las tecnologías web más modernas implementando un patrón Backend-for-Frontend (BFF):
- **Framework Core**: Next.js 16+ (App Router).
- **Styling**: Tailwind CSS v4, estructurando paletas en variables OKLCH bajo estándares "premium design".
- **Componentes UI**: Componentes base de *shadcn/ui* (Radix primitives) sin encabezados extra.
- **Microservicios Node**: Wrappers dedicados en `src/services/` abstraen las integraciones externas asegurando modularidad.
- **BFF (Backend-For-Frontend)**: Todo el peso computacional cruza los Route Handlers de Next (`/api/search`, `/api/ai-plan`), protegiendo la visibilidad de Tokens y Credenciales expuestas al navegador y filtrando la Metadata enviada.

---

## 📡 API Connection Explanation (Role 6)

### Unsplash API
- **Conexión**: Se inicializa una instancia usando `createApi` de `unsplash-js` autenticada mediande `process.env.UNSPLASH_ACCESS_KEY`.
- **Ejecución y Fetching**: Se utilizan endpoints estructurados según el objetivo (`photos.getRandom`, `search.getPhotos`). Por ejemplo, en búsqueda dinámica, el query `perPage: 12` procesa el stream en un layout de *MasonryGrid*.
- **Lógica de Datos y Limpieza**: Para robustecer los resultados de UI, en `mapToDestination()`, combinamos IDs e integramos condicionales sobre qué título usar. Dependen del *Mode* ('home' o 'search') si el nombre de la ciudad o la etíqueta `alternative_slugs.es` predomina. Limpiamos cualquier rastro de ID Hash en nombres usando *RegEx*.

### Google Gemini API
- **Conexión**: Utilizamos el SDK de `@google/genai` solicitando específicamente el modelo `gemini-3.0-flash` para mantener baja latencia durante interacciones al vuelo. Instanciamos la SDK con `process.env.GOOGLE_GENAI_API_KEY`.
- **Estructuración JSON Strict**: Imponemos un Schema pre-configurado de TypeScript inyectado en el System Prompt forzando al modelo a responder estrictamente un objeto JSON serializado (*Intro, Day-by-Day, Hidden Gem, Local Food*) para que interactúe fluidamente con el `TravelPlanPanel` componente renderizado nativamente por UI Cards sin parsing errors.
- **Sincronización**: Al abrir un destino específico (ej. `/destination/xyz-123`), el ID original y tags del Photo Owner de Unsplash se envían al microservicio Gemini (`/api/ai-plan`) para que analíce contextualmente el "String de Locación" de Unsplash y conteste congruentemente una guía turística atada a esa foto.

---

## 🚀 Setup Guide

### 1. Variables de Entorno
Clona una copia del `.env.local` y asegura proveer las dos llaves primarias:
```env
UNSPLASH_ACCESS_KEY=your_key_here
GOOGLE_GENAI_API_KEY=your_key_here
```

### 2. Instalación y Ejecución Local
Asegúrate de contar con Node >= 20.x instalado y corre los siguientes comandos desde tu terminal:
```bash
npm install
npm run dev
```
La aplicación operará limpiamente en `http://localhost:3000`.

---

## 🛠️ Role Contribution Log

Este proyecto fue impulsado en su totalidad por directrices inter-conectadas:

- **Role 1 (Architect)**: Esculpió directorios base, `next.config.ts`, BFF structure y librerías elementales (`lucide`, `genai`, `unsplash-js`).
- **Role 2 (UI/UX Frontend)**: Desarrolló diseños responsivos asimétricos (Masonry Grids, Bento Mosaics), transformó y animó estados por `Hover` en cards, y optimizó re-renderizados `url.thumb/small`.  
- **Role 3 (Backend Unsplash)**: Construyó la inteligencia heurística (Curated 30-lists, algoritmos *dual-queries/fallback* para 8 ítems, y sanitización de metadata unificada).
- **Role 4 (Data Specialist)**: Consolidó los hooks asincrónicos del Client Side vinculando el renderizado de *shadcn UI* hacia interfaces estrictas JSON procedentes de **Gemini**.
- **Role 5 (QA & Code Review)**: Refinó toda la interface cubriéndola con Accesibilidad (WAI-ARIA labels), validó limpiezas rigurosas ESLint (evitando `any`), e introdujo notas `REVIEWER` didácticas por todo el código fuente.
- **Roles 6-8 (Documentation & PM)**: Finalizaron depuración empaquetando un ambiente analítico demostrativo multimedia (Grabado en GIF/WEBP) con guías completas para Despliegue Abierto.

¡Buen viaje! 🌍
