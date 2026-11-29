import * as THREE from 'three';
import { getActiveMacroPart, type HardwarePart, type ScrollState } from '@/lib/scrollStore';

export interface CameraShot {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  damping: number;
}

export interface CameraEvaluation {
  fov: number;
  damping: number;
  shotName: string;
}

export const INSPECT_CAMERA_PRESET: { desktop: CameraShot; mobile: CameraShot } = {
  desktop: {
    position: [0.0, 0.72, 4.15],
    target: [0.0, -0.05, 0.0],
    fov: 34,
    damping: 5.5,
  },
  mobile: {
    position: [0.0, 0.96, 5.35],
    target: [0.0, -0.15, 0.0],
    fov: 40,
    damping: 5.5,
  },
};

export const MACRO_DETAIL_SHOTS: Record<
  Exclude<HardwarePart, null>,
  { desktop: CameraShot; mobile: CameraShot }
> = {
  mics: {
    desktop: {
      position: [-1.15, 0.65, 2.75],
      target: [-0.52, 0.15, 0.35],
      fov: 30,
      damping: 6.5,
    },
    mobile: {
      position: [-1.05, 0.72, 3.25],
      target: [-0.18, -0.22, 0.25],
      fov: 38,
      damping: 6.5,
    },
  },
  mcu: {
    desktop: {
      position: [-2.05, 0.55, 2.55],
      target: [-0.85, 0.1, -0.05],
      fov: 30,
      damping: 6.5,
    },
    mobile: {
      position: [-1.95, 0.66, 3.1],
      target: [-0.52, -0.18, -0.05],
      fov: 38,
      damping: 6.5,
    },
  },
  band: {
    desktop: {
      position: [0.1, 0.35, 2.85],
      target: [0.42, -0.4, 0.42],
      fov: 30,
      damping: 6.5,
    },
    mobile: {
      position: [0.15, 0.42, 3.35],
      target: [0.35, -0.58, 0.38],
      fov: 38,
      damping: 6.5,
    },
  },
};

function applyShot(
  shot: CameraShot,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3,
  shotName: string
): CameraEvaluation {
  outPos.set(shot.position[0], shot.position[1], shot.position[2]);
  outTarget.set(shot.target[0], shot.target[1], shot.target[2]);
  return {
    fov: shot.fov,
    damping: shot.damping,
    shotName,
  };
}

