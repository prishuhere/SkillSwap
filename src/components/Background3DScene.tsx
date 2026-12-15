import { useEffect, useRef } from 'react';
import type { Material, Mesh } from 'three';

/** Fire from anywhere to make the background coin react (e.g. after a booking). */
export const PULSE_EVENT = 'skillswap:pulse';
export function pulseScene(strength = 1) {
  window.dispatchEvent(new CustomEvent(PULSE_EVENT, { detail: strength }));
}

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Concept: a time bank. A big time-credit coin (its hands show the real time) sits beside two
 * peer nodes that keep passing smaller coins to each other, over a drifting network of skills.
 * Scrolling slides the coin out of the hero, pointer movement shifts the camera, and
 * bookings make the coin spin (see pulseScene).
 */
export function Background3DScene() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !hasWebGL()) return;
    let disposed = false;
    let cleanup = () => {};

    import('three').then((THREE) => {
      if (disposed) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.set(0, 0, 10);

      const INDIGO = 0x6366f1;
      const CYAN = 0x22d3ee;
      scene.add(new THREE.AmbientLight(0xffffff, 0.9));
      const key = new THREE.PointLight(CYAN, 60, 30);
      key.position.set(-4, 4, 6);
      const fill = new THREE.PointLight(INDIGO, 60, 30);
      fill.position.set(5, -3, 5);
      scene.add(key, fill);

      // Hero time-credit coin; hands follow the real clock.
      const coin = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 0.3, 72),
        new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.7, roughness: 0.28 })
      );
      body.rotation.x = Math.PI / 2;
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.07, 16, 96),
        new THREE.MeshStandardMaterial({ color: CYAN, emissive: CYAN, emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 })
      );
      coin.add(body, rim);
      const tickMat = new THREE.MeshStandardMaterial({ color: 0xe0e7ff });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.06, i % 3 === 0 ? 0.26 : 0.14, 0.04), tickMat);
        tick.position.set(Math.sin(a) * 1.18, Math.cos(a) * 1.18, 0.17);
        tick.rotation.z = -a;
        coin.add(tick);
      }
      const handMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x93c5fd, emissiveIntensity: 0.4 });
      const makeHand = (len: number, w: number) => {
        const pivot = new THREE.Group();
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.05), handMat);
        m.position.y = len / 2;
        pivot.add(m);
        pivot.position.z = 0.2;
        coin.add(pivot);
        return pivot;
      };
      const hourHand = makeHand(0.65, 0.09);
      const minuteHand = makeHand(0.95, 0.06);
      scene.add(coin);

      // Two peers passing coins back and forth.
      const peerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.2, roughness: 0.35, transparent: true, opacity: 0.9 });
      const wireMat = new THREE.MeshBasicMaterial({ color: INDIGO, wireframe: true, transparent: true, opacity: 0.5 });
      const peers = [new THREE.Vector3(-3.4, 1.4, -1.5), new THREE.Vector3(3.2, -1.6, -1.5)].map((p) => {
        const g = new THREE.Group();
        g.add(
          new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), peerMat),
          new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 1), wireMat)
        );
        g.position.copy(p);
        scene.add(g);
        return g;
      });
      const curveAB = new THREE.QuadraticBezierCurve3(peers[0].position, new THREE.Vector3(0, 3.2, 1.5), peers[1].position);
      const curveBA = new THREE.QuadraticBezierCurve3(peers[1].position, new THREE.Vector3(0, -3.2, 1.5), peers[0].position);
      const swapGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 24);
      const swapMat = new THREE.MeshStandardMaterial({ color: CYAN, emissive: CYAN, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.3 });
      const swaps = Array.from({ length: 10 }, (_, i) => {
        const m = new THREE.Mesh(swapGeo, swapMat);
        scene.add(m);
        return { m, curve: i % 2 ? curveBA : curveAB, offset: (i >> 1) / 5 };
      });

      // Drifting network of skills.
      const COUNT = window.innerWidth < 700 ? 40 : 90;
      const pts: number[] = [];
      for (let i = 0; i < COUNT; i++) pts.push((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 13, -3 - Math.random() * 6);
      const net = new THREE.Group();
      const dotMat = new THREE.PointsMaterial({ color: INDIGO, size: 0.07, transparent: true, opacity: 0.8 });
      net.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), dotMat));
      const lines: number[] = [];
      for (let i = 0; i < COUNT; i++)
        for (let j = i + 1; j < COUNT; j++) {
          const dx = pts[i * 3] - pts[j * 3];
          const dy = pts[i * 3 + 1] - pts[j * 3 + 1];
          const dz = pts[i * 3 + 2] - pts[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < 5)
            lines.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2]);
        }
      const lineMat = new THREE.LineBasicMaterial({ color: INDIGO, transparent: true, opacity: 0.22 });
      net.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), lineMat));
      scene.add(net);

      const applyTheme = () => {
        const dark = document.documentElement.classList.contains('dark');
        dotMat.color.set(dark ? 0x818cf8 : 0x4f46e5);
        dotMat.opacity = dark ? 0.8 : 0.55;
        lineMat.color.set(dark ? 0x818cf8 : 0x6366f1);
        lineMat.opacity = dark ? 0.28 : 0.16;
        peerMat.color.set(dark ? 0x1e293b : 0xeef2ff);
        wireMat.color.set(dark ? 0x818cf8 : 0x4338ca);
        wireMat.opacity = dark ? 0.5 : 0.42;
        swapMat.color.set(dark ? 0x22d3ee : 0x0891b2);
        swapMat.emissive.set(dark ? 0x22d3ee : 0x06b6d4);
        swapMat.emissiveIntensity = dark ? 0.6 : 0.35;
      };
      applyTheme();
      const themeObs = new MutationObserver(applyTheme);
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      const resize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const pointer = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      let boost = 0;
      const onPulse = (e: Event) => {
        boost = Math.min(boost + 8 * ((e as CustomEvent<number>).detail ?? 1), 14);
      };
      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener(PULSE_EVENT, onPulse);

      const clock = new THREE.Clock();
      let raf = 0;
      let spin = 0;
      let scrollP = 0;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const t = clock.elapsedTime;
        const motion = reduced ? 0.15 : 1;

        const target = Math.min(window.scrollY / (window.innerHeight * 0.8), 1);
        scrollP += (target - scrollP) * Math.min(dt * 4, 1);
        const narrow = camera.aspect < 1;

        boost *= Math.pow(0.04, dt);
        spin += (0.35 + boost) * dt * motion;
        coin.rotation.y = Math.sin(spin * 0.8) * 0.7 + boost * 0.25;
        coin.rotation.x = Math.sin(t * 0.5) * 0.12 * motion;
        coin.position.set(
          (narrow ? 0 : 3.1) + scrollP * (narrow ? 0 : 2.2),
          (narrow ? 2.6 : 0.2) - scrollP * 2.6 + Math.sin(t) * 0.12 * motion,
          0
        );
        coin.scale.setScalar((narrow ? 0.7 : 1) * (1 - scrollP * 0.45));

        const now = new Date();
        const m = now.getMinutes() + now.getSeconds() / 60;
        minuteHand.rotation.z = -(m / 60) * Math.PI * 2;
        hourHand.rotation.z = -(((now.getHours() % 12) + m / 60) / 12) * Math.PI * 2;

        peers.forEach((p, i) => {
          p.rotation.y = t * 0.4 * (i ? -1 : 1) * motion;
          p.rotation.x = t * 0.25 * motion;
          p.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.04 * motion);
        });
        swaps.forEach((s) => {
          const u = (t * 0.12 * motion + s.offset) % 1;
          s.m.position.copy(s.curve.getPoint(u));
          s.m.rotation.set(t * 3, u * 6, 0);
          s.m.scale.setScalar(Math.sin(u * Math.PI) * 0.9 + 0.1);
        });
        net.rotation.y = t * 0.02 * motion;

        const ease = Math.min(dt * 2, 1);
        camera.position.x += (pointer.x * 0.7 - camera.position.x) * ease;
        camera.position.y += (-pointer.y * 0.45 - scrollP * 0.8 - camera.position.y) * ease;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        themeObs.disconnect();
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener(PULSE_EVENT, onPulse);
        scene.traverse((o) => {
          const mesh = o as Mesh;
          mesh.geometry?.dispose();
          const mat = mesh.material as Material | Material[] | undefined;
          if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
          else mat?.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      <div className="absolute -top-32 right-[-10%] h-[460px] w-[460px] rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-600/15" />
      <div className="absolute bottom-[-12%] left-[-8%] h-[440px] w-[440px] rounded-full bg-cyan-400/10 blur-3xl dark:bg-cyan-500/10" />
    </div>
  );
}
