import * as React from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { bodies, Body, getBodyById } from '@/lib/data/bodies';
import { InfoPanel } from '@/components/InfoPanel';
import { ChatPanel } from '@/components/ChatPanel';
import { LanguageModal } from '@/components/LanguageModal';
import { Button } from '@/ui/Button';
import { Modal } from '@/ui/Modal';
import { useI18n } from '@/lib/i18n/LanguageProvider';
import { Seo } from '@/components/Seo';
import { getLocaleFlag } from '@/lib/i18n/flags';

type RenderItem = {
  mesh: THREE.Mesh;
  body: Body;
  angle?: number;
  speed?: number;
  parent?: THREE.Object3D;
};

export default function SimuladorPage() {
  const mountRef = React.useRef<HTMLDivElement | null>(null);
  const { t, locale } = useI18n();
  const [selectedId, setSelectedId] = React.useState<string | undefined>(undefined);
  const [langOpen, setLangOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [planetScale, setPlanetScale] = React.useState(3); // padrão aumentado
  const [clearAllSignal, setClearAllSignal] = React.useState(0);
  const [distanceScale, setDistanceScale] = React.useState(1.0); // 1.0 = base; <1 comprime

  // Constantes utilizadas para cálculo de raio visual
  const EARTH_RADIUS_KM = 6371;
  const MOON_RADIUS_KM = 1737;
  const EXP = 0.6; // comprimir variação mantendo proporções
  const STAR_BASE = 1200; // px
  const PLANET_BASE = 200; // px
  const MOON_BASE = 120; // px

  // Ref para manter referência aos objetos renderizados
  const objectsRef = React.useRef<RenderItem[]>([]);
  const distanceScaleRef = React.useRef<number>(distanceScale);

  React.useEffect(() => {
    distanceScaleRef.current = distanceScale;
  }, [distanceScale]);

  // Efeito para reescalar planetas/luas quando o slider muda
  usePlanetScaleEffect(
    planetScale,
    objectsRef,
    EARTH_RADIUS_KM,
    MOON_RADIUS_KM,
    EXP,
    PLANET_BASE,
    MOON_BASE,
  );

  React.useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b1020);
    const camera = new THREE.PerspectiveCamera(60, width / height, 10, 1e9);
    camera.position.set(0, 2e4, 1.5e5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    mountRef.current.appendChild(renderer.domElement);

    const light = new THREE.PointLight(0xffffff, 2);
    light.position.set(0, 0, 0);
    scene.add(light);
    const ambient = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambient);

    // Fundo estrelado
    const starCount = 3500;
    const radius = 5e7; // bem além das órbitas escaladas
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      // distribuição aproximadamente esférica
      const r = radius * (0.7 + Math.random() * 0.3);
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = 2 * Math.PI * Math.random();
      const x = r * Math.sin(theta) * Math.cos(phi);
      const y = r * Math.sin(theta) * Math.sin(phi);
      const z = r * Math.cos(theta);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
    }
    const starsGeometry = new THREE.BufferGeometry();
    starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starsMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 12,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.8,
    });
    const starField = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starField);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 5e8;
    controls.minDistance = 5e3;
    controls.zoomSpeed = 2.0;
    controls.enableZoom = true;
    renderer.domElement.style.touchAction = 'none';

    // reset da coleção de objetos ao (re)montar cena
    objectsRef.current = [];
    const objects: RenderItem[] = objectsRef.current;

    // Base dinâmica de distâncias: definida após conhecer o raio visual do Sol
    let DISTANCE_BASE = 0; // será calculada para posicionar a Terra a ~k * raio do Sol

    // Helper to create a sphere for a body
    function createBodySphere(body: Body, parent?: THREE.Object3D) {
      let rPx: number;
      if (body.type === 'star') {
        const ratio = Math.max(1, body.radiusKm / EARTH_RADIUS_KM);
        rPx = Math.min(2500, STAR_BASE * Math.pow(ratio, EXP));
      } else if (body.type === 'planet') {
        const ratio = Math.max(0.1, body.radiusKm / EARTH_RADIUS_KM);
        rPx = PLANET_BASE * Math.pow(ratio, EXP) * planetScale;
      } else {
        const ratio = Math.max(0.1, body.radiusKm / MOON_RADIUS_KM);
        rPx = MOON_BASE * Math.pow(ratio, EXP) * planetScale;
      }

      const geometry = new THREE.SphereGeometry(Math.max(12, rPx), 48, 24);
      const material =
        body.type === 'star'
          ? new THREE.MeshBasicMaterial({ color: body.color ?? 0xffffff })
          : new THREE.MeshStandardMaterial({
              color: body.color ?? 0xffffff,
              roughness: 0.8,
              metalness: 0,
            });
      const mesh = new THREE.Mesh(geometry, material);
      // Guardar raio base para reescalar dinamicamente
      (mesh as any).userData.baseRadius = Math.max(12, rPx);
      (mesh as any).userData.bodyType = body.type;
      (mesh as any).userData.radiusKm = body.radiusKm;
      (parent ?? scene).add(mesh);

      const item: RenderItem = { mesh, body, parent };
      if (body.parentId && typeof body.meanDistanceKm === 'number') {
        // orbiting body
        item.angle = Math.random() * Math.PI * 2;
        item.speed = 0.0003 / (1 + Math.log10(body.meanDistanceKm));
      }
      // Textura opcional (ex.: Júpiter)
      if (body.textureUrl && material instanceof THREE.MeshStandardMaterial) {
        const loader = new THREE.TextureLoader();
        loader.load(
          body.textureUrl,
          (tex) => {
            material.map = tex;
            material.needsUpdate = true;
          },
          undefined,
          () => {
            // silently ignore texture load errors
          },
        );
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

    // Define base de distância visando que a Terra fique a ~k * raio do Sol
    const earth = bodies.find((b) => b.id === 'earth');
    const sunVisualRadius = (sunItem.mesh as any).userData.baseRadius as number;
    if (earth && typeof earth.meanDistanceKm === 'number') {
      const TARGET_EARTH_MULTIPLIER = 20; // Terra a ~20x o raio visual do Sol
      DISTANCE_BASE = (TARGET_EARTH_MULTIPLIER * sunVisualRadius) / earth.meanDistanceKm;
    } else {
      // fallback razoável caso dados não estejam disponíveis
      DISTANCE_BASE = 2e-4;
    }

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
      controls.update();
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
          const scaled = item.body.meanDistanceKm * DISTANCE_BASE * distanceScaleRef.current;
          const parentRadius = ((item.parent as any)?.userData?.baseRadius as number) ?? 0;
          const selfRadius = ((item.mesh as any)?.userData?.baseRadius as number) ?? 0;
          const ORBIT_MARGIN = 200;
          const minR = parentRadius + selfRadius + ORBIT_MARGIN;
          const r = Math.max(minR, scaled);
          item.mesh.position.set(Math.cos(item.angle) * r, 0, Math.sin(item.angle) * r);
        }
      }
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('click', onClick);
      mountRef.current?.removeChild(renderer.domElement);
      controls.dispose();
      // limpar estrelas
      scene.remove(starField);
      starsGeometry.dispose();
      starsMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  const selectedBody = selectedId ? getBodyById(selectedId) : undefined;

  return (
    <>
      <Seo
        titulo="Simulador — explore os planetas do Sistema Solar"
        descricao="Navegue entre os planetas do Sistema Solar em 3D: veja tamanho, distância e curiosidades de cada um, e pergunte o que quiser sobre astronomia."
        caminho="simulador"
        jogo
      />
      <LanguageModal open={langOpen} onClose={() => setLangOpen(false)} />
      <div className="sim-layout">
        <div ref={mountRef} className="sim-canvas" />
        <div className="sim-sidebar">
          {/* Controles de topo foram movidos para overlay fixo (esquerda) e modal */}
          <InfoPanel body={selectedBody} />
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            <h3 style={{ marginTop: 0 }}>{t('chat')}</h3>
            <div style={{ flex: 1, minHeight: 0 }}>
              <ChatPanel
                bodyId={selectedId}
                clearSignal={clearAllSignal}
                onChangeBody={(id) => setSelectedId(id)}
                onClearAll={() => setClearAllSignal((n) => n + 1)}
              />
            </div>
          </div>
        </div>
      </div>
      {/* Overlay canto superior esquerdo: bandeira e engrenagem */}
      <div style={{ position: 'fixed', top: 12, left: 12, zIndex: 2000, display: 'flex', gap: 8 }}>
        <Button variant="secondary" onClick={() => setLangOpen(true)} aria-label={t('language')}>
          {getLocaleFlag(locale)}
        </Button>
        <Button
          variant="secondary"
          onClick={() => setSettingsOpen(true)}
          aria-label="Configurações"
        >
          ⚙️
        </Button>
      </div>
      {/* Modal de configurações: distância e escala */}
      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Configurações">
        <div
          className="panel"
          style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
        >
          <label style={{ whiteSpace: 'nowrap' }}>Distância orbital</label>
          <input
            type="range"
            min={0.2}
            max={3}
            step={0.1}
            value={distanceScale}
            onChange={(e) => setDistanceScale(parseFloat(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 48, textAlign: 'right' }}>{distanceScale.toFixed(1)}x</span>
        </div>
        <div className="panel" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ whiteSpace: 'nowrap' }}>Escala dos planetas</label>
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={planetScale}
            onChange={(e) => setPlanetScale(parseFloat(e.target.value))}
            style={{ flex: 1 }}
          />
          <span style={{ width: 48, textAlign: 'right' }}>{planetScale.toFixed(1)}x</span>
        </div>
      </Modal>
    </>
  );
}

