"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { makePrintable, makePrintUniforms } from "./printShader";
import { PECAS } from "./pecas";

const RAIO = 2.0;
const ALTURA = 1.35;
const TAMANHO = 1.45;
const GIRO = 0.22; // rad/s parado
const PRINT_START = 0.4;
const PRINT_GAP = 0.35;
const PRINT_TIME = 1.3;
const SEEN_KEY = "velix-pecas-impressas";

type Sim = {
  t: number;
  drag: boolean;
  dragged: number;
  vel: number;
  angle: number;
  hover: number;
  intro: boolean;
  pointer: THREE.Vector2;
};

function hasWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export default function Scene({ active }: { active: boolean }) {
  const [ok] = useState(hasWebGL);
  const [intro] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches && sessionStorage.getItem(SEEN_KEY) !== "1",
  );
  const [frente, setFrente] = useState(0);
  const sim = useRef<Sim>({ t: 0, drag: false, dragged: 0, vel: 0, angle: 0, hover: -1, intro, pointer: new THREE.Vector2() });
  const wrap = useRef<HTMLDivElement>(null);

  // arrastar para girar (horizontal); rolagem vertical continua com o navegador (touch-action: pan-y)
  useEffect(() => {
    const el = wrap.current!;
    const s = sim.current;
    let lastX = 0;
    const down = (e: PointerEvent) => {
      s.drag = true;
      s.dragged = 0;
      lastX = e.clientX;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      s.pointer.set(
        THREE.MathUtils.clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2), -1, 1),
        THREE.MathUtils.clamp(-(e.clientY - (r.top + r.height / 2)) / (r.height / 2), -1, 1),
      );
      if (!s.drag) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      s.dragged += Math.abs(dx);
      s.angle += dx * 0.008;
      s.vel = THREE.MathUtils.clamp(dx * 0.4, -6, 6);
    };
    const up = () => (s.drag = false);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  if (!ok) return null;

  return (
    <div ref={wrap} className="relative h-full w-full cursor-grab active:cursor-grabbing" style={{ touchAction: "pan-y" }}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.3, 10], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
        aria-hidden="true"
      >
        <hemisphereLight args={["#e4ebff", "#121a2e", 1.2]} />
        <directionalLight position={[3, 6, 5]} intensity={2.4} />
        <directionalLight position={[-4, 3, -3]} intensity={1.3} color="#7fa6ff" />
        <CameraRig sim={sim} />
        <Roda sim={sim} onFrente={setFrente} />
        <ContactShadows position={[0, 0, 0]} scale={10} blur={2.6} opacity={0.5} far={3} resolution={512} color="#000000" />
      </Canvas>
      <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm text-creme/85">
        <span className="inline-flex flex-col rounded-2xl bg-white/10 px-4 py-1.5 backdrop-blur">
          <strong className="font-semibold text-white">{PECAS[frente].nome}</strong>
          <span className="text-xs text-pla/70">Arraste para girar</span>
        </span>
      </p>
    </div>
  );
}

function CameraRig({ sim }: { sim: RefObject<Sim> }) {
  const target = useMemo(() => new THREE.Vector3(0, 1.25, 0), []);
  useFrame(({ camera, size }, dt) => {
    const dist = THREE.MathUtils.clamp(10.2 / (size.width / size.height), 7.5, 13);
    const p = sim.current.pointer;
    const k = 1 - Math.exp(-dt * 3);
    camera.position.x += (p.x * 0.4 - camera.position.x) * k;
    camera.position.y += (2.3 + p.y * 0.3 - camera.position.y) * k;
    camera.position.z += (dist - camera.position.z) * k;
    camera.lookAt(target);
  });
  return null;
}

const _v = new THREE.Vector3();

