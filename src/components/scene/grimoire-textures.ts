import * as THREE from 'three';

export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => ((s = (16807 * s) % 0x7fffffff) - 1) / 0x7ffffffe;
}

export interface CoverTextureSet {
  diffuseTex: THREE.CanvasTexture;
  bumpTex: THREE.CanvasTexture;
  roughTex: THREE.CanvasTexture;
}

export function createLeatherCoverTextures(
  options: { withText: boolean; title: string; subtitle: string },
  anisotropy = 8,
): CoverTextureSet {
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = 1024;
  diffCanvas.height = 1400;
  const diffCtx = diffCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 1024;
  bumpCanvas.height = 1400;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 1024;
  roughCanvas.height = 1400;
  const roughCtx = roughCanvas.getContext('2d')!;

  // Base leather radial gradient
  const leatherGrad = diffCtx.createRadialGradient(
    532.48,
    672,
    80,
    512,
    700,
    1008,
  );
  leatherGrad.addColorStop(0, '#3b2316');
  leatherGrad.addColorStop(0.55, '#26150c');
  leatherGrad.addColorStop(1, '#140a06');
  diffCtx.fillStyle = leatherGrad;
  diffCtx.fillRect(0, 0, 1024, 1400);

  bumpCtx.fillStyle = '#6e6e6e';
  bumpCtx.fillRect(0, 0, 1024, 1400);

  roughCtx.fillStyle = '#d4d4d4';
  roughCtx.fillRect(0, 0, 1024, 1400);

  // Leather stipple grain & scratches
  const rand = seededRandom(133742);
  for (let i = 0; i < 26000; i++) {
    const x = 1024 * rand();
    const y = 1400 * rand();
    const r = 1.1 + 2.4 * rand();
    const v = rand();
    diffCtx.fillStyle =
      v > 0.5 ? 'rgba(68, 41, 25, 0.22)' : 'rgba(12, 6, 3, 0.28)';
    diffCtx.beginPath();
    diffCtx.arc(x, y, r, 0, Math.PI * 2);
    diffCtx.fill();

    const g = Math.floor(95 + 42 * v);
    bumpCtx.fillStyle = `rgba(${g},${g},${g},0.35)`;
    bumpCtx.beginPath();
    bumpCtx.arc(x, y, 0.9 * r, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  for (let i = 0; i < 160; i++) {
    const x = 1024 * rand();
    const y = 1400 * rand();
    const angle = rand() * Math.PI * 2;
    const len = 18 + 95 * rand();
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    diffCtx.strokeStyle =
      rand() > 0.35 ? 'rgba(88, 55, 34, 0.18)' : 'rgba(10, 5, 2, 0.24)';
    diffCtx.lineWidth = 0.6 + 1.3 * rand();
    diffCtx.beginPath();
    diffCtx.moveTo(x, y);
    diffCtx.quadraticCurveTo(
      (x + ex) / 2 + (rand() - 0.5) * 14,
      (y + ey) / 2 + (rand() - 0.5) * 14,
      ex,
      ey,
    );
    diffCtx.stroke();

    bumpCtx.strokeStyle = 'rgba(45, 45, 45, 0.32)';
    bumpCtx.lineWidth = 1;
    bumpCtx.beginPath();
    bumpCtx.moveTo(x, y);
    bumpCtx.lineTo(ex, ey);
    bumpCtx.stroke();
  }

  // Embossed gold stroke helper
  const goldStroke = (
    drawPath: (ctx: CanvasRenderingContext2D) => void,
    lineWidth = 3,
    bright = true,
  ) => {
    diffCtx.strokeStyle = 'rgba(10, 5, 2, 0.78)';
    diffCtx.lineWidth = lineWidth + 3.5;
    drawPath(diffCtx);
    diffCtx.stroke();

    const grad = diffCtx.createLinearGradient(0, 0, 1024, 1400);
    grad.addColorStop(0, bright ? '#cfa84e' : '#9c7a38');
    grad.addColorStop(0.35, bright ? '#e5c56b' : '#b89347');
    grad.addColorStop(0.7, bright ? '#b8903d' : '#8a692c');
    grad.addColorStop(1, bright ? '#d9b45b' : '#9e7c39');
    diffCtx.strokeStyle = grad;
    diffCtx.lineWidth = lineWidth;
    drawPath(diffCtx);
    diffCtx.stroke();

    bumpCtx.strokeStyle = bright ? '#ececec' : '#c8c8c8';
    bumpCtx.lineWidth = lineWidth + 0.8;
    drawPath(bumpCtx);
    bumpCtx.stroke();

    roughCtx.strokeStyle = bright ? '#3b3b3b' : '#565656';
    roughCtx.lineWidth = lineWidth;
    drawPath(roughCtx);
    roughCtx.stroke();
  };

  // Embossed gold fill helper
  const goldFill = (drawPath: (ctx: CanvasRenderingContext2D) => void) => {
    const grad = diffCtx.createLinearGradient(256, 350, 768, 1050);
    grad.addColorStop(0, '#c89f46');
    grad.addColorStop(0.5, '#ebd07a');
    grad.addColorStop(1, '#a67e30');
    diffCtx.fillStyle = grad;
    drawPath(diffCtx);
    diffCtx.fill();

    bumpCtx.fillStyle = '#f4f4f4';
    drawPath(bumpCtx);
    bumpCtx.fill();

    roughCtx.fillStyle = '#323232';
    drawPath(roughCtx);
    roughCtx.fill();
  };

  // Triple ornate border frames
  goldStroke((c) => {
    c.beginPath();
    c.rect(68, 68, 888, 1264);
  }, 4.5, true);
  goldStroke((c) => {
    c.beginPath();
    c.rect(80, 80, 864, 1240);
  }, 2, false);
  goldStroke((c) => {
    c.beginPath();
    c.rect(104, 104, 816, 1192);
  }, 3, true);

  // Diamond border studs
  const diamond =
    (cx: number, cy: number) => (c: CanvasRenderingContext2D) => {
      c.beginPath();
      c.moveTo(cx, cy - 6);
      c.lineTo(cx + 6, cy);
      c.lineTo(cx, cy + 6);
      c.lineTo(cx - 6, cy);
      c.closePath();
    };
  for (let x = 92; x <= 932; x += 28) {
    goldStroke(diamond(x, 92), 1.6, false);
    goldStroke(diamond(x, 1308), 1.6, false);
  }
  for (let y = 92; y <= 1308; y += 28) {
    goldStroke(diamond(92, y), 1.6, false);
    goldStroke(diamond(932, y), 1.6, false);
  }

  // Notched inner panel
  goldStroke((c) => {
    c.beginPath();
    c.moveTo(213, 170);
    c.lineTo(811, 170);
    c.quadraticCurveTo(811, 238, 879, 238);
    c.lineTo(879, 1162);
    c.quadraticCurveTo(811, 1162, 811, 1230);
    c.lineTo(213, 1230);
    c.quadraticCurveTo(213, 1162, 145, 1162);
    c.lineTo(145, 238);
    c.quadraticCurveTo(213, 238, 213, 170);
    c.closePath();
  }, 3.5, true);

  // Corner flourishes
  [
    { x: 132, y: 132, sx: 1, sy: 1 },
    { x: 892, y: 132, sx: -1, sy: 1 },
    { x: 132, y: 1268, sx: 1, sy: -1 },
    { x: 892, y: 1268, sx: -1, sy: -1 },
  ].forEach(({ x, y, sx, sy }) => {
    goldStroke((c) => {
      c.beginPath();
      c.moveTo(x, y);
      c.bezierCurveTo(
        x + 75 * sx,
        y,
        x + 95 * sx,
        y + 35 * sy,
        x + 65 * sx,
        y + 65 * sy,
      );
      c.bezierCurveTo(
        x + 40 * sx,
        y + 88 * sy,
        x + 15 * sx,
        y + 55 * sy,
        x + 38 * sx,
        y + 38 * sy,
      );
      c.moveTo(x, y);
      c.bezierCurveTo(
        x,
        y + 75 * sy,
        x + 35 * sx,
        y + 95 * sy,
        x + 65 * sx,
        y + 65 * sy,
      );
    }, 2.4, false);
  });

  // Central medallion rings & compass rays
  goldStroke((c) => {
    c.beginPath();
    c.arc(512, 700, 128, 0, Math.PI * 2);
  }, 4, true);
  goldStroke((c) => {
    c.beginPath();
    c.arc(512, 700, 116, 0, Math.PI * 2);
  }, 1.8, false);

  for (let angle = 0; angle < Math.PI * 2 - 0.001; angle += Math.PI / 4) {
    const outerR =
      128 + (Math.abs(angle % (Math.PI / 2)) < 0.001 ? 28 : 16);
    goldStroke((c) => {
      c.beginPath();
      c.moveTo(512 + 132 * Math.cos(angle), 700 + 132 * Math.sin(angle));
      c.lineTo(512 + Math.cos(angle) * outerR, 700 + Math.sin(angle) * outerR);
    }, 2.4, true);
    goldFill((c) => {
      c.beginPath();
      c.arc(
        512 + Math.cos(angle) * (outerR + 4),
        700 + Math.sin(angle) * (outerR + 4),
        4,
        0,
        Math.PI * 2,
      );
    });
  }

  // Open book motif inside medallion
  const bookY = 728;
  goldStroke((c) => {
    c.beginPath();
    c.moveTo(512, bookY + 26);
    c.bezierCurveTo(488, bookY + 14, 458, bookY + 18, 440, bookY + 26);
    c.lineTo(448, bookY - 34);
    c.bezierCurveTo(466, bookY - 42, 490, bookY - 38, 512, bookY - 24);
    c.closePath();
  }, 3.2, true);
  goldStroke((c) => {
    c.beginPath();
    c.moveTo(512, bookY + 26);
    c.bezierCurveTo(536, bookY + 14, 566, bookY + 18, 584, bookY + 26);
    c.lineTo(576, bookY - 34);
    c.bezierCurveTo(558, bookY - 42, 534, bookY - 38, 512, bookY - 24);
    c.closePath();
  }, 3.2, true);
  goldStroke((c) => {
    c.beginPath();
    c.moveTo(438, bookY + 32);
    c.bezierCurveTo(462, bookY + 24, 490, bookY + 24, 512, bookY + 34);
    c.bezierCurveTo(534, bookY + 24, 562, bookY + 24, 586, bookY + 32);
  }, 2.2, false);
  [-14, -3, 8].forEach((offset) => {
    goldStroke((c) => {
      c.beginPath();
      c.moveTo(462, bookY + offset);
      c.quadraticCurveTo(482, bookY + offset - 4, 500, bookY + offset + 2);
      c.moveTo(524, bookY + offset + 2);
      c.quadraticCurveTo(542, bookY + offset - 4, 562, bookY + offset);
    }, 1.5, false);
  });

  // Eight-pointed star above open book
  const starY = 652;
  goldFill((c) => {
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const r = i % 2 === 0 ? (i % 4 === 0 ? 28 : 17) : 5.5;
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const sx = 512 + Math.cos(a) * r;
      const sy = starY + Math.sin(a) * r;
      if (i === 0) c.moveTo(sx, sy);
      else c.lineTo(sx, sy);
    }
    c.closePath();
  });

  [
    { x: 470, y: starY + 8, r: 3.5 },
    { x: 554, y: starY + 8, r: 3.5 },
    { x: 486, y: starY - 22, r: 2.2 },
    { x: 538, y: starY - 22, r: 2.2 },
  ].forEach((dot) => {
    goldFill((c) => {
      c.beginPath();
      c.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
    });
  });

  // Gold-embossed typography on front cover
  if (options.withText) {
    let displayFont = 'Cinzel, Georgia, serif';
    try {
      const computed = getComputedStyle(document.body)
        .getPropertyValue('--font-display')
        .trim();
      if (computed) displayFont = computed;
    } catch {
      // Fallback already set
    }

    const drawTitleText = (
      text: string,
      y: number,
      size: number,
      weight = 700,
    ) => {
      if (!text) return;
      diffCtx.save();
      diffCtx.font = `${weight} ${size}px ${displayFont}`;
      diffCtx.textAlign = 'center';
      diffCtx.textBaseline = 'middle';
      diffCtx.fillStyle = 'rgba(10, 5, 2, 0.85)';
      diffCtx.fillText(text, 514, y + 2);
      const grad = diffCtx.createLinearGradient(272, 0, 752, 0);
      grad.addColorStop(0, '#c89f46');
      grad.addColorStop(0.5, '#f3dc8b');
      grad.addColorStop(1, '#c89f46');
      diffCtx.fillStyle = grad;
      diffCtx.fillText(text, 512, y);
      diffCtx.restore();

      bumpCtx.save();
      bumpCtx.font = `${weight} ${size}px ${displayFont}`;
      bumpCtx.textAlign = 'center';
      bumpCtx.textBaseline = 'middle';
      bumpCtx.fillStyle = '#ebebeb';
      bumpCtx.fillText(text, 512, y);
      bumpCtx.restore();
    };

    const lines = options.title.toUpperCase().split('\n');
    if (lines.length > 1) {
      drawTitleText(lines[0], 262, 52, 700);
      drawTitleText(lines[1], 318, 33, 600);
    } else {
      drawTitleText(lines[0], 285, 44, 700);
    }
    drawTitleText('✦ EX LIBRIS ✦', 92, 17, 600);
    drawTitleText(options.subtitle.toUpperCase(), 1130, 19, 600);
  }

  const diffuseTex = new THREE.CanvasTexture(diffCanvas);
  diffuseTex.anisotropy = anisotropy;
  diffuseTex.colorSpace = THREE.SRGBColorSpace;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.anisotropy = anisotropy;

  const roughTex = new THREE.CanvasTexture(roughCanvas);
  roughTex.anisotropy = anisotropy;

  return { diffuseTex, bumpTex, roughTex };
}

export function createWalnutWoodTexture(anisotropy = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(421337);

  const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, '#21150F');
  grad.addColorStop(0.5, '#332016');
  grad.addColorStop(1, '#1d120c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 420; i++) {
    const startY = 1024 * rand();
    ctx.strokeStyle =
      i % 3 === 0 ? 'rgba(18, 10, 6, 0.42)' : 'rgba(118, 81, 57, 0.16)';
    ctx.lineWidth = 1 + 3.5 * rand();
    ctx.beginPath();
    ctx.moveTo(0, startY);
    let y = startY;
    for (let x = 0; x <= 1024; x += 64) {
      y += (rand() - 0.5) * 6;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = 'rgba(15, 8, 5, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(
      1024 * rand(),
      1024 * rand(),
      18 + 45 * rand(),
      4 + 10 * rand(),
      (rand() - 0.5) * 0.2,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createStoneWallTexture(anisotropy = 8): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRandom(90553);

  ctx.fillStyle = '#1d1a18';
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * 64;
    for (let col = -1; col <= 4; col++) {
      const shade = 24 + Math.floor(16 * rand());
      ctx.fillStyle = `rgb(${shade + 4}, ${shade + 1}, ${shade - 2})`;
      ctx.fillRect(128 * col + offset + 2, 64 * row + 2, 124, 60);
    }
  }

  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(255,245,230,0.03)' : 'rgba(0,0,0,0.22)';
    ctx.fillRect(512 * rand(), 512 * rand(), 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createParchmentEdgeTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 1024;
  const bumpCtx = bumpCanvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#b89b68');
  grad.addColorStop(0.25, '#dec79b');
  grad.addColorStop(0.75, '#d4ba88');
  grad.addColorStop(1, '#9e7f4d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 1024);

  const rand = seededRandom(90210);
  for (let x = 0; x < 512; x += 2.2) {
    const v = rand();
    ctx.fillStyle =
      v > 0.5
        ? `rgba(246, 232, 200, ${0.28 + 0.35 * rand()})`
        : `rgba(92, 65, 32, ${0.22 + 0.35 * rand()})`;
    ctx.fillRect(x, 0, 1.4, 1024);

    const g = Math.floor(70 + 140 * v);
    bumpCtx.fillStyle = `rgb(${g},${g},${g})`;
    bumpCtx.fillRect(x, 0, 1.4, 1024);
  }

  for (let i = 0; i < 95; i++) {
    const x = 512 * rand();
    const y = 1024 * rand();
    const r = 8 + 34 * rand();
    const stain = ctx.createRadialGradient(x, y, 1, x, y, r);
    stain.addColorStop(0, 'rgba(86, 56, 24, 0.24)');
    stain.addColorStop(1, 'rgba(86, 56, 24, 0)');
    ctx.fillStyle = stain;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

export function createBrassCornerBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#7a7a7a';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#efefef';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(48, 48, 24, 0, Math.PI * 2);
  ctx.moveTo(48, 72);
  ctx.quadraticCurveTo(95, 110, 155, 48);
  ctx.moveTo(72, 48);
  ctx.quadraticCurveTo(110, 95, 48, 155);
  ctx.stroke();

  [
    [28, 28],
    [222, 28],
    [28, 222],
  ].forEach(([cx, cy]) => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  });

  return new THREE.CanvasTexture(canvas);
}

export function createDustMoteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 244, 200, 1)');
  grad.addColorStop(0.35, 'rgba(229, 198, 126, 0.75)');
  grad.addColorStop(1, 'rgba(180, 154, 98, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
