import { Text } from '@react-three/drei';
import type { Room as RoomType } from '../store/useFloorPlanStore';

type RoomProps = {
  room: RoomType;
};

export function Room({ room }: RoomProps) {
  return (
    <group position={[room.x, 0, room.z]}>
      <mesh castShadow receiveShadow position={[0, 0.075, 0]}>
        <boxGeometry args={[room.width, 0.15, room.length]} />
        <meshStandardMaterial color={room.color} roughness={0.8} metalness={0.05} />
      </mesh>
      <Text
        position={[0, 0.22, 0]}
        fontSize={0.35}
        maxWidth={Math.max(room.width - 0.4, 1)}
        color="#e2e8f0"
        anchorX="center"
        anchorY="middle"
      >
        {room.name}
      </Text>
    </group>
  );
}
