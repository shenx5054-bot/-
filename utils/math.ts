
import { TREE_CONFIG } from '../constants';

export const getRandomSpherical = (radius: number): [number, number, number] => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = radius * Math.cbrt(Math.random());
  return [
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta) + 4, // Center it slightly higher
    r * Math.cos(phi)
  ];
};

export const getRandomConical = (height: number, baseWidth: number): [number, number, number] => {
  const h = Math.random() * height;
  const r = (baseWidth * (height - h)) / height;
  const theta = Math.random() * 2 * Math.PI;
  // Add some internal jitter for volume
  const jitterRadius = Math.random() * r;
  return [
    jitterRadius * Math.cos(theta),
    h - 2, // Offset tree bottom
    jitterRadius * Math.sin(theta)
  ];
};
