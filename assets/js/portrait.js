(() => {
  const P = window.PORTFOLIO, card = document.querySelector('.id-card');
  const img = (cls) => `<img class="${cls}" src="${window.PHOTO}" alt="Portrait of ${P.name}" width="900" height="900">`;
  document.querySelector('#profile').insertAdjacentHTML('afterbegin', img('avatar'));
  card.onpointermove = card.onpointerleave = null; // the portrait has its own tilt
  card.querySelector('.logo').outerHTML = `<div class="portrait">${img('')}</div>
    <div class="chips mb-3"><button data-view="depth" aria-pressed="false">Show 3D mesh</button></div>`;
  const box = card.querySelector('.portrait');
  if (!window.THREE) return; // the plain photo stays

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(35, 1, .1, 50), head = new THREE.Group();
  camera.position.z = 7.4; scene.add(head);

  // Relief depth, in photo coordinates (0 to 1): head, neck, shoulders and nose
  const dome = (u, v, cx, cy, rx, ry, h) => h * Math.sqrt(Math.max(0, 1 - ((u - cx) / rx) ** 2 - ((v - cy) / ry) ** 2));
  const geo = new THREE.PlaneGeometry(4, 4, 140, 140), pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i);
    pos.setZ(i, Math.max(dome(u, v, .49, .34, .19, .30, .6), dome(u, v, .49, .57, .13, .15, .35), dome(u, v, .49, .95, .50, .42, .45))
      + dome(u, v, .485, .38, .05, .09, .12));
  }
  const map = new THREE.TextureLoader().load(window.PHOTO, () => { box.replaceChildren(renderer.domElement); resize(); });
  map.anisotropy = renderer.capabilities.getMaxAnisotropy();
  head.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map }))); // unlit, so the photo keeps its own colours
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x00D4FF, wireframe: true, transparent: true, opacity: .25 }));
  wire.visible = false; wire.position.z = .01; head.add(wire);
  const rings = [[2.75, 0x8B5CF6], [2.95, 0x00D4FF]].map(([r, color]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, .012, 6, 120, Math.PI * 1.5), new THREE.MeshBasicMaterial({ color }));
    ring.position.z = -.3; scene.add(ring); return ring;
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tx = 0, ty = 0, over = false, visible = false, frame = 0;
  const draw = t => {
    const s = t / 1000;
    const x = over || still ? tx : Math.sin(s * .6) * .5, y = over || still ? ty : 0;
    head.rotation.y += (x * .35 - head.rotation.y) * (still ? 1 : .07);
    head.rotation.x += (y * .2 - head.rotation.x) * (still ? 1 : .07);
    rings.forEach((r, i) => r.rotation.z = (i ? -1 : 1) * s * .4);
    renderer.render(scene, camera);
  };
  const loop = t => { draw(t); frame = requestAnimationFrame(loop); };
  const run = () => { cancelAnimationFrame(frame); if (still) draw(0); else if (visible) frame = requestAnimationFrame(loop); };
  const resize = () => { const w = box.clientWidth; if (w) { renderer.setSize(w, w); draw(0); } };
  box.onpointermove = box.onpointerdown = e => {
    const b = box.getBoundingClientRect();
    over = true; tx = (e.clientX - b.left) / b.width * 2 - 1; ty = (e.clientY - b.top) / b.height * 2 - 1;
    if (still) draw(0);
  };
  box.onpointerleave = box.onpointercancel = () => { over = false; tx = ty = 0; if (still) draw(0); };
  card.onclick = e => {
    if (!e.target.dataset.view) return;
    wire.visible = !wire.visible;
    e.target.setAttribute('aria-pressed', wire.visible);
    if (still) draw(0);
  };
  new ResizeObserver(resize).observe(box);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; run(); }).observe(box);
})();
