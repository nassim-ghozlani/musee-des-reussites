// Scène 3D du hero (Three.js) : une planète-souvenir avec anneaux, objets en orbite et étoiles.
// Elle suit la souris et s'éloigne quand on scrolle.
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Scene3D() {
  const mount = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // WebGL indisponible : le reste du hero s'affiche quand même
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    // Lumières violet / cyan / or
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));
    const l1 = new THREE.PointLight(0x8b5cf6, 60, 30); l1.position.set(-5, 3, 5); scene.add(l1);
    const l2 = new THREE.PointLight(0x22d3ee, 50, 30); l2.position.set(5, -2, 4); scene.add(l2);
    const l3 = new THREE.PointLight(0xfbbf24, 25, 30); l3.position.set(0, 5, -3); scene.add(l3);

    const world = new THREE.Group();
    scene.add(world);

    // Planète : sphère brillante + coquille en fil de fer
    const planet = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5, 32),
      new THREE.MeshPhysicalMaterial({ color: 0x2a1f5c, metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, emissive: 0x1a0f40, emissiveIntensity: 0.6 }),
    );
    world.add(planet);
    const shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.72, 2),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.18 }),
    );
    world.add(shell);

    // Anneaux (la "frise du temps" autour de la planète)
    const rings = new THREE.Group();
    [[2.4, 0.012, 0x22d3ee, 0.9], [2.85, 0.008, 0x8b5cf6, 0.7], [3.3, 0.006, 0xfbbf24, 0.5]].forEach(([r, t, c, o]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, t, 16, 200), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o }));
      rings.add(ring);
    });
    rings.rotation.x = Math.PI / 2.4;
    rings.rotation.y = 0.3;
    world.add(rings);

    // Objets en orbite : cristaux, cubes et petites lunes
    const orbiters: { mesh: THREE.Mesh; radius: number; speed: number; phase: number; tilt: number }[] = [];
    const shapes = [
      () => new THREE.OctahedronGeometry(0.18),
      () => new THREE.BoxGeometry(0.22, 0.22, 0.22),
      () => new THREE.IcosahedronGeometry(0.16, 0),
      () => new THREE.TorusGeometry(0.14, 0.05, 12, 32),
      () => new THREE.SphereGeometry(0.12, 24, 24),
    ];
    const colors = [0xfbbf24, 0x22d3ee, 0xf472b6, 0x8b5cf6, 0x34d399];
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(
        shapes[i % shapes.length](),
        new THREE.MeshStandardMaterial({ color: colors[i % colors.length], metalness: 0.6, roughness: 0.2, emissive: colors[i % colors.length], emissiveIntensity: 0.35 }),
      );
      world.add(mesh);
      orbiters.push({ mesh, radius: 2.2 + (i % 4) * 0.45 + Math.random() * 0.2, speed: 0.15 + Math.random() * 0.25, phase: (i / 14) * Math.PI * 2, tilt: (Math.random() - 0.5) * 0.8 });
    }

    // Champ d'étoiles
    const starCount = 1400;
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 12 + Math.random() * 30;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph)], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.06, transparent: true, opacity: 0.8 }));
    scene.add(stars);

    // Taille, souris, scroll
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Sur écran étroit, on recule la caméra pour garder la planète entière
      camera.position.z = w < 700 ? 12 : 10.5;
      camera.updateProjectionMatrix();
    };
    resize();
    window.addEventListener("resize", resize);
    const mouse = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => { mouse.x = e.clientX / window.innerWidth - 0.5; mouse.y = e.clientY / window.innerHeight - 0.5; };
    window.addEventListener("pointermove", onMove);

    // On ne dessine que si la scène est visible
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    const clock = new THREE.Clock();
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = reduce ? 0 : clock.getElapsedTime();
      const scroll = Math.min(window.scrollY / window.innerHeight, 1.2);

      planet.rotation.y = t * 0.15;
      shell.rotation.y = -t * 0.08;
      shell.rotation.x = t * 0.05;
      rings.rotation.z = t * 0.1;
      orbiters.forEach((o) => {
        const a = o.phase + t * o.speed;
        o.mesh.position.set(Math.cos(a) * o.radius, Math.sin(a * 1.3) * o.tilt + Math.sin(a) * o.radius * 0.25, Math.sin(a) * o.radius);
        o.mesh.rotation.x = t * 1.2; o.mesh.rotation.y = t * 0.8;
      });
      stars.rotation.y = t * 0.01;

      // Parallaxe souris + recul au scroll
      world.rotation.y += (mouse.x * 0.6 - world.rotation.y) * 0.05;
      world.rotation.x += (mouse.y * 0.4 - world.rotation.x) * 0.05;
      world.position.y = scroll * 2.2;
      world.scale.setScalar(1 - scroll * 0.35);
      camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.03;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mount} className="scene3d" aria-hidden="true" />;
}
