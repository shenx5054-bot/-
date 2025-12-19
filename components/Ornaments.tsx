
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_CONFIG, COLORS } from '../constants';
import { getRandomConical, getRandomSpherical } from '../utils/math';
import { TreeState, OrnamentData } from '../types';

interface OrnamentsProps {
  state: TreeState;
}

const Ornaments: React.FC<OrnamentsProps> = ({ state }) => {
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const ornaments = useMemo(() => {
    const data: OrnamentData[] = [];
    for (let i = 0; i < TREE_CONFIG.ORNAMENT_COUNT; i++) {
      const typeRoll = Math.random();
      let type: OrnamentData['type'] = 'ball';
      let weight = 1.0;
      let color = COLORS.GOLD_LUXE;

      if (typeRoll > 0.85) {
        type = 'gift';
        weight = 0.4; // Heavy, lags behind
        color = i % 2 === 0 ? COLORS.RUBY_RED : COLORS.EMERALD_LIGHT;
      } else if (typeRoll < 0.2) {
        type = 'light';
        weight = 1.8; // Light, moves fast
        color = COLORS.GOLD_BRIGHT;
      } else {
        color = i % 3 === 0 ? COLORS.GOLD_LUXE : (i % 3 === 1 ? COLORS.RUBY_RED : COLORS.EMERALD_LIGHT);
      }

      data.push({
        chaosPos: getRandomSpherical(TREE_CONFIG.CHAOS_RADIUS),
        targetPos: getRandomConical(TREE_CONFIG.HEIGHT * 0.95, TREE_CONFIG.BASE_WIDTH * 0.9),
        weight,
        color,
        type
      });
    }
    return data;
  }, []);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const progressRef = useRef(new Float32Array(TREE_CONFIG.ORNAMENT_COUNT).fill(state === TreeState.FORMED ? 1.0 : 0.0));

  useFrame(() => {
    if (!meshRef.current) return;

    const targetVal = state === TreeState.FORMED ? 1.0 : 0.0;

    ornaments.forEach((orn, i) => {
      // Individual progress per ornament based on weight
      progressRef.current[i] = THREE.MathUtils.lerp(
        progressRef.current[i],
        targetVal,
        0.02 * orn.weight
      );

      const p = progressRef.current[i];
      const x = THREE.MathUtils.lerp(orn.chaosPos[0], orn.targetPos[0], p);
      const y = THREE.MathUtils.lerp(orn.chaosPos[1], orn.targetPos[1], p);
      const z = THREE.MathUtils.lerp(orn.chaosPos[2], orn.targetPos[2], p);

      dummy.position.set(x, y, z);
      
      if (orn.type === 'gift') {
        dummy.scale.setScalar(0.4);
        dummy.rotation.set(p * Math.PI, p * Math.PI, 0);
      } else if (orn.type === 'light') {
        dummy.scale.setScalar(0.15 + Math.sin(Date.now() * 0.005 + i) * 0.05);
      } else {
        dummy.scale.setScalar(0.25);
      }
      
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, new THREE.Color(orn.color));
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, TREE_CONFIG.ORNAMENT_COUNT]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshStandardMaterial metalness={0.9} roughness={0.1} />
      </instancedMesh>
    </group>
  );
};

export default Ornaments;
