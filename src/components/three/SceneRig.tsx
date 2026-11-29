'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { scrollState } from '@/lib/scrollStore';

interface SceneRigProps {
  inspectMode: boolean;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

export function SceneRig({ inspectMode }: SceneRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const currentTarget = useRef(new THREE.Vector3(-0.62, -0.05, 0));
  const wasInspecting = useRef(false);

  // Sync OrbitControls target when entering/exiting inspect mode
  useEffect(() => {
    if (inspectMode && controlsRef.current) {
      controlsRef.current.target.set(0, -0.05, 0);
      controlsRef.current.update();
    }
    wasInspecting.current = inspectMode;
  }, [inspectMode]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (inspectMode) {
      // OrbitControls manages camera directly while in free-inspect mode
      const persp = camera as THREE.PerspectiveCamera;
      if (Math.abs(persp.fov - 34) > 0.05) {
        persp.fov = THREE.MathUtils.damp(persp.fov, 34, 6, delta);
        persp.updateProjectionMatrix();
      }
      return;
    }

    const isMobile = size.width < 768;
    const { progress, section, hiwProgress, engProgress, hoveredPart } = scrollState;

    let desiredFov = isMobile ? 40 : 32;

    if (section === 0) {
      // 01 Hero: clean ¾ establishing shot gently dollying forward with initial scroll
      if (isMobile) {
        _desiredPos.set(0.24, 1.12, 5.75 - progress * 0.45);
        _desiredTarget.set(0.05, -0.78, 0.0);
      } else {
        _desiredPos.set(-0.26 - progress * 0.25, 0.78 + progress * 0.12, 4.45 - progress * 0.35);
        _desiredTarget.set(-0.96, -0.06, 0.0);
      }
    } else if (section === 1) {
      // 02 Problem: poise right-side architectural view behind frosted stat cards
      if (isMobile) {
        _desiredPos.set(0.15, 1.35, 6.1);
        _desiredTarget.set(0.0, -1.2, 0.0);
      } else {
        _desiredPos.set(-0.65, 0.95, 5.15);
        _desiredTarget.set(-1.15, -0.06, 0.0);
      }
    } else if (section === 2) {
      // 03 How It Works — continuously interpolated 4-beat narrative camera
      const p = hiwProgress;
      if (p < 0.25) {
        const sub = THREE.MathUtils.clamp(p / 0.25, 0, 1);
        if (isMobile) {
          _desiredPos.set(-0.25 - sub * 0.2, 1.65 - sub * 0.25, 4.9 - sub * 0.55);
          _desiredTarget.set(-0.15 - sub * 0.08, -0.45, 0.0);
        } else {
          _desiredPos.set(-0.4 - sub * 0.35, 1.48 - sub * 0.32, 4.15 - sub * 0.65);
          _desiredTarget.set(-0.7 + sub * 0.05, -0.15 + sub * 0.1, 0.0);
        }
      } else if (p < 0.50) {
        const sub = THREE.MathUtils.clamp((p - 0.25) / 0.25, 0, 1);
        desiredFov = isMobile ? 38 : 29;
        if (isMobile) {
          _desiredPos.set(-1.35 - sub * 0.15, 0.58 - sub * 0.08, 2.95 - sub * 0.15);
          _desiredTarget.set(-0.32, -0.25, 0.05);
        } else {
          _desiredPos.set(-1.38 - sub * 0.18, 0.48 - sub * 0.06, 2.38 - sub * 0.22);
          _desiredTarget.set(-0.56, 0.14, 0.05);
        }
      } else if (p < 0.75) {
        const sub = THREE.MathUtils.clamp((p - 0.50) / 0.25, 0, 1);
        desiredFov = isMobile ? 38 : 29;
        if (isMobile) {
          _desiredPos.set(-0.22 + sub * 0.12, 0.35 - sub * 0.06, 3.45 - sub * 0.18);
          _desiredTarget.set(0.0, -0.62, 0.42);
        } else {
          _desiredPos.set(-0.28 + sub * 0.14, 0.18 - sub * 0.04, 2.42 - sub * 0.14);
          _desiredTarget.set(-0.36, -0.48, 0.52);
        }
      } else {
        const sub = THREE.MathUtils.clamp((p - 0.75) / 0.25, 0, 1);
        if (isMobile) {
          _desiredPos.set(0.0, 2.35 + sub * 0.15, 4.55);
          _desiredTarget.set(0.0, -0.58, 0.0);
        } else {
          _desiredPos.set(-0.36, 2.22 + sub * 0.18, 3.88);
          _desiredTarget.set(-0.65, -0.22, 0.0);
        }
      }
    } else if (section === 3) {
      // 04 Research: calm right-flank framing behind frosted Dhaka chart
      if (isMobile) {
        _desiredPos.set(0.35, 1.45, 6.2);
        _desiredTarget.set(0.0, -1.25, 0.0);
      } else {
        _desiredPos.set(0.55, 1.35, 5.35);
        _desiredTarget.set(-1.25, -0.1, 0.0);
      }
    } else if (section === 4) {
      // 05 Engineering: scrubbed exploded orbital sweep + spec-card hover focus
      desiredFov = isMobile ? 42 : 31;
      if (isMobile) {
        _desiredPos.set(-1.55 - engProgress * 0.25, 0.95 + engProgress * 0.15, 4.35 - engProgress * 0.2);
        _desiredTarget.set(0.05, -0.55, 0.0);
      } else {
        _desiredPos.set(-1.62 - engProgress * 0.28, 0.88 + engProgress * 0.18, 3.72 - engProgress * 0.24);
        _desiredTarget.set(-0.56, -0.06, 0.02);
      }
      if (!isMobile && hoveredPart === 'mics') {
        _desiredPos.set(-1.15, 0.65, 2.75);
        _desiredTarget.set(-0.52, 0.15, 0.35);
      } else if (!isMobile && hoveredPart === 'mcu') {
        _desiredPos.set(-2.05, 0.55, 2.55);
        _desiredTarget.set(-0.85, 0.1, -0.05);
      } else if (!isMobile && hoveredPart === 'band') {
        _desiredPos.set(0.1, 0.35, 2.85);
        _desiredTarget.set(0.42, -0.4, 0.42);
      }
    } else if (section === 5) {
      // 06 Roadmap: crisp calm side profile alongside roadmap cards
      if (isMobile) {
        _desiredPos.set(0.45, 1.12, 5.6);
        _desiredTarget.set(0.0, -1.1, 0.0);
      } else {
        _desiredPos.set(0.65, 0.58, 4.55);
        _desiredTarget.set(-1.08, -0.08, 0.0);
      }
    } else {
      // 07 Mission: return to poised hero framing
      if (isMobile) {
        _desiredPos.set(0.24, 1.12, 5.75);
        _desiredTarget.set(0.05, -0.82, 0.0);
      } else {
        _desiredPos.set(-0.26, 0.78, 4.45);
        _desiredTarget.set(-0.94, -0.06, 0.0);
      }
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 5.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 5.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 5.5, delta);

    currentTarget.current.x = THREE.MathUtils.damp(currentTarget.current.x, _desiredTarget.x, 6, delta);
    currentTarget.current.y = THREE.MathUtils.damp(currentTarget.current.y, _desiredTarget.y, 6, delta);
    currentTarget.current.z = THREE.MathUtils.damp(currentTarget.current.z, _desiredTarget.z, 6, delta);

    camera.lookAt(currentTarget.current);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - desiredFov) > 0.02) {
      persp.fov = THREE.MathUtils.damp(persp.fov, desiredFov, 5, delta);
      persp.updateProjectionMatrix();
    }
  });

  if (!inspectMode) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      enableZoom={false}
      enablePan={false}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.56}
    />
  );
}
