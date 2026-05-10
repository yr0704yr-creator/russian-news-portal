"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function EarthSphere() {
  const earthRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (earthRef.current) {
      earthRef.current.rotation.y += 0.002;
    }
  });

  return (
    <mesh ref={earthRef}>
      <sphereGeometry args={[2, 64, 64]} />
      <meshBasicMaterial
        color="#1a1a2e"
        wireframe
        transparent
        opacity={0.3}
      />
    </mesh>
  );
}

function RussiaHighlight() {
  const highlightRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    if (highlightRef.current) {
      highlightRef.current.rotation.y += 0.001;
    }
  });

  const positions = useMemo(() => {
    const pts: number[] = [];
    const lat = 55 + Math.random() * 20 - 10;
    const lon = 37 + Math.random() * 100 - 50;
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = 2.05;

    for (let i = 0; i < 50; i++) {
      const x = r * Math.sin(phi) * Math.cos(theta) + (Math.random() - 0.5) * 0.1;
      const y = r * Math.cos(phi) + (Math.random() - 0.5) * 0.1;
      const z = r * Math.sin(phi) * Math.sin(theta) + (Math.random() - 0.5) * 0.1;
      pts.push(x, y, z);
    }
    return new Float32Array(pts);
  }, []);

  return (
    <Points positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#ff2d55"
        size={0.05}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function ParticleField() {
  const ref = useRef<THREE.Points>(null);
  const count = 2000;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    return arr;
  }, []);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.02;
      ref.current.rotation.x = state.clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#00d4ff"
        size={0.02}
        sizeAttenuation={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

function DataFlowLines() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.05;
    }
  });

  const lines = useMemo(() => {
    const lineData: { start: THREE.Vector3; end: THREE.Vector3 }[] = [];
    for (let i = 0; i < 20; i++) {
      const start = new THREE.Vector3(
        Math.random() * 4 - 2,
        Math.random() * 4 - 2,
        Math.random() * 4 - 2
      );
      const end = new THREE.Vector3(
        Math.random() * 4 - 2,
        Math.random() * 4 - 2,
        Math.random() * 4 - 2
      );
      lineData.push({ start, end });
    }
    return lineData;
  }, []);

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([...line.start.toArray(), ...line.end.toArray()])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial color="#ff2d55" transparent opacity={0.3} />
        </line>
      ))}
    </group>
  );
}

export default function Globe() {
  return (
    <div className="absolute inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <EarthSphere />
        <RussiaHighlight />
        <ParticleField />
        <DataFlowLines />
      </Canvas>
    </div>
  );
}