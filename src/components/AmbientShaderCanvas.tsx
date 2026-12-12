import { useEffect, useRef } from 'react';
import type { ThemeName } from '@/domain/types';

export interface AmbientShaderCanvasProps {
  theme: ThemeName;
  enabled?: boolean;
}

type Rgb = readonly [number, number, number];

const PALETTES: Record<ThemeName, readonly [Rgb, Rgb, Rgb]> = {
  'kanso-light': [
    [0.961, 0.969, 0.984], // #F5F7FB
    [0.863, 0.922, 0.98], // #DCEBFA
    [0.929, 0.906, 0.863], // #EDE7DC
  ],
  'mono-dark': [
    [0.02, 0.027, 0.051], // #05070D
    [0.059, 0.114, 0.212], // #0F1D36
    [0.071, 0.169, 0.231], // #122B3B
  ],
  'apple-warm': [
    [0.98, 0.957, 0.922], // #FAF4EB
    [0.949, 0.839, 0.773], // #F2D6C5
    [0.91, 0.875, 0.808], // #E8DFCE
  ],
  'apple-emerald': [
    [0.945, 0.969, 0.957], // #F1F7F4
    [0.827, 0.91, 0.875], // #D3E8DF
    [0.902, 0.925, 0.91], // #E6ECE8
  ],
};

const FALLBACK_BG: Record<ThemeName, string> = {
  'kanso-light':
    'radial-gradient(82% 72% at 16% 12%,#DCEBFA 0%,transparent 65%),radial-gradient(76% 68% at 86% 84%,#EDE7DC 0%,transparent 68%),#F5F7FB',
  'mono-dark':
    'radial-gradient(82% 72% at 16% 12%,#0F1D36 0%,transparent 65%),radial-gradient(76% 68% at 86% 84%,#122B3B 0%,transparent 68%),#05070D',
  'apple-warm':
    'radial-gradient(82% 72% at 16% 12%,#F2D6C5 0%,transparent 65%),radial-gradient(76% 68% at 86% 84%,#E8DFCE 0%,transparent 68%),#FAF4EB',
  'apple-emerald':
    'radial-gradient(82% 72% at 16% 12%,#D3E8DF 0%,transparent 65%),radial-gradient(76% 68% at 86% 84%,#E6ECE8 0%,transparent 68%),#F1F7F4',
};

