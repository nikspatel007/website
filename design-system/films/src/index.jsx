import React, { useRef, useLayoutEffect, useState } from 'react'
import {
  AbsoluteFill,
  Audio,
  Composition,
  Sequence,
  staticFile,
  registerRoot,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
  cancelRender,
  Easing,
  interpolate,
} from 'remotion'
import { stage } from './stage.mjs'

import { cards, checks, frames, rate } from './cut.mjs'

function useLettering() {
  const [font] = useState(() => delayRender('Newsreader'))
  useLayoutEffect(() => {
    const face = new FontFace('Newsreader', 'url(' + staticFile('news.woff2') + ')', {
      weight: '200 800',
    })
    face
      .load()
      .then(() => {
        document.fonts.add(face)
        continueRender(font)
      })
      .catch(cancelRender)
    return () => {
      document.fonts.delete(face)
    }
  }, [font])
}

export function PaperAndLight({ sample = false }) {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const f = sample ? checks[frame] : frame
  const canvas = useRef(null),
    renderer = useRef(null)
  useLayoutEffect(() => {
    renderer.current = stage(canvas.current, width, height)
    return () => renderer.current.dispose()
  }, [width, height])
  useLayoutEffect(() => renderer.current.draw(f, f / fps), [f, fps])
  return (
    <canvas
      ref={canvas}
      width={width}
      height={height}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  )
}

function Lettering({ card, at }) {
  const { width, fps } = useVideoConfig()
  const now = useCurrentFrame()
  const f = at ?? now
  const durationInFrames = card.end - card.start
  const name = card.hold
  const fade = interpolate(
    f,
    [0, 16, durationInFrames - 14, durationInFrames - 1],
    [0, 1, 1, name ? 1 : 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  )
  const scale = width / 1080
  return (
    <AbsoluteFill
      style={{
        opacity: fade,
        color: '#242629',
        alignItems: 'center',
        top: name ? '9%' : '7.4%',
        fontFamily: 'Newsreader',
        height: 'auto',
        fontSize: (name ? 116 : 69) * scale,
        letterSpacing: name ? '-.052em' : '-.038em',
        fontWeight: 455,
        fontVariationSettings: '"opsz" 48',
      }}
    >
      {card.lines.map((line, i) => {
        const p = interpolate(f, [i * 7, i * 7 + fps], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.22, 0.62, 0.23, 1),
        })
        return (
          <div key={line} style={{ overflow: 'hidden' }}>
            <div
              style={{
                transform: 'translateY(' + (1 - p) * 102 + '%)',
                padding: '.08em .2em 0',
                lineHeight: 1.02,
              }}
            >
              {line}
            </div>
          </div>
        )
      })}
    </AbsoluteFill>
  )
}

function Patang({ score, sample = false }) {
  useLettering()
  const f = useCurrentFrame()
  const selected = sample && cards.find((c) => checks[f] >= c.start && checks[f] < c.end)
  return (
    <AbsoluteFill style={{ backgroundColor: '#eed7b1' }}>
      <PaperAndLight sample={sample} />
      {sample
        ? selected && <Lettering card={selected} at={checks[f] - selected.start} />
        : cards.map((c) => (
            <Sequence key={c.start} name={c.lines[0]} from={c.start} durationInFrames={c.end - c.start}>
              <Lettering card={c} />
            </Sequence>
          ))}
      {score && <Audio src={staticFile('score.wav')} />}
    </AbsoluteFill>
  )
}
registerRoot(() => (
  <>
    <Composition
      id="Patang"
      width={1080}
      height={1350}
      fps={rate}
      durationInFrames={frames}
      component={Patang}
      defaultProps={{ score: false }}
    />
    <Composition
      id="Proof"
      width={432}
      height={540}
      fps={rate}
      durationInFrames={checks.length}
      component={Patang}
      defaultProps={{ sample: true, score: false }}
    />
  </>
))
