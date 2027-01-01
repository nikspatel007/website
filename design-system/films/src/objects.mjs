import * as T from 'three'

const vec = (...v) => new T.Vector3(...v)
function mesh(parent, geometry, material) {
  const obj = new T.Mesh(geometry, material)
  parent.add(obj)
  return obj
}
function cord(parent, points, radius, material, segments = 40) {
  return mesh(
    parent,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), segments, radius, 7, false),
    material,
  )
}
function ring(parent, radius, y, width, material) {
  const line = mesh(parent, new T.TorusGeometry(radius, width, 8, 96), material)
  line.rotation.x = Math.PI / 2
  line.position.y = y
}

// A turned wooden firki. The handle, cheeks and winding rotate on a common axle.
// The thread exits tangentially from the winding, in the stationary frame.
export function reel(scene, m, t) {
  const holder = new T.Group(),
    drum = new T.Group()
  scene.add(holder)
  holder.add(drum)
  const pull = Math.max(0, t - 1.31)
  drum.rotation.y = -0.14 * t - 2.1 * pull + 0.34 * Math.sin(pull * 4)
  mesh(drum, new T.CylinderGeometry(0.68, 0.68, 2.09, 128), m.silk)
  for (const sign of [1, -1]) {
    const end = new T.Group()
    drum.add(end)
    end.rotation.x = sign === 1 ? 0 : Math.PI
    end.position.y = sign * 1.045
    const profile = [
      [0.0, 0],
      [0.89, 0],
      [0.915, 0.008],
      [0.93, 0.024],
      [0.93, 0.069],
      [0.916, 0.083],
      [0.89, 0.09],
      [0.32, 0.09],
      [0.3, 0.12],
      [0.23, 0.123],
      [0.19, 0.164],
      [0.16, 0.22],
      [0.146, 0.32],
      [0.117, 0.83],
      [0.127, 0.88],
      [0.15, 0.9],
      [0.15, 0.94],
      [0.123, 0.977],
      [0.01, 0.984],
    ]
    mesh(
      end,
      new T.LatheGeometry(
        profile.map((p) => new T.Vector2(...p)),
        128,
      ),
      m.wood,
    )
    for (const r of [0.786, 0.818, 0.878]) ring(end, r, 0.09, 0.0048, m.copper)
    ring(end, 0.927, 0.048, 0.008, m.copper)
    ring(end, 0.148, 0.322, 0.019, m.copper)
    ring(end, 0.143, 0.359, 0.008, m.copper)
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * i) / 4
      const pin = mesh(end, new T.CylinderGeometry(0.027, 0.027, 0.013, 20), m.copper)
      pin.position.set(0.695 * Math.cos(a), 0.089, 0.695 * Math.sin(a))
    }
  }
  for (let i = 0; i < 24; i++) {
    const path = []
    for (let j = 0; j <= 80; j++) {
      const f = j / 80,
        phi = i * 1.68 + f * 7.7,
        // Bury both ends of every accent thread under the wound silk.
        taper = T.MathUtils.smootherstep(Math.min(f, 1 - f), 0, 0.1),
        s = T.MathUtils.lerp(0.667, 0.682 + (i % 4) * 0.0031, taper)
      const h = 0.938 * Math.sin(61 * i) + (i % 2 === 0 ? -0.19 : 0.19) * Math.sin(f * 3.2)
      path.push(vec(s * Math.sin(phi), T.MathUtils.clamp(h, -1.034, 1.034), s * Math.cos(phi)))
    }
    cord(drum, path, 0.0041, m.red, 84)
  }
  const height = 0.09 + 0.1 * Math.sin(t * 2.6)
  const radius = 0.695
  const angle = -0.67
  const from = vec(radius * Math.sin(angle), height, radius * Math.cos(angle))
  const axis = vec(-Math.cos(angle), 0.058, Math.sin(angle))
  // The last winding and the length in the air are a single continuous tube.
  // Begin beneath the silk on the far side. Follow the helix up to the
  // departure point, matching its tangent and pitch when the thread lifts.
  const points = []
  for (let j = -52; j < 0; j++) {
    const distance = j * 0.06
    const r = T.MathUtils.lerp(0.661, radius, T.MathUtils.smootherstep(distance, -3.12, -2.2))
    const phi = angle - distance / radius
    points.push(vec(r * Math.sin(phi), height + 0.058 * distance, r * Math.cos(phi)))
  }
  for (let i = 0; i < 25; i++) {
    const travel = i / 5
    const jitter =
      0.012 * Math.sin(t * 16 - travel * 3.5) * Math.sin(travel * 0.84) * Math.exp(-2 * pull)
    points.push(
      from
        .clone()
        .addScaledVector(axis, travel)
        .add(vec(0, jitter + 0.06 * travel * travel, 0)),
    )
  }
  const loose = cord(holder, points, 0.007, m.red, 156)
  loose.name = 'reel-thread'
  loose.userData.departure = 52
  holder.rotation.set(0.365 + (0.17 * t) / 4, 0.019, -0.97 + 0.15 * Math.cos(0.67 * t), 'ZXY')
  return holder
}

