import React, { useEffect, useRef } from "react";
import type * as THREE_NS from "three";
import { createStage, roomReflections, type StageHandle } from "../../motion/scene.js";
import { useTheme } from "../../contexts/ThemeContext";

export type SuitcaseViewMode = "auto" | "allowance" | "spare" | "tag";

interface SuitcaseStage3DProps {
  trackRef: React.RefObject<HTMLElement>;
  viewMode: SuitcaseViewMode;
  onUserInteract?: () => void;
}

/** Create a crisp high-DPI thermal baggage claim tag texture. */
function makeClaimTagTexture(THREE: typeof THREE_NS): THREE_NS.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;

  // Matte thermal white paper
  ctx.fillStyle = "#f7f9fc";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top navy header band
  ctx.fillStyle = "#1e3a5f";
  ctx.fillRect(0, 0, canvas.width, 130);

  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 42px "Space Grotesk", Arial, sans-serif';
  ctx.fillText("FLYGAGE", 44, 78);

  ctx.fillStyle = "#7dd3fc";
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText("BAGGAGE TAG · SIM", 44, 110);

  // Route block
  ctx.fillStyle = "#0d1b2a";
  ctx.font = 'bold 92px "Space Grotesk", Arial, sans-serif';
  ctx.fillText("DEL", 44, 260);

  ctx.fillStyle = "#4d6075";
  ctx.font = '500 24px "JetBrains Mono", monospace';
  ctx.fillText("FROM BOM · INDIGO 6E-345", 44, 305);

  // Hairline rule
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(44, 340);
  ctx.lineTo(468, 340);
  ctx.stroke();

  // Spare weight callout in Altitude Sky
  ctx.fillStyle = "#0ea5e9";
  ctx.fillRect(44, 378, 424, 168);

  ctx.fillStyle = "#f0f9ff";
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText("SPARE ALLOWANCE", 72, 424);

  ctx.fillStyle = "#ffffff";
  ctx.font = 'bold 82px "Space Grotesk", Arial, sans-serif';
  ctx.fillText("12.0 KG", 72, 512);

  // Metadata rows
  ctx.fillStyle = "#4d6075";
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText("ALLOWANCE   15.0 KG", 44, 616);
  ctx.fillText("PLANNED      3.0 KG", 44, 654);
  ctx.fillText("RATE        INR 100/KG", 44, 692);

  // Perforation dashes
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "#94a3b8";
  ctx.beginPath();
  ctx.moveTo(44, 742);
  ctx.lineTo(468, 742);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp barcode
  ctx.fillStyle = "#0d1b2a";
  let x = 58;
  const widths = [6, 3, 2, 8, 3, 5, 2, 4, 7, 3, 2, 6, 4, 3, 8, 2, 5, 3, 6, 2, 4, 7, 3, 5, 2, 6];
  widths.forEach((w, idx) => {
    if (idx % 2 === 0) {
      ctx.fillRect(x, 780, w * 2.2, 130);
    }
    x += w * 2.6;
  });

  ctx.fillStyle = "#4d6075";
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText("FG 06E 345 0012 KG", 118, 956);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Build a soft radial contact shadow texture so the suitcase sits firmly on the plinth. */
function makeContactShadowTexture(THREE: typeof THREE_NS): THREE_NS.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.48);
  grad.addColorStop(0, "rgba(8, 17, 29, 0.36)");
  grad.addColorStop(0.55, "rgba(8, 17, 29, 0.14)");
  grad.addColorStop(1, "rgba(8, 17, 29, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/** Create a subtle rounded-box geometry using ExtrudeGeometry for beveled real edges. */
function createBeveledBox(
  THREE: typeof THREE_NS,
  w: number,
  h: number,
  d: number,
  r = 0.045,
  bevel = 0.016
): THREE_NS.ExtrudeGeometry {
  const hw = w / 2 - bevel;
  const hh = h / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, d - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

export function SuitcaseStage3D({ trackRef, viewMode, onUserInteract }: SuitcaseStage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<StageHandle | null>(null);
  const viewModeRef = useRef<SuitcaseViewMode>(viewMode);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  const applyThemeRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
    stageRef.current?.wake(1000);
  }, [viewMode]);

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

    const shots = [
      // Chapter 1: 3/4 establishing shot of the whole suitcase
      {
        at: 0,
        pos: [1.55, 0.92, 2.35] as [number, number, number],
        look: [0.0, 0.44, 0.0] as [number, number, number],
        fov: 30,
        tall: { pos: [1.35, 1.05, 2.8] as [number, number, number], look: [0.0, 0.44, 0.0] as [number, number, number], fov: 32 },
      },
      // Chapter 2: rotate around to emphasize the Altitude Sky spare-capacity band
      {
        at: 0.5,
        pos: [-1.42, 0.84, 2.15] as [number, number, number],
        look: [0.0, 0.45, 0.0] as [number, number, number],
        fov: 29,
        tall: { pos: [-1.2, 0.95, 2.65] as [number, number, number], look: [0.0, 0.46, 0.0] as [number, number, number], fov: 32 },
      },
      // Chapter 3: closer detail shot on the thermal baggage claim tag & aluminum handle
      {
        at: 1,
        pos: [0.85, 1.02, 1.52] as [number, number, number],
        look: [0.16, 0.68, 0.05] as [number, number, number],
        fov: 28,
        tall: { pos: [0.95, 1.12, 1.95] as [number, number, number], look: [0.1, 0.66, 0.02] as [number, number, number], fov: 30 },
      },
    ];

    (async () => {
      const stage = await createStage({
        canvas,
        track,
        shots,
        sway: [0.06, 0.035],
        exposure: 1.02,
        build: async ({ THREE, scene, renderer, stage: s }) => {
          // Lights: warm concourse key + cool altitude fill + subtle rim
          const ambient = new THREE.HemisphereLight(0xeef5ff, 0xc9d3df, 0.72);
          scene.add(ambient);

          const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
          keyLight.position.set(2.8, 4.2, 3.0);
          scene.add(keyLight);

          const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.95);
          fillLight.position.set(-3.2, 2.2, 1.8);
          scene.add(fillLight);

          const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.8);
          rimLight.position.set(-1.5, 1.6, -2.8);
          scene.add(rimLight);

          // Studio plinth disc so the object is grounded in a physical space
          const plinthGeo = new THREE.CylinderGeometry(1.18, 1.24, 0.08, 64);
          const plinthMat = new THREE.MeshStandardMaterial({
            color: themeRef.current === "dark" ? 0x102033 : 0xe8edf3,
            roughness: 0.78,
            metalness: 0.06,
          });
          const plinth = new THREE.Mesh(plinthGeo, plinthMat);
          plinth.position.y = -0.04;
          scene.add(plinth);

          // Subtle recessed brushed ring on the plinth (baggage scale cue)
          const scaleRingGeo = new THREE.RingGeometry(0.56, 0.585, 64);
          scaleRingGeo.rotateX(-Math.PI / 2);
          const scaleRingMat = new THREE.MeshStandardMaterial({
            color: 0x0ea5e9,
            roughness: 0.4,
            metalness: 0.4,
            transparent: true,
            opacity: 0.42,
          });
          const scaleRing = new THREE.Mesh(scaleRingGeo, scaleRingMat);
          scaleRing.position.y = 0.002;
          scene.add(scaleRing);

          // Contact shadow plane directly on the plinth
          const shadowTex = makeContactShadowTexture(THREE);
          const shadowPlane = new THREE.Mesh(
            new THREE.PlaneGeometry(1.18, 0.88),
            new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
          );
          shadowPlane.rotation.x = -Math.PI / 2;
          shadowPlane.position.y = 0.003;
          scene.add(shadowPlane);

          // Materials — polycarbonate navy shell, sky capacity band, brushed aluminum
          const shellMat = new THREE.MeshPhysicalMaterial({
            color: 0x1e3a5f,
            roughness: 0.36,
            metalness: 0.14,
            clearcoat: 0.35,
            clearcoatRoughness: 0.38,
          });

          const spareBandMat = new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            roughness: 0.28,
            metalness: 0.18,
            clearcoat: 0.55,
            clearcoatRoughness: 0.24,
            emissive: 0x0369a1,
            emissiveIntensity: 0.12,
          });

          const gasketMat = new THREE.MeshStandardMaterial({
            color: 0x0d1722,
            roughness: 0.72,
            metalness: 0.1,
          });

          const aluminumMat = new THREE.MeshStandardMaterial({
            color: 0xd7dfe8,
            roughness: 0.26,
            metalness: 0.88,
          });

          const wheelMat = new THREE.MeshStandardMaterial({
            color: 0x111a26,
            roughness: 0.65,
            metalness: 0.15,
          });

          // Root suitcase assembly (sits at y = 0)
          const bag = new THREE.Group();
          scene.add(bag);

          const bodyCenterY = 0.42;
          const bodyW = 0.52;
          const bodyH = 0.70;
          const bodyD = 0.28;

          // Back/used shell half (navy polycarbonate — LITE planned luggage)
          const mainShell = new THREE.Mesh(
            createBeveledBox(THREE, bodyW, bodyH, bodyD * 0.56, 0.055, 0.018),
            shellMat
          );
          mainShell.position.set(0, bodyCenterY, -bodyD * 0.22);
          bag.add(mainShell);

          // Center zipper / aluminum frame gasket
          const gasket = new THREE.Mesh(
            createBeveledBox(THREE, bodyW + 0.012, bodyH + 0.012, 0.026, 0.055, 0.008),
            gasketMat
          );
          gasket.position.set(0, bodyCenterY, -0.005);
          bag.add(gasket);

          // Front shell group (shifts slightly forward in "spare" mode to reveal capacity!)
          const frontGroup = new THREE.Group();
          bag.add(frontGroup);

          const frontShell = new THREE.Mesh(
            createBeveledBox(THREE, bodyW, bodyH, bodyD * 0.42, 0.055, 0.018),
            shellMat
          );
          frontShell.position.set(0, bodyCenterY, bodyD * 0.24);
          frontGroup.add(frontShell);

          // Sky-blue molded capacity band wrapping the front shell
          const capacityBand = new THREE.Mesh(
            createBeveledBox(THREE, bodyW + 0.01, 0.105, bodyD * 0.44, 0.025, 0.006),
            spareBandMat
          );
          capacityBand.position.set(0, bodyCenterY - 0.05, bodyD * 0.24);
          frontGroup.add(capacityBand);

          // Subtle horizontal structural ribs on front shell
          [-0.22, -0.15, 0.09, 0.17, 0.24].forEach((ry) => {
            const rib = new THREE.Mesh(
              createBeveledBox(THREE, bodyW - 0.11, 0.016, 0.016, 0.006, 0.004),
              shellMat
            );
            rib.position.set(0, bodyCenterY + ry, bodyD * 0.45);
            frontGroup.add(rib);
          });

          // Back vertical structural ribs
          [-0.14, 0, 0.14].forEach((rx) => {
            const rib = new THREE.Mesh(
              createBeveledBox(THREE, 0.018, bodyH - 0.12, 0.014, 0.006, 0.004),
              shellMat
            );
            rib.position.set(rx, bodyCenterY, -bodyD * 0.50);
            bag.add(rib);
          });

          // Inner glowing Altitude Sky capacity block (revealed when shell opens slightly)
          const spareCoreMat = new THREE.MeshPhysicalMaterial({
            color: 0x0ea5e9,
            roughness: 0.25,
            metalness: 0.1,
            transparent: true,
            opacity: 0.78,
            emissive: 0x0284c7,
            emissiveIntensity: 0.22,
          });
          const spareCore = new THREE.Mesh(
            createBeveledBox(THREE, bodyW - 0.055, bodyH - 0.055, 0.075, 0.035, 0.01),
            spareCoreMat
          );
          spareCore.position.set(0, bodyCenterY, 0.0);
          bag.add(spareCore);

          // Corner brushed aluminum bumpers
          const cornerGeo = createBeveledBox(THREE, 0.075, 0.075, 0.05, 0.016, 0.006);
          [-1, 1].forEach((sx) => {
            const c = new THREE.Mesh(cornerGeo, aluminumMat);
            c.position.set(sx * (bodyW / 2 - 0.025), bodyCenterY + bodyH / 2 - 0.025, -bodyD * 0.36);
            bag.add(c);
          });

          // Top TSA latch
          const latch = new THREE.Mesh(
            createBeveledBox(THREE, 0.09, 0.028, 0.04, 0.008, 0.004),
            aluminumMat
          );
          latch.position.set(bodyW / 2 - 0.002, bodyCenterY + 0.12, 0.0);
          latch.rotation.z = Math.PI / 2;
          bag.add(latch);

          // Top carry handle
          const topHandle = new THREE.Mesh(
            createBeveledBox(THREE, 0.17, 0.026, 0.032, 0.008, 0.005),
            gasketMat
          );
          topHandle.position.set(0, bodyCenterY + bodyH / 2 + 0.032, 0.02);
          bag.add(topHandle);

          // Retractable twin-tube brushed aluminum trolley handle
          const rodGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.30, 16);
          [-0.095, 0.095].forEach((rx) => {
            const rod = new THREE.Mesh(rodGeo, aluminumMat);
            rod.position.set(rx, bodyCenterY + bodyH / 2 + 0.14, -0.075);
            bag.add(rod);
          });
          const gripBar = new THREE.Mesh(
            createBeveledBox(THREE, 0.23, 0.032, 0.034, 0.012, 0.006),
            gasketMat
          );
          gripBar.position.set(0, bodyCenterY + bodyH / 2 + 0.295, -0.075);
          bag.add(gripBar);

          // 4 dual-wheel spinner assemblies grounded cleanly on y = 0
          const wheelGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.016, 20);
          wheelGeo.rotateZ(Math.PI / 2);
          const mountGeo = new THREE.CylinderGeometry(0.016, 0.02, 0.038, 12);
          [
            [-0.19, -0.08],
            [0.19, -0.08],
            [-0.19, 0.08],
            [0.19, 0.08],
          ].forEach(([wx, wz]) => {
            const mount = new THREE.Mesh(mountGeo, aluminumMat);
            mount.position.set(wx, 0.056, wz);
            bag.add(mount);
            [-0.014, 0.014].forEach((offset) => {
              const w = new THREE.Mesh(wheelGeo, wheelMat);
              w.position.set(wx + offset, 0.034, wz);
              bag.add(w);
            });
          });

          // Looped thermal baggage claim tag hanging from the top handle
          const tagPivot = new THREE.Group();
          tagPivot.position.set(0.11, bodyCenterY + bodyH / 2 + 0.04, 0.05);
          bag.add(tagPivot);

          const strapGeo = new THREE.TorusGeometry(0.042, 0.0055, 8, 20);
          const strap = new THREE.Mesh(strapGeo, spareBandMat);
          strap.position.set(0, -0.025, 0);
          strap.rotation.y = Math.PI / 4;
          tagPivot.add(strap);

          const tagTex = makeClaimTagTexture(THREE);
          const tagCard = new THREE.Mesh(
            new THREE.BoxGeometry(0.125, 0.245, 0.004),
            [
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
              new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 }),
              new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.62, metalness: 0.02 }),
              new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.62, metalness: 0.02 }),
            ]
          );
          tagCard.position.set(0.035, -0.175, 0.03);
          tagCard.rotation.set(-0.08, 0.28, 0.14);
          tagPivot.add(tagCard);

          // Real room reflections for satin polycarbonate & brushed aluminum
          const reflect = roomReflections(renderer, scene, new THREE.Vector3(0, 0.8, 0.4), [bag]);
          s.onRestore(reflect.reset);
          reflect(themeRef.current === "dark" ? 1 : 0);

          applyThemeRef.current = (dark: boolean) => {
            plinthMat.color.setHex(dark ? 0x102033 : 0xe8edf3);
            ambient.intensity = dark ? 0.56 : 0.72;
            keyLight.intensity = dark ? 2.4 : 2.2;
            reflect(dark ? 1 : 0);
          };

          // Interactive drag-to-turn + click-tag swing
          let userYaw = 0;
          let targetYaw = 0;
          let tagImpulse = 0;

          s.pick(bag, {
            label: "Drag to turn",
            cursor: "ew-resize",
            drag: (dx) => {
              targetYaw += dx * 0.0095;
              onUserInteract?.();
              s.wake(900);
            },
            click: () => {
              tagImpulse = 0.28;
              s.wake(1200);
            },
          });

          let openProgress = 0;
          let tagAngle = 0;

          return {
            update(state) {
              const mode = viewModeRef.current;

              // Determine how far the shell opens to reveal the Altitude Sky spare allowance
              let targetOpen = 0;
              if (mode === "spare") {
                targetOpen = 1;
              } else if (mode === "auto") {
                // Opens cleanly during Chapter 2 (progress ~0.3 to ~0.78)
                const c = Math.max(0, Math.min(1, 1 - Math.abs(state.p - 0.52) / 0.34));
                targetOpen = c * c * (3 - 2 * c);
              }

              openProgress += (targetOpen - openProgress) * (1 - Math.exp(-7 * state.dt));
              frontGroup.position.z = openProgress * 0.095;
              spareCore.scale.z = 0.45 + openProgress * 1.15;
              spareCoreMat.opacity = 0.1 + openProgress * 0.78;
              spareBandMat.emissiveIntensity = 0.12 + openProgress * 0.28;

              // Smooth yaw from drag + view mode preset
              let presetYaw = 0;
              if (mode === "allowance") presetYaw = -0.22;
              if (mode === "spare") presetYaw = 0.58;
              if (mode === "tag") presetYaw = -0.35;

              const desiredYaw = userYaw + (presetYaw - userYaw) * (mode === "auto" ? 0 : 0.08);
              if (mode !== "auto" && Math.abs(targetYaw - desiredYaw) < 0.02) {
                userYaw = desiredYaw;
              } else {
                userYaw += (targetYaw - userYaw) * (1 - Math.exp(-8 * state.dt));
              }

              // Scroll subtly turns the bag only slightly when auto
              const scrollYaw = mode === "auto" ? Math.sin(state.p * Math.PI) * 0.32 : 0;
              bag.rotation.y = userYaw + scrollYaw;

              // Tag gentle physical swing on pointer/scroll/click
              tagImpulse *= Math.exp(-4.2 * state.dt);
              const wantTag =
                tagImpulse +
                state.pointer.x * 0.045 +
                (mode === "tag" ? Math.sin(state.time * 1.8) * 0.02 : 0);
              tagAngle += (wantTag - tagAngle) * (1 - Math.exp(-7 * state.dt));
              tagPivot.rotation.z = tagAngle;
              tagPivot.rotation.x = Math.abs(openProgress) * 0.05;

              // Keep stage awake only while still settling
              if (
                Math.abs(targetOpen - openProgress) > 0.002 ||
                Math.abs(targetYaw - userYaw) > 0.002 ||
                Math.abs(tagImpulse) > 0.003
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
  }, [trackRef, onUserInteract]);

  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[420px] select-none">
      {/* Crisp vector poster shown immediately and as no-WebGL fallback */}
      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center transition-opacity duration-500 [.has-3d_&]:opacity-0 pointer-events-none"
      >
        <svg
          viewBox="0 0 320 360"
          className="w-[240px] sm:w-[280px] h-auto"
          fill="none"
        >
          <rect x="132" y="28" width="10" height="72" rx="4" fill="#94a3b8" />
          <rect x="178" y="28" width="10" height="72" rx="4" fill="#94a3b8" />
          <rect x="116" y="18" width="88" height="16" rx="6" fill="#0d1b2a" />
          <rect x="78" y="88" width="164" height="222" rx="22" fill="#1e3a5f" />
          <rect x="78" y="182" width="164" height="36" fill="#0ea5e9" />
          <rect x="108" y="122" width="104" height="6" rx="3" fill="#2c4f7a" />
          <rect x="108" y="140" width="104" height="6" rx="3" fill="#2c4f7a" />
          <rect x="108" y="236" width="104" height="6" rx="3" fill="#2c4f7a" />
          <rect x="108" y="254" width="104" height="6" rx="3" fill="#2c4f7a" />
          <circle cx="102" cy="322" r="14" fill="#0d1b2a" />
          <circle cx="218" cy="322" r="14" fill="#0d1b2a" />
          <ellipse cx="160" cy="338" rx="92" ry="10" fill="rgba(13,27,42,0.16)" />
        </svg>
      </div>

      {/* Live Three.js WebGL stage */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block"
        aria-label="Interactive 3D checked suitcase showing spare baggage capacity"
      />
    </div>
  );
}
