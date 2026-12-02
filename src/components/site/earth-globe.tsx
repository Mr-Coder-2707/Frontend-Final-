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
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, MapPin, X } from "lucide-react";
import { geoContains, type ExtendedFeature } from "d3-geo";
import { feature as topoFeature } from "topojson-client";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { navigate } from "@/lib/router";
import { cn } from "@/lib/utils";

/**
 * Interactive 3D CARBONA globe.
 *
 * A real-geography earth is projected onto a WebGL sphere; clicking any
 * country moves the classic map pin there and opens a country card. The
 * globe spins continuously through full 360° revolutions, can be grabbed
 * and dragged in every direction — horizontal and vertical (with inertia)
 * — to explore the whole planet, and falls back to the static render when
 * WebGL is unavailable.
 */

// Default pin location on the real-geography texture: Cairo, Egypt.
const PIN_LAT = 30.04;
const PIN_LON = 31.24;
// View-center meridian of the texture (Africa front and center).
const CENTER_LON = 20;
// Continuous revolution: one full 360° turn every SPIN_PERIOD seconds.
const SPIN_PERIOD = 45;
const SPIN_SPEED = (Math.PI * 2) / SPIN_PERIOD;
const DRAG_SCALE = 0.0062;
// Vertical drag limit — lets you reach both poles without the drag axis flipping.
const PITCH_LIMIT = THREE.MathUtils.degToRad(85);
// Billboard pin height in world units (globe radius = 1).
const PIN_HEIGHT = 0.27;
// Movement (px) past which a pointer gesture counts as a drag, not a click.
const CLICK_SLOP = 6;
const CARD_EASE = [0.22, 1, 0.36, 1] as const;

type LatLon = { lat: number; lon: number };
type CountryHit = LatLon & { name: string };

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

