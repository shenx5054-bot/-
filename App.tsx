
import React, { useState, Suspense, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Float, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette } from '@react-three/postprocessing';
import Foliage from './components/Foliage';
import Ornaments from './components/Ornaments';
import Polaroids from './components/Polaroids';
import HandDetector from './components/HandDetector';
import { TreeState, GestureData } from './types';
import { COLORS } from './constants';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeState>(TreeState.FORMED);
  const [gesture, setGesture] = useState<GestureData>({ isOpen: true, position: { x: 0, y: 0 } });

  const handleGesture = useCallback((data: GestureData) => {
    setGesture(data);
    setTreeState(data.isOpen ? TreeState.CHAOS : TreeState.FORMED);
  }, []);

  return (
    <div className="w-full h-screen relative bg-[#011a10] select-none overflow-hidden">
      {/* UI Header */}
      <header className="absolute top-0 left-0 w-full p-8 z-10 flex flex-col items-center pointer-events-none">
        <h1 className="font-cinzel text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFD700] to-[#D4AF37] drop-shadow-2xl tracking-widest text-center">
          GRAND LUXURY
        </h1>
        <p className="font-cinzel text-emerald-400/80 text-sm md:text-lg tracking-[0.3em] mt-2 text-center uppercase">
          Interactive Christmas Experience
        </p>
      </header>

      {/* Main Experience Canvas */}
      <Canvas shadows gl={{ antialias: true, stencil: false, depth: true }}>
        <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={45} />
        
        {/* Dynamic camera movement based on hand position */}
        <OrbitControls 
          enablePan={false} 
          enableZoom={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.8}
        />

        <color attach="background" args={[COLORS.BACKGROUND]} />
        
        <Suspense fallback={null}>
          <group position={[gesture.position.x * 2, gesture.position.y * 2, 0]}>
            <Foliage state={treeState} />
            <Ornaments state={treeState} />
            <Polaroids state={treeState} />
            
            {/* Base/Trunk when formed */}
            {treeState === TreeState.FORMED && (
              <mesh position={[0, -2.5, 0]} rotation={[0, 0, 0]}>
                <cylinderGeometry args={[0.5, 0.8, 1, 32]} />
                <meshStandardMaterial color="#2d1b0d" roughness={1} />
              </mesh>
            )}
          </group>

          {/* Golden star on top */}
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh position={[0, 10, 0]} visible={treeState === TreeState.FORMED}>
              <octahedronGeometry args={[0.6, 0]} />
              <meshStandardMaterial 
                color={COLORS.GOLD_BRIGHT} 
                emissive={COLORS.GOLD_BRIGHT} 
                emissiveIntensity={2} 
              />
              <pointLight color={COLORS.GOLD_BRIGHT} intensity={5} distance={10} />
            </mesh>
          </Float>

          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <Environment preset="lobby" />
          <ambientLight intensity={0.2} />
          <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={1} color={COLORS.GOLD_LUXE} />
        </Suspense>

        {/* Cinematic Postprocessing */}
        <EffectComposer disableNormalPass>
          <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.4} 
          />
          <Noise opacity={0.03} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>

      {/* Hand Gesture Input */}
      <HandDetector onGesture={handleGesture} />

      {/* Interaction Instruction Overlay */}
      <div className="absolute bottom-8 right-8 z-10 text-right pointer-events-none">
        <div className="font-cinzel text-gold-500/90 text-xs tracking-widest uppercase mb-1">Status</div>
        <div className={`text-4xl font-black ${treeState === TreeState.FORMED ? 'text-emerald-400' : 'text-gold-500 animate-pulse'}`}>
          {treeState === TreeState.FORMED ? 'STRUCTURAL ELEGANCE' : 'CHAOTIC BRILLIANCE'}
        </div>
        <p className="text-white/40 text-[10px] mt-2 max-w-[200px] leading-relaxed">
          {treeState === TreeState.FORMED 
            ? "Your fist anchors the holiday spirit. Open your hand to release the magic." 
            : "The tree disperses into pure energy. Move your hand to view the constellation."}
        </p>
      </div>

      {/* Decorative Border */}
      <div className="absolute inset-0 border-[20px] border-emerald-950/20 pointer-events-none" />
      <div className="absolute inset-0 border-[1px] border-gold-500/20 m-4 pointer-events-none" />
    </div>
  );
};

export default App;
