'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { scrollState } from '@/lib/scrollStore';
import { createHardwareTextures } from './textures';

const ACCENT = new THREE.Color('#138A72');
const ACCENT_BRIGHT = new THREE.Color('#1FA88F');
const HAZARD = new THREE.Color('#C93B37');
const DARK_ZERO = new THREE.Color('#000000');

function buildCrownGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.76, 64, 40, 0, Math.PI * 2, 0, Math.PI * 0.54);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const rHoriz = Math.hypot(v.x, v.z);
    const normY = THREE.MathUtils.clamp(v.y / 0.76, 0, 1);

    // Oval head footprint + structured front panel buckram taper
    let sx = v.x * 0.94;
    let sz = v.z * 1.07;
    let sy = v.y * 0.88;

    // Slight structured forehead fullness (+Z) and gentle rear taper (-Z)
    if (v.z > 0) {
      sz += 0.04 * Math.sin(normY * Math.PI) * (v.z / 0.76);
      sy += 0.025 * Math.pow(normY, 0.7) * (v.z / 0.76);
    } else {
      sy -= 0.02 * (1 - normY) * (-v.z / 0.76);
    }

    // Subtle 6-panel seam pinch grooves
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
  const angles = [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3];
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
  // Curved tapered cap brim built on a parametric grid with thickness
  const segU = 36;
  const segV = 18;
  const geo = new THREE.BoxGeometry(1.18, 0.026, 0.72, segU, 1, segV);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i); // -0.36 (brow root) -> +0.36 (front tip)

    const u = x / 0.59; // -1 .. +1
    const v = THREE.MathUtils.clamp((z + 0.36) / 0.72, 0, 1); // 0 (brow) .. 1 (tip)

    // Taper width cleanly toward the rounded visor tip
    const widthScale = 1.0 - 0.38 * Math.pow(v, 1.85);
    const nx = x * widthScale;

    // Curve front profile forward as a rounded bill
    const arcPull = Math.cos(u * Math.PI * 0.48);
    const nz = 0.54 + v * (0.52 + 0.16 * arcPull) - (1 - arcPull) * 0.14;

    // Realistic ergonomic brim arch across X and subtle downward droop forward
    const archY = -0.14 * Math.pow(Math.abs(u), 1.75) * (0.35 + 0.65 * v);
    const droopY = -0.11 * Math.pow(v, 1.35) + 0.015;
    const ny = y + archY + droopY;

    pos.setXYZ(i, nx, ny, nz);
  }

  geo.computeVertexNormals();
  return geo;
}

