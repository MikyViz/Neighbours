import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Исправление иконок маркеров Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface LocationPickerProps {
  latitude: number;
  longitude: number;
  onLocationChange: (lat: number, lng: number, address: string) => void;
}

function LocationMarker({ position, onLocationChange }: { position: [number, number]; onLocationChange: (lat: number, lng: number, address: string) => void }) {
  const [markerPosition, setMarkerPosition] = useState<[number, number]>(position);

  const getAddressFromCoordinates = async (lat: number, lng: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ru`
      );
      const data = await response.json();
      
      if (data.address) {
        const address = data.address;
        const parts = [];
        
        if (address.road) parts.push(address.road);
        if (address.house_number) parts.push(address.house_number);
        if (address.suburb || address.neighbourhood) parts.push(address.suburb || address.neighbourhood);
        if (address.city || address.town || address.village) {
          parts.push(address.city || address.town || address.village);
        }
        
        return parts.join(', ') || data.display_name;
      }
      
      return data.display_name || 'Адрес не найден';
    } catch (error) {
      console.error('Ошибка получения адреса:', error);
      return 'Ошибка определения адреса';
    }
  };

  useMapEvents({
    async click(e) {
      const { lat, lng } = e.latlng;
      setMarkerPosition([lat, lng]);
      
      // Получаем адрес по координатам
      const address = await getAddressFromCoordinates(lat, lng);
      onLocationChange(lat, lng, address);
    },
  });

  useEffect(() => {
    setMarkerPosition(position);
  }, [position]);

  return <Marker position={markerPosition} />;
}

export default function LocationPicker({ latitude, longitude, onLocationChange }: LocationPickerProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[400px] rounded-lg bg-gray-100 flex items-center justify-center">
        <p className="text-gray-500">Загрузка карты...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-[400px] rounded-lg overflow-hidden border border-gray-300">
      <MapContainer
        center={[latitude, longitude]}
        zoom={15}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker 
          position={[latitude, longitude]} 
          onLocationChange={onLocationChange}
        />
      </MapContainer>
    </div>
  );
}
