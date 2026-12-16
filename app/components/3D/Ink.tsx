"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

// Orthographic depth is linear. Opposite taps cancel on slopes, leaving a fine
// ink line at silhouettes and where one part overlaps another.
const fragmentShader = `
  varying vec2 uvScreen;
  uniform sampler2D colour;
  uniform sampler2D depth;
  uniform vec2 pixel;
  uniform float range;

  float crease(vec2 offset, float z) {
    float a = texture2D(depth, uvScreen + offset).r - z;
    float b = texture2D(depth, uvScreen - offset).r - z;
    return smoothstep(0.006, 0.087, abs(a + b) * range);
  }

  void main() {
    vec3 base = texture2D(colour, uvScreen).rgb;
    float z = texture2D(depth, uvScreen).r;
    float edge = crease(vec2(pixel.x, 0.), z) + crease(vec2(0., pixel.y), z);
    // Keep the curved paper backdrop free of contour lines.
    edge *= 1. - smoothstep(14.7, 15.3, z * range);
    vec3 ink = vec3(.012, .007, .006) + base * .045;
    gl_FragColor = vec4(mix(base, ink, .86 * min(1., edge * .75)), 1.);
    #include <colorspace_fragment>
  }
`;

function makePass(lowPower: boolean, range: number) {
  const target = new THREE.WebGLRenderTarget(1, 1, {
    depthTexture: new THREE.DepthTexture(1, 1),
    colorSpace: THREE.SRGBColorSpace,
    samples: lowPower ? 0 : 4,
  });
  const material = new THREE.ShaderMaterial({
    uniforms: {
      colour: { value: target.texture },
      depth: { value: target.depthTexture },
      pixel: { value: new THREE.Vector2() },
      range: { value: range },
    },
    vertexShader: `
      varying vec2 uvScreen;
      void main() {
        uvScreen = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });
  const quad = new FullScreenQuad(material);
  return { target, material, quad };
}

export function Ink({ lowPower }: { lowPower: boolean }) {
  const range = useThree(({ camera }) => camera.far - camera.near);
  const { target, material, quad } = useMemo(() => makePass(lowPower, range), [lowPower, range]);
  useEffect(() => () => {
    target.dispose();
    material.dispose();
    quad.dispose();
  }, [target, material, quad]);

  useFrame(({ gl, scene, camera, size }) => {
    target.setSize(gl.domElement.width, gl.domElement.height);
    material.uniforms.pixel.value.set(0.8 / size.width, 0.8 / size.height);
    gl.setRenderTarget(target);
    gl.render(scene, camera);
    gl.setRenderTarget(null);
    quad.render(gl);
  }, 1);
  return null;
}
