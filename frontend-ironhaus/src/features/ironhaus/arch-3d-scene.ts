import * as THREE from "three";
import { cinemaAudio } from "./cinema-audio";

export type TodKey = "dawn" | "golden" | "midnight" | "cad";

export type EquipmentSpec = {
  cat: string;
  name: string;
  summary: string;
  load: string;
  muscles: string;
};

export const SPEC_DB: Record<string, EquipmentSpec> = {
  smith: {
    cat: "STRENGTH · ZONE 01",
    name: "7° POWER SMITH BAY",
    summary:
      "Counterbalanced commercial Smith frame with laser-numbered uprights, linear ball-bearing carriages, bookmatched walnut Olympic platform, and IPF calibrated bumper plates.",
    load: "450 KG Rated",
    muscles: "Quads · Chest · Glutes",
  },
  sled: {
    cat: "CONDITIONING · ZONE 02",
    name: "25M SLED TURF & PROWLER",
    summary:
      "High-density woven sprint turf flanked by recessed aluminum LED rails with a dual-ski steel prowler loaded with calibrated competition bumpers.",
    load: "300 KG Sled",
    muscles: "Full-Body Power · Speed",
  },
  dumbbells: {
    cat: "FREE WEIGHTS · ZONE 03",
    name: "PRO URETHANE DUMBBELL WALL",
    summary:
      "3-tier angled steel rack with ergonomic contoured knurled chrome dumbbells (24–60 KG), backlit smoked mirror wall, and multi-angle tufted leather benches.",
    load: "2.5 – 60 KG Pairs",
    muscles: "Hypertrophy · Isolations",
  },
  treadmill: {
    cat: "METABOLIC · ZONE 04",
    name: "CURVED SLAT-BELT RUNNER",
    summary:
      "Non-motorized Woodway-style curved vulcanized rubber slat runner with zero-electricity magnetic resistance, tubular chrome handrails, and OLED pace telemetry.",
    load: "180 KG · Self-Powered",
    muscles: "VO2 Max · Posterior Chain",
  },
  lounge: {
    cat: "RECOVERY · ZONE 05",
    name: "PRIVATE CONCIERGE LOUNGE",
    summary:
      "Channel-tufted Italian leather club seating around a chamfered Nero Marquina marble monolith table stocked with isolate protein, micronized creatine, and electrolytes.",
    load: "Members Only",
    muscles: "CNS Recovery · Hydration",
  },
};

export const ZONE_LABELS = [
  { id: 0, eyebrow: "01 · Fly Into", title: "Smith & Power Bay", shortLabel: "01 · Smith Bays" },
  { id: 1, eyebrow: "02 · Fly Into", title: "Sled Turf Track", shortLabel: "02 · 25m Turf Track" },
  { id: 2, eyebrow: "03 · Fly Into", title: "Free Weights Wall", shortLabel: "03 · Free Weights" },
  { id: 3, eyebrow: "04 · Fly Into", title: "Glass Cardio Curve", shortLabel: "04 · Cardio Curve" },
  { id: 4, eyebrow: "05 · Fly Into", title: "Private Lounge", shortLabel: "05 · Private Lounge" },
];

export type Arch3DCallbacks = {
  onModeChange: (state: {
    mode: "bird" | "tour" | "returning";
    activeIdx: number;
    tag: string;
    title: string;
    desc: string;
    camLabel: string;
    reelActive: boolean;
  }) => void;
  onTodChange: (key: TodKey) => void;
  onShowSpec: (spec: EquipmentSpec | null) => void;
};

