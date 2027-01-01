/* ==========================================================================
   Interactive 3D Rotating Gold Stage Microphone (Three.js + OBJLoader)
   - PIXEL-EXACT tracking along the EXACT wavy SVG path in window.__micTrack
   - Drives #micTrackDraw stroke-dashoffset directly to the 3D mic center!
   - Transparent WebGL overlay (alpha: true, pointer-events: none, behind copy)
   - MeshPhysicalMaterial (#D4AF37, metalness 0.92, roughness 0.22, emissive #4A3506)
   - PMREMGenerator studio reflections + warm key & moon rim lighting
   - Smooth lerp damping, 360deg+ rotation.y spin, wave-slope tilt, idle bob
   - Additive gold sparkle trail (THREE.Points w/ smooth fade) + 3 torus rings
   - CSS radial gold halo synced via GPU translate3d
   - DPR <= 2, mobile auto-scale, ResizeObserver, visibility pause, reduced-motion
   ========================================================================== */
import * as THREE from 'three';
import { OBJLoader } from './vendor/OBJLoader.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

(function initGoldMic3D() {
  const canvas = document.getElementById('mic3dCanvas');
  const haloEl = document.getElementById('mic3dGlow');
  if (!canvas) return;

  const root = document.documentElement;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReduced = reduceMQ.matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    return;
  }

  root.classList.add('has-webgl-mic');
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();

  /* Studio environment map so brushed gold genuinely gleams as it rotates */
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  pmremGenerator.compileEquirectangularShader();
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  /* Studio lighting: warm key (#FFF3CC) + moon indigo rim + blush fill */
  const keyLight = new THREE.DirectionalLight(0xFFF3CC, 3.2);
  keyLight.position.set(5, 7, 8);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xC8CBFF, 2.2);
  rimLight.position.set(-7, 4, -5);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xF5D5E0, 1.0);
  fillLight.position.set(4, -5, 5);
  scene.add(fillLight);

  const hemiLight = new THREE.HemisphereLight(0xFFF3CC, 0x210635, 0.65);
  scene.add(hemiLight);

  const micRig = new THREE.Group();
  scene.add(micRig);

  const micBody = new THREE.Group();
  micRig.add(micBody);

  /* 3 concentric pulsing translucent gold soundwave torus rings around mic head */
  const rings = [];
  const ringHeadY = 1.47;
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.TorusGeometry(0.72, 0.018, 12, 64);
    const mat = new THREE.MeshBasicMaterial({
      color: i === 1 ? 0xF3E5AB : 0xD4AF37,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.set(0, ringHeadY, 0);
    ring.rotation.x = Math.PI * 0.5 + (i - 1) * 0.12;
    ring.userData.phase = i / 3;
    micBody.add(ring);
    rings.push(ring);
  }

  /* Gold Sparkle Trail (smooth per-particle additive vertex-color fade) */
  function createSparkleTexture() {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const cx = c.getContext('2d');
    const g = cx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 248, 210, 1)');
    g.addColorStop(0.28, 'rgba(212, 175, 55, 0.92)');
    g.addColorStop(0.65, 'rgba(243, 229, 171, 0.25)');
    g.addColorStop(1, 'rgba(212, 175, 55, 0)');
    cx.fillStyle = g;
    cx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  const isInitialMobile = window.innerWidth < 768;
  const maxParticles = isInitialMobile ? 48 : 96;
  const pPositions = new Float32Array(maxParticles * 3);
  const pColors = new Float32Array(maxParticles * 3);
  const pLife = new Float32Array(maxParticles);
  const pMaxLife = new Float32Array(maxParticles);
  const pVel = new Float32Array(maxParticles * 3);

  for (let i = 0; i < maxParticles; i++) {
    pPositions[i * 3 + 1] = 100;
    pLife[i] = 0;
    pMaxLife[i] = 1;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
  const particleMat = new THREE.PointsMaterial({
    size: isInitialMobile ? 0.1 : 0.15,
    map: createSparkleTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true
  });
  const sparklePoints = new THREE.Points(particleGeo, particleMat);
  sparklePoints.frustumCulled = false;
  scene.add(sparklePoints);

  let spawnCursor = 0;
  let lastMicX = 0;
  let lastMicY = 0;
  let emitAccum = 0;

  function spawnSparkle(x, y, z, vxBias, vyBias) {
    const idx = spawnCursor % maxParticles;
    spawnCursor++;
    const i3 = idx * 3;
    pPositions[i3] = x + (Math.random() - 0.5) * 0.28;
    pPositions[i3 + 1] = y + (Math.random() - 0.5) * 0.44;
    pPositions[i3 + 2] = z + (Math.random() - 0.5) * 0.24;
    pVel[i3] = (Math.random() - 0.5) * 0.011 - vxBias * 0.1;
    pVel[i3 + 1] = (Math.random() * 0.013 + 0.003) - vyBias * 0.06;
    pVel[i3 + 2] = (Math.random() - 0.5) * 0.01;
    const life = 0.72 + Math.random() * 0.48;
    pLife[idx] = life;
    pMaxLife[idx] = life;
    pColors[i3] = 0.98;
    pColors[i3 + 1] = 0.89;
    pColors[i3 + 2] = 0.62;
  }

  /* Viewport projection helpers */
  let vpW = window.innerWidth || 1280;
  let vpH = window.innerHeight || 720;
  let halfWorldH = 3.44;
  let halfWorldW = 6.1;
  let isMobile = vpW < 768;

  function updateSize() {
    vpW = Math.max(1, window.innerWidth || 1280);
    vpH = Math.max(1, window.innerHeight || 720);
    isMobile = vpW < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(vpW, vpH, false);
    camera.aspect = vpW / vpH;
    camera.updateProjectionMatrix();

    halfWorldH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    halfWorldW = halfWorldH * camera.aspect;

    const baseScale = isMobile ? 0.2 : (vpW < 1100 ? 0.25 : 0.31);
    micBody.scale.setScalar(baseScale);
    particleMat.size = isMobile ? 0.1 : 0.15;
  }
  updateSize();

  /* Brushed Metallic Gold MeshPhysicalMaterial */
  const micMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xD4AF37,
    metalness: 0.92,
    roughness: 0.22,
    clearcoat: 0.28,
    clearcoatRoughness: 0.18,
    emissive: new THREE.Color(0x4A3506),
    emissiveIntensity: 0.42
  });

  const loader = new OBJLoader();
  let modelLoaded = false;

  function attachMicObject(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    const center = new THREE.Vector3();
    box.getCenter(center);

    obj.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) {
          child.geometry.translate(-center.x, -center.y, -center.z);
          child.geometry.computeVertexNormals();
        }
        child.material = micMaterial;
        child.castShadow = false;
        child.receiveShadow = false;
      }
    });

    micBody.add(obj);
    modelLoaded = true;
    renderSingle(performance.now());
  }

  function handleLoadFailure() {
    root.classList.remove('has-webgl-mic');
    if (window.__micTrack) window.__micTrack.setManagedBy3D(false);
    stopLoop();
  }

  async function loadMicAsync() {
    const modelUrl = 'assets/models/gold_stage_mic.obj?v=2';
    try {
      const res = await fetch(modelUrl, { priority: 'low', cache: 'force-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const objText = await res.text();
      attachMicObject(loader.parse(objText));
    } catch (err) {
      loader.load(modelUrl, attachMicObject, undefined, handleLoadFailure);
    }
  }

  loadMicAsync();

  /* Tell mic-journey.js that 3D WebGL mic owns tracking & strokeDashoffset */
  if (window.__micTrack) {
    window.__micTrack.setManagedBy3D(true);
  }

  let currentDocY = 180;
  let lastTime = performance.now();
  let rafId = null;
  let tabVisible = !document.hidden;
  let contextLost = false;

  function computeTargetDocY() {
    const track = window.__micTrack;
    if (!track) return 180;
    const mainEl = track.getMain();
    const scrollY = window.scrollY || 0;
    const mainTop = mainEl.getBoundingClientRect().top + scrollY;
    const mainH = track.getMainHeight();
    const startY = track.getStartY();
    const endY = track.getEndY();

    const maxScroll = Math.max(1, mainH - vpH);
    const p = THREE.MathUtils.clamp((scrollY - mainTop) / maxScroll, 0, 1);

    /* Anchor glides smoothly from upper viewport (0.25) -> lower viewport (0.76) */
    const anchorY = THREE.MathUtils.lerp(0.25, 0.76, p) * vpH;
    return THREE.MathUtils.clamp((scrollY - mainTop) + anchorY, startY, endY);
  }

  function screenToWorld(sx, sy) {
    const ndcX = (sx / vpW) * 2 - 1;
    const ndcY = -(sy / vpH) * 2 + 1;
    return {
      x: ndcX * halfWorldW,
      y: ndcY * halfWorldH
    };
  }

  function syncHalo(sx, sy) {
    if (!haloEl) return;
    haloEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0)';
  }

  /* Sync initial position immediately to line */
  currentDocY = computeTargetDocY();

  function renderSingle(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    const timeSec = now * 0.001;

    const track = window.__micTrack;
    if (!track) {
      renderer.render(scene, camera);
      return;
    }

    const mainRect = track.getMain().getBoundingClientRect();
    const startY = track.getStartY();
    const endY = track.getEndY();

    if (prefersReduced) {
      const pt = track.getPointAtDocY(startY + 40);
      track.setDrawDist(track.getTotalLength());
      const sx = mainRect.left + pt.x;
      const sy = mainRect.top + pt.y;
      const w = screenToWorld(sx, sy);
      micRig.position.set(w.x, w.y, 0);
      micBody.rotation.set(0.12, 0.5, -0.14);
      rings.forEach((ring, i) => {
        ring.scale.setScalar(0.95 + i * 0.34);
        ring.material.opacity = 0.22 - i * 0.05;
      });
      sparklePoints.visible = false;
      syncHalo(sx, sy);
      renderer.render(scene, camera);
      return;
    }

    sparklePoints.visible = true;

    /* Silky exponential damping along exact SVG docY (0.0px drift from curve!) */
    const targetDocY = computeTargetDocY();
    const lerpAmt = 1 - Math.exp(-dt * 8.5);
    currentDocY += (targetDocY - currentDocY) * lerpAmt;

    const pt = track.getPointAtDocY(currentDocY);
    /* Self-drawing gold SVG line ends EXACTLY at the center of the 3D mic */
    track.setDrawDist(pt.dist);

    const sx = mainRect.left + pt.x;
    const sy = mainRect.top + pt.y;
    const world = screenToWorld(sx, sy);

    /* Subtle idle vertical float (kept tiny so mic stays locked visually onto line) */
    const progress = THREE.MathUtils.clamp((currentDocY - startY) / Math.max(1, endY - startY), 0, 1);
    const moveDx = world.x - lastMicX;
    const moveDy = world.y - lastMicY;
    lastMicX = world.x;
    lastMicY = world.y;

    micRig.position.set(world.x, world.y, 0);

    /* Continuous 360deg+ spin + subtle slope-following Z tilt + light-catching X pitch */
    const idleSpin = Math.sin(timeSec * 0.7) * 0.16;
    const rotY = progress * Math.PI * 5.0 + idleSpin;
    const rotZ = THREE.MathUtils.clamp(-pt.slope * 0.42, -0.38, 0.38);
    const rotX = 0.08 + Math.sin(progress * Math.PI * 2.5) * 0.14;
    micBody.rotation.set(rotX, rotY, rotZ);

    /* Pulse 3 subtle concentric gold soundwave rings outward from mic head */
    for (let i = 0; i < rings.length; i++) {
      const ring = rings[i];
      const cycle = (timeSec * 0.55 + ring.userData.phase) % 1;
      const scale = 0.88 + cycle * 0.96;
      ring.scale.set(scale, scale, 1);
      ring.material.opacity = (1 - cycle) * (1 - cycle * 0.4) * 0.34;
    }

    /* Emit sparkle trail behind mic */
    const speed = Math.hypot(moveDx, moveDy);
    emitAccum += dt * (speed > 0.01 ? 46 : 9);
    while (emitAccum >= 1) {
      emitAccum -= 1;
      spawnSparkle(world.x, world.y, 0, moveDx, moveDy);
    }

    const posArr = particleGeo.attributes.position.array;
    const colArr = particleGeo.attributes.color.array;
    for (let i = 0; i < maxParticles; i++) {
      if (pLife[i] <= 0) continue;
      pLife[i] -= dt * 0.8;
      const i3 = i * 3;
      if (pLife[i] <= 0) {
        posArr[i3 + 1] = 100;
        colArr[i3] = 0;
        colArr[i3 + 1] = 0;
        colArr[i3 + 2] = 0;
      } else {
        posArr[i3] += pVel[i3];
        posArr[i3 + 1] += pVel[i3 + 1];
        posArr[i3 + 2] += pVel[i3 + 2];
        const fade = Math.max(0, pLife[i] / pMaxLife[i]);
        const curve = fade * fade;
        colArr[i3] = 0.98 * curve;
        colArr[i3 + 1] = (0.72 + 0.17 * fade) * curve;
        colArr[i3 + 2] = (0.22 + 0.40 * fade) * curve;
      }
    }
    particleGeo.attributes.position.needsUpdate = true;
    particleGeo.attributes.color.needsUpdate = true;

    syncHalo(sx, sy);
    renderer.render(scene, camera);
  }

  function loop(now) {
    rafId = null;
    if (!tabVisible || contextLost || prefersReduced) return;
    renderSingle(now);
    rafId = window.requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId !== null || !tabVisible || contextLost || prefersReduced) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.__onMicTrackRebuild = () => {
    if (modelLoaded) renderSingle(performance.now());
  };

  window.addEventListener('scroll', () => {
    if (prefersReduced && modelLoaded) renderSingle(performance.now());
  }, { passive: true });

  let resizeTimer = null;
  function scheduleResize() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      updateSize();
      renderSingle(performance.now());
    }, 80);
  }
  window.addEventListener('resize', scheduleResize, { passive: true });

  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(scheduleResize);
    ro.observe(document.documentElement);
  }

  document.addEventListener('visibilitychange', () => {
    tabVisible = !document.hidden;
    if (tabVisible) startLoop();
    else stopLoop();
  });

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    contextLost = true;
    stopLoop();
    root.classList.remove('has-webgl-mic');
    if (window.__micTrack) window.__micTrack.setManagedBy3D(false);
  });

  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    root.classList.add('has-webgl-mic');
    if (window.__micTrack) window.__micTrack.setManagedBy3D(true);
    startLoop();
  });

  function onReduceChange(e) {
    prefersReduced = e.matches;
    if (prefersReduced) {
      stopLoop();
      renderSingle(performance.now());
    } else {
      startLoop();
    }
  }
  if (typeof reduceMQ.addEventListener === 'function') {
    reduceMQ.addEventListener('change', onReduceChange);
  } else if (typeof reduceMQ.addListener === 'function') {
    reduceMQ.addListener(onReduceChange);
  }

  renderSingle(performance.now());
  if (!prefersReduced) startLoop();
})();
