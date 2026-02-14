type FloorProps = {
  width: number;
  length: number;
  color: string;
};

export function Floor({ width, length, color }: FloorProps) {
  return (
    <mesh receiveShadow position={[0, -0.05, 0]}>
      <boxGeometry args={[width, 0.1, length]} />
      <meshStandardMaterial color={color} roughness={0.95} metalness={0.05} />
    </mesh>
  );
}
