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
    const { section, hiwProgress, hoveredPart } = scrollState;

    let desiredFov = isMobile ? 40 : 32;

    if (section === 0) {
      // 01 Hero: clean ¾ establishing shot framing cap + band cleanly right of headline
      if (isMobile) {
        _desiredPos.set(0.24, 1.12, 5.75);
        _desiredTarget.set(0.05, -0.78, 0.0);
      } else {
        _desiredPos.set(-0.26, 0.78, 4.45);
        _desiredTarget.set(-0.96, -0.06, 0.0);
      }
    } else if (section === 1) {
      // 02 Problem: pull back and give typography breathing room
      if (isMobile) {
        _desiredPos.set(0.0, 1.35, 6.2);
        _desiredTarget.set(0.0, -1.25, 0.0);
      } else {
        _desiredPos.set(-0.55, 0.92, 5.4);
        _desiredTarget.set(-1.12, -0.1, 0.0);
      }
    } else if (section === 2) {
      // 03 How It Works — 4 authored narrative camera beats
      const p = hiwProgress;
      if (p < 0.25) {
        // Beat 1: Wide ¾ perimeter view as >95 dB wavefront approaches
        if (isMobile) {
          _desiredPos.set(-0.25, 1.65, 4.9);
          _desiredTarget.set(-0.15, -0.45, 0.0);
        } else {
          _desiredPos.set(-0.4, 1.48, 4.15);
          _desiredTarget.set(-0.7, -0.15, 0.0);
        }
      } else if (p < 0.50) {
        // Beat 2: Macro dolly into INMP441 MEMS array + MCU pod
        desiredFov = isMobile ? 38 : 30;
        if (isMobile) {
          _desiredPos.set(-1.45, 0.58, 2.85);
          _desiredTarget.set(-0.32, -0.25, 0.05);
        } else {
          _desiredPos.set(-1.48, 0.45, 2.25);
          _desiredTarget.set(-0.58, 0.14, 0.05);
        }
      } else if (p < 0.75) {
        // Beat 3: Macro glide down to the Haptic Wristband
        desiredFov = isMobile ? 38 : 30;
        if (isMobile) {
          _desiredPos.set(-0.22, 0.35, 3.45);
          _desiredTarget.set(0.0, -0.62, 0.42);
        } else {
          _desiredPos.set(-0.28, 0.16, 2.38);
          _desiredTarget.set(-0.36, -0.48, 0.52);
        }
      } else {
        // Beat 4: Elevated isometric view showing 360° coverage ring
        if (isMobile) {
          _desiredPos.set(0.0, 2.45, 4.55);
          _desiredTarget.set(0.0, -0.58, 0.0);
        } else {
          _desiredPos.set(-0.36, 2.35, 3.85);
          _desiredTarget.set(-0.65, -0.25, 0.0);
        }
      }
    } else if (section === 3) {
      // 04 Research: step aside cleanly for Dhaka acoustic chart
      if (isMobile) {
        _desiredPos.set(0.3, 1.5, 6.4);
        _desiredTarget.set(0.0, -1.3, 0.0);
      } else {
        _desiredPos.set(0.45, 1.25, 5.6);
        _desiredTarget.set(-1.35, -0.15, 0.0);
      }
    } else if (section === 4) {
      // 05 Engineering: Exploded anatomy angle + spec-card hover focus
      desiredFov = isMobile ? 42 : 31;
      if (isMobile) {
        _desiredPos.set(-1.65, 0.95, 4.35);
        _desiredTarget.set(0.05, -0.55, 0.0);
      } else {
        _desiredPos.set(-1.72, 0.92, 3.65);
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
      // 06 Roadmap: crisp calm side profile
      if (isMobile) {
        _desiredPos.set(0.4, 1.15, 5.8);
        _desiredTarget.set(0.0, -1.15, 0.0);
      } else {
        _desiredPos.set(0.55, 0.55, 4.75);
        _desiredTarget.set(-1.05, -0.05, 0.0);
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
