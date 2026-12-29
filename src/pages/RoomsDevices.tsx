import React, { useEffect, useState } from 'react';
import { Clock, Plus, Power, SlidersHorizontal, Trash2 } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';
import { Device, Room } from '../types';

export const RoomsDevices: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [newRoom, setNewRoom] = useState({ name: '', room_type: 'living', area_sqm: 22, temperature: 24, humidity: 50 });
  const [newDevice, setNewDevice] = useState({
    name: '',
    device_type: 'light',
    room_id: 1,
    power_watts: 40,
    schedule: '18:00 - 23:00',
  });
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    const data: Room[] = await smartHomeApi.getRooms();
    setRooms(data);
    if (data.length > 0 && !data.some((r) => r.id === newDevice.room_id)) {
      setNewDevice((prev) => ({ ...prev, room_id: data[0].id }));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newRoom.name.trim()) return;
    try {
      await smartHomeApi.createRoom(newRoom);
      setNewRoom({ name: '', room_type: 'living', area_sqm: 22, temperature: 24, humidity: 50 });
      load();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to add room.');
    }
  };

  const handleDeleteRoom = async (id: number) => {
    await smartHomeApi.deleteRoom(id);
    load();
  };

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!newDevice.name.trim()) return;
    try {
      await smartHomeApi.createDevice({
        ...newDevice,
        is_on: true,
        ac_temperature: newDevice.device_type === 'ac' ? 23 : null,
        fan_speed: newDevice.device_type === 'fan' ? 3 : null,
        brightness: newDevice.device_type === 'light' ? 80 : null,
      });
      setNewDevice((p) => ({ ...p, name: '' }));
      load();
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to add device.');
    }
  };

  const handleUpdateDevice = async (dev: Device, patch: Record<string, unknown>) => {
    await smartHomeApi.updateDevice(dev.id, patch);
    load();
  };

  const handleDeleteDevice = async (id: number) => {
    await smartHomeApi.deleteDevice(id);
    load();
  };

  if (loading) {
    return <LoadingSkeleton label="Loading rooms and simulated devices..." cards={3} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={SlidersHorizontal}
        title="Rooms & Simulated Devices Manager"
        subtitle="Create or delete rooms and fine-tune AC setpoints, fan speeds, light brightness, and schedules with live SQLite persistence."
        badge="Simulated Hardware Layer"
      />

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Creation Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleAddRoom} className="glass-card p-5 space-y-3.5">
          <h2 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> Add New Room
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              className="input-dark sm:col-span-2"
              placeholder="Room name (e.g. Guest Room)"
              value={newRoom.name}
              onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
              required
            />
            <input
              type="number"
              className="input-dark"
              placeholder="Area m²"
              value={newRoom.area_sqm}
              onChange={(e) => setNewRoom({ ...newRoom, area_sqm: Number(e.target.value) })}
            />
          </div>
          <button type="submit" className="btn-primary text-xs">
            <Plus className="w-4 h-4" /> Create Room
          </button>
        </form>

        <form onSubmit={handleAddDevice} className="glass-card p-5 space-y-3.5">
          <h2 className="text-sm font-display font-semibold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" /> Add Simulated Device
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              className="input-dark"
              placeholder="Device name"
              value={newDevice.name}
              onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
              required
            />
            <select
              className="input-dark"
              value={newDevice.device_type}
              onChange={(e) => setNewDevice({ ...newDevice, device_type: e.target.value })}
            >
              <option value="ac">Air Conditioner</option>
              <option value="fan">Ceiling Fan</option>
              <option value="light">Smart Light</option>
              <option value="tv">Television</option>
              <option value="refrigerator">Refrigerator</option>
            </select>
            <select
              className="input-dark"
              value={newDevice.room_id}
              onChange={(e) => setNewDevice({ ...newDevice, room_id: Number(e.target.value) })}
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="number"
              className="input-dark"
              placeholder="Power (Watts)"
              value={newDevice.power_watts}
              onChange={(e) => setNewDevice({ ...newDevice, power_watts: Number(e.target.value) })}
            />
            <input
              className="input-dark"
              placeholder="Schedule (e.g. 18:00 - 23:00)"
              value={newDevice.schedule}
              onChange={(e) => setNewDevice({ ...newDevice, schedule: e.target.value })}
            />
          </div>
          <button type="submit" className="btn-primary text-xs">
            <Plus className="w-4 h-4" /> Add Simulated Device
          </button>
        </form>
      </div>

      {/* Rooms & Granular Device Controls */}
      <div className="space-y-5">
        {rooms.map((room) => (
          <div key={room.id} className="glass-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-900">{room.name}</h3>
                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {room.area_sqm} m² • {room.temperature}°C • {room.humidity}% RH • Load:{' '}
                  <strong className="text-blue-600">{room.current_power_watts} W</strong>
                </p>
              </div>
              <button
                onClick={() => handleDeleteRoom(room.id)}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Delete Room"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
              {room.devices.map((dev) => (
                <div
                  key={dev.id}
                  className={`p-4 rounded-2xl border transition-all space-y-3.5 ${
                    dev.is_on ? 'bg-blue-50/40 border-blue-200' : 'bg-slate-50/80 border-slate-200/80'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{dev.name}</p>
                      <p className="text-[11px] text-slate-500 capitalize tabular-nums mt-0.5">
                        {dev.device_type} • {dev.power_watts}W • {dev.daily_kwh} kWh/day
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleUpdateDevice(dev, { is_on: !dev.is_on })}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                          dev.is_on
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <Power className="w-3 h-3" /> {dev.is_on ? 'ON' : 'OFF'}
                      </button>
                      <button
                        onClick={() => handleDeleteDevice(dev.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Device"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {dev.device_type === 'ac' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>AC Setpoint</span>
                        <span className="text-blue-600 font-bold tabular-nums">{dev.ac_temperature ?? 23}°C</span>
                      </div>
                      <input
                        type="range"
                        min={16}
                        max={30}
                        step={0.5}
                        value={dev.ac_temperature ?? 23}
                        onChange={(e) => handleUpdateDevice(dev, { ac_temperature: parseFloat(e.target.value) })}
                        className="w-full"
                      />
                    </div>
                  )}

                  {dev.device_type === 'fan' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>Fan Speed</span>
                        <span className="text-blue-600 font-bold tabular-nums">Level {dev.fan_speed ?? 3} / 5</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={5}
                        step={1}
                        value={dev.fan_speed ?? 3}
                        onChange={(e) => handleUpdateDevice(dev, { fan_speed: parseInt(e.target.value, 10) })}
                        className="w-full"
                      />
                    </div>
                  )}

                  {dev.device_type === 'light' && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px] text-slate-600">
                        <span>Brightness</span>
                        <span className="text-amber-600 font-bold tabular-nums">{dev.brightness ?? 75}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={dev.brightness ?? 75}
                        onChange={(e) => handleUpdateDevice(dev, { brightness: parseInt(e.target.value, 10) })}
                        className="w-full"
                      />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200/70">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3 text-slate-400" /> {dev.schedule || 'No schedule'}
                    </span>
                    <span className="text-blue-600 font-medium">Simulated</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
