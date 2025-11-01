# Modern Minecraft - Voxel Game

Ein modernes Minecraft-ähnliches Voxel-Spiel, erstellt mit modernsten Web-Technologien.

## Features

- **Moderne Technologien**
  - TypeScript für typsichere Entwicklung
  - Three.js für modernste 3D-Grafik
  - Vite für ultraschnelles Build-System
  - WebGL 2.0 Rendering

- **Spielmechaniken**
  - Prozedurale Weltgenerierung mit Simplex-Noise
  - Realistische Terrain-Generation (Berge, Täler, Wasser)
  - Chunk-basiertes Rendering-System
  - First-Person Steuerung mit Physik
  - Block-Breaking und Block-Placing
  - Verschiedene Blocktypen (Gras, Stein, Holz, Erze, etc.)
  - Baum-Generierung

- **Moderne Grafik**
  - Ambient Occlusion
  - Dynamische Schatten (PCF Soft Shadows)
  - Atmosphärischer Nebel
  - Hemisphere Lighting (Himmel/Boden)
  - Hochauflösende Shadow Maps (2048x2048)
  - Anti-Aliasing

## Installation

```bash
cd minecraft-game
npm install
```

## Entwicklung

```bash
npm run dev
```

Das Spiel wird automatisch im Browser geöffnet (Standard: http://localhost:3000)

## Build für Produktion

```bash
npm run build
```

Die optimierten Dateien werden im `dist/` Ordner erstellt.

## Vorschau des Production Builds

```bash
npm run preview
```

## Steuerung

- **WASD** - Bewegung
- **Leertaste** - Springen
- **Shift** - Schleichen
- **Maus** - Umschauen
- **Linke Maustaste** - Block zerstören
- **Rechte Maustaste** - Block platzieren
- **1-9** - Block-Typ auswählen
- **ESC** - Pause / Mauszeiger freigeben

## Technische Details

### Architektur

- **Entity Component System (ECS)** Pattern
- **Chunk-basiertes Rendering** für Performance
- **Optimierte Mesh-Generierung** (nur sichtbare Flächen)
- **Frustum Culling** für Chunks außerhalb der Sicht
- **LOD-System** durch Render-Distance

### Block-Typen

1. Dirt (Erde)
2. Grass (Gras)
3. Stone (Stein)
4. Wood (Holz)
5. Leaves (Blätter)
6. Sand
7. Coal Ore (Kohle-Erz)
8. Iron Ore (Eisen-Erz)
9. Diamond Ore (Diamant-Erz)

### Weltgenerierung

- **Multi-Octave Noise** für realistische Terrain
- **Kontinentalität** für große Landmassen
- **Erosion** für Täler und Schluchten
- **Peaks & Valleys** für Berge
- **Automatische Erz-Generierung** in verschiedenen Höhen
- **Wasser-Level** bei Y=28
- **Prozedural platzierte Bäume**

## Performance

- **Chunk-Loading**: Dynamisch basierend auf Spielerposition
- **Render Distance**: 8 Chunks (konfigurierbar)
- **FPS**: 60+ FPS auf modernen Systemen
- **Shadow Maps**: 2048x2048 für Details
- **Optimierte Geometrie**: Face Culling für versteckte Flächen

## Browser-Kompatibilität

- Chrome/Edge (empfohlen)
- Firefox
- Safari (begrenzte Unterstützung)

Benötigt WebGL 2.0 Unterstützung.

## Entwicklung

### Projekt-Struktur

```
minecraft-game/
├── src/
│   ├── world/          # Welt-System (Chunks, Blocks)
│   ├── entities/       # Spieler und Entities
│   ├── systems/        # Game-Systems
│   ├── utils/          # Utilities (Noise, etc.)
│   ├── shaders/        # GLSL Shader
│   └── main.ts         # Haupteinstiegspunkt
├── index.html          # HTML Template
├── package.json        # Dependencies
├── tsconfig.json       # TypeScript Config
└── vite.config.ts      # Vite Build Config
```

### Erweiterungen

Das Spiel kann leicht erweitert werden:

- Neue Block-Typen in `BlockType.ts` hinzufügen
- Terrain-Generation in `World.ts` anpassen
- Custom Shader in `shaders/` erstellen
- Neue Entities in `entities/` implementieren

## Lizenz

MIT

## Credits

Erstellt mit modernsten Web-Technologien:
- Three.js - 3D Grafik Engine
- TypeScript - Programmiersprache
- Vite - Build Tool
- Simplex Noise - Terrain Generation
