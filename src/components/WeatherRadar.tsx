import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for Leaflet icon issue in React
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface WeatherRadarProps {
  location: string;
}

const ChangeView = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  map.setView(center, 6);
  return null;
};

export const WeatherRadar: React.FC<WeatherRadarProps> = ({ location }) => {
  const [coords, setCoords] = useState<[number, number]>([37.3688, -122.0363]); // Default to Sunnyvale/CA
  const [radarTime, setRadarTime] = useState<number | null>(null);

  useEffect(() => {
    // Simple geocoding using Nominatim (OpenStreetMap)
    const fetchCoords = async () => {
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}`);
        const data = await response.json();
        if (data && data.length > 0) {
          setCoords([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
        }
      } catch (error) {
        console.error("Geocoding failed", error);
      }
    };

    fetchCoords();
  }, [location]);

  useEffect(() => {
    // Fetch latest radar time from RainViewer
    const fetchRadarTime = async () => {
      try {
        const response = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await response.json();
        if (data && data.radar && data.radar.past) {
          // Get the latest past frame
          const latest = data.radar.past[data.radar.past.length - 1];
          setRadarTime(latest.time);
        }
      } catch (error) {
        console.error("RainViewer API failed", error);
      }
    };

    fetchRadarTime();
    const interval = setInterval(fetchRadarTime, 300000); // Update every 5 mins
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="h-[400px] w-full rounded-3xl overflow-hidden shadow-inner border border-stone-200 relative">
      <MapContainer center={coords} zoom={6} style={{ height: '100%', width: '100%' }} scrollWheelZoom={false}>
        <ChangeView center={coords} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {radarTime && (
          <TileLayer
            attribution='&copy; <a href="https://www.rainviewer.com/api.html">RainViewer</a>'
            url={`https://tilecache.rainviewer.com/v2/radar/${radarTime}/256/{z}/{x}/{y}/2/1_1.png`}
            opacity={0.6}
            zIndex={100}
          />
        )}
      </MapContainer>
      <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur px-3 py-1.5 rounded-xl border border-stone-200 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500 animate-pulse" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-stone-600 font-sans">Live Radar Overlay</span>
        </div>
      </div>
    </div>
  );
};
