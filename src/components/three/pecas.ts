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
  {
    nome: "Porta-canetas",
    build: (mat) => {
      const lapis = (cor: string, x: number, z: number, incl: number, alt: number) => {
        const l = group(
          mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 6), mat(cor), [0, 0.4, 0]),
          mesh(new THREE.ConeGeometry(0.05, 0.13, 6), mat("#f1d3a8"), [0, 0.865, 0]),
          mesh(new THREE.ConeGeometry(0.02, 0.05, 6), mat("#23262d"), [0, 0.91, 0]),
        );
        l.position.set(x, alt, z);
        l.rotation.z = incl;
        return l;
      };
      const copo = [v(0, 0), v(0.36, 0), v(0.38, 0.03), v(0.38, 0.64), v(0.33, 0.64), v(0.33, 0.06), v(0, 0.06)];
      return group(
        mesh(canelado(new THREE.LatheGeometry(copo, 96), 22, 0.045), mat("#12a594")),
        lapis("#ffd23f", -0.13, 0.05, 0.2, 0.14),
        lapis("#f03e3e", 0.03, -0.1, -0.05, 0.24),
        lapis("#4c6ef5", 0.14, 0.07, -0.22, 0.1),
      );
    },
  },
  {
    nome: "Nossa Senhora",
    build: (mat) => {
      const pele = mat("#f2c9a5");
      const azul = mat("#2f62c9");
      const aberto = 0.62; // abertura do manto na frente (rad para cada lado)
      const vestido = [v(0, 0), v(0.27, 0), v(0.28, 0.05), v(0.21, 0.4), v(0.17, 0.66), v(0.1, 0.8), v(0, 0.82)];
      const manto = [v(0.34, 0), v(0.35, 0.05), v(0.28, 0.4), v(0.24, 0.64), v(0.15, 0.82), v(0.12, 0.86)];
      return group(
        mesh(new THREE.LatheGeometry(vestido, 64), mat("#f6f3ec")),
        mesh(new THREE.LatheGeometry(manto, 64, aberto, Math.PI * 2 - aberto * 2), azul),
        mesh(new THREE.SphereGeometry(0.165, 32, 24), pele, [0, 0.95, 0]),
        // véu: esfera aberta na frente do rosto
        mesh(new THREE.SphereGeometry(0.205, 40, 28, Math.PI / 2 + 0.85, Math.PI * 2 - 1.7), azul, [0, 0.965, -0.015]),
        mesh(new THREE.SphereGeometry(0.02, 12, 10), mat("#23262d"), [-0.06, 0.955, 0.155]),
        mesh(new THREE.SphereGeometry(0.02, 12, 10), mat("#23262d"), [0.06, 0.955, 0.155]),
        mesh(new THREE.CapsuleGeometry(0.045, 0.09, 6, 14), pele, [0, 0.58, 0.2], [-0.25, 0, 0]),
        mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 32), mat("#f4c542", 0.3), [0, 1.16, -0.01], [Math.PI / 2, 0, 0]),
      );
    },
  },
  {
    nome: "Troféu personalizado",
    build: (mat) => {
      const ouro = mat("#f4b740", 0.3);
      const taca = [v(0, 0.3), v(0.07, 0.3), v(0.06, 0.42), v(0.12, 0.5), v(0.3, 0.68), v(0.36, 0.9), v(0.37, 1.08), v(0.33, 1.08), v(0.31, 0.9), v(0.25, 0.72), v(0, 0.58)];
      const alca = (lado: number) => mesh(new THREE.TorusGeometry(0.16, 0.035, 12, 32, Math.PI), ouro, [lado * 0.33, 0.86, 0], [0, 0, lado > 0 ? -Math.PI / 2 : Math.PI / 2]);
      return group(
        mesh(new THREE.CylinderGeometry(0.29, 0.33, 0.2, 48), mat("#e8590c"), [0, 0.1, 0]),
        mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.12, 48), ouro, [0, 0.26, 0]),
        mesh(new THREE.LatheGeometry(taca, 64), ouro),
        alca(1),
        alca(-1),
        mesh(estrela(0.14, 0.06, 0.04), mat("#fff7e0"), [0, 0.9, 0.37]),
      );
    },
  },
  {
    nome: "Letra decorativa",
    build: (mat) => {
      const s = new THREE.Shape();
      const pts: [number, number][] = [[-0.5, 1], [-0.2, 1], [0, 0.38], [0.2, 1], [0.5, 1], [0.15, 0], [-0.15, 0]];
      pts.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
      g.translate(0, 0.12, -0.1);
      return group(mesh(g, mat("#7c4dff")), mesh(new THREE.BoxGeometry(0.95, 0.1, 0.36), mat("#f6f3ec"), [0, 0.04, 0]));
    },
  },
  {
    nome: "Suporte de controle",
    build: (mat) => {
      const laranja = mat("#ff6b1a");
      const escuro = mat("#2b3245");
      const s = new THREE.Shape();
      s.moveTo(0, 0.2);
      s.lineTo(0.26, 0.24);
      s.bezierCurveTo(0.46, 0.26, 0.54, 0.08, 0.6, -0.2);
      s.bezierCurveTo(0.64, -0.42, 0.44, -0.42, 0.34, -0.24);
      s.bezierCurveTo(0.28, -0.14, 0.2, -0.12, 0, -0.12);
      s.bezierCurveTo(-0.2, -0.12, -0.28, -0.14, -0.34, -0.24);
      s.bezierCurveTo(-0.44, -0.42, -0.64, -0.42, -0.6, -0.2);
      s.bezierCurveTo(-0.54, 0.08, -0.46, 0.26, -0.26, 0.24);
      s.lineTo(0, 0.2);
      const corpo = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: 4, curveSegments: 20 });
      const botao = (cor: string, x: number, y: number) => mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 16), mat(cor), [x, y, 0.19], [Math.PI / 2, 0, 0]);
      const analogico = (x: number) => mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.09, 24), escuro, [x, -0.04, 0.2], [Math.PI / 2, 0, 0]);
      const controle = group(
        mesh(corpo, mat("#eef1f6")),
        analogico(-0.15),
        analogico(0.15),
        mesh(new THREE.BoxGeometry(0.15, 0.05, 0.04), escuro, [-0.34, 0.09, 0.18]),
        mesh(new THREE.BoxGeometry(0.05, 0.15, 0.04), escuro, [-0.34, 0.09, 0.18]),
        botao("#40c057", 0.34, 0.03),
        botao("#fa5252", 0.4, 0.09),
        botao("#4c6ef5", 0.28, 0.09),
        botao("#fab005", 0.34, 0.15),
      );
      controle.position.set(0, 0.82, 0.04);
      controle.rotation.x = -0.18;
      return group(
        mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.09, 48), laranja, [0, 0.045, 0]),
        mesh(new THREE.BoxGeometry(0.2, 0.62, 0.12), laranja, [0, 0.36, -0.1]),
        mesh(new THREE.BoxGeometry(0.44, 0.07, 0.34), laranja, [0, 0.6, 0.06]),
        controle,
      );
    },
  },
];
