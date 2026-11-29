'use client'; // required in Next.js App Router (harmless in Vite)

/**
 * MirageWorkSection.tsx — single-file 3D exhibition carousel.
 * Deps: npm i three @react-three/fiber @react-three/drei gsap
 *       npm i -D @types/three
 * Usage: <MirageWorkSection /> (sticky exhibition with a CSS-module HUD)
 */
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MutableRefObject } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { PROJECTS } from '@/data/projects';
import styles from './MirageWorkSection.module.css';

/* ───────────────────────── 1. PROJECT DATA (edit me) ───────────────────────── */
type Project = { id: number; title: string; category: string; imageTextureUrl: string; link: string };

const projects: Project[] = [
  { id: 1, title: PROJECTS[0].title, category: PROJECTS[0].category, imageTextureUrl: '/images/projects/trading_journal.mp4', link: 'https://trading-journal-app-yikf.onrender.com/' },
  { id: 2, title: PROJECTS[1].title, category: PROJECTS[1].category, imageTextureUrl: '/images/projects/juhi-eye-care.mp4', link: 'https://www.behance.net/gallery/242174493/Eye-Surgeon-Website-Admin-System-UI-Design' },
  { id: 3, title: PROJECTS[2].title, category: PROJECTS[2].category, imageTextureUrl: '/images/projects/ginlo_project.mp4', link: 'https://www.behance.net/gallery/243572279/GINLO-A-Behavior-First-Finance-App-(UX-Case-Study)' },
  { id: 4, title: 'Parallel', category: 'App for Couple', imageTextureUrl: '/images/projects/parallel_project.mp4', link: 'https://meetparallel.app/' },
  { id: 5, title: 'DesignHub', category: 'Centralized Ecosystem for Designers', imageTextureUrl: '/images/projects/designhub.mp4', link: 'https://www.behance.net/gallery/248446171/The-Design-Hub-A-Centralized-Ecosystem-for-Designers' },
  { id: 6, title: 'Skinora', category: 'Budget first skincare assistant', imageTextureUrl: '/images/projects/skinora.mp4', link: 'https://www.behance.net/gallery/248449999/Skinora-Budget-First-Skincare-Assistant' },
];

/* ───────────────────────── 2. SHARED TYPES / CONSTANTS ───────────────────────── */
type Nav = { target: number; rot: number; vel: number }; // target = wanted index, rot = damped rendered index
type Slot = { d: number; focus: number; vis: number };   // d = signed distance from center in items

const N = projects.length;
const wrap = (i: number) => ((i % N) + N) % N;
const STEP = 0.9;    // radians between neighbouring screens; leaves a visible gap at the enlarged screen width
const RADIUS = 9;    // arc radius
const SCREEN_W = 7.2, SCREEN_H = 4.05;
const COLS = 180, ROWS = 101; // ~18k particles per screen
const BASE_Z = 12.5;
const LOOK_AT = new THREE.Vector3(0, 0.1, 0);

