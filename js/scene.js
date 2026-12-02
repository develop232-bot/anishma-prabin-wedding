/* 3D scenes (three.js): falling petals + gold dust, and the golden rings & cross */
(function () {
  const W = window;
  const noGL = () => document.documentElement.classList.add('no-webgl');
  if (!W.THREE) { noGL(); return; }
  const T = W.THREE;
  const mobile = Math.min(innerWidth, innerHeight) < 700;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { scroll: 0, vel: 0, tx: 0, ty: 0, ready: false, ringsVisible: false, hidden: false };
  W.Scene = state;

  document.addEventListener('visibilitychange', () => { state.hidden = document.hidden; });

  /* ---------- helper: soft round sprite ---------- */
  function dotTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,244,205,1)'); gr.addColorStop(.35, 'rgba(240,205,120,.85)'); gr.addColorStop(1, 'rgba(230,190,90,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }

  /* =====================================================
     1. PETALS + DUST (full-screen, transparent)
     ===================================================== */
  try {
    const canvas = document.getElementById('petals');
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(50, 1, .1, 60); camera.position.z = 10;
    scene.add(new T.AmbientLight(0xffffff, 2.1));
    const sun = new T.DirectionalLight(0xfff0d0, 1.2); sun.position.set(3, 6, 6); scene.add(sun);

    // petal shape (curved)
    const ps = new T.Shape();
    ps.moveTo(0, 0); ps.bezierCurveTo(.55, .25, .62, 1.1, 0, 1.55); ps.bezierCurveTo(-.62, 1.1, -.55, .25, 0, 0);
    const petalGeo = new T.ShapeGeometry(ps, 6);
    { const p = petalGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.pow(p.getX(i), 2) * -.9 + p.getY(i) * .08); petalGeo.computeVertexNormals(); }
    // leaf shape
    const ls = new T.Shape();
    ls.moveTo(0, 0); ls.bezierCurveTo(.35, .35, .35, .95, 0, 1.5); ls.bezierCurveTo(-.35, .95, -.35, .35, 0, 0);
    const leafGeo = new T.ShapeGeometry(ls, 6);

    // 3D hearts
    const hs = new T.Shape();
    hs.moveTo(.25, .25); hs.bezierCurveTo(.25, .25, .2, 0, 0, 0); hs.bezierCurveTo(-.3, 0, -.3, .35, -.3, .35); hs.bezierCurveTo(-.3, .55, -.1, .77, .25, .95);
    hs.bezierCurveTo(.6, .77, .8, .55, .8, .35); hs.bezierCurveTo(.8, .35, .8, 0, .5, 0); hs.bezierCurveTo(.35, 0, .25, .25, .25, .25);
    const heartGeo = new T.ExtrudeGeometry(hs, { depth: .22, bevelEnabled: true, bevelSize: .06, bevelThickness: .08, bevelSegments: 3, curveSegments: 14 });
    heartGeo.translate(-.25, -.475, -.11); heartGeo.scale(1, -1, 1);

    const w = () => 2 * Math.tan(T.MathUtils.degToRad(25)) * 10 * camera.aspect;
    const H = 2 * Math.tan(T.MathUtils.degToRad(25)) * 10;

    function makeField(geo, count, colors, size) {
      const mat = new T.MeshLambertMaterial({ side: T.DoubleSide, transparent: true, opacity: .92 });
      const mesh = new T.InstancedMesh(geo, mat, count);
      const items = [];
      const col = new T.Color();
      for (let i = 0; i < count; i++) {
        col.set(colors[(Math.random() * colors.length) | 0]).offsetHSL(0, 0, (Math.random() - .5) * .08);
        mesh.setColorAt(i, col);
        items.push({
          x: (Math.random() - .5) * 20, y: (Math.random() - .5) * H * 1.3, z: -6 + Math.random() * 6.5,
          s: size * (.6 + Math.random() * .8), fall: .25 + Math.random() * .45, sw: .4 + Math.random() * .9, ph: Math.random() * 6.28,
          rx: Math.random() * 6.28, ry: Math.random() * 6.28, rz: Math.random() * 6.28,
          vx: (Math.random() - .5) * 1.2, vy: (Math.random() - .5) * 1.2, vz: (Math.random() - .5) * 1.2
        });
      }
      mesh.instanceColor.needsUpdate = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { mesh, items };
    }
    const nH = mobile ? 9 : 20;
    const nP = mobile ? 24 : 48, nL = mobile ? 7 : 16;
    const petals = makeField(petalGeo, nP, ['#f7e2a0', '#e9c872', '#fff1c9', '#cfe3d0', '#a9d3c4', '#f3d9a4'], .42);
    const hearts = makeField(heartGeo, nH, ['#e6c25f', '#f0d58a', '#d4a443', '#ffe9a8', '#3aa391', '#f6e7bd'], .42); hearts.gentle = true;
    const leaves = makeField(leafGeo, nL, ['#6f9f8a', '#8fbfa8', '#4f8a72'], .4);

    // gold dust
    const dn = mobile ? 50 : 110, dpos = new Float32Array(dn * 3), dseed = [];
    for (let i = 0; i < dn; i++) { dpos[i * 3] = (Math.random() - .5) * 18; dpos[i * 3 + 1] = (Math.random() - .5) * H * 1.2; dpos[i * 3 + 2] = -4 + Math.random() * 10; dseed.push(Math.random() * 6.28); }
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
    const dust = new T.Points(dg, new T.PointsMaterial({ map: dotTexture(), size: mobile ? .34 : .28, transparent: true, depthWrite: false, opacity: .9 }));
    dust.frustumCulled = false; scene.add(dust);

    function resize() {
      const wd = innerWidth, ht = innerHeight;
      renderer.setSize(wd, ht, false); camera.aspect = wd / ht; camera.updateProjectionMatrix();
    }
    resize(); addEventListener('resize', resize);

    const dummy = new T.Object3D();
    let last = performance.now(), clock = 0;
    function drawField(f, dt, windX, windY) {
      const hx = w() / 2 + 1.5, hy = H / 2 + 1.5;
      for (let i = 0; i < f.items.length; i++) {
        const o = f.items[i];
        o.y -= (o.fall + windY * .5) * dt * (reduce ? .3 : 1);
        o.x += (Math.sin(clock * o.sw + o.ph) * .35 + windX) * dt;
        if (f.gentle) { o.ry += o.vy * dt * .9; o.rx = Math.sin(clock * .8 + o.ph) * .35; o.rz = Math.sin(clock * .6 + o.ph) * .35; }
        else { o.rx += o.vx * dt; o.ry += o.vy * dt; o.rz += o.vz * dt * .6; }
        if (o.y < -hy) { o.y = hy; o.x = (Math.random() - .5) * w() * 1.2; }
        if (o.y > hy + 1) o.y = -hy;
        if (o.x > hx) o.x = -hx; if (o.x < -hx) o.x = hx;
        dummy.position.set(o.x, o.y, o.z); dummy.rotation.set(o.rx, o.ry, o.rz); dummy.scale.setScalar(o.s);
        dummy.updateMatrix(); f.mesh.setMatrixAt(i, dummy.matrix);
      }
      f.mesh.instanceMatrix.needsUpdate = true;
    }
    function loop(now) {
      requestAnimationFrame(loop);
      if (state.hidden || !state.ready) { last = now; return; }
      const dt = Math.min((now - last) / 1000, .05); last = now; clock += dt;
      const windX = state.vel * .004 + state.tx * .25, windY = state.vel * .02;
      drawField(petals, dt, windX, windY); drawField(hearts, dt, windX, windY); drawField(leaves, dt, windX, windY);
      const dp = dg.attributes.position;
      for (let i = 0; i < dn; i++) {
        let y = dp.getY(i) + (.12 + Math.sin(clock + dseed[i]) * .05) * dt;
        if (y > H / 2 + 1) y = -H / 2 - 1;
        dp.setY(i, y); dp.setX(i, dp.getX(i) + Math.sin(clock * .5 + dseed[i]) * .15 * dt);
      }
      dp.needsUpdate = true;
      camera.position.x += (state.tx * .8 - camera.position.x) * .04;
      camera.position.y += (-state.ty * .5 - camera.position.y) * .04;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  } catch (e) { console.warn('petal scene off', e); }

  /* =====================================================
     2. GOLDEN RINGS + CROSS
     ===================================================== */
  try {
    const canvas = document.getElementById('rings');
    if (!canvas) return;
    const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, .1, 50); camera.position.set(0, .4, 8.2);

    // procedural studio environment so the metal has something to reflect
    const ec = document.createElement('canvas'); ec.width = 512; ec.height = 256;
    const eg = ec.getContext('2d');
    const gr = eg.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#fff6dd'); gr.addColorStop(.45, '#f0d9a0'); gr.addColorStop(.55, '#b9803f'); gr.addColorStop(1, '#6b3a22');
    eg.fillStyle = gr; eg.fillRect(0, 0, 512, 256);
    eg.fillStyle = '#fff'; [[60, 40, 90, 50], [260, 20, 120, 40], [400, 70, 70, 60], [160, 110, 60, 20]].forEach(r => eg.fillRect(...r));
    eg.fillStyle = '#ffe3a0'; eg.fillRect(330, 120, 100, 14);
    const envTex = new T.CanvasTexture(ec); envTex.mapping = T.EquirectangularReflectionMapping; envTex.colorSpace = T.SRGBColorSpace;
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(envTex).texture;

    scene.add(new T.AmbientLight(0xffffff, .5));
    const k = new T.PointLight(0xfff0cf, 28, 30); k.position.set(3, 4, 6); scene.add(k);
    const k2 = new T.PointLight(0xffc7a0, 14, 30); k2.position.set(-4, -2, 4); scene.add(k2);

    const gold = new T.MeshStandardMaterial({ color: 0xdcb25a, metalness: 1, roughness: .2, envMapIntensity: 1.35 });
    const rose = new T.MeshStandardMaterial({ color: 0xeadfc4, metalness: 1, roughness: .22, envMapIntensity: 1.3 });
    const gem = new T.MeshStandardMaterial({ color: 0xffffff, metalness: .1, roughness: 0, envMapIntensity: 2.4, flatShading: true });

    const group = new T.Group(); scene.add(group);
    const r1 = new T.Mesh(new T.TorusGeometry(1, .16, 40, 120), gold); r1.position.set(-.62, -.35, 0); r1.rotation.set(.2, .5, 0);
    const r2 = new T.Mesh(new T.TorusGeometry(1, .16, 40, 120), rose); r2.position.set(.62, -.35, 0); r2.rotation.set(-.2, -.5, 0);
    const diamond = new T.Mesh(new T.OctahedronGeometry(.2, 0), gem); diamond.scale.y = 1.25;
    diamond.position.set(-.62, .66, .05); diamond.rotation.x = .1;
    group.add(r1, r2, diamond);

    // cross
    const cross = new T.Group();
    const bar1 = new T.Mesh(new T.BoxGeometry(.22, 1.35, .2), gold); const bar2 = new T.Mesh(new T.BoxGeometry(.82, .22, .2), gold);
    bar2.position.y = .3; cross.add(bar1, bar2); cross.position.set(0, 1.95, 0); cross.scale.setScalar(.75); scene.add(cross);

    // sparkles around
    const sn = 36, sp = new Float32Array(sn * 3), seeds = [];
    for (let i = 0; i < sn; i++) { const a = Math.random() * 6.28, rr = 1.6 + Math.random() * 1.5; sp[i * 3] = Math.cos(a) * rr; sp[i * 3 + 1] = (Math.random() - .5) * 3.6; sp[i * 3 + 2] = Math.sin(a) * rr * .6; seeds.push(Math.random() * 6.28); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
    const sparkle = new T.Points(sg, new T.PointsMaterial({ map: dotTexture(), size: .32, transparent: true, depthWrite: false })); scene.add(sparkle);

    function resize() {
      const b = canvas.getBoundingClientRect(); const s = Math.max(120, b.width | 0);
      renderer.setSize(s, s, false); camera.aspect = 1; camera.updateProjectionMatrix();
    }
    resize(); addEventListener('resize', resize);

    new IntersectionObserver(es => { state.ringsVisible = es[0].isIntersecting; }, { threshold: 0 }).observe(canvas);
    let ox = 0, oy = 0;
    function loop(now) {
      requestAnimationFrame(loop);
      if (!state.ringsVisible || state.hidden) return;
      const t = now / 1000;
      const b = canvas.getBoundingClientRect();
      const prog = 1 - (b.top + b.height / 2) / innerHeight;           // scroll-linked spin
      group.rotation.y = t * .5 + prog * 3.2 + state.tx * .5;
      group.rotation.x = Math.sin(t * .6) * .15 + state.ty * .3;
      group.position.y = Math.sin(t * 1.1) * .1;
      cross.rotation.y = -t * .7; cross.position.y = 1.95 + Math.sin(t * 1.3) * .06;
      diamond.rotation.y = t * 1.2;
      sparkle.rotation.y = t * .15;
      sparkle.material.opacity = .7 + Math.sin(t * 3) * .3;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  } catch (e) { console.warn('rings off', e); noGL(); }
})();
