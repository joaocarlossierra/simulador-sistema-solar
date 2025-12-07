export class Color {
  constructor(_hex: number) {}
}

export class Scene {
  background: any;
  add() {}
  remove() {}
}

export class PerspectiveCamera {
  position = { set: (_x: number, _y: number, _z: number) => {} };
  aspect = 1;
  constructor(_fov: number, _aspect: number, _near: number, _far: number) {}
  lookAt() {}
  updateProjectionMatrix() {}
}

export class WebGLRenderer {
  domElement: any;
  constructor() {
    const el = (global as any).document?.createElement?.('canvas') || {
      style: {},
      addEventListener: (_: string, __: any) => {},
      removeEventListener: (_: string, __: any) => {},
    };
    this.domElement = el;
  }
  setSize() {}
  render() {}
  dispose() {}
}

export class Light {
  position = { set: (_x: number, _y: number, _z: number) => {} };
  constructor(_c: number, _i: number) {}
}

export class PointLight extends Light {}
export class AmbientLight extends Light {}

export class SphereGeometry {
  constructor(_r: number, _w: number, _h: number) {}
}

export class BufferGeometry {
  setAttribute(_name: string, _attr: any) {}
  dispose() {}
}

export class BufferAttribute {
  constructor(_array: any, _itemSize: number) {}
}

export class PointsMaterial {
  constructor(_opts?: any) {}
  dispose() {}
}

export class Points {
  constructor(_g: any, _m: any) {}
}

export class MeshStandardMaterial {
  map: any;
  needsUpdate = false;
  constructor(_opts?: any) {}
}

export class MeshBasicMaterial {
  constructor(_opts?: any) {}
}

export class Mesh {
  position = { set: (_x: number, _y: number, _z: number) => {} };
  userData: Record<string, any> = {};
  constructor(_g: any, _m: any) {}
  add(_child?: any) {}
}

export class Vector2 {
  x = 0;
  y = 0;
}

export class Raycaster {
  setFromCamera(_v: any, _c: any) {}
  intersectObjects(_objs: any[]) {
    return [];
  }
}

export class TextureLoader {
  load(_url: string, onLoad?: (t: any) => void, _onProgress?: any, onError?: () => void) {
    if (onLoad) onLoad({});
    else if (onError) onError();
  }
}
