/**
 * LUAI'S KITCHEN — 60fps Procedural 3D Culinary WebGL Layer
 * Low draw-call (<10) ambient scene: instanced spice/ember particles,
 * procedural charcoal steam shader, and sculpted brass/ceramic garnish meshes.
 */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(function initAmbientWebGL() {
  const canvas = document.getElementById('ambient-webgl');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;

  // Test WebGL context availability gracefully
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 60);
  camera.position.set(0, 0, 12);

  // ── Shared Scroll/Motion State (driven by GSAP ScrollTrigger or fallback scroll) ──
  const state = {
    scrollProgress: 0,
    warmth: 1.0, // 1.0 = ember hero, 0.45 = daylight cream, 0.9 = obsidian menu
    pointerX: 0,
    pointerY: 0,
    targetPointerX: 0,
    targetPointerY: 0,
    tiltX: 0,
    tiltY: 0,
  };
  window.__LUAI_SCENE__ = state;

  // ── Studio Rim & Key Lighting ──
  const ambientLight = new THREE.AmbientLight(0xffeedd, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffb86c, 2.2);
  keyLight.position.set(6, 7, 8);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0xe65c00, 18, 30, 1.6);
  rimLight.position.set(-5, -2, 6);
  scene.add(rimLight);

  const goldFillLight = new THREE.PointLight(0xffb800, 10, 24, 1.8);
  goldFillLight.position.set(5, 3, 5);
  scene.add(goldFillLight);

  // ── 1. Sculpted Metallic & Ceramic Culinary Garnish Cluster (3 draw calls) ──
  const garnishGroup = new THREE.Group();
  scene.add(garnishGroup);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd98a2b,
    metalness: 0.88,
    roughness: 0.24,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xe65c00,
    metalness: 0.78,
    roughness: 0.32,
  });

  const ceramicMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b18,
    metalness: 0.15,
    roughness: 0.55,
  });

  // Outer sculpted spice ring (brushed brass)
  const spiceRingGeo = new THREE.TorusGeometry(2.35, 0.045, 16, 72);
  const spiceRing = new THREE.Mesh(spiceRingGeo, brassMat);
  spiceRing.position.set(3.4, 0.3, -1.5);
  spiceRing.rotation.set(0.45, -0.35, 0.2);
  garnishGroup.add(spiceRing);

  // Inner copper ember halo
  const emberHaloGeo = new THREE.TorusGeometry(1.55, 0.032, 14, 60);
  const emberHalo = new THREE.Mesh(emberHaloGeo, copperMat);
  emberHalo.position.set(3.4, 0.3, -1.5);
  emberHalo.rotation.set(-0.6, 0.5, 0.15);
  garnishGroup.add(emberHalo);

  // Matte obsidian ceramic vessel accent
  const vesselGeo = new THREE.OctahedronGeometry(0.62, 1);
  const vesselMesh = new THREE.Mesh(vesselGeo, ceramicMat);
  vesselMesh.position.set(-3.9, -1.4, -2.5);
  garnishGroup.add(vesselMesh);

  if (isMobile) {
    spiceRing.position.set(1.6, 1.2, -3.0);
    spiceRing.scale.setScalar(0.65);
    emberHalo.position.set(1.6, 1.2, -3.0);
    emberHalo.scale.setScalar(0.65);
    vesselMesh.position.set(-1.6, -2.1, -3.2);
    vesselMesh.scale.setScalar(0.65);
  }

  // ── 2. Golden Spice & Charcoal Ember Particles via InstancedMesh (1 draw call) ──
  const particleCount = isMobile ? 55 : 140;
  const particleGeo = new THREE.OctahedronGeometry(0.065, 0);
  const particleMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.65,
    roughness: 0.25,
    emissive: 0x6b2800,
    emissiveIntensity: 0.55,
  });

  const spiceInstanced = new THREE.InstancedMesh(particleGeo, particleMat, particleCount);
  spiceInstanced.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(spiceInstanced);

  const palette = [
    new THREE.Color(0xffb800), // Saffron gold
    new THREE.Color(0xe65c00), // Charcoal ember
    new THREE.Color(0xff8c42), // Warm spice
    new THREE.Color(0xd4a373), // Roasted cardamom
  ];

  const particleData = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < particleCount; i++) {
    const spreadX = isMobile ? 9 : 16;
    const spreadY = isMobile ? 12 : 11;
    const x = (Math.random() - 0.5) * spreadX;
    const y = (Math.random() - 0.5) * spreadY;
    const z = (Math.random() - 0.5) * 9 - 2;
    const scale = 0.45 + Math.random() * 1.15;
    const speedY = 0.12 + Math.random() * 0.28;
    const rotSpeed = (Math.random() - 0.5) * 0.8;
    const phase = Math.random() * Math.PI * 2;

    particleData.push({ x, y, z, scale, speedY, rotSpeed, phase, halfY: spreadY * 0.55 });
    spiceInstanced.setColorAt(i, palette[i % palette.length]);
  }
  if (spiceInstanced.instanceColor) {
    spiceInstanced.instanceColor.needsUpdate = true;
  }

  // ── 3. Rising Charcoal Steam Shader Plane (1 draw call) ──
  const steamUniforms = {
    uTime: { value: 0 },
    uWarmth: { value: 1.0 },
    uOpacity: { value: isMobile ? 0.18 : 0.24 },
  };

  const steamMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: steamUniforms,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uWarmth;
      uniform float uOpacity;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.03;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 uv = vUv;
        float rise = uTime * 0.16;
        float n1 = fbm(vec2(uv.x * 3.2 + sin(uTime * 0.25 + uv.y * 2.0) * 0.25, uv.y * 2.6 - rise));
        float n2 = fbm(vec2(uv.x * 5.0 - uTime * 0.1, uv.y * 3.8 - rise * 1.35));
        float wisp = smoothstep(0.36, 0.85, n1 * 0.65 + n2 * 0.35);

        // Soft vignette mask so steam fades smoothly at edges
        float edgeX = smoothstep(0.0, 0.32, uv.x) * smoothstep(1.0, 0.68, uv.x);
        float edgeY = smoothstep(0.0, 0.25, uv.y) * smoothstep(1.0, 0.18, uv.y);
        float alpha = wisp * edgeX * edgeY * uOpacity * (0.4 + 0.6 * uWarmth);

        vec3 emberColor = mix(vec3(0.95, 0.68, 0.35), vec3(0.90, 0.36, 0.02), 0.55);
        gl_FragColor = vec4(emberColor, alpha);
      }
    `,
  });

  const steamGeo = new THREE.PlaneGeometry(18, 11);
  const steamMesh = new THREE.Mesh(steamGeo, steamMat);
  steamMesh.position.set(1.5, -0.5, -4.5);
  scene.add(steamMesh);

  // ── Input Listeners (Mouse Parallax + Mobile Tilt) ──
  window.addEventListener(
    'pointermove',
    (e) => {
      state.targetPointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      state.targetPointerY = -(e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  if (window.DeviceOrientationEvent) {
    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (typeof e.gamma === 'number' && typeof e.beta === 'number') {
          state.tiltX = THREE.MathUtils.clamp(e.gamma / 35, -1, 1);
          state.tiltY = THREE.MathUtils.clamp((e.beta - 35) / 35, -1, 1);
        }
      },
      { passive: true }
    );
  }

  // Fallback scroll progress update if ScrollTrigger isn't active on page
  function updateFallbackScroll() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (!window.__LUAI_GSAP_DRIVING__) {
      state.scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
    }
  }
  window.addEventListener('scroll', updateFallbackScroll, { passive: true });
  updateFallbackScroll();

  // ── Resize Handler ──
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }, 150);
  });

  // ── Render Loop (with visibility pause) ──
  let rafId = null;
  const clock = new THREE.Clock();
  const warmColor = new THREE.Color(0xe65c00);
  const goldColor = new THREE.Color(0xffb800);
  const creamColor = new THREE.Color(0xffd7b3);

  function animate() {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05) || 0.016;
    const elapsed = clock.elapsedTime;

    // Smoothly damp pointer + mobile tilt
    const inputX = state.targetPointerX + state.tiltX * 0.65;
    const inputY = state.targetPointerY + state.tiltY * 0.65;
    state.pointerX += (inputX - state.pointerX) * 0.06;
    state.pointerY += (inputY - state.pointerY) * 0.06;

    const motionScale = prefersReducedMotion ? 0.15 : 1.0;

    // Scroll-driven camera depth & subtle framing shift
    const scrollZ = 12 - state.scrollProgress * 2.2;
    const scrollY = -state.scrollProgress * 1.6;
    camera.position.x += (state.pointerX * 0.65 * motionScale - camera.position.x) * 0.05;
    camera.position.y += (scrollY + state.pointerY * 0.45 * motionScale - camera.position.y) * 0.05;
    camera.position.z += (scrollZ - camera.position.z) * 0.06;
    camera.lookAt(0, scrollY * 0.4, -1.5);

    // Lighting warmth transitions across sections
    rimLight.color.lerpColors(creamColor, warmColor, state.warmth);
    rimLight.intensity = 10 + state.warmth * 11;
    goldFillLight.color.lerpColors(creamColor, goldColor, state.warmth);

    // Sculpted garnish rotation
    spiceRing.rotation.z = 0.2 + elapsed * 0.12 * motionScale + state.scrollProgress * 1.8;
    spiceRing.rotation.x = 0.45 + state.pointerY * 0.22 * motionScale;
    emberHalo.rotation.z = 0.15 - elapsed * 0.16 * motionScale - state.scrollProgress * 1.4;
    emberHalo.rotation.y = 0.5 + state.pointerX * 0.28 * motionScale;
    vesselMesh.rotation.y = elapsed * 0.22 * motionScale;
    vesselMesh.rotation.x = Math.sin(elapsed * 0.4) * 0.25 * motionScale;

    // Update instanced spice particles (zero per-frame allocations)
    for (let i = 0; i < particleCount; i++) {
      const p = particleData[i];
      p.y += p.speedY * dt * motionScale;
      if (p.y > p.halfY) p.y = -p.halfY;

      const driftX = Math.sin(elapsed * 0.6 + p.phase) * 0.25 * motionScale;
      dummy.position.set(p.x + driftX + state.pointerX * 0.25, p.y, p.z);
      dummy.rotation.set(
        elapsed * p.rotSpeed + p.phase,
        elapsed * p.rotSpeed * 0.7,
        p.phase
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      spiceInstanced.setMatrixAt(i, dummy.matrix);
    }
    spiceInstanced.instanceMatrix.needsUpdate = true;

    // Update steam shader
    steamUniforms.uTime.value = elapsed * motionScale;
    steamUniforms.uWarmth.value += (state.warmth - steamUniforms.uWarmth.value) * 0.05;

    renderer.render(scene, camera);
  }

  function startLoop() {
    if (rafId === null) {
      clock.start();
      animate();
    }
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  });

  window.addEventListener('pagehide', () => {
    stopLoop();
    spiceRingGeo.dispose();
    emberHaloGeo.dispose();
    vesselGeo.dispose();
    particleGeo.dispose();
    steamGeo.dispose();
    brassMat.dispose();
    copperMat.dispose();
    ceramicMat.dispose();
    particleMat.dispose();
    steamMat.dispose();
    renderer.dispose();
  });

  startLoop();
})();
