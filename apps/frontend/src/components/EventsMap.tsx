import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Event {
  id: string;
  title: string;
  type: string;
  latitude: number;
  longitude: number;
  address: string;
}

interface EventsMapProps {
  events: Event[];
  userLocation: { latitude: number; longitude: number };
}

// Fix для иконок Leaflet в Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function EventsMap({ events, userLocation }: EventsMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Инициализация карты
    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current).setView(
        [userLocation.latitude, userLocation.longitude],
        13,
      );

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
      }).addTo(mapRef.current);

      // Маркер текущей позиции пользователя
      const userIcon = L.divIcon({
        className: 'user-location-marker',
        html: '<div style="background: #0ea5e9; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      L.marker([userLocation.latitude, userLocation.longitude], { icon: userIcon })
        .addTo(mapRef.current)
        .bindPopup('Вы здесь');
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;

    // Очистка старых маркеров событий
    mapRef.current.eachLayer(layer => {
      if (layer instanceof L.Marker && !(layer.options as any).isUserMarker) {
        mapRef.current?.removeLayer(layer);
      }
    });

    // Добавление маркеров событий
    const typeColors: Record<string, string> = {
      event: '#3b82f6',
      discount: '#10b981',
      group_buy: '#8b5cf6',
      announcement: '#6b7280',
    };

    events.forEach(event => {
      const color = typeColors[event.type] || '#6b7280';
      const icon = L.divIcon({
        className: 'event-marker',
        html: `<div style="background: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px;">📍</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });

      L.marker([event.latitude, event.longitude], { icon })
        .addTo(mapRef.current!)
        .bindPopup(`
          <div style="min-width: 200px;">
            <h3 style="font-weight: bold; margin-bottom: 8px;">${event.title}</h3>
            <p style="font-size: 14px; color: #666; margin-bottom: 8px;">${event.address}</p>
            <a href="/events/${event.id}" style="color: #0ea5e9; text-decoration: underline;">Подробнее →</a>
          </div>
        `);
    });

    // Подгонка границ карты под все маркеры
    if (events.length > 0) {
      const bounds = L.latLngBounds([
        [userLocation.latitude, userLocation.longitude],
        ...events.map(e => [e.latitude, e.longitude] as [number, number]),
      ]);
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [events, userLocation]);

  return <div ref={mapContainerRef} className="w-full h-[600px] rounded-lg shadow-md" />;
}
