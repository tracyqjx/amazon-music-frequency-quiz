import { useEffect, useRef } from "react";

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_settle;
uniform vec3 u_peak0; // x=angle rad, y=strength, z=unused
uniform vec3 u_peak1;
uniform vec3 u_peak2;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.05 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

float angDist(float a, float b) {
  float d = mod(a - b + 3.14159265, 6.2831853) - 3.14159265;
  return abs(d);
}

float bloomAt(float ang, float r, vec3 peak, float n, float t, float phase) {
  float str = peak.y;
  if (str < 0.01) return 0.0;

  // Soft angular sway — bloom gently drifts toward the name
  float sway = sin(t * 0.55 + phase) * 0.1 * str;
  float gate = exp(-pow(angDist(ang, peak.x + sway) / mix(0.95, 0.52, str), 1.55));

  // Slow radial breathe — mist expands / contracts (clear inhale/exhale)
  float pulse = 0.42 + sin(t * 0.75 + phase * 0.5) * 0.09;
  float width = 0.28 + str * 0.18 + sin(t * 0.5 + phase) * 0.07;

  float fromHub = smoothstep(0.16, 0.38, r);
  float outerFade = smoothstep(1.02, 0.56, r);
  float rim = exp(-pow((r - pulse) / width, 1.35));
  float fill = exp(-pow(max(pulse - r, 0.0) / 0.24, 1.8)) * 0.9;

  float radial = fromHub * outerFade * max(rim, fill);
  return gate * str * radial * (0.68 + n * 0.42);
}

void main() {
  vec2 uv = (v_uv * 2.0 - 1.0);
  uv.x *= u_res.x / u_res.y;

  float r = length(uv);
  float ang = atan(uv.x, uv.y);
  float t = u_time;

  // Seamless polar noise — cos/sin avoids atan branch-cut seam on -Y
  vec2 ring = vec2(cos(ang), sin(ang));
  vec2 polar = ring * (1.15 + r * 1.65) + vec2(r * 2.1, r * 0.4);
  float n = fbm(polar + vec2(t * 0.045, t * 0.032));
  float n2 = fbm(polar * 1.45 + ring * 0.35 - vec2(t * 0.038, t * 0.02));

  // Layered breathe — clear inhale / exhale on brightness + reach
  float breathe =
    0.82 +
    sin(t * 0.7) * 0.2 +
    sin(t * 0.35 + 1.2) * 0.1;
  breathe = mix(0.88, breathe, u_settle);

  float i0 = bloomAt(ang, r, u_peak0, n, t, 0.0);
  float i1 = bloomAt(ang, r, u_peak1, n2, t, 2.1) * 0.9;
  float i2 = bloomAt(ang, r, u_peak2, n, t, 4.0) * 0.9;
  float intensity = (i0 + i1 + i2) * breathe;
  intensity = clamp(intensity, 0.0, 0.95);

  // Soft top sheen — breathes with the bloom
  float sheenAng = angDist(ang, -0.35 + sin(t * 0.25) * 0.08);
  float sheen = exp(-pow(sheenAng / 0.55, 2.0))
    * smoothstep(0.7, 0.86, r)
    * smoothstep(1.0, 0.9, r)
    * (0.12 + sin(t * 0.7) * 0.1);

  // Tone range — slowly shifts within cyan family
  vec3 deep = vec3(0.05, 0.55, 0.62);
  vec3 teal = vec3(0.145, 0.82, 0.855);
  vec3 aqua = vec3(0.25, 0.9, 0.92);
  vec3 mint = vec3(0.55, 0.95, 0.86);
  vec3 pale = vec3(0.78, 0.98, 0.94);

  float toneShift = sin(t * 0.28) * 0.08;
  float tone = clamp(n * 0.5 + n2 * 0.35 + i0 * 0.3 + toneShift, 0.0, 1.0);
  vec3 col = mix(deep, teal, smoothstep(0.0, 0.35, tone));
  col = mix(col, aqua, smoothstep(0.25, 0.55, tone));
  col = mix(col, mint, smoothstep(0.45, 0.75, tone));
  col = mix(col, pale, smoothstep(0.7, 1.0, tone) * intensity);

  col.g += (n2 - 0.5) * 0.05 + sin(t * 0.4) * 0.015;
  col.b += (n - 0.5) * 0.04;

  float alpha = intensity + sheen;
  // Circular fade only — square edgeFade was causing a harsh vertical seam
  float edgeFade = 1.0 - smoothstep(0.95, 1.12, length(uv));
  alpha *= edgeFade;
  alpha += (hash(gl_FragCoord.xy + fract(t) * 40.0) - 0.5) * 0.005;

  gl_FragColor = vec4(col * alpha, alpha);
}
`;

function createShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) || "Shader compile failed");
  }
  return shader;
}

/**
 * Soft multi-peak vinyl glow — only blooms toward leaned archetypes.
 */
export default function FlowGlowWebGL({ size, peaks = [], settled }) {
  const canvasRef = useRef(null);
  const peaksRef = useRef(peaks);
  const settledRef = useRef(settled);
  peaksRef.current = peaks;
  settledRef.current = settled;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true
    });
    if (!gl) return;

    gl.clearColor(0, 0, 0, 0);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * 1.32 * dpr);
    canvas.width = px;
    canvas.height = px;
    gl.viewport(0, 0, px, px);

    const vs = createShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = createShader(gl, gl.FRAGMENT_SHADER, FRAG);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uSettle = gl.getUniformLocation(program, "u_settle");
    const uPeak0 = gl.getUniformLocation(program, "u_peak0");
    const uPeak1 = gl.getUniformLocation(program, "u_peak1");
    const uPeak2 = gl.getUniformLocation(program, "u_peak2");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    let raf = 0;
    const start = performance.now();

    function pack(list, i) {
      const p = list[i];
      if (!p) return [0, 0, 0];
      return [(p.angle * Math.PI) / 180, p.intensity, 0];
    }

    function frame(now) {
      const t = (now - start) / 1000;
      const list = peaksRef.current || [];
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uSettle, settledRef.current ? 1 : 0.4);
      gl.uniform3fv(uPeak0, new Float32Array(pack(list, 0)));
      gl.uniform3fv(uPeak1, new Float32Array(pack(list, 1)));
      gl.uniform3fv(uPeak2, new Float32Array(pack(list, 2)));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      raf = requestAnimationFrame(frame);
    }

    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      gl.deleteBuffer(buf);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [size]);

  return <canvas ref={canvasRef} className="flow-glow-canvas" aria-hidden="true" />;
}
