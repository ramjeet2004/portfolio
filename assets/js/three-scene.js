(() => {
  const canvas = document.getElementById('scene');
  if (!window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); }
  catch (e) { canvas.hidden = true; return; } // WebGL fallback: text-only hero

  const small = innerWidth < 992, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.25 : 2));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 1, .1, 100), rig = new THREE.Group();
  camera.position.z = 13;
  scene.add(rig, new THREE.AmbientLight(0xffffff, .5));
  const lights = [[0x8B5CF6, -6], [0x00D4FF, 6]].map(([c, x]) => { const l = new THREE.PointLight(c, 1.6); l.position.set(x, 3, 5); scene.add(l); return l; });

  // Central learning platform: stacked course layers
  const hub = new THREE.Group(); rig.add(hub);
  for (let i = 0; i < 3; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(3 - i * .6, .25, 3 - i * .6),
      new THREE.MeshStandardMaterial({ color: 0x252a3a, metalness: .6, roughness: .3 }));
    slab.position.y = i * .65 - .65;
    slab.add(new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), new THREE.LineBasicMaterial({ color: 0x00D4FF })));
    hub.add(slab);
  }

  const label = text => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const g = c.getContext('2d'); g.font = '60px monospace'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(text, 256, 84);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false })); s.scale.set(2, .5, 1); s.renderOrder = 1; s.userData.fill = g.measureText(text).width / 512; return s;
  };
  const nodes = ['PHP', 'MySQL', 'Moodle', 'REST API', 'Database', 'Plugins', 'Payment', 'Cloud'].map((name, i) => {
    const a = i / 8 * Math.PI * 2, g = new THREE.Group();
    g.position.set(Math.cos(a) * 4, Math.sin(i * 2) * 1.3, Math.sin(a) * 4);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.35), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x00D4FF : 0x8B5CF6, flatShading: true }));
    const tag = label(name); tag.position.y = .65; g.add(gem, tag); rig.add(g);
    rig.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), g.position.clone()]),
      new THREE.LineBasicMaterial({ color: 0x8B5CF6, transparent: true, opacity: .3 })));
    return { g, gem, tag };
  });

  const pts = new Float32Array((small ? 150 : 600) * 3).map(() => (Math.random() - .5) * 30);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x9296A5, size: .04 })));

  let mx = 0, my = 0, visible = true, frame = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });

  const v = new THREE.Vector3();
  const declutter = () => {
    scene.updateMatrixWorld(); camera.updateMatrixWorld();
    const w = canvas.clientWidth, h = canvas.clientHeight, placed = [];
    nodes.map(n => { n.tag.getWorldPosition(v); return { tag: n.tag, dist: v.distanceTo(camera.position), p: v.clone().project(camera) }; })
      .sort((a, b) => a.dist - b.dist)
      .forEach(({ tag, dist, p }) => {
        const unit = h / (2 * dist * Math.tan(camera.fov * Math.PI / 360));
        const box = { x: (p.x + 1) * w / 2, y: (1 - p.y) * h / 2, w: 2 * tag.userData.fill * unit + 8, h: .3 * unit + 4 };
        const hit = placed.some(o => Math.abs(o.x - box.x) < (o.w + box.w) / 2 && Math.abs(o.y - box.y) < (o.h + box.h) / 2);
        if (!hit) placed.push(box);
        tag.material.opacity += ((hit ? 0 : 1) - tag.material.opacity) * (still ? 1 : .2);
      });
  };

  const draw = t => {
    const s = t / 1000, scroll = Math.min(scrollY / innerHeight, 1);
    rig.rotation.y = s * .12 + scroll * 2;
    hub.rotation.y = s * .25;
    nodes.forEach((n, i) => { n.gem.rotation.y = s; n.gem.position.y = Math.sin(s + i) * .15; });
    camera.position.x += (mx * 3 - camera.position.x) * .05;
    camera.position.y += (2.5 - my * 2 + scroll * 3 - camera.position.y) * .05;
    lights[0].position.set(Math.cos(s * .5) * 6, 3, Math.sin(s * .5) * 6);
    lights[1].position.set(-Math.cos(s * .5) * 6, -1, 5);
    camera.lookAt(0, 0, 0);
    declutter();
    renderer.render(scene, camera);
  };
  const loop = t => { draw(t); frame = requestAnimationFrame(loop); };
  const run = () => { cancelAnimationFrame(frame); if (still) draw(0); else if (visible && !document.hidden) frame = requestAnimationFrame(loop); };
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.setViewOffset(w, h, small ? 0 : -w * .22, 0, w, h); // scene sits right of the text
    if (still) draw(0);
  };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  document.addEventListener('visibilitychange', run);
})();
