// Jars standing in a row where their photographs stand: the three honeys at the foot of the atlas's pages, and the three of the trio on
// the main page. They are drawn in light by ./shot.js on one canvas laid behind the row's words, each over its photograph, its label
// to the eye. A fine pointer draws them a little toward itself; a jar taken and dragged turns, and let go it comes back to its label.
// Nothing moves but in answer to a hand, and it comes to rest. A jar's photograph, unseen, stays its place and what a hand takes: if
// it stands in a link, the link is still the way it was, and a jar that was turned is not followed when it is let go.
//
//   const jars = await row(el, { kind, room, stands, shadow })   // el holds the photographs: img[data-jar="sunshine"], … (the names ./shot.js draws by)
//     kind    the jar they are first drawn as, by the grams it holds: 130 unless given
//     room    the kind that stands as high as the photograph's own jar: another stands on the same ground, taller or shorter by as much as
//             it is in the hand (KINDS' cm), and a taller one reaches over the photograph's box. The first kind unless given
//     stands  how much of the photograph's height is over its jar and how much under it: [0, 0], a photograph cut to its jar, unless given
//     shadow  how strong the jars' shadows are on the ground, 0 to 1: 1 unless given
//   await jars.kind(260)                          // all of them as another kind, once its pictures have come
//
// Nothing is fetched or drawn until the row is near the window. Where less motion is asked for it resolves to null and the photographs
// stand; where there is no WebGL2, or ./shot.js or a picture fails, it throws and they stand. el must be positioned (the canvas is laid over it). While the jars are drawn, el has
// data-live (the page hides the photographs by it), and data-held while one is in a hand. The
// canvas has the class `shots`; the page lays it over el, as far past el's edges as the jars and their shadows are to reach.
const fine = matchMedia('(hover: hover) and (pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)')
const { abs, min, max, exp, round, hypot, PI } = Math
const clamp = (v, a, b) => min(b, max(a, v))

