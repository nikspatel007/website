# Building with Nik’s design system

This is the candidate for 1.0. Open /design/library/ in a guide build. Each of the twelve families has a working example, its source and a check. Inspect /design/library/index.json for machine-readable references. The existing [decisions](../.agents/skills/nik-patel-design/references/decisions.md) are still authoritative. Guide studies are proposals.

## Assemble a page

Work in the repository root. Use Node 22 and import from `./design-system/src/design/` with the .mjs extension. Build the guide with `npm run build --prefix design-system`. The root of the guide server is design-system/dist. Use local assets and avoid remote fonts. For a new composition use the named exports below. Each returns HTML unless a pair is noted. Examples in the guide are unsigned. A real essay gets its signature from the site generator.

- Begin with the shared `page({title,body,styles,scripts})` from shell.mjs. This returns a complete HTML document with type, an H1, a reading column and a link to the matching index.md. `body` accepts rendered, trusted component markup. Provide lists of stylesheet or module basenames without extensions, such as `styles:['blocks','prose'],scripts:['prose']`. The template loads style.css, tokens and the copy fallback. Render your own Markdown file beside it. For the array of stylesheet or module names use only files listed below.
- The base measure is 38rem. Keep a single idea in the reading column. Classes in blocks.css include `flow` for vertical spacing, `cluster` for actions, `pair` for two items, `grid` for short values, `rule` for an hr and `measure` for the text width. Pairs stack when space runs out. Keep their reading order meaningful. Let the drawing sit beside an individual entry when it aids recognition. Preserve the existing ink and single red detail.
- Write H2s below the page title. Use `renderMarkdown(source,{maxH1:0})` from prose.mjs with prose.css and prose.js. HTML and unsupported links fail. Markdown supports lists, block quotes, tables, fenced code with a copy action, captioned single images, one-line notes and a contents list from three H2s. Only one article per document should own heading and note IDs. Copy the original Markdown with its definitions. Titles on a Polished and Raw image pair request an inline comparison. Include study.css and study.js. An ordinary image without a title stays an image.
- Use blocks.mjs with blocks.css for `trail([[label,path],[currentLabel]])`, `metric(label,value)`, `timeline([[when,event]])`, `credits([[role,name]])`, `quote(text,credit)`, `callout(label,text,optionalIconKey)`, `disclosure(title,text)`. All label and value arguments are plain strings. `switcher(label,[[name,trustedHTML]])` and `sheet(id,label,trustedHTML)` also take blocks.js. They fall back to stacked sections and a disclosure. Do not put an essential step behind a hover.
- For short forms, use controls.mjs with controls.css for `button(label,{submit,disabled,mark})` and `field(id,label,{hint,error,value})`. blocks.mjs adds `textarea(id,label,hint)` and `choice(name,legend,values,{multiple,selected})`. Pass a zero-based selected index or -1 to start with no selection. Use unique ids, the appropriate native button type, actual handlers, status text and recovery. A checkbox represents a persistent choice only when the product implements persistence.
- Use `icon(name)` from icons.mjs. Search the existing catalog by meaning. The icon is decorative next to a label. For an icon button use an accessible name. Avoid extra badges or decoration.
- For numbers use `bars(title,[[label,number]],{unit,source,emphasis})` from blocks.mjs with blocks.css. It returns `{html,md}`. Each value must be finite, nonnegative and in the same units. Use a common zero and include the source. The optional emphasis names a selected row. For precise groupings use the bracket. Keep the pen for a judgment.
- Use `photoGallery(studies,{level:2})` in photography.mjs with photography.css and photography.js. One gallery per page. A study takes `{title,mark,note,technique,frames:[{src,alt,width,height}]}`. Provide a single frame or a pair, or explicitly set collection for a sequence. The return value is `{html,md}`. Use the approved assets in the guide. Lead with the field note. Keep technique optional.
- Use `storyList([{title,href,poster,seconds,credit}],origin)` in stories.mjs with film.css for a subject page. It returns `{html,md}`. Every href must be a unique local directory ending in /. A text story takes just title and href. The optional origin prefixes Markdown links. Use `collectionFilm(film,origin,{context:'story'})` in film-preview.mjs with film.css and film.js for full playback and a transcript. Use the default collection context for the compact player. Put scripts on pages with a real, local MP4. A poster must leave the discovery for the film.
- Use `archive(items,renderedList,{label,perPage:8})` and `indexedRow(tags)` from discovery.mjs with discovery.css and discovery.js. Each item has tags, an array of strings. Place the returned attributes on the corresponding list item around its heading and first paragraph. One searchable list per page. For a Blog use `readingList({title:'Blog',items,collection:'/writing/',links:true})` in entry.mjs, add entry.css and entry.js, and read the .html property. Give each item a unique slug, title, href ending in /, first sentence in first and an array of tags. The list adds search above eight posts. Keep all links usable without scripts.

## Markdown example

```md
The input came from a drawing.[^drawing]

![A sketch and the text it produced](/drawing.png "The reviewer saw only the drawing.")

[^drawing]: See [the original essay](/writing/2026-12-06-the-blue-loop/).
```

## Publishing contract

Blog uses the existing single Markdown source in content/posts. Footnote keys use letters, digits, underscores or dashes. Keep definitions on one line each. Cite each definition and keep notes out of headings. Filter by title, opening sentence or tag. Search keeps q, topic and page in the URL. The threshold of eight is a provisional layout choice.

A pursuit can keep its original object in content/films.json. To add another film, use an ordered array under the existing pursuit key. Keep the original first to preserve its introduction. Each object has a unique story slug, title, credit, seconds, href pointing to a local MP4, poster, description and an optional Markdown lead. A lead is required after the first. The first entry can supply topicDescription. On Pursuits the first film plays in place and a link leads to all stories. The subject offers compact links in source order. Each story gets its own player, transcript, link, metadata and Markdown. Register separate images in content/previews.json by exact route. Keep unapproved media and stories out of the public repository.

## Release and review

The layout inspector at /design/library/checks/ checks eight real pages at three widths. Recheck after turning on 200% text or disabling scripts. Saving a layout stores rounded element sizes and positions in the same browser for that page and viewport. After editing, reload and compare with the saved measurements. These checks flag page overflow, missing images and geometry changes. Also inspect the artwork and colors by eye.

The library version tracks design changes. Its schema version tracks compatibility of the exported inventory. A correction that keeps a component's inputs and behavior uses a patch. An additive component or optional state uses a minor version. A renamed token, removed interface or different required structure calls for a major version and migration notes. Keep a compatible alias when practical. Document affected callers, replacement and removal plan before retiring anything.

Start a change from a real use. Mark it as a study in the library until Nik accepts the treatment. Commit the rule, example, HTML and portable counterpart, tests and usage guidance together. Review the decision list before promoting the treatment. A public content release is separate.

Run `npm run check --prefix design-system` and `npm run build` at the root. Before approval compare the new build with the last approved one at 320, 390 and 1280 pixels and 200% text. Check an unusually long title, wrap, reading order, diagram labels, reduced motion, the last item, keyboard return, failed clipboard and a script-free reader. Record the browser, page and outcome. Include one actual phone and a screen reader before claiming those checks. Keep the previous build available for rollback. Revert the change if a reader loses a link, text or attribution.

Three independent exercises for a new contributor are an ordered story collection, a technical explanation and a photo sequence. Work only from the guide. Keep trials out of the public site. Report any new layout, personal claim, ad hoc CSS or script needed, then inspect the resulting page at narrow and wide widths. A failed exercise identifies a missing component or instruction.
