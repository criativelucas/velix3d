import * as THREE from "three";

// Peças simples inspiradas nos produtos da Velix, modeladas direto no código (sem arquivos baixados).

export type Peca = { nome: string; build: (mat: (cor: string, metal?: number) => THREE.Material) => THREE.Group };

const v = (x: number, y: number) => new THREE.Vector2(x, y);

// sulcos verticais, como peça impressa em modo vaso
function canelado(g: THREE.BufferGeometry, sulcos: number, amp: number) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const f = 1 + amp * Math.cos(sulcos * Math.atan2(z, x));
    p.setX(i, x * f);
    p.setZ(i, z * f);
  }
  g.computeVertexNormals();
  return g;
}

function estrela(r1: number, r2: number, prof: number) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: prof * 0.25, bevelSize: r1 * 0.06, bevelSegments: 2 });
  return g.center();
}

function mesh(g: THREE.BufferGeometry, m: THREE.Material, pos?: [number, number, number], rot?: [number, number, number]) {
  const o = new THREE.Mesh(g, m);
  if (pos) o.position.set(...pos);
  if (rot) o.rotation.set(...rot);
  return o;
}

function group(...objs: THREE.Object3D[]) {
  const g = new THREE.Group();
  g.add(...objs);
  return g;
}

export const PECAS: Peca[] = [
  {
    nome: "Rena natalina",
    build: (mat) => {
      const m = mat("#9c6b43");
      const corpo = canelado(
        new THREE.LatheGeometry(
          [v(0, 0), v(0.24, 0), v(0.32, 0.08), v(0.35, 0.25), v(0.3, 0.45), v(0.19, 0.62), v(0.16, 0.72), v(0.2, 0.83), v(0.17, 0.95), v(0.08, 1.01), v(0, 1.02)],
          72,
        ),
        18,
        0.07,
      );
      const chifre = (lado: number) => {
        const tronco = new THREE.CatmullRomCurve3([
          new THREE.Vector3(lado * 0.08, 0.95, 0),
          new THREE.Vector3(lado * 0.2, 1.12, 0),
          new THREE.Vector3(lado * 0.34, 1.32, 0.02),
        ]);
        const galho = new THREE.CatmullRomCurve3([
          new THREE.Vector3(lado * 0.22, 1.15, 0),
          new THREE.Vector3(lado * 0.17, 1.3, 0.01),
        ]);
        return group(mesh(new THREE.TubeGeometry(tronco, 16, 0.03, 8), m), mesh(new THREE.TubeGeometry(galho, 8, 0.025, 8), m));
      };
      return group(mesh(corpo, m), chifre(1), chifre(-1));
    },
  },
  {
    nome: "Bola colmeia",
    build: (mat) =>
      group(
        mesh(canelado(new THREE.SphereGeometry(0.48, 72, 40), 14, 0.09), mat("#d62828")),
        mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 24), mat("#d4af37", 0.5), [0, 0.5, 0]),
        mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 24), mat("#d4af37", 0.5), [0, 0.6, 0]),
      ),
  },
  {
    nome: "Árvore de Natal",
    build: (mat) => {
      const verde = mat("#2f9e44");
      const cone = (r: number, h: number, y: number) => mesh(canelado(new THREE.ConeGeometry(r, h, 64, 6), 12, 0.09), verde, [0, y, 0]);
      return group(
        mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.22, 20), mat("#7f5539"), [0, 0.11, 0]),
        cone(0.5, 0.55, 0.47),
        cone(0.4, 0.46, 0.8),
        cone(0.28, 0.38, 1.07),
        mesh(estrela(0.15, 0.065, 0.05), mat("#e63946"), [0, 1.36, 0]),
      );
    },
  },
  {
    nome: "Sino decorativo",
    build: (mat) => {
      const ouro = mat("#f4c542", 0.25);
      const perfil = [
        v(0.001, 0.95), v(0.12, 0.92), v(0.16, 0.75), v(0.21, 0.5), v(0.32, 0.25), v(0.44, 0.06), v(0.47, 0),
        v(0.42, 0), v(0.4, 0.06), v(0.28, 0.25), v(0.17, 0.5), v(0.12, 0.75), v(0.001, 0.86),
      ];
      return group(
        mesh(new THREE.LatheGeometry(perfil, 64), ouro),
        mesh(new THREE.SphereGeometry(0.08, 20, 16), ouro, [0, 0.1, 0]),
        mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 24), ouro, [0, 1.02, 0]),
      );
    },
  },
  {
    nome: "Estrela de Natal",
    build: (mat) => group(mesh(estrela(0.55, 0.24, 0.16), mat("#ff7a1a"))),
  },
  {
    nome: "Chaveiro coração",
    build: (mat) => {
      const s = new THREE.Shape();
      s.moveTo(0, -0.45);
      s.bezierCurveTo(-0.15, -0.3, -0.5, -0.1, -0.5, 0.15);
      s.bezierCurveTo(-0.5, 0.42, -0.22, 0.52, 0, 0.3);
      s.bezierCurveTo(0.22, 0.52, 0.5, 0.42, 0.5, 0.15);
      s.bezierCurveTo(0.5, -0.1, 0.15, -0.3, 0, -0.45);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 });
      g.center();
      return group(mesh(g, mat("#ff4d8d")), mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 32), mat("#b8bcc4", 0.9), [0.3, 0.5, 0]));
    },
  },
];
