import * as React from 'react';
import * as THREE from 'three';
import { bodies, Body, getBodyById } from '@/lib/data/bodies';
import { InfoPanel } from '@/components/InfoPanel';
import { ChatPanel } from '@/components/ChatPanel';
import { useI18n } from '@/lib/i18n/LanguageProvider';

type RenderItem = {
  mesh: THREE.Mesh;
  body: Body;
  angle?: number;
  speed?: number;
  parent?: THREE.Object3D;
};

export default function SimuladorPage() {
  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const { t } = useI18n();
  const [selectedId, setSelectedId] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1020);
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1e9);
    camera.position.set(0, 2e8, 9e8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    mountRef.current.appendChild(renderer.domElement);

    const light = new THREE.PointLight(0xffffff, 2);
    light.position.set(0, 0, 0);
    scene.add(light);

    const objects: RenderItem[] = [];

    const SCALE_DISTANCE = 1e-6; // compress distances
    const SCALE_RADIUS = 4000; // inflate sizes

    // Helper to create a sphere for a body
    function createBodySphere(body: Body, parent?: THREE.Object3D) {
      const geometry = new THREE.SphereGeometry(
        Math.max(1000, body.radiusKm * SCALE_RADIUS),
        32,
        16,
      );
      const material = new THREE.MeshStandardMaterial({ color: body.color ?? 0xffffff });
      const mesh = new THREE.Mesh(geometry, material);
      (parent ?? scene).add(mesh);

      const item: RenderItem = { mesh, body, parent };
      if (body.parentId && typeof body.meanDistanceKm === 'number') {
        // orbiting body
        item.angle = Math.random() * Math.PI * 2;
        item.speed = 0.0003 / (1 + Math.log10(body.meanDistanceKm));
      }
      objects.push(item);
      return item;
    }

    const idToObject: Record<string, RenderItem> = {};

    // Sun first
    const sun = bodies.find((b) => b.id === 'sun')!;
    const sunItem = createBodySphere(sun);
    sunItem.mesh.position.set(0, 0, 0);
    idToObject[sun.id] = sunItem;

    // Planets and moons
    for (const b of bodies.filter((b) => b.id !== 'sun')) {
      const parent = b.parentId ? idToObject[b.parentId]?.mesh : undefined;
      const item = createBodySphere(b, parent);
      idToObject[b.id] = item;
    }

    // Raycaster for picking
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    function onClick(e: MouseEvent) {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const meshes = objects.map((o) => o.mesh);
      const inter = raycaster.intersectObjects(meshes, false)[0];
      if (inter) {
        const found = objects.find((o) => o.mesh === inter.object);
        if (found) setSelectedId(found.body.id);
      }
    }
    renderer.domElement.addEventListener('click', onClick);

    // Resize
    function onResize() {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    // Animation loop
    const orbitCenters: Record<string, THREE.Object3D> = {};
    for (const item of objects) {
      if (item.body.parentId) {
        orbitCenters[item.body.id] = item.parent ?? scene;
      }
    }

    function animate() {
      requestAnimationFrame(animate);
      for (const item of objects) {
        if (
          item.body.parentId &&
          typeof item.angle === 'number' &&
          typeof item.speed === 'number' &&
          typeof item.body.meanDistanceKm === 'number'
        ) {
          item.angle += item.speed;
          const r = item.body.meanDistanceKm * SCALE_DISTANCE;
          item.mesh.position.set(Math.cos(item.angle) * r, 0, Math.sin(item.angle) * r);
        }
      }
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      mountRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  const selectedBody = selectedId ? getBodyById(selectedId) : undefined;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', height: '100vh' }}>
      <div ref={mountRef} />
      <div style={{ display: 'grid', gridTemplateRows: '1fr 1fr', gap: 12, padding: 12 }}>
        <InfoPanel body={selectedBody} />
        <div>
          <h3 style={{ marginTop: 0 }}>{t('chat')}</h3>
          <ChatPanel bodyId={selectedId} />
        </div>
      </div>
    </div>
  );
}
