import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, Coffee, Volume2, VolumeX } from 'lucide-react';
import { CLIENT_PROFILE } from '../data/greenhouseData';
import {
  buildCoffeeCupPortalScene,
  type CoffeeCupPortalHandles,
} from '../three/buildCoffeeCupPortalScene';
import { playCupOpenAndDive, unlockCafeAudio } from '../utils/cafeAudio';
import {
  CUP_DIVE_DURATION_SEC,
  evaluateCupDivePose,
  type CupIntroPhase,
} from '../utils/cupDiveTimeline';

interface CoffeeCupIntroPortalProps {
  open: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onEnterProposal: () => void;
}

// Module-level scratch vectors to avoid GC churn inside render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 1.08, 0);

export function CoffeeCupIntroPortal({
  open,
  soundEnabled,
  onToggleSound,
  onEnterProposal,
}: CoffeeCupIntroPortalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const portalRootRef = useRef<HTMLDivElement | null>(null);
  const cremaVeilRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<CupIntroPhase>('idle');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Imperative animation refs so WebGL scene never re-mounts on React state updates
  const phaseRef = useRef<CupIntroPhase>('idle');
  const diveStartMsRef = useRef<number | null>(null);
  const pointerOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const onEnterProposalRef = useRef(onEnterProposal);
  onEnterProposalRef.current = onEnterProposal;

  const startDiveSequence = () => {
    if (phaseRef.current !== 'idle') return;
    if (soundEnabledRef.current) {
      unlockCafeAudio();
      playCupOpenAndDive(true);
    }
    diveStartMsRef.current = performance.now();
    phaseRef.current = 'opening';
    setPhase('opening');
  };

  const skipIntro = () => {
    phaseRef.current = 'complete';
    setPhase('complete');
    onEnterProposalRef.current();
  };

  // Keyboard shortcuts while portal is active (Enter/Space to open cup, Escape to skip)
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipIntro();
      } else if ((e.key === 'Enter' || e.key === ' ') && phaseRef.current === 'idle') {
        if (document.activeElement?.tagName !== 'BUTTON') {
          e.preventDefault();
          startDiveSequence();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Mount & drive the 3D Coffee Cup Opening + Dive WebGL experience
  useEffect(() => {
    if (!open) return;

    phaseRef.current = 'idle';
    diveStartMsRef.current = null;
    setPhase('idle');
    setWebglUnavailable(false);

    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth || window.innerWidth, 320);
    const height = Math.max(container.clientHeight || window.innerHeight, 320);

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block w-full h-full outline-none cursor-pointer';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07231d);
    scene.fog = new THREE.FogExp2(0x07231d, 0.072);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const getBaseFov = (w: number, h: number) => {
      const aspect = w / h;
      if (aspect < 0.7) return 58;
      if (aspect < 1) return 50;
      return 41;
    };
    let baseFov = getBaseFov(width, height);
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.08, 45);
    const initialPose = evaluateCupDivePose(0);
    camera.position.set(...initialPose.cameraPos);
    _currentLookAt.set(...initialPose.cameraTarget);
    camera.lookAt(_currentLookAt);

    // 3-Point Warm/Cool Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xbbe6d8, 0x1a120a, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.9);
    keyLight.position.set(4.2, 6.6, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 4.6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffca28, 1.2);
    rimLight.position.set(-4.0, 4.2, -4.4);
    scene.add(rimLight);

    const portalScene: CoffeeCupPortalHandles = buildCoffeeCupPortalScene(renderer, isSoftwareGl);
    scene.add(portalScene.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycaster to let the user click/tap directly on the 3D coffee cup to open it
    const raycaster = new THREE.Raycaster();
    const rayPointer = new THREE.Vector2();
    let downXY: { x: number; y: number } | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerOffsetRef.current.x = nx;
      pointerOffsetRef.current.y = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      downXY = { x: e.clientX, y: e.clientY };
      if (soundEnabledRef.current) unlockCafeAudio();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!downXY) return;
      const moved = Math.hypot(e.clientX - downXY.x, e.clientY - downXY.y);
      downXY = null;
      const slop = e.pointerType === 'touch' ? 16 : 8;
      if (moved > slop || phaseRef.current !== 'idle') return;

      const rect = renderer.domElement.getBoundingClientRect();
      rayPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      rayPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(rayPointer, camera);
      const hits = raycaster.intersectObjects(portalScene.hitTargets, false);
      if (hits.length > 0) {
        startDiveSequence();
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const handleResize = () => {
      const nextW = Math.max(container.clientWidth || window.innerWidth, 320);
      const nextH = Math.max(container.clientHeight || window.innerHeight, 320);
      baseFov = getBaseFov(nextW, nextH);
      camera.aspect = nextW / nextH;
      camera.fov = baseFov;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    let lastTimeMs = performance.now();
    let idleClock = 0;
    let completionDispatched = false;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTimeMs) / 1000, 0.09);
      lastTimeMs = now;
      idleClock += dt;

      let progress = 0;
      if (phaseRef.current === 'opening' || phaseRef.current === 'diving') {
        if (diveStartMsRef.current === null) {
          diveStartMsRef.current = now;
        }
        const wallElapsedSec = Math.max(0, (now - diveStartMsRef.current) / 1000);
        progress = Math.min(1, wallElapsedSec / CUP_DIVE_DURATION_SEC);
      } else if (phaseRef.current === 'complete') {
        progress = 1;
      }

      const pose = evaluateCupDivePose(progress);

      if (pose.phase !== phaseRef.current && phaseRef.current !== 'complete') {
        phaseRef.current = pose.phase;
        setPhase(pose.phase);
      }

      // 1. Apply subtle float/hover in idle, smoothly suppressed as dive commits
      const idleWeight = 1 - Math.min(1, progress * 3.5);
      const bobY = Math.sin(idleClock * 1.8) * 0.025 * idleWeight;
      const idleYaw = Math.sin(idleClock * 0.65) * 0.08 * idleWeight;
      portalScene.cupStageGroup.position.y = bobY;
      portalScene.cupStageGroup.rotation.y = idleYaw;

      // 2. Drive articulated lid unseal, rear hinge swing, and front brass latch pop
      portalScene.lidLiftGroup.position.y = 1.68 + pose.lidLift;
      portalScene.lidPivotGroup.rotation.x = pose.lidAngleRad;
      portalScene.latchPivotGroup.rotation.x = pose.latchAngleRad;

      // 3. Drive interior swirling rosetta vortex & tunnel depth rings
      portalScene.vortexDisc.rotation.z = -pose.vortexSpinRad;
      portalScene.portalLight.intensity = 0.25 + pose.aromaBloom * 4.4;
      portalScene.vortexRings.forEach((ring, idx) => {
        ring.rotation.z = pose.vortexSpinRad * (0.4 + idx * 0.18);
        const pulse = 1 + Math.sin(idleClock * 3 + idx) * 0.025 * pose.aromaBloom;
        ring.scale.set(pulse, pulse, 1);
      });

      // 4. Animate rising golden aroma steam wisps when lid unseals
      portalScene.steamParticles.forEach((p) => {
        const cycle = (idleClock * p.speed + p.phase) % 1;
        const lifeOpacity = Math.sin(cycle * Math.PI) * pose.aromaBloom * 0.58;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = lifeOpacity;
        const swirlA = p.baseAngle + cycle * 1.4;
        const radial = p.baseRadius * (1 + cycle * 0.65);
        p.mesh.position.set(
          Math.cos(swirlA) * radial,
          1.45 + cycle * 1.55,
          Math.sin(swirlA) * radial
        );
        const sc = 0.45 + cycle * p.maxScale;
        p.mesh.scale.set(sc, sc, 1);
        p.mesh.quaternion.copy(camera.quaternion);
      });

      // 5. Camera choreography + gentle pointer parallax during idle
      const parallaxX = pointerOffsetRef.current.x * 0.36 * idleWeight;
      const parallaxY = -pointerOffsetRef.current.y * 0.18 * idleWeight;

      _targetCamPos.set(
        pose.cameraPos[0] + parallaxX,
        pose.cameraPos[1] + parallaxY,
        pose.cameraPos[2]
      );
      _targetLookAt.set(...pose.cameraTarget);

      if (isSoftwareGl || progress > 0) {
        camera.position.copy(_targetCamPos);
        _currentLookAt.copy(_targetLookAt);
      } else {
        const damp = 1 - Math.exp(-6 * dt);
        camera.position.lerp(_targetCamPos, damp);
        _currentLookAt.lerp(_targetLookAt, damp);
      }
      camera.lookAt(_currentLookAt);

      const nextFov = baseFov + pose.cameraFovDelta;
      if (Math.abs(camera.fov - nextFov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }

      // 6. Drive golden crema transition veil & portal fade into live Chapter 01
      if (cremaVeilRef.current) {
        const veilOpacity =
          progress < 0.72 ? 0 : Math.min(0.88, ((progress - 0.72) / 0.22) * 0.88);
        cremaVeilRef.current.style.opacity = String(veilOpacity);
      }
      if (portalRootRef.current) {
        portalRootRef.current.style.opacity = String(1 - pose.portalFadeOut);
      }

      renderer.render(scene, camera);

      if (progress >= 1 && !completionDispatched) {
        completionDispatched = true;
        phaseRef.current = 'complete';
        setPhase('complete');
        onEnterProposalRef.current();
        return;
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      renderer.render(scene, camera);
      afterDraw(tick);
    } else {
      frameId = window.requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      portalScene.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [open]);

  if (!open) return null;

  const isTransitioning = phase === 'opening' || phase === 'diving';

  return (
    <div
      ref={portalRootRef}
      data-testid="cup-intro-portal"
      data-phase={phase}
      data-cursor-theme="dark"
      aria-label="Interactive 3D Coffee Cup Proposal Entrance"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#07231D] text-[#FAF8F4] overflow-hidden print:hidden"
    >
      {/* Isolated Full-Viewport WebGL Mount */}
      <div
        ref={mountRef}
        data-testid="cup-portal-canvas"
        className="absolute inset-0 w-full h-full"
      />

      {/* Warm Espresso Crema Dive Immersion Crossfade Veil */}
      <div
        ref={cremaVeilRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,202,40,0.45)_0%,rgba(9,59,50,0.92)_68%,rgba(7,35,29,1)_100%)]"
      />

      {/* Graceful Static Fallback if WebGL Context Fails */}
      {webglUnavailable && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#07231D] px-6 text-center">
          <Coffee className="w-12 h-12 text-[#FFCA28]" />
          <h2 className="mt-4 font-display text-3xl font-bold text-[#FAF8F4]">
            {CLIENT_PROFILE.brandName} · Commercial Growth Proposal
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#E5C6A0]">
            Prepared by Rex Media for Maskan and Gulistan e Jauhar.
          </p>
        </div>
      )}

      {/* Clean Top Utility Bar (Solid surface backing, zero backdrop-blur over WebGL) */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 sm:px-8 pt-4 sm:pt-6 pointer-events-none">
        <div className="flex items-center gap-3 rounded-xl bg-[#07231D]/92 border border-white/12 px-3.5 py-2 pointer-events-auto">
          <img
            src="./assets/brand/rex-media-logo-light.png"
            alt="Rex Media"
            className="h-6 sm:h-7 w-auto object-contain shrink-0"
          />
          <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/20" />
          <span className="hidden sm:inline text-xs font-semibold text-[#E5C6A0] whitespace-nowrap">
            {CLIENT_PROFILE.brandName} · Commercial Growth Proposal
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              unlockCafeAudio();
              onToggleSound();
            }}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute entrance audio' : 'Enable entrance audio'}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 min-h-[42px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              soundEnabled
                ? 'bg-[#FFCA28] border-[#FFCA28] text-[#121212] hover:bg-[#FFD54F]'
                : 'bg-[#07231D]/92 border-white/16 text-[#FAF8F4] hover:bg-[#0C372E]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#121212]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-[#E5C6A0]" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
          </button>

          <button
            type="button"
            onClick={skipIntro}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#07231D]/92 border border-white/16 px-3.5 py-2 min-h-[42px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0C372E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Skip Intro</span>
          </button>
        </div>
      </div>

      {/* Bottom Centered Entrance Dock (Compact height so Cup & Saucer remain completely unobstructed) */}
      <div className="relative z-20 flex flex-col items-center justify-end px-4 pb-4 sm:pb-6 text-center pointer-events-none">
        {!isTransitioning ? (
          <div className="pointer-events-auto max-w-md w-full sm:w-auto rounded-2xl bg-[#07231D]/94 border border-[#FFCA28]/28 px-4 py-3.5 sm:px-6 sm:py-4 shadow-2xl">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C6A0]">
              Prepared For {CLIENT_PROFILE.brandName}
            </p>
            <h2 className="mt-1 font-display text-lg sm:text-xl font-bold text-[#FAF8F4]">
              Unseal the Cup to Step Inside Your Growth Plan
            </h2>

            <div className="mt-3 flex items-center justify-center">
              <button
                type="button"
                onClick={startDiveSequence}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCA28] px-5 py-2.5 min-h-[44px] text-sm font-bold text-[#121212] hover:bg-[#FFD54F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Coffee className="w-4 h-4" />
                <span>Open Cup &amp; Enter Proposal</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <p className="mt-2 text-[11px] text-[#FAF8F4]/70">
              Click the 3D coffee cup or tap the button above
            </p>
          </div>
        ) : (
          <div className="rounded-xl bg-[#07231D]/90 border border-white/12 px-5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#FFCA28]">
            {phase === 'opening'
              ? 'Unsealing The Greenhouse Cup...'
              : 'Diving Into Your 8 Chapter Growth Plan...'}
          </div>
        )}
      </div>
    </div>
  );
}
