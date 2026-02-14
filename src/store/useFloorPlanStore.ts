import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type PresetName = 'Small apartment' | 'House' | 'Office';

export type Room = {
  id: string;
  name: string;
  width: number;
  length: number;
  x: number;
  z: number;
  color: string;
};

export type FloorLevel = {
  id: string;
  name: string;
  floorWidth: number;
  floorLength: number;
  floorColor: string;
  wallHeight: number;
  wallThickness: number;
  wallColor: string;
  rooms: Room[];
};

type FloorPlanState = {
  floors: FloorLevel[];
  activeFloorId: string;
  setActiveFloor: (id: string) => void;
  addFloor: () => void;
  removeFloor: (id: string) => void;
  renameFloor: (id: string, name: string) => void;
  setFloorWidth: (value: number) => void;
  setFloorLength: (value: number) => void;
  setFloorColor: (value: string) => void;
  setWallHeight: (value: number) => void;
  setWallThickness: (value: number) => void;
  setWallColor: (value: string) => void;
  addRoom: () => void;
  removeRoom: (id: string) => void;
  updateRoom: (id: string, updates: Partial<Omit<Room, 'id'>>) => void;
  applyPreset: (preset: PresetName) => void;
  reset: () => void;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const makeId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

const clampRoomWithinFloor = (room: Room, floor: FloorLevel): Room => {
  const width = clamp(room.width, 1.5, Math.max(1.5, floor.floorWidth - 0.5));
  const length = clamp(room.length, 1.5, Math.max(1.5, floor.floorLength - 0.5));
  const minX = -floor.floorWidth / 2 + width / 2;
  const maxX = floor.floorWidth / 2 - width / 2;
  const minZ = -floor.floorLength / 2 + length / 2;
  const maxZ = floor.floorLength / 2 - length / 2;

  return {
    ...room,
    width,
    length,
    x: clamp(room.x, minX, maxX),
    z: clamp(room.z, minZ, maxZ),
  };
};

const normalizeRooms = (floor: FloorLevel): FloorLevel => ({
  ...floor,
  rooms: floor.rooms.map((room) => clampRoomWithinFloor(room, floor)),
});

const createRoomAt = (index: number, floor: FloorLevel): Room => {
  const columns = Math.max(1, Math.ceil(Math.sqrt(index + 1)));
  const rows = Math.max(1, Math.ceil((index + 1) / columns));
  const cellWidth = floor.floorWidth / columns;
  const cellLength = floor.floorLength / rows;

  const width = clamp(cellWidth * 0.72, 1.5, Math.max(1.5, floor.floorWidth - 0.5));
  const length = clamp(cellLength * 0.72, 1.5, Math.max(1.5, floor.floorLength - 0.5));
  const col = index % columns;
  const row = Math.floor(index / columns);

  return {
    id: makeId('room'),
    name: `Room ${index + 1}`,
    width,
    length,
    x: -floor.floorWidth / 2 + cellWidth * (col + 0.5),
    z: -floor.floorLength / 2 + cellLength * (row + 0.5),
    color: '#38bdf8',
  };
};

const createFloor = (name: string, roomCount: number): FloorLevel => {
  const floor: FloorLevel = {
    id: makeId('floor'),
    name,
    floorWidth: 16,
    floorLength: 12,
    floorColor: '#1e293b',
    wallHeight: 3.2,
    wallThickness: 0.3,
    wallColor: '#334155',
    rooms: [],
  };
  floor.rooms = Array.from({ length: roomCount }, (_, index) => createRoomAt(index, floor));
  return normalizeRooms(floor);
};

const createConfiguredFloor = (
  name: string,
  roomCount: number,
  overrides: Partial<Pick<FloorLevel, 'floorWidth' | 'floorLength' | 'floorColor' | 'wallHeight' | 'wallThickness' | 'wallColor'>>,
): FloorLevel => {
  const base: FloorLevel = {
    ...createFloor(name, 0),
    ...overrides,
    rooms: [],
  };
  base.rooms = Array.from({ length: roomCount }, (_, index) => createRoomAt(index, base));
  return normalizeRooms(base);
};

const withUpdatedActiveFloor = (state: FloorPlanState, updater: (floor: FloorLevel) => FloorLevel) => ({
  floors: state.floors.map((floor) => (floor.id === state.activeFloorId ? updater(floor) : floor)),
});

const presetFloors: Record<PresetName, FloorLevel> = {
  'Small apartment': createConfiguredFloor('Apartment Floor', 3, {
    floorWidth: 12,
    floorLength: 8,
    floorColor: '#1f2937',
    wallHeight: 2.8,
    wallThickness: 0.25,
    wallColor: '#475569',
  }),
  House: createConfiguredFloor('House Floor', 4, {
    floorWidth: 18,
    floorLength: 14,
    floorColor: '#1e293b',
    wallHeight: 3.2,
    wallThickness: 0.3,
    wallColor: '#334155',
  }),
  Office: createConfiguredFloor('Office Floor', 6, {
    floorWidth: 24,
    floorLength: 16,
    floorColor: '#0f172a',
    wallHeight: 3.6,
    wallThickness: 0.35,
    wallColor: '#475569',
  }),
};

const createInitialState = (): Pick<FloorPlanState, 'floors' | 'activeFloorId'> => {
  const firstFloor = createFloor('Floor 1', 3);
  return {
    floors: [firstFloor],
    activeFloorId: firstFloor.id,
  };
};

export const getActiveFloor = (state: Pick<FloorPlanState, 'floors' | 'activeFloorId'>): FloorLevel => {
  return state.floors.find((floor) => floor.id === state.activeFloorId) ?? state.floors[0];
};

export const useFloorPlanStore = create<FloorPlanState>()(
  persist(
    (set) => ({
      ...createInitialState(),
      setActiveFloor: (id) =>
        set((state) => ({
          activeFloorId: state.floors.some((floor) => floor.id === id) ? id : state.activeFloorId,
        })),
      addFloor: () =>
        set((state) => {
          const newFloor = createFloor(`Floor ${state.floors.length + 1}`, 2);
          return {
            floors: [...state.floors, newFloor],
            activeFloorId: newFloor.id,
          };
        }),
      removeFloor: (id) =>
        set((state) => {
          if (state.floors.length === 1) {
            return state;
          }

          const floors = state.floors.filter((floor) => floor.id !== id);
          const activeFloorId = state.activeFloorId === id ? floors[0].id : state.activeFloorId;
          return { floors, activeFloorId };
        }),
      renameFloor: (id, name) =>
        set((state) => ({
          floors: state.floors.map((floor) => (floor.id === id ? { ...floor, name } : floor)),
        })),
      setFloorWidth: (floorWidth) =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) =>
            normalizeRooms({
              ...floor,
              floorWidth,
            }),
          ),
        ),
      setFloorLength: (floorLength) =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) =>
            normalizeRooms({
              ...floor,
              floorLength,
            }),
          ),
        ),
      setFloorColor: (floorColor) => set((state) => withUpdatedActiveFloor(state, (floor) => ({ ...floor, floorColor }))),
      setWallHeight: (wallHeight) => set((state) => withUpdatedActiveFloor(state, (floor) => ({ ...floor, wallHeight }))),
      setWallThickness: (wallThickness) =>
        set((state) => withUpdatedActiveFloor(state, (floor) => ({ ...floor, wallThickness }))),
      setWallColor: (wallColor) => set((state) => withUpdatedActiveFloor(state, (floor) => ({ ...floor, wallColor }))),
      addRoom: () =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) => ({
            ...floor,
            rooms: [...floor.rooms, createRoomAt(floor.rooms.length, floor)],
          })),
        ),
      removeRoom: (id) =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) => ({
            ...floor,
            rooms: floor.rooms.filter((room) => room.id !== id),
          })),
        ),
      updateRoom: (id, updates) =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) => ({
            ...floor,
            rooms: floor.rooms.map((room) => {
              if (room.id !== id) {
                return room;
              }
              return clampRoomWithinFloor({ ...room, ...updates }, floor);
            }),
          })),
        ),
      applyPreset: (preset) =>
        set((state) =>
          withUpdatedActiveFloor(state, (floor) => {
            const presetFloor = presetFloors[preset];
            const nextFloor: FloorLevel = {
              ...floor,
              floorWidth: presetFloor.floorWidth,
              floorLength: presetFloor.floorLength,
              floorColor: presetFloor.floorColor,
              wallHeight: presetFloor.wallHeight,
              wallThickness: presetFloor.wallThickness,
              wallColor: presetFloor.wallColor,
              rooms: presetFloor.rooms.map((room, index) => ({
                ...room,
                id: makeId(`room-${index + 1}`),
              })),
            };
            return normalizeRooms(nextFloor);
          }),
        ),
      reset: () => set(createInitialState()),
    }),
    {
      name: 'floorcraft3d-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        floors: state.floors,
        activeFloorId: state.activeFloorId,
      }),
    },
  ),
);
