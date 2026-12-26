// The rules of the dog, as in DogAnimationController and RootMotionNavMeshAgentFullControl of the Unity project:
// a trick is picked when the dog neither walks nor rests from the last one, and a walk waits until the trick is over.
{
  const $ = (id) => document.getElementById(id);
  // Name and length in frames, 30 per second.
  const TRICKS = [['Bark', 87], ['Beg', 145], ['Cower', 180], ['Dig', 170], ['Drink', 150], ['Eat', 170], ['Howl', 200], ['Pee', 108], ['Poop', 230], ['Shake', 195], ['Sniff', 170], ['Yawn', 160], ['Shake a toy', 135]];
  const COLORS = { rest: '#8d97c9', trick: '#e58a45', walk: '#8fb4ff' }, SPAN = 40, WALK = 4;
  const strip = $('strip'), ctx = strip.getContext('2d'), list = $('tricks'), calls = [];
  const items = TRICKS.map(([name]) => { const li = document.createElement('li'); li.textContent = name; list.append(li); return li; });
  let time = 0, trick = -1, trickLeft = 0, rest = 3, walk = 0, called = false, past = [], shown = '';

  const state = () => (trick >= 0 ? 'trick' : walk > 0 ? 'walk' : 'rest');
  function step(dt) {
    time += dt;
    if (trick >= 0) {
      trickLeft -= dt;
      if (trickLeft <= 0) { trick = -1; rest = 2 + Math.random() * 8; }
    } else {
      rest -= dt; // goes on during a walk
      if (called) { called = false; walk = WALK; }
      if (walk > 0) walk -= dt;
      else if (rest <= 0) { trick = Math.floor(Math.random() * TRICKS.length); trickLeft = TRICKS[trick][1] / 30; }
    }
    const s = state(), end = past.at(-1);
    if (end && end[0] === s && end[3] === trick) end[2] = time; else past.push([s, time - dt, time, trick]);
    past = past.filter((p) => p[2] > time - SPAN);
  }
  function show() {
    const s = state(), key = s + trick + called;
    if (key !== shown) {
      shown = key;
      $('now').textContent = s === 'trick' ? TRICKS[trick][0] : s === 'walk' ? 'Walking to you' : 'Resting';
      $('now-dot').className = s;
      $('why').textContent = s === 'trick' ? (called ? 'It heard you. First it has to finish this.' : `This takes ${(TRICKS[trick][1] / 30).toFixed(1)} seconds.`) : s === 'walk' ? 'No tricks on the way.' : 'If you call now, it comes right away.';
      items.forEach((li, i) => li.classList.toggle('on', i === trick));
    }
    const ratio = devicePixelRatio || 1, w = Math.round(strip.clientWidth * ratio), h = Math.round(strip.clientHeight * ratio);
    if (strip.width !== w || strip.height !== h) { strip.width = w; strip.height = h; }
    ctx.fillStyle = '#1f2747';
    ctx.fillRect(0, 0, w, h);
    const x = (t) => ((t - time + SPAN) / SPAN) * w;
    for (const [kind, from, to] of past) { ctx.fillStyle = COLORS[kind]; ctx.fillRect(x(from), 0, Math.max(1, x(to) - x(from) - 2 * ratio), h); }
    ctx.fillStyle = '#fff';
    for (const t of calls) if (t > time - SPAN) { ctx.beginPath(); ctx.arc(x(t), h / 2, 6 * ratio, 0, 7); ctx.fill(); }
  }
  $('demo-call').onclick = () => { called = true; calls.push(time); show(); };
  for (let i = 0; i < 700; i++) step(0.05); // some history to start with

  let last = 0, frame = 0, seen = false;
  const run = (now) => {
    frame = 0;
    step(Math.min(0.1, (now - last) / 1000));
    last = now;
    show();
    if (seen) frame = requestAnimationFrame(run);
  };
  show();
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !frame) { last = performance.now(); frame = requestAnimationFrame(run); }
  }).observe(strip);
}
