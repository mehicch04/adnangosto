import {
  CanvasTexture,
  Color,
  DataTexture,
  Fog,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Texture,
  Vector3,
  Vector4,
  WebGLRenderer,
} from "three";
import type { MeshPhysicalMaterialParameters } from "three";
import { lathe } from "@/lib/shop/geometry";
import type { Part } from "@/lib/shop/geometry";
import { light } from "@/lib/shop/light";
import { shapes } from "@/lib/shop/shapes";
import type { Point, Shape } from "@/lib/shop/shapes";

export type StageOptions = {
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  items: string[];
  start: number;
  calm: boolean;
  font: string;
  signal: AbortSignal;
  onIndex: (index: number) => void;
  onOpen: () => void;
  onLive: (on: boolean) => void;
};

export type Stage = {
  turn: (by: number) => void;
  enter: () => void;
  watch: (on: boolean) => void;
  dispose: () => void;
};

type Spring = { x: number; v: number };

const { PI, abs, cos, exp, hypot, max, min, round, sign, sin, sqrt, tan } = Math;
const TAU = 2 * PI;
const PAPER = "#f3f3f1";
const PODIUM = 0.15;
const PODIUM_RADIUS = 0.66;
const PACE = 7.4;
const REST = 14;

const clamp = (x: number, a = 0, b = 1) => min(b, max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const pause = () => new Promise<void>((done) => setTimeout(done, 0));
const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));

function spring(s: Spring, to: number, pace: number, dt: number) {
  const fade = exp(-pace * dt);
  const away = s.x - to;
  const push = (s.v + pace * away) * dt;
  s.v = (s.v - pace * push) * fade;
  s.x = to + (away + push) * fade;
}

function spin(d: number) {
  const x = abs(d);
  if (x <= 0.5) return d;
  if (x >= 1) return sign(d);
  const t = (x - 0.5) * 2;
  const t2 = t * t;
  const t3 = t2 * t;
  return sign(d) * ((2 * t3 - 3 * t2 + 1) * 0.5 + (t3 - 2 * t2 + t) * 0.5 + (3 * t2 - 2 * t3));
}

const bearing = (d: number, count: number) => {
  const a = (TAU * d) / count;
  return a + 0.192 * sin(a) + 0.07 * sin(2 * a);
};

const shadows = (count: number) => `
uniform vec4 uSpots[${count}];
float shadow(vec2 p, float podium) {
  float lit = 1.0;
  for (int i = 0; i < ${count}; i++) {
    float d = max(length(p - uSpots[i].xy) - uSpots[i].z, 0.0);
    float share = mix(1.0 - uSpots[i].w, uSpots[i].w, podium);
    lit *= 1.0 - share * (0.46 * exp(-d * 20.0) + 0.30 * exp(-d * 6.5) + 0.13 * exp(-d * 2.3));
  }
  return lit;
}`;

const floorVertex = `
varying vec2 vSpot;
varying float vDepth;
void main() {
  vSpot = position.xz;
  vec4 eye = modelViewMatrix * vec4(position, 1.0);
  vDepth = -eye.z;
  gl_Position = projectionMatrix * eye;
}`;

const floorFragment = (count: number) => `
varying vec2 vSpot;
varying float vDepth;
uniform vec3 uPaper;
uniform float uLift;
uniform float uTurn;
uniform float uRing;
uniform float uTall;
${shadows(count)}
float line(float d, float w) {
  float f = fwidth(d);
  return clamp((w - abs(d)) / f + 0.5, 0.0, 1.0) * min(1.0, w * 2.0 / f);
}
void main() {
  float lit = shadow(vSpot, 0.0);
  float r = length(vSpot);
  float edge = max(length(vSpot - vec2(0.0, uRing)) - ${PODIUM_RADIUS}, 0.0);
  lit *= 1.0 - clamp(uLift * 5.0, 0.0, 1.0) * (0.42 * exp(-edge * 18.0) + 0.20 * exp(-edge * 5.0));
  float open = smoothstep(0.0, 0.2, gl_FragCoord.y / uTall);
  lit = mix(1.0, lit, open);
  float rim = uRing + 0.76;
  float mark = max(line(r - uRing, 0.0028) * 0.34, line(r - rim, 0.0026) * 0.28);
  float cell = ${TAU} / 96.0;
  float k = (atan(vSpot.x, vSpot.y) - uTurn) / cell;
  float gap = abs(fract(k) - 0.5);
  float near = (0.5 - gap) * cell * r;
  float wide = fwidth(gap * cell * r);
  float tall = abs(fract(floor(k + 0.5) / 8.0)) < 0.04 ? 0.08 : 0.036;
  float tick = clamp((0.0032 - near) / wide + 0.5, 0.0, 1.0) * step(rim, r) * step(r, rim + tall);
  mark = max(mark, tick * 0.46) * smoothstep(7.4, 3.4, vDepth) * smoothstep(0.0, 0.07, gl_FragCoord.y / uTall);
  vec3 c = uPaper * (1.0 - (1.0 - lit) * vec3(0.94, 0.955, 0.975));
  c = mix(c, vec3(0.04), mark * lit * 0.8);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  gl_FragColor.rgb += grain / 255.0 * step(0.002, 1.0 - lit);
}`;

