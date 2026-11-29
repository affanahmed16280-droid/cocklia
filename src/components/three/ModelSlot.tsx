'use client';

import React from 'react';
import { CochleaHardware } from './CochleaHardware';

export interface ModelSlotProps {
  /**
   * Drop-in replacement for the default procedural CochleaHardware assembly
   * (e.g. a CAD `.glb` / `.gltf` asset loaded via `useGLTF` from `@react-three/drei`).
   *
   * Hardware Slot Contract:
   * - Coordinate origin: centered at `[0, 0.05, 0]`, resting plane near `y = -0.71` for ContactShadows.
   * - Nominal bounding radius: ~1.8 world units (`+Z` faces front wearer orientation).
   * - Scroll synchronization: read mutable `scrollState.hiwProgress`, `scrollState.engProgress`,
   *   `scrollState.section`, and `getActiveMacroPart()` inside `useFrame` without triggering React re-renders.
   */
  children?: React.ReactNode;
}

export function ModelSlot({ children }: ModelSlotProps) {
  return <>{children ?? <CochleaHardware />}</>;
}
