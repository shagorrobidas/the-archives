'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createBrassCornerBumpTexture,
  createDustMoteTexture,
  createLeatherCoverTextures,
  createParchmentEdgeTextures,
  createStoneWallTexture,
  createWalnutWoodTexture,
  seededRandom,
} from './grimoire-textures';

interface LibrarySceneProps {
  title: string;
  subtitle: string;
  bookOpen: boolean;
  readerOpen: boolean;
  onBookClick: () => void;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export default function LibraryScene({
  title,
  subtitle,
  bookOpen,
  readerOpen,
  onBookClick,
}: LibrarySceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bookOpenRef = useRef(bookOpen);
  const readerOpenRef = useRef(readerOpen);
  const onBookClickRef = useRef(onBookClick);
  const textRef = useRef({ title, subtitle });

  useEffect(() => {
    bookOpenRef.current = bookOpen;
    readerOpenRef.current = readerOpen;
    onBookClickRef.current = onBookClick;
    textRef.current = { title, subtitle };
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const computeCameraZ = (aspect: number) =>
      4.4 +
      (6.6 - 4.4) * Math.min(1, Math.max(0, (1.6 - aspect) / (1.6 - 0.46)));

    const isMobile = window.innerWidth < 768;
    const isSoftwareGl = detectSoftwareWebGL();
    const useReducedCost = isMobile || isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !useReducedCost,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#120a06');
    scene.fog = new THREE.FogExp2('#160d08', 0.048);

    const aspect = Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1);
    const camera = new THREE.PerspectiveCamera(46, aspect, 0.1, 80);
    camera.position.set(0, 1.65, computeCameraZ(aspect));

    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobile ? 1 : 2),
    );
    renderer.shadowMap.enabled = !useReducedCost;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Subtle studio reflection environment for metallic brass & embossed gold
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.22;
    pmremGenerator.dispose();

    const disposables: Array<{ dispose: () => void }> = [envTarget];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const maxAniso = isSoftwareGl
      ? 2
      : Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // Procedural materials
    const woodTex = track(createWalnutWoodTexture(maxAniso));
    const stoneTex = track(createStoneWallTexture(maxAniso));

