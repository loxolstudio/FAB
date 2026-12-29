import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * The hero's dirty window: the house photo sits behind fogged, water-spotted glass, and a
 * squeegee pass (automatic on load, then the visitor's pointer) wipes it clear.
 * Draws only while something changes, so an idle page costs nothing.
 */

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// Adds one squeegee stroke (a capsule from uA to uB) to the wiped-area mask.
const WIPE_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uA;
uniform vec2 uB;
uniform float uRadius;
uniform float uAspect;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float prev = texture2D(uPrev, vUv).r;
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 a = vec2(uA.x * uAspect, uA.y);
  vec2 b = vec2(uB.x * uAspect, uB.y);
  vec2 ab = b - a;
  float h = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-6), 0.0, 1.0);
  float d = length(p - a - ab * h);
  // A slightly ragged edge, like a rubber blade leaving a wet line.
  float ragged = uRadius * (0.94 + 0.06 * hash(floor(vUv * 220.0)));
  float stroke = 1.0 - smoothstep(ragged * 0.82, ragged, d);
  gl_FragColor = vec4(vec3(max(prev, stroke)), 1.0);
}`;

const GLASS_FRAG = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uPhoto;
uniform sampler2D uMask;
uniform float uAspect;
uniform float uPhotoAspect;
uniform vec2 uTilt;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + 17.31));
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

// Photo UV that fills the pane like object-fit: cover, pushed back a touch for parallax.
vec2 coverUv(vec2 uv) {
  vec2 s = uAspect > uPhotoAspect
    ? vec2(1.0, uPhotoAspect / uAspect)
    : vec2(uAspect / uPhotoAspect, 1.0);
  return (uv - 0.5) * s * 0.965 + 0.5 + uTilt * 0.012;
}

// One layer of beaded water: returns xy = lens offset, z = coverage.
vec3 beads(vec2 p, float scale, float density) {
  vec2 g = p * scale;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  vec2 rnd = hash2(id);
  if (rnd.x > density) return vec3(0.0);
  vec2 c = (hash2(id + 4.7) - 0.5) * 0.5;
  float r = 0.1 + 0.2 * rnd.y;
  vec2 q = f - c;
  q.y *= 0.82;
  float d = length(q);
  float cover = smoothstep(r, r * 0.72, d);
  return vec3(q / r, cover);
}

void main() {
  vec2 p = vec2(vUv.x * uAspect, vUv.y);
  vec2 puv = coverUv(vUv);
  vec3 sharp = texture2D(uPhoto, puv).rgb;

  // Soft blur behind the dirt: a few wide mip taps.
  vec3 blur = vec3(0.0);
  for (int i = 0; i < 6; i++) {
    float ang = float(i) * 1.0472;
    blur += texture2D(uPhoto, puv + vec2(cos(ang), sin(ang)) * 0.012, 4.5).rgb;
  }
  blur /= 6.0;

  // Dried drip streaks, cloudy film and hard-water speckle. Fixed to the glass, not the photo.
  float streaks = fbm(vec2(p.x * 26.0, p.y * 1.6));
  float film = fbm(p * 3.2 + 8.0);
  float speck = smoothstep(0.86, 0.98, noise(p * 150.0)) * 0.7;
  float grime = clamp(0.42 + 0.26 * film + 0.2 * streaks, 0.0, 1.0);
  vec3 filmColor = vec3(0.78, 0.79, 0.74);
  vec3 dirty = mix(blur, filmColor, grime);
  dirty *= 1.0 - 0.14 * speck;
  dirty *= 0.92 - 0.1 * smoothstep(0.45, 0.8, streaks);

  // Water beads sit on the dirty glass and show a tiny upside-down view of the house.
  vec3 b1 = beads(p, 16.0, 0.34);
  vec3 b2 = beads(p + 3.3, 34.0, 0.28);
  vec3 b = b1.z > b2.z ? b1 : b2;
  vec3 beadColor = texture2D(uPhoto, puv - b.xy * 0.035, 1.5).rgb;
  beadColor = beadColor * 0.9 + 0.22 * smoothstep(0.35, 0.9, -b.y - b.x * 0.4);
  dirty = mix(dirty, beadColor, b.z * 0.9);
  dirty *= 1.0 - 0.25 * b.z * smoothstep(0.55, 1.0, length(b.xy));

  float m = texture2D(uMask, vUv).r;
  float clean = smoothstep(0.3, 0.7, m);
  vec3 col = mix(dirty, sharp, clean);
  // The wet line the blade leaves at the edge of each pass.
  float edge = smoothstep(0.05, 0.5, m) * (1.0 - smoothstep(0.5, 0.95, m));
  col += edge * 0.16;

  gl_FragColor = vec4(col, 1.0);
}`;

