const HOST_ID = "rose-host";

/** 精修海报的玻璃玫瑰：深蓝花体、冰青高光、暖金边，压低雾和水面。 */
const POSTER_LOOK = {
  grade: 0,
  petalTint: "#1A4AD8",
  refractionTint: "#7EFAFF",
  edgeTint: "#FFE0B0",
  goldStrength: 72,
  clarity: 90,
  galaxyLevel: 58,
  glowLevel: 24,
  exposureLevel: 34,
  mistLevel: 22,
  floorLevel: 18,
}

let booted = false;
let loading: Promise<void> | null = null;

function stageHtml() {
  const icon = `${import.meta.env.BASE_URL}kernel/rose-icon.svg`;
  return `<main class="flower editor opened">
    <canvas id="sky" aria-label="星河玫瑰"></canvas>
    <button id="palette" type="button" hidden>调色</button>
    <button id="audio" type="button" hidden></button>
    <button id="screen" type="button" hidden></button>
    <aside id="atelier" hidden>
      <div class="atelier-top">
        <h2 id="atelier-title">光影调色<small>LIGHT & COLOR</small></h2>
        <button id="atelier-close" type="button" aria-label="关闭调色台">×</button>
      </div>
      <div class="atelier-scroll">
        <div class="looks-head">
          <strong id="look-name">星河冰蓝</strong>
          <button id="restore-look" type="button" hidden>我的配色</button>
        </div>
        <div id="looks"></div>
        <div id="tones"></div>
        <div id="levels"></div>
        <details id="environment">
          <summary>环境设置</summary>
          <div id="extra-levels"></div>
        </details>
      </div>
      <div class="atelier-actions">
        <button id="defaults" type="button">恢复默认</button>
        <button id="save-look" type="button">保存配色</button>
        <span id="look-message" role="status"></span>
      </div>
    </aside>
    <button id="reset" type="button">重置视角</button>
    <button id="bloom" type="button" data-mode="idle" aria-label="重新生长">
      <span class="jewel"><img src="${icon}" alt="" draggable="false" /></span>
      <span class="bloom-label">重新生长</span>
    </button>
  </main>`;
}

function startEngine() {
  const units = (window as unknown as { __mcUnits?: Record<string, () => void> }).__mcUnits;
  if (!units?.["rose-stage"] || !document.getElementById("sky")) return;
  if (!booted) {
    units["rose-stage"]();
    booted = true;
  }
  const boot = (window as unknown as { $36?: (cfg: { viewer: boolean }) => void }).$36;
  boot?.({ viewer: false, look: POSTER_LOOK });
}

export function mountRoseKernel() {
  if (!document.getElementById(HOST_ID)) {
    const host = document.createElement("div");
    host.id = HOST_ID;
    host.innerHTML = stageHtml();
    document.body.appendChild(host);
  }
  if (booted) return Promise.resolve();
  if (loading) return loading;
  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${import.meta.env.BASE_URL}kernel/rose-stage.rebuilt.js`;
    script.async = false;
    script.onload = () => {
      startEngine();
      resolve();
    };
    script.onerror = () => reject(new Error("rose kernel failed"));
    document.head.appendChild(script);
  });
  return loading;
}

export function clickKernel(id: string) {
  document.getElementById(id)?.click();
}
