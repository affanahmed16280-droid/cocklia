'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerformanceMonitor,
  useProgress,
} from '@react-three/drei';
import { ModelSlot } from './ModelSlot';
import { SceneRig } from './SceneRig';
import { StudioStillFallback } from '@/components/WebGLErrorBoundary';
import { reportFallbackReady, reportSceneReady, reportThreeProgress } from '@/lib/preloader';
import { setPerfTier, setWebGLFallback, subscribeUI, type PerfTier } from '@/lib/scrollStore';

export interface StudioCanvasProps {
  /** Optional custom 3D hardware assembly replacing the default CochleaHardware model */
  modelSlot?: React.ReactNode;
}

function SceneProgressBridge() {
  const { progress } = useProgress();
  const readySent = useRef(false);

  useEffect(() => {
    reportThreeProgress(progress);
  }, [progress]);

  useFrame(() => {
    if (!readySent.current) {
      readySent.current = true;
      reportSceneReady();
    }
  });

  return null;
}

export function StudioCanvas({ modelSlot }: StudioCanvasProps) {
  const [maxDeviceDpr, setMaxDeviceDpr] = useState<number>(1.5);
  const [dpr, setDpr] = useState<number>(1.5);
  const [perfTier, setLocalPerfTier] = useState<PerfTier>('high');
  const [hidden, setHidden] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [inspectMode, setInspectMode] = useState(false);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const lostHandlerRef = useRef<((e: Event) => void) | null>(null);
  const restoredHandlerRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;
    const deviceCap = Math.min(window.devicePixelRatio || 1.5, isMobile ? 1.5 : 2);
    setMaxDeviceDpr(deviceCap);
    setDpr(Math.min(deviceCap, isMobile ? 1.5 : 1.75));

    const unsub = subscribeUI((ui) => {
      setInspectMode(ui.inspectMode);
      setLocalPerfTier(ui.perfTier);
    });

    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVisibility);
      if (canvasElRef.current) {
        if (lostHandlerRef.current) {
          canvasElRef.current.removeEventListener('webglcontextlost', lostHandlerRef.current);
        }
        if (restoredHandlerRef.current) {
          canvasElRef.current.removeEventListener(
            'webglcontextrestored',
            restoredHandlerRef.current
          );
        }
      }
    };
  }, []);

  if (contextLost) {
    return <StudioStillFallback />;
  }

  const shadowAndEnvResolution = perfTier === 'low' ? 128 : 256;

  return (
    <div
      id="studio-canvas-wrap"
      style={{ pointerEvents: inspectMode ? 'auto' : 'none' }}
      className={`fixed inset-0 transition-opacity duration-700 ${
        inspectMode
          ? 'z-20 pointer-events-auto cursor-grab active:cursor-grabbing'
          : 'z-[1] pointer-events-none'
      }`}
      aria-hidden={!inspectMode}
    >
      <Canvas
        style={{ pointerEvents: inspectMode ? 'auto' : 'none' }}
        dpr={[0.85, dpr]}
        frameloop={hidden ? 'never' : 'always'}
        camera={{ position: [-0.26, 0.78, 4.45], fov: 32, near: 0.1, far: 40 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const el = gl.domElement;

          if (canvasElRef.current && canvasElRef.current !== el) {
            if (lostHandlerRef.current) {
              canvasElRef.current.removeEventListener('webglcontextlost', lostHandlerRef.current);
            }
            if (restoredHandlerRef.current) {
              canvasElRef.current.removeEventListener(
                'webglcontextrestored',
                restoredHandlerRef.current
              );
            }
          }

          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
            setWebGLFallback(true);
            reportFallbackReady();
          };
          const handleRestored = () => {
            setContextLost(false);
            setWebGLFallback(false);
          };

          canvasElRef.current = el;
          lostHandlerRef.current = handleLost;
          restoredHandlerRef.current = handleRestored;

          el.addEventListener('webglcontextlost', handleLost, false);
          el.addEventListener('webglcontextrestored', handleRestored, false);
        }}
      >
        <color attach="background" args={['#0B0C0E']} />
        <fog attach="fog" args={['#0B0C0E', 7, 14]} />

        <PerformanceMonitor
          onDecline={() => {
            setDpr((prev) => Math.max(0.85, Number((prev - 0.35).toFixed(2))));
            setPerfTier('medium');
          }}
          onFallback={() => {
            setDpr(0.85);
            setPerfTier('low');
          }}
          onIncline={() => {
            setDpr((prev) => Math.min(maxDeviceDpr, Number((prev + 0.25).toFixed(2))));
            setPerfTier('high');
          }}
        />

        {/* Dark studio HDRI: black void with thin strip softboxes so dark materials read by edge light */}
        <Environment frames={1} resolution={shadowAndEnvResolution} background={false}>
          <color attach="background" args={['#050506']} />
          <group rotation={[0, -0.45, 0]}>
            {/* Overhead long softbox key */}
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#FFFFFF"
              position={[0.5, 5, 1.5]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[5, 1.6, 1]}
            />
            {/* Tall rear-left rim strip carving the crown silhouette */}
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#F5F4F0"
              position={[-4.5, 1.6, -3]}
              rotation={[0, Math.PI / 3, 0]}
              scale={[0.8, 6, 1]}
            />
            {/* Rear-right rim strip */}
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#F5F4F0"
              position={[4.5, 1.4, -2.5]}
              rotation={[0, -Math.PI / 3, 0]}
              scale={[0.6, 5, 1]}
            />
            {/* Low frontal fill so the patch and PCBs stay legible */}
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

        {/* Key + cool rim to articulate twill weave and ABS chamfers on charcoal */}
        <directionalLight position={[2.5, 4.2, 3.0]} intensity={1.1} color="#FFFFFF" />
        <directionalLight position={[-3.4, 2.2, -2.8]} intensity={2.4} color="#E9F2EF" />
        <directionalLight position={[3.6, 1.2, -3.2]} intensity={1.2} color="#F5F4F0" />
        <ambientLight intensity={0.18} />

        <Suspense fallback={null}>
          <ModelSlot>{modelSlot}</ModelSlot>
          <SceneRig inspectMode={inspectMode} />
          <SceneProgressBridge />
        </Suspense>

        {/* Grounded contact shadows beneath hardware (single static bake for 60 FPS) */}
        <ContactShadows
          frames={1}
          position={[0, -0.71, 0]}
          opacity={0.7}
          scale={5.5}
          blur={2.4}
          far={2.4}
          resolution={shadowAndEnvResolution}
          color="#000000"
        />
      </Canvas>
    </div>
  );
}
