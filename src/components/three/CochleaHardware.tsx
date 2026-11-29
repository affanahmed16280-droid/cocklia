'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { AlertDirection, scrollState } from '@/lib/scrollStore';
import { createHardwareTextures } from './textures';

const ACCENT = new THREE.Color('#28C8B8');
const ACCENT_BRIGHT = new THREE.Color('#5EEAD4');
const DARK_ZERO = new THREE.Color('#000000');

interface DirectionConfig {
  source: [number, number]; // [x, z] on acoustic plane
  wavePos: [number, number, number];
  waveRot: [number, number, number];
  sectorRotZ: number;
  motorIdx: number; // matches motorConfigs index (0: front, 1: right, 2: back, 3: left)
  micThresholds: [number, number, number, number]; // indexed by micConfigs [0:right, 1:front, 2:back, 3:left]
}

const DIRECTION_MAP: Record<AlertDirection, DirectionConfig> = {
  right: {
    source: [-2.15, 0.05],
    wavePos: [-2.15, 0.72, 0.05],
    waveRot: [0, Math.PI / 2, 0],
    sectorRotZ: (3 * Math.PI) / 4,
    motorIdx: 1,
    micThresholds: [0.20, 0.27, 0.30, 0.40],
  },
  back: {
    source: [0.0, -2.15],
    wavePos: [0.0, 0.72, -2.15],
    waveRot: [0, 0, 0],
    sectorRotZ: Math.PI / 4,
    motorIdx: 2,
    micThresholds: [0.28, 0.40, 0.20, 0.28],
  },
  left: {
    source: [2.15, 0.05],
    wavePos: [2.15, 0.72, 0.05],
    waveRot: [0, -Math.PI / 2, 0],
    sectorRotZ: -Math.PI / 4,
    motorIdx: 3,
    micThresholds: [0.40, 0.27, 0.30, 0.20],
  },
  front: {
    source: [0.0, 2.15],
    wavePos: [0.0, 0.72, 2.15],
    waveRot: [0, Math.PI, 0],
    sectorRotZ: (-3 * Math.PI) / 4,
    motorIdx: 0,
    micThresholds: [0.28, 0.20, 0.40, 0.28],
  },
};

function buildCrownGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.76, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const rHoriz = Math.hypot(v.x, v.z);
    const normY = THREE.MathUtils.clamp(v.y / 0.76, 0, 1);

    let sx = v.x * 0.94;
    let sz = v.z * 1.07;
    let sy = v.y * 0.88;

    if (v.z > 0) {
      sz += 0.04 * Math.sin(normY * Math.PI) * (v.z / 0.76);
      sy += 0.025 * Math.pow(normY, 0.7) * (v.z / 0.76);
    } else {
      sy -= 0.02 * (1 - normY) * (-v.z / 0.76);
    }

    const angle = Math.atan2(v.x, v.z);
    const panelWave = Math.abs(Math.sin(angle * 3));
    const seamDip = (1 - Math.pow(panelWave, 0.25)) * 0.008 * (1 - normY * 0.6);
    if (rHoriz > 0.05) {
      const radialScale = 1 - seamDip;
      sx *= radialScale;
      sz *= radialScale;
    }

    pos.setXYZ(i, sx, sy, sz);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildCrownSeamGeometries(): THREE.TubeGeometry[] {
  const angles = [
    0,
    Math.PI / 3,
    (2 * Math.PI) / 3,
    Math.PI,
    (4 * Math.PI) / 3,
    (5 * Math.PI) / 3,
  ];
  return angles.map((ang) => {
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 18; s++) {
      const phi = (s / 18) * (Math.PI * 0.52);
      const cosPhi = Math.max(0, Math.cos(phi));
      const r = 0.762 * Math.sin(phi);
      const x = Math.sin(ang) * r * 0.94;
      const z = Math.cos(ang) * r * 1.07;
      let y = 0.762 * Math.cos(phi) * 0.88;
      if (z > 0) y += 0.025 * Math.pow(cosPhi, 0.7) * (z / 0.76);
      pts.push(new THREE.Vector3(x, y + 0.003, z));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 20, 0.0045, 5, false);
  });
}

function buildVisorGeometry(): THREE.BufferGeometry {
  const segU = 36;
  const segV = 18;
  const geo = new THREE.BoxGeometry(1.18, 0.026, 0.72, segU, 1, segV);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const u = x / 0.59;
    const v = THREE.MathUtils.clamp((z + 0.36) / 0.72, 0, 1);

    const widthScale = 1.0 - 0.38 * Math.pow(v, 1.85);
    const nx = x * widthScale;

    const arcPull = Math.cos(u * Math.PI * 0.48);
    const nz = 0.54 + v * (0.52 + 0.16 * arcPull) - (1 - arcPull) * 0.14;

    const archY = -0.14 * Math.pow(Math.abs(u), 1.75) * (0.35 + 0.65 * v);
    const droopY = -0.11 * Math.pow(v, 1.35) + 0.015;
    const ny = y + archY + droopY;

    pos.setXYZ(i, nx, ny, nz);
    if (uv) {
      uv.setXY(i, u * 0.5 + 0.5, v);
    }
  }

  geo.computeVertexNormals();
  return geo;
}

function buildBraidedCableGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.71, 0.11, -0.01),
    new THREE.Vector3(-0.745, 0.088, 0.055),
    new THREE.Vector3(-0.725, 0.108, 0.098),
    new THREE.Vector3(-0.70, 0.132, 0.125),
  ]);
  return new THREE.TubeGeometry(curve, 18, 0.0068, 8, false);
}

function buildRearStrapGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const ang = THREE.MathUtils.lerp(Math.PI * 0.78, Math.PI * 1.22, t);
    pts.push(new THREE.Vector3(Math.sin(ang) * 0.715, 0.02, Math.cos(ang) * 0.81));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 8, false);
}

function buildWristbandGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const ptsOuter: THREE.Vector2[] = [];
  const ptsInner: THREE.Vector2[] = [];
  const steps = 64;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const rx = 0.52;
    const rz = 0.36;
    const t = 0.038;
    ptsOuter.push(new THREE.Vector2(Math.cos(a) * rx, Math.sin(a) * rz));
    ptsInner.push(new THREE.Vector2(Math.cos(a) * (rx - t), Math.sin(a) * (rz - t)));
  }

  shape.moveTo(ptsOuter[0].x, ptsOuter[0].y);
  for (let i = 1; i < ptsOuter.length; i++) shape.lineTo(ptsOuter[i].x, ptsOuter[i].y);
  const hole = new THREE.Path();
  hole.moveTo(ptsInner[0].x, ptsInner[0].y);
  for (let i = ptsInner.length - 1; i >= 0; i--) hole.lineTo(ptsInner[i].x, ptsInner[i].y);
  shape.holes.push(hole);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 0.23,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 48,
  });
  extrude.rotateX(Math.PI / 2);
  extrude.translate(0, 0.115, 0);

  const p = extrude.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const py = p.getY(i);
    const pz = p.getZ(i);
    const frontFactor = 1.0 + 0.22 * THREE.MathUtils.clamp(pz / 0.36, -0.5, 1.0);
    p.setY(i, py * frontFactor);
  }
  extrude.computeVertexNormals();
  return extrude;
}

function buildRoundedPodGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number
): THREE.ExtrudeGeometry {
  const w = width / 2 - radius;
  const h = height / 2 - radius;
  const shape = new THREE.Shape();
  shape.moveTo(-w, -height / 2);
  shape.lineTo(w, -height / 2);
  shape.quadraticCurveTo(width / 2, -height / 2, width / 2, -h);
  shape.lineTo(width / 2, h);
  shape.quadraticCurveTo(width / 2, height / 2, w, height / 2);
  shape.lineTo(-w, height / 2);
  shape.quadraticCurveTo(-width / 2, height / 2, -width / 2, h);
  shape.lineTo(-width / 2, -h);
  shape.quadraticCurveTo(-width / 2, -height / 2, -w, -height / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export function CochleaHardware() {
  const rootRef = useRef<THREE.Group>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const bandGroupRef = useRef<THREE.Group>(null);
  const mcuPodRef = useRef<THREE.Group>(null);
  const mcuTinyMlRef = useRef<THREE.Group>(null);
  const mcuCoverRef = useRef<THREE.Group>(null);
  const micsGroupRef = useRef<THREE.Group>(null);
  const acousticRef = useRef<THREE.Group>(null);
  const waveGroupRef = useRef<THREE.Group>(null);
  const quadSectorMeshRef = useRef<THREE.Mesh>(null);

  const micLedRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const motorMatRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const motorGroupRefs = useRef<(THREE.Group | null)[]>([]);
  const waveMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const waveMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const quadSectorMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const ring360MatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const forwardConeMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const compassTicksRef = useRef<THREE.InstancedMesh | null>(null);
  const tdoaLineMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const tdoaLineMeshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const patchMatRef = useRef<THREE.MeshPhysicalMaterial | null>(null);

  const textures = useMemo(
    () =>
      createHardwareTextures((loadedTex) => {
        if (patchMatRef.current) {
          patchMatRef.current.map = loadedTex;
          patchMatRef.current.needsUpdate = true;
        }
      }),
    []
  );

  const crownGeo = useMemo(() => buildCrownGeometry(), []);
  const seamGeos = useMemo(() => buildCrownSeamGeometries(), []);
  const visorGeo = useMemo(() => buildVisorGeometry(), []);
  const cableGeo = useMemo(() => buildBraidedCableGeometry(), []);
  const strapGeo = useMemo(() => buildRearStrapGeometry(), []);
  const bandGeo = useMemo(() => buildWristbandGeometry(), []);
  const podShellGeo = useMemo(() => buildRoundedPodGeometry(0.32, 0.22, 0.055, 0.055), []);
  const podCapGeo = useMemo(() => buildRoundedPodGeometry(0.24, 0.16, 0.02, 0.04), []);
  const tickGeo = useMemo(() => new THREE.BoxGeometry(0.008, 0.002, 0.045), []);
  const eyeletGeo = useMemo(() => new THREE.TorusGeometry(0.017, 0.0045, 8, 18), []);

  const materials = useMemo(() => {
    const twillMat = new THREE.MeshPhysicalMaterial({
      color: '#17191D',
      roughness: 0.86,
      metalness: 0.04,
      bumpMap: textures.twillBump,
      bumpScale: 0.012,
      roughnessMap: textures.twillRoughness,
      sheen: 0.35,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color('#4A515C'),
      envMapIntensity: 0.85,
    });

    const innerLiningMat = new THREE.MeshStandardMaterial({
      color: '#0D0E12',
      roughness: 0.94,
      metalness: 0.02,
      side: THREE.BackSide,
    });

    const brimMat = new THREE.MeshPhysicalMaterial({
      color: '#14161A',
      roughness: 0.82,
      metalness: 0.05,
      bumpMap: textures.visorBump,
      bumpScale: 0.015,
      sheen: 0.25,
      sheenColor: new THREE.Color('#434A55'),
      envMapIntensity: 0.85,
    });

    const absMat = new THREE.MeshPhysicalMaterial({
      color: '#1C1F24',
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.22,
      clearcoatRoughness: 0.34,
      envMapIntensity: 1.15,
    });

    const cableMat = new THREE.MeshStandardMaterial({
      color: '#101215',
      roughness: 0.72,
      metalness: 0.08,
    });

    const screwMat = new THREE.MeshStandardMaterial({
      color: '#343A44',
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.2,
    });

    const pcbMat = new THREE.MeshStandardMaterial({
      map: textures.pcbColor,
      roughness: 0.48,
      roughnessMap: textures.pcbRoughness,
      metalness: 0.18,
      envMapIntensity: 0.9,
    });

    const memsCanMat = new THREE.MeshStandardMaterial({
      color: '#9BA2AC',
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 1.35,
    });

    const patchMat = new THREE.MeshPhysicalMaterial({
      map: textures.patchColor,
      roughness: 0.72,
      metalness: 0.04,
      bumpMap: textures.twillBump,
      bumpScale: 0.005,
      envMapIntensity: 0.8,
    });
    patchMatRef.current = patchMat;

    const neopreneMat = new THREE.MeshPhysicalMaterial({
      color: '#17191E',
      roughness: 0.78,
      metalness: 0.03,
      bumpMap: textures.neopreneBump,
      bumpScale: 0.01,
      sheen: 0.3,
      sheenColor: new THREE.Color('#454C57'),
      envMapIntensity: 0.85,
    });

    const siliconMat = new THREE.MeshStandardMaterial({
      color: '#0D1014',
      roughness: 0.28,
      metalness: 0.45,
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
    });

    return {
      twillMat,
      innerLiningMat,
      brimMat,
      absMat,
      cableMat,
      screwMat,
      pcbMat,
      memsCanMat,
      patchMat,
      neopreneMat,
      siliconMat,
    };
  }, [textures]);

  // 6 crown ventilation eyelets placed mid-panel
  const eyeletTransforms = useMemo(() => {
    const angles = [
      Math.PI / 6,
      Math.PI / 2,
      (5 * Math.PI) / 6,
      (7 * Math.PI) / 6,
      (3 * Math.PI) / 2,
      (11 * Math.PI) / 6,
    ];
    const phi = Math.PI * 0.24;
    const up = new THREE.Vector3(0, 0, 1);
    return angles.map((ang) => {
      const r = 0.76 * Math.sin(phi);
      const x = Math.sin(ang) * r * 0.94;
      const z = Math.cos(ang) * r * 1.07;
      let y = 0.76 * Math.cos(phi) * 0.88;
      if (z > 0) y += 0.025 * Math.pow(Math.cos(phi), 0.7) * (z / 0.76);
      const normal = new THREE.Vector3(x / 0.94, y / 0.88, z / 1.07).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
      const euler = new THREE.Euler().setFromQuaternion(quat);
      return {
        pos: [x, y, z] as [number, number, number],
        rot: [euler.x, euler.y, euler.z] as [number, number, number],
      };
    });
  }, []);

  useEffect(() => {
    const mesh = compassTicksRef.current;
    if (mesh) {
      const dummy = new THREE.Object3D();
      for (let i = 0; i < 36; i++) {
        const ang = (i / 36) * Math.PI * 2;
        const isCardinal = i % 9 === 0;
        const r = 1.56;
        dummy.position.set(Math.sin(ang) * r, 0, Math.cos(ang) * r);
        dummy.rotation.set(0, ang, 0);
        dummy.scale.set(isCardinal ? 1.8 : 1, 1, isCardinal ? 2.1 : 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }

    return () => {
      textures.dispose();
      crownGeo.dispose();
      seamGeos.forEach((g) => g.dispose());
      visorGeo.dispose();
      cableGeo.dispose();
      strapGeo.dispose();
      bandGeo.dispose();
      podShellGeo.dispose();
      podCapGeo.dispose();
      tickGeo.dispose();
      eyeletGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [
    textures,
    crownGeo,
    seamGeos,
    visorGeo,
    cableGeo,
    strapGeo,
    bandGeo,
    podShellGeo,
    podCapGeo,
    tickGeo,
    eyeletGeo,
    materials,
  ]);

  const anim = useRef({
    explode: 0,
    floatY: 0,
    rotX: 0,
    rotY: 0,
    podEmissive: 0,
    micEmissive: [0, 0, 0, 0],
    motorPulse: 0,
    wavePhase: 0,
  });

  // 4 INMP441 microphone capsules positioned on cap perimeter:
  // 0: Wearer's Right (-X)
  // 1: Front (+Z)
  // 2: Back (-Z)
  // 3: Wearer's Left (+X)
  const micConfigs = useMemo(
    () => [
      {
        pos: [-0.70, 0.14, 0.13] as [number, number, number],
        rot: [0.06, -Math.PI * 0.45, -0.14] as [number, number, number],
      },
      {
        pos: [0.0, 0.14, 0.79] as [number, number, number],
        rot: [-0.22, 0, 0] as [number, number, number],
      },
      {
        pos: [0.0, 0.16, -0.77] as [number, number, number],
        rot: [0.22, Math.PI, 0] as [number, number, number],
      },
      {
        pos: [0.70, 0.14, 0.13] as [number, number, number],
        rot: [0.06, Math.PI * 0.45, 0.14] as [number, number, number],
      },
    ],
    []
  );

  // 4 wristband directional haptic motors around inner band (0: front, 1: right, 2: back, 3: left)
  const motorConfigs = useMemo(
    () => [
      {
        key: 'front',
        pos: [0, 0.02, 0.34] as [number, number, number],
        rot: [Math.PI / 2, 0, 0] as [number, number, number],
      },
      {
        key: 'right',
        pos: [-0.49, 0.0, 0] as [number, number, number],
        rot: [0, 0, Math.PI / 2] as [number, number, number],
      },
      {
        key: 'back',
        pos: [0, 0.0, -0.34] as [number, number, number],
        rot: [Math.PI / 2, 0, 0] as [number, number, number],
      },
      {
        key: 'left',
        pos: [0.49, 0.0, 0] as [number, number, number],
        rot: [0, 0, Math.PI / 2] as [number, number, number],
      },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const {
      section,
      hiwProgress,
      engProgress,
      pointer,
      hoveredPart,
      alertDirection,
      inspectMode,
      inspectExploded,
      reducedMotion,
    } = scrollState;
    const a = anim.current;
    const dirCfg = DIRECTION_MAP[alertDirection];

    // Idle float + subtle cursor parallax in Hero (section 0) and Mission (section 6)
    const idleAllowed = !reducedMotion && !inspectMode;
    const targetFloatY =
      idleAllowed && (section === 0 || section === 6) ? Math.sin(t * 1.1) * 0.022 : 0;
    const targetParallaxX =
      idleAllowed && (section === 0 || section === 6) ? -pointer.y * 0.044 : 0;
    const targetParallaxY =
      idleAllowed && (section === 0 || section === 6) ? pointer.x * 0.044 : 0;

    a.floatY = THREE.MathUtils.damp(a.floatY, targetFloatY, 5, delta);
    a.rotX = THREE.MathUtils.damp(a.rotX, targetParallaxX, 5, delta);
    a.rotY = THREE.MathUtils.damp(a.rotY, targetParallaxY, 5, delta);

    if (rootRef.current) {
      rootRef.current.position.y = a.floatY;
      rootRef.current.rotation.x = a.rotX;

      // Distinct, poised hardware orientation beats (no continuous spinning)
      let baseYaw = 0.52;
      if (inspectMode) {
        baseYaw = 0.52;
      } else if (section === 0) {
        baseYaw = 0.52;
      } else if (section === 1) {
        baseYaw = 0.44;
      } else if (section === 2) {
        if (hiwProgress < 0.25) {
          baseYaw =
            alertDirection === 'left' ? -0.45 : alertDirection === 'back' ? 0.95 : 0.46;
        } else if (hiwProgress < 0.5) {
          baseYaw = 0.62;
        } else if (hiwProgress < 0.75) {
          baseYaw = 0.26;
        } else {
          baseYaw = 0.50;
        }
      } else if (section === 3) {
        baseYaw = 0.36;
      } else if (section === 4) {
        baseYaw = 0.58;
      } else if (section === 5) {
        baseYaw = 0.32;
      } else {
        baseYaw = 0.52;
      }

      rootRef.current.rotation.y = THREE.MathUtils.damp(
        rootRef.current.rotation.y,
        baseYaw + a.rotY,
        5,
        delta
      );
    }

    // Exploded anatomy state in Section 5 (Engineering) or Inspect Mode Exploded toggle
    const targetExplode =
      inspectMode && inspectExploded ? 0.92 : section === 4 ? engProgress : 0;
    a.explode = THREE.MathUtils.damp(a.explode, targetExplode, 6, delta);

    if (mcuCoverRef.current && mcuTinyMlRef.current) {
      mcuCoverRef.current.position.x = -a.explode * 0.52;
      mcuTinyMlRef.current.position.x = -a.explode * 0.26;
    }
    if (micsGroupRef.current) {
      micsGroupRef.current.scale.setScalar(1 + a.explode * 0.18);
    }

    // Wristband position cleanly separates or centers based on narrative beat
    if (bandGroupRef.current) {
      const isBandFocus =
        !inspectMode && section === 2 && hiwProgress >= 0.48 && hiwProgress < 0.76;
      const isExploded = a.explode > 0.05;
      const bandTargetX = isBandFocus
        ? 0.0
        : isExploded
          ? 0.86 + a.explode * 0.16
          : 0.74;
      const bandTargetY = isBandFocus ? -0.52 : -0.44;
      const bandTargetZ = isBandFocus ? 0.62 : 0.42;
      const bandTargetScale = isBandFocus ? 1.15 : 0.76;

      bandGroupRef.current.position.x = THREE.MathUtils.damp(
        bandGroupRef.current.position.x,
        bandTargetX,
        6,
        delta
      );
      bandGroupRef.current.position.y = THREE.MathUtils.damp(
        bandGroupRef.current.position.y,
        bandTargetY,
        6,
        delta
      );
      bandGroupRef.current.position.z = THREE.MathUtils.damp(
        bandGroupRef.current.position.z,
        bandTargetZ,
        6,
        delta
      );
      bandGroupRef.current.scale.setScalar(
        THREE.MathUtils.damp(bandGroupRef.current.scale.x, bandTargetScale, 6, delta)
      );

      const hapticActive =
        !inspectMode &&
        section === 2 &&
        hiwProgress >= 0.5 &&
        hiwProgress < 0.78 &&
        !reducedMotion;
      a.motorPulse = THREE.MathUtils.damp(a.motorPulse, hapticActive ? 1 : 0, 8, delta);
      if (a.motorPulse > 0.02) {
        const buzz = Math.sin(t * 58) * 0.008 * a.motorPulse;
        bandGroupRef.current.rotation.z = buzz;
        bandGroupRef.current.position.x += Math.cos(t * 64) * 0.005 * a.motorPulse;
      } else {
        bandGroupRef.current.rotation.z = THREE.MathUtils.damp(
          bandGroupRef.current.rotation.z,
          -0.08,
          6,
          delta
        );
      }
    }

    // Explode the 4 inner wristband motors slightly in Engineering / Inspect Exploded
    motorGroupRefs.current.forEach((mg, idx) => {
      if (!mg) return;
      const cfg = motorConfigs[idx];
      const lift = a.explode * 0.12;
      mg.position.set(
        cfg.pos[0] * (1 + lift),
        cfg.pos[1] + a.explode * 0.26,
        cfg.pos[2] * (1 + lift)
      );
    });

    // Subtle MCU silicon highlight
    const mcuFocus =
      hoveredPart === 'mcu' ||
      (!inspectMode && section === 2 && hiwProgress >= 0.25 && hiwProgress < 0.52);
    a.podEmissive = THREE.MathUtils.damp(a.podEmissive, mcuFocus ? 1 : 0, 7, delta);
    materials.siliconMat.emissive.copy(ACCENT).multiplyScalar(a.podEmissive * 0.75);
    materials.siliconMat.emissiveIntensity = a.podEmissive * 0.95;

    // INMP441 LED triggers: TDOA staggered arrival by active direction or hover on 'mics'
    micLedRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const hitByWave =
        !inspectMode &&
        section === 2 &&
        hiwProgress >= dirCfg.micThresholds[idx] &&
        hiwProgress < 0.62;
      const active = hoveredPart === 'mics' || hitByWave;
      a.micEmissive[idx] = THREE.MathUtils.damp(a.micEmissive[idx], active ? 1 : 0, 9, delta);
      mat.emissive.copy(ACCENT_BRIGHT);
      mat.emissiveIntensity = a.micEmissive[idx] * 2.2;
      mat.color.copy(a.micEmissive[idx] > 0.2 ? ACCENT_BRIGHT : DARK_ZERO);
    });

    // Matching directional wristband actuator highlight
    motorMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const isActiveMotor = idx === dirCfg.motorIdx;
      const on =
        (isActiveMotor &&
          !inspectMode &&
          section === 2 &&
          hiwProgress >= 0.48 &&
          hiwProgress < 0.82) ||
        hoveredPart === 'band';
      const pulseFactor =
        isActiveMotor && on && !reducedMotion
          ? 0.75 + 0.25 * Math.sin(t * 24)
          : on
            ? 0.85
            : 0;
      mat.emissive.copy(ACCENT);
      mat.emissiveIntensity = THREE.MathUtils.damp(
        mat.emissiveIntensity,
        pulseFactor * 2.0,
        8,
        delta
      );
    });

    // Incoming >95 dB acoustic wavefronts oriented dynamically to alertDirection
    const inHiw = !inspectMode && section === 2;
    const waveVisibility = inHiw && hiwProgress < 0.55 ? 1 : 0;
    if (waveGroupRef.current) {
      waveGroupRef.current.position.set(...dirCfg.wavePos);
      waveGroupRef.current.rotation.set(...dirCfg.waveRot);
    }

    if (!reducedMotion) {
      a.wavePhase = (a.wavePhase + delta * 0.55) % 1;
    }
    waveMeshRefs.current.forEach((wm, idx) => {
      const mat = waveMatRefs.current[idx];
      if (!wm || !mat) return;
      const phase = (a.wavePhase + idx * 0.33) % 1;
      const scale = 0.2 + phase * 1.8;
      wm.scale.set(scale, scale, 1);
      const targetOp =
        waveVisibility * (1 - phase) * 0.68 * THREE.MathUtils.clamp(hiwProgress * 6, 0, 1);
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 8, delta);
    });

    // TDOA rays dynamically connecting incoming source direction to all 4 mics
    const [sx, sz] = dirCfg.source;
    tdoaLineMeshRefs.current.forEach((lm, idx) => {
      const mat = tdoaLineMatRefs.current[idx];
      if (!lm || !mat) return;
      const [mx, , mz] = micConfigs[idx].pos;
      const dx = mx - sx;
      const dz = mz - sz;
      const len = Math.hypot(dx, dz);
      lm.position.set((sx + mx) * 0.5, 0.83, (sz + mz) * 0.5);
      lm.rotation.set(0, Math.atan2(-dz, dx), 0);
      lm.scale.set(len, 1, 1);

      const show =
        inHiw && hiwProgress >= dirCfg.micThresholds[idx] && hiwProgress < 0.6;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, show ? 0.72 : 0, 8, delta);
    });

    // Ground quadrant sector highlight oriented cleanly to alertDirection
    if (quadSectorMeshRef.current && quadSectorMatRef.current) {
      quadSectorMeshRef.current.rotation.z = dirCfg.sectorRotZ;
      const hot = inHiw && hiwProgress >= 0.32 && hiwProgress < 0.85;
      quadSectorMatRef.current.opacity = THREE.MathUtils.damp(
        quadSectorMatRef.current.opacity,
        hot ? 0.26 : 0.0,
        6,
        delta
      );
    }

    // Forward vision cone (+Z) vs 360° completion perimeter (Beat 4)
    if (forwardConeMatRef.current && ring360MatRef.current) {
      const showCone = section === 0 || (inHiw && hiwProgress >= 0.7);
      const full360 = inHiw && hiwProgress >= 0.74;
      forwardConeMatRef.current.opacity = THREE.MathUtils.damp(
        forwardConeMatRef.current.opacity,
        showCone ? (full360 ? 0.16 : 0.1) : 0.03,
        6,
        delta
      );
      ring360MatRef.current.opacity = THREE.MathUtils.damp(
        ring360MatRef.current.opacity,
        full360 ? 0.68 : 0.12,
        6,
        delta
      );
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {/* CAP ASSEMBLY */}
      <group ref={capGroupRef} position={[0, 0.1, 0]}>
        {/* Sculpted 6-panel twill crown + inner lining */}
        <mesh geometry={crownGeo} material={materials.twillMat} castShadow receiveShadow />
        <mesh
          geometry={crownGeo}
          material={materials.innerLiningMat}
          scale={[0.985, 0.985, 0.985]}
        />

        {/* Subtle radial panel seam ridges */}
        {seamGeos.map((g, i) => (
          <mesh key={i} geometry={g} material={materials.twillMat} />
        ))}

        {/* 6 ventilation eyelets */}
        {eyeletTransforms.map((et, i) => (
          <mesh
            key={i}
            geometry={eyeletGeo}
            material={materials.cableMat}
            position={et.pos}
            rotation={et.rot}
          />
        ))}

        {/* Rear adjustable fabric strap & buckle clasp */}
        <mesh geometry={strapGeo} material={materials.twillMat} />
        <mesh position={[0, 0.02, -0.815]} material={materials.absMat}>
          <boxGeometry args={[0.14, 0.055, 0.026]} />
        </mesh>

        {/* Top crown button */}
        <mesh position={[0, 0.676, 0]} material={materials.twillMat}>
          <cylinderGeometry args={[0.046, 0.048, 0.024, 24]} />
        </mesh>

        {/* Curved tapered visor / brim with top-stitch bump */}
        <mesh
          geometry={visorGeo}
          material={materials.brimMat}
          position={[0, 0.04, 0]}
          castShadow
          receiveShadow
        />

        {/* Circular Cochlea Cap patch on front crown */}
        <mesh position={[0, 0.375, 0.758]} rotation={[-0.44, 0, 0]} material={materials.patchMat}>
          <circleGeometry args={[0.145, 36]} />
        </mesh>

        {/* Braided sensor wire routing from right MCU housing to right INMP441 PCB */}
        <mesh geometry={cableGeo} material={materials.cableMat} />

        {/* 4x INMP441 Digital MEMS Microphone Modules */}
        <group ref={micsGroupRef}>
          {micConfigs.map((cfg, idx) => (
            <group key={idx} position={cfg.pos} rotation={cfg.rot}>
              <mesh material={materials.pcbMat}>
                <boxGeometry args={[0.11, 0.11, 0.016]} />
              </mesh>
              <mesh position={[0, 0.005, 0.014]} material={materials.memsCanMat}>
                <boxGeometry args={[0.038, 0.038, 0.014]} />
              </mesh>
              <mesh position={[0, 0.005, 0.022]}>
                <cylinderGeometry args={[0.007, 0.007, 0.004, 16]} />
                <meshStandardMaterial
                  ref={(el) => {
                    micLedRefs.current[idx] = el;
                  }}
                  color="#000000"
                  roughness={0.3}
                  metalness={0.2}
                />
              </mesh>
            </group>
          ))}
        </group>

        {/* Side MCU + TinyML Processing Pod (wearer's right temple, -X) */}
        <group ref={mcuPodRef} position={[-0.71, 0.13, -0.14]} rotation={[0.04, -0.16, -0.06]}>
          <mesh position={[0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.absMat}>
            <boxGeometry args={[0.31, 0.21, 0.035]} />
          </mesh>

          <group ref={mcuTinyMlRef}>
            <mesh position={[-0.01, 0, 0]} material={materials.pcbMat}>
              <boxGeometry args={[0.016, 0.18, 0.26]} />
            </mesh>
            <mesh position={[-0.022, 0.01, 0.02]} material={materials.siliconMat}>
              <boxGeometry args={[0.014, 0.07, 0.07]} />
            </mesh>
            <mesh position={[-0.02, -0.04, -0.055]} material={materials.screwMat}>
              <boxGeometry args={[0.01, 0.042, 0.05]} />
            </mesh>
          </group>

          <group ref={mcuCoverRef}>
            <mesh
              position={[-0.026, 0, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              geometry={podShellGeo}
              material={materials.absMat}
            />
            <mesh
              position={[-0.056, 0, 0]}
              rotation={[0, -Math.PI / 2, 0]}
              geometry={podCapGeo}
              material={materials.absMat}
            />
            {[
              [-0.058, 0.078, 0.118],
              [-0.058, 0.078, -0.118],
              [-0.058, -0.078, 0.118],
              [-0.058, -0.078, -0.118],
            ].map((sPos, sIdx) => (
              <mesh
                key={sIdx}
                position={sPos as [number, number, number]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.screwMat}
              >
                <cylinderGeometry args={[0.01, 0.01, 0.006, 12]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      {/* HAPTIC WRISTBAND ASSEMBLY */}
      <group
        ref={bandGroupRef}
        position={[0.74, -0.44, 0.42]}
        rotation={[0.16, -0.42, -0.08]}
        scale={0.76}
      >
        <mesh geometry={bandGeo} material={materials.neopreneMat} />

        {/* Side D-ring clasp & Velcro overlap strap */}
        <group position={[0.525, 0.0, -0.01]} rotation={[0, 0.12, 0]}>
          <mesh material={materials.absMat}>
            <boxGeometry args={[0.045, 0.22, 0.055]} />
          </mesh>
          <mesh position={[0.01, 0, -0.05]} material={materials.neopreneMat}>
            <boxGeometry args={[0.028, 0.21, 0.13]} />
          </mesh>
        </group>

        {/* Circular Cochlea Cap patch on wristband front */}
        <mesh position={[-0.18, 0.015, 0.37]} rotation={[0, -0.25, 0]} material={materials.patchMat}>
          <circleGeometry args={[0.082, 32]} />
        </mesh>

        {/* Wristband rounded controller pod */}
        <group position={[0.24, 0.01, 0.3]} rotation={[0, 0.56, 0]}>
          <mesh geometry={podShellGeo} scale={[0.72, 0.72, 0.85]} material={materials.absMat} />
          <mesh
            position={[0, 0, 0.025]}
            geometry={podCapGeo}
            scale={[0.7, 0.7, 0.8]}
            material={materials.absMat}
          />
          {[
            [-0.082, 0.054, 0.032],
            [0.082, 0.054, 0.032],
            [-0.082, -0.054, 0.032],
            [0.082, -0.054, 0.032],
          ].map((sPos, sIdx) => (
            <mesh
              key={sIdx}
              position={sPos as [number, number, number]}
              rotation={[Math.PI / 2, 0, 0]}
              material={materials.screwMat}
            >
              <cylinderGeometry args={[0.008, 0.008, 0.005, 12]} />
            </mesh>
          ))}
        </group>

        {/* 4 Dedicated Directional Haptic Coin Actuators */}
        {motorConfigs.map((m, idx) => (
          <group
            key={m.key}
            ref={(el) => {
              motorGroupRefs.current[idx] = el;
            }}
            position={m.pos}
            rotation={m.rot}
          >
            <mesh>
              <cylinderGeometry args={[0.044, 0.044, 0.022, 24]} />
              <meshStandardMaterial
                ref={(el) => {
                  motorMatRefs.current[idx] = el;
                }}
                color="#262B34"
                roughness={0.3}
                metalness={0.78}
                emissive="#28C8B8"
                emissiveIntensity={0}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3D ACOUSTIC & SPATIAL TELEMETRY RIG */}
      <group ref={acousticRef} position={[0, -0.68, 0]}>
        {[0.85, 1.24, 1.56].map((r, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.003, r, 96]} />
            <meshBasicMaterial
              color="#F5F4F0"
              transparent
              opacity={i === 1 ? 0.12 : 0.06}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}

        <instancedMesh ref={compassTicksRef} args={[tickGeo, undefined, 36]}>
          <meshBasicMaterial color="#F5F4F0" transparent opacity={0.16} depthWrite={false} />
        </instancedMesh>

        {/* Forward visual awareness cone (+Z, ~103°) */}
        <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 2 - 0.9]}>
          <ringGeometry args={[0.18, 1.54, 32, 1, 0, 1.8]} />
          <meshBasicMaterial
            ref={forwardConeMatRef}
            color="#F5F4F0"
            transparent
            opacity={0.08}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Directional quadrant highlight sector (dynamically rotated to active alertDirection) */}
        <mesh ref={quadSectorMeshRef} rotation={[-Math.PI / 2, 0, (3 * Math.PI) / 4]}>
          <ringGeometry args={[0.85, 1.54, 32, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial
            ref={quadSectorMatRef}
            color="#28C8B8"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Full 360° completion perimeter ring (Beat 4) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[1.535, 1.565, 96]} />
          <meshBasicMaterial
            ref={ring360MatRef}
            color="#28C8B8"
            transparent
            opacity={0.12}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Incoming >95 dB acoustic wavefronts from active alertDirection */}
        <group ref={waveGroupRef} position={[-2.15, 0.72, 0.05]} rotation={[0, Math.PI / 2, 0]}>
          {[0, 1, 2].map((wIdx) => (
            <mesh
              key={wIdx}
              ref={(el) => {
                waveMeshRefs.current[wIdx] = el;
              }}
            >
              <ringGeometry args={[0.42, 0.44, 48]} />
              <meshBasicMaterial
                ref={(el) => {
                  waveMatRefs.current[wIdx] = el;
                }}
                color="#F5F4F0"
                transparent
                opacity={0}
                side={THREE.DoubleSide}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>

        {/* TDOA signal ray lines to the 4 mics (scaled dynamically in useFrame) */}
        {micConfigs.map((_, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              tdoaLineMeshRefs.current[idx] = el;
            }}
          >
            <boxGeometry args={[1, 0.004, 0.004]} />
            <meshBasicMaterial
              ref={(el) => {
                tdoaLineMatRefs.current[idx] = el;
              }}
              color="#28C8B8"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
