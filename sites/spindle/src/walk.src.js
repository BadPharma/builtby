// Scroll-driven walk through the Blender-modelled shop (model/shop.glb). Bundled to walk.js with esbuild (see src/README.txt).
import { WebGLRenderer, Scene, PerspectiveCamera, Color, FogExp2, HemisphereLight, PointLight, Vector3, CatmullRomCurve3, MathUtils, MeshStandardMaterial } from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const walk = document.getElementById("walk"), canvas = document.getElementById("gl"), stops = [...document.querySelectorAll(".stop")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const flat = () => walk.classList.remove("is3d");
let renderer;
try { renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" }); } catch (e) { renderer = null; }
if (!renderer) { flat(); } else {
  walk.classList.add("is3d");
  const PAPER = new Color("#ece8dc");
  const scene = new Scene(); scene.background = PAPER; scene.fog = new FogExp2(PAPER, 0.035);
  const cam = new PerspectiveCamera(60, 1, 0.25, 40);
  scene.add(new HemisphereLight(0xffffff, 0x8a8fb0, 2.2));
  for (const x of [-2.6, 0, 2.6]) { const l = new PointLight(0xffe2a0, 9, 9, 2); l.position.set(x, 2.5, -19.6); scene.add(l); }
  const fill = new PointLight(0xffffff, 12, 14, 2); fill.position.set(0, 3, -6); scene.add(fill);
  const fill2 = new PointLight(0xffffff, 12, 14, 2); fill2.position.set(0, 3, -13); scene.add(fill2);

  // Path in Blender coordinates (x across, y along the shop, z up) -> three (x, z, -y). stop = index into the stops list.
  const B = (x, y, z) => new Vector3(x, z, -y);
  const P = [
    { c: B(0, -1.6, 1.6), l: B(0, 6, 1.3), stop: 0 },
    { c: B(-1.15, 2.4, 1.5), l: B(0.2, 6.8, 0.45), stop: 1 },
    { c: B(-1.15, 8.2, 1.5), l: B(0, 11.5, 1.4) },
    { c: B(-1.0, 11.2, 1.55), l: B(3.2, 11.5, 1.2), stop: 2 },
    { c: B(0, 12.6, 1.6), l: B(0, 15.2, 1.1), stop: 3 },
    { c: B(3.6, 14.6, 1.6), l: B(0, 17, 1.5) },
    { c: B(3.6, 17.2, 1.6), l: B(0, 20.2, 1.3) },
    { c: B(3.3, 18.3, 1.6), l: B(-0.5, 21, 1.2), stop: 4 },
  ];
  const cc = new CatmullRomCurve3(P.map(p => p.c), false, "centripetal"), lc = new CatmullRomCurve3(P.map(p => p.l), false, "centripetal");
  const stopAt = s => P.findIndex(p => p.stop === s);
  const spinners = [];
  let target = 0, cur = 0, ready = false, visible = true;

  function readScroll() {
    // progress measured in stops: 0 = first panel centred, stops.length-1 = last panel centred
    const mid = innerHeight / 2, c = stops.map(s => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - mid; });
    let i = 0; while (i < c.length - 2 && c[i + 1] < 0) i++;
    const t = MathUtils.clamp(-c[i] / (c[i + 1] - c[i]), 0, 1);
    const s = c[0] > 0 ? 0 : i + t;
    const a = stopAt(Math.min(Math.floor(s), stops.length - 1)), b = stopAt(Math.min(Math.floor(s) + 1, stops.length - 1));
    return (a + (b - a) * (s - Math.floor(s))) / (P.length - 1);
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75)); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w / h < 0.8 ? 74 : 60; cam.updateProjectionMatrix();
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (!ready || !visible) return;
    target = readScroll(); cur += (target - cur) * (reduce ? 1 : 0.08);
    const u = MathUtils.clamp(cur, 0, 1); const look = lc.getPoint(u); cam.position.copy(cc.getPoint(u));
    if (cam.aspect < 0.8) { const d = look.clone().sub(cam.position).setY(0).normalize(); cam.position.addScaledVector(d, -1.1); } // portrait: step back so the room still fits cam.position.y += reduce ? 0 : Math.sin(t / 700) * 0.012;
    cam.lookAt(look);
    if (!reduce) for (const s of spinners) s.rotation.y += 0.01;
    renderer.render(scene, cam);
  }
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { rootMargin: "100px" }).observe(walk);
  addEventListener("resize", resize); resize();
  new GLTFLoader().load("model/shop.glb", g => {
    g.scene.traverse(o => { if (o.name.startsWith("spin_") && !o.name.endsWith("_label")) spinners.push(o); if (o.material && o.material.isMeshStandardMaterial) o.material.flatShading = true; });
    scene.add(g.scene); ready = true; walk.classList.add("loaded"); target = cur = readScroll();
  }, undefined, () => flat());
  requestAnimationFrame(frame);
}
