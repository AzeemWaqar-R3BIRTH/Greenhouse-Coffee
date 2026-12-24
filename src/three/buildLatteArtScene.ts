import * as THREE from 'three';

function createSeamlessNoiseTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const hash = (x: number, y: number, seed: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const vNoise = (x: number, y: number, period: number, seed: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % period) + period) % period;
    const x1 = (x0 + 1) % period;
    const y0 = ((yi % period) + period) % period;
    const y1 = (y0 + 1) % period;
    const a = hash(x0, y0, seed);
    const b = hash(x1, y0, seed);
    const c = hash(x0, y1, seed);
    const d = hash(x1, y1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (u: number, v: number, seed: number) => {
    let val = 0;
    let amp = 0.52;
    let period = 4;
    for (let o = 0; o < 4; o++) {
      val += vNoise(u * period, v * period, period, seed + o * 19.3) * amp;
      period *= 2;
      amp *= 0.5;
    }
    return Math.min(1, Math.max(0, val));
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const f1 = fbm(u, v, 3.1);
      const f2 = fbm(u, v, 17.7);
      const micro = hash(x, y, 91.3);
      const cell = fbm(u, v, 43.2);
      const bubble = micro > 0.88 && cell > 0.48 ? 1 : micro > 0.94 ? 0.65 : 0;
      const idx = (y * size + x) * 4;
      data[idx] = Math.round(f1 * 255);
      data[idx + 1] = Math.round(f2 * 255);
      data[idx + 2] = Math.round(bubble * 255);
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}

export interface SteamWisp {
  mesh: THREE.Mesh;
  baseRadius: number;
  baseAngle: number;
  speed: number;
  phase: number;
  maxScale: number;
}

export interface LatteArtSceneHandles {
  root: THREE.Group;
  cupGroup: THREE.Group;
  latteMaterial: THREE.ShaderMaterial;
  pitcherPivot: THREE.Group;
  spoutTipAnchor: THREE.Object3D;
  pitcherMilkSurface: THREE.Mesh;
  streamGroup: THREE.Group;
  streamMesh: THREE.Mesh;
  streamSplashMesh: THREE.Mesh;
  streamMaterial: THREE.ShaderMaterial;
  steamWisps: SteamWisp[];
  hitTargets: THREE.Object3D[];
  whenLogoReady: Promise<void>;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size * 0.5);
    g.addColorStop(0, 'rgba(3, 12, 9, 0.92)');
    g.addColorStop(0.55, 'rgba(3, 12, 9, 0.42)');
    g.addColorStop(1, 'rgba(3, 12, 9, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createTableSurfaceTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d');

  if (cCtx && rCtx) {
    // Deep velvety botanical espresso-emerald slate tabletop that dissolves smoothly into fog
    const grad = cCtx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size * 0.56);
    grad.addColorStop(0, '#09221B');
    grad.addColorStop(0.32, '#051410');
    grad.addColorStop(0.68, '#030B08');
    grad.addColorStop(1, '#020605');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    // Soft organic mineral stone clouds
    for (let i = 0; i < 44; i++) {
      const cx = (i * 137.5) % size;
      const cy = (i * 223.1) % size;
      const rad = 46 + ((i * 47) % 86);
      const cloud = cCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
      if (i % 3 === 0) {
        cloud.addColorStop(0, 'rgba(229, 198, 160, 0.024)');
        cloud.addColorStop(1, 'rgba(229, 198, 160, 0)');
      } else if (i % 3 === 1) {
        cloud.addColorStop(0, 'rgba(18, 60, 48, 0.08)');
        cloud.addColorStop(1, 'rgba(18, 60, 48, 0)');
      } else {
        cloud.addColorStop(0, 'rgba(1, 6, 4, 0.22)');
        cloud.addColorStop(1, 'rgba(1, 6, 4, 0)');
      }
      cCtx.fillStyle = cloud;
      cCtx.beginPath();
      cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
      cCtx.fill();
    }

    // Fine organic matte stone grain speckle (prevents gradient banding)
    const img = cCtx.getImageData(0, 0, size, size);
    const d = img.data;
    let seed = 1337;
    for (let p = 0; p < d.length; p += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const jitter = ((seed >>> 24) / 255 - 0.5) * 6;
      d[p] = Math.min(255, Math.max(0, d[p] + jitter));
      d[p + 1] = Math.min(255, Math.max(0, d[p + 1] + jitter));
      d[p + 2] = Math.min(255, Math.max(0, d[p + 2] + jitter));
    }
    cCtx.putImageData(img, 0, 0);

    // Subtle organic warm quartz veining
    for (let v = 0; v < 7; v++) {
      const startAngle = (v / 7) * Math.PI * 2 + 0.45;
      const sx = size / 2 + Math.cos(startAngle) * (size * 0.14);
      const sy = size / 2 + Math.sin(startAngle) * (size * 0.14);
      const ex = size / 2 + Math.cos(startAngle + 0.85) * (size * 0.54);
      const ey = size / 2 + Math.sin(startAngle + 0.85) * (size * 0.54);
      const c1x = (sx + ex) * 0.5 + Math.sin(v * 2.1) * 58;
      const c1y = (sy + ey) * 0.5 + Math.cos(v * 1.7) * 52;
      cCtx.strokeStyle = v % 2 === 0 ? 'rgba(229, 198, 160, 0.036)' : 'rgba(255, 202, 40, 0.022)';
      cCtx.lineWidth = 0.75 + (v % 3) * 0.35;
      cCtx.beginPath();
      cCtx.moveTo(sx, sy);
      cCtx.quadraticCurveTo(c1x, c1y, ex, ey);
      cCtx.stroke();
    }

    // Refined thin brushed brass architectural rings framing the saucer
    cCtx.strokeStyle = 'rgba(255, 202, 40, 0.09)';
    cCtx.lineWidth = 1.1;
    cCtx.beginPath();
    cCtx.arc(size / 2, size / 2, size * 0.245, 0, Math.PI * 2);
    cCtx.stroke();
    cCtx.strokeStyle = 'rgba(229, 198, 160, 0.04)';
    cCtx.beginPath();
    cCtx.arc(size / 2, size / 2, size * 0.315, 0, Math.PI * 2);
    cCtx.stroke();

    // High-roughness velvet matte stone map
    const rg = rCtx.createRadialGradient(size / 2, size / 2, 18, size / 2, size / 2, size * 0.55);
    rg.addColorStop(0, '#D4D4D4');
    rg.addColorStop(0.6, '#E8E8E8');
    rg.addColorStop(1, '#F6F6F6');
    rCtx.fillStyle = rg;
    rCtx.fillRect(0, 0, size, size);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  return { colorMap, roughnessMap };
}

function createSteamPuffTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size * 0.48);
    g.addColorStop(0, 'rgba(255, 248, 236, 0.46)');
    g.addColorStop(0.45, 'rgba(248, 236, 214, 0.16)');
    g.addColorStop(1, 'rgba(248, 236, 214, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCoffeeBeanTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Rich medium-dark satin espresso roast base
    const grad = cCtx.createRadialGradient(size * 0.5, size * 0.48, 12, size * 0.5, size * 0.5, size * 0.55);
    grad.addColorStop(0, '#5B341C');
    grad.addColorStop(0.55, '#3A1F0E');
    grad.addColorStop(1, '#200F06');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#C8C8C8';
    bCtx.fillRect(0, 0, size, size);

    // Subtle matte chaff/roast pores
    let seed = 4242;
    for (let i = 0; i < 650; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const rx = ((seed >>> 16) / 65536) * size;
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const ry = ((seed >>> 16) / 65536) * size;
      cCtx.fillStyle = i % 2 === 0 ? 'rgba(20, 8, 3, 0.25)' : 'rgba(120, 72, 38, 0.16)';
      cCtx.fillRect(rx, ry, 2, 2);
      bCtx.fillStyle = i % 2 === 0 ? 'rgba(170,170,170,0.4)' : 'rgba(220,220,220,0.35)';
      bCtx.fillRect(rx, ry, 2, 2);
    }

    // Authentic S-curved coffee bean center crease cleft
    const drawCleft = (ctx: CanvasRenderingContext2D, stroke: string, width: number) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(size * 0.08, size * 0.5);
      ctx.bezierCurveTo(size * 0.34, size * 0.39, size * 0.66, size * 0.61, size * 0.92, size * 0.5);
      ctx.stroke();
    };
    drawCleft(cCtx, 'rgba(18, 7, 3, 0.95)', 14);
    drawCleft(cCtx, 'rgba(12, 4, 1, 0.98)', 7);
    drawCleft(cCtx, 'rgba(164, 114, 72, 0.34)', 2.2);

    drawCleft(bCtx, '#353535', 16);
    drawCleft(bCtx, '#0A0A0A', 8);
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.needsUpdate = true;
  return { colorMap, bumpMap };
}

