import * as THREE from 'three';

export const GREENHOUSE_LOGO_URL = './assets/aistudio/image_4e14495b.png';

export interface GreenhouseLatteTexturePack {
  /** Dual-tone espresso-mahogany & matcha-botanical logo albedo (SRGBColorSpace) */
  logoColorTex: THREE.CanvasTexture;
  /** Linear data map: R = crisp ink density, G = soft bevel/meniscus halo, B = stroke draw order */
  logoMaskTex: THREE.CanvasTexture;
  /** Seamless tileable organic value noise + microfoam speckle map (Linear) */
  noiseTex: THREE.DataTexture;
  /** Starts decoding the real uploaded Greenhouse logo and upgrades both canvas textures in place */
  whenLoaded: Promise<void>;
  dispose: () => void;
}

/** Smooth periodic 2D hash for tileable procedural noise */
function hash2(ix: number, iy: number, period: number): number {
  const x = ((ix % period) + period) % period;
  const y = ((iy % period) + period) % period;
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function periodicSmoothNoise(u: number, v: number, period: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy, period);
  const b = hash2(ix + 1, iy, period);
  const c = hash2(ix, iy + 1, period);
  const d = hash2(ix + 1, iy + 1, period);

  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function createSeamlessFoamNoiseTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      // R: multi-octave fBM swirl field
      const n1 = periodicSmoothNoise(u, v, 4);
      const n2 = periodicSmoothNoise(u, v, 8);
      const n3 = periodicSmoothNoise(u, v, 16);
      const fbm = n1 * 0.56 + n2 * 0.29 + n3 * 0.15;

      // G: fine offset fBM for curl/domain warp
      const warp =
        periodicSmoothNoise(u + 0.37, v + 0.61, 6) * 0.62 +
        periodicSmoothNoise(u + 0.19, v + 0.83, 14) * 0.38;

      // B: crisp high-frequency microfoam cell pattern
      const cell = periodicSmoothNoise(u, v, 32) * 0.6 + periodicSmoothNoise(u, v, 64) * 0.4;
      const bubbleDot = cell > 0.72 ? (cell - 0.72) / 0.28 : 0;

      // A: secondary subtle organic variation
      const micro = hash2(x, y, size);

      const idx = (y * size + x) * 4;
      data[idx] = Math.round(Math.max(0, Math.min(255, fbm * 255)));
      data[idx + 1] = Math.round(Math.max(0, Math.min(255, warp * 255)));
      data[idx + 2] = Math.round(Math.max(0, Math.min(255, bubbleDot * 255)));
      data[idx + 3] = Math.round(Math.max(0, Math.min(255, micro * 255)));
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp fallback monogram canvas so the first frame always has valid GPU textures
 * while the real uploaded Greenhouse logo PNG decodes (usually <20ms locally).
 */
function paintBlankMask(ctx: CanvasRenderingContext2D, size: number): void {
  ctx.fillStyle = 'rgb(0, 0, 255)';
  ctx.fillRect(0, 0, size, size);
}

/**
 * Processes the uploaded Greenhouse PNG on an offscreen 1024x1024 canvas:
 *  - Tight-crops ink bounds so the mark fits gracefully inside the circular latte cup with crema halo
 *  - Extracts smooth anti-aliased ink density from luminance (white background -> transparent)
 *  - Warms/deepens colors slightly for authentic cocoa + matcha latte art etching
 *  - Generates a soft blurred bevel/meniscus channel (G) and continuous top-to-bottom stroke reveal order (B)
 */
function bakeLogoIntoCanvases(
  img: HTMLImageElement,
  colorCanvas: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement
): void {
  const size = colorCanvas.width;
  const cCtx = colorCanvas.getContext('2d');
  const mCtx = maskCanvas.getContext('2d');
  if (!cCtx || !mCtx) return;

  // Step 1: draw source image onto scratch canvas to compute tight ink bounding box
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = img.naturalWidth || 902;
  srcCanvas.height = img.naturalHeight || 662;
  const srcCtx = srcCanvas.getContext('2d');
  if (!srcCtx) return;

  srcCtx.fillStyle = '#FFFFFF';
  srcCtx.fillRect(0, 0, srcCanvas.width, srcCanvas.height);
  srcCtx.drawImage(img, 0, 0);

  const srcData = srcCtx.getImageData(0, 0, srcCanvas.width, srcCanvas.height);
  const sd = srcData.data;
  const sw = srcCanvas.width;
  const sh = srcCanvas.height;

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      const i = (y * sw + x) * 4;
      const lum = (sd[i] * 0.299 + sd[i + 1] * 0.587 + sd[i + 2] * 0.114) / 255;
      if (lum < 0.9) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    minX = 0;
    minY = 0;
    maxX = sw;
    maxY = sh;
  }

  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;

  // Step 2: fit cropped logo cleanly inside ~68% diameter circle (generous crema ring breathing room)
  const targetMaxDim = size * 0.67;
  const scale = Math.min(targetMaxDim / cropW, targetMaxDim / cropH);
  const drawW = cropW * scale;
  const drawH = cropH * scale;
  // Tiny upward nudge (+0.8% optical center) because the arch tapers at the top
  const drawX = (size - drawW) * 0.5;
  const drawY = (size - drawH) * 0.5 - size * 0.008;

  const staged = document.createElement('canvas');
  staged.width = size;
  staged.height = size;
  const stCtx = staged.getContext('2d');
  if (!stCtx) return;

  stCtx.fillStyle = '#FFFFFF';
  stCtx.fillRect(0, 0, size, size);
  stCtx.imageSmoothingEnabled = true;
  stCtx.imageSmoothingQuality = 'high';
  stCtx.drawImage(srcCanvas, minX, minY, cropW, cropH, drawX, drawY, drawW, drawH);

  // Build crisp soft-blurred alpha silhouette for physical crema meniscus bevel shading
  const alphaOnly = document.createElement('canvas');
  alphaOnly.width = size;
  alphaOnly.height = size;
  const aCtx = alphaOnly.getContext('2d');
  if (!aCtx) return;

  const stagedImg = stCtx.getImageData(0, 0, size, size);
  const px = stagedImg.data;
  const alphaImg = aCtx.createImageData(size, size);
  const ap = alphaImg.data;

  const outColorImg = cCtx.createImageData(size, size);
  const cp = outColorImg.data;

  for (let i = 0; i < px.length; i += 4) {
    const r = px[i];
    const g = px[i + 1];
    const b = px[i + 2];

    // Ink density derived cleanly from distance from pure white paper
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;
    const minCh = Math.min(r, g, b) / 255;
    const rawDensity = Math.max((0.96 - lum) / 0.36, (0.94 - minCh) / 0.42);
    const density = Math.max(0, Math.min(1, rawDensity));
    // Smooth crisp S-curve for anti-aliased velvety edges
    const smoothDensity = density * density * (3 - 2 * density);

    // Rich cocoa-espresso & botanical matcha saturation polish so colors glow warmly on ivory foam
    const isGreen = g > r + 14 && g > b + 6;
    let outR: number;
    let outG: number;
    let outB: number;
    if (isGreen) {
      // Deep botanical matcha-emerald dusting
      outR = r * 0.88;
      outG = g * 0.98 + 4;
      outB = b * 0.92;
    } else {
      // Warm caramelized espresso-mahogany cocoa etching
      outR = r * 1.04 + 6;
      outG = g * 0.92;
      outB = b * 0.84;
    }

    cp[i] = Math.round(Math.max(0, Math.min(255, outR)));
    cp[i + 1] = Math.round(Math.max(0, Math.min(255, outG)));
    cp[i + 2] = Math.round(Math.max(0, Math.min(255, outB)));
    cp[i + 3] = Math.round(smoothDensity * 255);

    const aByte = Math.round(smoothDensity * 255);
    ap[i] = aByte;
    ap[i + 1] = aByte;
    ap[i + 2] = aByte;
    ap[i + 3] = 255;
  }

  cCtx.putImageData(outColorImg, 0, 0);
  aCtx.putImageData(alphaImg, 0, 0);

  // Soft-blur canvas for meniscus heightfield / raised foam bevels around every letter stroke
  const blurCanvas = document.createElement('canvas');
  blurCanvas.width = size;
  blurCanvas.height = size;
  const bCtx = blurCanvas.getContext('2d');
  if (!bCtx) return;
  bCtx.fillStyle = '#000000';
  bCtx.fillRect(0, 0, size, size);
  bCtx.filter = 'blur(5px)';
  bCtx.drawImage(alphaOnly, 0, 0);
  bCtx.filter = 'none';

  const blurData = bCtx.getImageData(0, 0, size, size).data;
  const maskOut = mCtx.createImageData(size, size);
  const mp = maskOut.data;

  for (let y = 0; y < size; y++) {
    // Top-to-bottom normalized position inside cropped logo bounds
    const ny = Math.max(0, Math.min(1, (y - drawY) / Math.max(1, drawH)));
    for (let x = 0; x < size; x++) {
      const nx = Math.max(0, Math.min(1, (x - drawX) / Math.max(1, drawW)));
      const i = (y * size + x) * 4;
      const ink = cp[i + 3];
      const bevel = blurData[i];

      // Graceful barista hand-etch order:
      //  Arch + "the" (top) -> "green" (left-to-right mid) -> "house" (mid-low) -> "SPECIALITY COFFEE"
      const revealOrder = Math.max(0, Math.min(1, ny * 0.72 + nx * 0.24));

      mp[i] = ink; // R: crisp logo mask
      mp[i + 1] = bevel; // G: soft meniscus bevel
      mp[i + 2] = Math.round(revealOrder * 255); // B: organic etching order
      mp[i + 3] = 255; // A: loaded flag
    }
  }

  mCtx.putImageData(maskOut, 0, 0);
}