export function patang(scene, m, time, wide) {
  const kite = new T.Group()
  scene.add(kite)
  const gust = Math.sin(2.32 * time + 0.62) * 0.065 + 0.046 * Math.sin(3.47 * time)
  const arch = (x) => 0.09 + 0.29 * (1 - x * x)
  const w = (y) => Math.max(0, 1 - Math.max((y - 0.09) / 0.91, (0.09 - y) / 1.09))
  // A tensioned sail. The central spine and arched spar are constraints.
  // The two bays billow independently while the reinforced perimeter stays taut.
  function point(x, y, z = 0) {
    const k = Math.abs(x),
      s = k / Math.max(0.00001, w(y))
    const billow =
      Math.sin(Math.PI * s) * w(y) * Math.sin(Math.min(1, Math.abs(y - arch(x))) * Math.PI * 0.82)
    const flutter = Math.sin(time * 7.3 + x * 7.8 + y * 3.9) * k * 0.019
    const crease = 0.0032 * Math.sin(38 * s + 1.9 * y) * Math.sin(Math.PI * s)
    return vec(
      x,
      y,
      z - 0.253 * x * x + 0.025 * k - (0.135 + gust * Math.sign(x)) * billow + flutter + crease,
    )
  }
  const cols = 72,
    rows = 80,
    vertices = [],
    uv = [],
    idx = []
  for (let j = 0; j <= rows; j++) {
    const y = j <= 40 ? -1 + (1.09 * j) / 40 : 0.09 + (0.91 * (j - 40)) / 40
    for (let i = 0; i <= cols; i++) {
      const x = ((2 * i) / cols - 1) * w(y),
        n = j * (cols + 1) + i
      vertices.push(...point(x, y).toArray())
      uv.push((x + 1) * 0.5, (y + 1) * 0.5)
      if (i < cols && j < rows) idx.push(n, n + 1, n + cols + 1, n + 1, n + cols + 2, n + cols + 1)
    }
  }
  const surface = new T.BufferGeometry()
  surface.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  surface.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  surface.setIndex(idx)
  surface.computeVertexNormals()
  mesh(kite, surface, m.paper)
  function bar(x, offset = 0) {
    return point(x, arch(x), 0.014 + offset)
  }
  cord(
    kite,
    Array.from({ length: 61 }, (_, i) => bar((i - 30) / 29.9)),
    0.012,
    m.bamboo,
    76,
  )
  cord(kite, [vec(0, -1, 0.006), vec(0, 0.09, 0.006), vec(0, 1.009, 0.006)], 0.009, m.bamboo, 50)
  for (let i = 0; i < 6; i++) {
    const pts = []
    for (let j = 0; j <= 21; j++) {
      const a = (j / 21) * Math.PI * 2
      pts.push(
        vec(
          0.023 * Math.cos(a),
          0.38 + (i - 2.5) * 0.0048 + 0.008 * Math.cos(a),
          0.013 + 0.02 * Math.sin(a),
        ),
      )
    }
    cord(kite, pts, 0.0027, m.twine, 24)
  }
  for (const sign of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const pts = []
      for (let j = 0; j <= 18; j++) {
        const a = (j / 18) * Math.PI * 2
        pts.push(bar(sign * (0.969 + i * 0.006)).add(vec(0, 0.015 * Math.cos(a), 0.015 * Math.sin(a))))
      }
      cord(kite, pts, 0.0032, m.twine, 18)
    }
  }
  const tail = new T.BufferGeometry()
  const swing = 0.046 * Math.sin(6 * time)
  tail.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [0, -0.96, 0, -0.14 + swing, -1.18, 0.06, 0.14 + swing, -1.18, 0.035, 0, -1.205, 0.09],
      3,
    ),
  )
  tail.setAttribute('uv', new T.Float32BufferAttribute([0.5, 0, 0.36, 0.1, 0.64, 0.1, 0.5, 0.115], 2))
  tail.setIndex([0, 1, 3, 0, 3, 2])
  tail.computeVertexNormals()
  mesh(kite, tail, m.red)
  const tow = vec(-0.085, -0.145, 0.412)
  const thickness = wide ? 0.005 : 0.0038
  for (const origin of [vec(0, 0.38, 0.03), vec(0, -0.38, 0.012)]) {
    cord(kite, [origin, origin.clone().lerp(tow, 0.53), tow], thickness, m.twine, 6)
  }
  return { kite, tow }
}

export function flyingLine(scene, kite, tow, time, wide) {
  const origin = kite.localToWorld(tow.clone())
  const path = wide
    ? [
        origin,
        origin.clone().add(vec(-1.08, -1.37, 0.66)),
        origin.clone().add(vec(-2.26, -2.42 + 0.15 * Math.sin(time), 1.43)),
        vec(-6.3, -4.65, 2.33),
        vec(-10, -6.4, 3.9),
      ]
    : [origin, origin.clone().add(vec(-0.46, -0.86, 0.54)), vec(-2.7, -4, 2)]
  cord(
    scene,
    path,
    wide ? 0.008 : 0.0046,
    wide
      ? new T.MeshBasicMaterial({ color: new T.Color(0.4, 0.19, 0.1) })
      : new T.MeshBasicMaterial({ color: new T.Color(0.63, 0.111, 0.036) }),
    48,
  )
}
