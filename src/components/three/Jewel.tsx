"use client";

import { useMemo } from "react";
import { MeshTransmissionMaterial, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export interface JewelProps {
  /**
   * Optional path to a Draco-compressed .glb (e.g. "/models/ring.glb").
   * When set, it replaces the procedural ring. Leave empty to use the built-in piece.
   */
  modelUrl?: string;
  /** Scale applied to a loaded .glb so it matches the procedural ring's size. */
  modelScale?: number;
  /** Base metal colour of the procedural ring. */
  metalColor?: string;
  /** Lower-cost gem material for small screens. */
  lowPower?: boolean;
}

/** Swappable jewel: procedural 18K ring by default, or any .glb via one prop. */
export function Jewel({ modelUrl, modelScale = 1, metalColor = "#E0B65A", lowPower = false }: JewelProps) {
  if (modelUrl) return <GlbJewel url={modelUrl} scale={modelScale} />;
  return <ProceduralRing metalColor={metalColor} lowPower={lowPower} />;
}

function GlbJewel({ url, scale }: { url: string; scale: number }) {
  // Second argument `true` enables the Draco decoder (served from Google's CDN by drei).
  const { scene } = useGLTF(url, true);
  const clone = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={clone} scale={scale} />;
}

/* ------------------------------------------------------------------ */
/* Procedural geometry                                                 */
/* ------------------------------------------------------------------ */

/** Round-brilliant style gem: a lathe profile with flat-shaded facets. */
function createBrilliantGeometry(segments = 16) {
  const profile = [
    new THREE.Vector2(0.001, -0.62), // culet
    new THREE.Vector2(0.2, -0.42),
    new THREE.Vector2(0.4, -0.18), // lower girdle facets
    new THREE.Vector2(0.55, -0.02), // girdle
    new THREE.Vector2(0.55, 0.03),
    new THREE.Vector2(0.45, 0.14), // crown
    new THREE.Vector2(0.31, 0.24), // table edge
    new THREE.Vector2(0.001, 0.24), // table centre
  ];
  const lathe = new THREE.LatheGeometry(profile, segments);
  const faceted = lathe.toNonIndexed();
  faceted.computeVertexNormals();
  lathe.dispose();
  return faceted;
}

/** A single claw prong as a curved tube from the band up over the gem crown. */
function createProngGeometry(angle: number) {
  const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
  const at = (r: number, y: number) => new THREE.Vector3(dir.x * r, y, dir.z * r);
  const curve = new THREE.CatmullRomCurve3([at(0.09, 1.07), at(0.2, 1.3), at(0.3, 1.52), at(0.25, 1.66)]);
  return new THREE.TubeGeometry(curve, 24, 0.022, 8, false);
}

function ProceduralRing({ metalColor, lowPower }: { metalColor: string; lowPower: boolean }) {
  // What the stone "sees" through itself: a soft studio grey keeps it bright and white on a dark stage.
  const gemBackdrop = useMemo(() => new THREE.Color("#CFC9BF"), []);
  const gemGeometry = useMemo(() => createBrilliantGeometry(16), []);
  const prongs = useMemo(
    () => Array.from({ length: 6 }, (_, i) => createProngGeometry((i / 6) * Math.PI * 2 + Math.PI / 6)),
    [],
  );
  const accentGeometry = useMemo(() => {
    const g = new THREE.OctahedronGeometry(0.04, 0);
    g.scale(1, 0.7, 1);
    return g;
  }, []);

  // Pavé accents along both shoulders of the band.
  const accents = useMemo(() => {
    const out: { position: [number, number, number]; rotation: [number, number, number] }[] = [];
    const radius = 1.0 + 0.1;
    for (const side of [-1, 1]) {
      for (let k = 0; k < 5; k++) {
        const theta = Math.PI / 2 + side * (0.24 + k * 0.1);
        for (const z of [-0.055, 0.055]) {
          out.push({
            position: [Math.cos(theta) * radius, Math.sin(theta) * radius, z],
            rotation: [0, 0, theta - Math.PI / 2],
          });
        }
      }
    }
    return out;
  }, []);

  return (
    <group>
      {/* Band: a torus flattened into a comfort-fit D-profile. */}
      <mesh scale={[1, 1, 1.45]} castShadow>
        <torusGeometry args={[1, 0.1, 40, 160]} />
        <meshPhysicalMaterial
          color={metalColor}
          metalness={1}
          roughness={0.26}
          anisotropy={0.85}
          anisotropyRotation={Math.PI / 2}
          clearcoat={0.35}
          clearcoatRoughness={0.18}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* Inner polished line, catching a thin specular highlight. */}
      <mesh scale={[1, 1, 1.45]}>
        <torusGeometry args={[0.905, 0.012, 8, 160]} />
        <meshStandardMaterial color="#F6E3A6" metalness={1} roughness={0.08} envMapIntensity={1.8} />
      </mesh>

      {/* Bezel collar where the prongs meet the band. */}
      <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.12, 0.035, 16, 48]} />
        <meshStandardMaterial color={metalColor} metalness={1} roughness={0.18} envMapIntensity={1.5} />
      </mesh>

      {/* Cathedral prongs. */}
      {prongs.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial color={metalColor} metalness={1} roughness={0.15} envMapIntensity={1.6} />
        </mesh>
      ))}

      {/* Centre stone with real refraction. */}
      <mesh geometry={gemGeometry} position={[0, 1.52, 0]} scale={0.5}>
        {/* One transmission pass (no backside pass) at a modest buffer size keeps the gem cheap. */}
        <MeshTransmissionMaterial
          samples={lowPower ? 2 : 4}
          resolution={lowPower ? 128 : 256}
          transmission={1}
          thickness={0.55}
          roughness={0}
          ior={2.42}
          chromaticAberration={lowPower ? 0 : 0.06}
          anisotropicBlur={0}
          distortion={0}
          clearcoat={1}
          attenuationDistance={2.4}
          attenuationColor="#ffffff"
          color="#ffffff"
          background={gemBackdrop}
        />
      </mesh>

      {/* Shoulder pavé. */}
      {accents.map((a, i) => (
        <mesh key={i} geometry={accentGeometry} position={a.position} rotation={a.rotation}>
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0.1}
            roughness={0.02}
            clearcoat={1}
            iridescence={0.4}
            iridescenceIOR={1.8}
            envMapIntensity={2.5}
          />
        </mesh>
      ))}
    </group>
  );
}