type Point = { x: number; y: number };
type Stroke = { a: Point; b: Point };

const BRUSH_RADIUS = 0.105;
const INTRO_SECONDS = 2.6;

// The automatic first pass: an S-shaped sweep down the pane that leaves the edges dirty.
function introPoint(t: number): Point {
  return {
    x: 0.5 + 0.38 * Math.sin(t * Math.PI * 5),
    y: 0.93 - 0.66 * t,
  };
}

type GlassPaneProps = {
  photoUrl: string;
  /** Looping clip shown behind the glass once it can play; the photo covers until then. */
  videoUrl: string;
  /** The visitor stopped the clip with the pause button. */
  paused: boolean;
};

export default function GlassPane({ photoUrl, videoUrl, paused }: GlassPaneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pausedRef = useRef(paused);
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    pausedRef.current = paused;
    const video = videoRef.current;
    if (!video) return;
    if (paused) video.pause();
    else {
      void video.play().catch(() => {});
      wake.current();
    }
  }, [paused]);

  useEffect(() => {
    const host = wrap.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the plain photo underneath stays.
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const canvas = renderer.domElement;
    canvas.className = "absolute inset-0 size-full opacity-0 transition-opacity duration-700";
    host.appendChild(canvas);

    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new THREE.PlaneGeometry(2, 2);
    const targetOptions = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    let read = new THREE.WebGLRenderTarget(4, 4, targetOptions);
    let write = new THREE.WebGLRenderTarget(4, 4, targetOptions);

    const wipeMaterial = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: WIPE_FRAG,
      uniforms: {
        uPrev: { value: null },
        uA: { value: new THREE.Vector2() },
        uB: { value: new THREE.Vector2() },
        uRadius: { value: BRUSH_RADIUS },
        uAspect: { value: 1 },
      },
    });
    const glassMaterial = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: GLASS_FRAG,
      uniforms: {
        uPhoto: { value: null },
        uMask: { value: null },
        uAspect: { value: 1 },
        uPhotoAspect: { value: 16 / 9 },
        uTilt: { value: new THREE.Vector2() },
      },
    });
    const wipeScene = new THREE.Scene();
    wipeScene.add(new THREE.Mesh(quad, wipeMaterial));
    const glassScene = new THREE.Scene();
    glassScene.add(new THREE.Mesh(quad, glassMaterial));

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const strokes: Stroke[] = [];
    const tilt = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let last: (Point & { time: number }) | null = null;
    let introStart: number | null = null;
    let introAt = 0;
    let ready = false;
    let visible = true;
    let dirty = true;
    let frame = 0;
    let disposed = false;
    let videoTexture: THREE.VideoTexture | null = null;
    let photoTexture: THREE.Texture | null = null;

    const applyStroke = (stroke: Stroke) => {
      const uniforms = wipeMaterial.uniforms;
      uniforms["uPrev"]!.value = read.texture;
      (uniforms["uA"]!.value as THREE.Vector2).set(stroke.a.x, stroke.a.y);
      (uniforms["uB"]!.value as THREE.Vector2).set(stroke.b.x, stroke.b.y);
      renderer.setRenderTarget(write);
      renderer.render(wipeScene, camera);
      [read, write] = [write, read];
    };

    const sweepIntroTo = (t: number) => {
      const steps = Math.max(1, Math.ceil((t - introAt) * 90));
      for (let i = 1; i <= steps; i++) {
        const next = introAt + ((t - introAt) * i) / steps;
        strokes.push({ a: introPoint(introAt + ((t - introAt) * (i - 1)) / steps), b: introPoint(next) });
      }
      introAt = t;
    };

    const draw = (now: number) => {
      frame = 0;
      if (disposed || !ready || !visible) return;

      if (introAt < 1) {
        if (reduced) {
          sweepIntroTo(1);
        } else {
          introStart ??= now;
          const linear = Math.min(1, (now - introStart) / (INTRO_SECONDS * 1000));
          sweepIntroTo(linear * linear * (3 - 2 * linear));
        }
        dirty = true;
      }

      for (const stroke of strokes) applyStroke(stroke);
      if (strokes.length > 0) dirty = true;
      strokes.length = 0;

      const dx = tilt.targetX - tilt.x;
      const dy = tilt.targetY - tilt.y;
      if (Math.abs(dx) + Math.abs(dy) > 0.002) {
        tilt.x += dx * 0.08;
        tilt.y += dy * 0.08;
        dirty = true;
      }

      const video = videoRef.current;
      if (videoTexture && video && !video.paused) dirty = true;

      if (dirty) {
        const uniforms = glassMaterial.uniforms;
        uniforms["uMask"]!.value = read.texture;
        (uniforms["uTilt"]!.value as THREE.Vector2).set(tilt.x, tilt.y);
        renderer.setRenderTarget(null);
        renderer.render(glassScene, camera);
        dirty = false;
        if (!host.dataset["glassReady"]) {
          host.dataset["glassReady"] = "true";
          canvas.classList.remove("opacity-0");
        }
        schedule(); // Keep going until a frame changes nothing.
      }
    };
    const schedule = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width === 0 || height === 0) return;
      const aspect = width / height;
      renderer.setSize(width, height, false);
      wipeMaterial.uniforms["uAspect"]!.value = aspect;
      glassMaterial.uniforms["uAspect"]!.value = aspect;
      // Mask keeps the pane's shape; growing it copies nothing, so replay the intro instantly.
      const maskHeight = 384;
      const maskWidth = Math.max(64, Math.round(maskHeight * Math.min(aspect, 3)));
      if (read.width !== maskWidth) {
        read.setSize(maskWidth, maskHeight);
        write.setSize(maskWidth, maskHeight);
        renderer.setRenderTarget(read);
        renderer.clear();
        if (introAt > 0) {
          const reached = introAt;
          introAt = 0;
          sweepIntroTo(reached);
        }
      }
      dirty = true;
      schedule();
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) {
        last = null;
        return;
      }
      const now = performance.now();
      const from = last && now - last.time < 160 ? last : { x, y };
      strokes.push({ a: { x: from.x, y: from.y }, b: { x, y } });
      last = { x, y, time: now };
      if (event.pointerType === "mouse" && !reduced) {
        tilt.targetX = x * 2 - 1;
        tilt.targetY = y * 2 - 1;
      }
      schedule();
    };
    const onPointerEnd = () => {
      last = null;
    };

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
      const video = videoRef.current;
      if (video) {
        if (visible && !pausedRef.current) void video.play().catch(() => {});
        else video.pause();
      }
      if (visible) schedule();
    });
    observer.observe(host);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });

    wake.current = schedule;

    // The moving clip takes over from the photo once it is playing. Skipped for reduced motion.
    if (!reduced) {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = "auto";
      video.crossOrigin = "anonymous";
      video.src = videoUrl;
      videoRef.current = video;
      video.addEventListener(
        "playing",
        () => {
          if (disposed) return;
          const texture = new THREE.VideoTexture(video);
          texture.colorSpace = THREE.NoColorSpace;
          texture.generateMipmaps = true;
          texture.minFilter = THREE.LinearMipmapLinearFilter;
          texture.magFilter = THREE.LinearFilter;
          videoTexture = texture;
          glassMaterial.uniforms["uPhoto"]!.value = texture;
          glassMaterial.uniforms["uPhotoAspect"]!.value = video.videoWidth / video.videoHeight;
          host.dataset["glassVideo"] = "true";
          ready = true;
          resize();
        },
        { once: true },
      );
      if (!pausedRef.current) void video.play().catch(() => {});
    }

    const loader = new THREE.TextureLoader();
    loader.load(
      photoUrl,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.NoColorSpace;
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        photoTexture = texture;
        if (!videoTexture) {
          const image = texture.image as { width: number; height: number };
          glassMaterial.uniforms["uPhoto"]!.value = texture;
          glassMaterial.uniforms["uPhotoAspect"]!.value = image.width / image.height;
        }
        ready = true;
        resize();
      },
      undefined,
      () => {
        canvas.remove(); // Photo failed to load for WebGL: leave the plain image.
      },
    );

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      photoTexture?.dispose();
      videoTexture?.dispose();
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.removeAttribute("src");
        video.load();
        videoRef.current = null;
      }
      delete host.dataset["glassVideo"];
      read.dispose();
      write.dispose();
      quad.dispose();
      wipeMaterial.dispose();
      glassMaterial.dispose();
      renderer.dispose();
      canvas.remove();
      delete host.dataset["glassReady"];
    };
  }, [photoUrl, videoUrl]);

  return <div ref={wrap} aria-hidden="true" className="absolute inset-0" />;
}