function buildWristbandGeometry(): THREE.BufferGeometry {
  // Elliptical contoured band with open rear gap / overlap look matching photo 2
  const segU = 64;
  const segV = 16;
  const geo = new THREE.CylinderGeometry(0.46, 0.48, 0.24, segU, segV, false);
  // Make it a hollow sculpted band by building inner + outer wall via radial extrusion
  geo.dispose();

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

  // Taper vertical height slightly on back clasp side (+Z -> higher front face, lower rear clasp)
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

function buildRoundedPodGeometry(width: number, height: number, depth: number, radius: number): THREE.ExtrudeGeometry {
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

  const textures = useMemo(() => createHardwareTextures(), []);
  const crownGeo = useMemo(() => buildCrownGeometry(), []);
  const seamGeos = useMemo(() => buildCrownSeamGeometries(), []);
  const visorGeo = useMemo(() => buildVisorGeometry(), []);
  const bandGeo = useMemo(() => buildWristbandGeometry(), []);
  const podShellGeo = useMemo(() => buildRoundedPodGeometry(0.32, 0.22, 0.055, 0.055), []);
  const podCapGeo = useMemo(() => buildRoundedPodGeometry(0.24, 0.16, 0.02, 0.04), []);
  const tickGeo = useMemo(() => new THREE.BoxGeometry(0.008, 0.002, 0.045), []);

  // Materials managed cleanly for disposal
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
      sheenColor: new THREE.Color('#2A2F38'),
      envMapIntensity: 0.85,
    });

    const brimMat = new THREE.MeshPhysicalMaterial({
      color: '#14161A',
      roughness: 0.82,
      metalness: 0.05,
      bumpMap: textures.twillBump,
      bumpScale: 0.01,
      sheen: 0.25,
      sheenColor: new THREE.Color('#262B33'),
      envMapIntensity: 0.8,
    });

    const absMat = new THREE.MeshPhysicalMaterial({
      color: '#1C1F24',
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.2,
      clearcoatRoughness: 0.35,
      envMapIntensity: 1.15,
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
      bumpScale: 0.006,
      envMapIntensity: 0.8,
    });

    const neopreneMat = new THREE.MeshPhysicalMaterial({
      color: '#17191E',
      roughness: 0.78,
      metalness: 0.03,
      bumpMap: textures.neopreneBump,
      bumpScale: 0.01,
      sheen: 0.3,
      sheenColor: new THREE.Color('#282D36'),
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
      brimMat,
      absMat,
      screwMat,
      pcbMat,
      memsCanMat,
      patchMat,
      neopreneMat,
      siliconMat,
    };
  }, [textures]);

  useEffect(() => {
    // Populate compass tick InstancedMesh (36 ticks in 1 draw call)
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
      bandGeo.dispose();
      podShellGeo.dispose();
      podCapGeo.dispose();
      tickGeo.dispose();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [textures, crownGeo, seamGeos, visorGeo, bandGeo, podShellGeo, podCapGeo, tickGeo, materials]);

  // Smooth damped animation state
  const anim = useRef({
    explode: 0,
    bandOffset: 0,
    floatY: 0,
    rotX: 0,
    rotY: 0,
    podEmissive: 0,
    micEmissive: [0, 0, 0, 0],
    motorPulse: 0,
    wavePhase: 0,
  });

  // 4 INMP441 microphone capsules positioned on cap perimeter:
  // 0: Wearer's Right (side near MCU pod, visible in ¾ view at -X)
  // 1: Front (just below Cochlea Cap patch at +Z)
  // 2: Back (-Z)
  // 3: Wearer's Left (+X)
  const micConfigs = useMemo(
    () => [
      { pos: [-0.71, 0.16, 0.15] as [number, number, number], rot: [0.06, -Math.PI * 0.45, -0.14] as [number, number, number], order: 0 },
      { pos: [0.0, 0.16, 0.80] as [number, number, number], rot: [-0.22, 0, 0] as [number, number, number], order: 1 },
      { pos: [0.0, 0.18, -0.78] as [number, number, number], rot: [0.22, Math.PI, 0] as [number, number, number], order: 2 },
      { pos: [0.71, 0.16, 0.15] as [number, number, number], rot: [0.06, Math.PI * 0.45, 0.14] as [number, number, number], order: 3 },
    ],
    []
  );

  // 4 wristband directional haptic motors around inner band (front, right, back, left)
  const motorConfigs = useMemo(
    () => [
      { key: 'front', pos: [0, 0.02, 0.34] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number] },
      { key: 'right', pos: [-0.49, 0.0, 0] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number] },
      { key: 'back', pos: [0, 0.0, -0.34] as [number, number, number], rot: [Math.PI / 2, 0, 0] as [number, number, number] },
      { key: 'left', pos: [0.49, 0.0, 0] as [number, number, number], rot: [0, 0, Math.PI / 2] as [number, number, number] },
    ],
    []
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.getElapsedTime();
    const { progress, section, hiwProgress, engProgress, pointer, hoveredPart, inspectMode, reducedMotion } = scrollState;
    const a = anim.current;

    // Idle float + subtle cursor parallax in Hero (section 0) and Mission (section 6)
    const idleAllowed = !reducedMotion && !inspectMode;
    const targetFloatY = idleAllowed && (section === 0 || section === 6) ? Math.sin(t * 1.15) * 0.025 : 0;
    const targetParallaxX = idleAllowed && (section === 0 || section === 6) ? -pointer.y * 0.052 : 0; // ~±3°
    const targetParallaxY = idleAllowed && (section === 0 || section === 6) ? pointer.x * 0.052 : 0;

    a.floatY = THREE.MathUtils.damp(a.floatY, targetFloatY, 5, delta);
    a.rotX = THREE.MathUtils.damp(a.rotX, targetParallaxX, 5, delta);
    a.rotY = THREE.MathUtils.damp(a.rotY, targetParallaxY, 5, delta);

    if (rootRef.current) {
      rootRef.current.position.y = a.floatY;
      rootRef.current.rotation.x = a.rotX;
      // Continuous authored yaw rotation across all 7 scroll sections
      let baseYaw = 0.54;
      if (section === 0) {
        baseYaw = 0.54 + progress * 1.4;
      } else if (section === 1) {
        baseYaw = 0.88 + Math.sin(progress * Math.PI * 2) * 0.14;
      } else if (section === 2) {
        baseYaw = 0.48 + hiwProgress * 0.72;
      } else if (section === 3) {
        baseYaw = 0.28 + progress * 0.45;
      } else if (section === 4) {
        baseYaw = 0.42 + engProgress * 0.78;
      } else if (section === 5) {
        baseYaw = -0.35 + progress * 0.55;
      } else {
        baseYaw = 0.54;
      }
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, baseYaw + a.rotY, 5, delta);
    }

    // Exploded anatomy state in Section 5 (Engineering: section === 4)
    const targetExplode = section === 4 ? engProgress : 0;
    a.explode = THREE.MathUtils.damp(a.explode, targetExplode, 6, delta);

    if (mcuCoverRef.current && mcuTinyMlRef.current) {
      mcuCoverRef.current.position.x = -a.explode * 0.52;
      mcuTinyMlRef.current.position.x = -a.explode * 0.26;
    }
    if (micsGroupRef.current) {
      const micExplodeScale = 1 + a.explode * 0.18;
      micsGroupRef.current.scale.setScalar(micExplodeScale);
    }

    // Wristband position smoothly separates or centers based on narrative beat
    if (bandGroupRef.current) {
      const isBandFocus = section === 2 && hiwProgress >= 0.48 && hiwProgress < 0.78;
      const isRoadmapBring = section === 5;
      const bandTargetX = isBandFocus ? 0.0 : section === 4 ? 0.88 + a.explode * 0.16 : isRoadmapBring ? 0.56 : 0.74;
      const bandTargetY = isBandFocus ? -0.52 : isRoadmapBring ? -0.42 : -0.44;
      const bandTargetZ = isBandFocus ? 0.62 : isRoadmapBring ? 0.56 : 0.42;
      const bandTargetScale = isBandFocus ? 1.15 : isRoadmapBring ? 0.86 : 0.76;
      bandGroupRef.current.position.x = THREE.MathUtils.damp(bandGroupRef.current.position.x, bandTargetX, 6, delta);
      bandGroupRef.current.position.y = THREE.MathUtils.damp(bandGroupRef.current.position.y, bandTargetY, 6, delta);
      bandGroupRef.current.position.z = THREE.MathUtils.damp(bandGroupRef.current.position.z, bandTargetZ, 6, delta);
      bandGroupRef.current.scale.setScalar(THREE.MathUtils.damp(bandGroupRef.current.scale.x, bandTargetScale, 6, delta));

      // Micro-vibration on wristband during Beat 3 ("Haptic Alert Fires")
      const hapticActive = section === 2 && hiwProgress >= 0.50 && hiwProgress < 0.78 && !reducedMotion;
      a.motorPulse = THREE.MathUtils.damp(a.motorPulse, hapticActive ? 1 : 0, 8, delta);
      if (a.motorPulse > 0.02) {
        const buzz = Math.sin(t * 58) * 0.008 * a.motorPulse;
        bandGroupRef.current.rotation.z = buzz;
        bandGroupRef.current.position.x += Math.cos(t * 64) * 0.005 * a.motorPulse;
      } else {
        bandGroupRef.current.rotation.z = THREE.MathUtils.damp(bandGroupRef.current.rotation.z, -0.08, 6, delta);
      }
    }

    // Explode the 4 inner wristband motors slightly in Section 5 so all 4 actuators are readable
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

    // Subtle part highlight when hovering spec cards in Engineering or during HIW Beat 2
    const mcuFocus = hoveredPart === 'mcu' || (section === 2 && hiwProgress >= 0.25 && hiwProgress < 0.52);
    a.podEmissive = THREE.MathUtils.damp(a.podEmissive, mcuFocus ? 1 : 0, 7, delta);
    materials.siliconMat.emissive.copy(ACCENT).multiplyScalar(a.podEmissive * 0.65);
    materials.siliconMat.emissiveIntensity = a.podEmissive * 0.85;

    // INMP441 LED triggers: Beat 2 TDOA staggered arrival or hover on 'mics'
    const micThresholds = [0.22, 0.28, 0.35, 0.42];
    micLedRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const hitByWave = section === 2 && hiwProgress >= micThresholds[idx] && hiwProgress < 0.62;
      const active = hoveredPart === 'mics' || hitByWave;
      a.micEmissive[idx] = THREE.MathUtils.damp(a.micEmissive[idx], active ? 1 : 0, 9, delta);
      mat.emissive.copy(ACCENT_BRIGHT);
      mat.emissiveIntensity = a.micEmissive[idx] * 2.2;
      mat.color.copy(a.micEmissive[idx] > 0.2 ? ACCENT_BRIGHT : DARK_ZERO);
    });

    // Wristband Right motor indicator (index 1 = 'right')
    motorMatRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const isRightMotor = idx === 1;
      const on =
        (isRightMotor && section === 2 && hiwProgress >= 0.48 && hiwProgress < 0.82) ||
        hoveredPart === 'band';
      const pulseFactor = isRightMotor && on && !reducedMotion ? 0.75 + 0.25 * Math.sin(t * 24) : on ? 0.85 : 0;
      mat.emissive.copy(ACCENT);
      mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, pulseFactor * 1.9, 8, delta);
    });

    // Acoustic wavefronts + TDOA rays + 360° perimeter in How It Works (section === 2)
    const inHiw = section === 2;
    const waveVisibility = inHiw && hiwProgress < 0.55 ? 1 : 0;
    if (!reducedMotion) {
      a.wavePhase = (a.wavePhase + delta * 0.55) % 1;
    }
    waveMeshRefs.current.forEach((wm, idx) => {
      const mat = waveMatRefs.current[idx];
      if (!wm || !mat) return;
      const phase = (a.wavePhase + idx * 0.33) % 1;
      const scale = 0.2 + phase * 1.8;
      wm.scale.set(scale, scale, 1);
      const targetOp = waveVisibility * (1 - phase) * 0.68 * THREE.MathUtils.clamp(hiwProgress * 6, 0, 1);
      mat.opacity = THREE.MathUtils.damp(mat.opacity, targetOp, 8, delta);
    });

    // TDOA connecting rays from right hazard source toward the 4 mics
    tdoaLineMeshRefs.current.forEach((lm, idx) => {
      const mat = tdoaLineMatRefs.current[idx];
      if (!lm || !mat) return;
      const show = inHiw && hiwProgress >= micThresholds[idx] && hiwProgress < 0.60;
      mat.opacity = THREE.MathUtils.damp(mat.opacity, show ? 0.72 : 0, 8, delta);
    });

    // Right quadrant sector highlight (Beat 2 -> Beat 3)
    if (quadSectorMatRef.current) {
      const hot = inHiw && hiwProgress >= 0.34 && hiwProgress < 0.85;
      quadSectorMatRef.current.opacity = THREE.MathUtils.damp(quadSectorMatRef.current.opacity, hot ? 0.26 : 0.0, 6, delta);
    }

    // Forward vision cone vs 360° completion perimeter (Beat 4)
    if (forwardConeMatRef.current && ring360MatRef.current) {
      const showCone = section === 0 || (inHiw && hiwProgress >= 0.70);
      const full360 = inHiw && hiwProgress >= 0.74;
      forwardConeMatRef.current.opacity = THREE.MathUtils.damp(
        forwardConeMatRef.current.opacity,
        showCone ? (full360 ? 0.16 : 0.11) : 0.04,
        6,
        delta
      );
      ring360MatRef.current.opacity = THREE.MathUtils.damp(ring360MatRef.current.opacity, full360 ? 0.68 : 0.14, 6, delta);
    }
  });

  return (
    <group ref={rootRef} position={[0, 0.05, 0]}>
      {/* ═══════════════════ CAP ASSEMBLY ═══════════════════ */}
      <group ref={capGroupRef} position={[0, 0.1, 0]}>
        {/* Sculpted 6-panel twill crown */}
        <mesh geometry={crownGeo} material={materials.twillMat} castShadow receiveShadow />

        {/* Subtle radial panel seam ridges */}
        {seamGeos.map((g, i) => (
          <mesh key={i} geometry={g} material={materials.twillMat} />
        ))}

        {/* Top crown button */}
        <mesh position={[0, 0.676, 0]} material={materials.twillMat}>
          <cylinderGeometry args={[0.046, 0.048, 0.024, 24]} />
        </mesh>

        {/* Curved tapered visor / brim */}
        <mesh geometry={visorGeo} material={materials.brimMat} position={[0, 0.04, 0]} castShadow receiveShadow />

        {/* Circular dark-emerald embroidered Cochlea Cap patch on front crown */}
        <mesh position={[0, 0.375, 0.758]} rotation={[-0.44, 0, 0]} material={materials.patchMat}>
          <circleGeometry args={[0.145, 36]} />
        </mesh>

        {/* 4x INMP441 Digital MEMS Microphone Modules */}
        <group ref={micsGroupRef}>
          {micConfigs.map((cfg, idx) => (
            <group key={idx} position={cfg.pos} rotation={cfg.rot}>
              {/* Matte black PCB */}
              <mesh material={materials.pcbMat}>
                <boxGeometry args={[0.11, 0.11, 0.016]} />
              </mesh>
              {/* Brushed steel MEMS acoustic capsule */}
              <mesh position={[0, 0.005, 0.014]} material={materials.memsCanMat}>
                <boxGeometry args={[0.038, 0.038, 0.014]} />
              </mesh>
              {/* Acoustic port hole + micro indicator LED */}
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
          {/* Layer 1: Inner mounting chassis bolted flush against cap */}
          <mesh position={[0.01, 0, 0]} rotation={[0, Math.PI / 2, 0]} material={materials.absMat}>
            <boxGeometry args={[0.31, 0.21, 0.035]} />
          </mesh>

          {/* Layer 2: Internal TinyML MCU silicon PCB (tucked cleanly inside until Section 5 explode) */}
          <group ref={mcuTinyMlRef}>
            <mesh position={[-0.01, 0, 0]} material={materials.pcbMat}>
              <boxGeometry args={[0.016, 0.18, 0.26]} />
            </mesh>
            {/* Main MCU / TinyML QFN Silicon Package */}
            <mesh position={[-0.022, 0.01, 0.02]} material={materials.siliconMat}>
              <boxGeometry args={[0.014, 0.07, 0.07]} />
            </mesh>
            {/* Secondary audio DSP / BLE chip */}
            <mesh position={[-0.02, -0.04, -0.055]} material={materials.screwMat}>
              <boxGeometry args={[0.01, 0.042, 0.05]} />
            </mesh>
          </group>

          {/* Layer 3: Rounded matte ABS outer lid + 4 recessed corner screws (flush at rest) */}
          <group ref={mcuCoverRef}>
            <mesh position={[-0.026, 0, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={podShellGeo} material={materials.absMat} />
            <mesh position={[-0.056, 0, 0]} rotation={[0, -Math.PI / 2, 0]} geometry={podCapGeo} material={materials.absMat} />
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

      {/* ═══════════════════ HAPTIC WRISTBAND ASSEMBLY ═══════════════════ */}
      <group ref={bandGroupRef} position={[0.74, -0.44, 0.42]} rotation={[0.16, -0.42, -0.08]} scale={0.76}>
        {/* Contoured neoprene band body */}
        <mesh geometry={bandGeo} material={materials.neopreneMat} />

        {/* Circular Cochlea Cap patch on wristband front — flush & upright */}
        <mesh position={[-0.18, 0.015, 0.37]} rotation={[0, -0.25, 0]} material={materials.patchMat}>
          <circleGeometry args={[0.082, 32]} />
        </mesh>

        {/* Wristband rounded controller pod */}
        <group position={[0.24, 0.01, 0.30]} rotation={[0, 0.56, 0]}>
          <mesh geometry={podShellGeo} scale={[0.72, 0.72, 0.85]} material={materials.absMat} />
          <mesh position={[0, 0, 0.025]} geometry={podCapGeo} scale={[0.7, 0.7, 0.8]} material={materials.absMat} />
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
                emissive="#1FA88F"
                emissiveIntensity={0}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* ═══════════════════ 3D ACOUSTIC & SPATIAL TELEMETRY RIG ═══════════════════ */}
      <group ref={acousticRef} position={[0, -0.68, 0]}>
        {/* Hairline ground compass rings */}
        {[0.85, 1.24, 1.56].map((r, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[r - 0.003, r, 96]} />
            <meshBasicMaterial color="#0F382C" transparent opacity={i === 1 ? 0.18 : 0.10} side={THREE.DoubleSide} />
          </mesh>
        ))}

        {/* Instanced 36 radial compass degree ticks (1 draw call) */}
        <instancedMesh ref={compassTicksRef} args={[tickGeo, undefined, 36]}>
          <meshBasicMaterial color="#0F382C" transparent opacity={0.24} />
        </instancedMesh>

        {/* Forward visual awareness cone (+Z, +-36 deg) */}
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2 - 0.62]}>
          <ringGeometry args={[0.18, 1.54, 32, 1, 0, 1.24]} />
          <meshBasicMaterial
            ref={forwardConeMatRef}
            color="#138A72"
            transparent
            opacity={0.09}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Wearer's Right Quadrant highlight sector (-X) */}
        <mesh rotation={[-Math.PI / 2, 0, Math.PI - Math.PI / 4]}>
          <ringGeometry args={[0.85, 1.54, 32, 1, 0, Math.PI / 2]} />
          <meshBasicMaterial
            ref={quadSectorMatRef}
            color="#138A72"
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
            color="#138A72"
            transparent
            opacity={0.14}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Incoming >95 dB acoustic wavefronts from Right hazard source (-X) */}
        {[0, 1, 2].map((wIdx) => (
          <mesh
            key={wIdx}
            ref={(el) => {
              waveMeshRefs.current[wIdx] = el;
            }}
            position={[-2.15, 0.72, 0.2]}
            rotation={[0, Math.PI / 2, 0]}
          >
            <ringGeometry args={[0.42, 0.44, 48]} />
            <meshBasicMaterial
              ref={(el) => {
                waveMatRefs.current[wIdx] = el;
              }}
              color="#C93B37"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}

        {/* TDOA signal ray lines to the 4 mics */}
        {micConfigs.map((cfg, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              tdoaLineMeshRefs.current[idx] = el;
            }}
            position={[cfg.pos[0] * 0.65 - 0.55, 0.85, cfg.pos[2] * 0.65]}
            rotation={[0, Math.atan2(cfg.pos[2], cfg.pos[0] + 1.8), 0]}
          >
            <boxGeometry args={[1.1, 0.005, 0.005]} />
            <meshBasicMaterial
              ref={(el) => {
                tdoaLineMatRefs.current[idx] = el;
              }}
              color="#138A72"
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
