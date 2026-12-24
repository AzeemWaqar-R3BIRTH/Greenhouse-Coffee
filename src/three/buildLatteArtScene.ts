import * as THREE from 'three';
import { createGreenhouseLatteTextures } from './createGreenhouseLatteTextures';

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
    // Deep signature botanical espresso-emerald slate tabletop for dramatic porcelain contrast
    const grad = cCtx.createRadialGradient(size / 2, size / 2, 16, size / 2, size / 2, size * 0.56);
    grad.addColorStop(0, '#0D2C24');
    grad.addColorStop(0.36, '#071B16');
    grad.addColorStop(0.72, '#04100D');
    grad.addColorStop(1, '#020806');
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

const LATTE_VERTEX_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  uniform float uTime;
  uniform float uRippleEnergy;

  void main() {
    vUv = uv;
    vec2 centered = (uv - 0.5) * 2.0;
    float dist = length(centered);

    // Subtle real liquid wave displacement when steamed milk pours into center
    float wave = sin(dist * 18.0 - uTime * 7.5) * exp(-dist * 1.9) * 0.018 * uRippleEnergy;
    float secondary = sin(dist * 30.0 - uTime * 11.2) * exp(-dist * 2.7) * 0.008 * uRippleEnergy;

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
  uniform float uLogoSwirl;
  uniform float uSheenSweep;
  uniform sampler2D uNoiseTex;
  uniform sampler2D uLogoColorTex;
  uniform sampler2D uLogoMaskTex;

  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    float angle = atan(p.y, p.x);

    // Sample seamless organic fBM noise & microfoam bubbles
    float slowT = uTime * 0.045;
    vec4 nBase = texture2D(uNoiseTex, vUv * 1.35 + vec2(slowT * 0.6, -slowT * 0.4));
    vec4 nSwirl = texture2D(uNoiseTex, vUv * 2.15 + vec2(nBase.g * 0.14 - slowT * 0.8, nBase.r * 0.14 + slowT * 0.5));
    vec4 nBubbles = texture2D(uNoiseTex, vUv * 5.2 + vec2(nBase.r * 0.04, nBase.g * 0.04));
    vec4 nFine = texture2D(uNoiseTex, vUv * 9.5 + vec2(-0.02 * slowT, 0.03 * slowT));

    // =====================================================================
    // 1. RICH TIGER-STRIPED ESPRESSO CREMA BASE
    // =====================================================================
    float swirlAngle = angle + r * 3.8 + nSwirl.r * 2.4 + uTime * 0.18 * (1.0 - uLogoReveal * 0.72);
    float tiger = 0.5 + 0.5 * sin(swirlAngle * 3.0 + nBase.r * 4.5);
    tiger = smoothstep(0.18, 0.88, tiger);

    vec3 espressoDark = vec3(0.11, 0.042, 0.016);
    vec3 cremaRich    = vec3(0.38, 0.172, 0.056);
    vec3 cremaGold    = vec3(0.66, 0.375, 0.145);

    vec3 cremaColor = mix(espressoDark, cremaRich, smoothstep(0.05, 0.90, tiger * 0.82 + nBase.r * 0.35));
    cremaColor = mix(cremaColor, cremaGold, smoothstep(0.38, 0.94, nSwirl.r * 0.72 + (1.0 - r) * 0.44) * 0.62);

    // Subtle dark caramel tiger-flecking right near the porcelain rim
    float rimDarken = smoothstep(0.84, 1.0, r);
    cremaColor = mix(cremaColor, espressoDark * 0.78, rimDarken * 0.42);

    // =====================================================================
    // 2. VELVETY STEAMED MICROFOAM POOL SPREADING FROM CENTER POUR
    // =====================================================================
    float edgeWarp = (nBase.r - 0.5) * 0.11 + (nSwirl.g - 0.5) * 0.06;
    float targetFoamRadius = uMilkPool * 0.805;
    // Slight organic petal wobble during pour that softens to a classy halo ring
    float petalWobble = sin(angle * 3.0 + uTime * 0.9) * 0.022 * (1.0 - uLogoReveal * 0.65);
    float foamDist = r + edgeWarp + petalWobble;
    float foamMask = smoothstep(targetFoamRadius + 0.085, targetFoamRadius - 0.05, foamDist);
    foamMask *= smoothstep(0.0, 0.08, uMilkPool);

    // Warm velvety ivory milk foam palette (never sterile flat pure white)
    vec3 foamCenter = vec3(0.935, 0.888, 0.805);
    vec3 foamWarm   = vec3(0.858, 0.758, 0.628);
    vec3 foamEdgeTint = vec3(0.695, 0.495, 0.305);

    float foamBand = smoothstep(targetFoamRadius - 0.22, targetFoamRadius + 0.02, foamDist);
    vec3 foamColor = mix(foamCenter, foamWarm, smoothstep(0.0, 0.95, r * 0.85 + nBase.r * 0.2));
    foamColor = mix(foamColor, foamEdgeTint, foamBand * 0.72);

    // Delicate marbled caramel crema halo ring separating ivory foam from rich espresso border
    float haloBand = smoothstep(0.115, 0.0, abs(foamDist - (targetFoamRadius - 0.008))) * smoothstep(0.15, 0.55, uMilkPool);
    vec3 baseLatte = mix(cremaColor, foamColor, foamMask);
    baseLatte = mix(baseLatte, cremaGold * 0.92, haloBand * (0.36 + 0.26 * nSwirl.r));

    // Organic fine microfoam bubbles (concentrated softly near crema transition & outer halo)
    float bubbleZone = smoothstep(0.56, 0.96, r) * 0.78 + haloBand * 0.9 + 0.14 * (1.0 - foamMask);
    float microBubble = max(nBubbles.b * 0.75, nFine.b * 0.5) * bubbleZone;
    baseLatte = mix(baseLatte, vec3(0.96, 0.922, 0.856), microBubble * 0.38);

    // Gentle expanding concentric ripple highlights during milk pour
    float rippleWave = sin(r * 22.0 - uTime * 8.2) * exp(-r * 2.1);
    float rippleShade = rippleWave * uRippleEnergy * 0.09;
    baseLatte += vec3(0.16, 0.13, 0.09) * rippleShade;

    // Bright impact bloom directly under pouring milk stream
    float streamSpot = exp(-r * r * 38.0) * smoothstep(0.0, 0.4, uRippleEnergy);
    baseLatte = mix(baseLatte, vec3(0.98, 0.945, 0.88), streamSpot * 0.75);

    // =====================================================================
    // 3. EXACT GREENHOUSE COFFEE LOGO ETCHED INTO VELVETY FOAM
    // =====================================================================
    // Subtle diminishing vortex swirl as the logo resolves razor-sharp
    float swirlAmt = uLogoSwirl * uLogoSwirl * 0.34 * smoothstep(0.0, 1.0, r + 0.12);
    float ca = cos(swirlAmt);
    float sa = sin(swirlAmt);
    vec2 swirlP = vec2(p.x * ca - p.y * sa, p.x * sa + p.y * ca);
    vec2 fluidJitter = vec2(nBase.r - 0.5, nSwirl.g - 0.5) * (0.045 * uLogoSwirl * uLogoSwirl);
    vec2 logoUv = (swirlP * 0.5 + 0.5) + fluidJitter;

    vec4 logoColorSample = texture2D(uLogoColorTex, logoUv);
    vec4 logoMaskSample  = texture2D(uLogoMaskTex, logoUv);

    float inkDensity = logoMaskSample.r;
    float bevelField = logoMaskSample.g;
    float drawOrder  = logoMaskSample.b;

    // Soft organic wave-front etching along drawOrder (arch + "the" -> "green" -> "house" -> subtitle)
    float revealEdge = uLogoReveal * 1.24 - 0.12;
    float softNoiseShift = (nBase.r - 0.5) * 0.085;
    float strokeReveal = smoothstep(drawOrder + softNoiseShift - 0.09, drawOrder + softNoiseShift + 0.06, revealEdge);

    // Crisp anti-aliased etched logo blend — only appears inside the creamy foam bed
    float logoAlpha = inkDensity * strokeReveal * smoothstep(0.02, 0.18, uLogoReveal);
    logoAlpha *= clamp(foamMask * 1.25, 0.0, 1.0);

    // Subtle raised meniscus shadow right around etched strokes so ink feels IN the microfoam
    vec2 texStep = vec2(0.0028, 0.0028);
    float bevelTL = texture2D(uLogoMaskTex, logoUv + vec2(-texStep.x, texStep.y)).g;
    float bevelBR = texture2D(uLogoMaskTex, logoUv + vec2(texStep.x, -texStep.y)).g;
    float meniscusSlope = (bevelTL - bevelBR) * strokeReveal * foamMask;

    // Micro-texture grain so logo reads like natural dusted cocoa & matcha crema, not flat vector ink
    float foamGrain = 0.94 + nFine.r * 0.12;
    vec3 etchedPigment = logoColorSample.rgb * foamGrain;

    // Slight gentle warmth blend with underlying ivory milk foam for photorealism
    vec3 latteWithLogo = mix(baseLatte, etchedPigment, logoAlpha * 0.94);

    // Delicate wet-cream edge highlight / shadow around etched letter relief
    float haloRim = clamp(bevelField - inkDensity, 0.0, 1.0) * strokeReveal * foamMask;
    latteWithLogo += vec3(0.08, 0.068, 0.052) * clamp(meniscusSlope * 1.5, -0.06, 0.08);
    latteWithLogo = mix(latteWithLogo, foamWarm * 0.96, haloRim * 0.14 * (1.0 - logoAlpha));

    // =====================================================================
    // 4. STUDIO SOFTBOX SPECULAR SHEEN, MENISCUS AO & FINISHED GLINT
    // =====================================================================
    // Subtle overhead warm morning window highlight hugging the upper-left curve
    vec2 specCenter = vec2(-0.34, 0.36);
    float softSpec = exp(-dot(p - specCenter, p - specCenter) * 4.2) * 0.085;
    float rippleSpec = max(0.0, rippleWave) * uRippleEnergy * 0.18;
    latteWithLogo += vec3(1.0, 0.95, 0.85) * (softSpec + rippleSpec);

    // Smooth celebratory diagonal sunlight gleam gliding once across the finished Greenhouse logo
    float sweepPos = mix(-1.45, 1.45, uSheenSweep);
    float sweepBand = exp(-pow((p.x * 0.72 + p.y * 0.45 - sweepPos) * 3.4, 2.0));
    float sweepMask = smoothstep(0.0, 0.12, uSheenSweep) * (1.0 - smoothstep(0.86, 1.0, uSheenSweep));
    latteWithLogo += vec3(0.95, 0.88, 0.72) * sweepBand * sweepMask * 0.12 * smoothstep(0.1, 0.9, foamMask);

    // Soft ambient occlusion curve where liquid meets curved porcelain inner wall
    float innerWallAo = smoothstep(0.89, 1.01, r);
    latteWithLogo *= mix(1.0, 0.76, innerWallAo);

    // Subtle crisp bright meniscus rim right at the ceramic contact line
    float meniscusGlint = smoothstep(0.952, 0.982, r) * (1.0 - smoothstep(0.982, 1.0, r));
    latteWithLogo += vec3(0.32, 0.26, 0.19) * meniscusGlint;

    gl_FragColor = vec4(latteWithLogo, 1.0);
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

  const logoPack = createGreenhouseLatteTextures(maxAniso);
  const { colorMap: tableColor, roughnessMap: tableRough } = createTableSurfaceTextures(maxAniso);
  const contactTex = trackTex(createContactShadowTexture());
  const steamTex = trackTex(createSteamPuffTexture());
  trackTex(tableColor);
  trackTex(tableRough);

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
  // Wide seamless tabletop plane so pulled-back desktop and mobile angles never show table edges
  const tableGeo = trackGeo(new THREE.CylinderGeometry(12.5, 13.0, 0.36, 72));
  const tableMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tableColor,
      roughnessMap: tableRough,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.14,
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

  // InstancedMesh: 28 dark roasted espresso coffee beans around the saucer perimeter
  const beanGeo = trackGeo(new THREE.SphereGeometry(0.088, 16, 12));
  beanGeo.scale(1.32, 0.6, 0.9);
  const beanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.48,
      metalness: 0.04,
    })
  );
  const beanCount = 28;
  const beansInstanced = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
  beansInstanced.castShadow = !isSoftwareGl;
  beansInstanced.receiveShadow = !isSoftwareGl;

  const roastPalette = [0x2a150a, 0x381d0e, 0x452616, 0x201007, 0x3c2112];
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
        uLogoSwirl: { value: 1 },
        uSheenSweep: { value: 0 },
        uNoiseTex: { value: logoPack.noiseTex },
        uLogoColorTex: { value: logoPack.logoColorTex },
        uLogoMaskTex: { value: logoPack.logoMaskTex },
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

  // Tapered sculptural barista pouring V-spout seamlessly fused into pitcher lip
  const spoutShape = new THREE.Shape();
  spoutShape.moveTo(0.06, -0.055);
  spoutShape.quadraticCurveTo(-0.08, -0.04, -0.26, 0.032);
  spoutShape.lineTo(-0.24, 0.062);
  spoutShape.quadraticCurveTo(-0.06, 0.025, 0.06, 0.015);
  spoutShape.closePath();

  const spoutGeo = trackGeo(
    new THREE.ExtrudeGeometry(spoutShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.028,
      bevelSize: 0.022,
      bevelSegments: 4,
    })
  );
  spoutGeo.translate(0, 0, -0.055);
  const spoutMesh = new THREE.Mesh(spoutGeo, brushedSteelMat);
  spoutMesh.position.set(-0.14, 0.018, 0);
  pitcherPivot.add(spoutMesh);

  // World-space anchor right inside the pouring lip so the milk stream never detaches during tilt
  const spoutTipAnchor = new THREE.Object3D();
  spoutTipAnchor.position.set(-0.39, 0.055, 0);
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
  // 6. GENTLE RISING AROMA STEAM WISPS
  // =========================================================================
  const steamGeo = trackGeo(new THREE.PlaneGeometry(1.15, 1.15));
  const steamWisps: SteamWisp[] = [];
  for (let i = 0; i < 10; i++) {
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
    const angle = (i / 10) * Math.PI * 2;
    const rad = 0.24 + (i % 3) * 0.24;
    sMesh.position.set(Math.cos(angle) * rad, 1.1, Math.sin(angle) * rad);
    cupGroup.add(sMesh);
    steamWisps.push({
      mesh: sMesh,
      baseRadius: rad,
      baseAngle: angle,
      speed: 0.26 + (i % 4) * 0.07,
      phase: i * 0.63,
      maxScale: 0.8 + (i % 3) * 0.28,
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
    whenLogoReady: logoPack.whenLoaded,
    dispose: () => {
      logoPack.dispose();
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
    },
  };
}
