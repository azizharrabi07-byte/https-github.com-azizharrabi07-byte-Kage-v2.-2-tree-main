import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, BakeShadows, ContactShadows, MeshTransmissionMaterial, Environment } from '@react-three/drei';
import * as THREE from 'three';

function FloatingShards({ count = 15 }) {
  const group = useRef<THREE.Group>(null);
  const shards = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      pos: [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 5 - 2,
      ],
      args: [
        0.2 + Math.random() * 0.8,
        0.5 + Math.random() * 2,
        0.1 + Math.random() * 0.3,
      ],
      rotSpeed: [
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.05,
      ],
      floatSpeed: 0.2 + Math.random() * 0.4,
      floatAmp: 0.5 + Math.random() * 1.5,
    }));
  }, [count]);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.children.forEach((mesh, index) => {
        const data = shards[index];
        mesh.rotation.x += data.rotSpeed[0];
        mesh.rotation.y += data.rotSpeed[1];
        mesh.rotation.z += data.rotSpeed[2];
        mesh.position.y = data.pos[1] + Math.sin(clock.getElapsedTime() * data.floatSpeed + index) * data.floatAmp;
      });
    }
  });

  return (
    <group ref={group}>
      {shards.map((s, i) => (
        <mesh key={i} position={s.pos as [number, number, number]}>
          <icosahedronGeometry args={[s.args[0] as number, 0]} />
          <meshPhongMaterial
             color="#0A0A0F"
             shininess={100}
             specular="#E31E24"
             transparent
             opacity={0.8}
          />
        </mesh>
      ))}
    </group>
  );
}

function Embers({ count = 100 }) {
  const ref = useRef<THREE.Points>(null);
  const [positions, scales] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sca = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
      sca[i] = Math.random();
    }
    return [pos, sca];
  }, [count]);

  useFrame(({ clock }) => {
    if (ref.current) {
      const positions = ref.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] += 0.02 + scales[i] * 0.03; // move up
        if (positions[i * 3 + 1] > 8) {
          positions[i * 3 + 1] = -8;
          positions[i * 3] = (Math.random() - 0.5) * 12;
        }
      }
      ref.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-size" args={[scales, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#E31E24"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

function CorePortal() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = clock.getElapsedTime() * 0.1;
    }
  });
  return (
    <Float floatIntensity={2} speed={1.5} rotationIntensity={0.5}>
      <mesh ref={meshRef} position={[0, 0, -5]}>
        <torusGeometry args={[3, 0.05, 16, 100]} />
        <meshBasicMaterial color="#E31E24" transparent opacity={0.6} />
      </mesh>
      <mesh position={[0, 0, -5.1]}>
        <circleGeometry args={[2.9, 64]} />
        <meshBasicMaterial color="#050508" transparent opacity={0.9} />
      </mesh>
    </Float>
  );
}

export function EnergySphereScene({ isLight }: { isLight?: boolean }) {
  return (
    <div className="absolute inset-0 pointer-events-none bg-[#050508]">
      <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, 1]}>
        <Environment preset="night" />
        <fog attach="fog" args={['#050508', 5, 20]} />
        <ambientLight intensity={isLight ? 1 : 0.2} />
        <spotLight
          position={[0, 10, -5]}
          intensity={30}
          angle={0.5}
          penumbra={1}
          color="#E31E24"
        />
        <pointLight position={[-5, 0, 5]} intensity={1.5} color="#E31E24" />
        <pointLight position={[5, -5, 5]} intensity={0.5} color="#22D3EE" />
        
        <CorePortal />
        <FloatingShards count={isLight ? 4 : 8} />
        <Embers count={isLight ? 10 : 30} />
      </Canvas>
    </div>
  );
}
