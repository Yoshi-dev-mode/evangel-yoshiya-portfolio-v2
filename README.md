<div align="center">

# ⚡ Evangel Yoshiya G. Aranas — Portfolio v2

[![HTML5](https://img.shields.io/badge/HTML5-1B1C1F?style=for-the-badge&logo=html5&logoColor=E0313F)](./index.html)
[![CSS3](https://img.shields.io/badge/CSS3-1B1C1F?style=for-the-badge&logo=css3&logoColor=E0313F)](./styles.css)
[![JavaScript](https://img.shields.io/badge/JavaScript-1B1C1F?style=for-the-badge&logo=javascript&logoColor=E0313F)](./app.js)
[![WebGL](https://img.shields.io/badge/WebGL_Shader-E0313F?style=for-the-badge&logo=webgl&logoColor=white)](./app.js)
[![Zero Build Step](https://img.shields.io/badge/Zero_Build_Step-4D4A4E?style=for-the-badge)](./README.md)
[![GitHub](https://img.shields.io/badge/GitHub-Yoshi--dev--mode-1B1C1F?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Yoshi-dev-mode)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Evangel_Yoshiya-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/evangel-yoshiya-aranas-88b352414/)

<br />

![YOSHI Hero Preview](./assets/preview-hero.png)

<p align="center">
  A single-page interactive developer portfolio pairing a <b>WebGL unmask hero</b> with a <b>laptop showcase</b> for About, Certifications, Skills, and Projects — built with vanilla HTML, CSS, JavaScript, and zero build dependencies.
</p>

</div>

---

## 👨‍💻 About Me

I am **Evangel Yoshiya G. Aranas** — learning in public and building with intention. I connect interfaces, server logic, and databases through practical projects while studying **Full-Stack Development**, **AI Engineering**, **Networking**, **Cybersecurity**, and **Computer Engineering**.

* 🐙 **GitHub:** [github.com/Yoshi-dev-mode](https://github.com/Yoshi-dev-mode)
* 💼 **LinkedIn:** [Evangel Yoshiya G. Aranas](https://www.linkedin.com/in/evangel-yoshiya-aranas-88b352414/)

---

## ✨ Key Features & Highlights

- 🎭 **WebGL Unmask Trail & Cherry-Red Rim:** Moving the cursor (or dragging on touchscreens) paints an organic, noise-perturbed reveal trail over the masked rain-shell portrait to uncover the unmasked face with a glowing `#E0313F` shader edge, fading back in ~0.85 s.
- 🧲 **Magnetic Repel Parallax:** Background topographic contours, red chevrons, oversized `YOSHI` wordmark, frosted glass overlays, callout tags, and HUD cards drift subtly away from the pointer while the subject stays anchored.
- 🎞️ **Slice-Glitch Pixel Intro & Transitions:** Opens with a 10-strip Silkscreen `YOSHI` loader and slice-glitch wipe that also transitions smoothly into and out of the laptop portfolio.
- 🎯 **Interactive Gear Callouts & Module Tags:** Hovering/tapping kit regions (`RAIN VISOR`, `FILTER MASK`, `STORM HOOD`, `DRY SLING`, `TAPED SHELL`) displays floating HUD specs; clicking `MOD 01 / FRONTEND & UI` or `MOD 02 / SECURITY & NET` dives straight into the corresponding laptop view.
- 💻 **Laptop Portfolio Showcase:** Matched charcoal (`#16171A`), cool fog-grey (`#ECEEF0`), and cherry-red (`#E0313F`) palette with a punched paper ticket HUD and four interactive panes:
  - **About:** Half-body portrait card, study tracks (`01`–`05`), and direct GitHub/LinkedIn links.
  - **Certifications:** All **43 credentials** filterable by issuer (`Google`, `IBM`, `Coursera`, `Google Cloud`, `Cisco`), each linking directly to its verification record.
  - **Skills:** Six categorized toolkit cards (`Frontend`, `Backend & data`, `Cloud & DevOps`, `AI engineering`, `Security & networking`, `Tools & workflow`) with monochrome SVG icons on headers and skill pills.
  - **Vasari VHS Project Shelf:** Interactive horizontal shelf of VHS spines and centered cover cards for all 8 public repositories, filterable by `All`, `Web`, and `Security`.
- ♿ **Responsive & Reduced-Motion Aware:** Scales cleanly from `320 px` phones to `2560 px` desktops, adapts copy for touch (`Drag to unmask / tap a piece to view`), and disables nonessential motion when `prefers-reduced-motion: reduce` is active.

<div align="center">

![Laptop Portfolio Showcase Preview](./assets/preview-laptop.png)

</div>

---

## 📦 Selected Work

| # | Project | Focus | Technologies |
| :---: | :--- | :--- | :--- |
| **01** | [Yoshiya Storefront](https://github.com/Yoshi-dev-mode/e-commerce-website-project) | Restaurant ordering flow with demo checkout | `Next.js` · `TypeScript` · `Supabase` · `PostgreSQL` |
| **02** | [Kabisera Ledger](https://github.com/Yoshi-dev-mode/kabisera-ledger) | Small-business ledger prototype | `Next.js` · `TypeScript` · `Tailwind CSS` · `Supabase` |
| **03** | [MediVault](https://github.com/Yoshi-dev-mode/MediVault-Group-1) | Medical records management group project | `Flask` · `MySQL` · `Nginx` · `Ubuntu` |
| **04** | [Network Incident Investigation](https://github.com/Yoshi-dev-mode/network-incident-investigation) | Evidence-based packet & log investigations | `tcpdump` · `DNS` · `TCP` · `HTTP` |
| **05** | [LEBC Music Ministry](https://github.com/Yoshi-dev-mode/LEBC-Application-Form) | Responsive registration site | `HTML` · `CSS` · `JavaScript` · `Google Forms` |
| **06** | [LEBC Data System](https://github.com/Yoshi-dev-mode/LEBC-data-management-system) | Searchable member directory & dashboard | `Next.js` · `React` · `TypeScript` · `Recharts` |
| **07** | [Botium Toys Assessment](https://github.com/Yoshi-dev-mode/botium-toys-security-assessment) | Educational controls & risk assessment | `Risk assessment` · `PCI DSS` · `GDPR` · `SOC criteria` |
| **08** | [LEBC Admin Portal](https://github.com/Yoshi-dev-mode/lebc-admin-portal-demo) ([Live Demo](https://lebc-admin-portal-demo.vercel.app)) | Installable church admin portal & PWA demo | `HTML` · `CSS` · `JavaScript` · `Supabase` |

---

## 🗂️ Project Directory Structure

```text
├── assets/
│   ├── apple-touch-icon.png   # 180×180 rounded YOSHI emblem icon
│   ├── favicon.png            # 64×64 tab icon
│   ├── model-a.webp           # Masked hooded rain-shell portrait (2048×1360 RGBA)
│   ├── model-b.webp           # Unmasked portrait aligned pixel-for-pixel (2048×1360 RGBA)
│   ├── portrait-sm.webp       # Half-body About card portrait
│   ├── preview-hero.png       # README hero preview screenshot
│   ├── preview-laptop.png     # README laptop section preview screenshot
│   └── storefront.webp        # Yoshiya Storefront cover artwork
├── app.js                     # WebGL shader, trail buffer, parallax, transitions & UI state
├── data.js                    # Learning areas, 6 skill groups + SVG icons, 8 projects & 43 certs
├── favicon.ico                # Multi-size browser tab icon (16/32/48)
├── index.html                 # Single-page markup (hero, spec dialog, laptop panes & loader)
├── styles.css                 # Responsive 3-tier scaling, container queries & theme tokens
├── .gitignore                 # Excludes OS metadata and raw source cutout
└── README.md                  # Project documentation
```

---

## 🛠️ Tech Stack & Tooling

| Domain | Technologies |
| :--- | :--- |
| **Core** | Semantic HTML5, Modern CSS3 (`@property`, Container Queries, `clip-path`, `backdrop-filter`), Vanilla ES6+ |
| **Graphics & Shaders** | WebGL 1 fragment shader (value-noise edge perturbation + gradient rim glow), 2D Canvas trail buffer, Procedural marching-squares topographic SVG |
| **Animation & Layout** | Web Animations API, `requestAnimationFrame` delta-time loop, 3-tier viewport scaling (`L` / `S` / `P`) |
| **Typography & Media** | Archivo (125% width), Sora, JetBrains Mono, Silkscreen, Inter Tight, Anton, Playfair Display, WebP alpha cutouts |
| **Runtime** | Static files — zero framework, bundler, or `node_modules` required |

---

## 🚀 Getting Started

> [!NOTE]
> WebGL texture uploads require an HTTP origin (`http://localhost`). Opening `index.html` directly over `file://` will automatically fall back to the static masked portrait.

### 1. Clone the Repository
```bash
git clone https://github.com/Yoshi-dev-mode/evangel-yoshiya-portfolio-v2.git
cd evangel-yoshiya-portfolio-v2
```

### 2. Serve Locally
Using Python:
```bash
python -m http.server 5173
```

Or using Node:
```bash
npx serve -l 5173 .
```

### 3. Open in Browser
Visit [http://localhost:5173](http://localhost:5173).
