import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Sky, Cloud, Stars, Float } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise, DepthOfField } from '@react-three/postprocessing';

const Tree = ({ position, scale = 1 }: { position: [number, number, number], scale?: number }) => {
  // eslint-disable-next-line react-hooks/purity
  const trunkHeight = useMemo(() => (2 + Math.random() * 1.5) * scale, [scale]);
  const trunkRadius = 0.2 * scale;
  // eslint-disable-next-line react-hooks/purity
  const rotation = useMemo(() => Math.random() * Math.PI * 2, []);

  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Trunk */}
      <mesh position={[0, trunkHeight / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[trunkRadius * 0.7, trunkRadius, trunkHeight, 8]} />
        <meshStandardMaterial color="#4d2902" roughness={0.9} />
      </mesh>

      {/* Foliage */}
      <group position={[0, trunkHeight, 0]}>
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.2}>
          <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
            <sphereGeometry args={[1 * scale, 12, 12]} />
            <meshStandardMaterial color="#2d5a27" roughness={0.8} />
          </mesh>
          <mesh position={[0.5, -0.2, 0.5]} castShadow receiveShadow>
            <sphereGeometry args={[0.7 * scale, 10, 10]} />
            <meshStandardMaterial color="#3a6b35" roughness={0.8} />
          </mesh>
          <mesh position={[-0.5, 0.1, -0.3]} castShadow receiveShadow>
            <sphereGeometry args={[0.8 * scale, 10, 10]} />
            <meshStandardMaterial color="#1e4d1a" roughness={0.8} />
          </mesh>
          <mesh position={[0.2, 0.8, -0.4]} castShadow receiveShadow>
            <sphereGeometry args={[0.6 * scale, 8, 8]} />
            <meshStandardMaterial color="#387a32" roughness={0.8} />
          </mesh>
        </Float>
      </group>
    </group>
  );
};

const Forest = ({ count = 100 }: { count?: number }) => {
  const trees = useMemo(() => {
    return Array.from({ length: count }).map(() => ({
      position: [
        // eslint-disable-next-line react-hooks/purity
        (Math.random() - 0.5) * 80,
        0,
        // eslint-disable-next-line react-hooks/purity
        (Math.random() - 0.5) * 80
      ] as [number, number, number],
      // eslint-disable-next-line react-hooks/purity
      scale: 0.5 + Math.random() * 1.5,
    }));
  }, [count]);

  return (
    <>
      {trees.map((props, i) => (
        <Tree key={i} {...props} />
      ))}
    </>
  );
};

const ForestScene = () => {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[30, 20, 30]} />
        <OrbitControls maxPolarAngle={Math.PI / 2.1} makeDefault />

        <fog attach="fog" args={['#253a1a', 10, 80]} />

        <ambientLight intensity={0.2} />
        <directionalLight
          position={[50, 50, 25]}
          intensity={2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-50}
          shadow-camera-right={50}
          shadow-camera-top={50}
          shadow-camera-bottom={-50}
        />

        <Sky sunPosition={[50, 50, 25]} turbidity={0.1} rayleigh={0.5} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

        <Cloud opacity={0.5} speed={0.4} bounds={[10, 1.5, 10]} position={[-20, 10, -10]} />
        <Cloud opacity={0.5} speed={0.4} bounds={[10, 1.5, 10]} position={[20, 15, 10]} />

        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#1a2b0a" roughness={1} />
        </mesh>

        <Forest count={150} />

        <EffectComposer>
          <Bloom luminanceThreshold={1} luminanceSmoothing={0.9} height={300} />
          <Noise opacity={0.05} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
          <DepthOfField focusDistance={0} focalLength={0.02} bokehScale={2} height={480} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};

export default ForestScene;
