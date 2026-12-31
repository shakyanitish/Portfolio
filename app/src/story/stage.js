// True 3D stage ported from E:\sen-3d-resume\web\src\scene\Scene.tsx + Env.tsx.
// Loads ./models/me.glb (with baked manAction + CameraAction @24fps), focus-1..5 anchors,
// HDRI lighting (./textures/env.hdr), orbiting mouse parallax, and 3D eye tracking.
import {
  ACESFilmicToneMapping,
  AnimationMixer,
  Clock,
  DirectionalLight,
  EquirectangularReflectionMapping,
  Euler,
  Group,
  HemisphereLight,
  MathUtils,
  PerspectiveCamera,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { FOCUS_POINTS } from '../data/focusPoints.js';

const POINTS = FOCUS_POINTS;
const M = POINTS.length;
const FRAMES_PER_NODE = 50;
const RESUME_FRAMES = M * FRAMES_PER_NODE;
const WORKS_ENTRANCE = 50;
const FPS = 24;
const NODE_LINE = 0.3;

const MODEL_CFG = {
  posX: 0,
  posY: 0.4,
  posZ: -0.7,
  scale: 2.25,
  rotationY: 0,
};

const CAM_CFG = {
  damping: 0.1,
  dwell: 0.35,
  parallax: 4,
  parallaxEase: 0.1,
  mobilePullback: 1.2,
  mobileTimelineShift: 0.12,
};

const EYE_CFG = {
  enabled: true,
  gain: 3,
  maxYaw: 15,
  maxPitch: 8,
  invertX: false,
  invertY: false,
  smooth: 0.44,
  crossEye: 45,
  crossRadius: 0.25,
};

export async function createStage(canvas, state) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;

  const scene = new Scene();
  const camera = new PerspectiveCamera(24, 1, 0.05, 500);

  // Lighting setup matching sen-3d-resume (HDRI IBL + hemisphere + key + fill)
  const hemi = new HemisphereLight('#ffffff', '#404040', 1.15);
  const key = new DirectionalLight('#ffd9c6', 2.35);
  key.position.set(5, 8, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const fill = new DirectionalLight('#9fc6ff', 2.25);
  fill.position.set(-5, 4, -4);
  scene.add(hemi, key, fill);

  const gltfLoader = new GLTFLoader();
  const rgbeLoader = new RGBELoader();

  const [gltf, envTex] = await Promise.all([
    gltfLoader.loadAsync('./models/me.glb'),
    rgbeLoader.loadAsync('./textures/env.hdr').catch(() => null),
  ]);

  if (envTex) {
    envTex.mapping = EquirectangularReflectionMapping;
    scene.environment = envTex;
    scene.environmentIntensity = 0.85;
  }

  // Group transform matching Scene.tsx Man2
  const root = new Group();
  root.position.set(MODEL_CFG.posX, MODEL_CFG.posY, MODEL_CFG.posZ);
  root.rotation.set(0, MathUtils.degToRad(MODEL_CFG.rotationY), 0);
  root.scale.setScalar(MODEL_CFG.scale);
  root.add(gltf.scene);
  scene.add(root);

  // Collect eyes, focus anchor nodes, and baked GLB camera
  const eyes = [];
  const pmap = {};
  let startPoint = null;
  let glbCam = null;
  let focusNode = null;

  gltf.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
    if (o.isCamera) glbCam = o;
    if (o.name === 'focus-start' || o.name === 'focus-0') startPoint = o;
    if (o.name === 'focus-works') focusNode = o;
    if (POINTS.includes(o.name)) pmap[o.name] = o;
    if (/eye/i.test(o.name)) {
      if (o.isMesh) {
        o.geometry.computeVertexNormals();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          m.flatShading = false;
          m.needsUpdate = true;
        });
      }
      eyes.push({ obj: o, base: o.quaternion.clone(), x: o.position.x, sx: 0 });
    }
  });

  if (eyes.length > 1) {
    const xs = eyes.map((e) => e.x);
    const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
    eyes.forEach((e) => {
      e.sx = e.x < mid ? -1 : 1;
    });
  }

  const points = POINTS.map((n) => pmap[n] || null);
  const worksFocus = focusNode || points[points.length - 1] || null;
  const startFocus = startPoint || points[0] || null;

  // Total frames from CameraAction clip (or longest clip)
  const clips = gltf.animations || [];
  const camClip = clips.find((c) => c.name === 'CameraAction');
  const mainClip = camClip || (clips.length ? clips.reduce((a, b) => (b.duration > a.duration ? b : a)) : null);
  const totalFrames = mainClip ? Math.round(mainClip.duration * FPS) : RESUME_FRAMES + 2 * WORKS_ENTRANCE;

  // AnimationMixer: scrub every clip in sync via act.time = frame / FPS
  const mixer = new AnimationMixer(gltf.scene);
  const actions = clips.map((clip) => {
    const action = mixer.clipAction(clip);
    action.play();
    action.paused = true;
    return { action, duration: clip.duration };
  });

  const resize = () => {
    const w = canvas.clientWidth || innerWidth;
    const h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  const mouse = { x: 0, y: 0 };
  const smouse = { x: 0, y: 0 };
  const onMove = (e) => {
    mouse.x = (e.clientX / innerWidth) * 2 - 1;
    mouse.y = -((e.clientY / innerHeight) * 2 - 1);
  };
  addEventListener('pointermove', onMove, { passive: true });

  const isMobile = matchMedia('(pointer: coarse)').matches || innerWidth <= 640;

  let anchorEls = null;
  let galleryEl = null;
  let frameSmooth = 0;

  const focusPos = new Vector3(0, 1.3, 0);
  const posA = new Vector3();
  const posB = new Vector3();
  const camPos = new Vector3();
  const camQuat = new Quaternion();
  const camScl = new Vector3();
  const paraEuler = new Euler(0, 0, 0, 'YXZ');
  const paraQuat = new Quaternion();
  const tmpVec = new Vector3();
  const tmpEuler = new Euler(0, 0, 0, 'YXZ');
  const tmpQuat = new Quaternion();
  const desiredQuat = new Quaternion();

  const clock = new Clock();
  let running = true;

  const dwell = (t) => {
    const d = MathUtils.clamp(CAM_CFG.dwell, 0, 0.49);
    if (d <= 0) return t;
    if (t < d) return 0;
    if (t > 1 - d) return 1;
    return MathUtils.smoothstep((t - d) / (1 - 2 * d), 0, 1);
  };

  const draw = () => {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const a = 1 - Math.pow(CAM_CFG.damping, dt);

    // 1) Compute continuous scroll index s from résumé timeline anchors
    if (!anchorEls) {
      anchorEls = POINTS.map((n) => document.querySelector(`[data-point="${n}"]`));
    }

    let sTarget = MathUtils.clamp(frameSmooth / FRAMES_PER_NODE - 1, -1, M - 1);
    if (anchorEls.length === M && anchorEls.every(Boolean)) {
      const refLine = scrollY + innerHeight * NODE_LINE;
      const tops = anchorEls.map((el) => el.getBoundingClientRect().top + scrollY);
      if (refLine <= tops[0]) {
        const heroScroll = Math.max(1, tops[0] - innerHeight * NODE_LINE);
        sTarget = -1 + dwell(MathUtils.clamp(scrollY / heroScroll, 0, 1));
      } else if (refLine >= tops[M - 1]) {
        sTarget = M - 1;
      } else {
        for (let i = 0; i < M - 1; i++) {
          if (refLine <= tops[i + 1]) {
            const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i]);
            sTarget = i + dwell(t);
            break;
          }
        }
      }
    }

    // 2) Compute target frame across résumé + works gallery
    let frameTarget = MathUtils.clamp((sTarget + 1) * FRAMES_PER_NODE, 0, RESUME_FRAMES);
    let inWorks = false;
    if (!galleryEl) galleryEl = document.querySelector('.wk-gallery');
    if (galleryEl) {
      const ih = innerHeight;
      const rectTop = galleryEl.getBoundingClientRect().top;
      const range = Math.max(0, galleryEl.offsetHeight - ih);
      if (rectTop < ih) {
        inWorks = true;
        const entranceEnd = Math.min(RESUME_FRAMES + WORKS_ENTRANCE, totalFrames);
        if (rectTop > 0) {
          const pA = MathUtils.clamp(1 - rectTop / ih, 0, 1);
          frameTarget = RESUME_FRAMES + (entranceEnd - RESUME_FRAMES) * pA;
        } else {
          const scrolled = MathUtils.clamp(-rectTop, 0, range);
          const pB = MathUtils.clamp(scrolled / innerWidth, 0, 1);
          frameTarget = entranceEnd + (totalFrames - entranceEnd) * pB;
        }
      }
    }

    const smoothOff = MathUtils.smoothstep(frameTarget, RESUME_FRAMES, RESUME_FRAMES + WORKS_ENTRANCE);
    const aEff = MathUtils.lerp(a, 1, smoothOff);
    frameSmooth += (frameTarget - frameSmooth) * aEff;
    const frame = frameSmooth;
    if (state) state.progress = MathUtils.clamp(frame / Math.max(1, totalFrames), 0, 1);

    // 3) Scrub all GLB animations to current frame
    if (actions.length) {
      const t = frame / FPS;
      for (const { action, duration } of actions) {
        action.time = Math.min(t, duration);
      }
      mixer.update(0);
    }

    // 4) Update active focus world position
    const s = MathUtils.clamp(frame / FRAMES_PER_NODE - 1, -1, M - 1);
    if (inWorks && worksFocus) {
      worksFocus.getWorldPosition(focusPos);
    } else if (s < 0 && startFocus && points[0]) {
      startFocus.getWorldPosition(posA);
      points[0].getWorldPosition(posB);
      focusPos.lerpVectors(posA, posB, MathUtils.clamp(s + 1, 0, 1));
    } else {
      const sc = MathUtils.clamp(s, 0, M - 1);
      const iA = Math.floor(sc);
      const iB = Math.min(iA + 1, M - 1);
      if (points[iA] && points[iB]) {
        points[iA].getWorldPosition(posA);
        points[iB].getWorldPosition(posB);
        focusPos.lerpVectors(posA, posB, sc - iA);
      }
    }

    // 5) Copy GLB camera transform and orbit around focusPos with mouse parallax
    if (glbCam) {
      glbCam.updateWorldMatrix(true, false);
      glbCam.matrixWorld.decompose(camPos, camQuat, camScl);
      const me = 1 - Math.pow(CAM_CFG.parallaxEase, dt);
      smouse.x += (mouse.x - smouse.x) * me;
      smouse.y += (mouse.y - smouse.y) * me;
      const ax = MathUtils.degToRad(CAM_CFG.parallax);
      paraEuler.set(-smouse.y * ax, -smouse.x * ax, 0);
      paraQuat.setFromEuler(paraEuler);

      tmpVec.copy(camPos).sub(focusPos).applyQuaternion(paraQuat);
      if (isMobile) tmpVec.multiplyScalar(CAM_CFG.mobilePullback);
      tmpVec.add(focusPos);
      camera.position.copy(tmpVec);
      camera.quaternion.multiplyQuaternions(paraQuat, camQuat);

      if (isMobile && CAM_CFG.mobileTimelineShift !== 0) {
        const tlWeight = MathUtils.smoothstep(s, -0.8, 0.3) * (1 - smoothOff);
        if (tlWeight > 0) {
          const dist = camera.position.distanceTo(focusPos);
          camera.translateX(-dist * CAM_CFG.mobileTimelineShift * tlWeight);
        }
      }

      if (camera.fov !== glbCam.fov) {
        camera.fov = glbCam.fov;
        camera.updateProjectionMatrix();
      }
    }

    // 6) Separate 3D eye tracking + cross-eye convergence (desktop only)
    if (EYE_CFG.enabled && eyes.length > 0 && !isMobile) {
      const sx = EYE_CFG.invertX ? -1 : 1;
      const sy = EYE_CFG.invertY ? -1 : 1;
      let ax = 0;
      let ay = 0;
      for (const e of eyes) {
        e.obj.getWorldPosition(tmpVec).project(camera);
        ax += tmpVec.x;
        ay += tmpVec.y;
      }
      ax /= eyes.length;
      ay /= eyes.length;

      const mx = mouse.x - ax;
      const my = mouse.y - ay;
      const yawBase = sx * mx * MathUtils.degToRad(EYE_CFG.maxYaw) * EYE_CFG.gain;
      const pitch = sy * -my * MathUtils.degToRad(EYE_CFG.maxPitch) * EYE_CFG.gain;
      const dist = Math.hypot(mx, my);
      const convWeight = MathUtils.clamp(1 - dist / EYE_CFG.crossRadius, 0, 1);
      const convRad = MathUtils.degToRad(EYE_CFG.crossEye) * convWeight;

      for (const e of eyes) {
        const yaw = yawBase - e.sx * convRad;
        tmpEuler.set(pitch, yaw, 0);
        tmpQuat.setFromEuler(tmpEuler);
        desiredQuat.copy(tmpQuat).multiply(e.base);
        e.obj.quaternion.slerp(desiredQuat, EYE_CFG.smooth);
      }
    }

    renderer.render(scene, camera);
  };

  const onVisibility = () => {
    if (document.hidden) renderer.setAnimationLoop(null);
    else if (running) renderer.setAnimationLoop(draw);
  };
  document.addEventListener('visibilitychange', onVisibility);
  renderer.setAnimationLoop(draw);

  return {
    destroy() {
      running = false;
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.setAnimationLoop(null);
      mixer.stopAllAction();
      if (envTex) envTex.dispose();
      renderer.dispose();
    },
  };
}