const LATTE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uRippleEnergy;
  uniform vec2 uImpactUv;

  void main() {
    vUv = uv;
    vec2 centered = (uv - 0.5) * 2.0;
    float dist = length(centered - uImpactUv);

    // Subtle real liquid wave displacement radiating from the live milk pour impact point
    float wave = sin(dist * 17.0 - uTime * 7.8) * exp(-dist * 2.1) * 0.016 * uRippleEnergy;
    float secondary = sin(dist * 28.0 - uTime * 11.4) * exp(-dist * 3.0) * 0.007 * uRippleEnergy;

    vec3 pos = position;
    pos.z += wave + secondary;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const LATTE_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uMilkPool;
  uniform float uRippleEnergy;
  uniform float uLogoReveal;
  uniform float uHeartReveal;
  uniform float uDrawThrough;
  uniform float uLogoSwirl;
  uniform float uSheenSweep;
  uniform vec2 uImpactUv;
  uniform sampler2D uNoiseTex;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Smooth signed-distance curved plush rosetta petal (delicate tapered base + velvety rounded outer lobe)
  float sdTeardropLeaf(vec2 p, vec2 rootPt, vec2 tipPt, float rootW, float tipW, float bend) {
    vec2 dir = tipPt - rootPt;
    float len = max(length(dir), 0.0001);
    vec2 ax = dir / len;
    vec2 ay = vec2(-ax.y, ax.x);
    vec2 local = p - rootPt;
    float u = dot(local, ax) / len;
    float v = dot(local, ay);
    float uClamped = clamp(u, 0.0, 1.0);
    // Natural barista fluid curve arching gracefully downward toward the rim
    float curveOffset = bend * sin(uClamped * 3.14159265);
    float dAlong = (u - uClamped) * len;
    float dPerp = v - curveOffset;
    // Smooth organic swell toward plump velvety outer tip with gentle feathered taper
    float halfW = mix(rootW, tipW, pow(uClamped, 0.62));
    float bulb = exp(-pow((uClamped - 0.82) / 0.24, 2.0)) * tipW * 0.16;
    float r = max((halfW + bulb) * smoothstep(1.08, 0.88, uClamped), 0.002);
    float dist = length(vec2(dAlong, dPerp)) - r;
    // Soft organic feathered milk-into-crema transition
    return smoothstep(0.022, -0.015, dist);
  }

  // Smooth plump specialty café heart (for the crowning tulip heart at 12 o'clock)
  float sdHeart(vec2 p, vec2 center, float scale) {
    vec2 q = (p - center) / max(scale, 0.001);
    q.y += 0.14;
    q.x = abs(q.x) * 1.04;
    if (q.y + q.x > 1.0) {
      float d = length(q - vec2(0.25, 0.75)) - sqrt(2.0) / 4.0;
      return smoothstep(0.065, -0.055, d);
    }
    float d1 = dot(q - vec2(0.0, 1.0), q - vec2(0.0, 1.0));
    float s = 0.5 * max(q.x + q.y, 0.0);
    float d2 = dot(q - vec2(s, s), q - vec2(s, s));
    float d = sqrt(min(d1, d2)) * sign(q.x - q.y);
    return smoothstep(0.065, -0.055, d);
  }

  // Evaluates a crisp world-class poured specialty rosetta with generous espresso crema separation
  // Every element blooms simultaneously underneath the live moving milk stream!
  float evalRosettaArt(vec2 q, float pool, float reveal, float heartProg, float cutAmt, float swirlAmt) {
    // Subtle organic swirl relaxing smoothly flat once pour settles
    float ang = swirlAmt * swirlAmt * 0.14 * smoothstep(0.0, 0.95, length(q));
    float ca = cos(ang);
    float sa = sin(ang);
    vec2 p = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);

    // Subtle delicate chevron dip along center spine pulled by final barista draw-through stroke
    float pullDip = exp(-abs(p.x) * 9.5) * 0.075 * cutAmt;
    vec2 pf = vec2(p.x, p.y + pullDip);
    vec2 pm = vec2(abs(pf.x), pf.y);

    float milk = 0.0;

    // -----------------------------------------------------------------
    // 1. PLUSH WRAPPING BASE TULIP CRESCENTS (FOUNDATION POUR)
    // -----------------------------------------------------------------
    float baseProg = smoothstep(0.02, 0.85, pool);
    if (baseProg > 0.001) {
      vec2 outerRoot = vec2(0.026, -0.60);
      vec2 outerTip  = mix(vec2(0.16, -0.55), vec2(0.68, -0.17), baseProg);
      float outerWing = sdTeardropLeaf(pm, outerRoot, outerTip, 0.036, 0.068, -0.23);
      milk = max(milk, outerWing * smoothstep(0.0, 0.18, baseProg));

      float innerProg = smoothstep(0.18, 0.95, pool);
      vec2 innerRoot = vec2(0.022, -0.49);
      vec2 innerTip  = mix(vec2(0.12, -0.47), vec2(0.52, -0.30), innerProg);
      float innerWing = sdTeardropLeaf(pm, innerRoot, innerTip, 0.026, 0.048, -0.09);
      milk = max(milk, innerWing * smoothstep(0.0, 0.16, innerProg));
    }

    // -----------------------------------------------------------------
    // 2. SIX PLUSH, WELL-SEPARATED VELVETY ROSETTA PETAL PAIRS
    //    Sweet-spot fullness: velvety rounded petals + crisp espresso valleys!
    // -----------------------------------------------------------------
    float leaf0 = smoothstep(0.00, 0.24, reveal);
    float leaf1 = smoothstep(0.15, 0.39, reveal);
    float leaf2 = smoothstep(0.30, 0.54, reveal);
    float leaf3 = smoothstep(0.45, 0.69, reveal);
    float leaf4 = smoothstep(0.60, 0.84, reveal);
    float leaf5 = smoothstep(0.75, 0.98, reveal);

    if (leaf0 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.024, -0.38), mix(vec2(0.08, -0.37), vec2(0.58, -0.20), leaf0), 0.022, 0.046, -0.086);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf0));
    }
    if (leaf1 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.024, -0.24), mix(vec2(0.08, -0.23), vec2(0.61, -0.05), leaf1), 0.023, 0.048, -0.080);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf1));
    }
    if (leaf2 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.022, -0.10), mix(vec2(0.08, -0.09), vec2(0.56,  0.09), leaf2), 0.022, 0.045, -0.072);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf2));
    }
    if (leaf3 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.020,  0.04), mix(vec2(0.07,  0.05), vec2(0.48,  0.22), leaf3), 0.020, 0.042, -0.060);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf3));
    }
    if (leaf4 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.018,  0.17), mix(vec2(0.06,  0.18), vec2(0.38,  0.32), leaf4), 0.018, 0.036, -0.046);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf4));
    }
    if (leaf5 > 0.001) {
      float m = sdTeardropLeaf(pm, vec2(0.015,  0.29), mix(vec2(0.05,  0.30), vec2(0.24,  0.40), leaf5), 0.016, 0.030, -0.032);
      milk = max(milk, m * smoothstep(0.0, 0.15, leaf5));
    }

    // -----------------------------------------------------------------
    // 3. SOFT EXPANDING FOAM BLOOM RIGHT UNDER INITIAL POUR
    // -----------------------------------------------------------------
    float bloomFade = 1.0 - smoothstep(0.05, 0.35, reveal);
    float rawBloom = smoothstep(pool * 0.28 + 0.11, pool * 0.28 - 0.09, length(p - vec2(0.0, -0.44)))
      * smoothstep(0.0, 0.12, pool) * bloomFade;
    milk = max(milk, rawBloom * 0.80);

    // -----------------------------------------------------------------
    // 4. CROWNING PLUMP SPECIALTY HEART (NESTLED SNUG ABOVE TOP LEAVES!)
    // -----------------------------------------------------------------
    if (heartProg > 0.001) {
      float hScale = mix(0.05, 0.22, heartProg);
      vec2 hCenter = vec2(0.0, mix(0.38, 0.455, heartProg));
      float h = sdHeart(p, hCenter, hScale);
      float hHalo = sdHeart(p, hCenter, hScale * 1.18) - h;
      milk *= (1.0 - clamp(hHalo, 0.0, 1.0) * 0.85 * heartProg);
      milk = max(milk, h * smoothstep(0.0, 0.16, heartProg));
    }

    // -----------------------------------------------------------------
    // 5. CONTINUOUS TOP -> BOTTOM DRAW-THROUGH SPINE RIGHT BEHIND THE STREAM!
    // -----------------------------------------------------------------
    if (cutAmt > 0.001) {
      float cutTipY = mix(0.42, -0.62, cutAmt);
      float spineMask = smoothstep(0.44, 0.36, pf.y) * smoothstep(cutTipY - 0.05, cutTipY + 0.04, pf.y);
      float spineW = mix(0.012, 0.022, smoothstep(-0.35, 0.35, pf.y));
      float spineCut = smoothstep(spineW + 0.012, spineW - 0.004, abs(pf.x)) * spineMask;
      milk *= (1.0 - spineCut * 0.94);
    }

    // Delicate inner crema breathing rim near porcelain cup wall
    float safeCircle = smoothstep(0.92, 0.82, length(p));
    return clamp(milk * safeCircle, 0.0, 1.0);
  }

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);

    // Sample seamless organic fBM noise & microfoam bubbles
    float slowT = uTime * 0.038;
    vec4 nBase    = texture2D(uNoiseTex, vUv * 1.25 + vec2(slowT * 0.45, -slowT * 0.3));
    vec4 nWarp    = texture2D(uNoiseTex, vUv * 1.85 + vec2(nBase.g * 0.16 - slowT * 0.55, nBase.r * 0.16 + slowT * 0.35));
    vec4 nBubbles = texture2D(uNoiseTex, vUv * 5.2 + vec2(nBase.r * 0.03, nBase.g * 0.03));
    vec4 nFine    = texture2D(uNoiseTex, vUv * 11.0 + vec2(-0.015 * slowT, 0.025 * slowT));

    // =====================================================================
    // 1. SILKY VELVET ESPRESSO CREMA (RICH MARBLED HAZELNUT & DARK ROAST)
    // =====================================================================
    float marble = nWarp.r * 0.62 + nBase.g * 0.38;
    vec3 espressoDeep = vec3(0.078, 0.028, 0.010);
    vec3 cremaWalnut  = vec3(0.325, 0.142, 0.044);
    vec3 cremaAmber   = vec3(0.615, 0.345, 0.128);

    // Soft velvety radial pull from dark outer crema to glowing warm golden center
    float radialGlow = smoothstep(0.96, 0.14, r);
    vec3 cremaColor = mix(espressoDeep, cremaWalnut, smoothstep(0.18, 0.86, marble * 0.8 + radialGlow * 0.35));
    cremaColor = mix(cremaColor, cremaAmber, smoothstep(0.50, 0.94, marble * 0.72 + radialGlow * 0.36) * 0.58);

    // Subtle dark roasted tiger flecking swirling gently when espresso waits before pour
    float fleckZone = smoothstep(0.66, 0.96, nWarp.g * 0.65 + nBase.r * 0.45);
    cremaColor = mix(cremaColor, espressoDeep * 0.85, fleckZone * 0.28);

    // Rich dark rim band right against the porcelain wall
    float rimDarken = smoothstep(0.84, 1.0, r);
    cremaColor = mix(cremaColor, espressoDeep * 0.72, rimDarken * 0.48);

    // =====================================================================
    // 2. EXPLICIT SCULPTED ROSETTA + CROWN HEART LATTE ART
    // =====================================================================
    // Gentle organic hand-poured edge wobble (tiny so every leaf stays crisp and clean!)
    vec2 organicWarp = vec2(nBase.r - 0.5, nWarp.g - 0.5) * mix(0.036, 0.015, uLogoReveal);
    vec2 q = p + organicWarp;

    float artMask = evalRosettaArt(q, uMilkPool, uLogoReveal, uHeartReveal, uDrawThrough, uLogoSwirl);
    // Finite-difference surface relief gradient so microfoam leaves look plush & three-dimensional
    float eps = 0.015;
    float hR = evalRosettaArt(q + vec2(eps, 0.0), uMilkPool, uLogoReveal, uHeartReveal, uDrawThrough, uLogoSwirl);
    float hL = evalRosettaArt(q - vec2(eps, 0.0), uMilkPool, uLogoReveal, uHeartReveal, uDrawThrough, uLogoSwirl);
    float hU = evalRosettaArt(q + vec2(0.0, eps), uMilkPool, uLogoReveal, uHeartReveal, uDrawThrough, uLogoSwirl);
    float hD = evalRosettaArt(q - vec2(0.0, eps), uMilkPool, uLogoReveal, uHeartReveal, uDrawThrough, uLogoSwirl);
    vec3 surfNormal = normalize(vec3((hL - hR) * 1.4, (hD - hU) * 1.4, 1.0));
    vec3 lightDir = normalize(vec3(-0.42, 0.52, 0.74));
    float foamDiff = dot(surfNormal, lightDir) - 0.74;

    // Creamy velvety steamed milk tones (rich warm ivory, zero harsh pure-white clipping)
    vec3 foamCore = vec3(0.958, 0.922, 0.852);
    vec3 foamMid  = vec3(0.875, 0.778, 0.642);
    vec3 foamKiss = vec3(0.665, 0.438, 0.228);

    float microGrain = 0.96 + nFine.r * 0.075;
    vec3 milkColor = mix(foamKiss, foamMid, smoothstep(0.08, 0.52, artMask));
    milkColor = mix(milkColor, foamCore, smoothstep(0.46, 0.92, artMask));
    milkColor *= microGrain;

    vec3 baseLatte = mix(cremaColor, milkColor, smoothstep(0.05, 0.94, artMask));

    // Delicate toasted golden halo hugging the outer border of each petal
    float edgeBand = smoothstep(0.32, 0.0, abs(artMask - 0.34)) * smoothstep(0.05, 0.5, uMilkPool);
    baseLatte = mix(baseLatte, cremaAmber * 1.04, edgeBand * 0.22);

    // Subtle 3D wet-foam meniscus highlight along sunlit petal ridges
    baseLatte += vec3(0.14, 0.12, 0.09) * clamp(foamDiff, -0.35, 0.35) * smoothstep(0.04, 0.5, uMilkPool);

    // Fine realistic espresso crema bubbles clustered near rim & leaf edges
    float bubbleZone = smoothstep(0.62, 0.98, r) * 0.72 + edgeBand * 0.64 + 0.10 * (1.0 - artMask);
    float microBubble = max(nBubbles.b * 0.72, nFine.b * 0.44) * bubbleZone;
    baseLatte = mix(baseLatte, vec3(0.96, 0.92, 0.84), microBubble * 0.34);

    // Concentric expanding liquid ripples radiating around the live moving pour impact point
    float dImpact = length(p - uImpactUv);
    float rippleWave = sin(dImpact * 22.0 - uTime * 8.6) * exp(-dImpact * 2.4);
    baseLatte += vec3(0.15, 0.12, 0.085) * rippleWave * uRippleEnergy * 0.08;

    // Bright silky creamy impact bloom right where the milk stream kisses the coffee surface
    float streamSpot = exp(-dImpact * dImpact * 42.0) * smoothstep(0.0, 0.35, uRippleEnergy);
    baseLatte = mix(baseLatte, vec3(0.985, 0.952, 0.896), streamSpot * 0.82);

    // =====================================================================
    // 3. STUDIO SOFTBOX SPECULAR SHEEN, MENISCUS AO & CELEBRATORY GLEAM
    // =====================================================================
    vec2 specCenter = vec2(-0.34, 0.36);
    float softSpec = exp(-dot(p - specCenter, p - specCenter) * 4.4) * 0.09;
    float rippleSpec = max(0.0, rippleWave) * uRippleEnergy * 0.16;
    baseLatte += vec3(1.0, 0.95, 0.85) * (softSpec + rippleSpec);

    // Smooth celebratory diagonal sunlight gleam gliding once across the finished rosetta
    float sweepPos = mix(-1.45, 1.45, uSheenSweep);
    float sweepBand = exp(-pow((p.x * 0.72 + p.y * 0.45 - sweepPos) * 3.4, 2.0));
    float sweepMask = smoothstep(0.0, 0.12, uSheenSweep) * (1.0 - smoothstep(0.86, 1.0, uSheenSweep));
    baseLatte += vec3(0.96, 0.90, 0.76) * sweepBand * sweepMask * 0.12;

    // Soft ambient occlusion curve where liquid meets curved porcelain inner wall
    float innerWallAo = smoothstep(0.89, 1.01, r);
    baseLatte *= mix(1.0, 0.72, innerWallAo);

    // Subtle crisp bright meniscus rim right at the ceramic contact line
    float meniscusGlint = smoothstep(0.952, 0.982, r) * (1.0 - smoothstep(0.982, 1.0, r));
    baseLatte += vec3(0.32, 0.26, 0.19) * meniscusGlint;

    gl_FragColor = vec4(baseLatte, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const STREAM_VERTEX_SHADER = `
  varying vec2 vUv;
  varying float vT;
  varying vec3 vNormalDir;
  uniform vec3 uSpoutPos;
  uniform vec3 uImpactPos;
  uniform float uFlow;

  void main() {
    vUv = uv;
    float t = clamp(position.x, 0.0, 1.0);
    vT = t;

    vec3 ctrl = vec3(
      mix(uSpoutPos.x, uImpactPos.x, 0.44),
      mix(uSpoutPos.y, uImpactPos.y, 0.12),
      mix(uSpoutPos.z, uImpactPos.z, 0.44)
    );
    float inv = 1.0 - t;
    vec3 spine = inv * inv * uSpoutPos + 2.0 * inv * t * ctrl + t * t * uImpactPos;
    vec3 tangent = normalize(2.0 * inv * (ctrl - uSpoutPos) + 2.0 * t * (uImpactPos - ctrl));
    vec3 side = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
    if (length(side) < 0.001) side = vec3(1.0, 0.0, 0.0);
    vec3 binorm = normalize(cross(tangent, side));

    float radius = mix(0.056, 0.032, t) * (0.42 + 0.58 * uFlow);
    vec3 localNormal = normalize(side * position.y + binorm * position.z);
    vNormalDir = localNormal;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(spine + localNormal * radius, 1.0);
  }
`;

const STREAM_FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uFlow;
  varying vec2 vUv;
  varying float vT;
  varying vec3 vNormalDir;

  void main() {
    float streak = 0.90 + 0.10 * sin(vT * 22.0 - uTime * 28.0);
    float softWrap = 0.86 + 0.14 * max(0.0, vNormalDir.y * 0.65 + vNormalDir.x * 0.35 + 0.25);
    vec3 milkCol = vec3(0.985, 0.955, 0.902) * streak * softWrap;
    float edgeFade = smoothstep(0.0, 0.05, vT) * (1.0 - smoothstep(0.95, 1.0, vT) * 0.15);
    float alpha = uFlow * edgeFade;
    gl_FragColor = vec4(milkCol, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function buildLatteArtScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): LatteArtSceneHandles {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const root = new THREE.Group();

  const disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  } = {
    geometries: [],
    materials: [],
    textures: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    disposables.textures.push(t);
    return t;
  };

  const noiseTex = trackTex(createSeamlessNoiseTexture());
  const { colorMap: tableColor, roughnessMap: tableRough } = createTableSurfaceTextures(maxAniso);
  const { colorMap: beanColorMap, bumpMap: beanBumpMap } = createCoffeeBeanTextures();
  const contactTex = trackTex(createContactShadowTexture());
  const steamTex = trackTex(createSteamPuffTexture());
  trackTex(tableColor);
  trackTex(tableRough);
  trackTex(beanColorMap);
  trackTex(beanBumpMap);

  // Calibrated PBR Materials (>= 0.25 roughness differentiation across porcelain, metal, brass, wood)
  const porcelainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf4eee2,
      roughness: 0.22,
      metalness: 0.02,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
    })
  );

  const botanicalPinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x093b32,
      roughness: 0.56,
      metalness: 0.08,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf5c84c,
      metalness: 0.94,
      roughness: 0.18,
      anisotropy: 0.75,
    })
  );

  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe6e8eb,
      metalness: 0.96,
      roughness: 0.2,
      anisotropy: 0.82,
      clearcoat: 0.25,
    })
  );

  const darkHandleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x16241e,
      roughness: 0.62,
      metalness: 0.12,
    })
  );

  const pitcherMilkMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8f1e4,
      roughness: 0.26,
      metalness: 0.0,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    })
  );

  // =========================================================================
  // 1. RICH BOTANICAL CAFE TABLETOP + SCATTERED ROASTED BEANS
  // =========================================================================
  // Wide seamless tabletop plane dissolving cleanly into emerald fog with zero horizon cut
  const tableGeo = trackGeo(new THREE.CylinderGeometry(28.0, 28.5, 0.36, 72));
  const tableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tableColor,
      roughnessMap: tableRough,
      roughness: 0.96,
      metalness: 0.01,
      envMapIntensity: 0.06,
    })
  );
  const tableMesh = new THREE.Mesh(tableGeo, tableMat);
  tableMesh.position.y = -0.18;
  tableMesh.receiveShadow = !isSoftwareGl;
  root.add(tableMesh);

  // Soft contact shadow directly under saucer
  const shadowMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(2.15, 48)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      })
    )
  );
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.01;
  root.add(shadowMesh);

  // InstancedMesh: 28 dark roasted espresso coffee beans with realistic S-seam around saucer perimeter
  const beanGeo = trackGeo(new THREE.SphereGeometry(0.092, 18, 14));
  beanGeo.scale(1.34, 0.62, 0.92);
  const beanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: beanColorMap,
      bumpMap: beanBumpMap,
      bumpScale: 0.025,
      roughness: 0.44,
      metalness: 0.05,
    })
  );
  const beanCount = 28;
  const beansInstanced = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
  beansInstanced.castShadow = !isSoftwareGl;
  beansInstanced.receiveShadow = !isSoftwareGl;

  const roastPalette = [0xc8b29e, 0xd4beaa, 0xb89f88, 0xe0ccb8, 0xc0a892];
  const dummy = new THREE.Object3D();
  const beanColor = new THREE.Color();
  for (let i = 0; i < beanCount; i++) {
    const angle = (i / beanCount) * Math.PI * 2 + (i % 3) * 0.21;
    const radial = 2.02 + ((i * 61) % 100) * 0.018;
    const s = 0.85 + ((i * 23) % 30) * 0.01;
    dummy.position.set(Math.cos(angle) * radial, 0.036 * s, Math.sin(angle) * radial);
    dummy.rotation.set(
      ((i % 5) - 2) * 0.08,
      angle + (i % 4) * 0.65,
      ((i % 3) - 1) * 0.07
    );
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    beansInstanced.setMatrixAt(i, dummy.matrix);
    beanColor.setHex(roastPalette[i % roastPalette.length]);
    beansInstanced.setColorAt(i, beanColor);
  }
  beansInstanced.instanceMatrix.needsUpdate = true;
  if (beansInstanced.instanceColor) beansInstanced.instanceColor.needsUpdate = true;
  beansInstanced.computeBoundingSphere();
  root.add(beansInstanced);

  // =========================================================================
  // 2. WIDE-RIM HAND-THROWN PORCELAIN LATTE CUP & SAUCER
  // =========================================================================
  const cupGroup = new THREE.Group();
  root.add(cupGroup);

  // Brushed brass saucer foot ring
  const saucerFoot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.12, 1.2, 0.055, 64)),
    brassMat
  );
  saucerFoot.position.y = 0.028;
  saucerFoot.castShadow = !isSoftwareGl;
  cupGroup.add(saucerFoot);

  // Sculpted stoneware saucer
  const saucerPts = [
    new THREE.Vector2(0.0, 0.03),
    new THREE.Vector2(0.84, 0.03),
    new THREE.Vector2(1.06, 0.07),
    new THREE.Vector2(1.66, 0.21),
    new THREE.Vector2(1.82, 0.28),
    new THREE.Vector2(1.78, 0.31),
    new THREE.Vector2(1.12, 0.14),
    new THREE.Vector2(0.76, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];
  const saucerMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(saucerPts, 72)), porcelainMat);
  saucerMesh.position.y = 0.02;
  saucerMesh.castShadow = !isSoftwareGl;
  saucerMesh.receiveShadow = !isSoftwareGl;
  cupGroup.add(saucerMesh);

  // Signature botanical green rim pin-stripe on saucer
  const saucerStripe = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.73, 0.015, 10, 72)),
    botanicalPinMat
  );
  saucerStripe.rotation.x = Math.PI / 2;
  saucerStripe.position.y = 0.285;
  cupGroup.add(saucerStripe);

  // Classic wide-mouth specialty latte cup profile (ideal canvas for crisp top-down latte art)
  const cupPts = [
    new THREE.Vector2(0.0, 0.09),
    new THREE.Vector2(0.72, 0.09),
    new THREE.Vector2(0.8, 0.14),
    new THREE.Vector2(1.04, 0.34),
    new THREE.Vector2(1.24, 0.64),
    new THREE.Vector2(1.32, 0.88),
    new THREE.Vector2(1.33, 0.94),
    new THREE.Vector2(1.26, 0.97),
    new THREE.Vector2(1.2, 0.94),
    new THREE.Vector2(1.18, 0.84),
    new THREE.Vector2(1.08, 0.56),
    new THREE.Vector2(0.84, 0.24),
    new THREE.Vector2(0.0, 0.2),
  ];
  const cupMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(cupPts, 72)), porcelainMat);
  cupMesh.castShadow = !isSoftwareGl;
  cupMesh.receiveShadow = !isSoftwareGl;
  cupGroup.add(cupMesh);

  // Botanical green trim band + fine gold rim accent just below lip
  const cupOuterBand = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.315, 0.014, 10, 72)),
    botanicalPinMat
  );
  cupOuterBand.rotation.x = Math.PI / 2;
  cupOuterBand.position.y = 0.86;
  cupGroup.add(cupOuterBand);

  const cupBrassRim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.255, 0.012, 10, 72)),
    brassMat
  );
  cupBrassRim.rotation.x = Math.PI / 2;
  cupBrassRim.position.y = 0.962;
  cupGroup.add(cupBrassRim);

  // Sculpted wide latte cup ear handle (rotated cleanly at -22 deg right side)
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.22, 0.78, 0),
    new THREE.Vector3(1.56, 0.8, 0),
    new THREE.Vector3(1.74, 0.58, 0),
    new THREE.Vector3(1.62, 0.34, 0),
    new THREE.Vector3(1.32, 0.24, 0),
    new THREE.Vector3(0.98, 0.28, 0),
  ]);
  const handleMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(handleCurve, 36, 0.088, 16, false)),
    porcelainMat
  );
  handleMesh.castShadow = !isSoftwareGl;
  handleMesh.rotation.y = 0.32;
  cupGroup.add(handleMesh);

  // =========================================================================
  // 3. CUSTOM GLSL LATTE ART LIQUID SURFACE (Y = 0.845)
  // =========================================================================
  const latteMaterial = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMilkPool: { value: 0 },
        uRippleEnergy: { value: 0 },
        uLogoReveal: { value: 0 },
        uHeartReveal: { value: 0 },
        uDrawThrough: { value: 0 },
        uLogoSwirl: { value: 1 },
        uSheenSweep: { value: 0 },
        uImpactUv: { value: new THREE.Vector2(0, 0) },
        uNoiseTex: { value: noiseTex },
      },
      vertexShader: LATTE_VERTEX_SHADER,
      fragmentShader: LATTE_FRAGMENT_SHADER,
    })
  );

  // Subdivided high-density disc seated flush against the glazed porcelain inner wall
  const latteDiscGeo = trackGeo(new THREE.RingGeometry(0.0, 1.196, 96, 28));
  const latteDisc = new THREE.Mesh(latteDiscGeo, latteMaterial);
  latteDisc.rotation.x = -Math.PI / 2;
  latteDisc.position.y = 0.892;
  cupGroup.add(latteDisc);

  // =========================================================================
  // 4. COMPOSITE BRUSHED STAINLESS STEEL MILK FROTHING PITCHER (7 PARTS)
  // =========================================================================
  const pitcherPivot = new THREE.Group();
  root.add(pitcherPivot);

  // Lathe carafe body (pivoted near the pouring spout mouth so tilting keeps spout aligned over cup)
  const carafePts = [
    new THREE.Vector2(0.0, -1.15),
    new THREE.Vector2(0.56, -1.15),
    new THREE.Vector2(0.62, -1.06),
    new THREE.Vector2(0.57, -0.58),
    new THREE.Vector2(0.46, -0.14),
    new THREE.Vector2(0.5, -0.02),
    new THREE.Vector2(0.46, 0.01),
    new THREE.Vector2(0.42, -0.12),
    new THREE.Vector2(0.52, -0.62),
    new THREE.Vector2(0.52, -1.05),
    new THREE.Vector2(0.0, -1.05),
  ];
  const carafeBody = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(carafePts, 48)),
    brushedSteelMat
  );
  carafeBody.position.set(0.32, 0.05, 0);
  carafeBody.castShadow = !isSoftwareGl;
  pitcherPivot.add(carafeBody);

  // Brushed brass waist collar accent
  const pitcherCollar = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.515, 0.022, 12, 48)),
    brassMat
  );
  pitcherCollar.rotation.x = Math.PI / 2;
  pitcherCollar.position.set(0.32, -0.32, 0);
  pitcherPivot.add(pitcherCollar);

  // Sleek tapered open V-spout cone tucked flush onto the outer carafe rim (zero inner overlap)
  const spoutGeo = trackGeo(
    new THREE.CylinderGeometry(0.048, 0.105, 0.24, 24, 1, true, -Math.PI * 0.6, Math.PI * 1.2)
  );
  spoutGeo.rotateZ(Math.PI * 0.48);
  const spoutMesh = new THREE.Mesh(
    spoutGeo,
    trackMat(
      new THREE.MeshPhysicalMaterial({
        color: 0xe6e8eb,
        metalness: 0.96,
        roughness: 0.2,
        anisotropy: 0.82,
        clearcoat: 0.25,
        side: THREE.DoubleSide,
      })
    )
  );
  spoutMesh.position.set(-0.24, 0.032, 0);
  pitcherPivot.add(spoutMesh);

  // World-space anchor right inside the pouring lip so the milk stream never detaches during tilt
  const spoutTipAnchor = new THREE.Object3D();
  spoutTipAnchor.position.set(-0.35, 0.046, 0);
  pitcherPivot.add(spoutTipAnchor);

  // Sculpted strap handle on right side (+X)
  const pHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.76, -0.16, 0),
    new THREE.Vector3(1.16, -0.18, 0),
    new THREE.Vector3(1.26, -0.56, 0),
    new THREE.Vector3(1.14, -0.96, 0),
    new THREE.Vector3(0.84, -1.0, 0),
  ]);
  const pitcherHandle = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(pHandleCurve, 28, 0.055, 12, false)),
    darkHandleMat
  );
  pitcherPivot.add(pitcherHandle);

  // Handle rivets / collars
  const topRivet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 16)), brassMat);
  topRivet.rotation.z = Math.PI / 2;
  topRivet.position.set(0.8, -0.16, 0);
  pitcherPivot.add(topRivet);

  const botRivet = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 16)), brassMat);
  botRivet.rotation.z = Math.PI / 2;
  botRivet.position.set(0.88, -1.0, 0);
  pitcherPivot.add(botRivet);

  // Glossy steamed milk pool visible inside pitcher mouth
  const pitcherMilkSurface = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.45, 36)),
    pitcherMilkMat
  );
  pitcherMilkSurface.rotation.x = -Math.PI / 2;
  pitcherMilkSurface.position.set(0.32, -0.22, 0);
  pitcherPivot.add(pitcherMilkSurface);

  // =========================================================================
  // 5. SILKY ARCHED POURING MILK STREAM + IMPACT FOAM CROWN
  // =========================================================================
  const streamGroup = new THREE.Group();
  root.add(streamGroup);

  const streamMaterial = trackMat(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uFlow: { value: 0 },
        uSpoutPos: { value: new THREE.Vector3(1.1, 2.15, 0.0) },
        uImpactPos: { value: new THREE.Vector3(0.0, 0.89, 0.0) },
      },
      vertexShader: STREAM_VERTEX_SHADER,
      fragmentShader: STREAM_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Normalized cylinder along X=[0..1], deformed on GPU along a live parabolic gravity arc
  const unitStreamGeo = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 12, 24, true));
  unitStreamGeo.rotateZ(-Math.PI / 2); // Align cylinder length axis along +X
  unitStreamGeo.translate(0.5, 0, 0); // Map X from [0 .. 1]
  const streamMesh = new THREE.Mesh(unitStreamGeo, streamMaterial);
  streamMesh.frustumCulled = false;
  streamGroup.add(streamMesh);

  // Soft white foam impact bead right where milk kisses the espresso
  const streamSplashMesh = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.1, 16, 12)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfff8ec,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    )
  );
  streamSplashMesh.scale.set(1.25, 0.42, 1.25);
  streamSplashMesh.position.set(0, 0.905, 0);
  streamGroup.add(streamSplashMesh);

  // =========================================================================
  // 6. GENTLE RISING AROMA STEAM WISPS (airy narrow curls, no central hazy blob)
  // =========================================================================
  const steamGeo = trackGeo(new THREE.PlaneGeometry(0.86, 1.48));
  const steamWisps: SteamWisp[] = [];
  for (let i = 0; i < 12; i++) {
    const sMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: steamTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const sMesh = new THREE.Mesh(steamGeo, sMat);
    const angle = (i / 12) * Math.PI * 2;
    const rad = 0.28 + (i % 4) * 0.19;
    sMesh.position.set(Math.cos(angle) * rad, 1.15, Math.sin(angle) * rad);
    cupGroup.add(sMesh);
    steamWisps.push({
      mesh: sMesh,
      baseRadius: rad,
      baseAngle: angle,
      speed: 0.21 + (i % 4) * 0.05,
      phase: i * 0.56,
      maxScale: 0.65 + (i % 3) * 0.24,
    });
  }

  // Raycast proxy so clicking directly on the cup enters the proposal once art is ready
  const hitProxy = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.6, 1.4, 1.1, 16)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  hitProxy.position.y = 0.55;
  cupGroup.add(hitProxy);

  return {
    root,
    cupGroup,
    latteMaterial,
    pitcherPivot,
    spoutTipAnchor,
    pitcherMilkSurface,
    streamGroup,
    streamMesh,
    streamSplashMesh,
    streamMaterial,
    steamWisps,
    hitTargets: [hitProxy],
    whenLogoReady: Promise.resolve(),
    dispose: () => {
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
    },
  };
}