/* ───────────────────────── 3. LANDSCAPE BACKDROP ───────────────────────── */
function LandscapeBackdrop() {
  const texture = useTexture('/_next/image?url=%2Fimages%2Fwork-landscape.png&w=1200&q=75');
  const { size } = useThree();
  useMemo(() => { texture.colorSpace = THREE.SRGBColorSpace; }, [texture]);
  return (
    <mesh position={[0, size.width <= 600 ? -5.7 : -4.2, -8]}>
      <planeGeometry args={[30, 19.48]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ───────────────────────── 4. SCREEN + PARTICLES ───────────────────────── */
const vertexShader = /* glsl */ `
  uniform sampler2D uTex;
  uniform float uTime, uSize, uPixelRatio, uStrength, uOpacity;
  uniform vec2 uMouse;
  attribute vec2 aUv;
  attribute float aSeed;
  varying vec3 vColor; varying float vAlpha;
  void main() {
    vec3 col = texture2D(uTex, aUv).rgb;
    float lum = dot(col, vec3(.299, .587, .114));
    vec3 p = position;
    // idle shimmer
    float t = uTime * .4 + aSeed * 6.2831;
    p.x += sin(t * 1.3 + p.y * 1.7) * .025;
    p.y += cos(t + p.x * 1.9) * .025;
    p.z  = .05 + sin(t * .8) * .04 + lum * .15;
    // pointer: repulsion + swirl
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    float f = (1. - smoothstep(0., 1.25, dist)) * uStrength;
    vec2 dir = d / (dist + 1e-3);
    vec2 swirl = vec2(-dir.y, dir.x);
    p.xy += (dir * 1.25 + swirl * .85 * sin(aSeed * 6.2831 + uTime * 2.)) * f;
    p.z  += f * (.9 + aSeed * 1.1);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (1. + f * 1.4) * (10. / -mv.z);
    vColor = col + f * .45;
    vAlpha = (.025 + lum * .09) * uOpacity * (1. + f * 2.);
  }`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor; varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - .5);
    if (r > .5) discard;
    gl_FragColor = vec4(vColor, (1. - smoothstep(.1, .5, r)) * vAlpha);
    #include <colorspace_fragment>
  }`;

function ScreenItem({ project, slot, go }: { project: Project; slot: Slot; go: (dir: number) => void }) {
  const tex = useMemo(() => {
    if (project.imageTextureUrl.endsWith('.mp4')) {
      const video = document.createElement('video');
      video.dataset.src = project.imageTextureUrl;
      video.crossOrigin = 'anonymous';
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'none';
      return new THREE.VideoTexture(video);
    }
    return new THREE.TextureLoader().load(project.imageTextureUrl);
  }, [project.imageTextureUrl]);
  useEffect(() => {
    if (!(tex instanceof THREE.VideoTexture)) return;
    const video = tex.image as HTMLVideoElement;
    return () => { video.pause(); video.removeAttribute('src'); video.load(); tex.dispose(); };
  }, [tex]);
  useEffect(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.needsUpdate = true; }, [tex]);

  const plane = useRef<THREE.Mesh>(null!);
  const mat = useRef<THREE.MeshBasicMaterial>(null!);
  const hover = useRef(false);
  const videoPlaying = useRef(false);
  const mouseTarget = useRef(new THREE.Vector2(99, 99));
  const strength = useRef(0);

  const geometry = useMemo(() => {
    const count = COLS * ROWS;
    const pos = new Float32Array(count * 3), uv = new Float32Array(count * 2), seed = new Float32Array(count);
    let k = 0;
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++, k++) {
      const u = (i + Math.random()) / COLS, v = (j + Math.random()) / ROWS; // jitter = stippled look
      pos.set([(u - 0.5) * SCREEN_W, (v - 0.5) * SCREEN_H, 0], k * 3);
      uv.set([u, v], k * 2);
      seed[k] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aUv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    return g;
  }, []);

  const uniforms = useMemo(() => ({
    uTex: { value: tex }, uTime: { value: 0 }, uSize: { value: 1.8 },
    uPixelRatio: { value: Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 2) },
    uStrength: { value: 0 }, uOpacity: { value: 1 }, uMouse: { value: new THREE.Vector2(99, 99) },
  }), [tex]);

  useFrame(({ clock }, dt) => {
    uniforms.uTime.value = clock.elapsedTime;
    // lerped pointer = fluid trail; damped strength = particles settle back after hover ends
    uniforms.uMouse.value.lerp(mouseTarget.current, 1 - Math.exp(-dt * 12));
    strength.current = THREE.MathUtils.damp(strength.current, hover.current && slot.focus > 0.9 ? 1 : 0, 5, dt);
    uniforms.uStrength.value = strength.current;
    uniforms.uOpacity.value = slot.vis * (0.35 + 0.65 * slot.focus);
    mat.current.color.setScalar((0.25 + 0.75 * slot.focus) * slot.vis); // dim side screens

    if (tex instanceof THREE.VideoTexture) {
      const video = tex.image as HTMLVideoElement;
      if (slot.focus > 0.9 && !videoPlaying.current) {
        if (!video.src && video.dataset.src) {
          video.src = video.dataset.src;
          video.load();
        }
        videoPlaying.current = true;
        void video.play().catch(() => { videoPlaying.current = false; });
      } else if (slot.focus <= 0.9 && videoPlaying.current) {
        video.pause();
        videoPlaying.current = false;
      }
    }
  });

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const local = plane.current.worldToLocal(e.point.clone());
    mouseTarget.current.set(local.x, local.y);
    hover.current = true;
  };
  const onOut = () => { hover.current = false; mouseTarget.current.set(99, 99); document.body.style.cursor = ''; };
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // was a drag
    if (slot.focus < 0.5) {
      go(Math.sign(slot.d));
      return;
    }

    if (project.link) window.open(project.link, '_blank', 'noopener,noreferrer');
  };

  return (
    <group>
      <mesh position={[0, 0, -0.06]}><boxGeometry args={[SCREEN_W + 0.2, SCREEN_H + 0.2, 0.08]} /><meshStandardMaterial color="#101114" roughness={0.6} /></mesh>
      <mesh position={[0, -SCREEN_H / 2 - 1.6, -0.1]}><boxGeometry args={[0.18, 3.2, 0.18]} /><meshStandardMaterial color="#0d0e10" roughness={0.9} /></mesh>
      <mesh ref={plane} onPointerMove={onMove} onPointerOver={() => { document.body.style.cursor = 'pointer'; }} onPointerOut={onOut} onClick={onClick}>
        <planeGeometry args={[SCREEN_W, SCREEN_H]} />
        <meshBasicMaterial ref={mat} map={tex} toneMapped={false} />
      </mesh>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

/* ───────────────────────── 5. CAROUSEL ───────────────────────── */
// d = wrap(i - rot); theta = d*STEP; pos = (sinθ·R, 0, R−cosθ·R); rotation.y = −θ; active = mod(round(target), N)
function ScreensCarousel({ nav, onActiveChange, go }: { nav: MutableRefObject<Nav>; onActiveChange: (i: number) => void; go: (dir: number) => void }) {
  const { size } = useThree();
  const isMobile = size.width <= 600;
  const groups = useRef<(THREE.Group | null)[]>([]);
  const slots = useRef<Slot[]>(projects.map(() => ({ d: 0, focus: 0, vis: 0 })));
  const lastActive = useRef(-1);

  useFrame((_, dt) => {
    const n = nav.current, prev = n.rot;
    n.rot = THREE.MathUtils.damp(prev, n.target, 4.5, dt);
    n.vel = (n.rot - prev) / Math.max(dt, 1e-4);

    const active = wrap(Math.round(n.target));
    if (active !== lastActive.current) { lastActive.current = active; onActiveChange(active); }

    projects.forEach((_, i) => {
      let d = (((i - n.rot) % N) + N) % N;
      if (d > N / 2) d -= N; // shortest way round the ring
      const theta = d * STEP, radius = isMobile ? 6.5 : RADIUS, g = groups.current[i], s = slots.current[i];
      if (!g) return;
      g.scale.setScalar(isMobile ? 0.8 : 1);
      const a = Math.abs(d);
      s.d = d;
      s.focus = 1 - THREE.MathUtils.smoothstep(a, 0, 1);
      s.vis = 1 - THREE.MathUtils.smoothstep(a, 1, 2);
      g.visible = s.vis > 0.01;
      g.position.set(Math.sin(theta) * radius, 0, radius - Math.cos(theta) * radius);
      g.rotation.y = -theta;
    });
  });

  return (
    <>
      {projects.map((p, i) => (
        <group key={p.id} ref={(el) => { groups.current[i] = el; }}>
          <ScreenItem project={p} slot={slots.current[i]} go={go} />
        </group>
      ))}
    </>
  );
}

/* ───────────────────────── 6. SCENE (camera, fog, lights) ───────────────────────── */
function CameraRig({ nav }: { nav: MutableRefObject<Nav> }) {
  const { camera, pointer, size } = useThree();
  useEffect(() => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    if (size.width <= 600) {
      const aspect = size.width / size.height;
      const targetWidth = SCREEN_W * 0.8;
      const distance = BASE_Z - 0.8;
      camera.fov = Math.max(42, THREE.MathUtils.radToDeg(2 * Math.atan(targetWidth / (2 * distance * aspect))));
    } else {
      camera.fov = 42;
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  useFrame((_, dt) => {
    const push = Math.min(Math.abs(nav.current.vel), 3) * 0.35; // cinematic push while swinging
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.6, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.9 + pointer.y * 0.3, 3, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, BASE_Z - push, 4, dt);
    camera.lookAt(LOOK_AT);
  });
  return null;
}

function ExhibitionScene({ nav, children }: { nav: MutableRefObject<Nav>; children: React.ReactNode }) {
  return (
    <>
      <color attach="background" args={['#ffffff']} />
      <fogExp2 attach="fog" args={['#ffffff', 0.01]} />
      <ambientLight intensity={0.35} />
      <spotLight position={[0, 8, 10]} angle={0.42} penumbra={0.85} intensity={220} color="#f2f5ff" />
      <directionalLight position={[-14, 4, 4]} intensity={1.2} color="#fff0dc" />
      <CameraRig nav={nav} />
      <LandscapeBackdrop />
      {children}
    </>
  );
}

/* ───────────────────────── 7. MAIN SECTION + HUD ───────────────────────── */
export default function MirageWorkSection() {
  const runway = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const nav = useRef<Nav>({ target: 0, rot: 0, vel: 0 });
  const drag = useRef<{ x: number; t: number } | null>(null);
  const snapTimer = useRef<ReturnType<typeof setTimeout>>();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const snap = () => { nav.current.target = Math.round(nav.current.target); };
  const go = useCallback((dir: number) => {
    const target = Math.round(nav.current.target) + dir;
    nav.current.target = target;
    scrollRunwayToIndex(runway.current, wrap(target), N);
  }, []);

  const down = (e: React.PointerEvent) => { drag.current = { x: e.clientX, t: nav.current.target }; };
  const move = (e: React.PointerEvent) => { if (drag.current) nav.current.target = drag.current.t - (e.clientX - drag.current.x) * 0.006; };
  const up = () => {
    if (drag.current) {
      drag.current = null;
      snap();
      scrollRunwayToIndex(runway.current, wrap(Math.round(nav.current.target)), N);
    }
  };
  const wheel = (e: React.WheelEvent) => {
    nav.current.target += (e.deltaY + e.deltaX) * 0.002;
    clearTimeout(snapTimer.current);
    snapTimer.current = setTimeout(snap, 140);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go]);

  useEffect(() => {
    const root = runway.current;
    if (!root) return;
    const updateFromScroll = () => {
      const distance = root.offsetHeight - window.innerHeight;
      const start = root.getBoundingClientRect().top + window.scrollY;
      const progress = distance > 0 ? THREE.MathUtils.clamp((window.scrollY - start) / distance, 0, 1) : 0;
      nav.current.target = progress * (N - 1);
    };
    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    window.addEventListener('resize', updateFromScroll);
    return () => {
      window.removeEventListener('scroll', updateFromScroll);
      window.removeEventListener('resize', updateFromScroll);
    };
  }, []);

  useEffect(() => {
    if (!titleRef.current) return;
    gsap.fromTo(titleRef.current, { y: 28, opacity: 0, filter: 'blur(10px)' }, { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' });
  }, [active]);

  const cur = projects[active], prev = projects[wrap(active - 1)], next = projects[wrap(active + 1)];

  return (
    <div ref={runway} id="work" className={styles.runway} style={{ '--project-count': N } as CSSProperties}>
      <section
        className={styles.section}
        aria-label="Selected work"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onWheel={wheel}
      >
      <Canvas camera={{ position: [0, 0.9, BASE_Z], fov: 42 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <ExhibitionScene nav={nav}>
            <ScreensCarousel nav={nav} onActiveChange={setActive} go={go} />
          </ExhibitionScene>
        </Suspense>
      </Canvas>

      <div className={styles.overlay}>
        <div className={styles.center}>
          <h2 ref={titleRef} className={styles.title}>{cur.title}</h2>
          <p className={styles.category}>{cur.category}</p>
        </div>

        <footer className={styles.footer}>
          <button onClick={() => go(-1)} className={`${styles.footerButton} ${styles.previous}`}>
            <span className={styles.sideLabel}>PREV</span>{prev.title}
          </button>
          <a href={cur.link} target="_blank" rel="noopener noreferrer" className={styles.projectLink}>View project ↗</a>
          <button onClick={() => go(1)} className={`${styles.footerButton} ${styles.next}`}>
            <span className={styles.sideLabel}>NEXT</span>{next.title}
          </button>
        </footer>
      </div>
      </section>
    </div>
  );
}

function scrollRunwayToIndex(root: HTMLDivElement | null, index: number, count: number) {
  if (!root || count < 2) return;
  const bounds = root.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
  const start = root.getBoundingClientRect().top + window.scrollY;
  const distance = root.offsetHeight - window.innerHeight;
  window.scrollTo({ top: start + (index / (count - 1)) * distance, behavior: 'smooth' });
}
