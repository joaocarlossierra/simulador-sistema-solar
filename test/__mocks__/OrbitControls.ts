export class OrbitControls {
  enableDamping = true;
  dampingFactor = 0.05;
  maxDistance = 0;
  minDistance = 0;
  zoomSpeed = 1;
  enableZoom = true;
  constructor(_camera: any, dom: any) {
    if (dom && dom.style) dom.style.touchAction = 'none';
  }
  update() {}
  dispose() {}
}
