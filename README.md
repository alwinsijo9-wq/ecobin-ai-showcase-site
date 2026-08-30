# EcoBin AI Showcase ♻️⚡

> **Neo-Brutalist Glassmorphic Interactive 3D Web Application for Edge-Powered Smart Waste Segregation**

![EcoBin AI Showcase](https://img.shields.io/badge/Architecture-Edge_YOLOv8_INT8-10b981?style=for-the-badge)
![Latency](https://img.shields.io/badge/Inference_Time-%3C40ms-06b6d4?style=for-the-badge)
![Actuation](https://img.shields.io/badge/Servo_Kinematics-4_Chutes-f59e0b?style=for-the-badge)
![Theme](https://img.shields.io/badge/Design-Neo--Brutalist_Glass-ffffff?style=for-the-badge)

---

## 🌟 Project Overview

**EcoBin AI** is an autonomous, on-device smart waste sorting system engineered to eradicate landfill waste and cross-contamination directly at the point of disposal.

By integrating localized **YOLOv8 edge neural vision** with dual **high-torque MG996R metal servo kinematics**, EcoBin AI classifies and routes waste into 4 distinct chutes (Plastic, Metal, Paper, and Residual) in under **40 milliseconds**—completely offline with **0.00ms cloud latency**.

This repository contains the production-grade multi-page showcase featuring a **Neo-Brutalist Glassmorphism** design system, interactive **Three.js WebGL 3D stages**, and real-time operational telemetry.

---

## 🏗️ Architecture & File Structure

```text
ecobin-web/
├── index.html                 # Main landing experience & 3D hero stage
├── technology.html           # Architecture breakdown, AI pipeline, hardware specs
├── team.html                 # Creator profile, gallery & philosophy
├── contact.html              # Interactive brutalist contact terminal
├── README.md                 # Complete documentation & deployment guide
├── css/
│   ├── brutalist-glass.css   # Neo-Brutalist glass design system variables & classes
│   └── animations.css        # Kinetic transitions, glow pulses, scanlines & text effects
├── js/
│   ├── main.js               # Global router, theme switcher, sound synthesis & custom cursor
│   ├── scene3d.js            # Three.js 3D canvas engine, wireframe icosahedron & gyro parallax
│   ├── contact.js            # Form validation, terminal payload simulation & webhook logging
│   └── telemetry.js          # Interactive sorting simulator, 4-chute tester & spec counters
└── assets/
    └── icons/                # High-contrast crisp SVG hardware & tech icons
        ├── camera.svg
        ├── cpu.svg
        ├── servo.svg
        ├── wallet.svg
        ├── recycle.svg
        ├── shield.svg
        ├── terminal.svg
        └── trash.svg
```

---

## 🎨 Design System & Aesthetic Specifications

1. **Neo-Brutalist Glassmorphism Foundations**:
   - **Base Void**: Deep obsidian `#05070a` / `#0a0e17`
   - **Borders**: High-contrast `2px` solid neon accents & stark dividers
   - **Glass Panels**: `backdrop-filter: blur(20px)` with translucent tint `rgba(15, 23, 42, 0.55)`
   - **Hard-Edge Drop Shadows**: `6px 6px 0px rgba(16, 185, 129, 0.45)` and `#000000`

2. **Color Palette**:
   - **Electric Emerald (`#10b981`)**: Primary accent & sorting confirmation
   - **Cyber Cyan (`#06b6d4`)**: Vision inference & camera telemetry
   - **Neon Amber (`#f59e0b`)**: Actuation status & alert highlights
   - **Deep Obsidian Void (`#05070a`)**: Immersion background canvas

3. **Typography**:
   - Headings: `Space Grotesk` & `Syne` (900 weight, tracked-tight)
   - Telemetry & Specs: `JetBrains Mono` (Monospaced data)
   - Body: Clean high-contrast neutral sans-serif

---

## ⚡ Core Features & Interactive Capabilities

### 1. Interactive 3D WebGL Hero (`js/scene3d.js`)
- Full-viewport responsive **Three.js (r128)** stage.
- **Wireframe Icosahedron** with an inner metallic obsidian core and 750+ cyber micro-particles.
- Mouse parallax with smooth interpolation (lerping) and mobile gyroscope support.
- Live geometry switching toolbar (**Icosahedron**, **Dodecahedron**, **Torus Matrix**, **Quantum Core**) and speed acceleration triggers.

### 2. Real-Time Waste Classifier Simulator (`js/telemetry.js`)
- Drag-and-drop interactive sorting dropzone with camera scanline animation.
- Quick test chips for **Plastic (Chute #1, +25 PTS)**, **Metal (Chute #2, +30 PTS)**, **Paper (Chute #3, +15 PTS)**, and **Others (Chute #4, +10 PTS)**.
- Step-by-step diagnostic log: Camera RTSP Acquisition -> TensorRT INT8 Inference -> Servo Deflection Angle Calculation -> QR Wallet Credit.

### 3. Deep Tech Architecture & Benchmark Comparison (`technology.html`)
- 4-stage pipeline visualization.
- Interactive 4-compartment mechanical tester with live deflection angle readouts and fill levels.
- Full hardware audit matrix comparing EcoBin AI against conventional cloud bins and manual multi-bins.

### 4. Interactive Brutalist Contact Terminal (`contact.html` & `js/contact.js`)
- Command-line diagnostic logging terminal that prints real-time status updates on focus, input, and validation.
- Preset query injectors for campus pilot kits, open-source BOM schematics, and municipal ESG partnerships.
- Webhook simulation with local payload persistence and sound synthesis.

### 5. Multi-Mode Theme Switcher & Cyber Sound Synthesizer (`js/main.js`)
- **Theme Switcher**: Instant transition between **Deep Obsidian Dark** and **Neo-Brutalist Light** mode with `localStorage` persistence.
- **Web Audio Synthesizer**: Zero-dependency procedural audio beeps and tonal feedback on click and sorting triggers.
- **Custom Cursor**: Magnetic pointer dot with cyber cyan trailing ring.

---

## 🛠️ Setup & Local Development

### Prerequisites
- Node.js 18+ or any modern static web server.

### Installation
```bash
# Clone the repository
git clone https://github.com/ecobin-ai/ecobin-showcase.git
cd ecobin-showcase

# Install dependencies
npm install

# Start the local development server (Port 3000)
npm run dev
```

The application will be accessible at `http://localhost:3000`.

---

## 🚀 Production Build & Deployment

To compile the multi-page static bundle for production:

```bash
# Generate optimized static bundle in /dist
npm run build

# Preview production build locally
npm run preview
```

### Static Hosting Deployments
The output in `dist/` is fully static and compatible with:
- **Cloud Run / Containerized Nginx**
- **Vercel / Netlify / Cloudflare Pages**
- **GitHub Pages / AWS S3 + CloudFront**

---

## 📄 License & Open-Source Philosophy

Distributed under the **GPL-3.0 License**. Hardware meets edge AI to eliminate landfill waste at the source.
