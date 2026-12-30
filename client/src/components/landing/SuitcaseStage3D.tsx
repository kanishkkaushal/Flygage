import React, { useEffect, useRef } from "react";
import type * as THREE_NS from "three";
import { createStage, roomReflections, type StageHandle } from "../../motion/scene.js";
import { useTheme } from "../../contexts/ThemeContext";

export type StoryMode = "auto" | 0 | 1 | 2 | 3;

interface SuitcaseStage3DProps {
  trackRef: React.RefObject<HTMLElement>;
  storyMode: StoryMode;
  progressBarRef?: React.RefObject<HTMLDivElement>;
  onChapterChange?: (chapter: number) => void;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Soft radial contact shadow so feet and wheels stay grounded with zero floating. */
function makeShadowTexture(THREE: typeof THREE_NS): THREE_NS.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, "rgba(8, 17, 29, 0.34)");
  grad.addColorStop(0.55, "rgba(8, 17, 29, 0.14)");
  grad.addColorStop(1, "rgba(8, 17, 29, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/** Crisp gate display sign texture behind the airline check-in desk. */
function makeGateSignTexture(THREE: typeof THREE_NS): THREE_NS.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#101D35";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#D6B77A";
  ctx.fillRect(0, 0, 14, canvas.height);

  ctx.fillStyle = "#D6B77A";
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText("CHECK-IN · COUNTER 14", 38, 56);

  ctx.fillStyle = "#F8F5ED";
  ctx.font = 'bold 54px "Montserrat", Arial, sans-serif';
  ctx.fillText("6E-345", 38, 120);

  ctx.fillStyle = "#D6CEBF";
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText("BOM → DEL   06:30", 38, 162);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Tiny baggage claim tag texture hanging from the checked suitcase. */
function makeTagTexture(THREE: typeof THREE_NS): THREE_NS.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#F8F5ED";
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = "#101D35";
  ctx.fillRect(0, 0, 256, 68);
  ctx.fillStyle = "#D6B77A";
  ctx.font = 'bold 26px "Montserrat", Arial, sans-serif';
  ctx.fillText("FLYGAGE", 24, 44);

  ctx.fillStyle = "#101D35";
  ctx.font = 'bold 56px "Montserrat", Arial, sans-serif';
  ctx.fillText("DEL", 24, 146);

  ctx.fillStyle = "#263D5B";
  ctx.fillRect(24, 180, 208, 92);
  ctx.fillStyle = "#F8F5ED";
  ctx.font = 'bold 40px "Montserrat", Arial, sans-serif';
  ctx.fillText("12 KG", 46, 240);

  ctx.fillStyle = "#101D35";
  for (let i = 0; i < 20; i++) {
    if (i % 2 === 0 || i % 5 === 0) {
      ctx.fillRect(28 + i * 10, 320, 5, 110);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Beveled rounded box helper so edges catch concourse highlights softly. */
function makeRoundedBox(
  THREE: typeof THREE_NS,
  w: number,
  h: number,
  d: number,
  r = 0.028,
  bevel = 0.01
): THREE_NS.ExtrudeGeometry {
  const hw = w / 2 - bevel;
  const hh = h / 2 - bevel;
  const rr = Math.min(r, hw * 0.85, hh * 0.85);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + rr, -hh);
  shape.lineTo(hw - rr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  shape.lineTo(hw, hh - rr);
  shape.quadraticCurveTo(hw, hh, hw - rr, hh);
  shape.lineTo(-hw + rr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  shape.lineTo(-hw, -hh + rr);
  shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

interface CharacterRig {
  root: THREE_NS.Group;
  torso: THREE_NS.Group;
  head: THREE_NS.Group;
  armL: THREE_NS.Group;
  armR: THREE_NS.Group;
  legL: THREE_NS.Group;
  legR: THREE_NS.Group;
  shadow: THREE_NS.Mesh;
}

/** Stylized minimal architectural passenger figure with clean articulated pivots. */
function createPassenger(
  THREE: typeof THREE_NS,
  opts: {
    coatColor: number;
    pantsColor: number;
    skinColor: number;
    hairColor: number;
    accentColor: number;
    shadowTex: THREE_NS.CanvasTexture;
    withPhone?: boolean;
  }
): CharacterRig {
  const root = new THREE.Group();

  const coatMat = new THREE.MeshStandardMaterial({
    color: opts.coatColor,
    roughness: 0.62,
    metalness: 0.04,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: opts.pantsColor,
    roughness: 0.78,
    metalness: 0.02,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: opts.skinColor,
    roughness: 0.68,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: opts.hairColor,
    roughness: 0.85,
    metalness: 0.02,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x0f1722,
    roughness: 0.6,
    metalness: 0.1,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x16202e,
    roughness: 0.4,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0xf4f6f9,
    roughness: 0.6,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: opts.accentColor,
    roughness: 0.45,
    metalness: 0.15,
  });

  // Legs (pivot at hip y = 0.36)
  const buildLeg = (x: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0.36, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.036, 0.31, 14), pantsMat);
    thigh.position.y = -0.155;
    legPivot.add(thigh);

    const shoe = new THREE.Mesh(makeRoundedBox(THREE, 0.072, 0.048, 0.115, 0.018, 0.006), shoeMat);
    shoe.position.set(0, -0.334, 0.02);
    legPivot.add(shoe);

    return legPivot;
  };
  const legL = buildLeg(-0.056);
  const legR = buildLeg(0.056);
  root.add(legL, legR);

  // Torso (pivot at waist/hip y = 0.36)
  const torso = new THREE.Group();
  torso.position.y = 0.36;
  root.add(torso);

  const jacket = new THREE.Mesh(makeRoundedBox(THREE, 0.23, 0.35, 0.135, 0.045, 0.016), coatMat);
  jacket.position.y = 0.175;
  torso.add(jacket);

  // Crisp subtle collar + role lanyard stripe
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.068, 0.036, 16), collarMat);
  collar.position.y = 0.355;
  torso.add(collar);

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.048, 0.008), accentMat);
  badge.position.set(0.048, 0.22, 0.07);
  torso.add(badge);

  // Head pivot
  const head = new THREE.Group();
  head.position.y = 0.38;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.045, 12), skinMat);
  neck.position.y = 0.015;
  head.add(neck);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.095, 22, 18), skinMat);
  skull.scale.set(0.96, 1.05, 0.98);
  skull.position.y = 0.115;
  head.add(skull);

  // Clean stylized hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.099, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hair.position.set(0, 0.125, -0.01);
  hair.rotation.x = -0.18;
  head.add(hair);

  // Subtle minimalist eyes so facing direction reads instantly
  const eyeGeo = new THREE.SphereGeometry(0.01, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.032, 0.118, 0.088);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.032, 0.118, 0.088);
  head.add(eyeL, eyeR);

  // Arms (pivot at shoulder)
  const buildArm = (x: number, withPhone?: boolean) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(x, 0.31, 0);

    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.25, 12), coatMat);
    sleeve.position.y = -0.125;
    armPivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), skinMat);
    hand.position.y = -0.26;
    armPivot.add(hand);

    if (withPhone) {
      const phone = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.075, 0.008),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.3 })
      );
      phone.position.set(0, -0.275, 0.035);
      phone.rotation.x = -0.65;
      armPivot.add(phone);
    }

    return armPivot;
  };
  const armL = buildArm(-0.145);
  const armR = buildArm(0.145, opts.withPhone);
  torso.add(armL, armR);

  // Dedicated dynamic contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.34),
    new THREE.MeshBasicMaterial({ map: opts.shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.004;

  return { root, torso, head, armL, armR, legL, legR, shadow };
}

/** Build a rolling checked suitcase or compact carry-on grounded cleanly on y = 0. */
function createSuitcase(
  THREE: typeof THREE_NS,
  opts: {
    w: number;
    h: number;
    d: number;
    shellColor: number;
    bandColor: number;
    withTag?: boolean;
    shadowTex: THREE_NS.CanvasTexture;
  }
) {
  const group = new THREE.Group();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: opts.shellColor,
    roughness: 0.36,
    metalness: 0.14,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34,
  });
  const bandMat = new THREE.MeshPhysicalMaterial({
    color: opts.bandColor,
    roughness: 0.28,
    metalness: 0.2,
    clearcoat: 0.5,
    emissive: opts.bandColor,
    emissiveIntensity: 0.08,
  });
  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xd7dfe8,
    roughness: 0.25,
    metalness: 0.88,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0e1824,
    roughness: 0.65,
    metalness: 0.1,
  });

  const wheelRadius = 0.022;
  const bodyBottom = wheelRadius * 2 + 0.008;
  const bodyY = bodyBottom + opts.h / 2;

  const body = new THREE.Mesh(makeRoundedBox(THREE, opts.w, opts.h, opts.d, 0.032, 0.012), shellMat);
  body.position.y = bodyY;
  group.add(body);

  // Waist capacity band (changes color cleanly from Excess Amber -> Altitude Sky -> Cleared Emerald)
  const band = new THREE.Mesh(
    makeRoundedBox(THREE, opts.w + 0.008, opts.h * 0.16, opts.d + 0.008, 0.02, 0.005),
    bandMat
  );
  band.position.y = bodyY - opts.h * 0.08;
  group.add(band);

  // Subtle shell ribs
  [-0.28, 0.22].forEach((frac) => {
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(opts.w * 0.72, 0.012, opts.d + 0.006),
      shellMat
    );
    rib.position.y = bodyY + opts.h * frac;
    group.add(rib);
  });

  // Retractable aluminum handle
  const rodH = 0.16;
  const rodGeo = new THREE.CylinderGeometry(0.007, 0.007, rodH, 10);
  [-opts.w * 0.22, opts.w * 0.22].forEach((rx) => {
    const rod = new THREE.Mesh(rodGeo, aluMat);
    rod.position.set(rx, bodyBottom + opts.h + rodH / 2 - 0.01, -opts.d * 0.18);
    group.add(rod);
  });
  const grip = new THREE.Mesh(makeRoundedBox(THREE, opts.w * 0.56, 0.022, 0.026, 0.008, 0.004), darkMat);
  grip.position.set(0, bodyBottom + opts.h + rodH - 0.01, -opts.d * 0.18);
  group.add(grip);

  // 4 spinner wheels touching y = 0
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.012, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const wx = opts.w * 0.34;
  const wz = opts.d * 0.28;
  [
    [-wx, -wz],
    [wx, -wz],
    [-wx, wz],
    [wx, wz],
  ].forEach(([px, pz]) => {
    const w = new THREE.Mesh(wheelGeo, darkMat);
    w.position.set(px, wheelRadius, pz);
    group.add(w);
  });

  // Optional thermal claim tag
  let tagPivot: THREE_NS.Group | null = null;
  if (opts.withTag) {
    tagPivot = new THREE.Group();
    tagPivot.position.set(opts.w * 0.28, bodyBottom + opts.h + 0.06, opts.d * 0.12);
    const tex = makeTagTexture(THREE);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(0.078, 0.15, 0.004),
      [
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58 }),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58 }),
      ]
    );
    card.position.set(0.02, -0.09, 0.02);
    card.rotation.set(-0.08, 0.2, 0.1);
    tagPivot.add(card);
    group.add(tagPivot);
  }

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(opts.w * 1.9, opts.d * 2.2),
    new THREE.MeshBasicMaterial({ map: opts.shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.003;

  return { group, bandMat, tagPivot, shadow };
}

export function SuitcaseStage3D({
  trackRef,
  storyMode,
  progressBarRef,
  onChapterChange,
}: SuitcaseStage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<StageHandle | null>(null);
  const storyModeRef = useRef<StoryMode>(storyMode);
  const chapterCbRef = useRef(onChapterChange);
  const progressRef = useRef(progressBarRef);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const applyThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    chapterCbRef.current = onChapterChange;
  }, [onChapterChange]);

  useEffect(() => {
    progressRef.current = progressBarRef;
  }, [progressBarRef]);

  useEffect(() => {
    storyModeRef.current = storyMode;
    stageRef.current?.wake(1400);
  }, [storyMode]);

  useEffect(() => {
    themeRef.current = theme;
    applyThemeRef.current?.(theme === "dark");
    stageRef.current?.wake(600);
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const track = trackRef.current;
    if (!canvas || !track) return;

    let disposed = false;

    // 4 cinematic long-lens shots aligned to the 4 scroll chapters
    const shots = [
      // 01: Wide establishing concourse showing separated LITE & HEAVY
      {
        at: 0.0,
        pos: [0.0, 1.4, 4.95] as [number, number, number],
        look: [-0.04, 0.48, 0.0] as [number, number, number],
        fov: 32,
        tall: {
          pos: [0.0, 1.65, 5.95] as [number, number, number],
          look: [0.0, 0.48, 0.0] as [number, number, number],
          fov: 34,
        },
      },
      // 02: Gently glide closer as they match & walk together
      {
        at: 0.36,
        pos: [-0.22, 1.24, 4.05] as [number, number, number],
        look: [0.02, 0.50, 0.0] as [number, number, number],
        fov: 31,
        tall: {
          pos: [-0.18, 1.48, 5.1] as [number, number, number],
          look: [0.02, 0.50, 0.0] as [number, number, number],
          fov: 33,
        },
      },
      // 03: Intimate medium close-up on the inspection & suitcase exchange
      {
        at: 0.65,
        pos: [0.16, 1.08, 3.05] as [number, number, number],
        look: [0.04, 0.46, 0.08] as [number, number, number],
        fov: 30,
        tall: {
          pos: [0.15, 1.25, 3.95] as [number, number, number],
          look: [0.04, 0.46, 0.08] as [number, number, number],
          fov: 32,
        },
      },
      // 04: Track rightward to the check-in counter & cleared emerald scale
      {
        at: 1.0,
        pos: [0.48, 1.32, 4.15] as [number, number, number],
        look: [0.95, 0.46, 0.0] as [number, number, number],
        fov: 32,
        tall: {
          pos: [0.55, 1.55, 5.2] as [number, number, number],
          look: [0.85, 0.46, 0.0] as [number, number, number],
          fov: 34,
        },
      },
    ];

    (async () => {
      const stage = await createStage({
        canvas,
        track,
        shots,
        sway: [0.07, 0.03],
        exposure: 1.04,
        build: async ({ THREE, scene, renderer, stage: s }) => {
          const world = new THREE.Group();
          scene.add(world);

          // Lights: warm concourse daylight + cool altitude sky fill + sky rim
          const ambient = new THREE.HemisphereLight(0xf1f6fc, 0xc9d4e0, 0.85);
          scene.add(ambient);

          const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.05);
          keyLight.position.set(2.5, 4.6, 3.6);
          scene.add(keyLight);

          const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
          fillLight.position.set(-3.4, 2.4, 2.0);
          scene.add(fillLight);

          const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
          rimLight.position.set(-1.0, 2.0, -3.2);
          scene.add(rimLight);

          const shadowTex = makeShadowTexture(THREE);

          // ── Grounded Concourse Architecture ──────────────────────────────
          const floorMat = new THREE.MeshStandardMaterial({
            color: themeRef.current === "dark" ? 0x101d35 : 0xf1ece1,
            roughness: 0.84,
            metalness: 0.04,
          });
          const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.62, 0.08, 64), floorMat);
          floor.position.y = -0.04;
          world.add(floor);

          // Subtle walking track carpet strip
          const trackMat = new THREE.MeshStandardMaterial({
            color: themeRef.current === "dark" ? 0x192b49 : 0xe3dac9,
            roughness: 0.9,
            metalness: 0.02,
          });
          const walkTrack = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.004, 0.72), trackMat);
          walkTrack.position.set(0.05, 0.001, 0.06);
          world.add(walkTrack);

          // Public concourse inspection zone ring (champagne gold cue)
          const zoneRingMat = new THREE.MeshBasicMaterial({
            color: 0xd6b77a,
            transparent: true,
            opacity: 0.2,
            depthWrite: false,
          });
          const zoneRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.50, 48), zoneRingMat);
          zoneRing.rotation.x = -Math.PI / 2;
          zoneRing.position.set(0.02, 0.005, 0.08);
          world.add(zoneRing);

          // Left terminal security entry pillar cue
          const pillarMat = new THREE.MeshStandardMaterial({
            color: themeRef.current === "dark" ? 0x20354d : 0xcbd5e1,
            roughness: 0.55,
            metalness: 0.25,
          });
          const entryGate = new THREE.Group();
          entryGate.position.set(-1.72, 0, -0.35);
          const pLeft = new THREE.Mesh(makeRoundedBox(THREE, 0.08, 1.05, 0.18, 0.018, 0.005), pillarMat);
          pLeft.position.y = 0.525;
          const pTop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.2), new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.4 }));
          pTop.position.y = 1.05;
          entryGate.add(pLeft, pTop);
          world.add(entryGate);

          // Right airline check-in counter + scale pad + gate sign
          const counter = new THREE.Group();
          counter.position.set(1.82, 0, -0.10);
          const deskBody = new THREE.Mesh(
            makeRoundedBox(THREE, 0.56, 0.58, 0.96, 0.025, 0.008),
            new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.52, metalness: 0.1 })
          );
          deskBody.position.y = 0.29;
          const deskTop = new THREE.Mesh(
            makeRoundedBox(THREE, 0.62, 0.045, 1.02, 0.018, 0.006),
            new THREE.MeshStandardMaterial({
              color: themeRef.current === "dark" ? 0xd9e3ee : 0xffffff,
              roughness: 0.35,
              metalness: 0.08,
            })
          );
          deskTop.position.y = 0.59;
          counter.add(deskBody, deskTop);

          // Vertical sign behind desk
          const pole = new THREE.Mesh(
            new THREE.CylinderGeometry(0.018, 0.018, 1.38, 14),
            new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 })
          );
          pole.position.set(0.14, 0.69, -0.34);
          counter.add(pole);

          const signTex = makeGateSignTexture(THREE);
          const sign = new THREE.Mesh(
            new THREE.BoxGeometry(0.035, 0.32, 0.86),
            [
              new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
              new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }),
              new THREE.MeshStandardMaterial({ color: 0x0f2239, roughness: 0.5 }),
              new THREE.MeshStandardMaterial({ color: 0x0f2239, roughness: 0.5 }),
              new THREE.MeshStandardMaterial({ color: 0x0f2239, roughness: 0.5 }),
              new THREE.MeshStandardMaterial({ color: 0x0f2239, roughness: 0.5 }),
            ]
          );
          sign.rotation.y = -Math.PI / 2;
          sign.position.set(0.14, 1.34, -0.22);
          counter.add(sign);
          world.add(counter);

          // Check-in baggage scale platform
          const scalePad = new THREE.Group();
          scalePad.position.set(1.30, 0, 0.14);
          const padMetal = new THREE.Mesh(
            makeRoundedBox(THREE, 0.44, 0.032, 0.40, 0.015, 0.005),
            new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.42, metalness: 0.65 })
          );
          padMetal.position.y = 0.016;
          scalePad.add(padMetal);

          const scaleLedMat = new THREE.MeshStandardMaterial({
            color: 0x64748b,
            emissive: 0x64748b,
            emissiveIntensity: 0.25,
            roughness: 0.3,
          });
          const scaleLed = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.016, 0.012), scaleLedMat);
          scaleLed.position.set(0, 0.018, 0.204);
          scalePad.add(scaleLed);
          world.add(scalePad);

          // Dotted Champagne Gold flight-match arc connecting passengers in Chapter 2
          const arcBeads: THREE_NS.Mesh[] = [];
          const arcMat = new THREE.MeshBasicMaterial({
            color: 0xd6b77a,
            transparent: true,
            opacity: 0,
          });
          const beadGeo = new THREE.SphereGeometry(0.018, 10, 10);
          for (let i = 0; i <= 12; i++) {
            const t = i / 12;
            const bead = new THREE.Mesh(beadGeo, arcMat);
            const ax = lerp(-0.88, 0.82, t);
            const ay = 1.05 + Math.sin(t * Math.PI) * 0.34;
            bead.position.set(ax, ay, 0.02);
            world.add(bead);
            arcBeads.push(bead);
          }

          // ── Characters & Luggage ─────────────────────────────────────────
          // LITE = Aviation Blue (#263D5B)
          const lite = createPassenger(THREE, {
            coatColor: 0x263d5b,
            pantsColor: 0x1a2739,
            skinColor: 0xe6be9e,
            hairColor: 0x14181f,
            accentColor: 0x6f9ac7,
            shadowTex,
            withPhone: true,
          });
          world.add(lite.root, lite.shadow);

          // HEAVY = Champagne Gold (#D6B77A)
          const heavy = createPassenger(THREE, {
            coatColor: 0xd6b77a,
            pantsColor: 0x1f2836,
            skinColor: 0xd9ab86,
            hairColor: 0x1c1816,
            accentColor: 0x101d35,
            shadowTex,
          });
          world.add(heavy.root, heavy.shadow);

          // Small compact carry-on belonging to LITE (3 kg)
          const smallBag = createSuitcase(THREE, {
            w: 0.21,
            h: 0.29,
            d: 0.13,
            shellColor: 0x263d5b,
            bandColor: 0x6f9ac7,
            shadowTex,
          });
          world.add(smallBag.group, smallBag.shadow);

          // Larger checked suitcase exchanged from HEAVY -> LITE -> Scale (12 kg)
          const bigBag = createSuitcase(THREE, {
            w: 0.28,
            h: 0.40,
            d: 0.18,
            shellColor: 0x101d35,
            bandColor: 0xd6b77a, // starts Champagne Gold (HEAVY)
            withTag: true,
            shadowTex,
          });
          world.add(bigBag.group, bigBag.shadow);

          // Reflections for realistic satin shells & brushed steel
          const reflect = roomReflections(renderer, scene, new THREE.Vector3(0, 1.0, 0.8), [
            lite.root,
            heavy.root,
            smallBag.group,
            bigBag.group,
          ]);
          s.onRestore(reflect.reset);
          reflect(themeRef.current === "dark" ? 1 : 0);

          applyThemeRef.current = (dark: boolean) => {
            floorMat.color.setHex(dark ? 0x101d35 : 0xf1ece1);
            trackMat.color.setHex(dark ? 0x192b49 : 0xe3dac9);
            pillarMat.color.setHex(dark ? 0x20354d : 0xd3cab9);
            ambient.intensity = dark ? 0.65 : 0.85;
            reflect(dark ? 1 : 0);
          };

          // Interactive stage drag & friendly click wave
          let userYaw = 0;
          let targetYaw = 0;
          let waveImpulse = 0;

          s.pick(world, {
            label: "Drag to turn",
            cursor: "ew-resize",
            drag: (dx) => {
              targetYaw = Math.max(-0.95, Math.min(0.95, targetYaw + dx * 0.008));
              s.wake(900);
            },
            click: () => {
              waveImpulse = 1;
              s.wake(1300);
            },
          });

          // Color constants: Champagne Gold (HEAVY) -> Aviation Blue (LITE) -> Emerald (Cleared)
          const colAmber = new THREE.Color(0xd6b77a);
          const colSky = new THREE.Color(0x3a608f);
          const colGreen = new THREE.Color(0x10b981);
          const colSlate = new THREE.Color(0x64748b);
          const tmpColor = new THREE.Color();

          let animP = s.state.p;
          let lastChapter = -1;

          return {
            update(state) {
              // Smooth chapter progress: native scroll OR manual tab override
              const mode = storyModeRef.current;
              const targetP =
                mode === "auto"
                  ? state.p
                  : mode === 0
                  ? 0.08
                  : mode === 1
                  ? 0.37
                  : mode === 2
                  ? 0.62
                  : 0.96;

              animP += (targetP - animP) * (1 - Math.exp(-9.0 * state.dt));
              const p = clamp01(animP);

              // Direct 60fps progress bar update without React re-renders
              const barEl = progressRef.current?.current;
              if (barEl) {
                barEl.style.transform = `scaleX(${p.toFixed(4)})`;
              }

              // Notify UI of active chapter when dragging tabs or scrolling
              const chapter = Math.min(3, Math.floor(p * 4));
              if (chapter !== lastChapter) {
                lastChapter = chapter;
                chapterCbRef.current?.(chapter);
              }

              // Beat curves (aligned tightly to the 4 chapters)
              const walkToMeet = smooth(0.18, 0.50, p);     // Ch 1 -> 2
              const inspectBeat = smooth(0.48, 0.60, p) * (1 - smooth(0.74, 0.84, p)); // Ch 3 peak
              const swapProgress = smooth(0.54, 0.72, p);   // Suitcase glides HEAVY -> LITE
              const walkToDesk = smooth(0.74, 0.97, p);     // Ch 4 walk together to counter
              const arrived = smooth(0.90, 0.99, p);        // Ch 4 settled on scale

              // Subtle breathing & wave decay
              const breath = Math.sin(state.time * 2.1) * 0.008;
              waveImpulse *= Math.exp(-3.0 * state.dt);

              // Walk stride intensity (only active while feet are moving!)
              const strideMeet = smooth(0.18, 0.24, p) * (1 - smooth(0.44, 0.52, p));
              const strideDesk = smooth(0.74, 0.79, p) * (1 - smooth(0.93, 0.98, p));
              const walkAmp = Math.max(strideMeet, strideDesk);
              const walkCycle = p * 26.0;
              const swing = Math.sin(walkCycle) * 0.42 * walkAmp;
              const bob = Math.abs(Math.sin(walkCycle)) * 0.022 * walkAmp;

              // ── LITE Passenger motion ──
              const liteX = lerp(lerp(-1.12, -0.42, walkToMeet), 0.74, walkToDesk);
              const liteZ = lerp(0.06, 0.12, walkToDesk);
              const liteYaw = lerp(
                lerp(0.52, Math.PI * 0.42, walkToMeet),
                Math.PI * 0.46,
                walkToDesk
              );
              lite.root.position.set(liteX, bob, liteZ);
              lite.root.rotation.y = liteYaw;
              lite.shadow.position.set(liteX, 0.004, liteZ);

              // LITE legs & posture
              lite.legL.rotation.x = swing;
              lite.legR.rotation.x = -swing;
              lite.torso.position.y = 0.36 + breath;
              lite.torso.rotation.x = inspectBeat * 0.14;
              // Raises phone/pass in Ch 1, inspects in Ch 3, waves slightly on arrival/click
              const ch1Phone = 1 - smooth(0.15, 0.28, p);
              lite.armR.rotation.x =
                -ch1Phone * 0.78 - inspectBeat * 0.85 - Math.max(arrived * 0.3, waveImpulse * 1.1) + swing * 0.65;
              lite.armR.rotation.z = -(arrived * 0.12 + waveImpulse * 0.55);
              lite.armL.rotation.x = -swing * 0.65 - inspectBeat * 0.5;
              lite.head.rotation.x = ch1Phone * 0.14 + inspectBeat * 0.12 + Math.sin(arrived * Math.PI) * 0.05;
              lite.head.rotation.y = lerp(0.15, 0, walkToMeet) + Math.sin(state.time * 1.2) * 0.03 * arrived;

              // ── HEAVY Passenger motion ──
              const heavyX = lerp(lerp(0.96, 0.44, walkToMeet), 0.90, walkToDesk);
              const heavyZ = lerp(0.06, -0.22, walkToDesk);
              const heavyYaw = lerp(
                lerp(-0.52, -Math.PI * 0.42, walkToMeet),
                Math.PI * 0.36,
                walkToDesk
              );
              heavy.root.position.set(heavyX, bob * 0.9, heavyZ);
              heavy.root.rotation.y = heavyYaw;
              heavy.shadow.position.set(heavyX, 0.004, heavyZ);

              // HEAVY legs & relief posture (leans slightly from heavy bag before swap!)
              heavy.legL.rotation.x = -swing;
              heavy.legR.rotation.x = swing;
              heavy.torso.position.y = 0.36 + breath * 0.9;
              const heavyBurden = (1 - swapProgress) * 0.08;
              heavy.torso.rotation.x = heavyBurden + inspectBeat * 0.16;
              heavy.armL.rotation.x = -inspectBeat * 0.92 + swing * 0.6;
              heavy.armR.rotation.x = -inspectBeat * 0.72 - swing * 0.6 - waveImpulse * 0.9;
              heavy.armR.rotation.z = -(waveImpulse * 0.42);
              heavy.head.rotation.x = inspectBeat * 0.12 - arrived * 0.04;

              // ── Small Bag trails LITE ──
              const sbX = liteX - 0.30;
              const sbZ = liteZ + 0.04;
              smallBag.group.position.set(sbX, 0, sbZ);
              smallBag.group.rotation.y = lerp(0.25, 0.06, walkToDesk);
              smallBag.shadow.position.set(sbX, 0.003, sbZ);

              // ── Big Checked Suitcase: HEAVY -> Inspection -> Scale Pad ──
              const bagMeetX = lerp(0.56, 0.18, walkToMeet);
              const bagAfterSwapX = lerp(bagMeetX, -0.10, swapProgress);
              const bbX = lerp(bagAfterSwapX, 1.30, walkToDesk);
              const bbZ = lerp(0.14, 0.14, walkToDesk);
              // Lifts smoothly onto the 0.032-tall scale pad near the end of Ch 4
              const mountPad = smooth(0.86, 0.96, p);
              const bbY = mountPad * 0.032 + Math.sin(swapProgress * Math.PI) * 0.03;

              bigBag.group.position.set(bbX, bbY, bbZ);
              bigBag.group.rotation.y = lerp(
                lerp(-0.32, 0.0, swapProgress),
                0.08,
                walkToDesk
              );
              bigBag.shadow.position.set(bbX, mountPad * 0.032 + 0.003, bbZ);

              // Band color: Amber (excess) -> Sky (matched spare allowance) -> Emerald (cleared!)
              if (p < 0.78) {
                tmpColor.copy(colAmber).lerp(colSky, swapProgress);
              } else {
                tmpColor.copy(colSky).lerp(colGreen, arrived);
              }
              bigBag.bandMat.color.copy(tmpColor);
              bigBag.bandMat.emissive.copy(tmpColor);
              bigBag.bandMat.emissiveIntensity = 0.08 + inspectBeat * 0.25 + arrived * 0.18;

              // Claim tag gentle pendulum swing
              if (bigBag.tagPivot) {
                const tagVel = walkAmp * Math.sin(walkCycle) * 0.12 + inspectBeat * 0.08 + waveImpulse * 0.22;
                bigBag.tagPivot.rotation.z = tagVel + state.pointer.x * 0.035;
              }

              // ── Environmental Feedback Cues ──
              // Flight-match arc rises during Ch 2
              const arcVis = smooth(0.20, 0.34, p) * (1 - smooth(0.50, 0.62, p));
              arcMat.opacity = arcVis * 0.78;
              arcBeads.forEach((b, idx) => {
                const t = idx / (arcBeads.length - 1);
                b.scale.setScalar(arcVis * (0.75 + Math.sin(state.time * 3 + t * 5) * 0.25));
              });

              // Inspection floor ring pulses softly in Ch 3
              zoneRingMat.opacity = 0.10 + inspectBeat * 0.55;
              zoneRing.scale.setScalar(1 + inspectBeat * 0.12);

              // Check-in scale LED strip: slate -> sky -> emerald
              if (arrived > 0.05) {
                scaleLedMat.color.copy(colSky).lerp(colGreen, arrived);
                scaleLedMat.emissive.copy(scaleLedMat.color);
                scaleLedMat.emissiveIntensity = 0.35 + arrived * 0.85;
              } else {
                scaleLedMat.color.copy(colSlate);
                scaleLedMat.emissive.copy(colSlate);
                scaleLedMat.emissiveIntensity = 0.2;
              }

              // Smooth user drag yaw
              userYaw += (targetYaw - userYaw) * (1 - Math.exp(-8 * state.dt));
              world.rotation.y = userYaw;

              // Keep stage awake only while animating or settling
              if (
                Math.abs(targetP - animP) > 0.001 ||
                Math.abs(targetYaw - userYaw) > 0.002 ||
                waveImpulse > 0.01 ||
                arcVis > 0.01 ||
                arrived > 0.05
              ) {
                s.wake(120);
              }
            },
            dispose() {
              reflect.dispose();
            },
          };
        },
      });

      if (disposed) {
        stage?.dispose();
        return;
      }
      stageRef.current = stage;
    })();

    return () => {
      disposed = true;
      stageRef.current?.dispose();
      stageRef.current = null;
      applyThemeRef.current = null;
    };
  }, [trackRef]);

  return (
    <div className="relative w-full h-full min-h-0 select-none">
      {/* Crisp vector fallback shown before WebGL mounts or if 3D is disabled */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center transition-opacity duration-500 [.has-3d_&]:opacity-0 pointer-events-none"
      >
        <svg viewBox="0 0 420 220" className="w-[300px] sm:w-[360px] h-auto" fill="none">
          {/* Floor line */}
          <line x1="40" y1="190" x2="380" y2="190" stroke="#94a3b8" strokeWidth="2" strokeDasharray="6 5" />
          {/* LITE figure (Blue) */}
          <circle cx="115" cy="70" r="16" fill="#263D5B" />
          <rect x="97" y="92" width="36" height="58" rx="10" fill="#263D5B" />
          <rect x="103" y="150" width="9" height="40" rx="4" fill="#101D35" />
          <rect x="118" y="150" width="9" height="40" rx="4" fill="#101D35" />
          {/* Shared suitcase */}
          <rect x="180" y="114" width="60" height="72" rx="10" fill="#101D35" />
          <rect x="180" y="142" width="60" height="12" fill="#D6B77A" />
          <rect x="196" y="96" width="28" height="18" rx="4" stroke="#94a3b8" strokeWidth="4" />
          {/* HEAVY figure (Champagne Gold) */}
          <circle cx="305" cy="70" r="16" fill="#D6B77A" />
          <rect x="287" y="92" width="36" height="58" rx="10" fill="#D6B77A" />
          <rect x="293" y="150" width="9" height="40" rx="4" fill="#101D35" />
          <rect x="308" y="150" width="9" height="40" rx="4" fill="#101D35" />
          {/* Flight match arc */}
          <path d="M125 48 Q210 10 295 48" stroke="#D6B77A" strokeWidth="2.5" strokeDasharray="5 5" />
        </svg>
      </div>

      {/* Live interactive Three.js canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label="Interactive 3D animation of LITE and HEAVY passengers meeting, inspecting, exchanging checked luggage, and checking in together"
      />
    </div>
  );
}