    const walnutLightMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        color: 0x3a2419,
        roughness: 0.42,
        metalness: 0.08,
      }),
    );
    const walnutDarkMat = track(
      new THREE.MeshStandardMaterial({
        map: woodTex,
        color: 0x21140f,
        roughness: 0.55,
        metalness: 0.05,
      }),
    );
    const stoneMat = track(
      new THREE.MeshStandardMaterial({
        map: stoneTex,
        color: 0x2c2622,
        roughness: 0.85,
        metalness: 0.05,
      }),
    );
    const brassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb49a62,
        roughness: 0.28,
        metalness: 0.85,
      }),
    );

    // Lighting rig (warm candlelit key + cool-neutral moon/fill contrast)
    scene.add(new THREE.HemisphereLight(0x554236, 0x1a100a, 1.4));
    scene.add(new THREE.AmbientLight(0x3a2618, 1.4));

    const moonKey = new THREE.DirectionalLight(0xd9cbb0, 1.15);
    moonKey.position.set(4.5, 9, -4);
    moonKey.castShadow = !useReducedCost;
    moonKey.shadow.mapSize.width = 1024;
    moonKey.shadow.mapSize.height = 1024;
    moonKey.shadow.bias = -0.0005;
    scene.add(moonKey);

    const candleLight = new THREE.PointLight(0xff9d3b, 28, 7.5, 1.6);
    candleLight.position.set(-1.35, 1.25, 2.25);
    candleLight.castShadow = !useReducedCost;
    scene.add(candleLight);

    const bookSpot = new THREE.SpotLight(0xffcf7d, 40, 9, Math.PI / 4, 0.6, 1.2);
    bookSpot.position.set(0.2, 3.6, 2.6);
    bookSpot.target.position.set(0, 1.2, 2);
    scene.add(bookSpot);
    scene.add(bookSpot.target);

    const leftAlcoveLight = new THREE.PointLight(0xe68a2e, 26, 12, 1.5);
    leftAlcoveLight.position.set(-3.4, 2.8, -4.5);
    scene.add(leftAlcoveLight);

    const rightAlcoveLight = new THREE.PointLight(0xe68a2e, 26, 12, 1.5);
    rightAlcoveLight.position.set(3.4, 2.8, -6.5);
    scene.add(rightAlcoveLight);

    const frontFill = new THREE.DirectionalLight(0xfff1d6, 1.3);
    frontFill.position.set(-2.5, 4.5, 6.5);
    scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight(0xffb454, 0.9);
    rimLight.position.set(4.2, 2.8, -1.5);
    scene.add(rimLight);

    // Library Architecture: Floor, Rear Wall, Columns & Beams
    const floor = new THREE.Mesh(
      track(new THREE.PlaneGeometry(28, 34)),
      walnutDarkMat,
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.8;
    floor.receiveShadow = true;
    scene.add(floor);

    const rearWall = new THREE.Mesh(
      track(new THREE.PlaneGeometry(28, 16)),
      stoneMat,
    );
    rearWall.position.set(0, 6, -15);
    scene.add(rearWall);

    const colGeo = track(new THREE.BoxGeometry(0.75, 9, 0.75));
    const capGeo = track(new THREE.BoxGeometry(1, 0.35, 1));
    const beamGeo = track(new THREE.BoxGeometry(10.2, 0.42, 0.48));
    for (let z = -12; z <= 1; z += 4.2) {
      [-4.6, 4.6].forEach((x) => {
        const col = new THREE.Mesh(colGeo, stoneMat);
        col.position.set(x, 3.5, z);
        col.castShadow = !useReducedCost;
        col.receiveShadow = true;
        scene.add(col);
        const cap = new THREE.Mesh(capGeo, stoneMat);
        cap.position.set(x, 5.8, z);
        scene.add(cap);
      });
      const beam = new THREE.Mesh(beamGeo, walnutDarkMat);
      beam.position.set(0, 6.2, z);
      scene.add(beam);
    }

    // Bookshelves filled with seeded leather volumes
    const bookColors = [
      0x4a1e16, 0x2b3a2e, 0x5c3818, 0x1f2838, 0x69281d, 0x3b281c, 0x765139,
    ].map((c) =>
      track(
        new THREE.MeshStandardMaterial({
          color: c,
          roughness: 0.75,
          metalness: 0.05,
        }),
      ),
    );
    const shelfRand = seededRandom(777001);

    const addBookshelf = (
      x: number,
      y: number,
      z: number,
      rotY: number,
      width = 3.2,
      height = 5.4,
      shelves = 6,
    ) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = rotY;

      const back = new THREE.Mesh(
        track(new THREE.BoxGeometry(width, height, 0.15)),
        walnutDarkMat,
      );
      back.position.z = -0.25;
      group.add(back);

      const sideGeo = track(new THREE.BoxGeometry(0.16, height, 0.6));
      const leftSide = new THREE.Mesh(sideGeo, walnutLightMat);
      leftSide.position.x = -width / 2;
      group.add(leftSide);
      const rightSide = new THREE.Mesh(sideGeo, walnutLightMat);
      rightSide.position.x = width / 2;
      group.add(rightSide);

      const crown = new THREE.Mesh(
        track(new THREE.BoxGeometry(width + 0.3, 0.25, 0.75)),
        walnutLightMat,
      );
      crown.position.y = height / 2 + 0.1;
      group.add(crown);

      const plankGeo = track(new THREE.BoxGeometry(width, 0.1, 0.58));
      const spacing = (height - 0.6) / shelves;

      for (let s = 0; s <= shelves; s++) {
        const sy = -height / 2 + 0.3 + s * spacing;
        const plank = new THREE.Mesh(plankGeo, walnutLightMat);
        plank.position.y = sy;
        group.add(plank);

        if (s < shelves) {
          let cursor = -width / 2 + 0.22;
          while (cursor < width / 2 - 0.25) {
            if (shelfRand() < 0.12) {
              cursor += 0.18;
              continue;
            }
            const bw = 0.07 + 0.08 * shelfRand();
            const bh = spacing * (0.62 + 0.26 * shelfRand());
            const bd = 0.34 + 0.1 * shelfRand();
            const mat = bookColors[Math.floor(shelfRand() * bookColors.length)];
            const vol = new THREE.Mesh(
              track(new THREE.BoxGeometry(bw, bh, bd)),
              mat,
            );
            vol.position.set(cursor + bw / 2, sy + 0.05 + bh / 2, 0.02);
            vol.rotation.z = (shelfRand() - 0.5) * 0.05;
            group.add(vol);

            if (shelfRand() > 0.55) {
              const band = new THREE.Mesh(
                track(new THREE.BoxGeometry(bw + 0.006, 0.025, bd + 0.006)),
                brassMat,
              );
              band.position.set(vol.position.x, vol.position.y + 0.25 * bh, 0.02);
              group.add(band);
            }
            cursor += bw + 0.015;
          }
        }
      }
      scene.add(group);
    };

    addBookshelf(-3.7, 1.9, -1.5, Math.PI / 2.4, 3.4, 5.4, 6);
    addBookshelf(-3.9, 1.9, -5.6, Math.PI / 2.2, 3.4, 5.4, 6);
    addBookshelf(3.9, 1.9, -2.2, -Math.PI / 2.3, 3.4, 5.4, 6);
    addBookshelf(3.8, 1.9, -6.5, -Math.PI / 2.1, 3.4, 5.4, 6);
    addBookshelf(-2.2, 1.9, -11.5, 0.12, 3.6, 5.6, 6);
    addBookshelf(2.1, 1.9, -12.2, -0.1, 3.6, 5.6, 6);
    addBookshelf(0, 2.2, -14.2, 0, 4.2, 6, 6);

    // Volumetric sunbeams
    const sunbeams: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>[] = [];
    const beamBaseMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xe8d5a7,
        transparent: true,
        opacity: 0.045,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    for (let i = 0; i < 3; i++) {
      const mat = track(beamBaseMat.clone());
      const cone = new THREE.Mesh(
        track(new THREE.ConeGeometry(1.8 + 0.4 * i, 11, 24, 1, true)),
        mat,
      );
      cone.position.set(1.6 + 0.8 * i, 4.2, -4.5 - 2.2 * i);
      cone.rotation.z = 0.42;
      cone.rotation.x = 0.15;
      scene.add(cone);
      sunbeams.push(cone);
    }

    // Foreground Walnut Study Desk + Props
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, 0, 2.15);
    scene.add(deskGroup);

    const deskTop = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.8, 0.16, 1.85)),
      walnutLightMat,
    );
    deskTop.position.set(0, 0.72, 0);
    deskTop.castShadow = !useReducedCost;
    deskTop.receiveShadow = true;
    deskGroup.add(deskTop);

    const deskLip = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.92, 0.09, 0.08)),
      walnutDarkMat,
    );
    deskLip.position.set(0, 0.71, 0.94);
    deskGroup.add(deskLip);

    const deskBody = new THREE.Mesh(
      track(new THREE.BoxGeometry(5.3, 1.4, 1.55)),
      walnutDarkMat,
    );
    deskBody.position.set(0, -0.05, -0.05);
    deskGroup.add(deskBody);

    const drawerGeo = track(new THREE.BoxGeometry(1.55, 0.34, 0.05));
    const pullGeo = track(new THREE.TorusGeometry(0.065, 0.014, 8, 20));
    [-1.75, 0, 1.75].forEach((dx) => {
      const drawer = new THREE.Mesh(drawerGeo, walnutLightMat);
      drawer.position.set(dx, 0.42, 0.74);
      deskGroup.add(drawer);
      const pull = new THREE.Mesh(pullGeo, brassMat);
      pull.position.set(dx, 0.42, 0.78);
      deskGroup.add(pull);
    });

    // Flickering Candle
    const candleGroup = new THREE.Group();
    candleGroup.position.set(-1.35, 0.8, 0.05);
    deskGroup.add(candleGroup);

    const candleDish = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.16, 0.2, 0.03, 24)),
      brassMat,
    );
    candleGroup.add(candleDish);

    const waxMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf5e8c8,
        roughness: 0.35,
        emissive: 0x3b1f06,
        emissiveIntensity: 0.35,
      }),
    );
    const candleWax = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.062, 0.32, 20)),
      waxMat,
    );
    candleWax.position.y = 0.17;
    candleGroup.add(candleWax);

    const flame = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.028, 12, 12)),
      track(new THREE.MeshBasicMaterial({ color: 0xffd275 })),
    );
    flame.scale.set(0.7, 1.65, 0.7);
    flame.position.y = 0.37;
    candleGroup.add(flame);

    // Stacked desk books & brass inkwell
    const deskBook1 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.55, 0.09, 0.42)),
      bookColors[0],
    );
    deskBook1.position.set(-1.78, 0.845, -0.05);
    deskBook1.rotation.y = 0.22;
    deskGroup.add(deskBook1);

    const deskBook2 = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.48, 0.08, 0.38)),
      bookColors[2],
    );
    deskBook2.position.set(-1.76, 0.93, -0.04);
    deskBook2.rotation.y = -0.15;
    deskGroup.add(deskBook2);

    const inkwell = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.05, 0.07, 0.09, 16)),
      brassMat,
    );
    inkwell.position.set(-1.65, 0.845, 0.32);
    deskGroup.add(inkwell);

    // Spinning Brass Astrolabe
    const astrolabe = new THREE.Group();
    astrolabe.position.set(1.62, 0.8, -0.1);
    deskGroup.add(astrolabe);
    astrolabe.add(
      new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.14, 0.18, 0.04, 24)),
        brassMat,
      ),
    );
    const astroStem = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.02, 0.025, 0.22, 12)),
      brassMat,
    );
    astroStem.position.y = 0.12;
    astrolabe.add(astroStem);
    const astroRing1 = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.18, 0.015, 12, 32)),
      brassMat,
    );
    astroRing1.position.y = 0.28;
    astroRing1.rotation.y = 0.4;
    astrolabe.add(astroRing1);
    const astroRing2 = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.13, 0.012, 12, 32)),
      brassMat,
    );
    astroRing2.position.y = 0.28;
    astroRing2.rotation.x = 0.65;
    astrolabe.add(astroRing2);

    // =========================================================
    // HERO FLOATING 3D GRIMOIRE
    // =========================================================
    const baseBookPos = new THREE.Vector3(0, 1.72, 1.78);
    const restRot = { x: 0.08, y: 0.34, z: -0.02 };

    const bookGroup = new THREE.Group();
    bookGroup.position.copy(baseBookPos);
    bookGroup.scale.setScalar(0.3);
    bookGroup.rotation.set(restRot.x, restRot.y, restRot.z);
    scene.add(bookGroup);

    const frontTex = createLeatherCoverTextures(
      {
        withText: true,
        title: textRef.current.title,
        subtitle: textRef.current.subtitle,
      },
      maxAniso,
    );
    track(frontTex.diffuseTex);
    track(frontTex.bumpTex);
    track(frontTex.roughTex);

    const backTex = createLeatherCoverTextures(
      { withText: false, title: '', subtitle: '' },
      maxAniso,
    );
    track(backTex.diffuseTex);
    track(backTex.bumpTex);
    track(backTex.roughTex);

    const pageEdges = createParchmentEdgeTextures();
    track(pageEdges.map);
    track(pageEdges.bumpMap);

    const cornerBump = track(createBrassCornerBumpTexture());

    const frontCoverMat = track(
      new THREE.MeshStandardMaterial({
        map: frontTex.diffuseTex,
        bumpMap: frontTex.bumpTex,
        bumpScale: 0.032,
        roughnessMap: frontTex.roughTex,
        roughness: 0.72,
        metalness: 0.28,
      }),
    );
    const backCoverMat = track(
      new THREE.MeshStandardMaterial({
        map: backTex.diffuseTex,
        bumpMap: backTex.bumpTex,
        bumpScale: 0.028,
        roughnessMap: backTex.roughTex,
        roughness: 0.78,
        metalness: 0.22,
      }),
    );
    const spineLeatherMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x24130a,
        bumpMap: backTex.bumpTex,
        bumpScale: 0.025,
        roughness: 0.68,
        metalness: 0.18,
      }),
    );
    const ornateBrassMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc9a24b,
        emissive: 0x1a1103,
        bumpMap: cornerBump,
        bumpScale: 0.024,
        roughness: 0.34,
        metalness: 0.86,
      }),
    );
    const giltEdgeMat = track(
      new THREE.MeshStandardMaterial({
        map: pageEdges.map,
        bumpMap: pageEdges.bumpMap,
        bumpScale: 0.018,
        roughness: 0.88,
        metalness: 0.02,
      }),
    );
    const innerPageMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdfd0b0,
        bumpMap: pageEdges.bumpMap,
        bumpScale: 0.008,
        roughness: 0.9,
        metalness: 0,
      }),
    );
    const boardEdgeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x22120a,
        roughness: 0.78,
        metalness: 0.15,
      }),
    );

    // Page block + 14 staggered individual page strips along fore-edge
    const pageBlock = new THREE.Mesh(
      track(new THREE.BoxGeometry(2.94, 3.98, 0.76)),
      [
        giltEdgeMat,
        innerPageMat,
        giltEdgeMat,
        giltEdgeMat,
        innerPageMat,
        innerPageMat,
      ],
    );
    pageBlock.position.set(-0.04, 0, 0);
    pageBlock.castShadow = !useReducedCost;
    bookGroup.add(pageBlock);

    for (let i = 0; i < 14; i++) {
      const strip = new THREE.Mesh(
        track(
          new THREE.BoxGeometry(0.045, 3.98 * (0.94 + (i % 3) * 0.02), 0.028),
        ),
        giltEdgeMat,
      );
      const zOff = -0.44 * 0.76 + (i / 13) * (0.88 * 0.76);
      strip.position.set(
        1.435 + 0.018 * Math.sin(4.1 * i),
        0.02 * Math.cos(2.3 * i),
        zOff,
      );
      bookGroup.add(strip);
    }

    // Extruded beveled brass corner protector geometry
    const cornerShape = new THREE.Shape();
    cornerShape.moveTo(0, 0);
    cornerShape.lineTo(0.62, 0);
    cornerShape.lineTo(0.62, 0.16);
    cornerShape.quadraticCurveTo(0.26, 0.26, 0.16, 0.62);
    cornerShape.lineTo(0, 0.62);
    cornerShape.closePath();

    const cornerDepth = 0.14 + 1.6 * 0.028;
    const cornerGeo = track(
      new THREE.ExtrudeGeometry(cornerShape, {
        steps: 1,
        depth: cornerDepth,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      }),
    );
    cornerGeo.translate(0, 0, -cornerDepth / 2);

    const studGeo = track(new THREE.SphereGeometry(0.036, 12, 12));

    const attachCorners = (parent: THREE.Object3D, withStuds: boolean) => {
      [
        { x: -1.585, y: 2.135, rotZ: -Math.PI / 2 },
        { x: 1.585, y: 2.135, rotZ: Math.PI },
        { x: -1.585, y: -2.135, rotZ: 0 },
        { x: 1.585, y: -2.135, rotZ: Math.PI / 2 },
      ].forEach((c) => {
        const bracket = new THREE.Mesh(cornerGeo, ornateBrassMat);
        bracket.position.set(c.x, c.y, 0);
        bracket.rotation.z = c.rotZ;
        bracket.castShadow = !useReducedCost;
        parent.add(bracket);
        if (withStuds) {
          const stud = new THREE.Mesh(studGeo, ornateBrassMat);
          stud.scale.set(1, 1, 0.45);
          stud.position.set(0.16, 0.16, cornerDepth / 2 + 0.008);
          bracket.add(stud);
        }
      });
    };

    // Back cover
    const coverGeo = track(new THREE.BoxGeometry(3.15, 4.25, 0.14));
    const backCover = new THREE.Mesh(coverGeo, backCoverMat);
    backCover.position.set(0, 0, -0.45);
    backCover.castShadow = !useReducedCost;
    bookGroup.add(backCover);
    attachCorners(backCover, false);

    // Ribbed spine
    const spineGroup = new THREE.Group();
    spineGroup.position.set(-1.575, 0, 0);
    bookGroup.add(spineGroup);

    const spineRadius = 0.52;
    const spineShell = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          spineRadius,
          spineRadius,
          4.27,
          32,
          1,
          false,
          Math.PI,
          Math.PI,
        ),
      ),
      spineLeatherMat,
    );
    spineShell.castShadow = !useReducedCost;
    spineGroup.add(spineShell);

    const bandGeo = track(
      new THREE.TorusGeometry(spineRadius + 0.012, 0.042, 14, 36, Math.PI),
    );
    const filletGeo = track(
      new THREE.TorusGeometry(spineRadius + 0.008, 0.014, 10, 36, Math.PI),
    );
    [-1.52, -0.76, 0, 0.76, 1.52].forEach((ry) => {
      const band = new THREE.Mesh(bandGeo, spineLeatherMat);
      band.rotation.x = Math.PI / 2;
      band.rotation.z = Math.PI / 2;
      band.position.set(0, ry, 0);
      spineGroup.add(band);

      [-0.055, 0.055].forEach((offset) => {
        const fillet = new THREE.Mesh(filletGeo, ornateBrassMat);
        fillet.rotation.x = Math.PI / 2;
        fillet.rotation.z = Math.PI / 2;
        fillet.position.set(0, ry + offset, 0);
        spineGroup.add(fillet);
      });
    });

    const capRingGeo = track(
      new THREE.TorusGeometry(spineRadius + 0.01, 0.022, 12, 36, Math.PI),
    );
    [-2.125 + 0.14, 2.125 - 0.14].forEach((cy) => {
      const cap = new THREE.Mesh(capRingGeo, ornateBrassMat);
      cap.rotation.x = Math.PI / 2;
      cap.rotation.z = Math.PI / 2;
      cap.position.set(0, cy, 0);
      spineGroup.add(cap);
    });

    // Hinged front cover
    const frontHinge = new THREE.Group();
    frontHinge.position.set(-1.575, 0, 0.45);
    bookGroup.add(frontHinge);

    const frontCover = new THREE.Mesh(coverGeo, [
      boardEdgeMat,
      boardEdgeMat,
      boardEdgeMat,
      boardEdgeMat,
      frontCoverMat,
      innerPageMat,
    ]);
    frontCover.position.set(1.575, 0, 0);
    frontCover.castShadow = !useReducedCost;
    frontHinge.add(frontCover);
    attachCorners(frontCover, true);

    const medallionRing = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.41, 0.016, 14, 48)),
      ornateBrassMat,
    );
    medallionRing.position.set(0, 0, 0.078);
    frontCover.add(medallionRing);

    const emblemGem = new THREE.Mesh(
      track(new THREE.OctahedronGeometry(0.055, 0)),
      track(
        new THREE.MeshStandardMaterial({
          color: 0xffe49e,
          emissive: 0xffb838,
          emissiveIntensity: 0.9,
          roughness: 0.2,
          metalness: 0.8,
        }),
      ),
    );
    emblemGem.scale.set(1, 1.35, 0.35);
    emblemGem.position.set(0, 0.145, 0.084);
    frontCover.add(emblemGem);

    const bookGlow = new THREE.PointLight(0xffcf70, 10, 6);
    bookGlow.position.set(0.3, 1.9, 2.6);
    scene.add(bookGlow);

    bookGroup.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.userData.interactive = true;
      }
    });

    // Re-draw embossed Cinzel title once web fonts finish loading
    let fontsUpdated = false;
    let disposed = false;
    document.fonts?.ready.then(() => {
      if (fontsUpdated || disposed) return;
      fontsUpdated = true;
      const updated = createLeatherCoverTextures(
        {
          withText: true,
          title: textRef.current.title,
          subtitle: textRef.current.subtitle,
        },
        maxAniso,
      );
      frontCoverMat.map?.dispose();
      frontCoverMat.bumpMap?.dispose();
      frontCoverMat.roughnessMap?.dispose();
      frontCoverMat.map = updated.diffuseTex;
      frontCoverMat.bumpMap = updated.bumpTex;
      frontCoverMat.roughnessMap = updated.roughTex;
      frontCoverMat.needsUpdate = true;
      track(updated.diffuseTex);
      track(updated.bumpTex);
      track(updated.roughTex);
    });

    // 340 Drifting Golden Dust Motes
    const dustGeo = track(new THREE.BufferGeometry());
    const dustPositions = new Float32Array(340 * 3);
    const dustVelocities: Array<{
      x: number;
      y: number;
      z: number;
      phase: number;
    }> = [];
    const dustRand = seededRandom(246802);

    for (let i = 0; i < 340; i++) {
      dustPositions[3 * i] = (dustRand() - 0.5) * 11;
      dustPositions[3 * i + 1] = 6.5 * dustRand() - 0.5;
      dustPositions[3 * i + 2] = (dustRand() - 0.5) * 16 - 3;
      dustVelocities.push({
        x: (dustRand() - 0.5) * 0.004,
        y: 0.002 + 0.005 * dustRand(),
        z: (dustRand() - 0.5) * 0.004,
        phase: dustRand() * Math.PI * 2,
      });
    }
    dustGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(dustPositions, 3),
    );
    const dustPoints = new THREE.Points(
      dustGeo,
      track(
        new THREE.PointsMaterial({
          size: 0.095,
          map: track(createDustMoteTexture()),
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      ),
    );
    scene.add(dustPoints);

    // Pre-allocated interaction helpers (zero GC in loop)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(0, 0);

    let camTargetX = 0;
    let camTargetY = 1.65;
    let isDragging = false;
    let dragDistance = 0;
    let lastPointer = { x: 0, y: 0 };
    const targetRot = { ...restRot };
    const currentRot = { ...restRot };
    const tiltOffset = { x: 0, y: 0 };
    let coverAngle = 0;
    let isHoveringBook = false;
    let bookScaleFactor = 1;

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.set(nx, ny);
      tiltOffset.x = -0.05 * ny;
      tiltOffset.y = 0.07 * nx;
      camTargetX = 0.3 * nx;
      camTargetY = 1.65 + 0.16 * ny;

      if (isDragging) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        dragDistance += Math.hypot(dx, dy);
        targetRot.y += 0.0075 * dx;
        targetRot.x = Math.max(-0.7, Math.min(0.7, targetRot.x + 0.0065 * dy));
        lastPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target === renderer.domElement) {
        isDragging = true;
        dragDistance = 0;
        lastPointer = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerUp = () => {
      if (isDragging && dragDistance < 6 && isHoveringBook && !bookOpenRef.current) {
        onBookClickRef.current();
      }
      isDragging = false;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const a = w / h;
      camera.aspect = a;
      camera.position.z = computeCameraZ(a);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const startTime = performance.now();
    let frameId = 0;
    let isTimeoutScheduled = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            isTimeoutScheduled = true;
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            isTimeoutScheduled = true;
            frameId = window.setTimeout(cb, 80);
          }
        };
        isTimeoutScheduled = true;
        frameId = window.setTimeout(poll, 5);
      } else {
        isTimeoutScheduled = true;
        frameId = window.setTimeout(cb, 90);
      }
    };

    const scheduleNext = () => {
      if (disposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        isTimeoutScheduled = false;
        frameId = requestAnimationFrame(tick);
      }
    };

    const tick = () => {
      if (disposed) return;

      // Pause heavy rendering while the 2D reader is fully open
      if (readerOpenRef.current && bookScaleFactor <= 0.02) {
        isTimeoutScheduled = true;
        frameId = window.setTimeout(tick, 180);
        return;
      }

      const elapsed = (performance.now() - startTime) * 0.001;

      camera.position.x += (camTargetX - camera.position.x) * 0.045;
      camera.position.y += (camTargetY - camera.position.y) * 0.045;
      camera.lookAt(0.25 * camera.position.x, 1.35, -0.4);

      const flicker =
        0.08 * Math.sin(14 * elapsed) + 0.05 * Math.cos(23 * elapsed);
      candleLight.intensity = 28 + 24 * flicker;
      flame.scale.set(
        0.7 + 0.35 * flicker,
        1.65 + 0.8 * flicker,
        0.7 + 0.35 * flicker,
      );

      const isOpening = bookOpenRef.current;
      const desiredX =
        (isOpening ? 0.04 : targetRot.x) +
        tiltOffset.x +
        0.012 * Math.sin(0.9 * elapsed);
      const desiredY =
        (isOpening ? 0.12 : targetRot.y) +
        tiltOffset.y +
        0.015 * Math.cos(0.7 * elapsed);
      const desiredZ = isOpening ? 0 : targetRot.z;

      currentRot.x += (desiredX - currentRot.x) * 0.08;
      currentRot.y += (desiredY - currentRot.y) * 0.08;
      currentRot.z += (desiredZ - currentRot.z) * 0.08;

      bookGroup.rotation.set(currentRot.x, currentRot.y, currentRot.z);
      bookGroup.position.y = baseBookPos.y + 0.035 * Math.sin(1.1 * elapsed);

      const targetCoverAngle = isOpening ? -0.72 * Math.PI : 0;
      coverAngle += (targetCoverAngle - coverAngle) * (isSoftwareGl ? 0.25 : 0.09);
      frontHinge.rotation.y = coverAngle;

      const targetScale = readerOpenRef.current ? 0 : 1;
      bookScaleFactor =
        isSoftwareGl && readerOpenRef.current
          ? 0
          : bookScaleFactor +
            (targetScale - bookScaleFactor) * (isSoftwareGl ? 0.25 : 0.08);
      bookGroup.visible = bookScaleFactor > 0.015;
      bookGroup.scale.setScalar(0.3 * Math.max(bookScaleFactor, 0.001));

      bookGlow.position.x = 0.25 + 0.15 * Math.sin(1.8 * elapsed);
      bookGlow.intensity = 10 + 3 * Math.sin(3.1 * elapsed);
      astrolabe.rotation.y = 0.25 * elapsed;

      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const vel = dustVelocities[i];
        let x = posAttr.getX(i) + vel.x + 0.0012 * Math.sin(elapsed + vel.phase);
        let y = posAttr.getY(i) + vel.y;
        const z = posAttr.getZ(i) + vel.z;
        if (y > 6.2) y = -0.4;
        if (x > 5.5) x = -5.5;
        if (x < -5.5) x = 5.5;
        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;

      sunbeams.forEach((beam, idx) => {
        beam.material.opacity = 0.038 + 0.012 * Math.sin(0.8 * elapsed + idx);
      });

      raycaster.setFromCamera(pointer, camera);
      isHoveringBook =
        bookGroup.visible && raycaster.intersectObject(bookGroup, true).length > 0;
      renderer.domElement.style.cursor =
        isHoveringBook && !isOpening
          ? 'pointer'
          : isDragging
            ? 'grabbing'
            : 'grab';

      renderer.render(scene, camera);
      scheduleNext();
    };

    tick();

    return () => {
      disposed = true;
      if (isTimeoutScheduled) {
        window.clearTimeout(frameId);
      } else {
        cancelAnimationFrame(frameId);
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="library-scene-canvas"
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(circle at 50% 45%, rgba(68, 43, 24, 0.42) 0%, rgba(20, 13, 9, 0.92) 55%, #080504 100%)',
      }}
    />
  );
}
