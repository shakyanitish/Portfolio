// The one 3D scene: the illustration of Nitish, raised into relief.
import { CanvasTexture, Clock, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, SRGBColorSpace, TextureLoader, WebGLRenderer, MathUtils } from 'three';

const W = 6, H = W * (1295 / 1215);
const PUPIL = { u: 503 / 1215, v: 503 / 1295 }; // where the camera ends up
const still = matchMedia('(prefers-reduced-motion: reduce)');

const vertexShader = /* glsl */ `
  uniform sampler2D depth;
  uniform float time;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.z += texture2D(depth, uv).a * 0.7;                              // relief from the silhouette
    p.x += sin(time * 0.7) * 0.035 * smoothstep(0.35, 0.9, uv.y);     // head sways
    p.y += sin(time * 1.4) * 0.022 * smoothstep(0.1, 0.5, uv.y);      // breathing
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const fragmentShader = /* glsl */ `
  uniform sampler2D map;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(map, vUv);
    if (c.a < 0.05) discard;
    c.rgb *= mix(0.88, 1.0, smoothstep(0.0, 0.75, vUv.x));            // a little shade on the left
    gl_FragColor = c;
    #include <colorspace_fragment>
  }`;

export async function createHero(canvas, state) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));

  const map = await new TextureLoader().loadAsync('../man.webp');
  map.colorSpace = SRGBColorSpace;
  // a tiny copy of the picture, smoothly upscaled by the GPU, is a blurred depth map for free
  const small = Object.assign(document.createElement('canvas'), { width: 40, height: 43 });
  small.getContext('2d').drawImage(map.image, 0, 0, 40, 43);
  const depth = new CanvasTexture(small);

  const material = new ShaderMaterial({ uniforms: { map: { value: map }, depth: { value: depth }, time: { value: 0 } }, vertexShader, fragmentShader, transparent: true });
  const geometry = new PlaneGeometry(W, H, 96, 96);
  const man = new Mesh(geometry, material);
  const scene = new Scene().add(man);
  const camera = new PerspectiveCamera(30, 1, 0.05, 100);
  const tan = Math.tan(MathUtils.degToRad(15));
  let distance = 20;

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const tall = Math.max(H / 0.8, W / camera.aspect);
    distance = tall / (2 * tan);
    man.position.y = -tall / 2 + H / 2 - 0.3; // shoulders sit on the bottom edge
    man.position.x = camera.aspect > 1.1 ? tall * camera.aspect * 0.23 : 0; // wide screens: words left, him right
  };
  resize();
  addEventListener('resize', resize);

  const pointer = { x: 0, y: 0 };
  const move = (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5; };
  addEventListener('pointermove', move);

  const clock = new Clock();
  let p = 0, lean = 0;
  const draw = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    p = MathUtils.damp(p, state.progress, 8, dt);
    lean = MathUtils.damp(lean, still.matches ? 0 : pointer.x, 3, dt);
    if (!still.matches) material.uniforms.time.value += dt;
    const k = MathUtils.smootherstep(p, 0, 1);
    const x = man.position.x + (PUPIL.u - 0.5) * W, y = man.position.y + (0.5 - PUPIL.v) * H;
    camera.position.set(x * k + lean * 2.4 * (1 - k), y * k, MathUtils.lerp(distance, 1.3, k));
    camera.lookAt(x * k, y * k, 0);
    renderer.render(scene, camera);
  };
  const seen = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? draw : null));
  seen.observe(canvas);

  return {
    destroy() {
      seen.disconnect();
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      renderer.setAnimationLoop(null);
      [map, depth, geometry, material, renderer].forEach((o) => o.dispose());
    },
  };
}
