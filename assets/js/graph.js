// Shared interactive 3D node map. Returns { select(i) }.
window.createGraph = (canvas, nodes, edges, onPick) => {
  let api = { select() {} }, pending = -1;
  if (!window.THREE) { canvas.hidden = true; return api; }
  const build = () => {
    let r;
    try { r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch (e) { canvas.hidden = true; return; }
    r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .1, 100), rig = new THREE.Group();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const light = new THREE.DirectionalLight(0xffffff, .8); light.position.set(3, 5, 8);
    scene.add(rig, light, new THREE.AmbientLight(0xffffff, .5));
    const meshes = nodes.map((n, i) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(n.size || .28, 0),
        new THREE.MeshStandardMaterial({ color: n.color, flatShading: true, transparent: true }));
      m.position.set(...n.pos); m.userData.i = i;
      const c = document.createElement('canvas'); c.width = 512; c.height = 64;
      const g = c.getContext('2d'); g.font = '32px sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(n.name, 256, 42);
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false, depthWrite: false }));
      s.renderOrder = 1;
      s.scale.set(3.4, .42, 1); s.position.y = .55; m.add(s); rig.add(m); return m;
    });
    const lines = edges.map(([a, b]) => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([meshes[a].position, meshes[b].position]),
        new THREE.LineBasicMaterial({ color: 0x8B5CF6, transparent: true, opacity: .25 }));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.07), new THREE.MeshBasicMaterial({ color: 0x00D4FF }));
      dot.visible = false; rig.add(l, dot); return { a, b, l, dot };
    });
    let sel = -1, drag = null, moved = 0, zoom = 14, visible = false, frame = 0;
    const select = i => {
      sel = i;
      const near = new Set([i]);
      lines.forEach(e => {
        const on = e.a === i || e.b === i;
        if (on) near.add(e.a).add(e.b);
        e.l.material.opacity = on ? 1 : .15; e.dot.visible = on;
      });
      meshes.forEach((m, j) => { const o = near.has(j) ? 1 : .25; m.material.opacity = o; m.children[0].material.opacity = o; m.scale.setScalar(j === i ? 1.5 : 1); });
      if (still) draw(0);
    };
    const draw = t => {
      if (!drag && !still && sel < 0) rig.rotation.y += .002;
      lines.forEach(e => e.dot.visible && e.dot.position.lerpVectors(meshes[e.a].position, meshes[e.b].position, (t / 1500) % 1));
      cam.position.z += ((sel < 0 ? zoom : zoom * .8) - cam.position.z) * (still ? 1 : .08);
      r.render(scene, cam);
    };
    const loop = t => { draw(t); frame = requestAnimationFrame(loop); };
    const run = () => { cancelAnimationFrame(frame); if (still) draw(0); else if (visible) frame = requestAnimationFrame(loop); };
    const ray = new THREE.Raycaster();
    const hit = e => {
      const b = canvas.getBoundingClientRect();
      ray.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam);
      const h = ray.intersectObjects(meshes)[0]; return h ? h.object.userData.i : -1;
    };
    canvas.onpointerdown = e => { drag = [e.clientX, e.clientY]; moved = 0; };
    canvas.onpointermove = e => {
      if (!drag) { canvas.style.cursor = hit(e) < 0 ? 'grab' : 'pointer'; return; }
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      rig.rotation.y += dx * .006; rig.rotation.x = Math.max(-.8, Math.min(.8, rig.rotation.x + dy * .004));
      if (still) draw(0);
    };
    canvas.onpointerup = e => { const i = moved < 6 ? hit(e) : -1; drag = null; if (i >= 0) onPick(i); };
    canvas.onpointercancel = canvas.onpointerleave = () => drag = null;
    api.select = select;
    api.zoom = d => { zoom = Math.max(8, Math.min(22, zoom + d)); if (still) draw(0); };
    new ResizeObserver(() => {
      const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return;
      r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 600 ? 65 : 45; cam.updateProjectionMatrix(); draw(0);
    }).observe(canvas);
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; run(); }).observe(canvas);
    if (pending >= 0) select(pending);
  };
  api.select = i => pending = i;
  const lazy = new IntersectionObserver(([en]) => { if (en.isIntersecting) { lazy.disconnect(); build(); } }, { rootMargin: '300px' });
  lazy.observe(canvas);
  return api;
};
