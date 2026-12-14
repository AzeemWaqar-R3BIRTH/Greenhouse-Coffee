import * as THREE from 'three';
import type { CoreServiceItem, ServiceId } from '../types/proposal';

export interface CoffeeMugSceneHandles {
  root: THREE.Group;
  saucerLayer: THREE.Group;
  vesselLayer: THREE.Group;
  cremaLayer: THREE.Group;
  auraLayer: THREE.Group;
  stationNodes: Map<
    ServiceId,
    {
      group: THREE.Group;
      baseY: number;
      haloMat: THREE.MeshStandardMaterial;
      conduitMat: THREE.MeshStandardMaterial;
      capMat: THREE.MeshStandardMaterial;
    }
  >;
  hitMeshes: THREE.Object3D[];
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
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.5
    );
    grad.addColorStop(0, 'rgba(3, 12, 10, 0.92)');
    grad.addColorStop(0.55, 'rgba(3, 12, 10, 0.48)');
    grad.addColorStop(1, 'rgba(3, 12, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createPlinthGrainTexture(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Rich dark espresso walnut + slate base
    const baseGrad = cCtx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.52
    );
    baseGrad.addColorStop(0, '#143830');
    baseGrad.addColorStop(0.55, '#0C2922');
    baseGrad.addColorStop(1, '#071F19');
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Subtle concentric architectural lathe rings + fine grain
    for (let r = 36; r < size * 0.49; r += 18) {
      cCtx.strokeStyle = 'rgba(229, 198, 160, 0.045)';
      cCtx.lineWidth = 1;
      cCtx.beginPath();
      cCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      cCtx.stroke();

      bCtx.strokeStyle = 'rgba(165, 165, 165, 0.25)';
      bCtx.lineWidth = 1;
      bCtx.beginPath();
      bCtx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
      bCtx.stroke();
    }

    // Fine organic stone/wood grain lines
    for (let i = 0; i < 220; i++) {
      const y = (i / 220) * size;
      const alpha = 0.02 + ((i * 37) % 10) * 0.0025;
      cCtx.strokeStyle = `rgba(4, 15, 12, ${alpha})`;
      cCtx.lineWidth = 1 + (i % 2);
      cCtx.beginPath();
      cCtx.moveTo(0, y);
      cCtx.bezierCurveTo(
        size * 0.3,
        y + Math.sin(i * 0.4) * 5,
        size * 0.7,
        y - Math.cos(i * 0.3) * 5,
        size,
        y
      );
      cCtx.stroke();
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function createMugSleeveTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep botanical glaze backdrop
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0B463B');
    grad.addColorStop(0.5, '#093B32');
    grad.addColorStop(1, '#062C25');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle botanical vertical ribs
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.fillRect(x, 0, 2, h);
    }

    // Gold top & bottom hairline bands
    ctx.fillStyle = '#FFCA28';
    ctx.fillRect(0, 14, w, 5);
    ctx.fillRect(0, h - 19, w, 5);

    ctx.fillStyle = 'rgba(229, 198, 160, 0.45)';
    ctx.fillRect(0, 25, w, 2);
    ctx.fillRect(0, h - 27, w, 2);

    // Centered emblem facing viewer (+Z mapped around UV center)
    const cx = w * 0.5;
    const cy = h * 0.5;

    // Botanical triple-arch silhouette crest
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - 16, 44, Math.PI, 0);
    ctx.moveTo(cx - 44, cy - 16);
    ctx.lineTo(cx - 44, cy + 44);
    ctx.moveTo(cx + 44, cy - 16);
    ctx.lineTo(cx + 44, cy + 44);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(229, 198, 160, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 30, Math.PI, 0);
    ctx.stroke();

    // Clean brand wordmark (zero hyphens)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('THE GREENHOUSE', cx, cy + 12);

    ctx.fillStyle = '#FFCA28';
    ctx.font = '600 17px system-ui, sans-serif';
    ctx.fillText('SPECIALTY COFFEE · GROWTH ENGINE', cx, cy + 44);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createLatteArtTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    // Espresso crema ring gradient
    const bg = ctx.createRadialGradient(cx, cy, size * 0.04, cx, cy, size * 0.5);
    bg.addColorStop(0, '#9B6536');
    bg.addColorStop(0.55, '#8A572A');
    bg.addColorStop(0.84, '#6A3F1C');
    bg.addColorStop(0.95, '#3A1F0C');
    bg.addColorStop(1, '#261306');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle micro-foam speckles
    for (let i = 0; i < 240; i++) {
      const angle = i * 2.39996;
      const rad = Math.sqrt(i / 240) * size * 0.44;
      const x = cx + Math.cos(angle) * rad;
      const y = cy + Math.sin(angle) * rad;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(250, 240, 224, 0.16)' : 'rgba(55, 28, 10, 0.15)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Layered rosetta / tulip micro-foam petals
    const drawHeart = (yCenter: number, scale: number, fill: string) => {
      ctx.save();
      ctx.translate(cx, yCenter);
      ctx.scale(scale, scale);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.bezierCurveTo(64, 14, 72, -36, 36, -52);
      ctx.bezierCurveTo(14, -60, 0, -34, 0, -24);
      ctx.bezierCurveTo(0, -34, -14, -60, -36, -52);
      ctx.bezierCurveTo(-72, -36, -64, 14, 0, 48);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawHeart(cy + 26, 2.55, 'rgba(246, 232, 208, 0.88)');
    drawHeart(cy + 8, 2.05, '#9A6334');
    drawHeart(cy - 6, 1.68, '#F8EFE0');
    drawHeart(cy - 24, 1.18, '#8E5A2E');
    drawHeart(cy - 36, 0.78, '#FAF5EC');

    // Fine pour stem through center
    ctx.strokeStyle = '#FAF5EC';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 115);
    ctx.lineTo(cx, cy + 115);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCoasterDialTexture(
  svc: CoreServiceItem,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;

    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
    grad.addColorStop(0, '#0F4438');
    grad.addColorStop(0.85, '#09342B');
    grad.addColorStop(1, '#06241D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Brass hairline gauge ring
    ctx.strokeStyle = 'rgba(255, 202, 40, 0.72)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 214, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(229, 198, 160, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 194, 0, Math.PI * 2);
    ctx.stroke();

    // Service Index
    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFCA28';
    ctx.font = '700 108px ui-monospace, monospace';
    ctx.fillText(svc.indexNumber, cx, cy - 8);

    // Clean short label wrapped up to 2 lines
    ctx.fillStyle = '#FAF8F4';
    ctx.font = '700 34px system-ui, sans-serif';
    const words = svc.shortName.split(' ');
    if (words.length >= 3) {
      const mid = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, mid).join(' '), cx, cy + 56);
      ctx.fillText(words.slice(mid).join(' '), cx, cy + 98);
    } else {
      ctx.fillText(svc.shortName, cx, cy + 68);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function buildCoffeeMugScene(
  services: CoreServiceItem[],
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean
): CoffeeMugSceneHandles {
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

  // Shared PBR Materials calibrated for clear >= 0.25 roughness differentiation
  const porcelainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1eadc,
      roughness: 0.34,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
    })
  );

  const botanicalTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x093b32,
      roughness: 0.42,
      metalness: 0.08,
    })
  );

  const espressoInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e130c,
      roughness: 0.34,
      metalness: 0.05,
    })
  );

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffca28,
      metalness: 0.92,
      roughness: 0.2,
      anisotropy: 0.7,
    })
  );

  const bronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b6b3a,
      metalness: 0.85,
      roughness: 0.32,
    })
  );

  const sleeveTex = trackTex(createMugSleeveTexture(maxAniso));
  const sleeveMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: sleeveTex,
      roughness: 0.42,
      metalness: 0.08,
      clearcoat: 0.3,
    })
  );

  const latteTex = trackTex(createLatteArtTexture(maxAniso));
  const latteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: latteTex,
      roughness: 0.48,
      metalness: 0.0,
    })
  );

  const contactTex = trackTex(createContactShadowTexture());

  // =========================================================================
  // 1. ARCHITECTURAL BOTANICAL TABLETOP PLINTH (Grounded Stage, Zero Grey Void)
  // =========================================================================
  const { colorMap: plinthColor, bumpMap: plinthBump } = createPlinthGrainTexture(maxAniso);
  trackTex(plinthColor);
  trackTex(plinthBump);

  const plinthGeo = trackGeo(new THREE.CylinderGeometry(4.4, 4.75, 0.28, 64));
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: plinthColor,
      bumpMap: plinthBump,
      bumpScale: 0.012,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -0.14;
  plinthMesh.receiveShadow = !isSoftwareGl;
  root.add(plinthMesh);

  // Brass inlay ring around tabletop plinth
  const plinthTrimGeo = trackGeo(new THREE.TorusGeometry(4.42, 0.028, 12, 96));
  const plinthTrim = new THREE.Mesh(plinthTrimGeo, brassMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.005;
  root.add(plinthTrim);

  // Inner brass service orbit rail
  const orbitRailGeo = trackGeo(new THREE.TorusGeometry(2.72, 0.015, 10, 96));
  const orbitRail = new THREE.Mesh(orbitRailGeo, bronzeMat);
  orbitRail.rotation.x = Math.PI / 2;
  orbitRail.position.y = 0.015;
  root.add(orbitRail);

  // Soft contact shadow directly under saucer
  const mainShadowGeo = trackGeo(new THREE.CircleGeometry(1.42, 48));
  const mainShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    })
  );
  const mainShadow = new THREE.Mesh(mainShadowGeo, mainShadowMat);
  mainShadow.rotation.x = -Math.PI / 2;
  mainShadow.position.y = 0.012;
  root.add(mainShadow);

  // =========================================================================
  // 2. EXPLODABLE HERO COFFEE MUG & SAUCER ASSEMBLY (4 STRATA)
  // =========================================================================
  const saucerLayer = new THREE.Group();
  saucerLayer.position.y = 0.02;
  root.add(saucerLayer);

  // Grounding brass saucer base collar
  const saucerFootGeo = trackGeo(new THREE.CylinderGeometry(0.92, 0.98, 0.05, 48));
  const saucerFoot = new THREE.Mesh(saucerFootGeo, brassMat);
  saucerFoot.position.y = 0.025;
  saucerFoot.castShadow = !isSoftwareGl;
  saucerLayer.add(saucerFoot);

  // Stoneware Saucer Lathe Profile
  const saucerPoints = [
    new THREE.Vector2(0.0, 0.03),
    new THREE.Vector2(0.68, 0.03),
    new THREE.Vector2(0.84, 0.06),
    new THREE.Vector2(1.24, 0.16),
    new THREE.Vector2(1.32, 0.21),
    new THREE.Vector2(1.29, 0.23),
    new THREE.Vector2(0.84, 0.11),
    new THREE.Vector2(0.56, 0.085),
    new THREE.Vector2(0.0, 0.085),
  ];
  const saucerGeo = trackGeo(new THREE.LatheGeometry(saucerPoints, 64));
  const saucerMesh = new THREE.Mesh(saucerGeo, porcelainMat);
  saucerMesh.castShadow = !isSoftwareGl;
  saucerMesh.receiveShadow = !isSoftwareGl;
  saucerLayer.add(saucerMesh);

  // Brass well ring inside saucer + botanical outer rim hairline for sculpted contour read
  const wellRingGeo = trackGeo(new THREE.TorusGeometry(0.62, 0.015, 12, 48));
  const wellRing = new THREE.Mesh(wellRingGeo, brassMat);
  wellRing.rotation.x = Math.PI / 2;
  wellRing.position.y = 0.095;
  saucerLayer.add(wellRing);

  const saucerRimTrimGeo = trackGeo(new THREE.TorusGeometry(1.25, 0.012, 10, 64));
  const saucerRimTrim = new THREE.Mesh(saucerRimTrimGeo, botanicalTrimMat);
  saucerRimTrim.rotation.x = Math.PI / 2;
  saucerRimTrim.position.y = 0.212;
  saucerLayer.add(saucerRimTrim);

  // --- Layer 2: Sculpted Ceramic Mug Vessel + Botanical Sleeve + Tube Handle ---
  const vesselLayer = new THREE.Group();
  vesselLayer.position.y = 0.095;
  root.add(vesselLayer);

  const mugPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.62, 0.05),
    new THREE.Vector2(0.76, 0.34),
    new THREE.Vector2(0.82, 0.78),
    new THREE.Vector2(0.84, 1.18),
    new THREE.Vector2(0.86, 1.32),
    new THREE.Vector2(0.81, 1.36),
    new THREE.Vector2(0.76, 1.32),
    new THREE.Vector2(0.74, 0.94),
    new THREE.Vector2(0.68, 0.36),
    new THREE.Vector2(0.52, 0.12),
    new THREE.Vector2(0.0, 0.12),
  ];
  const mugGeo = trackGeo(new THREE.LatheGeometry(mugPoints, 64));
  const mugMesh = new THREE.Mesh(mugGeo, porcelainMat);
  mugMesh.castShadow = !isSoftwareGl;
  mugMesh.receiveShadow = !isSoftwareGl;
  vesselLayer.add(mugMesh);

  // Botanical green glazed collar sleeve wrapped snugly around mug waist
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.846, 0.808, 0.64, 64, 1, true));
  const sleeveMesh = new THREE.Mesh(sleeveGeo, sleeveMat);
  sleeveMesh.position.y = 0.76;
  // Rotate so centered canvas branding faces forward toward camera (+Z)
  sleeveMesh.rotation.y = Math.PI;
  vesselLayer.add(sleeveMesh);

  // Ergonomic Swept Handle anchored flush into +X side of vessel
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.76, 1.12, 0),
    new THREE.Vector3(1.12, 1.16, 0),
    new THREE.Vector3(1.32, 0.92, 0),
    new THREE.Vector3(1.26, 0.56, 0),
    new THREE.Vector3(0.98, 0.34, 0),
    new THREE.Vector3(0.7, 0.3, 0),
  ]);
  const handleGeo = trackGeo(new THREE.TubeGeometry(handleCurve, 36, 0.088, 16, false));
  const handleMesh = new THREE.Mesh(handleGeo, porcelainMat);
  handleMesh.castShadow = !isSoftwareGl;
  vesselLayer.add(handleMesh);

  // Subtle brass clasp cuff at top handle join
  const handleCuffGeo = trackGeo(new THREE.CylinderGeometry(0.105, 0.105, 0.08, 20));
  const handleCuff = new THREE.Mesh(handleCuffGeo, brassMat);
  handleCuff.position.set(0.92, 1.14, 0);
  handleCuff.rotation.z = Math.PI / 2;
  vesselLayer.add(handleCuff);

  // Dark glazed interior espresso cup liner
  const linerGeo = trackGeo(new THREE.CylinderGeometry(0.74, 0.68, 0.78, 48, 1, true));
  const linerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x261810,
      roughness: 0.36,
      side: THREE.BackSide,
    })
  );
  const linerMesh = new THREE.Mesh(linerGeo, linerMat);
  linerMesh.position.y = 0.78;
  vesselLayer.add(linerMesh);

  // --- Layer 3: Rich Espresso Base, Brass Rim & Textured Latte Art Rosetta ---
  const cremaLayer = new THREE.Group();
  cremaLayer.position.y = 1.24;
  root.add(cremaLayer);

  const espressoPoolGeo = trackGeo(new THREE.CylinderGeometry(0.73, 0.71, 0.1, 48));
  const espressoPool = new THREE.Mesh(espressoPoolGeo, espressoInnerMat);
  espressoPool.position.y = -0.05;
  cremaLayer.add(espressoPool);

  const cremaCapGeo = trackGeo(new THREE.CircleGeometry(0.725, 48));
  const cremaCap = new THREE.Mesh(cremaCapGeo, latteMat);
  cremaCap.rotation.x = -Math.PI / 2;
  cremaCap.position.y = 0.005;
  cremaLayer.add(cremaCap);

  const cremaCollarGeo = trackGeo(new THREE.TorusGeometry(0.74, 0.016, 12, 56));
  const cremaCollar = new THREE.Mesh(cremaCollarGeo, brassMat);
  cremaCollar.rotation.x = Math.PI / 2;
  cremaCollar.position.y = 0.015;
  cremaLayer.add(cremaCollar);

  // --- Layer 4: Translucent Golden Botanical Steam & Orbit Crown ---
  const auraLayer = new THREE.Group();
  auraLayer.position.y = 1.56;
  root.add(auraLayer);

  const steamRingMat1 = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffca28,
      emissive: 0x805a10,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.42,
      roughness: 0.3,
      metalness: 0.6,
      depthWrite: false,
    })
  );
  const steamRingMat2 = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe5c6a0,
      emissive: 0x524028,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.3,
      roughness: 0.4,
      metalness: 0.4,
      depthWrite: false,
    })
  );

  const ring1 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.42, 0.012, 10, 48)), steamRingMat1);
  ring1.rotation.set(Math.PI / 2 - 0.14, 0.1, 0);
  auraLayer.add(ring1);

  const ring2 = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.62, 0.009, 10, 48)), steamRingMat2);
  ring2.rotation.set(Math.PI / 2 + 0.12, -0.08, 0);
  ring2.position.y = 0.22;
  auraLayer.add(ring2);

  // =========================================================================
  // 3. 8 INTERACTIVE ARCHITECTURAL SERVICE COASTERS AROUND THE MUG
  // =========================================================================
  const stationNodes = new Map<
    ServiceId,
    {
      group: THREE.Group;
      baseY: number;
      haloMat: THREE.MeshStandardMaterial;
      conduitMat: THREE.MeshStandardMaterial;
      capMat: THREE.MeshStandardMaterial;
    }
  >();
  const hitMeshes: THREE.Object3D[] = [];

  const arcStart = -Math.PI * 0.74;
  const arcEnd = Math.PI * 0.74;
  const radius = 2.72;

  const puckBodyGeo = trackGeo(new THREE.CylinderGeometry(0.41, 0.44, 0.14, 32));
  const puckBezelGeo = trackGeo(new THREE.TorusGeometry(0.415, 0.018, 10, 36));
  const puckCapGeo = trackGeo(new THREE.CircleGeometry(0.39, 32));
  const puckShadowGeo = trackGeo(new THREE.CircleGeometry(0.54, 24));
  const hitCylinderGeo = trackGeo(new THREE.CylinderGeometry(0.52, 0.52, 0.45, 16));
  const invisibleHitMat = trackMat(
    new THREE.MeshBasicMaterial({
      visible: false,
    })
  );

  services.forEach((svc, idx) => {
    const t = services.length > 1 ? idx / (services.length - 1) : 0.5;
    // Arrange around front horseshoe (+Z is camera side, so sin/cos spreads left to right clearly)
    const angle = arcStart + t * (arcEnd - arcStart);
    const x = Math.sin(angle) * radius;
    const z = Math.cos(angle) * radius;

    const group = new THREE.Group();
    const baseY = 0.015;
    group.position.set(x, baseY, z);
    root.add(group);

    // Grounded contact shadow under each service coaster
    const sMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: contactTex,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      })
    );
    const sMesh = new THREE.Mesh(puckShadowGeo, sMat);
    sMesh.rotation.x = -Math.PI / 2;
    sMesh.position.y = 0.002;
    group.add(sMesh);

    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0b332b,
        roughness: 0.52,
        metalness: 0.12,
      })
    );
    const puckBody = new THREE.Mesh(puckBodyGeo, bodyMat);
    puckBody.position.y = 0.075;
    puckBody.castShadow = !isSoftwareGl;
    puckBody.receiveShadow = !isSoftwareGl;
    group.add(puckBody);

    const haloMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe5c6a0,
        emissive: 0x000000,
        emissiveIntensity: 0,
        metalness: 0.88,
        roughness: 0.24,
      })
    );
    const bezel = new THREE.Mesh(puckBezelGeo, haloMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.145;
    group.add(bezel);

    const dialTex = trackTex(createCoasterDialTexture(svc, maxAniso));
    const capMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: dialTex,
        roughness: 0.38,
        metalness: 0.1,
      })
    );
    const cap = new THREE.Mesh(puckCapGeo, capMat);
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = 0.148;
    // Rotate dial texture upright toward the main camera viewpoint
    cap.rotation.z = 0;
    group.add(cap);

    // Curved brass conduit linking this service coaster into the central mug saucer
    const dirX = x / radius;
    const dirZ = z / radius;
    const startPt = new THREE.Vector3(x - dirX * 0.45, 0.055, z - dirZ * 0.45);
    const midPt = new THREE.Vector3(
      (x - dirX * 1.15) * 0.92,
      0.032,
      (z - dirZ * 1.15) * 0.92
    );
    const endPt = new THREE.Vector3(dirX * 1.05, 0.05, dirZ * 1.05);
    const conduitCurve = new THREE.CatmullRomCurve3([startPt, midPt, endPt]);
    const conduitGeo = trackGeo(new THREE.TubeGeometry(conduitCurve, 20, 0.018, 8, false));
    const conduitMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x456b61,
        emissive: 0x000000,
        emissiveIntensity: 0,
        metalness: 0.78,
        roughness: 0.3,
      })
    );
    const conduitMesh = new THREE.Mesh(conduitGeo, conduitMat);
    root.add(conduitMesh);

    // Simplified invisible raycast collider for responsive selection
    const hitMesh = new THREE.Mesh(hitCylinderGeo, invisibleHitMat);
    hitMesh.position.y = 0.18;
    hitMesh.userData.serviceId = svc.id;
    group.add(hitMesh);
    hitMeshes.push(hitMesh);

    stationNodes.set(svc.id, {
      group,
      baseY,
      haloMat,
      conduitMat,
      capMat,
    });
  });

  // Also allow clicking saucer/mug layers to cycle back or inspect active
  mugMesh.userData.isHeroMug = true;

  return {
    root,
    saucerLayer,
    vesselLayer,
    cremaLayer,
    auraLayer,
    stationNodes,
    hitMeshes,
    dispose: () => {
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
    },
  };
}
