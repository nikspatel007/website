import * as T from 'three'
import { surface, chicago } from './textures.mjs'
import { materials } from './materials.mjs'
import { reel, patang, flyingLine } from './objects.mjs'
import { screen, sky, lens } from './optics.mjs'

import { cut, rate } from './cut.mjs'

const up = (t, a, b) => T.MathUtils.smootherstep(t, a, b)
const plane = (fragmentShader, uniforms) => {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      vertexShader: screen,
      fragmentShader,
      uniforms,
      depthWrite: false,
      depthTest: false,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = -100
  return mesh
}

// Everything is a function of the frame, including wind. A cut can be
// scrubbed backwards in Studio or rendered on several workers.
export function placeInFlight(kite, frame) {
  const t3 = (frame - cut.flight) / rate
  const rise = 1 - Math.pow(Math.max(0, 1 - t3 / 4.85), 3)
  const distance = 5.72 + 9.54 * rise + 0.185 * t3
  const x = 0.04 + 0.45 * rise + 0.335 * Math.sin(1.25 * t3 - 0.86) + 0.07 * Math.cos(3.1 * t3)
  const y = -0.12 + 1.01 * rise + 0.132 * Math.sin(2.2 * t3) + 0.08 * Math.cos(0.81 * t3)
  kite.position.set(x, y, 0.15 * Math.sin(t3))
  kite.rotation.set(
    0.15 + 0.24 * Math.cos(1.75 * t3),
    -0.48 + 0.28 * Math.sin(1.55 * t3),
    0.39 * (1 - rise) - 0.14 + 0.16 * Math.sin(1.72 * t3),
    'ZXY',
  )
  return { distance, rise }
}

export function stage(canvas, width, height) {
  const gpu = new T.WebGLRenderer({
    canvas,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  gpu.debug.onShaderError = (gl, program, vs, fs) => {
    throw Error(gl.getProgramInfoLog(program) + gl.getShaderInfoLog(vs) + gl.getShaderInfoLog(fs))
  }
  gpu.setSize(width, height, false)
  const target = new T.WebGLRenderTarget(width, height, {
    depthTexture: new T.DepthTexture(width, height),
    samples: 4,
  })
  const fibre = surface(),
    city = chicago(),
    m = materials(fibre)
  const sun = { value: new T.Vector2(0.76, 0.364) }
  const skyValues = {
    time: { value: 0 },
    land: { value: 0 },
    pan: { value: 0 },
    horizon: { value: 0.23 },
    sun,
    fibre: { value: fibre },
    city: { value: city },
  }
  const lensValues = {
    focal: { value: 3 },
    aperture: { value: 2 },
    frame: { value: 0 },
    flare: { value: 0 },
    sun,
    picture: { value: target.texture },
    zBuffer: { value: target.depthTexture },
    size: { value: new T.Vector2(width, height) },
  }
  const skyPlane = plane(sky, skyValues),
    lensPlane = plane(lens, lensValues)
  const cam = new T.PerspectiveCamera(32, width / height, 0.1, 100)
  const scene = new T.Scene()
  const backdrop = new T.Scene()
  const kit = new T.Group()
  scene.add(skyPlane, kit)
  backdrop.add(lensPlane)

  function draw(frame, seconds) {
    const t = seconds
    for (const mat of Object.values(m)) mat.uniforms.time.value = t
    const land = up(t, 7.75, 9.0)
    skyValues.time.value = t
    skyValues.land.value = land
    skyValues.pan.value = 0.015 + 0.045 * Math.cos(t * 0.28)
    skyValues.horizon.value = 0.206 + 0.018 * up(t, 8.6, 12.7)
    lensValues.frame.value = frame
    lensValues.flare.value = 0.35 + 0.5 * up(t, 7.5, 11)
    const look = (x, y, z, focus, stop) => {
      cam.position.set(x, y, z)
      cam.lookAt(x, y, 0)
      lensValues.focal.value = focus
      lensValues.aperture.value = stop
    }
    if (frame < cut.joint) {
      const pull = up(t, 0.9, 4.4)
      const spool = reel(kit, m, t)
      spool.position.set(-0.23 * pull, -0.46 * pull, 0)
      const distance = 2.62 + 0.16 * t + 4.23 * pull
      look(0.475 - 0.44 * pull, 0.13 + 0.22 * pull, distance, distance - 0.6 + 0.1 * pull, 2.4)
    } else {
      const wide = frame >= cut.flight
      const { kite, tow } = patang(kit, m, t, wide)
      if (frame < cut.sail) {
        const t1 = (frame - cut.joint) / (cut.sail - cut.joint)
        kite.rotation.set(0.42, -0.67 + 0.23 * t1, -0.45 + 0.2 * t1, 'ZXY')
        const aim = kite.localToWorld(new T.Vector3(0.21 - 0.31 * t1, 0.38, 0.025))
        look(aim.x, aim.y, 0.94 + 0.19 * t1, 0.94 + 0.19 * t1 - aim.z, 3.05)
      } else if (!wide) {
        const t2 = (frame - cut.sail) / (cut.flight - cut.sail)
        kite.rotation.set(-0.26 + 0.46 * t2, 0.92 - 0.82 * t2, -0.51 + 0.34 * t2, 'ZXY')
        const aim = kite.localToWorld(new T.Vector3(-0.37 + 0.18 * t2, 0.18 - 0.12 * t2, 0.02))
        const distance = 1.95 + 0.98 * t2 + 0.85 * up(t, 7.6, 9.3)
        look(aim.x, aim.y, distance, distance - aim.z, 1.43)
      } else {
        const { distance, rise } = placeInFlight(kite, frame)
        look(0, 0, distance, distance - 0.2, 0.38 * (1 - rise) + 0.035)
      }
      flyingLine(kit, kite, tow, t, wide)
    }
    gpu.setRenderTarget(target)
    gpu.render(scene, cam)
    gpu.setRenderTarget(null)
    gpu.render(backdrop, cam)
    kit.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        if (o.material.isMeshBasicMaterial) o.material.dispose()
      }
    })
    kit.clear()
  }
  function dispose() {
    for (const mat of Object.values(m)) mat.dispose()
    for (const obj of [skyPlane, lensPlane]) {
      obj.geometry.dispose()
      obj.material.dispose()
    }
    city.dispose()
    fibre.dispose()
    target.dispose()
    gpu.dispose()
  }
  return { draw, dispose }
}