const VERT = `#version 300 es
out vec2 vUv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  vUv=p;
  gl_Position=vec4(p*2.0-1.0,0.0,1.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 fragColor;
uniform float u_t;
uniform vec2 u_res,u_m;
uniform vec3 u_c0,u_c1,u_c2;

float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p),u=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p){
  float v=0.0,a=0.55;
  mat2 r=mat2(0.8,0.6,-0.6,0.8);
  for(int i=0;i<3;i++){v+=a*noise(p);p=r*p*1.9+vec2(1.7,9.2);a*=0.45;}
  return v;
}
void main(){
  float asp=u_res.x/max(u_res.y,1.0);
  vec2 p=(vUv-0.5)*vec2(asp,1.0)+(u_m-0.5)*0.07;
  float t=u_t*0.085;
  vec2 q=vec2(fbm(p*1.12+vec2(t,t*0.58)),fbm(p*1.12+vec2(-t*0.65,t*0.42)+3.1));
  float f=fbm(p*1.32+q*1.12+vec2(t*0.28,-t*0.24));
  float w1=smoothstep(0.18,0.86,f+0.15*sin(p.x*1.35+t));
  float w2=smoothstep(0.22,0.88,q.x*0.62+q.y*0.38);
  vec3 c=mix(u_c0,u_c1,w1*0.76);
  c=mix(c,u_c2,w2*0.64);
  float silk=smoothstep(0.46,0.78,sin((p.x+p.y+f*1.15)*2.3-t)*0.5+0.5);
  c=mix(c,max(u_c0,u_c1),silk*0.12);
  fragColor=vec4(c,1.0);
}`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export function AmbientShaderCanvas({
  theme,
  enabled = true,
}: AmbientShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef<ThemeName>(theme);
  const renderOneRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    renderOneRef.current?.();
  }, [theme]);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) {
      canvas.style.opacity = '0';
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = vs && fs ? gl.createProgram() : null;
    if (!vs || !fs || !prog) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      canvas.style.opacity = '0';
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      canvas.style.opacity = '0';
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.useProgram(prog);
    canvas.style.opacity = '1';

    const uT = gl.getUniformLocation(prog, 'u_t');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uM = gl.getUniformLocation(prog, 'u_m');
    const uC0 = gl.getUniformLocation(prog, 'u_c0');
    const uC1 = gl.getUniformLocation(prog, 'u_c1');
    const uC2 = gl.getUniformLocation(prog, 'u_c2');

    const init = PALETTES[themeRef.current] ?? PALETTES['kanso-light'];
    const cur: [[number, number, number], [number, number, number], [number, number, number]] = [
      [init[0][0], init[0][1], init[0][2]],
      [init[1][0], init[1][1], init[1][2]],
      [init[2][0], init[2][1], init[2][2]],
    ];

    let mx = 0.5;
    let my = 0.5;
    let tx = 0.5;
    let ty = 0.5;
    let elapsed = 4.2;
    let lastNow = 0;
    let raf = 0;
    let lost = false;

    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let reduced = mq?.matches ?? false;

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.5;
      const w = Math.max(1, Math.round(window.innerWidth * scale));
      const h = Math.max(1, Math.round(window.innerHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const draw = (snapPalette: boolean) => {
      if (lost) return;
      const target = PALETTES[themeRef.current] ?? PALETTES['kanso-light'];
      const k = snapPalette ? 1 : 0.06;
      for (let i = 0 as 0 | 1 | 2; i < 3; i = (i + 1) as 0 | 1 | 2) {
        const c = cur[i];
        const t = target[i];
        c[0] += (t[0] - c[0]) * k;
        c[1] += (t[1] - c[1]) * k;
        c[2] += (t[2] - c[2]) * k;
      }
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      gl.uniform1f(uT, elapsed);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uM, mx, my);
      gl.uniform3fv(uC0, cur[0]);
      gl.uniform3fv(uC1, cur[1]);
      gl.uniform3fv(uC2, cur[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const stop = () => {
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = 0;
      }
      lastNow = 0;
    };

    const tick = (now: number) => {
      if (document.hidden || reduced || lost) {
        raf = 0;
        return;
      }
      if (lastNow) elapsed += Math.min(0.05, (now - lastNow) * 0.001);
      lastNow = now;
      draw(false);
      raf = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (lost) return;
      if (reduced) {
        stop();
        draw(true);
        return;
      }
      if (!document.hidden && !raf) {
        lastNow = 0;
        raf = window.requestAnimationFrame(tick);
      }
    };

    renderOneRef.current = () => {
      if (reduced && !lost) draw(true);
    };

    const onResize = () => {
      resize();
      if (reduced) draw(true);
    };
    const onPointer = (e: PointerEvent) => {
      if (reduced) return;
      tx = e.clientX / Math.max(window.innerWidth, 1);
      ty = 1 - e.clientY / Math.max(window.innerHeight, 1);
    };
    const onVis = () => {
      if (document.hidden) stop();
      else start();
    };
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      start();
    };
    const onLost = (e: Event) => {
      e.preventDefault();
      lost = true;
      stop();
      canvas.style.opacity = '0';
    };

    resize();
    draw(true);
    start();

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', onVis);
    canvas.addEventListener('webglcontextlost', onLost);
    mq?.addEventListener?.('change', onMotion);

    return () => {
      renderOneRef.current = null;
      stop();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      mq?.removeEventListener?.('change', onMotion);
      gl.bindVertexArray(null);
      if (vao) gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [enabled]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{ background: FALLBACK_BG[theme] ?? FALLBACK_BG['kanso-light'] }}
    >
      {enabled && (
        <canvas
          ref={canvasRef}
          className="h-full w-full block transition-opacity duration-300"
        />
      )}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none fixed"
      >
        <defs>
          <filter id="liquid-glass-refract" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.014"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
}
