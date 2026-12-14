import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, Link2, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import type { CoreServiceItem, ServiceId } from '../types/proposal';
import { buildCoffeeMugScene, type CoffeeMugSceneHandles } from '../three/buildCoffeeMugScene';
import {
  getCafeAudioState,
  installGestureAudioUnlocker,
  playCeramicChime,
  playLayerSweep,
  playPresetTransition,
  playSoftClick,
  setCafeAmbienceActive,
  unlockCafeAudio,
  type CafeAudioState,
} from '../utils/cafeAudio';
import {
  computePresetDefaultService,
  isServiceInPreset,
  type ArchitectureViewPreset,
} from '../utils/growthArchitecture';

interface ThreeBrewStageProps {
  services: CoreServiceItem[];
  selectedServiceId: ServiceId;
  onSelectService: (id: ServiceId) => void;
  soundEnabled?: boolean;
  onSoundEnabledChange?: (enabled: boolean) => void;
}

// Pre-allocated scratch vectors (zero GC allocations during render loop)
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();
const _activeEmissive = new THREE.Color(0xffca28);
const _connectedEmissive = new THREE.Color(0xc58d52);
const _offEmissive = new THREE.Color(0x000000);
const _goldHex = new THREE.Color(0xffca28);
const _warmIvoryHex = new THREE.Color(0xe5c6a0);
const _mutedBronzeHex = new THREE.Color(0x5a6e66);
const _conduitActiveHex = new THREE.Color(0xffca28);
const _conduitConnHex = new THREE.Color(0xcfa368);
const _conduitIdleHex = new THREE.Color(0x3a5c53);

const CAMERA_PRESETS: Record<
  ArchitectureViewPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    pos: [0.0, 4.55, 7.65],
    target: [0.0, 0.85, 0.25],
  },
  creative: {
    pos: [-4.05, 4.05, 6.25],
    target: [-0.65, 0.85, 0.5],
  },
  search: {
    pos: [4.05, 4.05, 6.25],
    target: [0.65, 0.85, 0.5],
  },
};

