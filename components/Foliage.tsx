
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TREE_CONFIG, COLORS } from '../constants';
import { getRandomConical, getRandomSpherical } from '../utils/math';
import { TreeState } from '../types';

interface FoliageProps {
  state: TreeState;
}

const Foliage: React.FC<FoliageProps> = ({ state }) => {
  const count = TREE_CONFIG.PARTICLE_COUNT;
  const pointsRef = useRef<THREE.Points>(null);

  const [chaosPositions, targetPositions, sizes] = useMemo(() => {
    const cp = new Float32Array(count * 3);
    const tp = new Float32Array(count * 3);
    const s = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      const chaos = getRandomSpherical(TREE_CONFIG.CHAOS_RADIUS);
      const target = getRandomConical(TREE_CONFIG.HEIGHT, TREE_CONFIG.BASE_WIDTH);
      
      cp.set(chaos, i * 3);
      tp.set(target, i * 3);
      s[i] = Math.random() * 2.0 + 0.5;
    }
    return [cp, tp, s];
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: state === TreeState.FORMED ? 1.0 : 0.0 },
    uColorTree: { value: new THREE.Color(COLORS.EMERALD_LIGHT) },
    uColorGold: { value: new THREE.Color(COLORS.GOLD_LUXE) },
  }), []);

  useFrame((stateContext) => {
    if (!pointsRef.current) return;
    const { clock } = stateContext;
    const targetProgress = state === TreeState.FORMED ? 1.0 : 0.0;
    
    // Smooth transition
    uniforms.uProgress.value = THREE.MathUtils.lerp(
      uniforms.uProgress.value,
      targetProgress,
      0.03
    );
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-targetPosition"
          count={count}
          array={targetPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={count}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={`
          attribute vec3 targetPosition;
          attribute float size;
          uniform float uProgress;
          uniform float uTime;
          varying float vHeight;
          varying float vDist;

          void main() {
            // Lerp between positions
            vec3 pos = mix(position, targetPosition, uProgress);
            
            // Add subtle sway
            pos.x += sin(uTime + pos.y) * 0.05 * (1.0 - uProgress);
            pos.z += cos(uTime + pos.x) * 0.05 * (1.0 - uProgress);

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
            
            vHeight = pos.y;
            vDist = length(pos.xz);
          }
        `}
        fragmentShader={`
          uniform vec3 uColorTree;
          uniform vec3 uColorGold;
          uniform float uTime;
          varying float vHeight;
          varying float vDist;

          void main() {
            float dist = distance(gl_PointCoord, vec2(0.5));
            if (dist > 0.5) discard;

            // Gradient color based on height/position
            float mixFactor = smoothstep(-2.0, 10.0, vHeight);
            vec3 color = mix(uColorTree, uColorGold, mixFactor * 0.4);
            
            // Sparkle effect
            float sparkle = pow(abs(sin(uTime * 2.0 + vHeight * 10.0)), 10.0);
            color += uColorGold * sparkle * 0.8;

            float alpha = 1.0 - smoothstep(0.4, 0.5, dist);
            gl_FragColor = vec4(color, alpha * 0.8);
          }
        `}
      />
    </points>
  );
};

export default Foliage;
