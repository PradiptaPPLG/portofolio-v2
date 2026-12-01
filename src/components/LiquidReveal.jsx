import React, { useEffect, useRef, useState } from 'react';

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 v_uv;

  uniform sampler2D u_texBase;
  uniform sampler2D u_texReveal;
  uniform vec2 u_resolution;
  uniform vec2 u_texBaseSize;
  uniform vec2 u_texRevealSize;
  uniform float u_time;
  uniform float u_revealStrength;

  // 16-point fluid trail: xy = normalized pos, z = energy/radius
  uniform vec3 u_trail[16];

  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
          dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
      mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
          dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  // Object-fit: cover & object-position: center bottom UV calculation
  vec2 getCoverUV(vec2 uv, vec2 res, vec2 texSize) {
    float resAspect = res.x / max(res.y, 1.0);
    float texAspect = texSize.x / max(texSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (resAspect > texAspect) {
      scale.y = texAspect / resAspect;
      return vec2(uv.x, 1.0 - (1.0 - uv.y) * scale.y);
    } else {
      scale.x = resAspect / texAspect;
      return vec2((uv.x - 0.5) * scale.x + 0.5, uv.y);
    }
  }

  void main() {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2(v_uv.x * aspect, v_uv.y);

    // 1. Domain-warped fluid coordinate space (creates sweeping water-splash arcs & islands)
    vec2 q = vec2(
      fbm(p * 3.1 + vec2(0.0, 0.0) + u_time * 0.18),
      fbm(p * 3.1 + vec2(5.2, 1.3) - u_time * 0.15)
    );
    vec2 r = vec2(
      fbm(p * 3.6 + 2.2 * q + vec2(1.7, 9.2) + u_time * 0.22),
      fbm(p * 3.6 + 2.2 * q + vec2(8.3, 2.8) - u_time * 0.19)
    );
    float fluidPattern = fbm(p * 2.8 + 2.4 * r);
    // Normalize roughly from [-0.6..0.6] to [0..1]
    float splashNoise = clamp(fluidPattern * 0.85 + 0.5, 0.0, 1.0);

    // 2. Smooth trail energy envelope around cursor path
    float energy = 0.0;
    for (int i = 0; i < 16; i++) {
      vec3 pt = u_trail[i];
      if (pt.z > 0.001) {
        vec2 c = vec2(pt.x * aspect, pt.y);
        // Warp distance slightly with q so the splash area itself isn't a round circle
        float dist = length((p - c) + q * 0.11);
        float falloff = 1.0 - smoothstep(0.0, pt.z, dist);
        energy = max(energy, falloff);
      }
    }

    // 3. Combine trail energy with domain-warped splash pattern
    // Near cursor, energy is high, but troughs in splashNoise still carve out original face islands!
    // Slightly further out, peaks in splashNoise create detached splash arcs & droplets!
    float field = energy * 0.62 + splashNoise * 0.56 * smoothstep(0.02, 0.25, energy);

    // Razor-sharp water-splash threshold cut
    float threshold = 0.63;
    float mask = smoothstep(threshold - 0.004, threshold + 0.004, field);
    mask *= step(0.02, u_revealStrength);

    vec2 uvBase = getCoverUV(v_uv, u_resolution, u_texBaseSize);
    vec2 uvReveal = getCoverUV(v_uv, u_resolution, u_texRevealSize);

    vec4 baseCol = texture2D(u_texBase, clamp(uvBase, 0.0, 1.0));
    vec4 revealCol = texture2D(u_texReveal, clamp(uvReveal, 0.0, 1.0));

    gl_FragColor = mix(baseCol, revealCol, mask);
  }
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error('Shader compile error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidReveal({
  baseSrc = '/assets/transisi01.webp',
  revealSrc = '/assets/transisi02.webp',
  className = '',
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [isMobileOrTouch, setIsMobileOrTouch] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)')?.matches;
  });

  useEffect(() => {
    const check = () => {
      setIsMobileOrTouch(window.innerWidth <= 1024 || window.matchMedia?.('(pointer: coarse)')?.matches);
    };
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  const pointerRef = useRef({
    x: 0.5,
    y: 0.5,
    active: false,
    strength: 0,
  });

  useEffect(() => {
    if (isMobileOrTouch) return;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });

    if (!gl) {
      setWebglFailed(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglFailed(true);
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      setWebglFailed(true);
      return;
    }
    gl.useProgram(program);

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTexBase = gl.getUniformLocation(program, 'u_texBase');
    const uTexReveal = gl.getUniformLocation(program, 'u_texReveal');
    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTexBaseSize = gl.getUniformLocation(program, 'u_texBaseSize');
    const uTexRevealSize = gl.getUniformLocation(program, 'u_texRevealSize');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRevealStrength = gl.getUniformLocation(program, 'u_revealStrength');
    const uTrail = gl.getUniformLocation(program, 'u_trail');

    const texSizes = {
      base: [500, 714],
      reveal: [500, 714],
    };
    let loadedCount = 0;

    const loadTexture = (src, unit, key) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([0, 0, 0, 0])
      );

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        texSizes[key] = [img.naturalWidth || 500, img.naturalHeight || 714];
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        loadedCount++;
      };
      img.src = src;
      return tex;
    };

    const tex0 = loadTexture(baseSrc, 0, 'base');
    const tex1 = loadTexture(revealSrc, 1, 'reveal');
    gl.uniform1i(uTexBase, 0);
    gl.uniform1i(uTexReveal, 1);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // 16-point fluid trail
    const TRAIL_COUNT = 16;
    const trail = Array.from({ length: TRAIL_COUNT }, () => ({
      x: 0.5,
      y: 0.5,
      r: 0,
    }));
    const trailArray = new Float32Array(TRAIL_COUNT * 3);

    let rafId;
    const startTime = performance.now();

    const render = (now) => {
      const elapsed = (now - startTime) * 0.001;
      const ptr = pointerRef.current;

      const targetStrength = ptr.active ? 1.0 : 0.0;
      ptr.strength += (targetStrength - ptr.strength) * (ptr.active ? 0.14 : 0.09);

      // Head follows cursor
      trail[0].x += (ptr.x - trail[0].x) * 0.24;
      trail[0].y += (ptr.y - trail[0].y) * 0.24;
      const baseRadius = 0.42 * ptr.strength;
      trail[0].r = baseRadius;

      // Trailing nodes create elongated fluid splash wakes
      for (let i = 1; i < TRAIL_COUNT; i++) {
        const prev = trail[i - 1];
        const curr = trail[i];
        const followSpeed = 0.28 - i * 0.01;
        curr.x += (prev.x - curr.x) * followSpeed;
        curr.y += (prev.y - curr.y) * followSpeed;
        const taper = 1.0 - i / (TRAIL_COUNT + 1);
        curr.r = baseRadius * taper;
      }

      for (let i = 0; i < TRAIL_COUNT; i++) {
        trailArray[i * 3] = trail[i].x;
        trailArray[i * 3 + 1] = trail[i].y;
        trailArray[i * 3 + 2] = trail[i].r;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (loadedCount > 0) {
        gl.uniform2f(uResolution, canvas.width, canvas.height);
        gl.uniform2f(uTexBaseSize, texSizes.base[0], texSizes.base[1]);
        gl.uniform2f(uTexRevealSize, texSizes.reveal[0], texSizes.reveal[1]);
        gl.uniform1f(uTime, elapsed);
        gl.uniform1f(uRevealStrength, ptr.strength);
        gl.uniform3fv(uTrail, trailArray);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteTexture(tex0);
      gl.deleteTexture(tex1);
      gl.deleteBuffer(posBuf);
      gl.deleteProgram(program);
    };
  }, [baseSrc, revealSrc, isMobileOrTouch]);

  const updatePointer = (clientX, clientY) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerRef.current.x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    pointerRef.current.y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  };

  if (isMobileOrTouch || webglFailed) {
    return (
      <div className={`spotlight-reveal-container ${className}`}>
        <img
          src={baseSrc}
          alt="Pradipta Endra Maulana"
          className="spotlight-base"
          draggable={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center bottom',
            display: 'block',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`spotlight-reveal-container ${className}`}
      onMouseEnter={(e) => {
        updatePointer(e.clientX, e.clientY);
        pointerRef.current.active = true;
      }}
      onMouseMove={(e) => {
        updatePointer(e.clientX, e.clientY);
        pointerRef.current.active = true;
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      onTouchStart={(e) => {
        if (e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          pointerRef.current.active = true;
        }
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) {
          updatePointer(e.touches[0].clientX, e.touches[0].clientY);
          pointerRef.current.active = true;
        }
      }}
      onTouchEnd={() => {
        pointerRef.current.active = false;
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