export type Arch3DController = {
  flyInto: (idx: number, fromReel?: boolean) => void;
  returnToBirdsEye: () => void;
  replayActive: () => void;
  toggleReel: () => void;
  setTod: (key: TodKey, silent?: boolean) => void;
  updateBrand: (brandName: string, accentHex: string) => void;
  dispose: () => void;
};

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export function createArch3DScene(
  stageEl: HTMLElement,
  canvasEl: HTMLCanvasElement,
  pinsEl: HTMLElement,
  callbacks: Arch3DCallbacks,
  initialBrand: string,
  initialAccent: string,
): Arch3DController {
  const renderer = new THREE.WebGLRenderer({
    canvas: canvasEl,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stageEl.offsetWidth, Math.max(1, stageEl.offsetHeight));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.physicallyCorrectLights = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06070a);
  scene.fog = new THREE.FogExp2(0x06070a, 0.012);

  const camera = new THREE.PerspectiveCamera(
    40,
    stageEl.offsetWidth / Math.max(1, stageEl.offsetHeight),
    0.1,
    180,
  );

  function createArchHDRI() {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const g = c.getContext("2d")!;
    const bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.0, "#090b10");
    bg.addColorStop(0.28, "#13161e");
    bg.addColorStop(0.47, "#241e16");
    bg.addColorStop(0.51, "#0d0d10");
    bg.addColorStop(1.0, "#050507");
    g.fillStyle = bg;
    g.fillRect(0, 0, 1024, 512);
    const strip = (x: number, y: number, w: number, h: number, col: string, blur: number) => {
      g.save();
      g.shadowColor = col;
      g.shadowBlur = blur;
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
      g.restore();
    };
    strip(90, 42, 340, 14, "#fff2d8", 22);
    strip(550, 42, 350, 14, "#ffe7be", 22);
    strip(180, 96, 660, 10, "#e8bf76", 18);
    strip(720, 130, 240, 82, "#8faec9", 36);
    strip(40, 140, 190, 54, "#7d98b2", 32);
    strip(60, 224, 280, 8, "#f6d18a", 14);
    strip(620, 220, 310, 9, "#ffdf9f", 16);

    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.encoding = THREE.sRGBEncoding;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const rt = pmrem.fromEquirectangular(tex);
    tex.dispose();
    pmrem.dispose();
    return rt.texture;
  }
  scene.environment = createArchHDRI();

  function makeHonedStoneTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0e1014";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4800; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.016)" : "rgba(0,0,0,0.09)";
      g.fillRect(Math.random() * 512, Math.random() * 512, 4 + Math.random() * 10, 2 + Math.random() * 6);
    }
    g.strokeStyle = "rgba(0,0,0,0.55)";
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 256) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(512, i);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(14, 14);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeRubberFloorTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#111216";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(0,0,0,0.72)";
    g.lineWidth = 3;
    for (let i = 0; i <= 512; i += 128) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(512, i);
      g.stroke();
    }
    for (let i = 0; i < 12000; i++) {
      const r = Math.random();
      g.fillStyle =
        r > 0.94 ? "rgba(220,192,142,0.14)" : r > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.22)";
      g.fillRect(Math.random() * 512, Math.random() * 512, 1.5, 1.5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(7, 6);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeConcreteWallTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    const bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, "#202329");
    bg.addColorStop(0.6, "#17191e");
    bg.addColorStop(1, "#101216");
    g.fillStyle = bg;
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(0,0,0,0.58)";
    g.lineWidth = 2.2;
    for (let x = 0; x <= 512; x += 128) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, 512);
      g.stroke();
    }
    for (let y = 0; y <= 512; y += 170) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    g.fillStyle = "rgba(0,0,0,0.52)";
    for (let x = 32; x < 512; x += 128) {
      for (let y = 42; y < 512; y += 170) {
        g.beginPath();
        g.arc(x, y, 2.6, 0, Math.PI * 2);
        g.fill();
        g.beginPath();
        g.arc(x + 64, y, 2.6, 0, Math.PI * 2);
        g.fill();
      }
    }
    for (let i = 0; i < 8500; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.075)";
      g.fillRect(Math.random() * 512, Math.random() * 512, 2.5, 2.5);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(5, 1);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeWalnutTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#361f11";
    g.fillRect(0, 0, 512, 512);
    for (let p = 0; p < 8; p++) {
      const y0 = p * 64;
      g.fillStyle = p % 2 ? "#412615" : "#311c0f";
      g.fillRect(0, y0, 512, 63);
      for (let i = 0; i < 48; i++) {
        g.strokeStyle = i % 3 ? "rgba(14,7,3,0.28)" : "rgba(138,88,46,0.14)";
        g.lineWidth = 0.8 + Math.random() * 1.5;
        g.beginPath();
        const gy = y0 + Math.random() * 62;
        g.moveTo(0, gy);
        g.bezierCurveTo(
          170,
          gy + (Math.random() - 0.5) * 8,
          340,
          gy + (Math.random() - 0.5) * 8,
          512,
          gy,
        );
        g.stroke();
      }
      g.fillStyle = "rgba(0,0,0,0.52)";
      g.fillRect(0, y0 + 62, 512, 2);
    }
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeKnurlTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#c8c6c0";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(40,40,44,0.65)";
    g.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 8) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 256, 256);
      g.stroke();
      g.beginPath();
      g.moveTo(i + 256, 0);
      g.lineTo(i, 256);
      g.stroke();
    }
    g.fillStyle = "#eceae4";
    g.fillRect(0, 118, 256, 20);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 8);
    t.anisotropy = 4;
    return t;
  }

  function makeUprightHoleTex() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#14161b";
    g.fillRect(0, 0, 128, 512);
    g.strokeStyle = "rgba(255,255,255,0.05)";
    g.lineWidth = 2;
    g.strokeRect(2, 2, 124, 508);
    for (let i = 0; i < 16; i++) {
      const y = 32 + i * 29;
      g.fillStyle = "#050608";
      g.beginPath();
      g.arc(64, y, 7, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "rgba(220,192,142,0.45)";
      g.lineWidth = 1.2;
      g.stroke();
      if (i % 2 === 0) {
        g.fillStyle = "rgba(220,192,142,0.72)";
        g.font = "bold 12px monospace";
        g.textAlign = "right";
        g.fillText(String(18 - i), 46, y + 4);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeTuftedLeatherTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#232024";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.022)" : "rgba(0,0,0,0.14)";
      g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
    }
    for (let x = 0; x <= 512; x += 64) {
      const gr = g.createLinearGradient(x - 10, 0, x + 10, 0);
      gr.addColorStop(0, "rgba(0,0,0,0)");
      gr.addColorStop(0.5, "rgba(0,0,0,0.52)");
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(x - 10, 0, 20, 512);
    }
    g.strokeStyle = "rgba(220,192,142,0.18)";
    g.setLineDash([5, 5]);
    g.lineWidth = 1.2;
    g.strokeRect(12, 12, 488, 488);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeTurfTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 1024;
    const g = c.getContext("2d")!;
    g.fillStyle = "#121815";
    g.fillRect(0, 0, 512, 1024);
    for (let b = 0; b < 10; b++) {
      g.fillStyle = b % 2 ? "rgba(255,255,255,0.016)" : "rgba(0,0,0,0.06)";
      g.fillRect(0, b * 102.4, 512, 102.4);
    }
    for (let i = 0; i < 24000; i++) {
      g.fillStyle =
        i % 3 === 0 ? "rgba(170,205,180,0.035)" : i % 2 ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.16)";
      g.fillRect(Math.random() * 512, Math.random() * 1024, 1.5, 3);
    }
    g.strokeStyle = "rgba(224,200,152,0.72)";
    g.lineWidth = 4;
    g.strokeRect(20, 14, 472, 996);
    g.strokeStyle = "rgba(224,200,152,0.22)";
    g.lineWidth = 2;
    g.setLineDash([12, 16]);
    g.beginPath();
    g.moveTo(256, 20);
    g.lineTo(256, 1004);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = "rgba(224,200,152,0.58)";
    g.lineWidth = 3;
    for (let y = 84; y <= 940; y += 85.6) {
      g.beginPath();
      g.moveTo(22, y);
      g.lineTo(84, y);
      g.moveTo(428, y);
      g.lineTo(490, y);
      g.stroke();
    }
    g.fillStyle = "rgba(232,210,168,0.82)";
    g.font = "600 32px monospace";
    g.textAlign = "center";
    ["25", "20", "15", "10", "05"].forEach((lbl, idx) => {
      g.fillText(lbl, 142, 165 + idx * 171);
      g.fillText(lbl, 370, 165 + idx * 171);
    });
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makePlateFaceTex(kg: string, ringHex: string) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#121317";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#25272e";
    g.lineWidth = 12;
    g.beginPath();
    g.arc(128, 128, 118, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = ringHex;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(128, 128, 92, 0, Math.PI * 2);
    g.stroke();
    for (let a = 0; a < 6; a++) {
      const rad = (a / 6) * Math.PI * 2;
      g.fillStyle = "#c8c6c0";
      g.beginPath();
      g.arc(128 + Math.cos(rad) * 44, 128 + Math.sin(rad) * 44, 4.5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#dedad2";
    g.font = "bold 28px sans-serif";
    g.textAlign = "center";
    g.fillText(kg, 128, 66);
    g.fillStyle = ringHex;
    g.font = "600 14px monospace";
    g.fillText("IRONHAUS PRO", 128, 206);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeDbCapTex(kg: number) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d")!;
    g.fillStyle = "#141519";
    g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#dcc08e";
    g.lineWidth = 5;
    g.beginPath();
    g.arc(64, 64, 52, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#f2e4c6";
    g.font = "bold 42px sans-serif";
    g.textAlign = "center";
    g.fillText(String(kg), 64, 74);
    g.fillStyle = "#dcc08e";
    g.font = "bold 14px monospace";
    g.fillText("KG", 64, 96);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeMarbleTex() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0c0d10";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 34; i++) {
      g.strokeStyle = i % 4 === 0 ? "rgba(220,192,142,0.30)" : "rgba(242,240,235,0.20)";
      g.lineWidth = 0.6 + Math.random() * 1.4;
      g.beginPath();
      let x = Math.random() * 512;
      let y = Math.random() * 512;
      g.moveTo(x, y);
      for (let s = 0; s < 8; s++) {
        x += (Math.random() - 0.35) * 78;
        y += (Math.random() - 0.35) * 78;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.anisotropy = 8;
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeWallSignTex(brandName = "IRONHAUS", accentHex = "#e5c994") {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, 1024, 256);
    const spaced = brandName.toUpperCase().split("").join(" ");
    const fontSize = brandName.length > 10 ? 64 : 88;
    g.fillStyle = accentHex;
    g.font = `600 ${fontSize}px sans-serif`;
    g.textAlign = "center";
    g.fillText(spaced, 512, 134);
    g.fillStyle = accentHex;
    g.globalAlpha = 0.7;
    g.font = "500 22px monospace";
    g.fillText("ARCHITECTURAL PERFORMANCE CLUB", 512, 184);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeConsoleTex() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 144;
    const g = c.getContext("2d")!;
    g.fillStyle = "#07080b";
    g.fillRect(0, 0, 256, 144);
    g.strokeStyle = "rgba(220,192,142,0.45)";
    g.lineWidth = 2;
    g.strokeRect(4, 4, 248, 136);
    g.fillStyle = "#dcc08e";
    g.font = "bold 26px monospace";
    g.fillText("4:08 /KM", 20, 48);
    g.fillStyle = "rgba(244,241,234,0.75)";
    g.font = "13px monospace";
    g.fillText("WATTS 368   HR 158", 20, 74);
    g.strokeStyle = "#dcc08e";
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(20, 118);
    [114, 102, 108, 92, 96, 86, 94, 88, 98].forEach((yy, idx) =>
      g.lineTo(20 + (idx + 1) * 24, yy),
    );
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeSupplementLabelTex(title: string, sub: string) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0f1014";
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#dcc08e";
    g.fillRect(0, 32, 512, 4);
    g.fillRect(0, 218, 512, 4);
    g.fillStyle = "#f4f1ea";
    g.font = "bold 40px sans-serif";
    g.textAlign = "center";
    g.fillText(title, 256, 128);
    g.fillStyle = "#dcc08e";
    g.font = "600 18px monospace";
    g.fillText(sub, 256, 166);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeContactShadowTex() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 8, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,0.82)");
    gr.addColorStop(0.55, "rgba(0,0,0,0.38)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function roundedRectShape(w: number, h: number, r: number) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  const stoneTex = makeHonedStoneTex();
  const rubberTex = makeRubberFloorTex();
  const concreteTex = makeConcreteWallTex();
  const walnutTex = makeWalnutTex();
  const knurlTex = makeKnurlTex();
  const uprightHoleTex = makeUprightHoleTex();
  const leatherTex = makeTuftedLeatherTex();
  const turfTex = makeTurfTex();
  const marbleTex = makeMarbleTex();
  const consoleTex = makeConsoleTex();
  const shadowTex = makeContactShadowTex();

  function addContactShadow(parent: THREE.Object3D, x: number, z: number, w: number, d: number, y = 0.012) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.88 }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
  }

  const exteriorGroundMat = new THREE.MeshStandardMaterial({ map: stoneTex, bumpMap: stoneTex, bumpScale: 0.015, roughness: 0.28, metalness: 0.25, envMapIntensity: 1.25 });
  const floorMat = new THREE.MeshStandardMaterial({ map: rubberTex, bumpMap: rubberTex, bumpScale: 0.02, roughness: 0.56, metalness: 0.16, envMapIntensity: 1.05 });
  const honedWalkMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.2, metalness: 0.22, envMapIntensity: 1.4 });
  const wallMat = new THREE.MeshStandardMaterial({ map: concreteTex, bumpMap: concreteTex, bumpScale: 0.028, roughness: 0.74, metalness: 0.08, envMapIntensity: 0.85 });
  const walnutMat = new THREE.MeshStandardMaterial({ map: walnutTex, bumpMap: walnutTex, bumpScale: 0.014, roughness: 0.3, metalness: 0.08, envMapIntensity: 1.15 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.28, metalness: 0.88, envMapIntensity: 1.45 });
  const uprightSteelMat = new THREE.MeshStandardMaterial({ map: uprightHoleTex, bumpMap: uprightHoleTex, bumpScale: 0.02, roughness: 0.3, metalness: 0.84, envMapIntensity: 1.4 });
  const darkAnodizedMat = new THREE.MeshStandardMaterial({ color: 0x0e1014, roughness: 0.38, metalness: 0.8, envMapIntensity: 1.2 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.08, metalness: 0.99, envMapIntensity: 2.0 });
  const knurledChromeMat = new THREE.MeshStandardMaterial({ map: knurlTex, bumpMap: knurlTex, bumpScale: 0.014, color: 0xeae8e2, roughness: 0.24, metalness: 0.96, envMapIntensity: 1.8 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdcc08e, roughness: 0.2, metalness: 0.94, envMapIntensity: 1.75 });
  const goldEmissive = new THREE.MeshStandardMaterial({ color: 0xffecc4, emissive: 0xe6b865, emissiveIntensity: 2.4, roughness: 0.12 });
  const rubberPlateMat = new THREE.MeshStandardMaterial({ color: 0x131418, roughness: 0.5, metalness: 0.16, envMapIntensity: 0.95 });
  const leatherMat = new THREE.MeshStandardMaterial({ map: leatherTex, bumpMap: leatherTex, bumpScale: 0.024, roughness: 0.42, metalness: 0.08, envMapIntensity: 1.05 });
  const cognacPillowMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.54, metalness: 0.05, envMapIntensity: 0.8 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9ab3c5, transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.18, reflectivity: 0.96, envMapIntensity: 1.9 });
  const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x5c6670, roughness: 0.04, metalness: 0.98, envMapIntensity: 2.1 });
  const consoleMat = new THREE.MeshStandardMaterial({ map: consoleTex, emissiveMap: consoleTex, emissive: 0xffffff, emissiveIntensity: 0.92, roughness: 0.14 });
  const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1e3528, roughness: 0.52, metalness: 0.06, envMapIntensity: 0.7 });
  const marbleMat = new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.08, metalness: 0.22, envMapIntensity: 1.95 });

  const hemiLight = new THREE.HemisphereLight(0xb8cbe2, 0x120f0b, 0.36);
  scene.add(hemiLight);
  const sunKey = new THREE.DirectionalLight(0xffeed0, 2.5);
  sunKey.position.set(18, 29, 15);
  sunKey.castShadow = true;
  sunKey.shadow.mapSize.set(2048, 2048);
  sunKey.shadow.camera.left = -22;
  sunKey.shadow.camera.right = 22;
  sunKey.shadow.camera.top = 22;
  sunKey.shadow.camera.bottom = -22;
  sunKey.shadow.bias = -0.0004;
  sunKey.shadow.normalBias = 0.022;
  scene.add(sunKey);

  const coolRim = new THREE.DirectionalLight(0x88a8cc, 0.95);
  coolRim.position.set(-22, 16, -18);
  scene.add(coolRim);

  const zonePools: { light: THREE.PointLight; base: number }[] = [];
  function addPool(x: number, y: number, z: number, col: number, intensity: number, dist: number) {
    const l = new THREE.PointLight(col, intensity, dist, 1.55);
    l.position.set(x, y, z);
    scene.add(l);
    zonePools.push({ light: l, base: intensity });
  }
  addPool(0, 5.2, -4.0, 0xffd082, 38, 22);
  addPool(0, 5.2, 5.5, 0xffd082, 34, 22);
  addPool(-8.6, 4.8, -2.5, 0xffd592, 42, 19);
  addPool(9.4, 4.8, -5.0, 0xffd592, 38, 19);
  addPool(9.6, 4.5, 5.8, 0xd0e2f8, 28, 18);
  addPool(-8.6, 4.0, 8.2, 0xffc268, 38, 16);

  const shaftMat = new THREE.MeshBasicMaterial({
    color: 0xffd78e,
    transparent: true,
    opacity: 0.026,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  [
    [-8.6, -7.4],
    [-8.6, -2.5],
    [-8.6, 2.4],
    [0, -2.0],
    [0, 4.8],
    [9.2, -5.0],
    [-8.6, 8.2],
  ].forEach(([sx, sz]) => {
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 2.9, 5.1, 24, 1, true), shaftMat);
    cone.position.set(sx, 2.6, sz);
    scene.add(cone);
  });

  // Architectural shell
  const plaza = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), exteriorGroundMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.y = -0.68;
  plaza.receiveShadow = true;
  scene.add(plaza);

  const plinthStep = new THREE.Mesh(new THREE.BoxGeometry(30.4, 0.34, 26.4), darkAnodizedMat);
  plinthStep.position.set(0, -0.51, 0);
  plinthStep.receiveShadow = true;
  scene.add(plinthStep);
  const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(28.4, 0.36, 24.4), floorMat);
  baseSlab.position.set(0, -0.18, 0);
  baseSlab.receiveShadow = true;
  scene.add(baseSlab);
  const plinthGlow = new THREE.Mesh(new THREE.BoxGeometry(28.56, 0.04, 24.56), goldEmissive);
  plinthGlow.position.set(0, -0.34, 0);
  scene.add(plinthGlow);

  const frontWalk = new THREE.Mesh(new THREE.PlaneGeometry(27.8, 2.4), honedWalkMat);
  frontWalk.rotation.x = -Math.PI / 2;
  frontWalk.position.set(0, 0.011, 10.6);
  frontWalk.receiveShadow = true;
  scene.add(frontWalk);

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(28.4, 5.6, 0.56), wallMat);
  backWall.position.set(0, 2.8, -11.92);
  backWall.receiveShadow = true;
  scene.add(backWall);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.56, 5.6, 24.4), wallMat);
  leftWall.position.set(-13.92, 2.8, 0);
  leftWall.receiveShadow = true;
  scene.add(leftWall);
  const capBack = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.16, 0.72), darkAnodizedMat);
  capBack.position.set(0, 5.66, -11.92);
  scene.add(capBack);
  const capLeft = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 24.6), darkAnodizedMat);
  capLeft.position.set(-13.92, 5.66, 0);
  scene.add(capLeft);

  [-13.4, -5.6, 5.6, 13.4].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.34, 5.6, 0.38), darkAnodizedMat);
    col.position.set(cx, 2.8, -11.56);
    col.castShadow = true;
    scene.add(col);
  });
  [-11.4, -4.0, 4.0, 11.4].forEach((cz) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.6, 0.34), darkAnodizedMat);
    col.position.set(-13.56, 2.8, cz);
    col.castShadow = true;
    scene.add(col);
  });
  for (let sx = -4.9; sx <= 4.9; sx += 0.26) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 5.0, 0.09), walnutMat);
    slat.position.set(sx, 2.6, -11.6);
    scene.add(slat);
  }
  const wallSignMat = new THREE.MeshBasicMaterial({
    map: makeWallSignTex(initialBrand, initialAccent),
    transparent: true,
  });
  const wallSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.8), wallSignMat);
  wallSign.position.set(0, 3.65, -11.5);
  scene.add(wallSign);

  const coveBack = new THREE.Mesh(new THREE.BoxGeometry(27.2, 0.06, 0.06), goldEmissive);
  coveBack.position.set(0, 5.2, -11.6);
  scene.add(coveBack);
  const coveLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 23.2), goldEmissive);
  coveLeft.position.set(-13.6, 5.2, 0);
  scene.add(coveLeft);

  [-3.35, 3.35].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 21.8), darkAnodizedMat);
    rail.position.set(rx, 5.52, -0.4);
    scene.add(rail);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, 21.4), goldEmissive);
    led.position.set(rx, 5.38, -0.4);
    scene.add(led);
  });
  [-9.5, -5.5, -1.5, 2.5, 6.5, 10.0].forEach((rz) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.18, 0.14), darkAnodizedMat);
    beam.position.set(0, 5.52, rz);
    scene.add(beam);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 14), steelMat);
    can.position.set(0, 5.44, rz);
    scene.add(can);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), goldEmissive);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 5.375, rz);
    scene.add(lens);
  });

  const dividerFrame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 0.08), darkAnodizedMat);
  dividerFrame.position.set(-9.2, 2.4, 4.7);
  scene.add(dividerFrame);
  const dividerGlass = new THREE.Mesh(new THREE.BoxGeometry(7.1, 2.35, 0.04), glassMat);
  dividerGlass.position.set(-9.2, 1.2, 4.7);
  scene.add(dividerGlass);

  const p25Tex = makePlateFaceTex("25 KG", "#dcc08e");
  const p20Tex = makePlateFaceTex("20 KG", "#b9bec6");
  const p15Tex = makePlateFaceTex("15 KG", "#9c8660");

  function buildCompetitionPlate(rad: number, thick: number, faceTex: THREE.CanvasTexture) {
    const g = new THREE.Group();
    const ht = thick / 2;
    const pts = [
      new THREE.Vector2(0.052, -ht * 0.72),
      new THREE.Vector2(rad * 0.76, -ht * 0.72),
      new THREE.Vector2(rad * 0.84, -ht),
      new THREE.Vector2(rad * 0.96, -ht),
      new THREE.Vector2(rad, -ht * 0.78),
      new THREE.Vector2(rad, ht * 0.78),
      new THREE.Vector2(rad * 0.96, ht),
      new THREE.Vector2(rad * 0.84, ht),
      new THREE.Vector2(rad * 0.76, ht * 0.72),
      new THREE.Vector2(0.052, ht * 0.72),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 36), rubberPlateMat);
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    g.add(body);
    const faceM = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.42, metalness: 0.25 });
    [-1, 1].forEach((side) => {
      const f = new THREE.Mesh(new THREE.CircleGeometry(rad * 0.77, 32), faceM);
      f.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      f.position.x = side * (ht * 0.74);
      g.add(f);
    });
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, thick * 0.88, 22), chromeMat);
    hub.rotation.z = Math.PI / 2;
    g.add(hub);
    return g;
  }

  function buildOlympicBarbell() {
    const bar = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.24, 20), knurledChromeMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.castShadow = true;
    bar.add(shaft);
    const sleevePts = [
      new THREE.Vector2(0.02, 0),
      new THREE.Vector2(0.048, 0.008),
      new THREE.Vector2(0.048, 0.055),
      new THREE.Vector2(0.032, 0.062),
      new THREE.Vector2(0.032, 0.44),
      new THREE.Vector2(0.024, 0.455),
      new THREE.Vector2(0.0, 0.455),
    ];
    const sleeveGeo = new THREE.LatheGeometry(sleevePts, 24);
    [-1, 1].forEach((s) => {
      const sl = new THREE.Mesh(sleeveGeo, chromeMat);
      sl.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
      sl.position.x = s * 1.08;
      sl.castShadow = true;
      bar.add(sl);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.022, 24), brassMat);
      ring.rotation.z = Math.PI / 2;
      ring.position.x = s * 1.11;
      bar.add(ring);
    });
    return bar;
  }

  function buildProDumbbell(kg: number, scale: number) {
    const db = new THREE.Group();
    const hPts = [
      new THREE.Vector2(0.017, -0.17),
      new THREE.Vector2(0.021, -0.07),
      new THREE.Vector2(0.024, 0.0),
      new THREE.Vector2(0.021, 0.07),
      new THREE.Vector2(0.017, 0.17),
    ];
    const handle = new THREE.Mesh(new THREE.LatheGeometry(hPts, 18), knurledChromeMat);
    handle.rotation.z = Math.PI / 2;
    db.add(handle);
    const r = 0.112 * scale;
    const w = 0.066 * scale;
    const headPts = [
      new THREE.Vector2(0.022, -w),
      new THREE.Vector2(r * 0.84, -w),
      new THREE.Vector2(r, -w * 0.68),
      new THREE.Vector2(r, w * 0.68),
      new THREE.Vector2(r * 0.84, w),
      new THREE.Vector2(0.022, w),
    ];
    const headGeo = new THREE.LatheGeometry(headPts, 24);
    const capMat = new THREE.MeshStandardMaterial({ map: makeDbCapTex(kg), roughness: 0.3, metalness: 0.35 });
    [-0.2, 0.2].forEach((hx) => {
      const head = new THREE.Mesh(headGeo, rubberPlateMat);
      head.rotation.z = Math.PI / 2;
      head.position.x = hx;
      head.castShadow = true;
      db.add(head);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(r * 0.78, 20), capMat);
      cap.rotation.y = hx > 0 ? Math.PI / 2 : -Math.PI / 2;
      cap.position.x = hx + (hx > 0 ? w + 0.002 : -w - 0.002);
      db.add(cap);
    });
    return db;
  }

  // Zone 1: Turf Track + Sled
  const turfMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 21.0),
    new THREE.MeshStandardMaterial({ map: turfTex, bumpMap: turfTex, bumpScale: 0.018, roughness: 0.88, metalness: 0.04 }),
  );
  turfMesh.rotation.x = -Math.PI / 2;
  turfMesh.position.set(0, 0.016, 0);
  turfMesh.receiveShadow = true;
  scene.add(turfMesh);

  [-2.86, 2.86].forEach((tx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 21.2), chromeMat);
    rail.position.set(tx, 0.014, 0);
    scene.add(rail);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 21.0), goldEmissive);
    glow.position.set(tx + (tx < 0 ? -0.075 : 0.075), 0.015, 0);
    scene.add(glow);
  });

  const sled = new THREE.Group();
  addContactShadow(sled, 0, 0, 1.85, 2.1, 0.022);
  const skiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.14, -0.78),
    new THREE.Vector3(0, 0.04, -0.58),
    new THREE.Vector3(0, 0.04, 0.58),
    new THREE.Vector3(0, 0.14, 0.78),
  ]);
  [-0.46, 0.46].forEach((sx) => {
    const ski = new THREE.Mesh(new THREE.TubeGeometry(skiCurve, 20, 0.038, 10, false), steelMat);
    ski.position.x = sx;
    ski.castShadow = true;
    sled.add(ski);
    const pushPole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.14, 16), knurledChromeMat);
    pushPole.position.set(sx, 0.58, 0.46);
    pushPole.rotation.x = 0.12;
    pushPole.castShadow = true;
    sled.add(pushPole);
  });
  const sledDeck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.055, 0.72), darkAnodizedMat);
  sledDeck.position.set(0, 0.09, -0.04);
  sledDeck.castShadow = true;
  sled.add(sledDeck);
  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 14), chromeMat);
  centerPin.position.set(0, 0.43, -0.04);
  sled.add(centerPin);
  [0.16, 0.245, 0.325].forEach((py, pi) => {
    const pl = buildCompetitionPlate(0.32 - pi * 0.025, 0.072, [p25Tex, p20Tex, p15Tex][pi]);
    pl.rotation.z = Math.PI / 2;
    pl.position.set(0, py, -0.04);
    sled.add(pl);
  });
  sled.position.set(0, 0, -7.9);
  scene.add(sled);

  // Zone 0: 3 Power Smith Bays
  const smithMirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.7, 13.8), mirrorMat);
  smithMirror.position.set(-13.58, 2.25, -2.5);
  scene.add(smithMirror);
  [-9.45, 4.45].forEach((mz) => {
    const vLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.7, 0.05), goldEmissive);
    vLed.position.set(-13.54, 2.25, mz);
    scene.add(vLed);
  });

  const chinCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.12, 3.04, 0.24),
    new THREE.Vector3(-0.55, 3.16, 0.36),
    new THREE.Vector3(0.55, 3.16, 0.36),
    new THREE.Vector3(1.12, 3.04, 0.24),
  ]);
  const chinBarGeo = new THREE.TubeGeometry(chinCurve, 22, 0.022, 12, false);

  type SmithStation = {
    bar: THREE.Group;
    plates: { mesh: THREE.Group; side: number; pi: number; start: THREE.Vector3; end: THREE.Vector3 }[];
    startBar: THREE.Vector3;
    endBar: THREE.Vector3;
    idx: number;
  };
  const smithStations: SmithStation[] = [];
  [-7.4, -2.5, 2.4].forEach((sz, idx) => {
    const g = new THREE.Group();
    g.position.set(-8.6, 0, sz);
    g.rotation.y = Math.PI / 2;
    scene.add(g);
    addContactShadow(g, 0, 0, 4.0, 3.3, 0.01);

    const platBase = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.065, 2.75), rubberPlateMat);
    platBase.position.y = 0.033;
    platBase.receiveShadow = true;
    g.add(platBase);
    const platWood = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.072, 2.58), walnutMat);
    platWood.position.y = 0.036;
    platWood.receiveShadow = true;
    g.add(platWood);
    const platTrim = new THREE.Mesh(new THREE.BoxGeometry(3.52, 0.02, 2.79), brassMat);
    platTrim.position.y = 0.015;
    g.add(platTrim);

    [-1.16, 1.16].forEach((ux) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 1.84), darkAnodizedMat);
      foot.position.set(ux, 0.11, -0.1);
      foot.castShadow = true;
      g.add(foot);
      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 3.06, 0.12), uprightSteelMat);
      frontPost.position.set(ux, 1.6, 0.24);
      frontPost.rotation.x = -0.1;
      frontPost.castShadow = true;
      g.add(frontPost);
      const rearShroud = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.06, 0.24), steelMat);
      rearShroud.position.set(ux, 1.6, -0.78);
      rearShroud.castShadow = true;
      g.add(rearShroud);
      const topGusset = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 1.22), darkAnodizedMat);
      topGusset.position.set(ux, 3.08, -0.25);
      g.add(topGusset);
      const guideRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.86, 18), chromeMat);
      guideRod.position.set(ux * 0.9, 1.54, 0.05);
      guideRod.rotation.x = -0.1;
      g.add(guideRod);
      const car = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.24, 18), darkAnodizedMat);
      car.position.set(ux * 0.9, 1.48, 0.06);
      g.add(car);
      const stop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.24), darkAnodizedMat);
      stop.position.set(ux * 0.92, 0.72, 0.14);
      g.add(stop);
      const pinKnob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), brassMat);
      pinKnob.position.set(ux * 0.92, 0.72, 0.27);
      g.add(pinKnob);
      [0.78, 1.46].forEach((py, hi) => {
        const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 14), chromeMat);
        horn.rotation.z = Math.PI / 2;
        horn.position.set(ux + (ux < 0 ? -0.2 : 0.2), py, -0.78);
        g.add(horn);
        const stored = buildCompetitionPlate(hi === 0 ? 0.28 : 0.23, 0.055, hi === 0 ? p20Tex : p15Tex);
        stored.position.set(ux + (ux < 0 ? -0.18 : 0.18), py, -0.78);
        g.add(stored);
      });
    });

    const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.16, 0.14), darkAnodizedMat);
    headerBeam.position.set(0, 3.09, 0.1);
    g.add(headerBeam);
    const headerGold = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.035, 0.155), brassMat);
    headerGold.position.set(0, 3.09, 0.1);
    g.add(headerGold);
    g.add(new THREE.Mesh(chinBarGeo, knurledChromeMat));

    const benchG = new THREE.Group();
    const bSpine = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 1.24), darkAnodizedMat);
    bSpine.position.set(0, 0.34, -0.12);
    benchG.add(bSpine);
    [-0.54, 0.4].forEach((bz) => {
      const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.07), steelMat);
      bLeg.position.set(0, 0.19, bz);
      benchG.add(bLeg);
    });
    const padGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.34, 1.22, 0.06), {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    padGeo.rotateX(Math.PI / 2);
    const bPad = new THREE.Mesh(padGeo, leatherMat);
    bPad.position.set(0, 0.48, -0.12);
    bPad.castShadow = true;
    benchG.add(bPad);
    benchG.position.set(0, 0.02, -0.05);
    g.add(benchG);

    const bar = buildOlympicBarbell();
    const startBar = new THREE.Vector3(0, 0.14, 1.18);
    const endBar = new THREE.Vector3(0, 1.48, 0.06);
    bar.position.copy(startBar);
    g.add(bar);

    const plates: SmithStation["plates"] = [];
    const plateDefs = [
      { rad: 0.33, thick: 0.065, offset: 0.13, tex: p25Tex },
      { rad: 0.29, thick: 0.058, offset: 0.205, tex: p20Tex },
      { rad: 0.24, thick: 0.05, offset: 0.27, tex: p15Tex },
    ];
    [-1, 1].forEach((s) => {
      plateDefs.forEach((pd, pi) => {
        const pGroup = buildCompetitionPlate(pd.rad, pd.thick, pd.tex);
        const startPos = new THREE.Vector3(s * (1.42 + pi * 0.14), 0.11 + pi * 0.055, 0.96 - pi * 0.18);
        const endPos = new THREE.Vector3(s * (1.09 + pd.offset), 1.48, 0.06);
        pGroup.position.copy(startPos);
        pGroup.rotation.z = Math.PI / 2;
        g.add(pGroup);
        plates.push({ mesh: pGroup, side: s, pi, start: startPos, end: endPos });
      });
    });

    smithStations.push({ bar, plates, startBar, endBar, idx });
  });

  // Zone 2: Free Weights
  const fwGroup = new THREE.Group();
  fwGroup.position.set(9.2, 0, -5.0);
  scene.add(fwGroup);
  const fwWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.4, 10.8), darkAnodizedMat);
  fwWall.position.set(4.15, 2.2, 0);
  fwGroup.add(fwWall);
  const fwMirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.5, 9.8), mirrorMat);
  fwMirror.position.set(3.98, 2.3, 0);
  fwGroup.add(fwMirror);
  const fwHaloTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 9.9), goldEmissive);
  fwHaloTop.position.set(3.96, 4.08, 0);
  fwGroup.add(fwHaloTop);
  const fwHaloBot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 9.9), goldEmissive);
  fwHaloBot.position.set(3.96, 0.52, 0);
  fwGroup.add(fwHaloBot);

  addContactShadow(fwGroup, 2.9, 0, 1.5, 9.8, 0.012);
  [-4.4, -1.5, 1.5, 4.4].forEach((lz) => {
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 0.08), steelMat);
    legF.position.set(2.58, 0.52, lz);
    legF.castShadow = true;
    fwGroup.add(legF);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.24, 0.08), steelMat);
    legB.position.set(3.22, 0.62, lz);
    legB.castShadow = true;
    fwGroup.add(legB);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.1), darkAnodizedMat);
    foot.position.set(2.9, 0.03, lz);
    fwGroup.add(foot);
  });
  [
    [2.7, 0.36],
    [2.88, 0.74],
    [3.06, 1.12],
  ].forEach(([rx, ry]) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 9.2), darkAnodizedMat);
    rail.position.set(rx, ry, 0);
    rail.rotation.z = 0.24;
    fwGroup.add(rail);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.06, 9.2), brassMat);
    lip.position.set(rx - 0.19, ry - 0.03, 0);
    fwGroup.add(lip);
  });

  const seatPadGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.42, 0.34, 0.05), {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  seatPadGeo.rotateX(Math.PI / 2);
  const backPadGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.88, 0.32, 0.05), {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 3,
  });
  backPadGeo.rotateX(Math.PI / 2);

  [-3.1, 0, 3.1].forEach((bz) => {
    const bg = new THREE.Group();
    addContactShadow(bg, 0, 0, 2.0, 0.9, 0.012);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.1), darkAnodizedMat);
    spine.position.set(0, 0.34, 0);
    bg.add(spine);
    [-0.58, 0.58].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.48), steelMat);
      leg.position.set(lx, 0.16, 0);
      bg.add(leg);
    });
    const seat = new THREE.Mesh(seatPadGeo, leatherMat);
    seat.position.set(-0.46, 0.48, 0);
    seat.castShadow = true;
    bg.add(seat);
    const backPad = new THREE.Mesh(backPadGeo, leatherMat);
    backPad.position.set(0.24, 0.58, 0);
    backPad.rotation.z = 0.24;
    backPad.castShadow = true;
    bg.add(backPad);
    const chromeStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 10), chromeMat);
    chromeStrut.position.set(0.32, 0.44, 0);
    chromeStrut.rotation.z = -0.35;
    bg.add(chromeStrut);
    bg.position.set(-0.45, 0, bz);
    fwGroup.add(bg);
  });

  const fwDumbbells: {
    mesh: THREE.Group;
    startPos: THREE.Vector3;
    endPos: THREE.Vector3;
    startRotY: number;
    delay: number;
    arcH: number;
  }[] = [];
  for (let i = 0; i < 10; i++) {
    const kg = 24 + i * 4;
    const scale = 0.84 + (i / 10) * 0.26;
    const db = buildProDumbbell(kg, scale);
    const zSlot = -3.8 + i * 0.84;
    const tier = i % 2 === 0 ? 1 : 2;
    const startPos = new THREE.Vector3(0.75 + (i % 3) * 0.38, 0.115 * scale, zSlot + ((i % 2) - 0.5) * 0.35);
    const endPos = new THREE.Vector3(tier === 1 ? 2.84 : 3.02, tier === 1 ? 0.85 : 1.23, zSlot);
    const startRotY = i % 2 ? 0.48 : -0.62;
    db.position.copy(startPos);
    db.rotation.y = startRotY;
    fwGroup.add(db);
    fwDumbbells.push({ mesh: db, startPos, endPos, startRotY, delay: i * 0.12, arcH: 0.42 + (i % 3) * 0.14 });
  }

  // Zone 3: Cardio Curve
  const cardioGroup = new THREE.Group();
  cardioGroup.position.set(9.2, 0, 5.8);
  scene.add(cardioGroup);
  const glassPane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.9, 9.8), glassMat);
  glassPane.position.set(4.15, 2.45, 0);
  cardioGroup.add(glassPane);
  [-4.8, -2.4, 0, 2.4, 4.8].forEach((mz) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.05, 0.12), darkAnodizedMat);
    mullion.position.set(4.15, 2.52, mz);
    cardioGroup.add(mullion);
  });
  [0.08, 4.98].forEach((ty) => {
    const transom = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 9.9), darkAnodizedMat);
    transom.position.set(4.15, ty, 0);
    cardioGroup.add(transom);
  });

  const tmShape = new THREE.Shape();
  tmShape.moveTo(-0.98, 0.18);
  tmShape.quadraticCurveTo(0, -0.02, 0.98, 0.26);
  tmShape.lineTo(0.98, 0.38);
  tmShape.quadraticCurveTo(0, 0.14, -0.98, 0.3);
  tmShape.closePath();
  const tmSideGeo = new THREE.ExtrudeGeometry(tmShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.016,
    bevelSegments: 3,
  });
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.96, 0),
    new THREE.Vector3(0.3, 1.08, 0),
    new THREE.Vector3(0.76, 1.32, 0),
    new THREE.Vector3(0.84, 0.32, 0),
  ]);
  const railTubeGeo = new THREE.TubeGeometry(railCurve, 26, 0.025, 14, false);

  const tmBeltSlats: { mesh: THREE.Mesh; baseU: number; speed: number }[] = [];
  [-3.4, -1.7, 0, 1.7, 3.4].forEach((tz, tmIdx) => {
    const tm = new THREE.Group();
    addContactShadow(tm, 0, 0, 2.35, 1.15, 0.012);
    for (let s = -9; s <= 9; s++) {
      const u = s / 9;
      const slatY = 0.15 + u * u * 0.16 + u * 0.04;
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.092, 0.042, 0.62), rubberPlateMat);
      slat.position.set(u * 0.88, slatY, 0);
      slat.rotation.z = u * 0.28 + 0.04;
      slat.castShadow = true;
      tm.add(slat);
      tmBeltSlats.push({ mesh: slat, baseU: u, speed: 0.42 + (tmIdx % 2) * 0.12 });
    }
    [-0.38, 0.3].forEach((sz) => {
      const side = new THREE.Mesh(tmSideGeo, steelMat);
      side.position.set(0, 0.06, sz);
      side.castShadow = true;
      tm.add(side);
    });
    [-0.36, 0.36].forEach((sz) => {
      const rail = new THREE.Mesh(railTubeGeo, chromeMat);
      rail.position.z = sz;
      rail.castShadow = true;
      tm.add(rail);
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.42, 14), rubberPlateMat);
      sleeve.rotation.z = Math.PI / 2 - 0.18;
      sleeve.position.set(0.06, 1.04, sz);
      tm.add(sleeve);
    });
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.18), darkAnodizedMat);
    mast.position.set(0.84, 1.24, 0);
    mast.rotation.z = 0.25;
    tm.add(mast);
    const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.58), darkAnodizedMat);
    bezel.position.set(0.84, 1.42, 0);
    bezel.rotation.z = 0.34;
    tm.add(bezel);
    const oled = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.28), consoleMat);
    oled.position.set(0.808, 1.43, 0);
    oled.rotation.y = -Math.PI / 2;
    oled.rotation.order = "YXZ";
    oled.rotation.x = 0.34;
    tm.add(oled);
    tm.position.set(1.35, 0, tz);
    cardioGroup.add(tm);
  });

  // Zone 4: Private Lounge
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(-8.6, 0, 8.2);
  scene.add(loungeGroup);
  const loungePad = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.055, 6.4), walnutMat);
  loungePad.position.y = 0.028;
  loungePad.receiveShadow = true;
  loungeGroup.add(loungePad);
  const loungeInlay = new THREE.Mesh(new THREE.BoxGeometry(8.48, 0.03, 6.48), brassMat);
  loungeInlay.position.y = 0.015;
  loungeGroup.add(loungeInlay);

  addContactShadow(loungeGroup, 0, 0, 3.3, 2.2, 0.06);
  const marbleTopGeo = new THREE.ExtrudeGeometry(roundedRectShape(2.68, 1.56, 0.42), {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  marbleTopGeo.rotateX(Math.PI / 2);
  const marbleTop = new THREE.Mesh(marbleTopGeo, marbleMat);
  marbleTop.position.set(0, 0.51, 0);
  marbleTop.castShadow = true;
  marbleTop.receiveShadow = true;
  loungeGroup.add(marbleTop);
  [-0.72, 0.72].forEach((px) => {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.4, 28), walnutMat);
    drum.position.set(px, 0.24, 0);
    drum.castShadow = true;
    loungeGroup.add(drum);
    const drumRing = new THREE.Mesh(new THREE.CylinderGeometry(0.345, 0.345, 0.04, 28), brassMat);
    drumRing.position.set(px, 0.06, 0);
    loungeGroup.add(drumRing);
  });
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.02, 28), brassMat);
  tray.position.set(-0.35, 0.535, 0.05);
  loungeGroup.add(tray);

  function buildClubSofa(seats: number) {
    const sg = new THREE.Group();
    const totalW = seats * 0.88 + 0.36;
    addContactShadow(sg, 0, 0, totalW + 0.4, 1.35, 0.06);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.1, 0.96), walnutMat);
    frame.position.set(0, 0.2, 0);
    frame.castShadow = true;
    sg.add(frame);
    const cGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.84, 0.78, 0.12), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    cGeo.rotateX(Math.PI / 2);
    const bGeo = new THREE.ExtrudeGeometry(roundedRectShape(0.82, 0.46, 0.1), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.045,
      bevelSegments: 4,
    });
    for (let i = 0; i < seats; i++) {
      const sx = (i - (seats - 1) / 2) * 0.88;
      const sc = new THREE.Mesh(cGeo, leatherMat);
      sc.position.set(sx, 0.42, 0.06);
      sc.castShadow = true;
      sg.add(sc);
      const bc = new THREE.Mesh(bGeo, leatherMat);
      bc.position.set(sx, 0.64, -0.34);
      bc.rotation.x = -0.18;
      bc.castShadow = true;
      sg.add(bc);
    }
    const shell = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.58, 0.08), walnutMat);
    shell.position.set(0, 0.62, -0.44);
    shell.rotation.x = -0.12;
    sg.add(shell);
    [-totalW / 2 + 0.09, totalW / 2 - 0.09].forEach((ax) => {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.88, 18), leatherMat);
      arm.rotation.x = Math.PI / 2;
      arm.position.set(ax, 0.5, 0);
      arm.castShadow = true;
      sg.add(arm);
    });
    if (seats > 1) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.11), cognacPillowMat);
      pil.position.set(-totalW / 2 + 0.38, 0.58, -0.14);
      pil.rotation.set(-0.22, 0.34, 0.12);
      sg.add(pil);
    }
    [
      [-totalW / 2 + 0.14, -0.38],
      [totalW / 2 - 0.14, -0.38],
      [-totalW / 2 + 0.14, 0.38],
      [totalW / 2 - 0.14, 0.38],
    ].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.014, 0.18, 12), brassMat);
      leg.position.set(lx, 0.1, lz);
      sg.add(leg);
    });
    return sg;
  }

  const mainSofa = buildClubSofa(3);
  mainSofa.position.set(0, 0, -1.92);
  loungeGroup.add(mainSofa);
  const chairL = buildClubSofa(1);
  chairL.position.set(-2.35, 0, 0.15);
  chairL.rotation.y = Math.PI / 2;
  loungeGroup.add(chairL);
  const chairR = buildClubSofa(1);
  chairR.position.set(2.35, 0, 0.15);
  chairR.rotation.y = -Math.PI / 2;
  loungeGroup.add(chairR);

  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 2.35, 14), brassMat);
  lampPole.position.set(-3.4, 1.2, -2.3);
  loungeGroup.add(lampPole);
  const lampGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.22, 22, 22), goldEmissive);
  lampGlobe.position.set(-3.4, 2.42, -2.3);
  loungeGroup.add(lampGlobe);

  const planter = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.62, 22), darkAnodizedMat);
  pot.position.y = 0.31;
  pot.castShadow = true;
  planter.add(pot);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1.35, 10), walnutMat);
  trunk.position.y = 1.1;
  planter.add(trunk);
  [
    [0, 1.85, 0, 0.42],
    [-0.24, 1.65, 0.16, 0.3],
    [0.22, 1.72, -0.15, 0.32],
    [0.06, 2.1, 0.08, 0.28],
  ].forEach(([fx, fy, fz, fr]) => {
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(fr, 2), foliageMat);
    crown.position.set(fx, fy, fz);
    crown.castShadow = true;
    planter.add(crown);
  });
  planter.position.set(3.35, 0.05, -2.25);
  loungeGroup.add(planter);

  const loungeSupps: { mesh: THREE.Group; startPos: THREE.Vector3; endPos: THREE.Vector3; delay: number }[] = [];
  const suppSpecs = [
    { r: 0.145, h: 0.37, x: -0.76, z: -0.18, startY: 3.1, title: "WHEY ISO", sub: "28G PURE" },
    { r: 0.092, h: 0.43, x: -0.28, z: 0.16, startY: 3.5, title: "HYDRATE", sub: "ELECTROLYTE" },
    { r: 0.125, h: 0.26, x: 0.12, z: -0.15, startY: 3.3, title: "CREATINE", sub: "MICRONIZED" },
    { r: 0.118, h: 0.32, x: 0.5, z: 0.14, startY: 3.7, title: "IGNITE", sub: "PRE-TRAIN" },
    { r: 0.086, h: 0.35, x: 0.84, z: -0.1, startY: 3.4, title: "RECOVER", sub: "EAA + MAG" },
  ];
  suppSpecs.forEach((sp, i) => {
    const bottle = new THREE.Group();
    const lblMat = new THREE.MeshStandardMaterial({
      map: makeSupplementLabelTex(sp.title, sp.sub),
      roughness: 0.3,
      metalness: 0.28,
      envMapIntensity: 1.25,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(sp.r, sp.r * 0.95, sp.h, 28), lblMat);
    body.position.y = sp.h / 2;
    body.castShadow = true;
    bottle.add(body);
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.78, sp.r, 0.045, 28), darkAnodizedMat);
    shoulder.position.y = sp.h + 0.022;
    bottle.add(shoulder);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.78, sp.r * 0.78, 0.065, 28), brassMat);
    lid.position.y = sp.h + 0.072;
    bottle.add(lid);
    const startPos = new THREE.Vector3(sp.x * 1.9, sp.startY, sp.z * 2.1);
    const endPos = new THREE.Vector3(sp.x, 0.535, sp.z);
    bottle.position.copy(startPos);
    loungeGroup.add(bottle);
    loungeSupps.push({ mesh: bottle, startPos, endPos, delay: i * 0.18 });
  });

  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(180 * 3);
  for (let i = 0; i < 180; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 24;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 4.6;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustPts = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: 0xf0d49c, size: 0.045, transparent: true, opacity: 0.3 }),
  );
  scene.add(dustPts);

  const BIRD_POS = new THREE.Vector3(24, 19.5, 22.5);
  const BIRD_LOOK = new THREE.Vector3(0, 0.8, 0);

  const ZONE_TOURS = [
    {
      id: 0,
      pinPos: new THREE.Vector3(-8.6, 3.6, -2.5),
      shortLabel: "01 · Smith Bays",
      tag: "Zone 01 · Staggered Mechanical Sequence",
      title: "SMITH & POWER BAY",
      desc: "Camera swoops seamlessly into all three walnut Smith stations as barbells rack smoothly and calibrated plates slide flush.",
      dur: 8.6,
      targetFov: 35,
      camPts: [
        BIRD_POS.clone(),
        new THREE.Vector3(-2.6, 4.5, 6.8),
        new THREE.Vector3(-4.0, 1.72, 3.8),
        new THREE.Vector3(-4.1, 1.66, -2.5),
        new THREE.Vector3(-4.1, 1.7, -8.2),
      ],
      lookPts: [
        BIRD_LOOK.clone(),
        new THREE.Vector3(-8.6, 1.52, 2.4),
        new THREE.Vector3(-8.6, 1.45, 2.2),
        new THREE.Vector3(-8.6, 1.45, -2.5),
        new THREE.Vector3(-8.6, 1.45, -7.4),
      ],
    },
    {
      id: 1,
      pinPos: new THREE.Vector3(0, 2.4, 0),
      shortLabel: "02 · 25m Turf Track",
      tag: "Zone 02 · End-to-End Runner Tracking Shot",
      title: "SLED TURF TRACK",
      desc: "Diving straight onto the illuminated 25-meter sprint corridor and gliding end-to-end all the way to the loaded prowler sled.",
      dur: 8.8,
      targetFov: 37,
      camPts: [
        BIRD_POS.clone(),
        new THREE.Vector3(0.4, 5.0, 13.5),
        new THREE.Vector3(0, 1.38, 9.8),
        new THREE.Vector3(0, 1.34, 0.8),
        new THREE.Vector3(0, 1.28, -5.6),
      ],
      lookPts: [
        BIRD_LOOK.clone(),
        new THREE.Vector3(0, 1.0, 1.5),
        new THREE.Vector3(0, 0.92, -4.5),
        new THREE.Vector3(0, 0.82, -9.5),
        new THREE.Vector3(0, 0.65, -11.5),
      ],
    },
    {
      id: 2,
      pinPos: new THREE.Vector3(9.4, 2.8, -5.0),
      shortLabel: "03 · Free Weights",
      tag: "Zone 03 · Choreographed Rerack Dolly",
      title: "FREE WEIGHTS WALL",
      desc: "Tracking along the adjustable leather benches and backlit mirror wall as floor dumbbells lift gracefully into the 3-tier steel rack.",
      dur: 8.2,
      targetFov: 35,
      camPts: [
        BIRD_POS.clone(),
        new THREE.Vector3(5.6, 4.5, 2.6),
        new THREE.Vector3(6.4, 1.62, -0.8),
        new THREE.Vector3(6.3, 1.58, -5.0),
        new THREE.Vector3(6.3, 1.6, -9.0),
      ],
      lookPts: [
        BIRD_LOOK.clone(),
        new THREE.Vector3(11.4, 1.15, -1.8),
        new THREE.Vector3(11.8, 1.12, -2.6),
        new THREE.Vector3(11.8, 1.1, -5.0),
        new THREE.Vector3(11.8, 1.1, -8.2),
      ],
    },
    {
      id: 3,
      pinPos: new THREE.Vector3(9.4, 2.8, 5.8),
      shortLabel: "04 · Cardio Curve",
      tag: "Zone 04 · Panoramic Glass Glide",
      title: "GLASS CARDIO CURVE",
      desc: "Sweeping down the sculpted curved slat-belt treadmill lane beside the floor-to-ceiling tinted architectural glass curtain wall.",
      dur: 7.8,
      targetFov: 36,
      camPts: [
        BIRD_POS.clone(),
        new THREE.Vector3(5.8, 4.4, 12.2),
        new THREE.Vector3(7.4, 1.64, 9.6),
        new THREE.Vector3(7.3, 1.58, 5.8),
        new THREE.Vector3(7.3, 1.58, 1.6),
      ],
      lookPts: [
        BIRD_LOOK.clone(),
        new THREE.Vector3(10.8, 1.16, 7.6),
        new THREE.Vector3(10.8, 1.12, 6.2),
        new THREE.Vector3(10.8, 1.1, 4.6),
        new THREE.Vector3(10.8, 1.08, 1.8),
      ],
    },
    {
      id: 4,
      pinPos: new THREE.Vector3(-8.6, 2.6, 8.2),
      shortLabel: "05 · Private Lounge",
      tag: "Zone 05 · Recovery Suite Showcase",
      title: "PRIVATE LOUNGE",
      desc: "Dropping into the walnut-and-leather club lounge as five foil-labeled supplement canisters descend cleanly onto the marble table.",
      dur: 8.0,
      targetFov: 34,
      camPts: [
        BIRD_POS.clone(),
        new THREE.Vector3(-3.8, 4.5, 13.6),
        new THREE.Vector3(-5.9, 1.68, 11.1),
        new THREE.Vector3(-8.6, 1.52, 11.2),
        new THREE.Vector3(-11.1, 1.54, 10.2),
      ],
      lookPts: [
        BIRD_LOOK.clone(),
        new THREE.Vector3(-8.6, 0.72, 8.2),
        new THREE.Vector3(-8.6, 0.68, 8.2),
        new THREE.Vector3(-8.6, 0.66, 8.2),
        new THREE.Vector3(-8.6, 0.66, 8.2),
      ],
    },
  ];

  // Clear any old pins safely and attach projected 3D pins via DOM nodes (no innerHTML interpolation of user input)
  pinsEl.textContent = "";
  const pinEls = ZONE_TOURS.map((z) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className =
      "pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 glass-panel hover:bg-gold hover:text-obsidian text-bone border border-gold/45 rounded-full px-3 py-1 font-mono text-[9px] tracking-[0.18em] uppercase transition-colors cursor-pointer flex items-center gap-1.5 shadow-lg whitespace-nowrap";
    const dot = document.createElement("span");
    dot.className = "w-1.5 h-1.5 rounded-full bg-gold";
    const text = document.createElement("span");
    text.textContent = z.shortLabel;
    b.appendChild(dot);
    b.appendChild(text);
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      stopCinemaReel();
      startFlyInto(z.id);
    });
    pinsEl.appendChild(b);
    return b;
  });

  function tagSpec(obj: THREE.Object3D, key: string) {
    obj.traverse((ch) => {
      if ((ch as THREE.Mesh).isMesh) ch.userData.specKey = key;
    });
  }
  smithStations.forEach((st) => {
    if (st.bar.parent) tagSpec(st.bar.parent, "smith");
  });
  tagSpec(sled, "sled");
  tagSpec(fwGroup, "dumbbells");
  tagSpec(cardioGroup, "treadmill");
  tagSpec(loungeGroup, "lounge");

  const TOD_PRESETS: Record<
    TodKey,
    { bg: number; fog: number; sunCol: number; sunInt: number; sunPos: [number, number, number]; hemiInt: number; poolMul: number; ledInt: number; shaftOp: number }
  > = {
    dawn: { bg: 0x11151d, fog: 0x11151d, sunCol: 0xffe6cc, sunInt: 3.4, sunPos: [26, 20, 12], hemiInt: 0.72, poolMul: 0.65, ledInt: 1.5, shaftOp: 0.042 },
    golden: { bg: 0x06070a, fog: 0x06070a, sunCol: 0xffeed0, sunInt: 2.5, sunPos: [18, 29, 15], hemiInt: 0.36, poolMul: 1.0, ledInt: 2.4, shaftOp: 0.026 },
    midnight: { bg: 0x030407, fog: 0x030407, sunCol: 0x7096c8, sunInt: 0.9, sunPos: [-16, 26, -14], hemiInt: 0.2, poolMul: 1.45, ledInt: 3.4, shaftOp: 0.036 },
    cad: { bg: 0x040812, fog: 0x040812, sunCol: 0xdcc08e, sunInt: 0.6, sunPos: [18, 29, 15], hemiInt: 0.25, poolMul: 0.3, ledInt: 3.6, shaftOp: 0.015 },
  };
  let activeTod = TOD_PRESETS.golden;
  let isCadMode = false;
  const cadWireMat = new THREE.MeshBasicMaterial({ color: 0xdcc08e, wireframe: true, transparent: true, opacity: 0.36 });
  const cadGrid = new THREE.GridHelper(34, 34, 0xdcc08e, 0x1e2c42);
  cadGrid.position.y = 0.035;
  cadGrid.visible = false;
  scene.add(cadGrid);
  const todBgCur = new THREE.Color(0x06070a);
  const todSunCur = new THREE.Color(0xffeed0);

  function setCadMode(enable: boolean) {
    if (enable === isCadMode) return;
    isCadMode = enable;
    cadGrid.visible = enable;
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || mesh === wallSign || mesh === plaza) return;
      if (mesh.material === shaftMat || (mesh.material && (mesh.material as THREE.MeshBasicMaterial).map === shadowTex)) return;
      if (enable) {
        if (!mesh.userData.origMat) mesh.userData.origMat = mesh.material;
        mesh.material = cadWireMat;
      } else if (mesh.userData.origMat) {
        mesh.material = mesh.userData.origMat;
      }
    });
  }

  function applyTod(key: TodKey, silent = false) {
    activeTod = TOD_PRESETS[key];
    setCadMode(key === "cad");
    callbacks.onTodChange(key);
    if (!silent) cinemaAudio.whoosh();
  }

  function updateBrand(brandName: string, accentHex: string) {
    const hex = accentHex || "#dcc08e";
    const col = new THREE.Color(hex);
    brassMat.color.copy(col);
    goldEmissive.color.copy(col).lerp(new THREE.Color(0xffffff), 0.35);
    goldEmissive.emissive.copy(col);
    shaftMat.color.copy(col);
    cadWireMat.color.copy(col);
    const newTex = makeWallSignTex(brandName, hex);
    if (wallSignMat.map) wallSignMat.map.dispose();
    wallSignMat.map = newTex;
    wallSignMat.needsUpdate = true;
  }

  let mode: "bird" | "tour" | "returning" = "bird";
  let activeTour: (typeof ZONE_TOURS)[number] | null = null;
  let activeIdx = -1;
  let tourCurve: THREE.CatmullRomCurve3 | null = null;
  let lookCurve: THREE.CatmullRomCurve3 | null = null;
  let tourT = 0;
  let orbitYaw = 0.78;
  let orbitPitch = 0.6;
  let orbitDist = 33.0;
  let freeYaw = 0;
  let freePitch = 0;
  let dragging = false;
  let dragDist = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let hoverNX = 0;
  let hoverNY = 0;
  const curCam = BIRD_POS.clone();
  const curLook = BIRD_LOOK.clone();
  const projV = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let firedCues = new Set<string>();
  let reelActive = false;
  const REEL_TODS: TodKey[] = ["golden", "dawn", "golden", "midnight", "midnight"];

  function emitState() {
    callbacks.onModeChange({
      mode,
      activeIdx,
      tag: activeTour?.tag ?? "",
      title: activeTour?.title ?? "",
      desc: activeTour?.desc ?? "",
      camLabel:
        mode === "tour" && activeTour
          ? `FLYING INSIDE · ${activeTour.title}`
          : "ARCHVIZ 3D · DRAG TO ORBIT · CLICK EQUIPMENT",
      reelActive,
    });
  }

  function resetZoneProps() {
    firedCues = new Set();
    freeYaw = 0;
    freePitch = 0;
    sled.position.set(0, 0, -7.9);
    smithStations.forEach((st) => {
      st.bar.position.copy(st.startBar);
      st.plates.forEach((pl) => {
        pl.mesh.position.copy(pl.start);
        pl.mesh.rotation.set(0, 0, Math.PI / 2);
      });
    });
    fwDumbbells.forEach((d) => {
      d.mesh.position.copy(d.startPos);
      d.mesh.rotation.set(0, d.startRotY, 0);
    });
    loungeSupps.forEach((s) => {
      s.mesh.position.copy(s.startPos);
      s.mesh.rotation.set(0, 0, 0);
    });
  }

  function startFlyInto(idx: number) {
    activeIdx = idx;
    activeTour = ZONE_TOURS[idx];
    resetZoneProps();
    callbacks.onShowSpec(null);
    cinemaAudio.whoosh();
    tourCurve = new THREE.CatmullRomCurve3([curCam.clone(), ...activeTour.camPts.slice(1)]);
    lookCurve = new THREE.CatmullRomCurve3([curLook.clone(), ...activeTour.lookPts.slice(1)]);
    tourT = 0;
    mode = "tour";
    pinsEl.style.opacity = "0";
    pinsEl.style.pointerEvents = "none";
    emitState();
  }

  function returnToBirdsEye() {
    if (mode === "bird") return;
    mode = "returning";
    tourT = 0;
    freeYaw = 0;
    freePitch = 0;
    callbacks.onShowSpec(null);
    cinemaAudio.whoosh();
    const targetBird = new THREE.Vector3(
      Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
      Math.sin(orbitPitch) * orbitDist,
      Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
    );
    tourCurve = new THREE.CatmullRomCurve3([
      curCam.clone(),
      curCam.clone().lerp(targetBird, 0.45).add(new THREE.Vector3(0, 6.5, 0)),
      targetBird,
    ]);
    lookCurve = new THREE.CatmullRomCurve3([curLook.clone(), BIRD_LOOK.clone()]);
    emitState();
  }

  function stopCinemaReel() {
    if (!reelActive) return;
    reelActive = false;
    stageEl.classList.remove("cinema-reel-active");
    emitState();
  }

  function toggleReel() {
    if (reelActive) {
      stopCinemaReel();
      returnToBirdsEye();
      return;
    }
    reelActive = true;
    stageEl.classList.add("cinema-reel-active");
    applyTod(REEL_TODS[0], true);
    startFlyInto(0);
  }

  const onDown = (x: number, y: number, target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (el?.closest("button") || el?.closest("#archSpecCard")) return;
    dragging = true;
    dragDist = 0;
    lastDragX = x;
    lastDragY = y;
  };
  const onMove = (x: number, y: number) => {
    const r = stageEl.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      hoverNX = ((x - r.left) / r.width - 0.5) * 2;
      hoverNY = ((y - r.top) / r.height - 0.5) * 2;
    }
    if (!dragging) return;
    const dx = x - lastDragX;
    const dy = y - lastDragY;
    dragDist += Math.hypot(dx, dy);
    if (mode === "bird") {
      orbitYaw -= dx * 0.0055;
      orbitPitch = clamp(orbitPitch + dy * 0.004, 0.3, 1.12);
    } else if (mode === "tour") {
      freeYaw = clamp(freeYaw - dx * 0.0045, -0.85, 0.85);
      freePitch = clamp(freePitch - dy * 0.0035, -0.35, 0.35);
    }
    lastDragX = x;
    lastDragY = y;
  };
  const onUp = (x: number, y: number, target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (dragging && dragDist < 6 && el && !el.closest("button") && !el.closest("#archSpecCard")) {
      const r = canvasEl.getBoundingClientRect();
      pointerNDC.x = ((x - r.left) / r.width) * 2 - 1;
      pointerNDC.y = -((y - r.top) / r.height) * 2 + 1;
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      const hit = hits.find((h) => h.object?.userData?.specKey);
      if (hit) {
        const spec = SPEC_DB[String(hit.object.userData.specKey)];
        if (spec) {
          callbacks.onShowSpec(spec);
          cinemaAudio.glassClink();
        }
      } else {
        callbacks.onShowSpec(null);
      }
    }
    dragging = false;
  };

  const handleMouseDown = (e: MouseEvent) => onDown(e.clientX, e.clientY, e.target);
  const handleMouseUp = (e: MouseEvent) => onUp(e.clientX, e.clientY, e.target);
  const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY, e.target);
  };
  const handleTouchEnd = () => {
    dragging = false;
  };
  const handleTouchMove = (e: TouchEvent) => {
    if (dragging && e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
  };
  const handleWheel = (e: WheelEvent) => {
    if (mode !== "bird") return;
    if (Math.abs(e.deltaY) > 0 && e.ctrlKey) {
      e.preventDefault();
      orbitDist = clamp(orbitDist + e.deltaY * 0.04, 22, 46);
    }
  };
  const handleResize = () => {
    const w = stageEl.offsetWidth;
    const h = Math.max(1, stageEl.offsetHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };

  stageEl.addEventListener("mousedown", handleMouseDown);
  window.addEventListener("mouseup", handleMouseUp);
  window.addEventListener("mousemove", handleMouseMove);
  stageEl.addEventListener("touchstart", handleTouchStart, { passive: true });
  window.addEventListener("touchend", handleTouchEnd);
  window.addEventListener("touchmove", handleTouchMove, { passive: true });
  stageEl.addEventListener("wheel", handleWheel, { passive: false });
  window.addEventListener("resize", handleResize);

  let rafId = 0;
  let prevA = performance.now();
  const animate3D = (now: number) => {
    const dt = Math.min(0.05, (now - prevA) / 1000);
    prevA = now;
    const sec = now * 0.001;
    dustPts.rotation.y = sec * 0.014;

    todBgCur.lerp(new THREE.Color(activeTod.bg), 0.06);
    (scene.background as THREE.Color).copy(todBgCur);
    if (scene.fog) scene.fog.color.copy(todBgCur);
    todSunCur.lerp(new THREE.Color(activeTod.sunCol), 0.06);
    sunKey.color.copy(todSunCur);
    sunKey.intensity += (activeTod.sunInt - sunKey.intensity) * 0.06;
    sunKey.position.lerp(new THREE.Vector3(...activeTod.sunPos), 0.05);
    hemiLight.intensity += (activeTod.hemiInt - hemiLight.intensity) * 0.06;
    goldEmissive.emissiveIntensity += (activeTod.ledInt - goldEmissive.emissiveIntensity) * 0.06;
    shaftMat.opacity += (activeTod.shaftOp - shaftMat.opacity) * 0.06;
    zonePools.forEach((p) => {
      p.light.intensity += (p.base * activeTod.poolMul - p.light.intensity) * 0.06;
    });

    tmBeltSlats.forEach((sl) => {
      let u = sl.baseU - ((sec * sl.speed) % 2);
      while (u < -1) u += 2;
      while (u > 1) u -= 2;
      sl.mesh.position.x = u * 0.88;
      sl.mesh.position.y = 0.15 + u * u * 0.16 + u * 0.04;
      sl.mesh.rotation.z = u * 0.28 + 0.04;
    });

    let targetFov = 40;
    if (mode === "bird") {
      if (!dragging) orbitYaw += dt * 0.045;
      const desired = new THREE.Vector3(
        Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
        Math.sin(orbitPitch) * orbitDist,
        Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDist,
      );
      curCam.lerp(desired, 0.075);
      curLook.lerp(BIRD_LOOK, 0.075);
      pinsEl.style.opacity = "1";
      pinsEl.style.pointerEvents = "none";
    } else if (mode === "tour" && tourCurve && lookCurve && activeTour) {
      tourT = clamp(tourT + dt / activeTour.dur, 0, 1);
      const eased = smoothstep(0, 1, tourT);
      targetFov = activeTour.targetFov;
      const pt = tourCurve.getPoint(eased);
      const lk = lookCurve.getPoint(eased);
      pt.x += hoverNX * 0.14;
      pt.y += Math.sin(sec * 1.35) * 0.02 - hoverNY * 0.08;
      const lookOffset = new THREE.Vector3(
        Math.sin(freeYaw) * 3.8,
        freePitch * 2.4,
        (Math.cos(freeYaw) - 1) * 2.0,
      );
      lk.add(lookOffset);
      curCam.lerp(pt, 0.12);
      curLook.lerp(lk, 0.12);

      if (activeIdx === 0) {
        smithStations.forEach((st) => {
          const s = 0.2 + st.idx * 0.23;
          const uBar = smoothstep(s, s + 0.13, tourT);
          st.bar.position.lerpVectors(st.startBar, st.endBar, uBar);
          st.bar.position.y += Math.sin(uBar * Math.PI) * 0.14;
          if (uBar > 0.96 && !firedCues.has(`bar_${st.idx}`)) {
            firedCues.add(`bar_${st.idx}`);
            cinemaAudio.rackClick();
          }
          st.plates.forEach((pl) => {
            const ps = s + 0.11 + pl.pi * 0.045;
            const uPl = smoothstep(ps, ps + 0.12, tourT);
            pl.mesh.position.lerpVectors(pl.start, pl.end, uPl);
            pl.mesh.position.y += Math.sin(uPl * Math.PI) * 0.22;
            pl.mesh.rotation.z = (1 - uPl) * (Math.PI / 2);
            if (pl.side === 1 && uPl > 0.96 && !firedCues.has(`pl_${st.idx}_${pl.pi}`)) {
              firedCues.add(`pl_${st.idx}_${pl.pi}`);
              cinemaAudio.plateThud();
            }
          });
        });
      } else if (activeIdx === 1) {
        const uSled = smoothstep(0.26, 0.92, tourT);
        sled.position.z = -1.5 - uSled * 6.8;
      } else if (activeIdx === 2) {
        fwDumbbells.forEach((d, di) => {
          const u = smoothstep(0.22 + d.delay * 0.36, 0.44 + d.delay * 0.36, tourT);
          d.mesh.position.lerpVectors(d.startPos, d.endPos, u);
          d.mesh.position.y += Math.sin(u * Math.PI) * d.arcH;
          d.mesh.rotation.y = d.startRotY * (1 - u);
          d.mesh.rotation.z = Math.sin(u * Math.PI) * 0.26;
          if (u > 0.96 && di % 2 === 0 && !firedCues.has(`db_${di}`)) {
            firedCues.add(`db_${di}`);
            cinemaAudio.plateThud();
          }
        });
      } else if (activeIdx === 4) {
        loungeSupps.forEach((s, si) => {
          const u = smoothstep(0.24 + s.delay * 0.32, 0.5 + s.delay * 0.32, tourT);
          s.mesh.position.lerpVectors(s.startPos, s.endPos, u);
          s.mesh.rotation.y = (1 - u) * 1.4;
          s.mesh.rotation.z = (1 - u) * 0.16;
          if (u > 0.96 && !firedCues.has(`sup_${si}`)) {
            firedCues.add(`sup_${si}`);
            cinemaAudio.glassClink();
          }
        });
      }

      if (reelActive && tourT >= 0.995) {
        const nextZ = activeIdx + 1;
        if (nextZ < ZONE_TOURS.length) {
          applyTod(REEL_TODS[nextZ], true);
          startFlyInto(nextZ);
        } else {
          stopCinemaReel();
          applyTod("golden", true);
          returnToBirdsEye();
        }
      }
    } else if (mode === "returning" && tourCurve && lookCurve) {
      tourT = clamp(tourT + dt / 1.35, 0, 1);
      const eased = smoothstep(0, 1, tourT);
      curCam.lerp(tourCurve.getPoint(eased), 0.17);
      curLook.lerp(lookCurve.getPoint(eased), 0.17);
      if (tourT >= 0.99) {
        mode = "bird";
        emitState();
      }
    }

    camera.fov += (targetFov - camera.fov) * 0.08;
    camera.updateProjectionMatrix();
    camera.position.copy(curCam);
    camera.lookAt(curLook);
    renderer.render(scene, camera);

    if (mode === "bird") {
      const w = stageEl.offsetWidth;
      const h = stageEl.offsetHeight;
      ZONE_TOURS.forEach((z, i) => {
        projV.copy(z.pinPos).project(camera);
        pinEls[i].style.left = `${((projV.x * 0.5 + 0.5) * w).toFixed(1)}px`;
        pinEls[i].style.top = `${((-projV.y * 0.5 + 0.5) * h).toFixed(1)}px`;
      });
    }

    rafId = requestAnimationFrame(animate3D);
  };
  rafId = requestAnimationFrame(animate3D);

  return {
    flyInto: (idx, fromReel = false) => {
      if (!fromReel) stopCinemaReel();
      startFlyInto(idx);
    },
    returnToBirdsEye: () => {
      stopCinemaReel();
      returnToBirdsEye();
    },
    replayActive: () => {
      stopCinemaReel();
      if (activeIdx >= 0) startFlyInto(activeIdx);
    },
    toggleReel,
    setTod: applyTod,
    updateBrand,
    dispose: () => {
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("mousemove", handleMouseMove);
      stageEl.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      stageEl.removeEventListener("wheel", handleWheel);
      window.removeEventListener("resize", handleResize);
      pinsEl.textContent = "";
      renderer.dispose();
    },
  };
}