/** Inverse of latLonToVec3 for a unit vector. */
function vec3ToLatLon(v: THREE.Vector3): LatLon {
  const n = v.clone().normalize();
  const lat = 90 - THREE.MathUtils.radToDeg(Math.acos(THREE.MathUtils.clamp(n.y, -1, 1)));
  let lon = THREE.MathUtils.radToDeg(Math.atan2(n.z, -n.x)) - 180;
  if (lon <= -180) lon += 360;
  return { lat, lon };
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

/* ------------------------------------------------------------------ */
/* Country lookup — Natural Earth data, resolved lazily on first click */
/* ------------------------------------------------------------------ */

let countriesPromise: Promise<ExtendedFeature[]> | null = null;

function loadCountries(): Promise<ExtendedFeature[]> {
  if (!countriesPromise) {
    countriesPromise = fetch("/geo/countries-110m.json")
      .then((res) => res.json())
      .then((topo) => {
        const collection = topoFeature(
          topo as never,
          (topo as { objects: { countries: never } }).objects.countries,
        ) as unknown as { features: ExtendedFeature[] };
        return collection.features;
      })
      .catch(() => {
        countriesPromise = null;
        return [];
      });
  }
  return countriesPromise;
}

async function lookupCountry(lat: number, lon: number): Promise<string | null> {
  const features = await loadCountries();
  for (const feature of features) {
    if (geoContains(feature, [lon, lat])) {
      const name = (feature.properties as { name?: string } | null)?.name;
      if (name) return name;
    }
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* 3D pieces                                                           */
/* ------------------------------------------------------------------ */

const UP = new THREE.Vector3(0, 1, 0);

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

/** Classic teardrop map marker with a white circular cutout — drawn once. */
function makePinTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    // Teardrop body: rounded head tapering to a point at the bottom.
    ctx.beginPath();
    ctx.moveTo(128, 314);
    ctx.bezierCurveTo(112, 288, 44, 208, 44, 118);
    ctx.arc(128, 118, 84, Math.PI, 0, false);
    ctx.bezierCurveTo(212, 208, 144, 288, 128, 314);
    ctx.closePath();
    ctx.fillStyle = "#0b4e24";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#093e1f";
    ctx.stroke();
    // White circular cutout, matching the brand design.
    ctx.beginPath();
    ctx.arc(128, 118, 33, 0, Math.PI * 2);
    ctx.fillStyle = "#fffdf4";
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * The location marker: pulse rings glued to the surface plus a
 * camera-facing billboard pin so the teardrop reads perfectly from
 * every angle. Glides smoothly to whichever country is selected.
 */
function LocationPin({
  targetLat,
  targetLon,
  reducedMotion,
}: {
  targetLat: number;
  targetLon: number;
  reducedMotion: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const pinTexture = useMemo(() => makePinTexture(), []);
  const initialDir = useMemo(() => latLonToVec3(PIN_LAT, PIN_LON, 1).normalize(), []);
  const target = useRef<THREE.Vector3>(initialDir);
  const dir = useRef<THREE.Vector3>(initialDir.clone());

  useEffect(() => {
    target.current.copy(latLonToVec3(targetLat, targetLon, 1).normalize());
  }, [targetLat, targetLon]);

  useEffect(() => () => pinTexture.dispose(), [pinTexture]);

  useFrame((_, rawDt) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(rawDt, 0.05);
    if (reducedMotion) {
      dir.current.copy(target.current);
    } else {
      dir.current.lerp(target.current, 1 - Math.exp(-dt * 6));
      dir.current.normalize();
    }
    g.position.copy(dir.current);
    g.quaternion.setFromUnitVectors(UP, dir.current);
  });

  return (
    <group ref={group}>
      {/* soft pulse marking the pinned location */}
      <PulseRing phase={0} reducedMotion={reducedMotion} />
      <PulseRing phase={0.5} reducedMotion={reducedMotion} />
      {/* billboard pin — tip rests on the surface */}
      <sprite position={[0, 0.15, 0]} scale={[PIN_HEIGHT * 0.8, PIN_HEIGHT, 1]}>
        <spriteMaterial map={pinTexture} transparent depthWrite={false} />
      </sprite>
    </group>
  );
}

function GlobeMesh({
  reducedMotion,
  spinning,
  pinTarget,
  onGlobeClick,
  onDragChange,
}: {
  reducedMotion: boolean;
  spinning: boolean;
  pinTarget: LatLon;
  onGlobeClick?: (lat: number, lon: number) => void;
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
  const drag = useRef({ active: false, lastX: 0, lastY: 0, moved: 0 });
  const suppressClick = useRef(false);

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
      drag.current = { active: true, lastX: e.clientX, lastY: e.clientY, moved: 0 };
      yawInertia.current = 0;
      pitchInertia.current = 0;
      suppressClick.current = false;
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
    drag.current.moved += Math.abs(dx) + Math.abs(dy);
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
    if (drag.current.moved > CLICK_SLOP) suppressClick.current = true;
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

  const onMeshClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      if (suppressClick.current) {
        suppressClick.current = false;
        return;
      }
      const g = group.current;
      if (!g) return;
      const local = g.worldToLocal(e.point.clone());
      const { lat, lon } = vec3ToLatLon(local);
      onGlobeClick?.(lat, lon);
    },
    [onGlobeClick],
  );

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const g = group.current;
    if (!g || reducedMotion) return;

    if (!drag.current.active && spinning) {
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
      <mesh onPointerDown={onPointerDown} onClick={onMeshClick}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshLambertMaterial map={texture} />
      </mesh>
      <LocationPin
        targetLat={pinTarget.lat}
        targetLon={pinTarget.lon}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}

function GlobeSceneInner({
  reducedMotion,
  visible,
  spinning,
  pinTarget,
  onGlobeClick,
}: {
  reducedMotion: boolean;
  visible: boolean;
  spinning: boolean;
  pinTarget: LatLon;
  onGlobeClick?: (lat: number, lon: number) => void;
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
      {/* Soft studio lighting — warm key top-left like the painted reference.
          three.js r155+ Lambert divides by π, so intensities are ~π-scaled. */}
      <ambientLight intensity={2.55} />
      <directionalLight position={[-2.4, 2.8, 3.4]} intensity={1.05} color="#fff3e2" />
      <directionalLight position={[2.6, -1.2, 2.2]} intensity={0.5} color="#ffe6c4" />
      <Suspense fallback={null}>
        <GlobeMesh
          reducedMotion={reducedMotion}
          spinning={spinning}
          pinTarget={pinTarget}
          onGlobeClick={onGlobeClick}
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

function formatCoord(value: number, positive: string, negative: string): string {
  return `${Math.abs(value).toFixed(1)}° ${value >= 0 ? positive : negative}`;
}

export default function EarthGlobe({ className }: { className?: string }) {
  const { t } = useI18n();
  const [webgl] = useState(() => webglAvailable());
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(true);
  const [selected, setSelected] = useState<CountryHit | null>(null);
  const [pinTarget, setPinTarget] = useState<LatLon>({ lat: PIN_LAT, lon: PIN_LON });
  const [resolving, setResolving] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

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

  const handleGlobeClick = useCallback((lat: number, lon: number) => {
    setResolving(true);
    lookupCountry(lat, lon)
      .then((name) => {
        if (name) {
          setSelected({ name, lat, lon });
          setPinTarget({ lat, lon });
        } else {
          // tapped the ocean — deselect and send the pin home to Egypt
          setSelected(null);
          setPinTarget({ lat: PIN_LAT, lon: PIN_LON });
        }
      })
      .finally(() => setResolving(false));
  }, []);

  const clearSelection = useCallback(() => {
    setSelected(null);
    setPinTarget({ lat: PIN_LAT, lon: PIN_LON });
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
            spinning={!selected && !resolving}
            pinTarget={pinTarget}
            onGlobeClick={handleGlobeClick}
          />
        </GlobeErrorBoundary>
      )}

      {/* Selected-country card */}
      <AnimatePresence>
        {selected && (
          <motion.aside
            key="country-card"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.28, ease: CARD_EASE }}
            aria-label={selected.name}
            className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border border-border bg-card/95 p-3.5 shadow-lg backdrop-blur sm:inset-x-auto sm:w-60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="grid size-8 place-items-center rounded-full bg-accent text-forest-700">
                <MapPin className="size-4" aria-hidden="true" />
              </span>
              <button
                type="button"
                onClick={clearSelection}
                aria-label={t("common.close")}
                className="grid size-9 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-forest-700"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              {t("landing.hero.countrySelected")}
            </p>
            <p className="display mt-0.5 text-lg font-semibold leading-snug">
              {selected.name}
            </p>
            <p className="mt-1 text-xs tabular-nums text-muted-foreground">
              {formatCoord(selected.lat, "N", "S")} ·{" "}
              {formatCoord(selected.lon, "E", "W")}
            </p>
            <Button
              size="sm"
              className="mt-3 h-9 w-full rounded-full"
              onClick={() => navigate("/register/type")}
            >
              {t("landing.hero.getStarted")}
              <ArrowRight className="rtl-flip size-4" aria-hidden="true" />
            </Button>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}