function Roda({ sim, onFrente }: { sim: RefObject<Sim>; onFrente: (i: number) => void }) {
  const roda = useRef<THREE.Group>(null!);
  const slots = useRef<THREE.Group[]>([]);
  const spins = useRef<THREE.Group[]>([]);
  const frente = useRef(0);

  const pecas = useMemo(() => {
    const intro = sim.current.intro;
    return PECAS.map((p) => {
      const u = makePrintUniforms();
      if (intro) {
        u.uPrinting.value = 1;
        u.uPrintY.value = -100; // escondida até a vez dela
      }
      const mats = new Map<string, THREE.Material>();
      const mat = (cor: string, metal = 0) => {
        const k = cor + metal;
        if (!mats.has(k)) {
          const m = new THREE.MeshStandardMaterial({ color: cor, roughness: 0.5, metalness: metal });
          makePrintable(m, u, true);
          mats.set(k, m);
        }
        return mats.get(k)!;
      };
      const obj = p.build(mat);
      const box = new THREE.Box3().setFromObject(obj);
      const size = box.getSize(new THREE.Vector3());
      const s = TAMANHO / Math.max(size.x, size.y, size.z);
      obj.scale.setScalar(s);
      obj.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-s));
      return { obj, u, half: (size.y * s) / 2, mats: [...mats.values()] };
    });
  }, [sim]);

  useEffect(
    () => () =>
      pecas.forEach((p) => {
        p.obj.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
        p.mats.forEach((m) => m.dispose());
      }),
    [pecas],
  );

  useFrame((_, dt) => {
    const s = sim.current;
    s.t += dt;
    if (!s.drag) {
      s.vel *= Math.exp(-dt * 2.5);
      s.angle += ((s.hover >= 0 ? 0 : GIRO) + s.vel) * dt;
    }
    roda.current.rotation.y = s.angle;

    let best = 0;
    let bestZ = -Infinity;
    let printing = false;
    pecas.forEach((p, i) => {
      const slot = slots.current[i];
      const spin = spins.current[i];
      slot.position.y = Math.sin(s.t * 1.3 + i * 1.7) * 0.08;
      // peça sempre de frente para a câmera, balançando um pouco (peças planas não somem de lado)
      spin.rotation.y = -s.angle + Math.sin(s.t * 0.9 + i * 1.3) * 0.55;
      const alvo = s.hover === i ? 1.18 : 1;
      slot.scale.setScalar(slot.scale.x + (alvo - slot.scale.x) * (1 - Math.exp(-dt * 10)));
      slot.getWorldPosition(_v);
      if (_v.z > bestZ) {
        bestZ = _v.z;
        best = i;
      }
      if (s.intro) {
        const k = THREE.MathUtils.clamp((s.t - PRINT_START - i * PRINT_GAP) / PRINT_TIME, 0, 1);
        const h = p.half * slot.scale.x;
        if (k < 1) {
          printing = true;
          p.u.uPrinting.value = 1;
          p.u.uPrintY.value = k === 0 ? -100 : _v.y - h + k * (2 * h + 0.05);
        } else {
          p.u.uPrinting.value = 0;
          p.u.uPrintY.value = 1e4;
        }
      }
    });
    if (s.intro && !printing && s.t > PRINT_START) {
      s.intro = false;
      sessionStorage.setItem(SEEN_KEY, "1");
    }
    if (best !== frente.current) {
      frente.current = best;
      onFrente(best);
    }
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (sim.current.dragged > 6) return; // foi arrasto, não clique
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <group rotation={[0.12, 0, 0]} position={[0, ALTURA, 0]}>
      <group ref={roda}>
        {pecas.map((p, i) => {
          const a = (i / pecas.length) * Math.PI * 2;
          return (
            <group key={i} position={[Math.sin(a) * RAIO, 0, Math.cos(a) * RAIO]}>
              <group
                ref={(g) => {
                  if (g) slots.current[i] = g;
                }}
                onClick={click}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  sim.current.hover = i;
                  document.body.style.cursor = "pointer";
                }}
                onPointerOut={() => {
                  if (sim.current.hover === i) sim.current.hover = -1;
                  document.body.style.cursor = "";
                }}
              >
                <group
                  ref={(g) => {
                    if (g) spins.current[i] = g;
                  }}
                >
                  <primitive object={p.obj} />
                </group>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}
