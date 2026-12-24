import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ArrowRight, Coffee, Volume2, VolumeX } from 'lucide-react';
import { CLIENT_PROFILE } from '../data/greenhouseData';
import { buildLatteArtScene, type LatteArtSceneHandles } from '../three/buildLatteArtScene';
import { playLattePourSound, playSoftClick, unlockCafeAudio } from '../utils/cafeAudio';
import {
  evaluateLatteArtPose,
  evaluateLatteExitPose,
  evaluateLatteReadyPose,
  LATTE_EXIT_DURATION_SEC,
  LATTE_POUR_DURATION_SEC,
  type LatteIntroPhase,
} from '../utils/latteArtTimeline';

const AUTO_ENTER_HOLD_MS = 1150;

interface LatteArtIntroPortalProps {
  open: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onEnterProposal: () => void;
}

// Module-level scratch vectors to avoid GC churn inside the render loop
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 0.58, 0.16);
const _spoutWorldPos = new THREE.Vector3();
const _camOffset = new THREE.Vector3();

export function LatteArtIntroPortal({
  open,
  soundEnabled,
  onToggleSound,
  onEnterProposal,
}: LatteArtIntroPortalProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const portalRootRef = useRef<HTMLDivElement | null>(null);
  const creamVeilRef = useRef<HTMLDivElement | null>(null);
  const statusPillRef = useRef<HTMLDivElement | null>(null);
  const pourDockRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<LatteIntroPhase>('ready');
  const [statusLabel, setStatusLabel] = useState('Tap cup or button to pour your latte art');
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  // Imperative refs keep the 60fps WebGL loop decoupled from React re-renders
  const phaseRef = useRef<LatteIntroPhase>('ready');
  const pourInitiatedRef = useRef<boolean>(false);
  const pourStartMsRef = useRef<number>(0);
  const revealReachedMsRef = useRef<number | null>(null);
  const exitStartMsRef = useRef<number | null>(null);
  const pointerOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const onEnterProposalRef = useRef(onEnterProposal);
  onEnterProposalRef.current = onEnterProposal;

  const startPour = () => {
    if (phaseRef.current !== 'ready') return;
    if (soundEnabledRef.current) {
      unlockCafeAudio();
      playLattePourSound(true);
    }
    pourInitiatedRef.current = true;
    pourStartMsRef.current = performance.now();
    revealReachedMsRef.current = null;
    phaseRef.current = 'settling';
    setPhase('settling');
    setStatusLabel('Swirling freshly pulled espresso crema');
  };

  const beginExitTransition = () => {
    if (phaseRef.current === 'entering' || phaseRef.current === 'complete') return;
    if (soundEnabledRef.current) {
      unlockCafeAudio();
      playSoftClick(true);
    }
    exitStartMsRef.current = performance.now();
    phaseRef.current = 'entering';
    setPhase('entering');
  };

  const skipIntro = () => {
    phaseRef.current = 'complete';
    setPhase('complete');
    onEnterProposalRef.current();
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipIntro();
      } else if (
        (e.key === 'Enter' || e.key === ' ') &&
        document.activeElement?.tagName !== 'BUTTON'
      ) {
        if (phaseRef.current === 'ready') {
          e.preventDefault();
          startPour();
        } else if (phaseRef.current === 'reveal') {
          e.preventDefault();
          beginExitTransition();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    phaseRef.current = 'ready';
    pourInitiatedRef.current = false;
    revealReachedMsRef.current = null;
    exitStartMsRef.current = null;
    pourStartMsRef.current = 0;
    setPhase('ready');
    setStatusLabel('Tap cup or button to pour your latte art');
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
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block w-full h-full outline-none cursor-pointer';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04130f);
    scene.fog = new THREE.FogExp2(0x04130f, 0.072);

    // Zero-dependency studio reflections so brushed steel pitcher & porcelain glaze shine naturally
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const getBaseFov = (w: number, h: number) => {
      const aspect = w / h;
      if (aspect < 0.65) return 48;
      if (aspect < 0.95) return 44;
      return 42;
    };
    const getFramedCameraPos = (
      posePos: readonly [number, number, number],
      lookTarget: readonly [number, number, number],
      fovDeg: number,
      aspect: number,
      out: THREE.Vector3
    ) => {
      out.set(posePos[0], posePos[1], posePos[2]);
      _camOffset.set(
        posePos[0] - lookTarget[0],
        posePos[1] - lookTarget[1],
        posePos[2] - lookTarget[2]
      );
      const baseDist = _camOffset.length();
      const tanHalfV = Math.tan(THREE.MathUtils.degToRad(fovDeg * 0.5));
      const tanHalfH = tanHalfV * Math.max(aspect, 0.35);
      // Ensure full saucer + handle + nearby coffee beans fit cleanly horizontally on mobile portrait
      const minDistForWidth = 2.32 / tanHalfH;
      if (minDistForWidth > baseDist && baseDist > 0.01) {
        const scale = Math.min(2.1, minDistForWidth / baseDist);
        out.set(
          lookTarget[0] + _camOffset.x * scale,
          lookTarget[1] + _camOffset.y * scale,
          lookTarget[2] + _camOffset.z * scale
        );
      }
      return out;
    };

    let baseFov = getBaseFov(width, height);
    const camera = new THREE.PerspectiveCamera(baseFov, width / height, 0.1, 60);

    const initialPose = evaluateLatteReadyPose();
    getFramedCameraPos(
      initialPose.cameraPos,
      initialPose.cameraTarget,
      baseFov + initialPose.cameraFovDelta,
      width / height,
      camera.position
    );
    _currentLookAt.set(...initialPose.cameraTarget);
    camera.lookAt(_currentLookAt);

    // Balanced warm/cool café morning studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xd9efe6, 0x160f09, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff0d2, 2.2);
    keyLight.position.set(3.8, 6.8, 3.6);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      const d = 4.8;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffca28, 1.25);
    rimLight.position.set(-4.2, 4.0, -3.8);
    scene.add(rimLight);

    const latteScene: LatteArtSceneHandles = buildLatteArtScene(renderer, isSoftwareGl);
    scene.add(latteScene.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Subtle pointer parallax once settled in reveal + direct click-on-cup enters proposal
    const raycaster = new THREE.Raycaster();
    const rayPointer = new THREE.Vector2();
    let downXY: { x: number; y: number } | null = null;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerOffsetRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerOffsetRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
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
      if (moved > slop) return;
      if (phaseRef.current !== 'ready' && phaseRef.current !== 'reveal') return;

      const rect = renderer.domElement.getBoundingClientRect();
      rayPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      rayPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(rayPointer, camera);
      const hits = raycaster.intersectObjects(latteScene.hitTargets, false);
      if (hits.length > 0) {
        if (phaseRef.current === 'ready') {
          startPour();
        } else {
          beginExitTransition();
        }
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
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let disposed = false;
    let lastMs = performance.now();
    let ambientTime = 0;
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
      const dt = Math.min((now - lastMs) / 1000, 0.08);
      lastMs = now;
      ambientTime += dt;

      const progress = pourInitiatedRef.current
        ? Math.min(1, Math.max(0, (now - pourStartMsRef.current) / 1000) / LATTE_POUR_DURATION_SEC)
        : 0;
      const pose = pourInitiatedRef.current
        ? evaluateLatteArtPose(progress)
        : evaluateLatteReadyPose();

      if (phaseRef.current !== 'entering' && phaseRef.current !== 'complete') {
        if (pose.phase !== phaseRef.current) {
          phaseRef.current = pose.phase;
          setPhase(pose.phase);
          setStatusLabel(pose.statusLabel);
        }
        // Automatically jump into the proposal & content calendar after the finished logo holds briefly
        if (progress >= 1) {
          if (revealReachedMsRef.current === null) {
            revealReachedMsRef.current = now;
          } else if (now - revealReachedMsRef.current >= AUTO_ENTER_HOLD_MS) {
            exitStartMsRef.current = now;
            phaseRef.current = 'entering';
            setPhase('entering');
          }
        }
      }

      if (portalRootRef.current) {
        portalRootRef.current.dataset.progress = progress.toFixed(3);
      }

      // 1. Update GLSL latte art fluid surface shader uniforms
      const uniforms = latteScene.latteMaterial.uniforms;
      uniforms.uTime.value = ambientTime;
      uniforms.uMilkPool.value = pose.milkPoolRadius;
      uniforms.uRippleEnergy.value = pose.rippleEnergy;
      uniforms.uLogoReveal.value = pose.logoReveal;
      uniforms.uHeartReveal.value = pose.heartReveal;
      uniforms.uDrawThrough.value = pose.drawThrough;
      uniforms.uLogoSwirl.value = pose.logoSwirl;
      uniforms.uSheenSweep.value = pose.sheenSweep;
      uniforms.uImpactUv.value.set(pose.impactPos[0] / 1.196, -pose.impactPos[2] / 1.196);

      // 2. Drive articulated brushed steel milk frothing pitcher
      const pitcherVisible = pose.pitcherPresence > 0.01;
      latteScene.pitcherPivot.visible = pitcherVisible;
      if (pitcherVisible) {
        latteScene.pitcherPivot.position.set(
          pose.pitcherPos[0],
          pose.pitcherPos[1],
          pose.pitcherPos[2]
        );
        latteScene.pitcherPivot.rotation.set(0.08, -0.18, pose.pitcherTiltZ);
        // Keep steamed milk inside pitcher visually level with horizon as carafe tilts
        latteScene.pitcherMilkSurface.rotation.z = -pose.pitcherTiltZ * 0.72;
        const dropOffset = Math.max(0, pose.milkPoolRadius * 0.14);
        latteScene.pitcherMilkSurface.position.y = -0.22 - dropOffset;
        latteScene.pitcherPivot.updateMatrixWorld(true);
      }

      // 3. Drive silky arched milk stream locked to live pitcher spout tip + moving impact point
      const streamActive = pose.streamFlow > 0.01;
      latteScene.streamGroup.visible = streamActive;
      if (streamActive) {
        latteScene.spoutTipAnchor.getWorldPosition(_spoutWorldPos);
        latteScene.streamMaterial.uniforms.uTime.value = ambientTime;
        latteScene.streamMaterial.uniforms.uFlow.value = pose.streamFlow;
        latteScene.streamMaterial.uniforms.uSpoutPos.value.copy(_spoutWorldPos);
        latteScene.streamMaterial.uniforms.uImpactPos.value.set(
          pose.impactPos[0],
          pose.impactPos[1],
          pose.impactPos[2]
        );
        latteScene.streamSplashMesh.position.set(
          pose.impactPos[0],
          pose.impactPos[1] + 0.014,
          pose.impactPos[2]
        );
        const splashMat = latteScene.streamSplashMesh.material as THREE.MeshBasicMaterial;
        splashMat.opacity = pose.streamFlow * 0.42;
        const pulse = 1 + Math.sin(ambientTime * 18) * 0.14;
        latteScene.streamSplashMesh.scale.set(1.05 * pulse, 0.36, 1.05 * pulse);
      }

      // 4. Gently animate tall rising warm cafe steam wisps (richer against dark low-angle backdrop)
      latteScene.steamWisps.forEach((w) => {
        const cycle = (ambientTime * w.speed + w.phase) % 1;
        const lifeOpacity = Math.sin(cycle * Math.PI) * pose.steamIntensity * 0.27;
        (w.mesh.material as THREE.MeshBasicMaterial).opacity = lifeOpacity;
        const swirlA = w.baseAngle + cycle * 1.35;
        const radial = w.baseRadius * (1 + cycle * 0.65);
        w.mesh.position.set(
          Math.cos(swirlA) * radial,
          0.96 + cycle * 1.95,
          Math.sin(swirlA) * radial
        );
        const sc = 0.58 + cycle * w.maxScale;
        w.mesh.scale.set(sc, sc, 1);
        w.mesh.quaternion.copy(camera.quaternion);
      });

      // 5. Camera choreography (pour glide + gentle breathing drift + exit dive)
      let exitPortalFade = 0;
      let exitVeilOpacity = 0;

      if (phaseRef.current === 'entering' && exitStartMsRef.current !== null) {
        const exitSec = Math.max(0, (now - exitStartMsRef.current) / 1000);
        const exitP = Math.min(1, exitSec / LATTE_EXIT_DURATION_SEC);
        const exitPose = evaluateLatteExitPose(exitP);
        _targetCamPos.set(...exitPose.cameraPos);
        _targetLookAt.set(...exitPose.cameraTarget);
        const nextFov = baseFov + exitPose.cameraFovDelta;
        camera.position.copy(_targetCamPos);
        _currentLookAt.copy(_targetLookAt);
        if (Math.abs(camera.fov - nextFov) > 0.05) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
        exitPortalFade = exitPose.portalFadeOut;
        exitVeilOpacity = exitPose.creamVeilOpacity;

        if (exitP >= 1 && !completionDispatched) {
          completionDispatched = true;
          phaseRef.current = 'complete';
          setPhase('complete');
          onEnterProposalRef.current();
          return;
        }
      } else {
        const breatheWeight = pose.phase === 'reveal' || pose.phase === 'ready' ? 1 : 0;
        const driftX = Math.sin(ambientTime * 0.55) * 0.09 * breatheWeight;
        const driftZ = Math.cos(ambientTime * 0.42) * 0.06 * breatheWeight;
        const parallaxX = pointerOffsetRef.current.x * 0.28 * breatheWeight;
        const parallaxZ = pointerOffsetRef.current.y * 0.22 * breatheWeight;

        const nextFov = baseFov + pose.cameraFovDelta;
        getFramedCameraPos(
          [
            pose.cameraPos[0] + driftX + parallaxX,
            pose.cameraPos[1],
            pose.cameraPos[2] + driftZ + parallaxZ,
          ],
          pose.cameraTarget,
          nextFov,
          camera.aspect,
          _targetCamPos
        );
        _targetLookAt.set(...pose.cameraTarget);

        if (isSoftwareGl) {
          camera.position.copy(_targetCamPos);
          _currentLookAt.copy(_targetLookAt);
        } else {
          const damp = 1 - Math.exp(-7 * dt);
          camera.position.lerp(_targetCamPos, damp);
          _currentLookAt.lerp(_targetLookAt, damp);
        }

        if (Math.abs(camera.fov - nextFov) > 0.04) {
          camera.fov = nextFov;
          camera.updateProjectionMatrix();
        }
      }

      camera.lookAt(_currentLookAt);

      // 6. Imperative UI fade choreography (zero React state churn during 60fps frames)
      const isReady = phaseRef.current === 'ready';
      const isEntering = phaseRef.current === 'entering';
      if (pourDockRef.current) {
        const showPour = isReady ? 1 : 0;
        pourDockRef.current.style.opacity = String(showPour);
        pourDockRef.current.style.transform = `translateY(${(1 - showPour) * 12}px)`;
        pourDockRef.current.style.pointerEvents = isReady ? 'auto' : 'none';
      }
      if (statusPillRef.current) {
        const showStatus = !isReady && !isEntering ? 1 : 0;
        statusPillRef.current.style.opacity = String(showStatus);
        statusPillRef.current.style.transform = `translateY(${(1 - showStatus) * 10}px)`;
      }
      if (creamVeilRef.current) {
        creamVeilRef.current.style.opacity = String(exitVeilOpacity);
      }
      if (portalRootRef.current) {
        portalRootRef.current.style.opacity = String(1 - exitPortalFade);
      }

      renderer.render(scene, camera);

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
      latteScene.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={portalRootRef}
      data-testid="latte-art-intro-portal"
      data-phase={phase}
      data-cursor-theme="dark"
      aria-label="Interactive Greenhouse Coffee Latte Art Proposal Entrance"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#061B15] text-[#FAF8F4] overflow-hidden print:hidden"
    >
      {/* Full-Viewport Isolated WebGL Mount */}
      <div
        ref={mountRef}
        data-testid="latte-art-canvas"
        className="absolute inset-0 w-full h-full"
      />

      {/* Warm Ivory Crema Exit Veil Into Proposal */}
      <div
        ref={creamVeilRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(242,239,233,0.92)_0%,rgba(229,198,160,0.92)_48%,rgba(9,59,50,0.98)_100%)]"
      />

      {/* Graceful Static Fallback if WebGL Is Unavailable */}
      {webglUnavailable && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#061B15] px-6 text-center">
          <div className="rounded-full bg-[#F4EEE2] p-8 shadow-2xl">
            <Coffee className="h-16 w-16 text-[#093B32]" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-bold text-[#FAF8F4]">
            {CLIENT_PROFILE.brandName}
          </h2>
          <p className="mt-1.5 text-sm text-[#E5C6A0]">Commercial Growth Proposal by Rex Media</p>
        </div>
      )}

      {/* Minimal Top Utility Bar (Zero backdrop-blur over WebGL) */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-4 sm:px-8 pt-4 sm:pt-6 pointer-events-none">
        <div className="flex items-center gap-3 rounded-xl bg-[#061B15]/92 border border-white/12 px-3.5 py-2 pointer-events-auto">
          <img
            src="./assets/brand/rex-media-logo-light.png"
            alt="Rex Media"
            className="h-6 sm:h-7 w-auto object-contain shrink-0"
          />
          <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/20" />
          <span className="hidden sm:inline text-xs font-semibold text-[#E5C6A0] whitespace-nowrap">
            {CLIENT_PROFILE.brandName} · Growth Proposal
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
                : 'bg-[#061B15]/92 border-white/16 text-[#FAF8F4] hover:bg-[#0D3329]'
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
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#061B15]/92 border border-white/16 px-3.5 py-2 min-h-[42px] text-xs font-semibold text-[#FAF8F4] hover:bg-[#0D3329] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Skip Intro</span>
          </button>
        </div>
      </div>

      {/* Bottom Area: Pour initiation CTA on load, live caption while pouring into automatic entry */}
      <div className="relative z-20 flex flex-col items-center justify-end px-4 pb-5 sm:pb-7 min-h-[126px] pointer-events-none">
        <div
          ref={pourDockRef}
          style={{ opacity: 1, pointerEvents: 'auto' }}
          className="absolute bottom-5 sm:bottom-7 flex flex-col items-center gap-2 transition-all duration-300"
        >
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C6A0]">
            Tap the espresso cup or press pour
          </span>
          <button
            type="button"
            onClick={startPour}
            data-testid="pour-latte-btn"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#FFCA28] px-6 py-3 min-h-[46px] text-sm font-bold text-[#121212] hover:bg-[#FFD54F] shadow-2xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Coffee className="w-4 h-4" />
            <span>Pour Latte Art</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div
          ref={statusPillRef}
          style={{ opacity: 0 }}
          className="absolute bottom-6 sm:bottom-8 rounded-full bg-[#061B15]/88 border border-[#E5C6A0]/25 px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#E5C6A0] transition-opacity duration-200 whitespace-nowrap"
        >
          {statusLabel}
        </div>
      </div>
    </div>
  );
}
