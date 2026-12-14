import * as THREE from 'three';

export interface SteamParticle {
  mesh: THREE.Mesh;
  baseRadius: number;
  baseAngle: number;
  speed: number;
  phase: number;
  maxScale: number;
}

export interface CoffeeCupPortalHandles {
  root: THREE.Group;
  cupStageGroup: THREE.Group;
  lidLiftGroup: THREE.Group;
  lidPivotGroup: THREE.Group;
  latchPivotGroup: THREE.Group;
  vortexDisc: THREE.Mesh;
  vortexRings: THREE.Mesh[];
  portalLight: THREE.PointLight;
  steamParticles: SteamParticle[];
  hitTargets: THREE.Object3D[];
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(2, 10, 8, 0.94)');
    grad.addColorStop(0.55, 'rgba(2, 10, 8, 0.45)');
    grad.addColorStop(1, 'rgba(2, 10, 8, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createTablePlinthTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cCanvas = document.createElement('canvas');
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext('2d');

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d');

  if (cCtx && bCtx) {
    const bg = cCtx.createRadialGradient(size / 2, size / 2, 24, size / 2, size / 2, size * 0.52);
    bg.addColorStop(0, '#13372F');
    bg.addColorStop(0.55, '#0B2720');
    bg.addColorStop(1, '#061B16');
    cCtx.fillStyle = bg;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    for (let r = 42; r < size * 0.48; r += 22) {
      cCtx.strokeStyle = 'rgba(255, 202, 40, 0.05)';
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(170, 170, 170, 0.25)';
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      bCtx.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(cCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function createPortalSleeveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0C4B3F');
    grad.addColorStop(0.5, '#093B32');
    grad.addColorStop(1, '#062822');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let x = 0; x < w; x += 22) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
      ctx.fillRect(x, 0, 2, h);
    }

    ctx.fillStyle = '#FFCA28';
    ctx.fillRect(0, 12, w, 6);
    ctx.fillRect(0, h - 18, w, 6);

    ctx.fillStyle = 'rgba(229, 198, 160, 0.45)';
    ctx.fillRect(0, 24, w, 2);
    ctx.fillRect(0, h - 26, w, 2);

    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.strokeStyle = 'rgba(255, 202, 40, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 14, 38, Math.PI, 0);
    ctx.moveTo(cx - 38, cy - 14);
    ctx.lineTo(cx - 38, cy + 40);
    ctx.moveTo(cx + 38, cy - 14);
    ctx.lineTo(cx + 38, cy + 40);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '700 28px Georgia, serif';
    ctx.fillText('THE GREENHOUSE', cx, cy + 10);

    ctx.fillStyle = '#FFCA28';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.fillText('COFFEE · KARACHI GROWTH PROPOSAL', cx, cy + 38);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createLidMedallionTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
    bg.addColorStop(0, '#0E493D');
    bg.addColorStop(0.8, '#083229');
    bg.addColorStop(1, '#05221C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = '#FFCA28';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 224, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(229, 198, 160, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 196, 0, Math.PI * 2);
    ctx.stroke();

    // Botanical arch emblem
    ctx.strokeStyle = '#FFCA28';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy - 22, 54, Math.PI, 0);
    ctx.moveTo(cx - 54, cy - 22);
    ctx.lineTo(cx - 54, cy + 28);
    ctx.moveTo(cx + 54, cy - 22);
    ctx.lineTo(cx + 54, cy + 28);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '700 32px Georgia, serif';
    ctx.fillText('GREENHOUSE', cx, cy + 84);

    ctx.fillStyle = '#FFCA28';
    ctx.font = '700 20px system-ui, sans-serif';
    ctx.fillText('REX MEDIA', cx, cy + 120);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createVortexCremaTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.5);
    grad.addColorStop(0, '#FFF1C2');
    grad.addColorStop(0.22, '#FFCA28');
    grad.addColorStop(0.45, '#B07437');
    grad.addColorStop(0.75, '#593315');
    grad.addColorStop(1, '#1C0E05');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Swirling golden espresso crema arms
    for (let arm = 0; arm < 5; arm++) {
      const baseAngle = (arm / 5) * Math.PI * 2;
      ctx.strokeStyle = arm % 2 === 0 ? 'rgba(255, 240, 200, 0.78)' : 'rgba(255, 202, 40, 0.58)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let step = 0; step <= 48; step++) {
        const t = step / 48;
        const r = 16 + t * (size * 0.41);
        const theta = baseAngle + t * Math.PI * 1.9;
        const px = cx + Math.cos(theta) * r;
        const py = cy + Math.sin(theta) * r;
        if (step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Center rosetta foam heart highlight
    ctx.fillStyle = 'rgba(255, 248, 228, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createSteamPuffTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, 'rgba(255, 240, 204, 0.65)');
    grad.addColorStop(0.45, 'rgba(255, 202, 40, 0.25)');
    grad.addColorStop(1, 'rgba(255, 202, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function buildCoffeeCupPortalScene(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): CoffeeCupPortalHandles {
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

  // Calibrated PBR Materials (>= 0.25 roughness differentiation between ceramic, matte glaze, brass)
  const porcelainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1eadc,
      roughness: 0.28,
      metalness: 0.02,
      clearcoat: 0.52,
      clearcoatRoughness: 0.16,
    })
  );

  const matteBotanicalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x093b32,
      roughness: 0.62,
      metalness: 0.06,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffca28,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.75,
    })
  );

  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa47442,
      metalness: 0.85,
      roughness: 0.34,
    })
  );

  const sleeveTex = trackTex(createPortalSleeveTexture(maxAniso));
  const sleeveMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: sleeveTex,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.3,
    })
  );

  const medallionTex = trackTex(createLidMedallionTexture(maxAniso));
  const medallionMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: medallionTex,
      roughness: 0.34,
      metalness: 0.15,
    })
  );

  const vortexTex = trackTex(createVortexCremaTexture(maxAniso));
  const vortexMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: vortexTex,
      emissive: 0x8f5b14,
      emissiveMap: vortexTex,
      emissiveIntensity: 0.55,
      roughness: 0.38,
      metalness: 0.05,
    })
  );

  const contactTex = trackTex(createContactShadowTexture());
  const { colorMap: plinthColor, bumpMap: plinthBump } = createTablePlinthTextures(maxAniso);
  trackTex(plinthColor);
  trackTex(plinthBump);

  // =========================================================================
  // 1. ARCHITECTURAL BOTANICAL CAFE TABLETOP PEDESTAL & SCATTERED COFFEE BEANS
  // =========================================================================
  const plinthGeo = trackGeo(new THREE.CylinderGeometry(4.4, 4.8, 0.32, 64));
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plinthColor,
      bumpMap: plinthBump,
      bumpScale: 0.014,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -0.16;
  plinthMesh.receiveShadow = !isSoftwareGl;
  root.add(plinthMesh);

  const outerRim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(4.42, 0.03, 12, 96)), brassMat);
  outerRim.rotation.x = Math.PI / 2;
  outerRim.position.y = 0.008;
  root.add(outerRim);

  // Contact shadow disc under saucer
  const shadowGeo = trackGeo(new THREE.CircleGeometry(1.56, 48));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.012;
  root.add(shadowDisc);

  // InstancedMesh: 26 Dark Roasted Espresso Coffee Beans scattered around the saucer rim
  const beanGeo = trackGeo(new THREE.SphereGeometry(0.082, 16, 12));
  beanGeo.scale(1.3, 0.62, 0.92);
  const beanMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.54,
      metalness: 0.03,
    })
  );
  const beanCount = 26;
  const beansInstanced = new THREE.InstancedMesh(beanGeo, beanMat, beanCount);
  beansInstanced.castShadow = !isSoftwareGl;
  beansInstanced.receiveShadow = !isSoftwareGl;

  const roastPalette = [0x2a160b, 0x361d0f, 0x422515, 0x221108, 0x3b2011];
  const dummy = new THREE.Object3D();
  const beanColor = new THREE.Color();
  for (let i = 0; i < beanCount; i++) {
    const angle = (i / beanCount) * Math.PI * 2 + (i % 3) * 0.19;
    const radial = 1.68 + ((i * 73) % 100) * 0.019;
    const x = Math.cos(angle) * radial;
    const z = Math.sin(angle) * radial;
    const s = 0.85 + ((i * 29) % 30) * 0.01;
    dummy.position.set(x, 0.036 * s, z);
    dummy.rotation.set(
      ((i % 5) - 2) * 0.08,
      angle + (i % 4) * 0.7,
      ((i % 3) - 1) * 0.07
    );
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    beansInstanced.setMatrixAt(i, dummy.matrix);

    // Authentic sRGB-to-linear espresso roast color conversion via setHex
    beanColor.setHex(roastPalette[i % roastPalette.length]);
    beansInstanced.setColorAt(i, beanColor);
  }
  beansInstanced.instanceMatrix.needsUpdate = true;
  if (beansInstanced.instanceColor) beansInstanced.instanceColor.needsUpdate = true;
  beansInstanced.computeBoundingSphere();
  root.add(beansInstanced);

  // =========================================================================
  // 2. HERO COFFEE CUP ASSEMBLY + HOLLOW DIVE TUNNEL INTERIOR
  // =========================================================================
  const cupStageGroup = new THREE.Group();
  root.add(cupStageGroup);

  // Stoneware Saucer
  const saucerFoot = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.95, 1.02, 0.055, 48)),
    brassMat
  );
  saucerFoot.position.y = 0.028;
  saucerFoot.castShadow = !isSoftwareGl;
  cupStageGroup.add(saucerFoot);

  const saucerPts = [
    new THREE.Vector2(0.0, 0.03),
    new THREE.Vector2(0.7, 0.03),
    new THREE.Vector2(0.88, 0.06),
    new THREE.Vector2(1.32, 0.18),
    new THREE.Vector2(1.42, 0.24),
    new THREE.Vector2(1.38, 0.26),
    new THREE.Vector2(0.88, 0.12),
    new THREE.Vector2(0.58, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];
  const saucerMesh = new THREE.Mesh(trackGeo(new THREE.LatheGeometry(saucerPts, 64)), porcelainMat);
  saucerMesh.position.y = 0.02;
  saucerMesh.castShadow = !isSoftwareGl;
  saucerMesh.receiveShadow = !isSoftwareGl;
  cupStageGroup.add(saucerMesh);

  const saucerTrim = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(1.36, 0.014, 10, 64)),
    matteBotanicalMat
  );
  saucerTrim.rotation.x = Math.PI / 2;
  saucerTrim.position.y = 0.25;
  cupStageGroup.add(saucerTrim);

  // Sculpted Porcelain Cup Vessel (open interior chamber so camera dives inside cleanly)
  const cupOuterPts = [
    new THREE.Vector2(0.0, 0.08),
    new THREE.Vector2(0.62, 0.08),
    new THREE.Vector2(0.7, 0.14),
    new THREE.Vector2(0.82, 0.56),
    new THREE.Vector2(0.9, 1.08),
    new THREE.Vector2(0.94, 1.54),
    new THREE.Vector2(0.96, 1.66),
    new THREE.Vector2(0.9, 1.7),
    new THREE.Vector2(0.85, 1.66),
    new THREE.Vector2(0.82, 1.1),
    new THREE.Vector2(0.74, 0.45),
    new THREE.Vector2(0.62, 0.16),
    new THREE.Vector2(0.0, 0.16),
  ];
  const cupVesselMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(cupOuterPts, 64)),
    porcelainMat
  );
  cupVesselMesh.castShadow = !isSoftwareGl;
  cupVesselMesh.receiveShadow = !isSoftwareGl;
  cupStageGroup.add(cupVesselMesh);

  // Botanical Glazed Sleeve wrapped around waist (+Z facing viewer)
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.916, 0.855, 0.72, 64, 1, true));
  const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeveMesh.position.y = 0.96;
  sleeveMesh.rotation.y = Math.PI;
  cupStageGroup.add(sleeveMesh);

  // Brass Upper Rim Lip Collar
  const rimCollar = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.91, 0.022, 12, 64)), brassMat);
  rimCollar.rotation.x = Math.PI / 2;
  rimCollar.position.y = 1.68;
  cupStageGroup.add(rimCollar);

  // Swept Handle on +X side
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.86, 1.38, 0),
    new THREE.Vector3(1.26, 1.42, 0),
    new THREE.Vector3(1.48, 1.12, 0),
    new THREE.Vector3(1.4, 0.72, 0),
    new THREE.Vector3(1.08, 0.46, 0),
    new THREE.Vector3(0.78, 0.4, 0),
  ]);
  const handleMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(handleCurve, 36, 0.095, 16, false)),
    porcelainMat
  );
  handleMesh.castShadow = !isSoftwareGl;
  cupStageGroup.add(handleMesh);

  const handleCuff = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 20)),
    brassMat
  );
  handleCuff.position.set(1.04, 1.4, 0);
  handleCuff.rotation.z = Math.PI / 2;
  cupStageGroup.add(handleCuff);

  // Dark Roasted Interior Liner & Concentric Golden Portal Depth Rings
  const innerWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22120a,
      roughness: 0.34,
      side: THREE.BackSide,
    })
  );
  const innerWall = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.84, 0.73, 1.44, 48, 1, true)),
    innerWallMat
  );
  innerWall.position.y = 0.92;
  cupStageGroup.add(innerWall);

  // Glowing Latte-Art Vortex Portal Disc deep inside the cup (y = 0.22)
  const vortexDisc = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.75, 48)), vortexMat);
  vortexDisc.rotation.x = -Math.PI / 2;
  vortexDisc.position.y = 0.22;
  cupStageGroup.add(vortexDisc);

  // Floating Concentric Brass Portal Rings inside the cup tunnel (parallax depth during dive)
  const vortexRings: THREE.Mesh[] = [];
  const tunnelRingSpecs = [
    { y: 1.38, r: 0.81, opacity: 0.55 },
    { y: 1.02, r: 0.76, opacity: 0.65 },
    { y: 0.66, r: 0.71, opacity: 0.75 },
    { y: 0.34, r: 0.66, opacity: 0.85 },
  ];
  tunnelRingSpecs.forEach((spec) => {
    const rMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffca28,
        emissive: 0xffb300,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: spec.opacity,
        metalness: 0.85,
        roughness: 0.22,
      })
    );
    const rMesh = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(spec.r, 0.015, 10, 48)),
      rMat
    );
    rMesh.rotation.x = Math.PI / 2;
    rMesh.position.y = spec.y;
    cupStageGroup.add(rMesh);
    vortexRings.push(rMesh);
  });

  // Interior Warm Portal PointLight (illuminates inside lid & crema as cup opens)
  const portalLight = new THREE.PointLight(0xffca28, 0.2, 6.2, 1.8);
  portalLight.position.set(0, 1.15, 0);
  cupStageGroup.add(portalLight);

  // =========================================================================
  // 3. ARTICULATED HINGED ARCHITECTURAL LID ASSEMBLY (6 COMPOSITE PARTS)
  // =========================================================================
  const lidLiftGroup = new THREE.Group();
  lidLiftGroup.position.set(0, 1.68, 0);
  cupStageGroup.add(lidLiftGroup);

  // Rear hinge anchor at z = -0.92 so negative X rotation swings lid UP and BACK
  const lidPivotGroup = new THREE.Group();
  lidPivotGroup.position.set(0, 0, -0.92);
  lidLiftGroup.add(lidPivotGroup);

  // Rear brass mechanical hinge knuckle
  const hingePin = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.36, 16)),
    bronzeMat
  );
  hingePin.rotation.z = Math.PI / 2;
  lidPivotGroup.add(hingePin);

  // Offset lid body back to cup center (0, 0, +0.92 relative to rear hinge)
  const lidCenterGroup = new THREE.Group();
  lidCenterGroup.position.set(0, 0, 0.92);
  lidPivotGroup.add(lidCenterGroup);

  // Lower matte botanical gasket skirt
  const gasketMesh = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.97, 0.95, 0.14, 64)),
    matteBotanicalMat
  );
  gasketMesh.position.y = 0.05;
  gasketMesh.castShadow = !isSoftwareGl;
  lidCenterGroup.add(gasketMesh);

  // Sculpted stepped porcelain dome lid
  const lidDomePts = [
    new THREE.Vector2(0.97, 0.11),
    new THREE.Vector2(0.95, 0.18),
    new THREE.Vector2(0.84, 0.26),
    new THREE.Vector2(0.8, 0.34),
    new THREE.Vector2(0.56, 0.37),
    new THREE.Vector2(0.52, 0.33),
    new THREE.Vector2(0.0, 0.33),
  ];
  const lidDomeMesh = new THREE.Mesh(
    trackGeo(new THREE.LatheGeometry(lidDomePts, 64)),
    porcelainMat
  );
  lidDomeMesh.castShadow = !isSoftwareGl;
  lidDomeMesh.receiveShadow = !isSoftwareGl;
  lidCenterGroup.add(lidDomeMesh);

  // Brass crown trim ring
  const crownRing = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.82, 0.018, 12, 64)),
    brassMat
  );
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 0.29;
  lidCenterGroup.add(crownRing);

  // Embossed Top Center Medallion Crest
  const medallionMesh = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.51, 48)),
    medallionMat
  );
  medallionMesh.rotation.x = -Math.PI / 2;
  medallionMesh.position.y = 0.336;
  lidCenterGroup.add(medallionMesh);

  // Recessed Brass Underside Seal Ring visible when lid swings open overhead
  const lidInnerPlate = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.74, 0.018, 10, 48)),
    brassMat
  );
  lidInnerPlate.rotation.x = Math.PI / 2;
  lidInnerPlate.position.y = -0.02;
  lidCenterGroup.add(lidInnerPlate);

  // Sculpted Beveled Brass Clasp Latch + Hinge Cylinder (pivots open at reveal start)
  const latchPivotGroup = new THREE.Group();
  latchPivotGroup.position.set(0, 0.03, 0.96);
  lidCenterGroup.add(latchPivotGroup);

  const latchBarrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.24, 14)),
    bronzeMat
  );
  latchBarrel.rotation.z = Math.PI / 2;
  latchPivotGroup.add(latchBarrel);

  const latchShape = new THREE.Shape();
  latchShape.moveTo(-0.11, 0.01);
  latchShape.lineTo(0.11, 0.01);
  latchShape.lineTo(0.085, -0.13);
  latchShape.lineTo(-0.085, -0.13);
  latchShape.closePath();

  const latchGeo = trackGeo(
    new THREE.ExtrudeGeometry(latchShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  const latchTab = new THREE.Mesh(latchGeo, brassMat);
  latchTab.position.set(0, 0.0, 0.006);
  latchPivotGroup.add(latchTab);

  const latchRivet = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.048, 16)),
    matteBotanicalMat
  );
  latchRivet.rotation.x = Math.PI / 2;
  latchRivet.position.set(0, -0.06, 0.025);
  latchPivotGroup.add(latchRivet);

  // =========================================================================
  // 4. RISING GOLDEN STEAM & AROMA WISPS (ANIMATED ON UNSEAL)
  // =========================================================================
  const steamTex = trackTex(createSteamPuffTexture());
  const steamGeo = trackGeo(new THREE.PlaneGeometry(0.78, 0.78));
  const steamParticles: SteamParticle[] = [];

  for (let i = 0; i < 14; i++) {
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
    const angle = (i / 14) * Math.PI * 2;
    const rad = 0.16 + (i % 4) * 0.13;
    sMesh.position.set(Math.cos(angle) * rad, 1.45, Math.sin(angle) * rad);
    cupStageGroup.add(sMesh);
    steamParticles.push({
      mesh: sMesh,
      baseRadius: rad,
      baseAngle: angle,
      speed: 0.45 + (i % 5) * 0.11,
      phase: i * 0.52,
      maxScale: 0.72 + (i % 3) * 0.26,
    });
  }

  // =========================================================================
  // 5. RAYCAST HIT COLLIDER FOR DIRECT CUP CLICK / TAP
  // =========================================================================
  const hitProxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const hitProxy = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(1.18, 1.05, 2.25, 16)),
    hitProxyMat
  );
  hitProxy.position.y = 1.08;
  hitProxy.userData.isPortalCup = true;
  cupStageGroup.add(hitProxy);

  return {
    root,
    cupStageGroup,
    lidLiftGroup,
    lidPivotGroup,
    latchPivotGroup,
    vortexDisc,
    vortexRings,
    portalLight,
    steamParticles,
    hitTargets: [hitProxy],
    dispose: () => {
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
    },
  };
}
