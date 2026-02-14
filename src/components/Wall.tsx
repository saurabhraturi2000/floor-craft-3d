import type { ThreeElements } from '@react-three/fiber';

type WallProps = {
  width: number;
  height: number;
  depth: number;
  color: string;
  position: ThreeElements['mesh']['position'];
};

export function Wall({ width, height, depth, color, position }: WallProps) {
  return (
    <mesh castShadow receiveShadow position={position}>
      <boxGeometry args={[width, height, depth]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
  );
}
