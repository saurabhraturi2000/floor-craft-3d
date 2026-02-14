import { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Floor } from './Floor';
import { Room } from './Room';
import { Wall } from './Wall';
import { getActiveFloor, useFloorPlanStore } from '../store/useFloorPlanStore';

export function Scene() {
  const activeFloor = useFloorPlanStore((state) => getActiveFloor(state));
  const { floorWidth, floorLength, floorColor, wallHeight, wallThickness, wallColor, rooms } = activeFloor;

  const walls = useMemo(
    () => [
      {
        width: floorWidth + wallThickness * 2,
        height: wallHeight,
        depth: wallThickness,
        position: [0, wallHeight / 2, floorLength / 2 + wallThickness / 2] as [number, number, number],
      },
      {
        width: floorWidth + wallThickness * 2,
        height: wallHeight,
        depth: wallThickness,
        position: [0, wallHeight / 2, -floorLength / 2 - wallThickness / 2] as [number, number, number],
      },
      {
        width: wallThickness,
        height: wallHeight,
        depth: floorLength,
        position: [floorWidth / 2 + wallThickness / 2, wallHeight / 2, 0] as [number, number, number],
      },
      {
        width: wallThickness,
        height: wallHeight,
        depth: floorLength,
        position: [-floorWidth / 2 - wallThickness / 2, wallHeight / 2, 0] as [number, number, number],
      },
    ],
    [floorLength, floorWidth, wallHeight, wallThickness],
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [14, 12, 14], fov: 45, near: 0.1, far: 200 }}
      className="h-full w-full"
    >
      <color attach="background" args={['#0b1220']} />
      <ambientLight intensity={0.38} />
      <directionalLight
        castShadow
        intensity={0.95}
        position={[14, 20, 10]}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
      />

      <Floor width={floorWidth} length={floorLength} color={floorColor} />
      {walls.map((wall, index) => (
        <Wall
          key={index}
          width={wall.width}
          height={wall.height}
          depth={wall.depth}
          position={wall.position}
          color={wallColor}
        />
      ))}

      {rooms.map((room) => (
        <Room key={room.id} room={room} />
      ))}

      <gridHelper args={[60, 60, '#475569', '#1e293b']} />
      <axesHelper args={[5]} />
      <OrbitControls makeDefault enableDamping dampingFactor={0.08} />
    </Canvas>
  );
}