export function ThreeBrewStage({
  services,
  selectedServiceId,
  onSelectService,
  soundEnabled: controlledSoundEnabled,
  onSoundEnabledChange,
}: ThreeBrewStageProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  const [expandRatio, setExpandRatio] = useState(0);
  const [activePreset, setActivePreset] = useState<ArchitectureViewPreset>('overview');
  const [dockExpanded, setDockExpanded] = useState(true);
  const [localSoundEnabled, setLocalSoundEnabled] = useState(false);
  const soundEnabled = controlledSoundEnabled ?? localSoundEnabled;
  const setSoundEnabled = (val: boolean) => {
    setLocalSoundEnabled(val);
    onSoundEnabledChange?.(val);
  };
  const [audioState, setAudioState] = useState<CafeAudioState>(() => getCafeAudioState());
  const [webglFailed, setWebglFailed] = useState(false);

  // Sync React state safely into imperative Three.js callbacks/loop via refs
  const servicesRef = useRef(services);
  servicesRef.current = services;

  const selectedIdRef = useRef<ServiceId>(selectedServiceId);
  selectedIdRef.current = selectedServiceId;

  const expandTargetRef = useRef(0);
  expandTargetRef.current = expandRatio / 100;

  const presetRef = useRef<ArchitectureViewPreset>(activePreset);
  presetRef.current = activePreset;

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const onSelectServiceRef = useRef(onSelectService);
  onSelectServiceRef.current = onSelectService;

  const triggerRenderRef = useRef<((flyToCamera?: { pos: [number, number, number]; target: [number, number, number] }) => void) | null>(null);

  const activeService = useMemo(
    () => services.find((s) => s.id === selectedServiceId) ?? services[0],
    [services, selectedServiceId]
  );

  // Pre-warm audio on first mobile/tablet tap and silence background groove on hide/unmount
  useEffect(() => {
    const syncState = () => setAudioState(getCafeAudioState());
    const removeUnlocker = installGestureAudioUnlocker(syncState);
    const onVisibility = () => {
      if (document.hidden) {
        setCafeAmbienceActive(false);
      } else if (soundEnabledRef.current) {
        setCafeAmbienceActive(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      removeUnlocker();
      document.removeEventListener('visibilitychange', onVisibility);
      setCafeAmbienceActive(false);
    };
  }, []);

  // Mount WebGLRenderer + Coffee Mug 3D Scene once
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const width = Math.max(container.clientWidth || 800, 320);
    const height = Math.max(container.clientHeight || 460, 320);

    // Detect software WebGL via renderer string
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
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = 'block w-full h-full outline-none touch-pan-y cursor-grab active:cursor-grabbing';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x07231d);
    scene.fog = new THREE.FogExp2(0x07231d, 0.068);

    // Studio Environment Reflection (mandatory on all devices for realistic ceramic & brass)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Camera & OrbitControls (adaptive FOV prevents mobile edge clipping)
    const initialAspect = width / height;
    const initialFov = initialAspect < 1 ? 52 : 40;
    const camera = new THREE.PerspectiveCamera(initialFov, initialAspect, 0.1, 50);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.6;
    controls.maxDistance = 12.0;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.enablePan = false;
    controls.update();

    // Warm/Cool 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xbbe6d8, 0x1a130c, 0.68);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(4.5, 6.8, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 18;
      const d = 5.2;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffca28, 1.05);
    rimLight.position.set(-4.2, 4.0, -4.6);
    scene.add(rimLight);

    const mugScene: CoffeeMugSceneHandles = buildCoffeeMugScene(
      servicesRef.current,
      renderer,
      isSoftwareGl
    );
    scene.add(mugScene.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Damped interactive animation targets
    let currentExplode = expandTargetRef.current;
    let cameraFlying = false;
    _camGoalPos.copy(camera.position);
    _camGoalTarget.copy(controls.target);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTickMs = performance.now();

    function applyVisualSelectionState() {
      const currentServices = servicesRef.current;
      const activeSvc =
        currentServices.find((s) => s.id === selectedIdRef.current) ?? currentServices[0];
      const activePresetNow = presetRef.current;

      mugScene.stationNodes.forEach((node, svcId) => {
        const isSelected = svcId === activeSvc.id;
        const isConnected = activeSvc.connectedServices.includes(svcId);
        const inPreset = isServiceInPreset(activePresetNow, svcId);
        const dimmed = activePresetNow !== 'overview' && !inPreset && !isSelected && !isConnected;

        if (isSelected) {
          node.haloMat.color.copy(_goldHex);
          node.haloMat.emissive.copy(_activeEmissive);
          node.haloMat.emissiveIntensity = 0.85;
          node.conduitMat.color.copy(_conduitActiveHex);
          node.conduitMat.emissive.copy(_activeEmissive);
          node.conduitMat.emissiveIntensity = 0.72;
          node.capMat.color.setHex(0xffffff);
        } else if (isConnected) {
          node.haloMat.color.copy(_warmIvoryHex);
          node.haloMat.emissive.copy(_connectedEmissive);
          node.haloMat.emissiveIntensity = 0.42;
          node.conduitMat.color.copy(_conduitConnHex);
          node.conduitMat.emissive.copy(_connectedEmissive);
          node.conduitMat.emissiveIntensity = 0.35;
          node.capMat.color.setHex(0xffffff);
        } else if (dimmed) {
          node.haloMat.color.copy(_mutedBronzeHex);
          node.haloMat.emissive.copy(_offEmissive);
          node.haloMat.emissiveIntensity = 0;
          node.conduitMat.color.copy(_conduitIdleHex);
          node.conduitMat.emissive.copy(_offEmissive);
          node.conduitMat.emissiveIntensity = 0;
          node.capMat.color.setHex(0x88a097);
        } else {
          node.haloMat.color.copy(_warmIvoryHex);
          node.haloMat.emissive.copy(_offEmissive);
          node.haloMat.emissiveIntensity = 0;
          node.conduitMat.color.copy(_conduitIdleHex);
          node.conduitMat.emissive.copy(_offEmissive);
          node.conduitMat.emissiveIntensity = 0;
          node.capMat.color.setHex(0xebefe9);
        }
      });
    }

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

    function advanceKinematics(dt: number): boolean {
      let stillMoving = false;

      // Damped exploded strata separation on Coffee Mug layers
      const explodeGoal = expandTargetRef.current;
      if (Math.abs(currentExplode - explodeGoal) > 0.002) {
        currentExplode = THREE.MathUtils.damp(currentExplode, explodeGoal, 8.5, dt);
        stillMoving = true;
      } else {
        currentExplode = explodeGoal;
      }

      mugScene.saucerLayer.position.y = 0.02 + currentExplode * 0.08;
      mugScene.vesselLayer.position.y = 0.095 + currentExplode * 0.56;
      mugScene.cremaLayer.position.y = 1.24 + currentExplode * 1.12;
      mugScene.auraLayer.position.y = 1.56 + currentExplode * 1.62;
      mugScene.auraLayer.rotation.y = currentExplode * Math.PI * 0.55;

      // Coaster elevation for active/connected/exploded state
      const currentServices = servicesRef.current;
      const activeSvc =
        currentServices.find((s) => s.id === selectedIdRef.current) ?? currentServices[0];

      mugScene.stationNodes.forEach((node, svcId) => {
        const isSelected = svcId === activeSvc.id;
        const isConnected = activeSvc.connectedServices.includes(svcId);
        const lift =
          (isSelected ? 0.14 : isConnected ? 0.06 : 0.0) + currentExplode * (isSelected ? 0.18 : 0.08);
        const targetY = node.baseY + lift;
        if (Math.abs(node.group.position.y - targetY) > 0.002) {
          node.group.position.y = THREE.MathUtils.damp(node.group.position.y, targetY, 9.0, dt);
          stillMoving = true;
        } else {
          node.group.position.y = targetY;
        }
      });

      // Scripted camera preset glide (cancelled immediately if user grabs OrbitControls)
      if (cameraFlying) {
        if (isSoftwareGl) {
          camera.position.copy(_camGoalPos);
          controls.target.copy(_camGoalTarget);
          cameraFlying = false;
        } else {
          const factor = 1 - Math.exp(-7.5 * dt);
          camera.position.lerp(_camGoalPos, factor);
          controls.target.lerp(_camGoalTarget, factor);
          if (
            camera.position.distanceTo(_camGoalPos) < 0.015 &&
            controls.target.distanceTo(_camGoalTarget) < 0.015
          ) {
            camera.position.copy(_camGoalPos);
            controls.target.copy(_camGoalTarget);
            cameraFlying = false;
          } else {
            stillMoving = true;
          }
        }
      }

      return stillMoving;
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTickMs) / 1000, 0.08);
        lastTickMs = now;

        applyVisualSelectionState();
        const needsAnotherFrame = advanceKinematics(dt);
        const dampingActive = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || needsAnotherFrame || (!isSoftwareGl && dampingActive))) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    triggerRenderRef.current = (flyTarget) => {
      if (flyTarget) {
        _camGoalPos.set(...flyTarget.pos);
        _camGoalTarget.set(...flyTarget.target);
        cameraFlying = true;
      }
      requestRender();
    };

    // Cancel camera preset animation on user interaction so controls never fight the user
    const onControlStart = () => {
      cameraFlying = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Pointer raycasting against orbital service coaster hit meshes
    const raycaster = new THREE.Raycaster();
    let pointerDownXY: { x: number; y: number } | null = null;

    const onPointerDown = (e: PointerEvent) => {
      pointerDownXY = { x: e.clientX, y: e.clientY };
      if (soundEnabledRef.current) {
        unlockCafeAudio();
        setAudioState(getCafeAudioState());
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownXY) return;
      const dist = Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y);
      pointerDownXY = null;
      const tapSlop = e.pointerType === 'touch' ? 14 : 6;
      if (dist > tapSlop) return;

      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(mugScene.hitMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.serviceId as ServiceId | undefined;
        if (hitId) {
          const idx = servicesRef.current.findIndex((s) => s.id === hitId);
          if (idx >= 0) {
            playCeramicChime(soundEnabledRef.current, idx);
            setAudioState(getCafeAudioState());
            onSelectServiceRef.current(hitId);
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isSoftwareGl) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_rayMouse, camera);
      const hits = raycaster.intersectObjects(mugScene.hitMeshes, false);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const handleResize = () => {
      const nextW = Math.max(container.clientWidth || 800, 320);
      const nextH = Math.max(container.clientHeight || 460, 320);
      const nextAspect = nextW / nextH;
      camera.fov = nextAspect < 1 ? 52 : 40;
      camera.aspect = nextAspect;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', handleResize);

    // Initial render
    applyVisualSelectionState();
    requestRender();

    return () => {
      disposed = true;
      triggerRenderRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      mugScene.dispose();
      envRenderTarget.dispose();
      renderer.dispose();
    };
  }, []);

  // Re-render Three.js scene smoothly when React UI state changes
  useEffect(() => {
    triggerRenderRef.current?.();
  }, [selectedServiceId, expandRatio, activePreset]);

  const handleSelectModule = (svc: CoreServiceItem, idx: number) => {
    if (soundEnabled) {
      unlockCafeAudio();
      setAudioState(getCafeAudioState());
    }
    playCeramicChime(soundEnabled, idx);
    onSelectService(svc.id);
  };

  const handlePresetClick = (preset: ArchitectureViewPreset) => {
    if (soundEnabled) {
      unlockCafeAudio();
      setAudioState(getCafeAudioState());
    }
    playPresetTransition(soundEnabled, preset);
    setActivePreset(preset);
    const nextService = computePresetDefaultService(preset, selectedServiceId);
    if (nextService !== selectedServiceId) {
      onSelectService(nextService);
    }
    triggerRenderRef.current?.(CAMERA_PRESETS[preset]);
  };

  const handleResetStage = () => {
    if (soundEnabled) {
      unlockCafeAudio();
      setAudioState(getCafeAudioState());
    }
    playSoftClick(soundEnabled);
    setExpandRatio(0);
    setActivePreset('overview');
    triggerRenderRef.current?.(CAMERA_PRESETS.overview);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    if (next) {
      const ctx = unlockCafeAudio();
      setSoundEnabled(true);
      setAudioState(ctx?.state === 'running' ? 'running' : getCafeAudioState());
      const activeIdx = Math.max(
        0,
        services.findIndex((s) => s.id === selectedServiceId)
      );
      playCeramicChime(true, activeIdx);
      setCafeAmbienceActive(true);
      window.setTimeout(() => setAudioState(getCafeAudioState()), 60);
    } else {
      setSoundEnabled(false);
      setCafeAmbienceActive(false);
    }
  };

  const connectedServiceItems = activeService.connectedServices
    .map((id) => services.find((s) => s.id === id))
    .filter((item): item is CoreServiceItem => Boolean(item));

  return (
    <div
      data-cursor-theme="dark"
      className="w-full rounded-2xl overflow-hidden border border-[#093B32]/25 bg-[#07231D]"
      data-testid="three-brew-stage"
      data-active-station={selectedServiceId}
      data-sound-enabled={soundEnabled ? 'true' : 'false'}
      data-audio-state={audioState}
    >
      {/* Top 3D Viewport Bar + Isolated Interactive Coffee Mug WebGL Canvas */}
      <div className="relative w-full bg-[#07231D] overflow-hidden">
        {/* Top Utility Overlay (Solid dark surface, zero backdrop-blur over WebGL) */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 pt-4 pb-3 border-b border-white/10 bg-[#07231D]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#FAF8F4]">
            <span className="font-mono font-bold text-[#FFCA28] tabular-nums">
              {activeService.indexNumber}
            </span>
            <span className="font-semibold text-[#FAF8F4]">{activeService.name}</span>
            <span aria-hidden="true" className="text-white/35">
              ·
            </span>
            <span className="hidden sm:inline text-[#E5C6A0]">
              Interactive 3D Coffee Architecture
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleResetStage}
              aria-label="Reset 3D coffee mug view and layers"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A2E26] border border-white/15 px-3 py-2 min-h-[40px] text-xs font-medium text-[#FAF8F4] hover:bg-[#0F4035] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FFCA28]" />
              <span className="hidden sm:inline">Reset View</span>
            </button>

            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute cafe soundscape and chimes' : 'Enable cafe soundscape and chimes'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 min-h-[40px] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                soundEnabled
                  ? 'bg-[#FFCA28] border-[#FFCA28] text-[#121212] hover:bg-[#FFD54F]'
                  : 'bg-[#0A2E26] border-white/15 text-[#FAF8F4] hover:bg-[#0F4035]'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-[#121212]" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#FAF8F4]/70" />
              )}
              <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          </div>
        </div>

        {/* Dedicated WebGL Mount Container */}
        <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] bg-[#07231D]">
          <div
            ref={canvasMountRef}
            data-testid="coffee-mug-canvas"
            className="w-full h-full"
          />

          {webglFailed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#07231D] text-[#FAF8F4]">
              <p className="font-display text-xl font-bold text-[#FFCA28]">
                3D Coffee Architecture Preview
              </p>
              <p className="mt-2 max-w-md text-xs text-[#FAF8F4]/80 leading-relaxed">
                Select any of the 8 connected service stations below to inspect how content, paid
                media, local search, and website conversion link into branch footfall.
              </p>
            </div>
          )}

          {/* Subtle Bottom Corner Orbit Instructions (No backdrop-blur over WebGL) */}
          <div className="pointer-events-none absolute bottom-3 right-3 sm:right-5 rounded-lg bg-[#07231D]/92 border border-white/12 px-3 py-1.5 text-[11px] text-[#E5C6A0]">
            Drag to orbit · Scroll to zoom · Click any station coaster
          </div>
        </div>
      </div>

      {/* Active Service Architecture Readout & Controls Below Canvas */}
      <div className="border-t border-white/12 p-4 sm:p-6 text-[#FAF8F4]">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 pb-5 border-b border-white/10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#E5C6A0] tabular-nums">
              <span className="font-mono font-bold text-[#FFCA28]">
                Service {activeService.indexNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activeService.classification}</span>
            </div>

            <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold text-[#FAF8F4]">
              {activeService.name}
            </h3>
            <p className="mt-1 text-xs sm:text-sm font-medium text-[#E5C6A0]">
              {activeService.deliverableSummary}
            </p>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs leading-relaxed">
              <div className="rounded-lg bg-white/6 border border-white/10 p-3">
                <p className="font-semibold uppercase tracking-[0.12em] text-[#FFCA28] text-[10px]">
                  Leak Plugged
                </p>
                <p className="mt-1 text-[#FAF8F4]/88">{activeService.problemSolved}</p>
              </div>
              <div className="rounded-lg bg-white/6 border border-white/10 p-3">
                <p className="font-semibold uppercase tracking-[0.12em] text-[#E5C6A0] text-[10px]">
                  Rex Media Execution
                </p>
                <p className="mt-1 text-[#FAF8F4]/88">{activeService.rexMediaExecution}</p>
              </div>
              <div className="rounded-lg bg-white/6 border border-white/10 p-3">
                <p className="font-semibold uppercase tracking-[0.12em] text-[#A8DEC7] text-[10px]">
                  Commercial Outcome
                </p>
                <p className="mt-1 text-[#FAF8F4]/88">{activeService.commercialOutcome}</p>
              </div>
            </div>

            {/* Connected Services Links */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F4]/70">
                <Link2 className="w-3.5 h-3.5 text-[#FFCA28]" />
                <span>Feeds Directly Into:</span>
              </span>
              {connectedServiceItems.map((conn) => {
                const idx = services.findIndex((s) => s.id === conn.id);
                return (
                  <button
                    key={conn.id}
                    type="button"
                    onClick={() => handleSelectModule(conn, idx)}
                    className="rounded-md bg-white/10 border border-white/15 px-2.5 py-1.5 min-h-[36px] text-xs font-medium text-[#FAF8F4] hover:bg-[#FFCA28] hover:text-[#121212] transition-colors cursor-pointer"
                  >
                    {conn.indexNumber} {conn.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-3 shrink-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="text-xs text-[#FAF8F4]/72 whitespace-nowrap">Focus View:</span>
              <div className="flex items-center gap-1.5">
                {(['overview', 'creative', 'search'] as ArchitectureViewPreset[]).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handlePresetClick(preset)}
                    className={`px-3 py-2 min-h-[40px] rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      activePreset === preset
                        ? 'bg-[#FFCA28] text-[#121212]'
                        : 'bg-white/10 text-[#FAF8F4]/88 hover:bg-white/18'
                    }`}
                  >
                    {preset === 'overview'
                      ? 'Full Stack'
                      : preset === 'creative'
                        ? 'Creative & Paid'
                        : 'Search & Web'}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between sm:justify-start gap-2.5 text-xs text-[#FAF8F4]/85 min-h-[40px]">
              <span className="whitespace-nowrap">Separate 3D Layers</span>
              <input
                type="range"
                min={0}
                max={100}
                value={expandRatio}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setExpandRatio(val);
                  playLayerSweep(soundEnabled, val / 100);
                }}
                aria-label="Separate 3D Layers"
                className="w-28 sm:w-32 accent-[#FFCA28] cursor-pointer"
              />
              <span className="font-mono tabular-nums w-9 text-right shrink-0">
                {expandRatio}%
              </span>
            </label>
          </div>
        </div>

        {/* All 8 Core Services Selector */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E5C6A0]">
            Select Any of the 8 Connected Services
          </p>
          <button
            type="button"
            onClick={() => setDockExpanded((v) => !v)}
            aria-expanded={dockExpanded}
            className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-3 py-2 min-h-[40px] text-xs font-medium text-[#FAF8F4] hover:bg-white/18 transition-colors cursor-pointer whitespace-nowrap"
          >
            {dockExpanded ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Hide Services</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>Show Services</span>
              </>
            )}
          </button>
        </div>

        {dockExpanded && (
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {services.map((svc, idx) => {
              const isSelected = svc.id === selectedServiceId;
              const isConnected = activeService.connectedServices.includes(svc.id);
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => handleSelectModule(svc, idx)}
                  className={`text-left px-3 py-2.5 min-h-[46px] rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2 border ${
                    isSelected
                      ? 'bg-[#FFCA28] text-[#121212] border-[#FFCA28]'
                      : isConnected
                        ? 'bg-white/14 text-[#FAF8F4] border-[#E5C6A0]/45 hover:bg-white/20'
                        : 'bg-white/6 text-[#FAF8F4]/82 border-white/10 hover:bg-white/12 hover:text-[#FAF8F4]'
                  }`}
                >
                  <span className="font-mono tabular-nums text-[11px] opacity-85 shrink-0">
                    {svc.indexNumber}
                  </span>
                  <span className="truncate">{svc.shortName}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
