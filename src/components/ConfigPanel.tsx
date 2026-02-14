import type { ChangeEvent, ReactNode } from 'react';
import { getActiveFloor, useFloorPlanStore, type PresetName, type Room } from '../store/useFloorPlanStore';

const presets: PresetName[] = ['Small apartment', 'House', 'Office'];

type SliderFieldProps = {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
};

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

type SectionProps = {
  title: string;
  children: ReactNode;
};

function Section({ title, children }: SectionProps) {
  return (
    <section className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-4 shadow-sm backdrop-blur">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.08em] text-slate-400">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function SliderField({ label, min, max, step = 0.1, value, onChange }: SliderFieldProps) {
  const onValueChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(Number(event.target.value));
  };

  return (
    <label className="block">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-sm text-slate-200">{label}</span>
        <span className="text-xs font-medium text-slate-400">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onValueChange}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-700 accent-cyan-500"
      />
    </label>
  );
}

function TextField({ label, value, onChange }: TextFieldProps) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-slate-200">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-500 transition focus:ring-2"
      />
    </label>
  );
}

function ColorField({ label, value, onChange }: ColorFieldProps) {
  return (
    <label className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-800 px-3 py-2">
      <span className="text-sm text-slate-200">{label}</span>
      <input
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-12 cursor-pointer rounded-md border-0 bg-transparent p-0"
      />
    </label>
  );
}

function RoomEditor({ room, index, floorWidth, floorLength }: { room: Room; index: number; floorWidth: number; floorLength: number }) {
  const updateRoom = useFloorPlanStore((state) => state.updateRoom);
  const removeRoom = useFloorPlanStore((state) => state.removeRoom);
  const maxWidth = Math.max(1.5, floorWidth - 0.5);
  const maxLength = Math.max(1.5, floorLength - 0.5);
  const xMin = -floorWidth / 2 + room.width / 2;
  const xMax = floorWidth / 2 - room.width / 2;
  const zMin = -floorLength / 2 + room.length / 2;
  const zMax = floorLength / 2 - room.length / 2;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-slate-200">Room {index + 1}</h3>
        <button
          type="button"
          onClick={() => removeRoom(room.id)}
          className="rounded-lg border border-rose-500/50 px-2 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
        >
          Remove
        </button>
      </div>
      <div className="space-y-3">
        <TextField label="Room Name" value={room.name} onChange={(value) => updateRoom(room.id, { name: value })} />
        <SliderField label="Width" min={1.5} max={maxWidth} step={0.1} value={room.width} onChange={(value) => updateRoom(room.id, { width: value })} />
        <SliderField
          label="Length"
          min={1.5}
          max={maxLength}
          step={0.1}
          value={room.length}
          onChange={(value) => updateRoom(room.id, { length: value })}
        />
        <SliderField label="Position X" min={xMin} max={xMax} step={0.1} value={room.x} onChange={(value) => updateRoom(room.id, { x: value })} />
        <SliderField label="Position Z" min={zMin} max={zMax} step={0.1} value={room.z} onChange={(value) => updateRoom(room.id, { z: value })} />
        <ColorField label="Room Color" value={room.color} onChange={(value) => updateRoom(room.id, { color: value })} />
      </div>
    </div>
  );
}

export function ConfigPanel() {
  const floors = useFloorPlanStore((state) => state.floors);
  const activeFloor = useFloorPlanStore((state) => getActiveFloor(state));
  const {
    setActiveFloor,
    addFloor,
    removeFloor,
    renameFloor,
    setFloorWidth,
    setFloorLength,
    setFloorColor,
    setWallHeight,
    setWallThickness,
    setWallColor,
    addRoom,
    applyPreset,
    reset,
  } = useFloorPlanStore();

  return (
    <aside className="h-full overflow-y-auto p-4 md:p-6">
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-slate-100">FloorCraft 3D</h1>
        <p className="text-sm text-slate-400">Design rooms across multiple floors. Saved automatically.</p>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => applyPreset(preset)}
            className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500 hover:text-cyan-300"
          >
            {preset}
          </button>
        ))}
        <button
          type="button"
          onClick={reset}
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
        >
          Reset Project
        </button>
      </div>

      <div className="space-y-4">
        <Section title="Floor Switcher">
          <label className="block">
            <span className="mb-1 block text-sm text-slate-200">Active Floor</span>
            <select
              value={activeFloor.id}
              onChange={(event) => setActiveFloor(event.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-100 outline-none ring-cyan-500 transition focus:ring-2"
            >
              {floors.map((floor) => (
                <option key={floor.id} value={floor.id}>
                  {floor.name || 'Untitled Floor'}
                </option>
              ))}
            </select>
          </label>
          <TextField
            label="Floor Name"
            value={activeFloor.name}
            onChange={(value) => renameFloor(activeFloor.id, value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={addFloor}
              className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              Add Floor
            </button>
            <button
              type="button"
              onClick={() => removeFloor(activeFloor.id)}
              className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={floors.length === 1}
            >
              Delete Floor
            </button>
          </div>
        </Section>

        <Section title="Floor Settings">
          <SliderField label="Floor Width" min={6} max={40} step={0.5} value={activeFloor.floorWidth} onChange={setFloorWidth} />
          <SliderField label="Floor Length" min={6} max={40} step={0.5} value={activeFloor.floorLength} onChange={setFloorLength} />
          <ColorField label="Floor Color" value={activeFloor.floorColor} onChange={setFloorColor} />
        </Section>

        <Section title="Wall Settings">
          <SliderField label="Wall Height" min={2} max={6} step={0.1} value={activeFloor.wallHeight} onChange={setWallHeight} />
          <SliderField label="Wall Thickness" min={0.1} max={0.8} step={0.05} value={activeFloor.wallThickness} onChange={setWallThickness} />
          <ColorField label="Wall Color" value={activeFloor.wallColor} onChange={setWallColor} />
        </Section>

        <Section title="Room Planner">
          <button
            type="button"
            onClick={addRoom}
            className="w-full rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-cyan-300 transition hover:bg-cyan-500/20"
          >
            Add Room
          </button>
          <div className="space-y-3">
            {activeFloor.rooms.map((room, index) => (
              <RoomEditor
                key={room.id}
                room={room}
                index={index}
                floorWidth={activeFloor.floorWidth}
                floorLength={activeFloor.floorLength}
              />
            ))}
          </div>
        </Section>
      </div>
    </aside>
  );
}
