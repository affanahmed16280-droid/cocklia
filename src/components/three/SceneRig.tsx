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
  const currentTarget = useRef(new THREE.Vector3(-0.92, -0.04, 0));

  useEffect(() => {
    if (inspectMode) {
      camera.position.set(-0.25, 0.85, 4.15);
      currentTarget.current.set(0, -0.04, 0);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, -0.04, 0);
        controlsRef.current.update();
      }
    }
  }, [inspectMode, camera]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    if (inspectMode) {
      const persp = camera as THREE.PerspectiveCamera;
      if (Math.abs(persp.fov - 33) > 0.05) {
        persp.fov = THREE.MathUtils.damp(persp.fov, 33, 6, delta);
        persp.updateProjectionMatrix();
      }
      return;
    }

    const isMobile = size.width < 768;
    const { section, hiwProgress, engProgress, hoveredPart } = scrollState;

    let desiredFov = isMobile ? 39 : 31;

    if (section === 0) {
      // 01 Hero: clean ¾ establishing shot framed right-of-center on desktop
      if (isMobile) {
        _desiredPos.set(0.22, 1.05, 5.55);
        _desiredTarget.set(0.04, -0.78, 0.0);
      } else {
        _desiredPos.set(-0.24, 0.72, 4.35);
        _desiredTarget.set(-0.92, -0.04, 0.0);
      }
    } else if (section === 1) {
      // 02 Problem: calm retracted standby pose behind solid editorial section
      if (isMobile) {
        _desiredPos.set(0.18, 1.25, 5.9);
        _desiredTarget.set(0.0, -1.0, 0.0);
      } else {
        _desiredPos.set(-0.45, 0.88, 5.05);
        _desiredTarget.set(-1.05, -0.05, 0.0);
      }
    } else if (section === 2) {
      // 03 How It Works: 4 distinct detail shots
      if (hiwProgress < 0.25) {
        // Beat 1: Acoustic intake shot showing incoming >95 dB wavefronts
        if (isMobile) {
          _desiredPos.set(-0.28, 1.42, 4.65);
          _desiredTarget.set(-0.12, -0.45, 0.0);
        } else {
          _desiredPos.set(-0.55, 1.28, 3.85);
          _desiredTarget.set(-0.68, -0.06, 0.0);
        }
        desiredFov = isMobile ? 38 : 30;
      } else if (hiwProgress < 0.5) {
        // Beat 2: Tight macro detail on TinyML MCU pod & INMP441 PCB
        desiredFov = isMobile ? 36 : 27;
        if (isMobile) {
          _desiredPos.set(-1.35, 0.54, 2.85);
          _desiredTarget.set(-0.28, -0.24, 0.04);
        } else {
          _desiredPos.set(-1.42, 0.44, 2.28);
          _desiredTarget.set(-0.56, 0.14, 0.04);
        }
      } else if (hiwProgress < 0.75) {
        // Beat 3: Close-up detail shot gliding to the Haptic Wristband
        desiredFov = isMobile ? 36 : 27;
        if (isMobile) {
          _desiredPos.set(-0.18, 0.34, 3.2);
          _desiredTarget.set(0.0, -0.58, 0.46);
        } else {
          _desiredPos.set(-0.22, 0.22, 2.28);
          _desiredTarget.set(-0.36, -0.46, 0.52);
        }
      } else {
        // Beat 4: Elevated calm 360° completion overview
        if (isMobile) {
          _desiredPos.set(0.0, 2.32, 4.48);
          _desiredTarget.set(0.0, -0.56, 0.0);
        } else {
          _desiredPos.set(-0.34, 2.24, 3.82);
          _desiredTarget.set(-0.65, -0.2, 0.0);
        }
      }
    } else if (section === 3) {
      // 04 Research: quiet resting silhouette
      if (isMobile) {
        _desiredPos.set(0.32, 1.38, 6.0);
        _desiredTarget.set(0.0, -1.1, 0.0);
      } else {
        _desiredPos.set(0.5, 1.25, 5.25);
        _desiredTarget.set(-1.15, -0.08, 0.0);
      }
    } else if (section === 4) {
      // 05 Engineering: exploded anatomy framing + subsystem hover/focus beats
      desiredFov = isMobile ? 41 : 30;
      if (isMobile) {
        _desiredPos.set(
          -1.45 - engProgress * 0.2,
          0.95 + engProgress * 0.14,
          4.25 - engProgress * 0.18
        );
        _desiredTarget.set(0.05, -0.52, 0.0);
      } else {
        _desiredPos.set(
          -1.56 - engProgress * 0.24,
          0.86 + engProgress * 0.16,
          3.65 - engProgress * 0.2
        );
        _desiredTarget.set(-0.56, -0.06, 0.02);
      }

      if (!isMobile && hoveredPart === 'mics') {
        _desiredPos.set(-1.12, 0.62, 2.68);
        _desiredTarget.set(-0.52, 0.14, 0.34);
      } else if (!isMobile && hoveredPart === 'mcu') {
        _desiredPos.set(-2.02, 0.52, 2.5);
        _desiredTarget.set(-0.84, 0.1, -0.05);
      } else if (!isMobile && hoveredPart === 'band') {
        _desiredPos.set(0.08, 0.32, 2.75);
        _desiredTarget.set(0.4, -0.4, 0.42);
      }
    } else if (section === 5) {
      // 06 Roadmap: quiet side silhouette
      if (isMobile) {
        _desiredPos.set(0.42, 1.1, 5.5);
        _desiredTarget.set(0.0, -1.05, 0.0);
      } else {
        _desiredPos.set(0.6, 0.58, 4.55);
        _desiredTarget.set(-1.05, -0.08, 0.0);
      }
    } else {
      // 07 Mission: return to poised ¾ establishing shot
      if (isMobile) {
        _desiredPos.set(0.22, 1.05, 5.55);
        _desiredTarget.set(0.04, -0.8, 0.0);
      } else {
        _desiredPos.set(-0.24, 0.72, 4.35);
        _desiredTarget.set(-0.92, -0.04, 0.0);
      }
    }

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 5.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 5.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 5.5, delta);

    currentTarget.current.x = THREE.MathUtils.damp(
      currentTarget.current.x,
      _desiredTarget.x,
      6,
      delta
    );
    currentTarget.current.y = THREE.MathUtils.damp(
      currentTarget.current.y,
      _desiredTarget.y,
      6,
      delta
    );
    currentTarget.current.z = THREE.MathUtils.damp(
      currentTarget.current.z,
      _desiredTarget.z,
      6,
      delta
    );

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
      enableZoom
      minDistance={2.3}
      maxDistance={6.2}
      enablePan={false}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.62}
    />
  );
}
