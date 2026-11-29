'use client';

import React, { useEffect, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import { CochleaHardware } from './CochleaHardware';
import { SceneRig } from './SceneRig';
import { StudioStillFallback } from '@/components/WebGLErrorBoundary';
import { setLoaded, setLoadingProgress, subscribeUI } from '@/lib/scrollStore';

export function StudioCanvas() {
  const [dpr, setDpr] = useState<number>(1.5);
  const [hidden, setHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);

  useEffect(() => {
    const unsub = subscribeUI((ui) => {
      setInspectMode(ui.inspectMode);
    });

    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (contextLost) {
    return <StudioStillFallback />;
  }

  return (
    <div
      id="studio-canvas-wrap"
      style={{ pointerEvents: inspectMode ? 'auto' : 'none' }}
      className={`fixed inset-0 transition-opacity duration-700 ${
        inspectMode ? 'z-20 pointer-events-auto cursor-grab active:cursor-grabbing' : 'z-[1] pointer-events-none'
      }`}
      aria-hidden={!inspectMode}
    >
      <Canvas
        style={{ pointerEvents: inspectMode ? 'auto' : 'none' }}
        dpr={[1, dpr]}
        frameloop={hidden ? 'never' : 'always'}
        camera={{ position: [-0.26, 0.78, 4.45], fov: 32, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          setLoadingProgress(85);
          const el = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          el.addEventListener('webglcontextlost', handleLost, false);
          requestAnimationFrame(() => {
            setLoadingProgress(100);
            setLoaded(true);
          });
        }}
      >
        <color attach="background" args={['#FFFFFF']} />

        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(2)}
        />

        {/* Pure white cyclorama softbox HDRI lighting rig */}
        <Environment frames={1} resolution={256}>
          <group rotation={[0, -0.45, 0]}>
            {/* Overhead diffused softbox key */}
            <Lightformer
              form="rect"
              intensity={2.1}
              color="#FFFFFF"
              position={[1.5, 4.5, 2.5]}
              rotation={[Math.PI / 2.6, 0, 0]}
              scale={[6, 4, 1]}
            />
            {/* Crisp rear-left rim strip articulating twill contour */}
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#E7F2F0"
              position={[-4.5, 1.8, -3.2]}
              rotation={[0, Math.PI / 3, 0]}
              scale={[4.5, 5, 1]}
            />
            {/* Soft studio right fill panel */}
            <Lightformer
              form="rect"
              intensity={1.35}
              color="#EEF3F1"
              position={[4.2, 1.0, 1.5]}
              rotation={[0, -Math.PI / 2.3, 0]}
              scale={[3.5, 3.5, 1]}
            />
            {/* Clean white studio floor bounce */}
            <Lightformer
              form="ring"
              intensity={0.95}
              color="#EEF3F1"
              position={[0, -3.5, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={8}
            />
          </group>
        </Environment>

        {/* Subtle directional key + rim to articulate twill & ABS chamfer edges */}
        <directionalLight position={[2.5, 4.2, 3.0]} intensity={1.4} color="#FFFFFF" />
        <directionalLight position={[-3.2, 1.8, -2.5]} intensity={1.1} color="#D6ECE6" />
        <ambientLight intensity={0.42} />

        <CochleaHardware />
        <SceneRig inspectMode={inspectMode} />

        {/* Grounded contact shadows beneath hardware (single static bake for 60 FPS) */}
        <ContactShadows
          frames={1}
          position={[0, -0.71, 0]}
          opacity={0.34}
          scale={5.5}
          blur={2.6}
          far={2.4}
          resolution={256}
          color="#0F382C"
        />
      </Canvas>
    </div>
  );
}