const swing = { value: 0 };

function dress(material: MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uSwing = swing;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float light;\nvarying float vLight;",
      )
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLight = light;");
    shader.fragmentShader = light(shader.fragmentShader)
      .replace("#include <common>", "#include <common>\nvarying float vLight;")
      .replace(
        "#include <map_fragment>",
        "#ifdef USE_MAP\ndiffuseColor *= texture2D(map, vMapUv, -0.45);\n#endif",
      )
      .replace(
        "#include <aomap_fragment>",
        `float facing = saturate(dot(normal, normalize(vViewPosition)));
        reflectedLight.indirectDiffuse *= vLight * mix(0.62, 1.0, smoothstep(0.0, 0.62, facing));
        reflectedLight.indirectSpecular *= vLight;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= vLight;
        #endif`,
      );
  };
  material.customProgramCacheKey = () => "shelf";
  return material;
}

const paints = {
  gloss: { roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.05 },
  satin: { roughness: 0.39 },
  can: { roughness: 0.34, metalness: 0.55 },
  end: { roughness: 0.26, metalness: 0.75 },
  jar: { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 },
  gold: { roughness: 0.21, metalness: 1 },
} satisfies Record<string, MeshPhysicalMaterialParameters>;

type Paint = keyof typeof paints;

function ribbing() {
  const n = 16;
  const data = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const x = -sin((i / n) * TAU) * 0.62;
    data.set([(x * 0.5 + 0.5) * 255, 128, (sqrt(1 - x * x) * 0.5 + 0.5) * 255, 255], i * 4);
  }
  const texture = new DataTexture(data, n, 1);
  texture.wrapS = RepeatWrapping;
  texture.repeat.set(112, 1);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function lettering(font: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 128;
  const pen = canvas.getContext("2d");
  if (!pen) return null;
  pen.fillStyle = "#fff";
  pen.fillRect(0, 0, 4096, 128);
  pen.fillStyle = "#0a0a0a";
  pen.font = `88px ${font}`;
  pen.textAlign = "center";
  pen.textBaseline = "alphabetic";
  for (let i = 0; i < 8; i++) pen.fillText("LIFTLAB", (i / 8) * 4096, 96);
  pen.fillText("LIFTLAB", 4096, 96);
  const texture = new CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

async function picture(url: string, signal: AbortSignal) {
  const answer = await fetch(url, { signal });
  if (!answer.ok) throw new Error(url);
  const texture = new Texture(await createImageBitmap(await answer.blob()));
  texture.flipY = false;
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function radiusAt(body: Point[], h: number) {
  for (let i = 1; i < body.length; i++) {
    const [a, b] = [body[i - 1], body[i]];
    if (b[1] > a[1] && h >= a[1] && h <= b[1]) return mix(a[0], b[0], (h - a[1]) / (b[1] - a[1]));
  }
  return 1;
}

const distinct = (points: Point[]) =>
  points.filter((p, i) => !i || hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-5);

function split(shape: Shape) {
  const [low, high] = shape.label;
  const bottom: Point = [radiusAt(shape.body, low), low];
  const top: Point = [radiusAt(shape.body, high), high];
  return {
    under: distinct([...shape.body.filter((p) => p[1] <= low + 1e-6), bottom]),
    label: [bottom, ...shape.body.filter((p) => p[1] > low + 1e-6 && p[1] < high - 1e-6), top],
    over: distinct([top, ...shape.body.filter((p) => p[1] >= high - 1e-6)]),
  };
}

export async function createStage(options: StageOptions): Promise<Stage> {
  const { host, canvas, items, calm, signal } = options;
  const count = items.length;
  const step = TAU / count;
  const alive = () => {
    if (signal.aborted) throw new DOMException("", "AbortError");
  };

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    stencil: false,
    powerPreference: "high-performance",
    failIfMajorPerformanceCaveat: true,
  });
  let broken = false;
  renderer.debug.onShaderError = () => {
    broken = true;
  };
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  scene.background = new Color(PAPER);
  const camera = new PerspectiveCamera(25, 1, 0.6, 14);
  const fog = new Fog(PAPER, 1, 2);
  scene.fog = fog;

  const spots = Array.from({ length: count }, () => new Vector4());
  const shared = { uSpots: { value: spots } };
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(thing: T) => {
    trash.push(thing);
    return thing;
  };
  const clear = () => {
    trash.forEach((thing) => thing.dispose());
    renderer.dispose();
  };

  let width = 0;
  let height = 0;
  let level = 0;
  let ring = 1.95;
  let distance = 4.25;
  let slope = 0;
  let raf = 0;
  let before = 0;
  let fresh = true;
  let skip = false;
  let seen = false;
  let entered = false;
  let lost = false;
  let still = 0;
  let phase = 0;
  let goal = options.start;
  let shown = options.start;
  let held: { id: number; x: number; y: number; from: number; at: number; moved: boolean } | null =
    null;
  const pointer = { x: 0, y: 0 };
  const lead: Spring = { x: goal, v: 0 };
  const place: Spring = { x: goal, v: 0 };
  const rush: Spring = { x: 0, v: 0 };
  const tiltX: Spring = { x: 0, v: 0 };
  const tiltY: Spring = { x: 0, v: 0 };
  const drift: Spring = { x: 0, v: 0 };
  const sway: Spring = { x: 0, v: 0 };
  const times: number[] = [];

  const floorPaint = keep(
    new ShaderMaterial({
      uniforms: {
        ...shared,
        uPaper: { value: new Color(PAPER) },
        uLift: { value: 0 },
        uTurn: { value: 0 },
        uRing: { value: ring },
        uTall: { value: 1 },
      },
      vertexShader: floorVertex,
      fragmentShader: floorFragment(count),
    }),
  );
  const ground = keep(new PlaneGeometry(40, 40));
  ground.rotateX(-PI / 2);
  scene.add(new Mesh(ground, floorPaint));

  const yellow = (map?: Texture) => {
    const paint = keep(
      new MeshStandardMaterial({
        color: "#f4b526",
        emissive: "#edb12d",
        emissiveIntensity: 0.1,
        roughness: 0.42,
        map: map ?? null,
        emissiveMap: map ?? null,
      }),
    );
    paint.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared, { uSwing: swing });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.0)).xyz;",
        );
      shader.fragmentShader = light(shader.fragmentShader)
        .replace("#include <common>", `#include <common>\nvarying vec3 vWorld;\n${shadows(count)}`)
        .replace(
          "#include <aomap_fragment>",
          `float upward = smoothstep(0.5, 0.9, (vec4(normal, 0.0) * viewMatrix).y);
          float dim = mix(smoothstep(-0.02, 0.10, vWorld.y) * 0.35 + 0.65, mix(1.0, shadow(vWorld.xz, 1.0), 0.9), upward);
          reflectedLight.indirectDiffuse *= dim;
          reflectedLight.indirectSpecular *= mix(1.0, dim * 0.45, upward);`,
        );
    };
    paint.customProgramCacheKey = () => "podium";
    return paint;
  };
  const podium = new Group();
  podium.add(
    new Mesh(
      keep(
        lathe(
          [
            {
              points: [
                [PODIUM_RADIUS - 0.005, -0.02],
                [PODIUM_RADIUS, -0.02],
                [PODIUM_RADIUS, PODIUM, 0.022],
                [0, PODIUM],
              ],
            },
          ],
          128,
          5,
        ),
      ),
      yellow(),
    ),
  );
  const letters = lettering(options.font);
  if (letters) {
    keep(letters);
    const span: [number, number] = [0.012, PODIUM - 0.024];
    const band = lathe(
      [
        {
          points: [
            [PODIUM_RADIUS + 0.0006, span[0]],
            [PODIUM_RADIUS + 0.0006, span[1]],
          ],
          span,
        },
      ],
      128,
    );
    podium.add(new Mesh(keep(band), yellow(letters)));
  }
  scene.add(podium);

  const cache = new Map<Paint, MeshPhysicalMaterial>();
  const paint = (name: Paint) => {
    const ready = cache.get(name);
    if (ready) return ready;
    const made = keep(dress(new MeshPhysicalMaterial({ vertexColors: true, ...paints[name] })));
    cache.set(name, made);
    return made;
  };

  const products: { group: Group; radius: number; tall: number }[] = [];
  const labels: MeshPhysicalMaterial[] = [];
  const small = host.clientHeight * min(devicePixelRatio, 2) < 740;
  const around = small ? 72 : 112;

  try {
    const pictures = Promise.all(
      items.map((id) => picture(`/images/shop/${id}${small ? "-sm" : ""}.webp`, signal)),
    );
    pictures.catch(() => {});

    for (const id of items) {
      await pause();
      alive();
      const shape = shapes[id];
      const group = new Group();
      const cut = split(shape);
      const isCan = shape.finish === "can";
      const label = keep(
        dress(
          new MeshPhysicalMaterial({
            vertexColors: true,
            roughness: isCan ? 0.4 : 0.46,
            metalness: isCan ? 0.35 : 0,
            clearcoat: isCan ? 0 : 0.35,
            clearcoatRoughness: 0.22,
          }),
        ),
      );
      labels.push(label);
      group.add(
        new Mesh(
          keep(lathe([{ points: cut.label, span: shape.label, repeat: shape.repeat }], around)),
          label,
        ),
      );
      const shell: Part[] = [
        { points: cut.under, tint: shape.tint },
        { points: cut.over, tint: shape.tint },
      ];
      if (shape.lid) shell.push({ points: shape.lid, tint: shape.tint });
      group.add(new Mesh(keep(lathe(shell, around, 3)), paint(shape.finish)));
      for (const piece of shape.extra ?? [])
        group.add(
          new Mesh(
            keep(lathe([{ points: piece.points, tint: piece.tint }], around, 4)),
            paint(piece.finish),
          ),
        );
      if (shape.ribs) {
        const { radius, from, to, tint } = shape.ribs;
        const relief = keep(
          dress(
            new MeshPhysicalMaterial({
              vertexColors: true,
              roughness: 0.42,
              normalMap: keep(ribbing()),
            }),
          ),
        );
        relief.customProgramCacheKey = () => "shelf-ribs";
        const wall: Point[] = [
          [radius, from],
          [radius, to],
        ];
        group.add(new Mesh(keep(lathe([{ points: wall, tint }], around)), relief));
      }
      if (shape.tab) {
        const pull = new Mesh(
          keep(
            lathe(
              [
                {
                  tint: "#1d1d1f",
                  points: [
                    [0.16, 4.975],
                    [0.33, 4.975, 0.02],
                    [0.345, 4.995, 0.015],
                    [0.33, 5.012, 0.012],
                    [0.17, 5.012, 0.012],
                    [0.16, 4.975],
                  ],
                },
                {
                  tint: "#1d1d1f",
                  points: [
                    [0.09, 4.94],
                    [0.09, 5, 0.02],
                    [0, 5],
                  ],
                },
              ],
              40,
              3,
            ),
          ),
          paint("end"),
        );
        pull.scale.set(0.72, 1, 1.12);
        pull.position.z = 0.16;
        group.add(pull);
      }
      const scale = shape.tall / shape.full;
      group.scale.setScalar(scale);
      scene.add(group);
      products.push({ group, radius: scale, tall: shape.tall });
    }

    const ready = await pictures;
    alive();
    ready.forEach((texture, i) => {
      keep(texture);
      labels[i].map = texture;
      labels[i].needsUpdate = true;
    });
  } catch (error) {
    clear();
    throw error;
  }

  const frame = () => {
    const wide = width / height;
    const narrow = clamp((2.2 - wide) / 1.25);
    ring = mix(1.95, 1.28, narrow);
    distance = mix(4.25, 4.05, narrow);
    floorPaint.uniforms.uRing.value = ring;
    camera.aspect = wide;
    slope = tan((camera.fov * PI) / 360);
    camera.updateProjectionMatrix();
    fog.near = distance + 0.6;
    fog.far = distance + ring * 4.2;
    podium.position.z = ring;
  };

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return false;
    width = w;
    height = h;
    const ratio = min(devicePixelRatio, 2, sqrt(3.6e6 / (w * h))) * 0.82 ** level;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    floorPaint.uniforms.uTall.value = canvas.height;
    frame();
    return true;
  };

  const pose = () => {
    const at = place.x;
    const yaw = drift.x + sway.x * sin(phase);
    let near = 1;
    for (let i = 0; i < count; i++) {
      const d = i - at;
      near = min(near, abs(d - count * round(d / count)));
    }
    const lift = PODIUM * ease(0.42, 0.07, near) * ease(3.1, 1.9, rush.x);
    podium.position.y = lift - PODIUM + 0.004;
    podium.rotation.y = -TAU * at + yaw;
    floorPaint.uniforms.uLift.value = lift;
    floorPaint.uniforms.uTurn.value = -at * step;
    for (let i = 0; i < count; i++) {
      const { group, radius } = products[i];
      const raw = i - at;
      const d = raw - count * round(raw / count);
      const angle = bearing(d, count);
      const on = ease(0.5, 0.42, abs(d));
      group.position.set(ring * sin(angle), on * (lift + 0.004), ring * cos(angle));
      group.rotation.y = -0.2 * sin(angle) + TAU * spin(d) + yaw;
      spots[i].set(group.position.x, group.position.z, radius * 0.93, on);
    }
    swing.value = sin(TAU * at) * 0.22;
    const turn = tiltX.x * 0.085;
    camera.position.set(sin(turn) * distance, 1.22 - tiltY.x * 0.1, ring + cos(turn) * distance);
    camera.lookAt(0, 0.645, ring);
  };

  const draw = () => {
    pose();
    renderer.render(scene, camera);
  };

  const say = (index: number) => {
    const next = ((index % count) + count) % count;
    if (next === shown) return;
    shown = next;
    options.onIndex(next);
  };

  const measure = (gap: number) => {
    if (gap > 120) return;
    times.push(gap);
    if (times.length > 40) times.shift();
  };

  const pixel = new Uint8Array(4);
  const cost = () => {
    const gl = renderer.getContext();
    const from = performance.now();
    draw();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - from;
  };

  const review = () => {
    if (times.length < 24 || level > 1) return;
    const sorted = [...times].sort((a, b) => a - b);
    times.length = 0;
    if (sorted[sorted.length >> 1] < 22 || cost() < 12) return;
    level += 1;
    resize();
    draw();
  };

  const tick = (now: number) => {
    raf = 0;
    if (!seen || lost) return;
    if (fresh) {
      fresh = false;
      before = now;
    }
    const gap = now - before;
    const moving =
      held !== null || abs(goal - place.x) > 0.0005 || abs(place.v) > 0.002 || abs(lead.v) > 0.002;
    const settled = !moving && abs(tiltX.v) < 0.01 && abs(tiltY.v) < 0.01 && abs(drift.v) < 0.01;
    if (settled) {
      skip = !skip;
      if (skip) {
        raf = requestAnimationFrame(tick);
        return;
      }
    }
    before = now;
    const dt = min(0.05, gap / 1000);
    if (held) {
      spring(place, held.at, 30, dt);
      lead.x = place.x;
      lead.v = place.v;
      say(round(place.x));
    } else {
      spring(lead, goal, PACE, dt);
      spring(place, lead.x, PACE, dt);
    }
    spring(rush, abs(place.v), 11, dt);
    if (!calm) {
      const box = canvas.getBoundingClientRect();
      const off = (box.top + box.height / 2 - innerHeight / 2) / (innerHeight * 0.6);
      spring(drift, sign(off) * clamp(abs(off) - 0.12, 0, 1) * 0.95, 9, dt);
      still = moving || abs(drift.v) > 0.02 ? 0 : still + dt;
      phase += dt * 0.62;
      spring(sway, moving || still > REST ? 0 : 0.1, 2.4, dt);
    }
    spring(tiltX, pointer.x, 5, dt);
    spring(tiltY, pointer.y, 5, dt);
    draw();
    if (moving && gap) measure(gap);
    else if (!moving) review();
    const asleep =
      settled &&
      (calm || (still > REST && abs(sway.x) < 0.0006)) &&
      abs(tiltX.x - pointer.x) < 0.002 &&
      abs(tiltY.x - pointer.y) < 0.002;
    if (!asleep) raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    still = 0;
    if (raf || !seen || lost) return;
    fresh = true;
    raf = requestAnimationFrame(tick);
  };

  const jump = () => {
    lead.x = goal;
    lead.v = 0;
    place.x = goal;
    place.v = 0;
    rush.x = 0;
    rush.v = 0;
  };

  const turn = (by: number) => {
    entered = true;
    goal = round(goal) + by;
    say(goal);
    if (calm) jump();
    wake();
  };

  const spot = new Vector3();
  const hit = (x: number, y: number) => {
    const box = canvas.getBoundingClientRect();
    const px = ((x - box.left) / box.width) * 2 - 1;
    const py = 1 - ((y - box.top) / box.height) * 2;
    let best = -1;
    let depth = Infinity;
    products.forEach(({ group, radius, tall }, i) => {
      spot.copy(group.position);
      spot.y += tall / 2;
      const far = spot.distanceTo(camera.position);
      spot.project(camera);
      const half = 1 / (far * slope);
      if (abs(px - spot.x) > (radius * half) / camera.aspect) return;
      if (abs(py - spot.y) > (tall / 2) * half * 1.06 || far > depth) return;
      depth = far;
      best = i;
    });
    return best;
  };

  const down = (e: PointerEvent) => {
    if (e.button || held) return;
    held = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      from: place.x,
      at: place.x,
      moved: false,
    };
    wake();
  };
  const move = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && !calm) {
      const box = host.getBoundingClientRect();
      pointer.x = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      pointer.y = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    }
    if (held && e.pointerId === held.id) {
      const dx = e.clientX - held.x;
      if (!held.moved && abs(dx) > 6) {
        held.moved = true;
        entered = true;
        host.setPointerCapture(e.pointerId);
      }
      if (held.moved) held.at = held.from - dx / clamp(width * 0.3, 150, 330);
    }
    if (e.pointerType === "mouse")
      host.style.cursor = held?.moved
        ? "grabbing"
        : hit(e.clientX, e.clientY) >= 0
          ? "pointer"
          : "grab";
    wake();
  };
  const up = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    const { moved } = held;
    held = null;
    if (e.pointerType === "mouse") host.style.cursor = "grab";
    if (moved) {
      goal = round(clamp(place.x + place.v * 0.22, place.x - 1.4, place.x + 1.4));
      say(goal);
      if (calm) jump();
    } else if (e.type === "pointerup") {
      const target = hit(e.clientX, e.clientY);
      if (target >= 0) {
        const d = target - goal;
        const by = d - count * round(d / count);
        if (by) turn(by);
        else options.onOpen();
      }
    }
    wake();
  };
  const leave = () => {
    pointer.x = 0;
    pointer.y = 0;
    wake();
  };
  const drop = (e: Event) => {
    e.preventDefault();
    lost = true;
    cancelAnimationFrame(raf);
    raf = 0;
    options.onLive(false);
  };
  const back = () => {
    lost = false;
    draw();
    options.onLive(true);
    wake();
  };

  try {
    if (!resize()) throw new Error("size");
    scene.traverse((thing) => {
      thing.frustumCulled = false;
    });
    pose();
    await renderer.compileAsync(scene, camera);
    alive();
    for (const { map } of labels) {
      if (map) renderer.initTexture(map);
      await nextFrame();
      alive();
    }
    const parts = [...scene.children];
    renderer.setViewport(0, 0, 8, 8);
    for (const part of parts) {
      for (const other of parts) other.visible = other === part;
      renderer.render(scene, camera);
      await nextFrame();
      alive();
    }
    if (broken) throw new Error("shader");
    for (const part of parts) part.visible = true;
    renderer.setViewport(0, 0, width, height);
    draw();
  } catch (error) {
    clear();
    throw error;
  }

  const observer = new ResizeObserver(() => {
    if (host.clientWidth === width && host.clientHeight === height) return;
    if (resize() && !lost) draw();
  });
  observer.observe(host);
  host.style.cursor = "grab";
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", up);
  host.addEventListener("pointercancel", up);
  host.addEventListener("pointerleave", leave);
  canvas.addEventListener("webglcontextlost", drop);
  canvas.addEventListener("webglcontextrestored", back);
  window.addEventListener("scroll", wake, { passive: true });

  return {
    turn,
    enter() {
      if (!entered && !calm) turn(count - options.start);
    },
    watch(on) {
      seen = on;
      if (on) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    dispose() {
      seen = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", up);
      host.removeEventListener("pointercancel", up);
      host.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", drop);
      canvas.removeEventListener("webglcontextrestored", back);
      window.removeEventListener("scroll", wake);
      clear();
    },
  };
}
