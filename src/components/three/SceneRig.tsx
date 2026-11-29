'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  evaluateCameraChoreography,
  INSPECT_CAMERA_PRESET,
} from '@/lib/cameraChoreography';
import { scrollState } from '@/lib/scrollStore';

interface SceneRigProps {
  inspectMode: boolean;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

export function SceneRig({ inspectMode }: SceneRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const currentTarget = useRef(new THREE.Vector3(-0.96, -0.06, 0));
  const userDraggedRef = useRef(false);

  // Reset user drag flag when entering inspect mode so camera settles into centered preset
  useEffect(() => {
    if (inspectMode) {
      userDraggedRef.current = false;
      if (controlsRef.current) {
        controlsRef.current.target.copy(currentTarget.current);
        controlsRef.current.update();
      }
    }
  }, [inspectMode]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const isMobile = size.width < 768;
    const persp = camera as THREE.PerspectiveCamera;
    const reduced = scrollState.reducedMotion;

    if (inspectMode) {
      const preset = isMobile
        ? INSPECT_CAMERA_PRESET.mobile
        : INSPECT_CAMERA_PRESET.desktop;

      if (!userDraggedRef.current && controlsRef.current) {
        if (reduced) {
          camera.position.set(...preset.position);
          controlsRef.current.target.set(...preset.target);
        } else {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            preset.position[0],
            preset.damping,
            delta
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            preset.position[1],
            preset.damping,
            delta
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            preset.position[2],
            preset.damping,
            delta
          );

          controlsRef.current.target.x = THREE.MathUtils.damp(
            controlsRef.current.target.x,
            preset.target[0],
            preset.damping,
            delta
          );
          controlsRef.current.target.y = THREE.MathUtils.damp(
            controlsRef.current.target.y,
            preset.target[1],
            preset.damping,
            delta
          );
          controlsRef.current.target.z = THREE.MathUtils.damp(
            controlsRef.current.target.z,
            preset.target[2],
            preset.damping,
            delta
          );
        }
        currentTarget.current.copy(controlsRef.current.target);
        controlsRef.current.update();
      }

      if (Math.abs(persp.fov - preset.fov) > 0.05) {
        persp.fov = reduced
          ? preset.fov
          : THREE.MathUtils.damp(persp.fov, preset.fov, 6, delta);
        persp.updateProjectionMatrix();
      }
      return;
    }

    const { fov: desiredFov, damping } = evaluateCameraChoreography(
      scrollState,
      isMobile,
      _desiredPos,
      _desiredTarget
    );

    if (reduced) {
      camera.position.copy(_desiredPos);
      currentTarget.current.copy(_desiredTarget);
      if (Math.abs(persp.fov - desiredFov) > 0.02) {
        persp.fov = desiredFov;
        persp.updateProjectionMatrix();
      }
    } else {
      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        _desiredPos.x,
        damping,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        _desiredPos.y,
        damping,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        _desiredPos.z,
        damping,
        delta
      );

      currentTarget.current.x = THREE.MathUtils.damp(
        currentTarget.current.x,
        _desiredTarget.x,
        damping + 0.5,
        delta
      );
      currentTarget.current.y = THREE.MathUtils.damp(
        currentTarget.current.y,
        _desiredTarget.y,
        damping + 0.5,
        delta
      );
      currentTarget.current.z = THREE.MathUtils.damp(
        currentTarget.current.z,
        _desiredTarget.z,
        damping + 0.5,
        delta
      );

      if (Math.abs(persp.fov - desiredFov) > 0.02) {
        persp.fov = THREE.MathUtils.damp(persp.fov, desiredFov, 5, delta);
        persp.updateProjectionMatrix();
      }
    }

    camera.lookAt(currentTarget.current);
  });

  if (!inspectMode) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enableZoom
      minDistance={2.2}
      maxDistance={6.2}
      enablePan={false}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.56}
      onStart={() => {
        userDraggedRef.current = true;
      }}
    />
  );
}