export function createGreenhouseLatteTextures(
  maxAnisotropy: number
): GreenhouseLatteTexturePack {
  const size = 1024;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');
  if (cCtx) cCtx.clearRect(0, 0, size, size);

  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = size;
  maskCanvas.height = size;
  const mCtx = maskCanvas.getContext('2d');
  if (mCtx) paintBlankMask(mCtx, size);

  const logoColorTex = new THREE.CanvasTexture(colorCanvas);
  logoColorTex.colorSpace = THREE.SRGBColorSpace;
  logoColorTex.anisotropy = maxAnisotropy;
  logoColorTex.minFilter = THREE.LinearMipmapLinearFilter;
  logoColorTex.magFilter = THREE.LinearFilter;
  logoColorTex.needsUpdate = true;

  const logoMaskTex = new THREE.CanvasTexture(maskCanvas);
  logoMaskTex.colorSpace = THREE.NoColorSpace;
  logoMaskTex.anisotropy = maxAnisotropy;
  logoMaskTex.minFilter = THREE.LinearMipmapLinearFilter;
  logoMaskTex.magFilter = THREE.LinearFilter;
  logoMaskTex.needsUpdate = true;

  const noiseTex = createSeamlessFoamNoiseTexture();

  const whenLoaded = new Promise<void>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      bakeLogoIntoCanvases(img, colorCanvas, maskCanvas);
      logoColorTex.needsUpdate = true;
      logoMaskTex.needsUpdate = true;
      resolve();
    };
    img.onerror = () => {
      resolve();
    };
    img.src = GREENHOUSE_LOGO_URL;
  });

  return {
    logoColorTex,
    logoMaskTex,
    noiseTex,
    whenLoaded,
    dispose: () => {
      logoColorTex.dispose();
      logoMaskTex.dispose();
      noiseTex.dispose();
    },
  };
}
