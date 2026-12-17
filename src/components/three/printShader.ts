import * as THREE from "three";

// Uniforms compartilhados do efeito "impressão 3D":
// corta tudo acima de uPrintY, brilha laranja na camada atual e desenha linhas de camada.
export type PrintUniforms = {
  uPrintY: { value: number };
  uBand: { value: number };
  uGlow: { value: THREE.Color };
  uLayer: { value: number };
  uPrinting: { value: number };
};

export function makePrintUniforms(): PrintUniforms {
  return {
    uPrintY: { value: 1e4 },
    uBand: { value: 0.06 },
    uGlow: { value: new THREE.Color("#ff7a1a") },
    uLayer: { value: 38 },
    uPrinting: { value: 0 },
  };
}

export function makePrintable(mat: THREE.Material, u: PrintUniforms, doubleSide = false) {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader =
      "varying float vWY;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n  vWY = (modelMatrix * vec4(transformed, 1.0)).y;",
      );
    shader.fragmentShader =
      "uniform float uPrintY;\nuniform float uBand;\nuniform vec3 uGlow;\nuniform float uLayer;\nuniform float uPrinting;\nvarying float vWY;\n" +
      shader.fragmentShader
        .replace(
          "#include <clipping_planes_fragment>",
          "#include <clipping_planes_fragment>\n  if (vWY > uPrintY) discard;",
        )
        .replace(
          "#include <opaque_fragment>",
          `outgoingLight *= 0.93 + 0.07 * step(0.5, fract(vWY * uLayer));
  float edge = uPrinting * smoothstep(uPrintY - uBand, uPrintY, vWY);
  if (!gl_FrontFacing) edge = max(edge, uPrinting);
  outgoingLight = mix(outgoingLight, uGlow * 2.5, edge);
  #include <opaque_fragment>`,
        );
  };
  mat.customProgramCacheKey = () => "velix-printable";
  if (doubleSide) mat.side = THREE.DoubleSide;
  mat.needsUpdate = true;
}
