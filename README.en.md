<a href="https://mikart.pages.dev/"><img src="docs/images/share-en.png" width="100%" alt="Mikart · Pick a style. Make it yours."></a>

<p align="center">
  <strong><a href="https://mikart.pages.dev/">Try Mikart</a></strong> ·
  <a href="https://mikart.pages.dev/demos/mikart-x.mp4">Watch the 26-second preview</a> ·
  <a href="README.md">简体中文</a>
</p>

# Mikart

What if you like the colors in one mockup, the type in another, and want to see both with your own photography?

Mikart lets you compare four versions of a page, keep the parts you like and try another layout. Take the result into your project as design tokens, a prompt or a responsive HTML file. It runs in your browser without an account or API key. The interface and video captions are in Simplified Chinese.

[![The current design and three alternatives, each with zoom and bookmark controls](docs/images/compare.png)](https://mikart.pages.dev/)

## Watch a walkthrough

| [![Layout comparison](docs/images/explore.png)](https://mikart.pages.dev/demos/explore.mp4) | [![Two saved designs](docs/images/combine.png)](https://mikart.pages.dev/demos/combine.mp4) | [![Phone preview](docs/images/export.png)](https://mikart.pages.dev/demos/export.mp4) |
| :--- | :--- | :--- |
| **[01 · Explore](https://mikart.pages.dev/demos/explore.mp4)** | **[02 · Combine](https://mikart.pages.dev/demos/combine.mp4)** | **[03 · Export](https://mikart.pages.dev/demos/export.mp4)** |
| Pick a site type, compare layouts and jump to corner radius. | Mix the heading font from one saved design with the accent color from another. | Check tablet and mobile layouts, then open the exported page offline. |

## Make your first design

1. Pick a product site, portfolio, dashboard, store or blog. Click **开始探索** to compare the first four designs. Use **内容** to try your own copy and image.
2. Select a design with the mouse or keys **1–4**. On mobile, swipe between candidates. Use **调整与锁定** to lock a palette or jump to a specific setting. Bookmarks let you save and combine designs.
3. Zoom in to check the result across three screen sizes. Click **满意了** whenever you're ready. You can go back and keep editing.

Mikart offers 24 presets, 53 layouts across five site types and 31 individual design settings. Your choices influence the order of later suggestions.

| Control | Action |
| --- | --- |
| 换一批 | Try more options for the same setting |
| 跳过 | Skip a round without recording a preference |
| 新方向 | Explore another style while keeping your current version and locks |
| 返回 or Esc | Undo the last choice |

## Exports

| Format | What you get |
| --- | --- |
| Design prompt | A brief with copy, layout, visual choices and responsive behavior |
| CSS | Custom properties for colors, typography, spacing and motion |
| JSON | Structured tokens, choices, copy and preferences |
| Tailwind CSS v4 | An `@theme` block for your stylesheet |
| HTML | A self-contained, responsive page preview with inline styles, images and fonts |

The HTML is a static visual prototype. Features such as checkout, navigation and live reports require separate implementation. When reusing tokens, supply the fonts in your own project.

## Privacy

Images stay in the browser. History, preferences and custom content last for the current exploration. Bookmarks save only design settings in the browser’s `localStorage`, grouped by site type. Review embedded text and images before sharing an exported HTML file.

## Development

Use Node.js 22.12+ and npm. Mikart uses React 19 and Vite 7.

```sh
git clone https://github.com/oneder2/Mikart.git
cd Mikart
npm ci
npm run dev
```

Run `npm test` to check the model and guidance logic, `npm run build` to build and `npm run preview` to serve the production build locally. Publish `dist/` at the root of a static host. Demo videos load only when opened.

- [Design model](src/model.js), [catalog](src/catalog.js) and [layouts](src/layouts.js)
- [App state](src/main.jsx), [comparison tools](src/Studio.jsx) and [guidance](src/guidance.js)
- [Preview](src/Page.jsx) and [responsive styles](src/preview.css)
- [Palette](src/colors.js), [tokens](src/tokens.js) and [export formats](src/export.js)

## Credits and feedback

[Photo credits](public/art/credits.txt) · [Noto](public/fonts/OFL-Noto.txt) · [LXGW WenKai](public/fonts/OFL-WenKai.txt) · [Nunito Sans](https://fontsource.org/fonts/nunito-sans) · [Lucide](https://lucide.dev/license)

If two options are hard to tell apart, [open an issue](https://github.com/oneder2/Mikart/issues) with the site type, setting, browser and a screenshot with private content removed.
