import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { cards, checks, frames, rate, cut } from '../src/cut.mjs'
import { patang, flyingLine } from '../src/objects.mjs'
import { placeInFlight } from '../src/stage.mjs'
import { random } from '../src/textures.mjs'

test('Each cut has a proof frame. The words arrive after the lake appears and the name holds through the last frame.', () => {
  const boundaries = [...Object.values(cut), frames]
  assert.equal(frames, rate * 18)
  assert.equal(checks[0], 0)
  assert.equal(checks.at(-1), frames - 1)
  assert.ok(checks.every((f, i) => !i || checks[i - 1] < f))
  for (const [n, first] of boundaries.slice(0, -1).entries()) {
    assert.ok(checks.some((f) => f >= first && f < boundaries[n + 1]))
  }
  assert.ok(cards[0].start > cut.flight + rate)
  assert.ok(cards[0].end < cards[1].start)
  for (const c of cards) {
    assert.ok(checks.some((f) => f >= c.start + 32 && f < c.end - 14))
  }
  assert.equal(cards.at(-1).end, frames)
  assert.equal(cards.at(-1).hold, true)
})

test('The moving sail stays below the type and within the phone frame for every title frame', () => {
  const camera = new T.PerspectiveCamera(32, 4 / 5, 0.1, 100)
  const kite = new T.Group()
  for (let f = cards[0].start; f < frames; f++) {
    const { distance } = placeInFlight(kite, f)
    camera.position.z = distance
    camera.updateMatrixWorld()
    // Cover the two tips, nose and tail, plus the front of the bridle.
    for (const v of [
      [-1, 0.09, -0.25],
      [1, 0.09, -0.25],
      [0, 1, 0],
      [0, -1.21, 0.09],
      [-0.085, -0.145, 0.412],
    ]) {
      const ndc = kite.localToWorld(new T.Vector3(...v)).project(camera)
      assert.ok(Math.abs(ndc.x) < 0.96 && ndc.y < 0.54 && ndc.y > -0.96, 'Frame ' + f)
    }
  }
})

test('Both bridle strands and the trailing string share the same knot through rotation and translation', () => {
  const mat = new T.MeshBasicMaterial()
  const m = { bamboo: mat, red: mat, twine: mat, paper: mat }
  for (const f of [cut.joint, cut.sail, cut.flight, 310, 431]) {
    const set = new T.Group(),
      wide = f >= cut.flight
    const { kite, tow } = patang(set, m, f / rate, wide)
    if (wide) placeInFlight(kite, f)
    else kite.rotation.set(0.33, -0.4, 0.1)
    flyingLine(set, kite, tow, f / rate, wide)
    const knot = kite.localToWorld(tow.clone())
    for (const strand of kite.children.slice(-2)) {
      const end = strand.geometry.parameters.path.getPoint(1)
      assert.ok(knot.distanceTo(kite.localToWorld(end)) < 1e-6)
    }
    assert.ok(knot.distanceTo(set.children.at(-1).geometry.parameters.path.getPoint(0)) < 1e-6)
    set.traverse((o) => {
      if (o.isMesh) o.geometry.dispose()
    })
    set.children.at(-1).material.dispose()
  }
  mat.dispose()
})

test('The surface seed and flight path repeat on independent render workers', () => {
  const sample = (f) => {
    const kite = new T.Group(),
      rng = random(72)
    const { distance } = placeInFlight(kite, f)
    return [distance, ...kite.position.toArray(), ...kite.rotation.toArray(), rng(), rng()]
  }
  const pose = sample(294)
  assert.notDeepEqual(sample(400), pose)
  assert.deepEqual(sample(294), pose)
})
