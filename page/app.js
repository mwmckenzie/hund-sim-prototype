// Starts the Unity app and gives it controls that suit a browser.
//
// The app itself knows three things: a right click sends the dog, a held left button makes the camera follow the mouse,
// and the wheel zooms. This file turns drags, keys, taps and pinches into those three.
{
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), view = $('view'), canvas = $('unity-canvas'), full = $('full'), pad = $('pad');
  const loading = $('loading'), track = $('track'), bar = $('bar'), status = $('status'), start = $('start'), hint = $('hint'), ring = $('ring');
  const isFull = () => document.fullscreenElement === stage;
  const inView = () => isFull() || view.getBoundingClientRect().bottom > innerHeight * 0.4;
  let ready = false;

  // ---- What the app understands ----
  const size = () => canvas.getBoundingClientRect();
  function mouse(type, x, y, button = 0, buttons = 0) {
    const r = size();
    canvas.dispatchEvent(new MouseEvent(type, { clientX: r.left + x, clientY: r.top + y, button, buttons, bubbles: true, cancelable: true }));
  }
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  // Point the app at the sky: there its ring is hidden.
  const lookAway = () => mouse('mousemove', size().width / 2, -9000);
  // One turn of the wheel: 2 meters closer (-1) or further away (1).
  const zoom = (way) => {
    const r = size();
    canvas.dispatchEvent(new WheelEvent('wheel', { deltaY: way * 100, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
  };
  let calling = false;
  async function call(x, y) {
    if (calling || !ready) return;
    calling = true;
    letGo();
    mouse('mousemove', x, y); // the app reads where the mouse is once per frame
    await wait(70);
    mouse('mousedown', x, y, 2, 2);
    await wait(50);
    mouse('mouseup', x, y, 2);
    lookAway();
    calling = false;
    say('The dog heard you. If it’s busy, it finishes its trick first.', 'called');
  }

  // ---- The camera ----
  // The camera glides to wherever the left button is held, and gets 99% of the way in one second. To move it by a certain
  // distance, hold the button that far from the middle and bring it closer as the camera moves.
  const GLIDE = Math.log(100);
  let toGo = [0, 0], held = false, last = 0, frame = 0;
  const keys = new Set();
  const letGo = () => {
    if (!held) return;
    held = false;
    toGo = [0, 0];
    mouse('mouseup', ...spot());
    lookAway();
  };
  const spot = () => {
    const r = size(), k = Math.min(1, (0.42 * r.width) / Math.max(1, Math.abs(toGo[0])), (0.4 * r.height) / Math.max(1, Math.abs(toGo[1])));
    return [r.width / 2 + toGo[0] * k, r.height / 2 + toGo[1] * k];
  };
  function move(x, y) {
    toGo[0] += x; toGo[1] += y;
    if (!frame) { last = performance.now(); frame = requestAnimationFrame(glide); }
  }
  const WAYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  function glide(now) {
    frame = 0;
    const dt = Math.min(0.05, (now - last) / 1000), r = size();
    last = now;
    for (const k of keys) { toGo[0] += WAYS[k][0] * r.height * 0.9 * dt; toGo[1] += WAYS[k][1] * r.height * 0.9 * dt; }
    if (calling || !ready) { frame = requestAnimationFrame(glide); return; }
    const [x, y] = spot();
    mouse('mousemove', x, y, 0, 1);
    if (!held) { held = true; mouse('mousedown', x, y, 0, 1); }
    // The camera covers this share of the way until the next frame.
    const share = 1 - Math.exp(-GLIDE * dt);
    toGo[0] -= (x - r.width / 2) * share; toGo[1] -= (y - r.height / 2) * share;
    if (keys.size || grab || Math.hypot(...toGo) > 3) frame = requestAnimationFrame(glide);
    else letGo();
  }

  // ---- Mouse, pen and fingers ----
  const fingers = new Map();
  let grab = null, pinch = 0;
  const at = (e) => { const r = size(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (!ready || !e.isTrusted) return;
    canvas.classList.add('pointed'); // no frame for people with a mouse
    canvas.focus({ preventScroll: true });
    fingers.set(e.pointerId, at(e));
    canvas.setPointerCapture(e.pointerId);
    if (fingers.size === 2) { pinch = spread(); grab = null; return; }
    if (fingers.size > 2) return;
    const [x, y] = at(e);
    // On a Mac, Ctrl + click is a right click.
    if (e.button === 2 || (e.button === 0 && e.ctrlKey)) call(x, y);
    else if (e.button === 0) grab = { x, y, x0: x, y0: y, moved: false, touch: e.pointerType === 'touch' };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const [x, y] = at(e);
    fingers.set(e.pointerId, [x, y]);
    if (fingers.size === 2) {
      const d = spread();
      while (d > pinch * 1.12) { zoom(-1); pinch *= 1.12; }
      while (d < pinch / 1.12) { zoom(1); pinch /= 1.12; }
      return;
    }
    if (!grab) return;
    if (!grab.moved && Math.hypot(x - grab.x0, y - grab.y0) < (grab.touch ? 10 : 5)) return;
    grab.moved = true;
    move(grab.x - x, grab.y - y);
    grab.x = x; grab.y = y;
  });
  const spread = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const lift = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    const g = grab;
    grab = null;
    if (!g || g.moved || e.type !== 'pointerup') return;
    if (g.touch) call(g.x0, g.y0);
    else { const r = size(); toGo = [0, 0]; move(g.x0 - r.width / 2, g.y0 - r.height / 2); }
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  view.addEventListener('contextmenu', (e) => e.preventDefault());

  // The app gets only the events from above. It listens to the mouse on the whole page, so a real one, even over a
  // button, would pull the camera there.
  for (const type of ['mousedown', 'mouseup', 'mousemove']) {
    addEventListener(type, (e) => { if (e.isTrusted) e.stopImmediatePropagation(); }, { capture: true });
  }

  // The app hides its orange ring whenever the camera moves. So the page draws the ring, and the app's own stays away.
  const showRing = (e) => {
    ring.hidden = !ready || e.pointerType === 'touch' || e.type === 'pointerleave';
    const [x, y] = at(e);
    ring.style.transform = `translate(${x}px, ${y}px)`;
  };
  for (const type of ['pointerenter', 'pointermove', 'pointerdown', 'pointerleave']) canvas.addEventListener(type, showRing);
  for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
    addEventListener(type, (e) => { if (e.target === canvas) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  }

  // ---- Wheel ----
  // Ctrl (or a pinch on a touchpad) zooms; the wheel alone scrolls the page. In full screen the wheel alone zooms.
  let turned = 0;
  view.addEventListener('wheel', (e) => {
    if (!e.isTrusted) return;
    e.stopPropagation();
    if (!e.ctrlKey && !e.metaKey && !isFull()) return;
    e.preventDefault();
    // A mouse sends about 100 per notch, a touchpad many small steps.
    if (!ready) return;
    turned += e.deltaY * [1, 33, 400][e.deltaMode] * (e.ctrlKey && Math.abs(e.deltaY) < 50 ? 6 : 1);
    for (let n = 0; Math.abs(turned) >= 60 && n < 3; n++) { zoom(Math.sign(turned)); turned -= Math.sign(turned) * 100; }
    if (Math.abs(turned) >= 60 || Math.sign(turned) !== Math.sign(e.deltaY)) turned = 0;
  }, { capture: true, passive: false });

  // ---- Keys ----
  // Unity would swallow all keys of the page. The app uses none, so it gets none. The keys below work while the app is
  // in view. The arrows scroll the page, except in full screen.
  for (const type of ['keydown', 'keypress', 'keyup']) {
    addEventListener(type, (e) => {
      e.stopImmediatePropagation();
      if (type === 'keyup') { keys.delete(e.code); return; }
      if (type !== 'keydown' || !ready || !inView() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('button, a') && (e.key === 'Enter' || e.key === ' ')) return;
      if (WAYS[e.code] && (isFull() || !e.code.startsWith('Arrow'))) { keys.add(e.code); move(0, 0); }
      else if (e.code === 'KeyC' && !e.repeat) callHere();
      else if (e.key === '+' || e.key === '=') zoom(-1);
      else if (e.key === '-' || e.key === '_') zoom(1);
      else return;
      e.preventDefault();
    }, { capture: true });
  }
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('blur', () => canvas.classList.remove('pointed'));

  // ---- Buttons ----
  const callHere = () => { const r = size(); call(r.width / 2, r.height / 2); };
  $('call').onclick = callHere;
  for (const b of pad.querySelectorAll('[data-zoom]')) {
    let timer = 0;
    const stop = () => { clearInterval(timer); timer = 0; };
    b.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      b.setPointerCapture(e.pointerId);
      stop();
      zoom(+b.dataset.zoom);
      timer = setInterval(() => zoom(+b.dataset.zoom), 120);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(type, stop);
    b.addEventListener('click', (e) => { if (e.detail === 0) zoom(+b.dataset.zoom); }); // Enter and Space
  }

  // ---- Hints ----
  const said = new Set();
  let hiding = 0;
  function say(text, once) {
    if (said.has(once)) return;
    said.add(once);
    hint.textContent = text;
    hint.hidden = false;
    clearTimeout(hiding);
    hiding = setTimeout(() => { hint.hidden = true; }, 6500);
  }

  if (document.fullscreenEnabled) {
    full.hidden = false;
    full.onclick = () => (isFull() ? document.exitFullscreen() : stage.requestFullscreen()).catch(() => {});
    // Unity must not see this event: it would force the size of the screen on the canvas and distort the picture.
    addEventListener('fullscreenchange', (e) => {
      e.stopImmediatePropagation();
      full.textContent = isFull() ? 'Exit full screen' : 'Full screen';
    }, { capture: true });
  }

  // The app opens on a wall between two rooms, and the dog stands out of sight. Glide to the living room and call it.
  const ROOM = [8, -0.5], TILT = 2 * Math.asin(0.4457817), DISTANCE = 10.3;
  async function open() {
    const r = size(), steps = r.width < r.height ? 5 : 1;
    for (let n = 0; n < steps; n++) { zoom(1); await wait(60); }
    await wait(900);
    const busy = () => fingers.size || keys.size || said.has('called');
    if (busy()) return;
    // Where the room is on the screen, for a camera that looks down at the middle of the house (60 degrees wide).
    const depth = DISTANCE + 2 * steps + ROOM[1] * Math.cos(TILT), unit = r.height / 2 / Math.tan(Math.PI / 6) / depth;
    move(ROOM[0] * unit, -ROOM[1] * Math.sin(TILT) * unit);
    await wait(1600);
    if (busy()) return;
    said.add('called');
    await call(r.width / 2, r.height * 0.55);
    said.delete('called');
    say(matchMedia('(pointer: coarse)').matches ? 'Tap a spot to send the dog there. Drag to look around.' : 'Right-click a spot to send the dog there. Drag to look around.', 'hello');
  }

  const failed = (why) => {
    console.error(why);
    loading.hidden = false;
    pad.hidden = true;
    status.textContent = 'The dog could not start in this browser. Try reloading the page, or open it on a computer.';
  };
  function load() {
    start.hidden = true;
    track.hidden = status.hidden = false;
    const build = 'Build/DogSimPrototype_Web_20241020';
    const script = document.createElement('script');
    script.src = build + '.loader.js';
    script.onerror = () => failed('The Unity loader did not load.');
    script.onload = () => {
      createUnityInstance(canvas, {
        dataUrl: build + '.data.unityweb',
        frameworkUrl: build + '.framework.js.unityweb',
        codeUrl: build + '.wasm.unityweb',
        streamingAssetsUrl: 'StreamingAssets',
        companyName: 'KenzLabs',
        productName: 'Dog Sim Prototype',
        productVersion: '0.1.0',
        showBanner: (message, type) => (type === 'error' ? failed(message) : console.warn(message)),
      }, (progress) => {
        const percent = Math.round(progress * 100);
        bar.style.width = percent + '%';
        track.setAttribute('aria-valuenow', percent);
      }).then(({ Module }) => {
        loading.hidden = true;
        pad.hidden = false;
        ready = true;
        lookAway();
        setTimeout(open, 1200);
        // Rest while the app is scrolled out of view.
        let resting = false;
        new IntersectionObserver(([e]) => {
          if (e.isIntersecting === !resting) return;
          resting = !e.isIntersecting;
          if (resting) Module.pauseMainLoop?.(); else Module.resumeMainLoop?.();
        }).observe(view);
      }, failed);
    };
    document.body.append(script);
  }
  // On a phone, ask before loading 35 MB.
  if (matchMedia('(pointer: coarse) and (max-width: 900px), (pointer: coarse) and (max-height: 500px)').matches) {
    track.hidden = status.hidden = true;
    start.hidden = false;
    start.onclick = load;
  } else load();
}
