import { useEffect, useRef } from 'react';

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Quiet backdrop: a sparse network of connected skill nodes drifting very slowly.
 * It is faded out toward the middle of the page so it never sits behind text, does not
 * react to the mouse or scroll, and is skipped when WebGL is unavailable.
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
      const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.z = 10;

      const COUNT = window.innerWidth < 700 ? 30 : 60;
      const pts: number[] = [];
      for (let i = 0; i < COUNT; i++) pts.push((Math.random() - 0.5) * 22, (Math.random() - 0.5) * 12, -2 - Math.random() * 5);
      const lines: number[] = [];
      for (let i = 0; i < COUNT; i++)
        for (let j = i + 1; j < COUNT; j++) {
          const dx = pts[i * 3] - pts[j * 3];
          const dy = pts[i * 3 + 1] - pts[j * 3 + 1];
          const dz = pts[i * 3 + 2] - pts[j * 3 + 2];
          if (dx * dx + dy * dy + dz * dz < 6)
            lines.push(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2], pts[j * 3], pts[j * 3 + 1], pts[j * 3 + 2]);
        }

      const dotMat = new THREE.PointsMaterial({ size: 0.06, transparent: true, opacity: 0.7 });
      const lineMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.25 });
      const net = new THREE.Group();
      net.add(
        new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), dotMat),
        new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3)), lineMat)
      );
      scene.add(net);

      const applyTheme = () => {
        const dark = document.documentElement.classList.contains('dark');
        dotMat.color.set(dark ? 0x818cf8 : 0x6366f1);
        lineMat.color.set(dark ? 0x818cf8 : 0x818cf8);
      };
      applyTheme();
      const themeObs = new MutationObserver(applyTheme);
      themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      const resize = () => {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      };
      resize();
      window.addEventListener('resize', resize);

      const clock = new THREE.Clock();
      let raf = 0;
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (document.hidden) return;
        net.rotation.y = Math.sin(clock.getElapsedTime() * 0.03) * 0.25;
        renderer.render(scene, camera);
      };
      if (reduced) renderer.render(scene, camera);
      else frame();

      cleanup = () => {
        cancelAnimationFrame(raf);
        themeObs.disconnect();
        window.removeEventListener('resize', resize);
        net.children.forEach((o) => (o as import('three').Mesh).geometry.dispose());
        dotMat.dispose();
        lineMat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    });

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  const fade = 'linear-gradient(to right, #000 0%, transparent 22%, transparent 78%, #000 100%)';
  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-50 select-none dark:opacity-40"
      style={{ maskImage: fade, WebkitMaskImage: fade }}
    />
  );
}
