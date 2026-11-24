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
 * marks it. The globe spins continuously through full 360° revolutions,
 * can be grabbed and dragged in every direction — horizontal and vertical
 * (with inertia) — to explore the whole planet, and falls back to the
 * static render when WebGL is unavailable.
 */

// Painted pin-tip location in the derived equirectangular texture.
const PIN_LAT = 36.95;
const PIN_LON = 38.41;
// View-center meridian of the texture (Africa front and center).
const CENTER_LON = 20;
// Continuous revolution: one full 360° turn every SPIN_PERIOD seconds.
const SPIN_PERIOD = 45;
const SPIN_SPEED = (Math.PI * 2) / SPIN_PERIOD;
const DRAG_SCALE = 0.0062;
// Vertical drag limit — lets you reach both poles without the drag axis flipping.
const PITCH_LIMIT = THREE.MathUtils.degToRad(85);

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
    // yaw = -(90° + L). Start the revolution with the texture's Africa
    // meridian front and center, pinning Egypt in the hero framing.
    () => -(Math.PI / 2 + THREE.MathUtils.degToRad(CENTER_LON)),
    [],
  );
  const yaw = useRef(yawBase);
  const pitch = useRef(0);
  const yawInertia = useRef(0);
  const pitchInertia = useRef(0);
  const drag = useRef({ active: false, lastX: 0, lastY: 0 });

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
      drag.current = { active: true, lastX: e.clientX, lastY: e.clientY };
      yawInertia.current = 0;
      pitchInertia.current = 0;
      onDragChange?.(true);
    },
    [onDragChange],
  );

  /* Window-level tracking so the drag keeps working in every direction,
     even when the cursor leaves the sphere silhouette mid-gesture. */
  const onDragMove = useCallback((e: PointerEvent) => {
    const dx = e.clientX - drag.current.lastX;
    const dy = e.clientY - drag.current.lastY;
    drag.current.lastX = e.clientX;
    drag.current.lastY = e.clientY;
    yaw.current += dx * DRAG_SCALE;
    pitch.current = THREE.MathUtils.clamp(
      pitch.current + dy * DRAG_SCALE,
      -PITCH_LIMIT,
      PITCH_LIMIT,
    );
    yawInertia.current = THREE.MathUtils.clamp(dx * DRAG_SCALE * 60, -2.6, 2.6);
    pitchInertia.current = THREE.MathUtils.clamp(dy * DRAG_SCALE * 60, -2.6, 2.6);
  }, []);

  const endDrag = useCallback(() => {
    if (!drag.current.active) return;
    drag.current.active = false;
    onDragChange?.(false);
  }, [onDragChange]);

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (drag.current.active) onDragMove(e);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
    };
  }, [onDragMove, endDrag]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = group.current;
    if (!g || reducedMotion) return;

    if (!drag.current.active) {
      // continuous 360° spin — drag inertia glides on top of the base rate,
      // so a fling simply speeds/slowers the revolution before settling back
      yaw.current += (SPIN_SPEED + yawInertia.current) * dt;
      yawInertia.current *= Math.exp(-dt * 2.4);
      pitch.current = THREE.MathUtils.clamp(
        pitch.current + pitchInertia.current * dt,
        -PITCH_LIMIT,
        PITCH_LIMIT,
      );
      pitchInertia.current *= Math.exp(-dt * 3);
      // wrap the angle so long sessions never lose float precision
      yaw.current %= Math.PI * 2;
    }

    // XYZ euler order tilts around the screen axis after the yaw spin,
    // giving natural orbit-style movement in every direction
    g.rotation.set(pitch.current, yaw.current, 0);
  });

  return (
    <group ref={group} rotation={[0, yawBase, 0]}>
      <mesh onPointerDown={onPointerDown}>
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
