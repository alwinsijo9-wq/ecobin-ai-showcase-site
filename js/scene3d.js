/**
 * EcoBin AI - Studio 3D Hardware Inspector & Digital Twin
 * High-Fidelity PBR Hardware Model matching physical prototype & video:
 * - White composite cabinet with 5-sided chamfered profile and black edge trims
 * - Angled top front fascia with EcoBin AI logo and dual solar panels
 * - Top roof with circular intake chute collar and rear vertical camera stand
 * - Tilted optical camera / smartphone cradle with dual clamp tabs and lens aperture
 * - Large transparent front acrylic viewing window with interior green/UV LED illumination
 * - 4-Quadrant rotary drum carousel with X-dividers and labeled perimeter: "Plastic", "Paper", "Organic", "Other"
 * - Smooth camera interpolation (lerp), exploded view, and precision stepper kinematics
 */

(function () {
  'use strict';

  let scene, camera, renderer;
  let stageContainer;
  let mainGroup;

  // Sub-assemblies for exploded view and kinematics
  let cabinetGroup, lidGroup, windowGroup, drumGroup, sensorGantryGroup;
  let brandBadgeGroup;
  let interiorLedLights = [];
  let ledDiodes = [];
  let brandEmissiveMaterials = [];
  let ambientLight, keyLight, fillLight, rimLight, topSpotLight, logoSpotLight;

  // State variables
  let isExploded = false;
  let isXray = false;
  let currentAngle = 0;
  let targetAngle = 0;
  let isDragging = false;
  let previousMousePosition = { x: 0, y: 0 };
  let autoRotate = true;
  let rotSpeedX = 0, rotSpeedY = 0;
  let isLightMode = document.documentElement.getAttribute('data-theme') === 'light';

  // Camera presets
  const cameraPresets = {
    default: { x: 1.8, y: 1.3, z: 4.6, targetX: 0, targetY: 0.05, targetZ: 0 },
    exploded: { x: 2.8, y: 2.4, z: 5.8, targetX: 0, targetY: 0.2, targetZ: 0 },
    top: { x: 0.1, y: 5.4, z: 1.2, targetX: 0, targetY: 0.1, targetZ: 0 },
    kinematics: { x: 0.6, y: 0.5, z: 2.8, targetX: 0, targetY: -0.15, targetZ: 0 },
    xray: { x: -2.2, y: 1.5, z: 4.4, targetX: 0, targetY: 0.05, targetZ: 0 }
  };

  let currentCamPos = { ...cameraPresets.default };
  let targetCamPos = { ...cameraPresets.default };
  let currentLookAt = { x: 0, y: 0.05, z: 0 };
  let targetLookAt = { x: 0, y: 0.05, z: 0 };

  // ==========================================
  // PROCEDURAL TEXTURE GENERATORS
  // ==========================================

  // 1. Fascia Base Texture (Background & Dual Solar Panels)
  function createFasciaTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Clean white high-tech composite background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1024, 256);

    // Subtle brushed carbon-fiber texture lines
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.6)';
    ctx.lineWidth = 1;
    for (let y = 0; y < 256; y += 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Left Solar Panel (Dark photovoltaic cells with grid)
    drawSolarPanel(ctx, 45, 28, 200, 200);

    // Right Solar Panel
    drawSolarPanel(ctx, 779, 28, 200, 200);

    // Center mounting slot shadow for 3D raised badge
    ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
    ctx.roundRect ? ctx.roundRect(280, 20, 464, 216, 12) : ctx.fillRect(280, 20, 464, 216);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  }

  // 2. Ultra-High-Definition 3D Brand Badge Faceplate Texture
  function createBrandBadgeTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Dark titanium / obsidian glass base with micro brushed metallic grain
    const grad = ctx.createLinearGradient(0, 0, 2048, 512);
    grad.addColorStop(0, '#060a14');
    grad.addColorStop(0.5, '#0b1329');
    grad.addColorStop(1, '#060a14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 2048, 512);

    // Fine metallic brushed lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < 512; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(2048, y);
      ctx.stroke();
    }

    // High-tech cybernetic circuit trace lines in emerald/cyan
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.25)';
    ctx.lineWidth = 3;
    // Left circuit trace
    ctx.beginPath();
    ctx.moveTo(40, 256);
    ctx.lineTo(160, 256);
    ctx.lineTo(220, 160);
    ctx.lineTo(440, 160);
    ctx.stroke();

    // Right circuit trace into AI chip
    ctx.beginPath();
    ctx.moveTo(2008, 256);
    ctx.lineTo(1888, 256);
    ctx.lineTo(1828, 352);
    ctx.lineTo(1640, 352);
    ctx.stroke();

    // Outer Beveled Rim Border
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.7)';
    ctx.lineWidth = 8;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(16, 16, 2016, 480, 24);
      ctx.stroke();
    } else {
      ctx.strokeRect(16, 16, 2016, 480);
    }

    // Inner glowing cyan hairline
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.45)';
    ctx.lineWidth = 2;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(28, 28, 1992, 456, 16);
      ctx.stroke();
    }

    // Corner decorative alignment notches
    const corners = [
      { x: 34, y: 34 }, { x: 2014, y: 34 },
      { x: 34, y: 478 }, { x: 2014, y: 478 }
    ];
    ctx.fillStyle = '#10b981';
    corners.forEach(c => {
      ctx.beginPath();
      ctx.arc(c.x, c.y, 6, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3D Recycling Vortex Emblem (Center-Left)
    ctx.save();
    ctx.translate(560, 230);
    drawRecycleIcon3D(ctx, 0, 0, 85);
    ctx.restore();

    // 3D Embossed "EcoBin" Typography
    const textStartX = 690;
    const textCenterY = 230;

    // Layer 1: Deep drop shadow for maximum dimensional pop
    ctx.font = 'bold 150px "Plus Jakarta Sans", "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.fillText('EcoBin', textStartX + 4, textCenterY + 6);

    // Layer 2: Bevel edge highlight (top-left glint)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.fillText('EcoBin', textStartX - 2, textCenterY - 2);

    // Layer 3: Brushed metallic chrome body gradient
    const textGrad = ctx.createLinearGradient(textStartX, textCenterY - 70, textStartX, textCenterY + 70);
    textGrad.addColorStop(0, '#ffffff');
    textGrad.addColorStop(0.35, '#e2e8f0');
    textGrad.addColorStop(0.65, '#94a3b8');
    textGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = textGrad;
    ctx.fillText('EcoBin', textStartX, textCenterY);

    const ecoWidth = ctx.measureText('EcoBin').width;

    // 3D Raised "AI" Cybernetic Badge Container
    const aiBoxX = textStartX + ecoWidth + 36;
    const aiBoxY = textCenterY - 72;
    const aiBoxW = 168;
    const aiBoxH = 144;

    // AI Badge drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(aiBoxX + 4, aiBoxY + 5, aiBoxW, aiBoxH, 20);
      ctx.fill();
    } else {
      ctx.fillRect(aiBoxX + 4, aiBoxY + 5, aiBoxW, aiBoxH);
    }

    // AI Badge glowing emerald background
    const aiGrad = ctx.createLinearGradient(aiBoxX, aiBoxY, aiBoxX + aiBoxW, aiBoxY + aiBoxH);
    aiGrad.addColorStop(0, '#10b981');
    aiGrad.addColorStop(1, '#047857');
    ctx.fillStyle = aiGrad;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(aiBoxX, aiBoxY, aiBoxW, aiBoxH, 20);
      ctx.fill();
    } else {
      ctx.fillRect(aiBoxX, aiBoxY, aiBoxW, aiBoxH);
    }

    // AI Badge glowing border
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 5;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(aiBoxX, aiBoxY, aiBoxW, aiBoxH, 20);
      ctx.stroke();
    }

    // "AI" Text inside Badge
    ctx.font = 'bold 96px "JetBrains Mono", "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#022c22';
    ctx.fillText('AI', aiBoxX + aiBoxW / 2 + 2, aiBoxY + aiBoxH / 2 + 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('AI', aiBoxX + aiBoxW / 2, aiBoxY + aiBoxH / 2);

    // Micro Subtitle & Technical Status
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148, 163, 184, 0.9)';
    ctx.fillText('AUTONOMOUS 4-WAY SEPARATION SYSTEM • EDGE YOLOv8', 1024, 385);

    // Glowing status LED indicator in badge
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(520, 385, 7, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  }

  // 3. Bump & Displacement Map for Physical 3D Tactile Relief
  function createBrandBadgeBumpMap() {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Neutral base height (dark gray)
    ctx.fillStyle = '#222222';
    ctx.fillRect(0, 0, 2048, 512);

    // Raised outer rim border (high white)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(16, 16, 2016, 480, 24);
      ctx.stroke();
    } else {
      ctx.strokeRect(16, 16, 2016, 480);
    }

    // Raised Recycle Icon
    ctx.save();
    ctx.translate(560, 230);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 16;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, -85 * 0.6, 85 * 0.5, -Math.PI * 0.2, Math.PI * 0.6, false);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // Raised "EcoBin" text (Pure white for full height protrusion)
    const textStartX = 690;
    const textCenterY = 230;
    ctx.font = 'bold 150px "Plus Jakarta Sans", "Space Grotesk", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('EcoBin', textStartX, textCenterY);

    const ecoWidth = ctx.measureText('EcoBin').width;

    // Raised "AI" Badge
    const aiBoxX = textStartX + ecoWidth + 36;
    const aiBoxY = textCenterY - 72;
    const aiBoxW = 168;
    const aiBoxH = 144;
    ctx.fillStyle = '#ffffff';
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(aiBoxX, aiBoxY, aiBoxW, aiBoxH, 20);
      ctx.fill();
    } else {
      ctx.fillRect(aiBoxX, aiBoxY, aiBoxW, aiBoxH);
    }

    // Raised Subtitle
    ctx.font = '600 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#888888';
    ctx.fillText('AUTONOMOUS 4-WAY SEPARATION SYSTEM • EDGE YOLOv8', 1024, 385);

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  }

  function drawRecycleIcon3D(ctx, x, y, radius) {
    ctx.fillStyle = '#10b981';
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer glow aura
    ctx.shadowColor = 'rgba(16, 185, 129, 0.8)';
    ctx.shadowBlur = 18;

    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, -radius * 0.6, radius * 0.5, -Math.PI * 0.2, Math.PI * 0.6, false);
      ctx.stroke();

      // Arrow head
      ctx.beginPath();
      ctx.moveTo(radius * 0.35, -radius * 0.6);
      ctx.lineTo(radius * 0.55, -radius * 0.35);
      ctx.lineTo(radius * 0.65, -radius * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.shadowBlur = 0;
  }

  function drawSolarPanel(ctx, x, y, w, h) {
    ctx.fillStyle = '#0b192c';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);

    // Solar grid lines (Silver)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.5)';
    ctx.lineWidth = 1.5;
    const cols = 4;
    const rows = 4;
    const cw = w / cols;
    const ch = h / rows;

    for (let c = 1; c < cols; c++) {
      ctx.beginPath();
      ctx.moveTo(x + c * cw, y);
      ctx.lineTo(x + c * cw, y + h);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r++) {
      ctx.beginPath();
      ctx.moveTo(x, y + r * ch);
      ctx.lineTo(x + w, y + r * ch);
      ctx.stroke();
    }

    // Busbars
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.33, y);
    ctx.lineTo(x + w * 0.33, y + h);
    ctx.moveTo(x + w * 0.66, y);
    ctx.lineTo(x + w * 0.66, y + h);
    ctx.stroke();
  }

  function drawRecycleIcon(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < 3; i++) {
      const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.arc(0, -radius * 0.6, radius * 0.5, -Math.PI * 0.2, Math.PI * 0.6, false);
      ctx.stroke();

      // Arrow head
      ctx.beginPath();
      ctx.moveTo(radius * 0.35, -radius * 0.6);
      ctx.lineTo(radius * 0.55, -radius * 0.35);
      ctx.lineTo(radius * 0.65, -radius * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // 2. Rotary Drum 360-degree Label Texture ("Plastic", "Paper", "Organic", "Other")
  function createDrumTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Clean white matte cardstock / composite drum base
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 2048, 512);

    // Corrugated micro-fluted cardboard top rim edge
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 2048, 28);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    for (let x = 0; x < 2048; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 6, 28);
      ctx.stroke();
    }

    // Bottom structural trim line
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 484, 2048, 28);

    const labels = [
      { text: 'Plastic', color: '#0f172a', sub: 'QUADRANT 01 • PET / PLASTIC ONLY' },
      { text: 'Paper', color: '#0f172a', sub: 'QUADRANT 02 • PAPER & BOARD' },
      { text: 'Metal', color: '#0f172a', sub: 'QUADRANT 03 • FERROUS / NON-FERROUS' },
      { text: 'Other', color: '#0f172a', sub: 'QUADRANT 04 • RESIDUAL / COMPOSITE' }
    ];

    const segWidth = 2048 / 4;

    for (let i = 0; i < 4; i++) {
      const startX = i * segWidth;

      // Divider vertical partition line
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.4)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX, 512);
      ctx.stroke();

      // Quadrant Label text (Serif Display matching physical prototype exactly as in photo)
      ctx.save();
      const centerX = startX + segWidth / 2;

      // Main text matching prototype font style ("Plastic", "Paper", etc.)
      ctx.font = 'bold 128px "Georgia", "Baskerville", "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = labels[i].color;
      ctx.fillText(labels[i].text, centerX, 256);

      // Micro sub-label for high-tech telemetry
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillStyle = '#64748b';
      ctx.fillText(labels[i].sub, centerX, 395);
      ctx.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = 8;
    return texture;
  }

  // ==========================================
  // INITIALIZATION
  // ==========================================
  function init() {
    stageContainer = document.getElementById('hardware-3d-stage');
    if (!stageContainer || typeof THREE === 'undefined') return;

    const width = stageContainer.clientWidth || 800;
    const height = stageContainer.clientHeight || 520;

    // Scene
    scene = new THREE.Scene();

    // Camera
    camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(currentCamPos.x, currentCamPos.y, currentCamPos.z);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isLightMode ? 1.2 : 1.35;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    stageContainer.innerHTML = '';
    renderer.domElement.className = 'viewport-canvas';
    stageContainer.appendChild(renderer.domElement);

    // Lighting & Environment
    setupLighting();

    // Build Physical Prototype Digital Twin
    buildPhysicalEcoBin();

    // Controls & Presets
    setupInteractionControls();

    // Theme Switch Event Listener
    window.addEventListener('ecobin-theme-changed', (e) => {
      isLightMode = e.detail && e.detail.theme === 'light';
      updateThemeLighting();
    });

    // Custom Model Drag & Drop and File Input Handler
    setupCustomModelLoader();

    // Public API
    window.EcoBin3D = {
      rotateToChute: function (chuteIndex) {
        // Mapping index to physical quadrant angle:
        // 0: Plastic (0°), 1: Paper (-90°), 2: Organic (-180°), 3: Other (-270°)
        const angles = [0, -Math.PI * 0.5, -Math.PI, -Math.PI * 1.5];
        targetAngle = angles[chuteIndex] || 0;

        // Pulse internal green LED light intensity on actuation
        interiorLedLights.forEach((light) => {
          light.intensity = isLightMode ? 4.5 : 6.0;
          setTimeout(() => {
            if (light) light.intensity = isLightMode ? 2.5 : 3.8;
          }, 1200);
        });
      },
      setViewMode: function (mode) {
        if (!cameraPresets[mode]) return;
        const target = cameraPresets[mode];
        targetCamPos = { x: target.x, y: target.y, z: target.z };
        targetLookAt = { x: target.targetX, y: target.targetY, z: target.targetZ };

        if (mode === 'exploded') {
          isExploded = true;
          isXray = false;
          setXrayState(false);
        } else if (mode === 'xray') {
          isExploded = false;
          isXray = true;
          setXrayState(true);
        } else {
          isExploded = false;
          isXray = false;
          setXrayState(false);
        }
      },
      loadGLB: function (source) {
        loadCustomGLB(source);
      },
      resetDefault: function () {
        resetToDefaultModel();
      }
    };

    animate();
  }

  // ==========================================
  // CUSTOM GLTF / GLB MODEL LOADER
  // ==========================================
  let customModelGroup = null;

  function setupCustomModelLoader() {
    const fileInput = document.getElementById('custom-3d-model-input');
    const resetBtn = document.getElementById('reset-default-model-btn');

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          loadCustomGLB(file);
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        resetToDefaultModel();
      });
    }

    // Drag and drop onto 3D stage
    if (stageContainer) {
      ['dragenter', 'dragover'].forEach((eventName) => {
        stageContainer.addEventListener(eventName, (e) => {
          e.preventDefault();
          e.stopPropagation();
          stageContainer.classList.add('ring-2', 'ring-cyan-400');
        }, false);
      });

      ['dragleave', 'drop'].forEach((eventName) => {
        stageContainer.addEventListener(eventName, (e) => {
          e.preventDefault();
          e.stopPropagation();
          stageContainer.classList.remove('ring-2', 'ring-cyan-400');
        }, false);
      });

      stageContainer.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const file = dt && dt.files && dt.files[0];
        if (file && (file.name.endsWith('.glb') || file.name.endsWith('.gltf'))) {
          loadCustomGLB(file);
        } else if (file) {
          if (window.showEcoToast) window.showEcoToast('Please upload a .glb or .gltf 3D file', 'warning', '⚠️');
        }
      }, false);
    }
  }

  function loadCustomGLB(source) {
    if (typeof THREE.GLTFLoader === 'undefined') {
      if (window.showEcoToast) window.showEcoToast('GLTF Loader initializing, please retry...', 'info', '⏳');
      return;
    }

    const loader = new THREE.GLTFLoader();
    const isFile = source instanceof File || source instanceof Blob;
    const url = isFile ? URL.createObjectURL(source) : source;

    if (window.showEcoToast) window.showEcoToast('Loading 3D model...', 'info', '⏳');

    loader.load(
      url,
      (gltf) => {
        // Hide default procedural model
        if (mainGroup) mainGroup.visible = false;

        // Remove previous custom model if any
        if (customModelGroup) {
          scene.remove(customModelGroup);
          customModelGroup = null;
        }

        customModelGroup = new THREE.Group();
        const model = gltf.scene;

        // Compute bounding box to auto-center and scale model appropriately
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scaleFactor = 2.2 / maxDim;
        model.scale.set(scaleFactor, scaleFactor, scaleFactor);

        // Center model
        model.position.x = -center.x * scaleFactor;
        model.position.y = -center.y * scaleFactor;
        model.position.z = -center.z * scaleFactor;

        // Enable shadows and PBR enhancement
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            if (child.material) {
              child.material.side = THREE.DoubleSide;
            }
          }
        });

        customModelGroup.add(model);
        scene.add(customModelGroup);

        // Point camera nicely at the imported model
        targetCamPos = { ...cameraPresets.default };
        targetLookAt = { x: 0, y: 0, z: 0 };

        const resetBtn = document.getElementById('reset-default-model-btn');
        if (resetBtn) resetBtn.classList.remove('hidden');

        if (window.showEcoToast) {
          window.showEcoToast('Custom 3D Model Loaded Successfully!', 'success', '✨');
        }
        if (typeof confetti === 'function') {
          confetti({ particleCount: 40, spread: 60, origin: { y: 0.6 } });
        }
      },
      undefined,
      (error) => {
        console.error('Error loading 3D model:', error);
        if (window.showEcoToast) {
          window.showEcoToast('Could not load .glb file. Please ensure it is a valid GLB/GLTF model.', 'error', '❌');
        }
      }
    );
  }

  function resetToDefaultModel() {
    if (customModelGroup) {
      scene.remove(customModelGroup);
      customModelGroup = null;
    }
    if (mainGroup) {
      mainGroup.visible = true;
    }
    const resetBtn = document.getElementById('reset-default-model-btn');
    if (resetBtn) resetBtn.classList.add('hidden');
    if (window.showEcoToast) {
      window.showEcoToast('Reset to default EcoBin AI Digital Twin', 'info', '🔄');
    }
  }

  // ==========================================
  // LIGHTING SETUP
  // ==========================================
  function setupLighting() {
    ambientLight = new THREE.AmbientLight(isLightMode ? 0xffffff : 0xecfdf5, isLightMode ? 1.0 : 0.65);
    scene.add(ambientLight);

    // Key directional light (Studio White)
    keyLight = new THREE.DirectionalLight(0xffffff, isLightMode ? 2.0 : 2.4);
    keyLight.position.set(4.5, 7.5, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 20;
    scene.add(keyLight);

    // Rim directional light (Cyan/Emerald cool backlight)
    rimLight = new THREE.DirectionalLight(0x06b6d4, isLightMode ? 0.8 : 1.4);
    rimLight.position.set(-5, 4, -4);
    scene.add(rimLight);

    // Soft fill light
    fillLight = new THREE.DirectionalLight(0x10b981, isLightMode ? 0.4 : 0.8);
    fillLight.position.set(0, -3, 4);
    scene.add(fillLight);

    // Logo / Fascia Branding Accent Spotlight (Highlights the 3D raised EcoBin AI emblem)
    logoSpotLight = new THREE.SpotLight(0xa7f3d0, isLightMode ? 2.2 : 3.0, 7, Math.PI * 0.35, 0.45, 1.1);
    logoSpotLight.position.set(0, 1.6, 1.5);
    logoSpotLight.target.position.set(0, 0.90, 0.73);
    scene.add(logoSpotLight);
    scene.add(logoSpotLight.target);

    // Camera Stand Intake Spotlight (Optical Sensor Down-Beam)
    topSpotLight = new THREE.SpotLight(0x34d399, 2.2, 7, Math.PI * 0.3, 0.4, 1.2);
    topSpotLight.position.set(0, 2.2, 0.2);
    topSpotLight.target.position.set(0, 0.8, 0.1);
    scene.add(topSpotLight);
    scene.add(topSpotLight.target);
  }

  function updateThemeLighting() {
    if (!renderer) return;
    renderer.toneMappingExposure = isLightMode ? 1.2 : 1.35;

    if (ambientLight) {
      ambientLight.color.setHex(isLightMode ? 0xffffff : 0xecfdf5);
      ambientLight.intensity = isLightMode ? 1.0 : 0.65;
    }
    if (keyLight) keyLight.intensity = isLightMode ? 2.0 : 2.4;
    if (rimLight) rimLight.intensity = isLightMode ? 0.8 : 1.4;
    if (logoSpotLight) logoSpotLight.intensity = isLightMode ? 2.2 : 3.0;
  }

  // ==========================================
  // PHYSICAL ECOBIN MODEL BUILDER
  // ==========================================
  function buildPhysicalEcoBin() {
    mainGroup = new THREE.Group();
    scene.add(mainGroup);

    cabinetGroup = new THREE.Group();
    lidGroup = new THREE.Group();
    windowGroup = new THREE.Group();
    drumGroup = new THREE.Group();
    sensorGantryGroup = new THREE.Group();

    mainGroup.add(cabinetGroup);
    mainGroup.add(lidGroup);
    mainGroup.add(windowGroup);
    mainGroup.add(drumGroup);
    mainGroup.add(sensorGantryGroup);

    // Common PBR Materials
    const whiteCabinetMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.22,
      metalness: 0.05
    });

    const blackTrimMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.35,
      metalness: 0.25
    });

    const interiorChamberMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.18,
      metalness: 0.04
    });

    // ==========================================
    // 1. BASE & 5-SIDED CABINET ENCLOSURE (MATCHING PROTOTYPE)
    // ==========================================
    // Base Plinth Board (Wide flat white bottom plate extending beyond cabinet)
    const plinthGeo = new THREE.BoxGeometry(2.44, 0.045, 1.70);
    const plinthMesh = new THREE.Mesh(plinthGeo, whiteCabinetMat);
    plinthMesh.position.set(0, -1.16, 0.0);
    plinthMesh.receiveShadow = true;
    cabinetGroup.add(plinthMesh);

    // Interior Chamber Floor (White illuminated platform)
    const floorGeo = new THREE.BoxGeometry(2.06, 0.04, 1.48);
    const floorMesh = new THREE.Mesh(floorGeo, interiorChamberMat);
    floorMesh.position.set(0, -1.12, -0.02);
    floorMesh.receiveShadow = true;
    cabinetGroup.add(floorMesh);

    // Interior Chamber Back Wall (White backboard)
    const backWallGeo = new THREE.BoxGeometry(2.08, 2.10, 0.04);
    const backWallMesh = new THREE.Mesh(backWallGeo, interiorChamberMat);
    backWallMesh.position.set(0, -0.04, -0.74);
    backWallMesh.receiveShadow = true;
    cabinetGroup.add(backWallMesh);

    // 5-Sided Chamfered Side Walls (Left & Right)
    // Profile: Bottom (-0.74 to +0.74 Z, Y = -1.14), Front Up (Z = 0.74, Y = -1.14 to 0.52),
    // Chamfer slant (from Z = 0.74, Y = 0.52 up-back to Z = 0.32, Y = 0.94),
    // Top roof back (from Z = 0.32, Y = 0.94 to Z = -0.74, Y = 0.94), Back down (Z = -0.74, Y = 0.94 to -1.14)
    const sideShape = new THREE.Shape();
    sideShape.moveTo(-0.74, -1.14);
    sideShape.lineTo(0.74, -1.14);
    sideShape.lineTo(0.74, 0.52);
    sideShape.lineTo(0.32, 0.94);
    sideShape.lineTo(-0.74, 0.94);
    sideShape.closePath();

    const extrudeSettings = { depth: 0.04, bevelEnabled: false };
    const sideGeo = new THREE.ExtrudeGeometry(sideShape, extrudeSettings);
    sideGeo.center();

    // Left Side Wall
    const leftSideMesh = new THREE.Mesh(sideGeo, whiteCabinetMat);
    leftSideMesh.rotation.y = Math.PI / 2;
    leftSideMesh.position.set(-1.05, -0.10, 0.0);
    cabinetGroup.add(leftSideMesh);

    // Right Side Wall
    const rightSideMesh = new THREE.Mesh(sideGeo, whiteCabinetMat);
    rightSideMesh.rotation.y = Math.PI / 2;
    rightSideMesh.position.set(1.05, -0.10, 0.0);
    cabinetGroup.add(rightSideMesh);

    // Front Window Frame Panel: Bottom Sill
    const lowerFrontGeo = new THREE.BoxGeometry(2.14, 0.28, 0.04);
    const lowerFrontMesh = new THREE.Mesh(lowerFrontGeo, whiteCabinetMat);
    lowerFrontMesh.position.set(0, -0.98, 0.74);
    cabinetGroup.add(lowerFrontMesh);

    // Front Window Frame Panel: Top Lintel (Above viewing window)
    const topFrontLintelGeo = new THREE.BoxGeometry(2.14, 0.24, 0.04);
    const topFrontLintel = new THREE.Mesh(topFrontLintelGeo, whiteCabinetMat);
    topFrontLintel.position.set(0, 0.40, 0.74);
    cabinetGroup.add(topFrontLintel);

    // Front Window Frame Panel: Left & Right Vertical Bezel Pillars
    const leftBezelGeo = new THREE.BoxGeometry(0.24, 1.14, 0.04);
    const leftBezel = new THREE.Mesh(leftBezelGeo, whiteCabinetMat);
    leftBezel.position.set(-0.95, -0.29, 0.74);
    cabinetGroup.add(leftBezel);

    const rightBezelGeo = new THREE.BoxGeometry(0.24, 1.14, 0.04);
    const rightBezel = new THREE.Mesh(rightBezelGeo, whiteCabinetMat);
    rightBezel.position.set(0.95, -0.29, 0.74);
    cabinetGroup.add(rightBezel);

    // ==========================================
    // BLACK EDGE BORDER TRIMS (MATCHING PROTOTYPE)
    // ==========================================
    // 1. Front Vertical Outer Side Edges (Distinct black stripes on left & right)
    const vertTrimGeo = new THREE.BoxGeometry(0.04, 1.70, 0.04);
    const leftVertTrim = new THREE.Mesh(vertTrimGeo, blackTrimMat);
    leftVertTrim.position.set(-1.08, -0.30, 0.75);
    cabinetGroup.add(leftVertTrim);

    const rightVertTrim = new THREE.Mesh(vertTrimGeo, blackTrimMat);
    rightVertTrim.position.set(1.08, -0.30, 0.75);
    cabinetGroup.add(rightVertTrim);

    // 2. Bottom Base Seam Trim (Thin black line above plinth)
    const botTrimGeo = new THREE.BoxGeometry(2.18, 0.03, 0.03);
    const botTrim = new THREE.Mesh(botTrimGeo, blackTrimMat);
    botTrim.position.set(0, -1.13, 0.75);
    cabinetGroup.add(botTrim);

    // 3. Slanted Chamfer Side Trims (Left & Right along the angled roof)
    const slantTrimGeo = new THREE.BoxGeometry(0.04, 0.58, 0.04);
    const leftSlantTrim = new THREE.Mesh(slantTrimGeo, blackTrimMat);
    leftSlantTrim.rotation.x = Math.PI * 0.25;
    leftSlantTrim.position.set(-1.08, 0.73, 0.53);
    lidGroup.add(leftSlantTrim);

    const rightSlantTrim = new THREE.Mesh(slantTrimGeo, blackTrimMat);
    rightSlantTrim.rotation.x = Math.PI * 0.25;
    rightSlantTrim.position.set(1.08, 0.73, 0.53);
    lidGroup.add(rightSlantTrim);

    // 4. Top Roof Side Trims (Left & Right)
    const topSideTrimGeo = new THREE.BoxGeometry(0.04, 0.04, 1.08);
    const leftTopTrim = new THREE.Mesh(topSideTrimGeo, blackTrimMat);
    leftTopTrim.position.set(-1.08, 0.95, -0.21);
    lidGroup.add(leftTopTrim);

    const rightTopTrim = new THREE.Mesh(topSideTrimGeo, blackTrimMat);
    rightTopTrim.position.set(1.08, 0.95, -0.21);
    lidGroup.add(rightTopTrim);

    // 5. Horizontal Crest & Chamfer Ridge Trims
    // Lower Chamfer Ridge
    const lowerChamferTrimGeo = new THREE.BoxGeometry(2.18, 0.03, 0.03);
    const lowerChamferTrim = new THREE.Mesh(lowerChamferTrimGeo, blackTrimMat);
    lowerChamferTrim.position.set(0, 0.52, 0.75);
    lidGroup.add(lowerChamferTrim);

    // Upper Roof Crest Ridge (Top front edge of roof)
    const upperChamferTrimGeo = new THREE.BoxGeometry(2.18, 0.03, 0.03);
    const upperChamferTrim = new THREE.Mesh(upperChamferTrimGeo, blackTrimMat);
    upperChamferTrim.position.set(0, 0.95, 0.32);
    lidGroup.add(upperChamferTrim);

    // ==========================================
    // 2. ANGLED TOP HOOD / FASCIA & ROOF LID
    // ==========================================
    // Angled Chamfer Front Fascia Panel
    const fasciaGeo = new THREE.BoxGeometry(2.12, 0.56, 0.04);
    const fasciaTexture = createFasciaTexture();
    const fasciaMat = new THREE.MeshStandardMaterial({
      map: fasciaTexture,
      roughness: 0.22,
      metalness: 0.06
    });
    const fasciaMesh = new THREE.Mesh(fasciaGeo, fasciaMat);
    fasciaMesh.rotation.x = Math.PI * 0.25;
    fasciaMesh.position.set(0, 0.73, 0.53);
    lidGroup.add(fasciaMesh);

    // ==========================================
    // PROTRUDING 3D "EcoBin AI" PHYSICAL BADGE ASSEMBLY
    // ==========================================
    brandBadgeGroup = new THREE.Group();
    brandBadgeGroup.position.set(0, 0.73, 0.53);
    brandBadgeGroup.rotation.x = Math.PI * 0.25;
    lidGroup.add(brandBadgeGroup);

    // A. Backlight Emerald Halo Aura (Underglow behind badge)
    const haloGeo = new THREE.PlaneGeometry(1.24, 0.44);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    haloMesh.position.set(0, 0, 0.027);
    brandEmissiveMaterials.push(haloMat);
    brandBadgeGroup.add(haloMesh);

    // B. Beveled Dark Obsidian / Brushed Titanium Plaque Standoff
    const badgeTexture = createBrandBadgeTexture();
    const badgeBump = createBrandBadgeBumpMap();
    const badgeGeo = new THREE.BoxGeometry(1.18, 0.36, 0.032);
    const badgeMat = new THREE.MeshStandardMaterial({
      map: badgeTexture,
      bumpMap: badgeBump,
      bumpScale: 0.065,
      roughness: 0.14,
      metalness: 0.88
    });
    const badgeMesh = new THREE.Mesh(badgeGeo, badgeMat);
    badgeMesh.position.set(0, 0, 0.042);
    badgeMesh.castShadow = true;
    badgeMesh.receiveShadow = true;
    brandBadgeGroup.add(badgeMesh);

    // C. Outer Chamfered Emerald/Chrome Perimeter Frame Rim
    const rimFrameGeo = new THREE.BoxGeometry(1.20, 0.38, 0.016);
    const rimFrameMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x059669,
      emissiveIntensity: 0.45,
      metalness: 0.92,
      roughness: 0.18
    });
    const rimFrameMesh = new THREE.Mesh(rimFrameGeo, rimFrameMat);
    rimFrameMesh.position.set(0, 0, 0.032);
    brandEmissiveMaterials.push(rimFrameMat);
    brandBadgeGroup.add(rimFrameMesh);

    // D. 4 Polished Chrome Standoff Hex Bolts
    const boltGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.018, 16);
    const boltMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.95,
      roughness: 0.1
    });
    const boltPositions = [
      [-0.54, 0.14],
      [0.54, 0.14],
      [-0.54, -0.14],
      [0.54, -0.14]
    ];
    boltPositions.forEach(([bx, by]) => {
      const boltMesh = new THREE.Mesh(boltGeo, boltMat);
      boltMesh.rotation.x = Math.PI / 2;
      boltMesh.position.set(bx, by, 0.060);
      brandBadgeGroup.add(boltMesh);
    });

    // E. Physical 3D Protruding Recycling Emblem Torus & Core (Center-Left)
    const torusGeo = new THREE.TorusGeometry(0.064, 0.009, 16, 36);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.55,
      metalness: 0.92,
      roughness: 0.12
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.position.set(-0.35, 0.015, 0.060);
    brandEmissiveMaterials.push(torusMat);
    brandBadgeGroup.add(torusMesh);

    // Center optical gem in recycling emblem
    const gemGeo = new THREE.SphereGeometry(0.018, 16, 16);
    const gemMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.position.set(-0.35, 0.015, 0.062);
    brandBadgeGroup.add(gemMesh);

    // F. Physical 3D Protruding "AI" Cybernetic Capsule / Pill
    const aiCapsuleGeo = new THREE.BoxGeometry(0.18, 0.12, 0.024);
    const aiCapsuleMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      emissive: 0x10b981,
      emissiveIntensity: 0.7,
      metalness: 0.7,
      roughness: 0.2
    });
    const aiCapsuleMesh = new THREE.Mesh(aiCapsuleGeo, aiCapsuleMat);
    aiCapsuleMesh.position.set(0.36, 0.015, 0.062);
    brandEmissiveMaterials.push(aiCapsuleMat);
    brandBadgeGroup.add(aiCapsuleMesh);

    // Protective Glass Lens over AI Capsule
    const aiLensGeo = new THREE.BoxGeometry(0.19, 0.13, 0.008);
    const aiLensMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.95,
      opacity: 0.45,
      transparent: true,
      roughness: 0.05,
      metalness: 0.1,
      ior: 1.52
    });
    const aiLensMesh = new THREE.Mesh(aiLensGeo, aiLensMat);
    aiLensMesh.position.set(0.36, 0.015, 0.076);
    brandBadgeGroup.add(aiLensMesh);

    // G. Physical 3D Glowing Laser Rail / Subtitle Guide Line
    const laserRailGeo = new THREE.BoxGeometry(0.96, 0.006, 0.012);
    const laserRailMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const laserRailMesh = new THREE.Mesh(laserRailGeo, laserRailMat);
    laserRailMesh.position.set(0, -0.11, 0.060);
    brandBadgeGroup.add(laserRailMesh);

    // Top Flat Roof Deck
    const roofGeo = new THREE.BoxGeometry(2.12, 0.04, 1.06);
    const roofMesh = new THREE.Mesh(roofGeo, whiteCabinetMat);
    roofMesh.position.set(0, 0.94, -0.21);
    lidGroup.add(roofMesh);

    // ==========================================
    // 3. FRONT TRANSPARENT VIEWING WINDOW & CYAN/RED LED STRIPS (EXACT PHOTO MATCH)
    // ==========================================
    // High-clarity Physical Acrylic Glass Pane
    const windowPaneGeo = new THREE.BoxGeometry(1.68, 1.12, 0.015);
    const windowPaneMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.97,
      opacity: 0.22,
      transparent: true,
      roughness: 0.02,
      metalness: 0.05,
      ior: 1.49,
      thickness: 0.30,
      specularIntensity: 1.0
    });
    const windowPane = new THREE.Mesh(windowPaneGeo, windowPaneMat);
    windowPane.position.set(0, -0.29, 0.74);
    windowGroup.add(windowPane);

    // Left & Right Vertical LED Light Strips (Exactly matching the photo)
    // Left: Brilliant Sky Blue / Cyan glowing diodes
    // Right: Sky Blue / Cyan at top, transitioning to warm red/pink/orange at bottom
    const ledCountPerStrip = 8;
    const leftStripX = -0.81;
    const rightStripX = 0.81;

    // Left Strip Backing
    const leftBackingGeo = new THREE.BoxGeometry(0.025, 1.08, 0.015);
    const leftBacking = new THREE.Mesh(leftBackingGeo, blackTrimMat);
    leftBacking.position.set(leftStripX, -0.29, 0.70);
    cabinetGroup.add(leftBacking);

    // Right Strip Backing
    const rightBackingGeo = new THREE.BoxGeometry(0.025, 1.08, 0.015);
    const rightBacking = new THREE.Mesh(rightBackingGeo, blackTrimMat);
    rightBacking.position.set(rightStripX, -0.29, 0.70);
    cabinetGroup.add(rightBacking);

    // Left Diodes (All Cyan/Blue)
    for (let i = 0; i < ledCountPerStrip; i++) {
      const yPos = -0.76 + i * 0.135;
      const diodeGeo = new THREE.SphereGeometry(0.016, 16, 16);
      const diodeMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
      const diodeMesh = new THREE.Mesh(diodeGeo, diodeMat);
      diodeMesh.position.set(leftStripX, yPos, 0.715);
      ledDiodes.push(diodeMesh);
      cabinetGroup.add(diodeMesh);
    }

    // Right Diodes (Top Cyan/Blue, Bottom 3 Red/Pink as in photo)
    for (let i = 0; i < ledCountPerStrip; i++) {
      const yPos = -0.76 + i * 0.135;
      const diodeGeo = new THREE.SphereGeometry(0.016, 16, 16);
      // Bottom 3 diodes are warm red/orange/pink
      const diodeColor = (i < 3) ? 0xf43f5e : 0x00f0ff;
      const diodeMat = new THREE.MeshBasicMaterial({ color: diodeColor });
      const diodeMesh = new THREE.Mesh(diodeGeo, diodeMat);
      diodeMesh.position.set(rightStripX, yPos, 0.715);
      ledDiodes.push(diodeMesh);
      cabinetGroup.add(diodeMesh);
    }

    // Real Interior Radiant Cyan/Blue PointLights Illuminating Chamber & Drum
    const leftChamberLight = new THREE.PointLight(0x00e5ff, isLightMode ? 3.0 : 4.5, 4.0, 1.2);
    leftChamberLight.position.set(leftStripX + 0.15, -0.25, 0.40);
    interiorLedLights.push(leftChamberLight);
    cabinetGroup.add(leftChamberLight);

    const rightChamberLight = new THREE.PointLight(0x38bdf8, isLightMode ? 2.8 : 4.0, 4.0, 1.2);
    rightChamberLight.position.set(rightStripX - 0.15, -0.25, 0.40);
    interiorLedLights.push(rightChamberLight);
    cabinetGroup.add(rightChamberLight);

    // Warm Accent PointLight at Bottom Right for authentic dual-color ambiance
    const warmAccentLight = new THREE.PointLight(0xf43f5e, 1.2, 2.0, 1.5);
    warmAccentLight.position.set(rightStripX - 0.15, -0.65, 0.40);
    cabinetGroup.add(warmAccentLight);

    // ==========================================
    // 4. INTERNAL ROTARY 4-QUADRANT DRUM CAROUSEL (ACCURATE TO PHOTO)
    // ==========================================
    // Central Motor Shaft / Pivot Spindle
    const spindleGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.24, 32);
    const spindleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.2 });
    const spindleMesh = new THREE.Mesh(spindleGeo, spindleMat);
    spindleMesh.position.set(0, -1.02, 0.0);
    cabinetGroup.add(spindleMesh);

    // Rotary Carousel Container Group (Rotates dynamically)
    // Positioned in center of illuminated chamber floor
    drumGroup.position.set(0, -0.28, 0.0);

    // Outer Cylindrical Drum Wall with 360-degree Quadrant Labels ("Plastic", "Paper", etc.)
    const drumTexture = createDrumTexture();
    const drumWallGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.44, 64, 1, true);
    const drumWallMat = new THREE.MeshStandardMaterial({
      map: drumTexture,
      roughness: 0.28,
      metalness: 0.08,
      side: THREE.DoubleSide
    });
    const drumWallMesh = new THREE.Mesh(drumWallGeo, drumWallMat);
    drumGroup.add(drumWallMesh);

    // Drum Top Rim Fluted Collar (Subtle textured lip)
    const rimCollarGeo = new THREE.TorusGeometry(0.58, 0.012, 16, 64);
    const rimCollarMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const rimCollar = new THREE.Mesh(rimCollarGeo, rimCollarMat);
    rimCollar.rotation.x = Math.PI / 2;
    rimCollar.position.y = 0.22;
    drumGroup.add(rimCollar);

    // Drum Bottom Floor Plate
    const drumFloorGeo = new THREE.CylinderGeometry(0.575, 0.575, 0.025, 64);
    const drumFloorMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3, metalness: 0.1 });
    const drumFloor = new THREE.Mesh(drumFloorGeo, drumFloorMat);
    drumFloor.position.y = -0.21;
    drumGroup.add(drumFloor);

    // Internal White/Acrylic Cross Divider Baffles ("+" Partition separating 4 quadrants)
    const baffleMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.88,
      opacity: 0.55,
      transparent: true,
      roughness: 0.12,
      metalness: 0.05,
      ior: 1.49
    });

    const baffleWidth = 1.15;
    const baffleHeight = 0.42;

    // Baffle 1 (Along X axis)
    const baffle1Geo = new THREE.BoxGeometry(baffleWidth, baffleHeight, 0.018);
    const baffle1 = new THREE.Mesh(baffle1Geo, baffleMat);
    drumGroup.add(baffle1);

    // Baffle 2 (Along Z axis)
    const baffle2Geo = new THREE.BoxGeometry(0.018, baffleHeight, baffleWidth);
    const baffle2 = new THREE.Mesh(baffle2Geo, baffleMat);
    drumGroup.add(baffle2);

    // ==========================================
    // 5. TOP ROOF SENSOR & CAMERA TURRET (EXACT PHOTO MATCH)
    // ==========================================
    // Situate assembly right on top of the flat roof deck (Y = 0.96)
    sensorGantryGroup.position.set(0, 0.96, 0.0);

    // A. Main Black Cylindrical Pedestal / Column (Camera Stand)
    const tubeGeo = new THREE.CylinderGeometry(0.085, 0.09, 0.38, 32);
    const tubeMesh = new THREE.Mesh(tubeGeo, blackTrimMat);
    tubeMesh.position.set(0, 0.19, 0.0);
    sensorGantryGroup.add(tubeMesh);

    // Base Mounting Collar Flange
    const baseFlangeGeo = new THREE.CylinderGeometry(0.12, 0.13, 0.03, 32);
    const baseFlange = new THREE.Mesh(baseFlangeGeo, blackTrimMat);
    baseFlange.position.set(0, 0.015, 0.0);
    sensorGantryGroup.add(baseFlange);

    // Top Collar Flange
    const topCapGeo = new THREE.CylinderGeometry(0.095, 0.085, 0.03, 32);
    const topCap = new THREE.Mesh(topCapGeo, blackTrimMat);
    topCap.position.set(0, 0.38, 0.0);
    sensorGantryGroup.add(topCap);

    // B. Black Pivot / Swivel Servo Neck Joint
    const pivotNeckGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.07, 16);
    const pivotNeck = new THREE.Mesh(pivotNeckGeo, blackTrimMat);
    pivotNeck.position.set(0, 0.42, 0.0);
    sensorGantryGroup.add(pivotNeck);

    // C. Sensor Head Unit (Yellow/Golden Bracket with Twin Black Eyes)
    const sensorHeadGroup = new THREE.Group();
    sensorHeadGroup.position.set(0, 0.46, 0.0);
    sensorHeadGroup.rotation.x = Math.PI * 0.06; // Tilted slightly forward
    sensorGantryGroup.add(sensorHeadGroup);

    // Golden-Yellow / Cardboard Mounting Plate
    const yellowBracketMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.45,
      metalness: 0.1
    });
    const yellowPlateGeo = new THREE.BoxGeometry(0.19, 0.05, 0.08);
    const yellowPlate = new THREE.Mesh(yellowPlateGeo, yellowBracketMat);
    sensorHeadGroup.add(yellowPlate);

    // Center Vertical Black Pin / Screw
    const centerPinGeo = new THREE.BoxGeometry(0.012, 0.055, 0.082);
    const centerPin = new THREE.Mesh(centerPinGeo, blackTrimMat);
    sensorHeadGroup.add(centerPin);

    // Twin Black Sensor Eyes / Camera Barrels (Ultrasonic / Vision Sensors)
    const eyeBarrelGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.055, 24);
    const eyeLensGeo = new THREE.CylinderGeometry(0.020, 0.020, 0.01, 24);
    const eyeLensMat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });

    const eyePositions = [-0.058, 0.058];
    eyePositions.forEach((xPos) => {
      // Barrel
      const eyeBarrel = new THREE.Mesh(eyeBarrelGeo, blackTrimMat);
      eyeBarrel.rotation.x = Math.PI / 2;
      eyeBarrel.position.set(xPos, 0.0, 0.045);
      sensorHeadGroup.add(eyeBarrel);

      // Optical Core Lens
      const eyeLens = new THREE.Mesh(eyeLensGeo, eyeLensMat);
      eyeLens.rotation.x = Math.PI / 2;
      eyeLens.position.set(xPos, 0.0, 0.072);
      sensorHeadGroup.add(eyeLens);
    });
  }

  // ==========================================
  // X-RAY MODE & WIREFRAME
  // ==========================================
  function setXrayState(active) {
    mainGroup.traverse((child) => {
      if (child.isMesh && child.material) {
        if (active) {
          child._origMaterial = child._origMaterial || child.material;
          child.material = new THREE.MeshBasicMaterial({
            color: 0x38bdf8,
            wireframe: true,
            transparent: true,
            opacity: 0.4
          });
        } else if (child._origMaterial) {
          child.material = child._origMaterial;
        }
      }
    });
  }

  // ==========================================
  // INTERACTION CONTROLS
  // ==========================================
  function setupInteractionControls() {
    const el = renderer.domElement;

    el.addEventListener('mousedown', (e) => {
      isDragging = true;
      autoRotate = false;
      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging || !mainGroup) return;
      const deltaX = e.clientX - previousMousePosition.x;
      const deltaY = e.clientY - previousMousePosition.y;

      rotSpeedY = deltaX * 0.005;
      rotSpeedX = deltaY * 0.005;

      mainGroup.rotation.y += rotSpeedY;
      mainGroup.rotation.x = Math.max(-0.4, Math.min(0.6, mainGroup.rotation.x + rotSpeedX));

      previousMousePosition = { x: e.clientX, y: e.clientY };
    });

    // Touch Support
    el.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        isDragging = true;
        autoRotate = false;
        previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    }, { passive: true });

    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    window.addEventListener('touchmove', (e) => {
      if (!isDragging || e.touches.length !== 1 || !mainGroup) return;
      const deltaX = e.touches[0].clientX - previousMousePosition.x;
      const deltaY = e.touches[0].clientY - previousMousePosition.y;

      mainGroup.rotation.y += deltaX * 0.006;
      mainGroup.rotation.x = Math.max(-0.4, Math.min(0.6, mainGroup.rotation.x + deltaY * 0.006));

      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }, { passive: true });

    // Resize Handler
    window.addEventListener('resize', () => {
      if (!stageContainer || !camera || !renderer) return;
      const w = stageContainer.clientWidth || 800;
      const h = stageContainer.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });

    // Camera preset switcher buttons
    const presetBtns = document.querySelectorAll('[data-3d-preset]');
    presetBtns.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const mode = e.currentTarget.getAttribute('data-3d-preset');
        if (window.EcoBin3D) window.EcoBin3D.setViewMode(mode);

        presetBtns.forEach(b => b.classList.remove('active', 'border-emerald-400', 'bg-emerald-500/20', 'text-emerald-300'));
        e.currentTarget.classList.add('active', 'border-emerald-400', 'bg-emerald-500/20', 'text-emerald-300');
      });
    });
  }

  // ==========================================
  // RENDER LOOP & SMOOTH INTERPOLATION
  // ==========================================
  function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;

    // 1. Smooth Stepper Motor Rotation for Drum Carousel
    currentAngle += (targetAngle - currentAngle) * 0.08;
    if (drumGroup) {
      drumGroup.rotation.y = currentAngle;
    }

    // 2. Exploded View Assembly Offsets
    const targetLidY = isExploded ? 0.9 : 0;
    const targetWindowZ = isExploded ? 0.8 : 0;
    const targetSensorY = isExploded ? 1.6 : 0;
    const targetCabinetY = isExploded ? -0.4 : 0;

    lidGroup.position.y += (targetLidY - lidGroup.position.y) * 0.06;
    windowGroup.position.z += (targetWindowZ - windowGroup.position.z) * 0.06;
    sensorGantryGroup.position.y += (targetSensorY - sensorGantryGroup.position.y) * 0.06;
    cabinetGroup.position.y += (targetCabinetY - cabinetGroup.position.y) * 0.06;

    // 3. Smooth Damped Camera Lerping (Position & Target LookAt)
    currentCamPos.x += (targetCamPos.x - currentCamPos.x) * 0.055;
    currentCamPos.y += (targetCamPos.y - currentCamPos.y) * 0.055;
    currentCamPos.z += (targetCamPos.z - currentCamPos.z) * 0.055;
    camera.position.set(currentCamPos.x, currentCamPos.y, currentCamPos.z);

    currentLookAt.x += (targetLookAt.x - currentLookAt.x) * 0.055;
    currentLookAt.y += (targetLookAt.y - currentLookAt.y) * 0.055;
    currentLookAt.z += (targetLookAt.z - currentLookAt.z) * 0.055;
    camera.lookAt(currentLookAt.x, currentLookAt.y, currentLookAt.z);

    // 4. Subtle Idle Float & LED Ambient Breathing
    if (autoRotate && mainGroup && !isExploded) {
      mainGroup.rotation.y += 0.0025;
    }

    // Gentle pulsing on the internal green LEDs
    const ledGlow = 1.0 + Math.sin(time * 3.5) * 0.12;
    interiorLedLights.forEach((light) => {
      if (!isExploded) {
        light.intensity = (isLightMode ? 2.5 : 3.8) * ledGlow;
      }
    });

    // Dynamic breathing glow on the 3D EcoBin AI brand badge & emissive elements
    const brandPulse = 1.0 + Math.sin(time * 3.0) * 0.25;
    brandEmissiveMaterials.forEach((mat) => {
      if (mat.emissiveIntensity !== undefined) {
        mat.emissiveIntensity = 0.55 * brandPulse;
      }
      if (mat.opacity !== undefined && mat.transparent) {
        mat.opacity = 0.38 * brandPulse;
      }
    });

    renderer.render(scene, camera);
  }

  // DOM Loaded Trigger
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
