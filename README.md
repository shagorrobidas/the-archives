# The Archives of Wassam Haider

An interactive 3D grimoire and parchment flipbook portfolio showcasing 18 software engineering, AI agent, machine learning, NLP, and full-stack chronicles — guarded by **S.H.E.A.** (Smart Helpful Electronic Assistant).

## Tech Stack
- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4 with custom parchment, leather, wood, wax-seal, and drop-cap styling
- **3D Scene**: Three.js (`LibraryScene` with procedural leather/gold-embossed cover textures, walnut desk, flickering candle, astrolabe, bookshelves, volumetric sunbeams, dust motes, and `RoomEnvironment` PBR reflections)
- **Flipbook**: `page-flip` (StPageFlip) on desktop (`>= 768px`) and Framer Motion (`motion`) 3D perspective swipe cards on mobile (`< 768px`)
- **Typography**: `Cinzel`, `Cormorant Garamond`, `IM Fell English`, `Geist`, and `Geist Mono` via `next/font/google`

## Project Architecture
```
app/
  layout.tsx             # Fonts & metadata
  globals.css            # Design tokens, textures, ornaments & animations
  page.tsx               # Main server entry passing all 18 chronicles & profile
  api/
    chat/route.ts        # S.H.E.A. archive keeper endpoint
    feedback/route.ts    # Golden Scroll of Feedback endpoint
    track/route.ts       # Project spread view tracking
src/
  types/portfolio.ts     # Shared TypeScript interfaces
  data/archives.ts       # All 18 chronicles & maker profile
  lib/
    book-navigation.ts   # Pure spread/folio/page indexing helpers + unit tests
    shea-keeper.ts       # Pure S.H.E.A. intent & archive search engine + unit tests
  components/
    ArchiveExperience.tsx
    scene/
      grimoire-textures.ts
      LibraryScene.tsx
    book/
      ArchiveCrest.tsx
      PageContent.tsx
      PageFlipBook.tsx
      DesktopBookReader.tsx
      MobileBookReader.tsx
    companion/
      SheaAvatar.tsx
      SheaCompanion.tsx
      MarginNotes.tsx
public/uploads/          # Original project screenshots
```

## Getting Started
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

## Testing & Production Build
```bash
npx --yes tsx --test src/lib/book-navigation.test.ts src/lib/shea-keeper.test.ts
npm run lint
npm run build
```
# the-archives
