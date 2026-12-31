// MALUS product showcase: real Sketchfab models, not procedural placeholders.
const EMBED = (uid) => `https://sketchfab.com/models/${uid}/embed?autostart=1&preload=1&transparent=1&ui_infos=0&ui_watermark=0&ui_hint=0&ui_settings=0&ui_vr=0&ui_ar=0`;

export function createScene(canvas, products = []) {
  const stage = document.querySelector("#stage");
  if (canvas) canvas.style.display = "none";
  if (!stage) throw new Error("MALUS showcase stage not found");

  stage.classList.add("model-stage");
  const hint = stage.querySelector(".drag-hint");
  if (hint) hint.remove();

  const frame = document.createElement("iframe");
  frame.title = "Интерактивная 3D-модель устройства";
  frame.allow = "autoplay; fullscreen; xr-spatial-tracking";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.style.cssText = "position:absolute;inset:0;width:100%;height:100%;border:0;background:transparent;";
  stage.append(frame);

  const S = {stage:0,anat:0,yaw:0,pitch:0,px:0,py:0,snap:false};
  let current = -1, progressCallback = null, firstResolve;
  const first = new Promise(resolve => { firstResolve = resolve; });
  let firstDone = false;
  const done = () => { if (!firstDone) { firstDone = true; progressCallback?.(1); firstResolve(); } };
  const fallback = document.createElement("div");
  fallback.style.cssText = "position:absolute;inset:0;display:none;align-items:center;justify-content:center;text-align:center;padding:24px;color:#aaa;background:radial-gradient(ellipse at 50% 45%,#202127,#08090c);font:12px/1.6 system-ui;letter-spacing:.08em;";
  fallback.textContent = "3D-МОДЕЛЬ ВРЕМЕННО НЕДОСТУПНА · ПОВТОРИТЕ ЗАГРУЗКУ";
  stage.append(fallback);

  function select(index) {
    if (!products.length) return;
    const i = ((Math.trunc(index) % products.length) + products.length) % products.length;
    const product = products[i];
    if (!product?.modelUid || i === current) return;
    current = i;
    fallback.style.display = "none";
    frame.onload = () => done();
    frame.onerror = () => { fallback.style.display = "flex"; done(); };
    frame.src = EMBED(product.modelUid);
    // A viewer may complete its load event late or be blocked by a privacy setting.
    if (!firstDone) setTimeout(() => { if (!firstDone) { fallback.style.display = "flex"; done(); } }, 12000);
  }

  Object.defineProperty(S, "sel", {get: () => current, set: select, enumerable:true});
  select(0);

  return {
    S, first,
    progress(fn) { progressCallback = fn; progressCallback?.(firstDone ? 1 : 0.15); },
    start() {},
    setColor() {},
    stop() { frame.src = "about:blank"; }
  };
}