export default async function row(el, { kind = 130, room = kind, stands: [over, under] = [0, 0], shadow = 1 } = {}) {
  if (calm.matches) return null
  await new Promise(near => new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); near() } }, { rootMargin: '100% 0px' }).observe(el))
  const cv = Object.assign(document.createElement('canvas'), { className: 'shots' })
  cv.setAttribute('aria-hidden', 'true')
  el.prepend(cv)
  let shot, draw
  try { shot = await import('./shot.js'); draw = await shot.default(cv, kind) } catch (e) { cv.remove(); throw e }
  const { KINDS } = shot
  // the eye is lifted only once the higher eyes' pictures have come; without them the jars stand as the first eye saw them
  let rest = await draw.tips.then(() => KINDS[kind].rest, () => shot.TIP)
  const top = () => (KINDS[kind].top ?? KINDS[kind].eyes.at(-1)[0]) + .02

  const all = [...el.querySelectorAll('img[data-jar]')].map(img => ({ img, id: img.dataset.jar, spin: 0, nod: 0, look: [0, 0] }))
  let W = 1, H = 1, at = null, held = null, moved = false, then = 0, frame = 0, asked = kind
  const paint = () => draw(all.map(j => {
    const turn = KINDS[kind].face + j.spin + j.look[0] * .6, swept = (turn - (j.was ?? turn)) * .6      // how far it has turned since it was last drawn: the label blurs by it
    j.was = turn
    return { id: j.id, kind, x: j.x, y: j.y + j.look[1] * j.h * .04, h: j.h, turn, swept, tip: clamp(rest + j.nod + j.look[1] * .16, .06, top()), shadow }
  }))
  // each jar over its photograph, its foot where the photograph's jar has its own: as high as that jar, or as much taller or shorter
  // as its kind is than the one the photograph has room for. Canvas and photographs are taken where the page lays them out in el, not
  // where they are seen: the page may bring the canvas in from a little off, and lift a photograph under a pointer (a jar once stood
  // 8px high all its life, the pointer having lain on it as the row was measured). A size changes the canvas, which clears it: it is
  // drawn again at once
  const laid = n => { let x = 0, y = 0, o = n; for (; o && o !== el; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop } if (!o) throw Error('row: the element that holds the photographs must be positioned'); return { x, y, w: n.offsetWidth, h: n.offsetHeight } }      // in el
  const measure = () => {
    const box = laid(cv), k = KINDS[kind].cm / KINDS[room].cm
    W = box.w; H = box.h
    draw.size(W, H, min(devicePixelRatio, 2))          // a third device pixel to a CSS pixel is not seen in a jar this small, and more than doubles the pixels drawn
    for (const j of all) { const r = laid(j.img), h = r.h * (1 - over - under) * k; Object.assign(j, { x: r.x + r.w / 2 - box.x, y: r.y + r.h * (1 - under) - box.y - h / 2, h }) }
    paint()
    el.toggleAttribute('data-live', true)
  }
  // each jar eases toward what is asked of it: toward the pointer, or home to its label; once all are there, no frame is asked for
  const step = t => {
    const dt = clamp(t / 1000 - then, 0, .1), ease = 1 - exp(-dt * 6)
    then = t / 1000
    let busy = !!held
    for (const j of all) {
      const want = at ? [clamp((at[0] - j.x) / W, -.5, .5), clamp((at[1] - j.y) / H, -.5, .5)] : [0, 0], home = round(j.spin / (2 * PI)) * 2 * PI
      j.look = j.look.map((v, i) => v + (want[i] - v) * ease)
      if (held?.j !== j) { j.spin += (home - j.spin) * ease; j.nod -= j.nod * ease }
      busy ||= abs(j.spin - home) + abs(j.nod) + abs(j.look[0] - want[0]) + abs(j.look[1] - want[1]) > 1e-3
    }
    paint()
    frame = busy ? requestAnimationFrame(step) : 0
  }
  const go = () => { if (!frame) { then = performance.now() / 1000; frame = requestAnimationFrame(step) } }

  el.addEventListener('pointermove', e => { if (!fine.matches || held) return; const box = el.getBoundingClientRect(); at = [e.clientX - box.left, e.clientY - box.top]; go() })
  el.addEventListener('pointerleave', () => { at = null; go() })
  for (const j of all) {
    j.img.onpointerdown = e => { if (e.button) return; held = { j, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }; moved = false; j.img.setPointerCapture(e.pointerId); el.toggleAttribute('data-held', true); go() }
    j.img.onpointermove = e => {
      if (held?.j !== j) return
      const r = j.img.offsetWidth / 2
      j.spin += (e.clientX - held.x) / r                    // the glass under the hand goes as far as the hand
      if (e.pointerType === 'mouse') j.nod = clamp(j.nod + (e.clientY - held.y) / (r * 2.5), .06 - rest, top() - rest)
      moved ||= hypot(e.clientX - held.x0, e.clientY - held.y0) > 6
      Object.assign(held, { x: e.clientX, y: e.clientY })
    }
    j.img.onpointerup = j.img.onpointercancel = () => { held = null; el.removeAttribute('data-held'); setTimeout(() => moved = false) }
  }
  // a jar that was turned is not followed when it is let go; a link is not dragged away
  el.addEventListener('click', e => moved && e.preventDefault(), true)
  el.addEventListener('dragstart', e => held && e.preventDefault())
  cv.addEventListener('webglcontextrestored', paint)
  new ResizeObserver(measure).observe(el)
  return {
    // another kind, when all its pictures have come: the one before lets its own go. Asked for twice, the last asked for stands
    kind: async g => {
      await draw.kind(asked = g)
      if (asked !== g || g === kind) return
      const was = kind
      kind = g; rest = KINDS[g].rest
      for (const j of all) j.nod = 0, j.was = null
      measure(); draw.drop(was)
    },
  }
}
