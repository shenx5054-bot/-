
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_CONFIG } from '../constants';
import { getRandomConical, getRandomSpherical } from '../utils/math';
import { TreeState, PolaroidData } from '../types';

interface PolaroidsProps {
  state: TreeState;
}

const Polaroid: React.FC<{ data: PolaroidData; treeState: TreeState }> = ({ data, treeState }) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(treeState === TreeState.FORMED ? 1.0 : 0.0);
  const texture = useMemo(() => new THREE.TextureLoader().load(data.imageUrl), [data.imageUrl]);

  useFrame(() => {
    if (!groupRef.current) return;
    const targetVal = treeState === TreeState.FORMED ? 1.0 : 0.0;
    progressRef.current = THREE.MathUtils.lerp(progressRef.current, targetVal, 0.025);
    
    const p = progressRef.current;
    groupRef.current.position.set(
      THREE.MathUtils.lerp(data.chaosPos[0], data.targetPos[0], p),
      THREE.MathUtils.lerp(data.chaosPos[1], data.targetPos[1], p),
      THREE.MathUtils.lerp(data.chaosPos[2], data.targetPos[2], p)
    );
    
    groupRef.current.rotation.set(
      THREE.MathUtils.lerp(data.rotation[0] + Math.PI, data.rotation[0], p),
      THREE.MathUtils.lerp(data.rotation[1] + Math.PI, data.rotation[1], p),
      THREE.MathUtils.lerp(data.rotation[2], data.rotation[2], p)
    );
  });

  return (
    <group ref={groupRef}>
      {/* Frame */}
      <mesh position={[0, 0, -0.01]}>
        <planeGeometry args={[1.2, 1.5]} />
        <meshStandardMaterial color="#f0f0f0" roughness={0.8} />
      </mesh>
      {/* Photo */}
      <mesh position={[0, 0.1, 0]}>
        <planeGeometry args={[1.0, 1.0]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      {/* Label Area */}
      <mesh position={[0, -0.55, 0]}>
        <planeGeometry args={[1.0, 0.2]} />
        <meshStandardMaterial color="#e0e0e0" transparent opacity={0.5} />
      </mesh>
    </group>
  );
};

const Polaroids: React.FC<PolaroidsProps> = ({ state }) => {
  const data = useMemo(() => {
    const list: PolaroidData[] = [];
    for (let i = 0; i < TREE_CONFIG.POLAROID_COUNT; i++) {
      list.push({
        chaosPos: getRandomSpherical(TREE_CONFIG.CHAOS_RADIUS),
        targetPos: getRandomConical(TREE_CONFIG.HEIGHT * 0.8, TREE_CONFIG.BASE_WIDTH * 0.7),
        rotation: [0, (Math.random() - 0.5) * 1, (Math.random() - 0.5) * 0.5],
        imageUrl: `https://picsum.photos/seed/${i + 100}/400/400`,
      });
    }
    return list;
  }, []);

  return (
    <group>
      {data.map((item, idx) => (
        <Polaroid key={idx} data={item} treeState={state} />
      ))}
    </group>
  );
};

export default Polaroids;
