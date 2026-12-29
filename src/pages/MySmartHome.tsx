import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Droplets, Fan, Home, Lightbulb, Power, Refrigerator, Thermometer, Tv, Wind } from 'lucide-react';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { PageHeader } from '../components/PageHeader';
import { smartHomeApi } from '../services/api';
import { Device, Room } from '../types';

const DEVICE_ICONS = {
  ac: Wind,
  fan: Fan,
  light: Lightbulb,
  tv: Tv,
  refrigerator: Refrigerator,
};

export const MySmartHome: React.FC = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const data: Room[] = await smartHomeApi.getRooms();
    setRooms(data);
    if (data.length > 0 && selectedId === null) {
      setSelectedId(data[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const selectedRoom = rooms.find((r) => r.id === selectedId) || rooms[0];

  const handleToggleDevice = async (dev: Device) => {
    await smartHomeApi.updateDevice(dev.id, { is_on: !dev.is_on });
    load();
  };

  const handleRoomEnvChange = async (room: Room, field: 'temperature' | 'humidity', value: number) => {
    await smartHomeApi.updateRoom(room.id, { [field]: value });
    load();
  };

  if (loading) {
    return <LoadingSkeleton label="Loading interactive smart home floorplan..." cards={4} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Home}
        title="My Smart Home Simulation"
        subtitle="Select a room on the interactive floorplan to adjust simulated environmental sensors and toggle appliances."
        badge="Simulated Hardware Layer"
      />

      {/* Interactive Floorplan Selector */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {rooms.map((room) => {
          const active = selectedRoom?.id === room.id;
          return (
            <motion.button
              key={room.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedId(room.id)}
              className={`text-left p-5 rounded-2xl border transition-all relative overflow-hidden ${
                active
                  ? 'bg-blue-50/70 border-blue-500 shadow-sm'
                  : 'glass-card-hover'
              }`}
            >
              {active && <div className="absolute top-0 left-0 right-0 h-[3px] bg-blue-600" />}
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-semibold text-slate-900">{room.name}</span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-slate-200 text-blue-600 font-semibold">
                  {room.area_sqm} m²
                </span>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 mt-3 tabular-nums">
                <span className="flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5 text-rose-500" /> {room.temperature}°C
                </span>
                <span className="flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" /> {room.humidity}%
                </span>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500">
                <span>{room.active_devices_count}/{room.total_devices_count} active</span>
                <span className="text-blue-600 font-semibold tabular-nums">{room.current_power_watts} W</span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Room Control Panel */}
      {selectedRoom && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="glass-card p-6 space-y-6">
            <div>
              <h2 className="text-lg font-display font-semibold text-slate-900">{selectedRoom.name} Climate</h2>
              <p className="text-xs text-slate-500 mt-0.5">Adjust simulated indoor temperature and humidity sensors</p>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Simulated Temperature</span>
                <span className="font-bold text-rose-600 tabular-nums">{selectedRoom.temperature}°C</span>
              </div>
              <input
                type="range"
                min={10}
                max={40}
                step={0.5}
                value={selectedRoom.temperature}
                onChange={(e) => handleRoomEnvChange(selectedRoom, 'temperature', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Simulated Humidity</span>
                <span className="font-bold text-blue-600 tabular-nums">{selectedRoom.humidity}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={90}
                step={1}
                value={selectedRoom.humidity}
                onChange={(e) => handleRoomEnvChange(selectedRoom, 'humidity', parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div className="glass-subpanel p-4 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Target Thermostat</span>
                <strong className="text-slate-900 tabular-nums">{selectedRoom.target_temperature}°C</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Room Load</span>
                <strong className="text-emerald-600 tabular-nums">{selectedRoom.current_power_watts} W</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Lighting Status</span>
                <strong className="text-slate-900">{selectedRoom.lighting_status}</strong>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-display font-semibold text-slate-900">
                {selectedRoom.name} Simulated Devices
              </h2>
              <span className="text-xs text-slate-500">
                {selectedRoom.active_devices_count} of {selectedRoom.total_devices_count} running
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedRoom.devices.map((dev) => {
                const Icon = DEVICE_ICONS[dev.device_type] || Power;
                return (
                  <div
                    key={dev.id}
                    className={`p-4 rounded-2xl border transition-all duration-200 ${
                      dev.is_on
                        ? 'bg-blue-50/40 border-blue-200'
                        : 'bg-slate-50/80 border-slate-200/80 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2.5 rounded-xl border transition-colors ${
                            dev.is_on
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white text-slate-400 border-slate-200'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{dev.name}</p>
                          <p className="text-xs text-slate-500">{dev.current_setting}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleDevice(dev)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 ${
                          dev.is_on
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {dev.is_on ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div className="mt-3.5 pt-2.5 border-t border-slate-200/70 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <span>Power: <strong className="text-slate-800">{dev.power_watts} W</strong></span>
                      <span>Est. {dev.daily_kwh} kWh/day</span>
                      <span className="text-blue-600 font-medium">Simulated</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
