'use client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { site } from '@/lib/site';

// Fix Leaflet default icon in Next.js/Webpack environments
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const serviceLocations = site.areas;

export default function ServiceAreaMap() {
  return (
    <MapContainer
      center={site.map.center}
      zoom={site.map.zoom}
      style={{ height: '400px', width: '100%', borderRadius: '8px' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {serviceLocations.map((loc) => (
        <Marker key={loc.name} position={loc.coords}>
          <Popup>
            <strong>{loc.name}</strong>
            <br />
            {loc.primary ? 'Home base' : 'Service area'}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
