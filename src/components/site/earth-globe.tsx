"use client";

import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import {
  Canvas,
  useFrame,
  useLoader,
  useThree,
  type ThreeEvent,
} from "@react-three/fiber";
import { cn } from "@/lib/utils";

/**
 * Interactive 3D CARBONA globe.
 *
 * The painted brand earth is projected onto a real WebGL sphere; a 3D
 * location pin anchors the painted Egypt position and a soft pulse ring
 * marks it. The globe sways gently around the front hemisphere (keeping
 * the brand geography face-on), can be grabbed and spun with inertia,
 * and falls back to the static render when WebGL is unavailable.
 */

// Painted pin-tip location in the derived equirectangular texture.
const PIN_LAT = 36.95;
const PIN_LON = 38.41;
// View-center meridian of the texture (Africa front and center).
const CENTER_LON = 20;
// Sway amplitude / period (rad, s) — keeps Egypt facing the viewer.
const SWAY_AMPLITUDE = 0.34;
const SWAY_PERIOD = 26;
const DRAG_SCALE = 0.0062;

/** three.js sphere position for a geographic coordinate (image-top = north). */
function latLonToVec3(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const theta = THREE.MathUtils.degToRad(90 - lat);
  const phi = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.cos(phi) * Math.sin(theta),
    radius * Math.cos(theta),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function PulseRing({
  phase,
  reducedMotion,
}: {
  phase: number;
  reducedMotion: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const t = useRef(phase);

  useFrame((_, dt) => {
    if (!mesh.current || !material.current) return;
    if (reducedMotion) {
      t.current = 0.35;
    } else {
      t.current = (t.current + Math.min(dt, 0.05) / 2.4) % 1;
    }
    const eased = t.current;
    mesh.current.scale.setScalar(1 + eased * 1.7);
    material.current.opacity = 0.3 * (1 - eased) * (1 - eased);
  });

  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <ringGeometry args={[0.11, 0.128, 48]} />
      <meshBasicMaterial
        ref={material}
        color="#2e9450"
        transparent
        opacity={0}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function LocationPin({ reducedMotion }: { reducedMotion: boolean }) {
  const { position, quaternion } = useMemo(() => {
    const p = latLonToVec3(PIN_LAT, PIN_LON, 1).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      p,
    );
    return { position: p, quaternion: q };
  }, []);

  return (
    <group position={position} quaternion={quaternion}>
      {/* teardrop body — apex touching the surface */}
      <mesh position={[0, 0.056, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.034, 0.112, 24]} />
        <meshStandardMaterial color="#0b4e24" roughness={0.38} metalness={0} />
      </mesh>
      {/* head */}
      <mesh position={[0, 0.124, 0]}>
        <sphereGeometry args={[0.05, 28, 28]} />
        <meshStandardMaterial color="#0b4e24" roughness={0.38} metalness={0} />
      </mesh>
      {/* cream highlight dome */}
      <mesh position={[0, 0.148, 0]}>
        <sphereGeometry args={[0.022, 20, 20]} />
        <meshStandardMaterial color="#fffdf4" roughness={0.45} metalness={0} />
      </mesh>
      {/* soft pulse marking the location */}
      <PulseRing phase={0} reducedMotion={reducedMotion} />
      <PulseRing phase={0.5} reducedMotion={reducedMotion} />
    </group>
  );
}

function GlobeMesh({
  reducedMotion,
  dragging,
  onDragChange,
}: {
  reducedMotion: boolean;
  dragging: boolean;
  onDragChange?: (dragging: boolean) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const texture = useLoader(THREE.TextureLoader, "/earth-equirect.png");
  const gl = useThree((s) => s.gl);

  const yawBase = useMemo(
    // Camera sits at +z; a longitude L sits at azimuth -L, so facing L needs
    // yaw = -(90° + L). Center the texture's Africa meridian, then offset the
    // sway so the pinned Egypt reads upper-right of center like the reference.
    () => -(Math.PI / 2 + THREE.MathUtils.degToRad(CENTER_LON)),
    [],
  );
  const yaw = useRef(yawBase);
  const swayClock = useRef(0);
  const inertia = useRef(0);
  const drag = useRef({ active: false, lastX: 0 });

  useEffect(() => {
    /* eslint-disable react-hooks/immutability -- three.js textures are configured imperatively by design */
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    /* eslint-enable react-hooks/immutability */
  }, [texture, gl]);

  const onPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      drag.current = { active: true, lastX: e.clientX };
      inertia.current = 0;
      gl.domElement.setPointerCapture?.(e.pointerId);
      onDragChange?.(true);
    },
    [gl, onDragChange],
  );

  const onPointerMove = useCallback((e: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    const dx = e.clientX - drag.current.lastX;
    drag.current.lastX = e.clientX;
    yaw.current += dx * DRAG_SCALE;
    inertia.current = THREE.MathUtils.clamp(dx * DRAG_SCALE * 60, -2.6, 2.6);
  }, []);

  const endDrag = useCallback(() => {
    if (!drag.current.active) return;
    drag.current.active = false;
    onDragChange?.(false);
  }, [onDragChange]);

  useEffect(() => {
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [endDrag]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = group.current;
    if (!g || drag.current.active) return;

    swayClock.current += dt;
    const swayTarget =
      yawBase +
      (reducedMotion
        ? 0
        : SWAY_AMPLITUDE *
          Math.sin((2 * Math.PI * swayClock.current) / SWAY_PERIOD));

    // inertia glide, then ease back onto the sway path
    yaw.current += inertia.current * dt;
    inertia.current *= Math.exp(-dt * 2.4);
    yaw.current += (swayTarget - yaw.current) * Math.min(1, dt * 1.6);
    g.rotation.y = yaw.current;
  });

  return (
    <group ref={group} rotation={[0, yawBase, 0]}>
      <mesh onPointerDown={onPointerDown} onPointerMove={onPointerMove}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshLambertMaterial map={texture} />
      </mesh>
      <LocationPin reducedMotion={reducedMotion} />
    </group>
  );
}

function GlobeSceneInner({
  reducedMotion,
  visible,
  onDragChange,
}: {
  reducedMotion: boolean;
  visible: boolean;
  onDragChange?: (v: boolean) => void;
}) {
  const [dragging, setDragging] = useState(false);

  return (
    <Canvas
      flat
      dpr={[1, 2]}
      frameloop={visible ? (reducedMotion ? "demand" : "always") : "never"}
      camera={{ fov: 38, position: [0, 0.05, 3.3] }}
      gl={{
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      }}
      style={{
        position: "absolute",
        inset: 0,
        cursor: dragging ? "grabbing" : "grab",
        touchAction: "pan-y",
      }}
    >
      <ambientLight intensity={1.0} />
      <directionalLight position={[-2.5, 3, 4]} intensity={0.28} />
      <directionalLight position={[2.5, 1, -1.5]} intensity={0.12} />
      <Suspense fallback={null}>
        <GlobeMesh
          reducedMotion={reducedMotion}
          dragging={dragging}
          onDragChange={setDragging}
        />
      </Suspense>
    </Canvas>
  );
}

/** Static fallback — the circular-cropped brand render. */
function GlobeFallback({ className }: { className?: string }) {
  return (
    <img
      src="/earth-hero.png"
      alt=""
      draggable={false}
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full object-contain",
        className,
      )}
    />
  );
}

class GlobeErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function EarthGlobe({ className }: { className?: string }) {
  const [webgl] = useState(() => webglAvailable());
  const [reducedMotion, setReducedMotion] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const node = wrapper.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const showCanvas = webgl;

  return (
    <div ref={wrapper} className={cn("relative", className)}>
      {/* static render beneath the canvas: instant first paint + WebGL fallback */}
      <GlobeFallback
        className={cn(
          "transition-opacity duration-500",
          showCanvas && visible ? "opacity-0" : "opacity-100",
        )}
      />
      {showCanvas && (
        <GlobeErrorBoundary
          fallback={<GlobeFallback className="opacity-100" />}
        >
          <GlobeSceneInner
            reducedMotion={reducedMotion}
            visible={visible}
          />
        </GlobeErrorBoundary>
      )}
    </div>
  );
}
