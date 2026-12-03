# frontend-cheat-sheets

A printable, searchable frontend engineering reference covering **HTML5**, **CSS3**, **Tailwind CSS**, **JavaScript (ES6+)**, **TypeScript**, **React**, and **Next.js (Frontend)**—built by **Ritu Raj (Yash · [@yashrazz.dev](https://yashrazz-dev.web.app))**.

**[Open Live Cheat Sheets →](https://yashrazz2.github.io/frontend-cheat-sheets/)**

## Modules

| # | Module | Coverage |
| :---: | :--- | :--- |
| 1 | [**HTML5**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=html5) | Boilerplate, semantic landmarks, 22 input types, WCAG & ARIA, HTTP status codes |
| 2 | [**CSS3**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=css3) | Box model, Flexbox, CSS Grid, custom properties, fluid `clamp()`, GPU animations, print CSS |
| 3 | [**Tailwind CSS**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=tailwind) | v4 `@theme`, spacing/typography utilities, Flex/Grid, breakpoints, dark mode & variants |
| 4 | [**JavaScript (ES6+)**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=javascript) | Core syntax, array pipelines, event delegation, XSS safety, `AbortController`, BOM & DOM APIs |
| 5 | [**TypeScript**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=typescript) | Core types, `interface` vs. `type`, narrowing, generics, utility types & React prop/event typing |
| 6 | [**React**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=react) | JSX, props, `useState`, `useEffect` cleanup, `useRef`, `useMemo`, controlled forms & 4-state UI |
| 7 | [**Next.js (Frontend)**](https://yashrazz2.github.io/frontend-cheat-sheets/viewer.html?module=nextjs) | App Router UI files, `'use client'` boundaries, `<Link>`, `<Image>`, `next/font`, Metadata & hooks |

## Run Locally

Because the viewer loads module files via `fetch()`, run a local static server from the project root:

    npx serve .

Or open the folder in VS Code and click **Go Live** (Live Server extension).

## Structure

    frontend-cheat-sheets/
    ├── index.html
    ├── viewer.html
    ├── README.md
    ├── LICENSE
    ├── .gitignore
    ├── assets/
    │   ├── icons/          # Lottie UI icons (.json)
    │   └── logos/          # Module SVG badges
    ├── css/
    │   ├── tokens.css
    │   ├── hub.css
    │   └── sheets.css
    ├── js/
    │   ├── icons.js
    │   ├── utils.js
    │   ├── hub.js
    │   └── viewer.js
    └── data/
        ├── modules.json
        ├── html5.json
        ├── css3.json
        ├── tailwind.json
        ├── javascript.json
        ├── typescript.json
        ├── react.json
        └── nextjs.json

## License

MIT