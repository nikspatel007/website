# Patang

An approved film reference for Nik Patel’s **My roots**. The word *patang* names the kite. The wind tells us where it has gone.

18 seconds · 1080 × 1350 · 24 fps · optional sound · placement undecided

## Watch it without sound

A wooden reel turns. One red thread leads the eye from the winding to the knot that binds the bamboo. Sunlight passes through red paper. The view opens to a patang flying over the Chicago skyline and the water of Lake Michigan.

> A little piece of Gujarat flying over Lake Michigan.
>
> Nik Patel

The words come from the published story in `content/roots.md`. The scene is an original illustration of that idea. The skyline is drawn from simplified forms. The film makes no claim to depict a photographed event.

## Open the project

Use Node 22 and npm. Start in the folder containing this file. The project has its own lockfile. Remotion Studio needs a WebGL 2 browser. The first render may download a headless browser.

```sh
npm ci
npm test
npm run studio
```

Choose **Patang** to scrub the film or **Proof** to see the 18 review frames. The **score** input defaults to off. The scripts prepare the same upright Newsreader font as the website.

| Task | Command | Result |
| --- | --- | --- |
| Review the closing composition | `npm run still` | `out/poster.png` |
| Inspect the cut at phone size | `npm run proof` | PNGs in `out/proof/` |
| Export without sound | `npm run render` | `out/Patang-silent.mp4` |
| Export with local audio | `npm run render:scored` | `out/Patang.mp4` |

The private project archive includes the original 18-second mix in `public/score.wav`. A Git checkout renders silently by default. For a scored render from Git, put the authorized mix at that path. Use the same file to preview sound in Studio. The export scripts replace their named outputs. Keep the WAV and the renders out of version control.

## How the cut works

| In | What we see | Why cut here |
| --- | --- | --- |
| 0 s | Wood and red winding in shallow focus | A small pluck sets the reel turning. Give the viewer time to recognize it. |
| 4 s | Thread binding the arched crosspiece to the spine | The thread carries the eye across the cut. |
| 5.75 s | Translucent paper bending against the bamboo | A change of light reveals the sail before we see its outline. |
| 8.75 s | Open sky, city and lake | The sound opens up with the view. Let the viewer see the two places meet before the line appears. |

Change cuts and text in [cut.mjs](src/cut.mjs). The camera and focus live in [stage.mjs](src/stage.mjs). [Objects](src/objects.mjs), [textures](src/textures.mjs), [materials](src/materials.mjs) and [optics](src/optics.mjs) build the scene. [The composition](src/index.jsx) handles type, sound and frame selection. Each frame depends on its number, which makes a backward seek repeatable.

## For the next film

Read the [story and direction guide](../../.agents/skills/nik-patel-design/references/films.md) and compare [both approved cuts](../src/design/film-guide.mjs). The same attention to a physical detail can lead to very different films.

Start with one true detail. Write down what a viewer can discover by watching it change. Borrow a technique from a reference, then find a reason for it in Nik’s material. Here, a macro view lets us see a knot that would disappear in a wide shot. A camera retreat gives the knot a place in the world.

Choose the tool for the shot. Use Remotion to time a cut, sound and titles. Use 3D when light, tension or camera position matters. A real drawing or a recording can be the strongest source for a different story. Preserve the original when showing raw work.

Review at phone size, muted first, then with sound. Inspect hard cuts one frame either side. Check the still, the words and the ending. One proposed placement is inside **My roots**, reached through the picture. Confirm placement and release before publishing. Leave the homepage breeze alone. Provide a static alternative and readable text, with manual controls, no autoplay and no looping. Keep the renderer out of the page bundle.
