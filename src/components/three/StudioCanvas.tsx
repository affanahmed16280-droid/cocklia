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
        inspectMode
          ? 'pointer-events-auto z-20 cursor-grab active:cursor-grabbing'
          : 'pointer-events-none z-[1]'
      }`}
      aria-hidden={!inspectMode}
    >
      <Canvas
        style={{ pointerEvents: inspectMode ? 'auto' : 'none' }}
        dpr={[1, dpr]}
        frameloop={hidden ? 'never' : 'always'}
        camera={{ position: [-0.24, 0.72, 4.35], fov: 31, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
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
        <color attach="background" args={['#0B0C0E']} />
        <fog attach="fog" args={['#0B0C0E', 7, 14]} />

        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(2)} />

        {/* Dark studio HDRI: black void with crisp strip softboxes so dark materials read cleanly by edge light */}
        <Environment frames={1} resolution={256} background={false}>
          <color attach="background" args={['#050506']} />
          <group rotation={[0, -0.45, 0]}>
            <Lightformer
              form="rect"
              intensity={1.65}
              color="#FFFFFF"
              position={[0.5, 5, 1.5]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[5, 1.6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#F5F4F0"
              position={[-4.5, 1.6, -3]}
              rotation={[0, Math.PI / 3, 0]}
              scale={[0.8, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#F5F4F0"
              position={[4.5, 1.4, -2.5]}
              rotation={[0, -Math.PI / 3, 0]}
              scale={[0.6, 5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={0.55}
              color="#F5F4F0"
              position={[0, 0.6, 5]}
              rotation={[0, Math.PI, 0]}
              scale={[6, 2, 1]}
            />
          </group>
        </Environment>

        {/* Key + cool/neutral rim lights to articulate twill weave, visor stitches, and ABS chamfers */}
        <directionalLight position={[2.5, 4.2, 3.0]} intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[-3.4, 2.2, -2.8]} intensity={2.45} color="#E9F2EF" />
        <directionalLight position={[3.6, 1.2, -3.2]} intensity={1.25} color="#F5F4F0" />
        <ambientLight intensity={0.2} />

        <CochleaHardware />
        <SceneRig inspectMode={inspectMode} />

        <ContactShadows
          frames={1}
          position={[0, -0.71, 0]}
          opacity={0.72}
          scale={5.5}
          blur={2.4}
          far={2.4}
          resolution={256}
          color="#000000"
        />
      </Canvas>
    </div>
  );
}
