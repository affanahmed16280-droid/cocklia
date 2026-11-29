import * as THREE from 'three';

export interface HardwareTextures {
  twillBump: THREE.CanvasTexture;
  twillRoughness: THREE.CanvasTexture;
  neopreneBump: THREE.CanvasTexture;
  pcbColor: THREE.CanvasTexture;
  pcbRoughness: THREE.CanvasTexture;
  patchColor: THREE.CanvasTexture;
  markNeedsUpdate: () => void;
  dispose: () => void;
}

export function createHardwareTextures(): HardwareTextures {
  // 1. Cotton-twill weave bump & roughness maps (tileable 256x256)
  const twillCanvas = document.createElement('canvas');
  twillCanvas.width = 256;
  twillCanvas.height = 256;
  const tCtx = twillCanvas.getContext('2d')!;
  tCtx.fillStyle = '#808080';
  tCtx.fillRect(0, 0, 256, 256);

  // Diagonal 2x2 twill ribs
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const diag = ((x + y) % 8) / 8;
      const cross = ((x - y + 256) % 16) / 16;
      const v = Math.round(108 + Math.sin(diag * Math.PI * 2) * 28 + Math.cos(cross * Math.PI * 2) * 8);
      tCtx.fillStyle = `rgb(${v},${v},${v})`;
      tCtx.fillRect(x, y, 2, 2);
    }
  }
  const twillBump = new THREE.CanvasTexture(twillCanvas);
  twillBump.wrapS = twillBump.wrapT = THREE.RepeatWrapping;
  twillBump.repeat.set(8, 8);
  twillBump.anisotropy = 4;

  const twillRoughCanvas = document.createElement('canvas');
  twillRoughCanvas.width = 256;
  twillRoughCanvas.height = 256;
  const trCtx = twillRoughCanvas.getContext('2d')!;
  trCtx.fillStyle = '#dcdcdc';
  trCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      const n = 212 + (((x * 17 + y * 31) % 29) - 14);
      trCtx.fillStyle = `rgb(${n},${n},${n})`;
      trCtx.fillRect(x, y, 2, 2);
    }
  }
  const twillRoughness = new THREE.CanvasTexture(twillRoughCanvas);
  twillRoughness.wrapS = twillRoughness.wrapT = THREE.RepeatWrapping;
  twillRoughness.repeat.set(8, 8);

  // 2. Neoprene knit texture for wristband
  const neoCanvas = document.createElement('canvas');
  neoCanvas.width = 256;
  neoCanvas.height = 256;
  const nCtx = neoCanvas.getContext('2d')!;
  nCtx.fillStyle = '#787878';
  nCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    for (let x = 0; x < 256; x += 3) {
      const k = 114 + (((x + (y % 2) * 2) * 13 + y * 7) % 24);
      nCtx.fillStyle = `rgb(${k},${k},${k})`;
      nCtx.fillRect(x, y, 2, 2);
    }
  }
  const neopreneBump = new THREE.CanvasTexture(neoCanvas);
  neopreneBump.wrapS = neopreneBump.wrapT = THREE.RepeatWrapping;
  neopreneBump.repeat.set(10, 4);
  neopreneBump.anisotropy = 4;

  // 3. INMP441 MEMS PCB color & roughness texture
  const pcbCanvas = document.createElement('canvas');
  pcbCanvas.width = 512;
  pcbCanvas.height = 512;
  const pCtx = pcbCanvas.getContext('2d')!;
  pCtx.fillStyle = '#14171A';
  pCtx.fillRect(0, 0, 512, 512);

  // Fine copper traces under solder mask
  pCtx.strokeStyle = '#1F252A';
  pCtx.lineWidth = 6;
  pCtx.beginPath();
  pCtx.moveTo(256, 256);
  pCtx.lineTo(130, 420);
  pCtx.moveTo(256, 256);
  pCtx.lineTo(205, 420);
  pCtx.moveTo(256, 256);
  pCtx.lineTo(285, 420);
  pCtx.moveTo(256, 256);
  pCtx.lineTo(360, 420);
  pCtx.moveTo(256, 256);
  pCtx.lineTo(256, 110);
  pCtx.stroke();

  // Gold ENIG corner mounting holes + bottom header pins
  const drawPad = (x: number, y: number, rOuter: number, rInner: number) => {
    pCtx.fillStyle = '#C9A863';
    pCtx.beginPath();
    pCtx.arc(x, y, rOuter, 0, Math.PI * 2);
    pCtx.fill();
    pCtx.fillStyle = '#0B0C0E';
    pCtx.beginPath();
    pCtx.arc(x, y, rInner, 0, Math.PI * 2);
    pCtx.fill();
  };

  drawPad(72, 72, 28, 15);
  drawPad(440, 72, 28, 15);
  drawPad(256, 72, 16, 8);
  for (const px of [110, 182, 256, 330, 402]) {
    drawPad(px, 438, 24, 12);
  }

  // Silkscreen markings
  pCtx.fillStyle = '#C9CED6';
  pCtx.font = 'bold 26px monospace';
  pCtx.textAlign = 'center';
  pCtx.fillText('INMP441', 256, 145);
  pCtx.font = '18px monospace';
  pCtx.fillText('VDD  GND  SD  WS  SCK', 256, 392);

  const pcbColor = new THREE.CanvasTexture(pcbCanvas);
  pcbColor.colorSpace = THREE.SRGBColorSpace;
  pcbColor.anisotropy = 4;

  const pcbRoughCanvas = document.createElement('canvas');
  pcbRoughCanvas.width = 256;
  pcbRoughCanvas.height = 256;
  const prCtx = pcbRoughCanvas.getContext('2d')!;
  prCtx.fillStyle = '#757575';
  prCtx.fillRect(0, 0, 256, 256);
  const pcbRoughness = new THREE.CanvasTexture(pcbRoughCanvas);

  // 4. Cochlea Cap Circular Woven Patch (matching real product photo)
  const patchCanvas = document.createElement('canvas');
  patchCanvas.width = 512;
  patchCanvas.height = 512;
  const cCtx = patchCanvas.getContext('2d')!;

  // Deep forest green base matching real patch
  const grad = cCtx.createRadialGradient(256, 230, 20, 256, 256, 256);
  grad.addColorStop(0, '#1B4B3A');
  grad.addColorStop(1, '#103125');
  cCtx.fillStyle = grad;
  cCtx.beginPath();
  cCtx.arc(256, 256, 252, 0, Math.PI * 2);
  cCtx.fill();

  // Subtle geometric emerald facets
  cCtx.fillStyle = 'rgba(31, 168, 143, 0.14)';
  cCtx.beginPath();
  cCtx.moveTo(40, 320);
  cCtx.lineTo(250, 90);
  cCtx.lineTo(440, 210);
  cCtx.closePath();
  cCtx.fill();

  // Stitched border ring
  cCtx.strokeStyle = 'rgba(245, 245, 242, 0.16)';
  cCtx.lineWidth = 6;
  cCtx.setLineDash([10, 6]);
  cCtx.beginPath();
  cCtx.arc(256, 256, 238, 0, Math.PI * 2);
  cCtx.stroke();
  cCtx.setLineDash([]);

  // Cochlea arc emblem (warm gold/sand tone matching real photo)
  cCtx.strokeStyle = '#D9BD82';
  cCtx.lineWidth = 22;
  cCtx.lineCap = 'round';
  cCtx.beginPath();
  cCtx.arc(136, 286, 48, Math.PI * 1.05, Math.PI * 1.95);
  cCtx.stroke();
  cCtx.beginPath();
  cCtx.arc(136, 286, 22, Math.PI * 1.05, Math.PI * 1.95);
  cCtx.stroke();
  cCtx.fillStyle = '#D9BD82';
  cCtx.beginPath();
  cCtx.arc(110, 226, 13, 0, Math.PI * 2);
  cCtx.fill();

  // Wordmark "cochlea cap."
  cCtx.fillStyle = '#F2F4F1';
  cCtx.font = '600 54px sans-serif';
  cCtx.textAlign = 'left';
  cCtx.fillText('cochlea', 194, 260);
  cCtx.fillText('cap.', 194, 314);

  const patchColor = new THREE.CanvasTexture(patchCanvas);
  patchColor.colorSpace = THREE.SRGBColorSpace;
  patchColor.anisotropy = 4;

  return {
    twillBump,
    twillRoughness,
    neopreneBump,
    pcbColor,
    pcbRoughness,
    patchColor,
    markNeedsUpdate: () => {
      twillBump.needsUpdate = true;
      twillRoughness.needsUpdate = true;
      neopreneBump.needsUpdate = true;
      pcbColor.needsUpdate = true;
      pcbRoughness.needsUpdate = true;
      patchColor.needsUpdate = true;
    },
    dispose: () => {
      twillBump.dispose();
      twillRoughness.dispose();
      neopreneBump.dispose();
      pcbColor.dispose();
      pcbRoughness.dispose();
      patchColor.dispose();
    },
  };
}