export function evaluateCameraChoreography(
  state: ScrollState,
  isMobile: boolean,
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): CameraEvaluation {
  const { section, sectionProgress, hiwProgress, engProgress } = state;
  const localP = sectionProgress[section] ?? 0;

  let desiredFov = isMobile ? 40 : 32;
  let damping = 5.5;
  let shotName = 'hero-establishing';

  if (section === 0) {
    // 01 Hero: clean 3/4 establishing shot gently dollying forward with initial scroll
    shotName = 'hero-establishing';
    const p = localP || state.progress;
    if (isMobile) {
      outPos.set(0.24, 1.12, 5.75 - p * 0.45);
      outTarget.set(0.05, -0.78, 0.0);
    } else {
      outPos.set(-0.26 - p * 0.25, 0.78 + p * 0.12, 4.45 - p * 0.35);
      outTarget.set(-0.96, -0.06, 0.0);
    }
  } else if (section === 1) {
    // 02 Problem: poised architectural view behind frosted stat cards
    shotName = 'problem-architectural';
    if (isMobile) {
      outPos.set(0.15, 1.35 - localP * 0.08, 6.1);
      outTarget.set(0.0, -1.2, 0.0);
    } else {
      outPos.set(-0.65, 0.95 - localP * 0.06, 5.15);
      outTarget.set(-1.15, -0.06, 0.0);
    }
  } else if (section === 2) {
    // 03 How It Works: continuously interpolated 4-beat narrative camera
    const p = hiwProgress;
    if (p < 0.25) {
      shotName = 'hiw-beat-01-sound';
      const sub = THREE.MathUtils.clamp(p / 0.25, 0, 1);
      if (isMobile) {
        outPos.set(-0.25 - sub * 0.2, 1.65 - sub * 0.25, 4.9 - sub * 0.55);
        outTarget.set(-0.15 - sub * 0.08, -0.45, 0.0);
      } else {
        outPos.set(-0.4 - sub * 0.35, 1.48 - sub * 0.32, 4.15 - sub * 0.65);
        outTarget.set(-0.7 + sub * 0.05, -0.15 + sub * 0.1, 0.0);
      }
    } else if (p < 0.5) {
      shotName = 'hiw-beat-02-macro-tdoa';
      const sub = THREE.MathUtils.clamp((p - 0.25) / 0.25, 0, 1);
      desiredFov = isMobile ? 38 : 29;
      if (isMobile) {
        outPos.set(-1.35 - sub * 0.15, 0.58 - sub * 0.08, 2.95 - sub * 0.15);
        outTarget.set(-0.32, -0.25, 0.05);
      } else {
        outPos.set(-1.38 - sub * 0.18, 0.48 - sub * 0.06, 2.38 - sub * 0.22);
        outTarget.set(-0.56, 0.14, 0.05);
      }
    } else if (p < 0.75) {
      shotName = 'hiw-beat-03-macro-haptic';
      const sub = THREE.MathUtils.clamp((p - 0.5) / 0.25, 0, 1);
      desiredFov = isMobile ? 38 : 29;
      if (isMobile) {
        outPos.set(-0.22 + sub * 0.12, 0.35 - sub * 0.06, 3.45 - sub * 0.18);
        outTarget.set(0.0, -0.62, 0.42);
      } else {
        outPos.set(-0.28 + sub * 0.14, 0.18 - sub * 0.04, 2.42 - sub * 0.14);
        outTarget.set(-0.36, -0.48, 0.52);
      }
    } else {
      shotName = 'hiw-beat-04-360-overview';
      const sub = THREE.MathUtils.clamp((p - 0.75) / 0.25, 0, 1);
      if (isMobile) {
        outPos.set(0.0, 2.35 + sub * 0.15, 4.55);
        outTarget.set(0.0, -0.58, 0.0);
      } else {
        outPos.set(-0.36, 2.22 + sub * 0.18, 3.88);
        outTarget.set(-0.65, -0.22, 0.0);
      }
    }
  } else if (section === 3) {
    // 04 Research: calm right-flank framing behind frosted Dhaka chart
    shotName = 'research-telemetry';
    if (isMobile) {
      outPos.set(0.35, 1.45 - localP * 0.08, 6.2);
      outTarget.set(0.0, -1.25, 0.0);
    } else {
      outPos.set(0.55 - localP * 0.12, 1.35 - localP * 0.06, 5.35);
      outTarget.set(-1.25, -0.1, 0.0);
    }
  } else if (section === 4) {
    // 05 Engineering: scrubbed exploded orbital sweep + subsystem macro focus
    const activeMacro = getActiveMacroPart();
    if (activeMacro) {
      const shot = MACRO_DETAIL_SHOTS[activeMacro][isMobile ? 'mobile' : 'desktop'];
      return applyShot(shot, outPos, outTarget, `engineering-macro-${activeMacro}`);
    }

    shotName = 'engineering-exploded';
    desiredFov = isMobile ? 42 : 31;
    damping = 6.0;
    if (isMobile) {
      outPos.set(
        -1.55 - engProgress * 0.25,
        0.95 + engProgress * 0.15,
        4.35 - engProgress * 0.2
      );
      outTarget.set(0.05, -0.55, 0.0);
    } else {
      outPos.set(
        -1.62 - engProgress * 0.28,
        0.88 + engProgress * 0.18,
        3.72 - engProgress * 0.24
      );
      outTarget.set(-0.56, -0.06, 0.02);
    }
  } else if (section === 5) {
    // 06 Roadmap: crisp side profile alongside roadmap cards
    shotName = 'roadmap-profile';
    if (isMobile) {
      outPos.set(0.45, 1.12 - localP * 0.06, 5.6);
      outTarget.set(0.0, -1.1, 0.0);
    } else {
      outPos.set(0.65 - localP * 0.1, 0.58 + localP * 0.05, 4.55);
      outTarget.set(-1.08, -0.08, 0.0);
    }
  } else {
    // 07 Mission: return to poised hero framing ready for final 3D inspect
    shotName = 'mission-final-poise';
    if (isMobile) {
      outPos.set(0.24, 1.12, 5.75);
      outTarget.set(0.05, -0.82, 0.0);
    } else {
      outPos.set(-0.26, 0.78, 4.45);
      outTarget.set(-0.94, -0.06, 0.0);
    }
  }

  return {
    fov: desiredFov,
    damping,
    shotName,
  };
}

export function evaluateHardwareYaw(state: ScrollState): number {
  const { progress, section, sectionProgress, hiwProgress, engProgress } = state;
  const localP = sectionProgress[section] ?? 0;

  if (section === 0) {
    return 0.54 + (localP || progress) * 0.95;
  }
  if (section === 1) {
    return 0.88 + Math.sin(localP * Math.PI) * 0.18;
  }
  if (section === 2) {
    return 0.48 + hiwProgress * 0.72;
  }
  if (section === 3) {
    return 0.28 + localP * 0.45;
  }
  if (section === 4) {
    return 0.42 + engProgress * 0.78;
  }
  if (section === 5) {
    return -0.35 + localP * 0.55;
  }
  return 0.54;
}
