<a href="https://mikart.pages.dev/"><img src="public/share.png" width="100%" alt="Mikart · 选出你喜欢的网页风格"></a>

<p align="center">
  <strong><a href="https://mikart.pages.dev/">开始探索</a></strong>　·　
  <a href="https://mikart.pages.dev/demos/mikart-x.mp4">看 26 秒预告</a>　·　
  <a href="docs/guide.zh-CN.md">使用指南</a>　·　
  <a href="README.en.md">English</a>
</p>

# Mikart

想做一个作品集，喜欢第一版的配色、第二版的字体，又想看看照片放到左边会怎样？

Mikart 把这些决定拆成一轮轮看得见的选择。用自己的标题和图片对比四个版本，锁定喜欢的部分，试到满意就能带走设计参数和响应式首屏。打开浏览器就能用，无需注册或 API 密钥。

[![四个方案并排展示，可选择当前版本或三个候选，也能单独收藏和放大](docs/images/compare.png)](https://mikart.pages.dev/)

## 跟着做一版

点击缩略图播放带中文字幕的实机演示。每段都可以独立观看。

| [![比较方向和布局](docs/images/explore.png)](https://mikart.pages.dev/demos/explore.mp4) | [![将两版收藏放在一起](docs/images/combine.png)](https://mikart.pages.dev/demos/combine.mp4) | [![检查手机预览](docs/images/export.png)](https://mikart.pages.dev/demos/export.mp4) |
| :--- | :--- | :--- |
| **[01　方向与布局](https://mikart.pages.dev/demos/explore.mp4)** | **[02　收藏与组合](https://mikart.pages.dev/demos/combine.mp4)** | **[03　预览与导出](https://mikart.pages.dev/demos/export.mp4)** |
| 选网站类型，从整体风格跳到圆角细节。 | 收藏两版，组合标题字体和主色，再锁定配色。 | 切换平板和手机，下载 HTML 并离线打开。 |

## 从哪里开始

1. **确定方向**　选产品官网、个人作品集、数据看板、电商商城或内容博客。点击「开始探索」，保留当前版或选一个更喜欢的候选。通过「内容」换上自己的品牌、文案和图片。
2. **建立视觉体系**　在「调整与锁定」里固定想保留的参数。比如锁定配色，再单独看字体、字重和间距。点书签收藏，之后可在「收藏与历史」里对比或组合。
3. **精细调整**　用局部标记辨认圆角、按钮、纹理等差异。放大检查三种设备上的效果。随时点「满意了」导出，定稿后也能继续调整。

五类网站共提供 **24 个风格预设、53 种布局、31 个可单独调整的维度**。每轮选择都会影响后续候选的排序。点击阶段图标或刻度可直接跳到感兴趣的部分。

| 想做什么 | 操作 |
| --- | --- |
| 只换这一轮的候选 | 点「换一批」，优先看还没出现过的选项 |
| 这项没有偏好 | 点「跳过」，这轮不计入偏好 |
| 想从整体再试一次 | 点「新方向」，保留当前版本和已锁定项 |
| 撤销上一次选择 | 点「返回」或按 Esc |
| 快速比较 | 桌面按 1–4 选择，手机左右滑动切换候选，放大后可查看差异 |

更多操作见[使用指南](docs/guide.zh-CN.md)，包括快捷键、配色处理和操作提示的触发条件。

## 可以带走什么

| 格式 | 用途 |
| --- | --- |
| 设计提示词 | 将品牌文案、布局、视觉参数和响应式要求一起交给设计或编程助手 |
| CSS | 将 `:root` 里的颜色、字体、间距和动效变量接入现有样式 |
| JSON | 保存设计参数、选项、文案和本次偏好，供脚本处理 |
| Tailwind CSS v4 | 将 `@theme` 片段加入项目样式表 |
| 单文件 HTML | 下载内嵌样式、图片和字体的响应式首屏，在浏览器离线打开 |

HTML 是静态视觉样例，菜单、交易和报表等业务功能需要另行实现。单独使用设计变量时，请为项目配置相应字体。

## 数据保存在何处

图片在浏览器内处理。历史、偏好、自定义图片和文案仅在本次探索中保留。收藏按网站类型写入当前浏览器的 `localStorage`，只保存设计参数。分享 HTML 前，请检查其中包含的图片和文字。

## 本地运行

使用 Node.js 22.12+ 和 npm。项目基于 React 19 和 Vite 7，无需后端服务。

```sh
git clone https://github.com/oneder2/Mikart.git
cd Mikart
npm ci
npm run dev
```

```sh
npm test
npm run build
npm run preview
```

部署时将 `dist/` 发布到静态站点根目录。视频位于 `public/demos/`，仅在打开视频链接时加载。

### 代码导航

| 关注点 | 入口 |
| --- | --- |
| 候选排序、预设与布局 | [model.js](src/model.js) · [catalog.js](src/catalog.js) · [layouts.js](src/layouts.js) |
| 探索流程、锁定与组合 | [main.jsx](src/main.jsx) · [Studio.jsx](src/Studio.jsx) |
| 阶段进度与操作提示 | [Progress.jsx](src/Progress.jsx) · [guidance.js](src/guidance.js) |
| 页面预览与响应式布局 | [Page.jsx](src/Page.jsx) · [preview.css](src/preview.css) |
| 配色、设计变量与导出 | [colors.js](src/colors.js) · [tokens.js](src/tokens.js) · [export.js](src/export.js) |

## 素材与反馈

[照片来源](public/art/credits.txt) · [Noto 字体许可](public/fonts/OFL-Noto.txt) · [霞鹜文楷许可](public/fonts/OFL-WenKai.txt) · [Nunito Sans](https://fontsource.org/fonts/nunito-sans) · [Lucide 图标](https://lucide.dev/license)

如果某一轮很难看出差别，欢迎在 [Issues](https://github.com/oneder2/Mikart/issues) 留下网站类型、调整项、浏览器和截图。请先遮盖私人内容。
