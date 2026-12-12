# Reference Website Analysis — The Archives of Wassam Haider

**Reference URL:** `https://portfolio-book-cyan.vercel.app/`

## 1. Overall Structure & Experience Flow
The website is a full-viewport (`h-dvh overflow-hidden`), atmospheric interactive portfolio presented as an ancient leather-bound grimoire floating above a candlelit library desk. It has three stages:

1. **Cover Stage (`cover`)**: Fullscreen interactive 3D Three.js library hall with a floating, gold-embossed leather grimoire (`THE ARCHIVES OF WASSAM HAIDER`). Users can drag to rotate the grimoire in 3D, hover to see the pointer cursor, or click the grimoire / `"Open the Archives"` wax button.
2. **Opening Transition (`opening`)**: Button label changes to `"Unsealing…"`, front cover rotates open (`-0.72 * Math.PI`) over 1050ms while gently aligning the tome toward the viewer.
3. **Open Book Reader (`open`)**:
   - **Desktop (`>= 768px`)**: 2-page spread interactive HTML flipbook powered by `page-flip` (`size: "stretch"`, 550×726 page ratio, 850ms flip, realistic corner drag & cast shadows, arrow key navigation, bottom navigation controls, `"✕ Seal Tome"`).
   - **Mobile (`< 768px`)**: Single-page 3D perspective card with Framer Motion horizontal swipe/drag (`±70px` threshold), top header (`☰` Index drawer trigger, current title, `X/39` counter, `✕` close button), fixed bottom `← Prev` / `Next →` bar, and slide-out parchment Index Drawer.
4. **Persistent Companions (active once viewport breakpoint resolves)**:
   - **S.H.E.A.** (bottom-right): Animated floating SVG hooded automaton keeper with glowing cyan crystal, blinking eyes, bobbing motion, talking waveform bars, thinking orbiting runes, and interactive leather-bound chat drawer (`POST /api/chat`) capable of jumping straight to any project spread in the book.
   - **Golden Scroll of Feedback** (bottom-left `🪶` button): Leather-bound margin notes modal (`POST /api/feedback`) with two reflection questions and `"Seal & Send"` confirmation state (`"Ink has dried."`).

## 2. Design Tokens & Typography
- **Palette**:
  - Walnut Deep: `#170e0a` | Walnut: `#21150f` | Deep Brown: `#38251b`
  - Parchment: `#d8c29b` | Aged Paper: `#e6d5b5` | Aged Paper Bright: `#efe2c8`
  - Coffee: `#765139` | Coffee Dark: `#5a3d2a`
  - Gold: `#b49a62` | Gold Bright: `#d4b878`
  - Ink: `#211d18` | Ink Soft: `#3a3127`
  - Candle: `#ffb45e` | S.H.E.A. Sky: `#38bdf8` / `#bae6fd`
- **Fonts**:
  - Display: `Cinzel` (`--font-cinzel`) — headings, wax buttons, cover embossing, small-caps section labels
  - Body / Book: `Cormorant Garamond` (`--font-cormorant`) — chronicle prose, tech chips, index entries, chat text
  - Accent / Italic: `IM Fell English` (`--font-fell-english`) — subtitles, folios, status badges, captions, S.H.E.A. label
  - UI Utility: `Geist` & `Geist Mono`

## 3. 3D Library & Grimoire Scene Specification
- **Background & Fog**: `#120a06` background, `FogExp2('#160d08', 0.048)`.
- **Camera**: `PerspectiveCamera(46, aspect, 0.1, 80)`, responsive Z depth `4.4` (wide) to `6.6` (narrow portrait), smooth mouse parallax (`0.045` lerp).
- **Environment**:
  - Procedural walnut wood floor (`28×34`) and stone rear wall (`28×16`).
  - Paired stone columns (`±4.6`) with capitals and overhead walnut ceiling beams (`z = -12` to `1`, step `4.2`).
  - 7 multi-shelf library bookcases packed with seeded random leather-bound volumes and gold spine bands.
  - 3 additive volumetric sunbeams (`ConeGeometry`, opacity oscillating around `0.038`).
  - Foreground walnut desk (`z = 2.15`) with beveled lip, base cabinet, 3 drawer fronts + brass ring pulls, left-side flickering candle in brass dish + stacked reference books + brass inkwell, right-side spinning brass armillary astrolabe.
  - 340 upward-drifting golden radial dust motes (`Points`).
- **Hero Grimoire (`scale = 0.3` at `(0, 1.72, 1.78)`)**:
  - Procedural 1024×1400 diffuse, bump, and roughness canvases: worn brown leather radial vignette, 26,000 grain stipples, 160 scratch curves, triple gold-tooled border, diamond-studded trim, notched inner frame, Bézier corner filigree, central circular compass medallion with open-book + 8-point star, and gold-embossed `✦ EX LIBRIS ✦`, `THE ARCHIVES / OF WASSAM HAIDER`, `A CHRONICLE OF CODE, CREATION & DISCOVERY`.
  - Hinged front cover (`[-1.575, 0, 0.45]`), back cover, 4 beveled extruded brass corner brackets with studs on front cover, central brass ring and glowing topaz/gold octahedron gem, rounded cylindrical spine with 5 raised bands and gold fillets, and gilt-edged page block with 14 staggered individual page strips.

## 4. Book Content (40 Desktop Pages / 20 Folios; 39 Mobile Pages)
- **Folio 1**: Title Page (ArchiveCrest SVG + dedication + coffee stain) | Index of Chronicles (all 18 numbered projects with status badges + jump link to Maker).
- **Folios 2–19**: 18 complete project spreads (`ASTRA`, `SafeRoute Agent`, `GitHub Analytics`, `ML Council`, `OBGYN Master Clinical Suite & Atlas Portal`, `Movie Dialogs Transformer`, `Noteflux`, `Clinic Management System (Reengineered)`, `GenZcam`, `AQI Predict`, `Codeforces Problem Parser & Dashboard`, `Genz Chatterbots`, `Genz Next-Word Predictor (RNN/LSTM/GRU)`, `Genz Next-Word Predictor (N-gram)`, `MAJU Code Craft Portal`, `EPERKS`, `Session Logger`, `The Archives`).
- **Folio 20**: `"Concerning the Maker"` (Wassam Haider profile) | Closing Colophon page (coffee stain + S.H.E.A. note + crest).

## 5. Assets & APIs
- **Original Project Screenshots** (all 5 verified and bundled locally in `/public/uploads/`):
  - `1794950239539-safe-route-agent.jpg`
  - `1794948954263-ml-council.jpg`
  - `1794949212349-obgyn-atlas-portal.jpg`
  - `1794948818194-genz-next-word-predictor-ngram.png`
  - `1794950301038-maju-codecraft-portal.jpg`
- **API Endpoints**:
  - `POST /api/chat` — S.H.E.A. keeper replies grounded in the 18 projects and profile, returning `{ reply, action }`.
  - `POST /api/feedback` — Accepts margin note submissions (`experienceAnswer`, `suggestionAnswer`).
  - `POST /api/track` — Records project spread view events (`projectId`).