// Ajuste dinâmico da escala dos corpos (planetas e luas)
// Nota: usamos um efeito separado para não recriar a cena inteira
// quando apenas a escala muda.
export function usePlanetScaleEffect(
  planetScale: number,
  objectsRef: React.MutableRefObject<RenderItem[]>,
  EARTH_RADIUS_KM: number,
  MOON_RADIUS_KM: number,
  EXP: number,
  PLANET_BASE: number,
  MOON_BASE: number,
) {
  React.useEffect(() => {
    const items = objectsRef.current;
    const sunMesh = items.find((i) => i.body.type === 'star')?.mesh as any;
    const sunBase = sunMesh?.userData?.baseRadius as number | undefined;
    for (const item of items) {
      const mesh = item.mesh as any;
      const base = mesh?.userData?.baseRadius as number | undefined;
      if (!base) continue;
      const type = mesh?.userData?.bodyType as Body['type'];
      const radiusKm = mesh?.userData?.radiusKm as number | undefined;
      if (!radiusKm) continue;
      if (type === 'star') {
        // estrela não escala pelo slider (mantém proporção)
        mesh.scale.setScalar(1);
        continue;
      }
      if (type === 'planet') {
        const ratio = Math.max(0.1, radiusKm / EARTH_RADIUS_KM);
        const desired = PLANET_BASE * Math.pow(ratio, EXP) * planetScale;
        const k = Math.max(12, desired) / base;
        mesh.scale.setScalar(k);
      } else {
        const ratio = Math.max(0.1, radiusKm / MOON_RADIUS_KM);
        const desired = MOON_BASE * Math.pow(ratio, EXP) * planetScale;
        const k = Math.max(12, desired) / base;
        mesh.scale.setScalar(k);
      }
    }
  }, [planetScale, objectsRef, EARTH_RADIUS_KM, MOON_RADIUS_KM, EXP, PLANET_BASE, MOON_BASE]);
}
