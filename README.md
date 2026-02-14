# FloorCraft 3D

FloorCraft 3D is a modern web app for creating and configuring 3D floor plans in real time.  
It supports multi-floor projects, named rooms, live 3D updates, and automatic local saving.

## Features

- Real-time 3D floor plan editor with:
  - Floor base
  - Perimeter walls
  - Rooms
- Camera controls with `OrbitControls` (rotate, zoom, pan)
- Lighting and shadows for depth and clarity
- Multi-floor workflow:
  - Add/remove floors
  - Rename floors
  - Switch active floor
- Room planning tools:
  - Add/remove rooms
  - Rename rooms
  - Edit room width/length/position/color
- Floor and wall configuration:
  - Floor width, length, color
  - Wall height, thickness, color
- Presets:
  - Small apartment
  - House
  - Office
- Reset project action
- Auto-save and restore from local storage
- Dark-mode, full-screen layout

## Tech Stack

- React + Vite
- TypeScript
- Three.js via React Three Fiber (`@react-three/fiber`)
- Drei (`@react-three/drei`)
- Zustand (global state + persistence)
- Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ (recommended)
- npm 9+

### Install

```bash
npm install
```

### Run development server

```bash
npm run dev
```

Open the app at the local Vite URL shown in terminal (usually `http://localhost:5173`).

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## How Persistence Works

Project data is saved automatically in browser local storage using Zustand `persist` middleware.

- Storage key: `floorcraft3d-storage`
- Saved data:
  - Floors
  - Active floor id
  - Floor settings
  - Rooms and room properties

To clear saved data:

1. Use the **Reset Project** button in the app, or
2. Remove `floorcraft3d-storage` from browser local storage.

## Project Structure

```text
src/
  components/
    ConfigPanel.tsx
    Floor.tsx
    Room.tsx
    Scene.tsx
    Wall.tsx
  store/
    useFloorPlanStore.ts
  App.tsx
  index.css
  main.tsx
```

## Notes

- The app is optimized for interactive editing and modular growth.
- Current build may show chunk-size warnings due to 3D dependencies. This is expected and can be optimized later with code splitting/manual chunks.

