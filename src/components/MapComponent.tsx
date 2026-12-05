'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { Case, MapFilters } from '@/types/case';
import { getCategoryColor } from '@/lib/analytics';

interface MapComponentProps {
  cases: Case[];
  filters: MapFilters;
  selectedCaseId: string | null;
  onCaseClick: (caseId: string) => void;
}

const DEFAULT_CENTER: [number, number] = [65.4823, 44.8488];
const DEFAULT_ZOOM = 11;

function createMarkerElement(c: Case, selectedCaseId: string | null) {
  const isSelected = c.id === selectedCaseId;
  const color = getCategoryColor(c.category);
  
  const el = document.createElement('div');
  el.className = 'map-marker';
  el.style.cssText = `
    width: ${isSelected ? '28px' : '20px'};
    height: ${isSelected ? '28px' : '20px'};
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  `;

  // MapLibre positions the marker root with a translate transform. Keep hover
  // animation on a child so it cannot overwrite the geographic position.
  const dot = document.createElement('span');
  dot.style.cssText = `
    width: ${isSelected ? '28px' : '20px'};
    height: ${isSelected ? '28px' : '20px'};
    border-radius: 50%;
    background: ${color};
    border: ${isSelected ? '3px solid white' : '2px solid white'};
    box-shadow: 0 2px 8px rgba(0,0,0,0.4);
    transition: transform 0.15s, box-shadow 0.15s;
    transform-origin: center;
  `;
  
  if (isSelected) {
    dot.style.boxShadow = '0 0 0 3px ' + color + ', 0 4px 12px rgba(0,0,0,0.5)';
  }
  el.appendChild(dot);

  el.addEventListener('mouseenter', () => {
    dot.style.transform = 'scale(1.2)';
    dot.style.boxShadow = '0 4px 16px rgba(0,0,0,0.5)';
  });
  el.addEventListener('mouseleave', () => {
    dot.style.transform = 'scale(1)';
    if (isSelected) {
      dot.style.boxShadow = '0 0 0 3px ' + color + ', 0 4px 12px rgba(0,0,0,0.5)';
    } else {
      dot.style.boxShadow = '0 2px 8px rgba(0,0,0,0.4)';
    }
  });

  return el;
}

export function MapComponent({ cases, filters, selectedCaseId, onCaseClick }: MapComponentProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  useEffect(() => {
    if (!mapContainer.current || map.current) return;

    const accessToken = process.env.NEXT_PUBLIC_MAPTILER_KEY || process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
    const styleUrl = accessToken
      ? `https://api.maptiler.com/maps/streets-v2/style.json?key=${accessToken}`
      : {
          version: 8 as const,
          sources: {
            openstreetmap: {
              type: 'raster' as const,
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors',
            },
          },
          layers: [{ id: 'openstreetmap', type: 'raster' as const, source: 'openstreetmap' }],
        };

    map.current = new maplibregl.Map({
      container: mapContainer.current,
      style: styleUrl,
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      attributionControl: { compact: true },
    });

    map.current.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');

    map.current.on('load', () => {
      setMapLoaded(true);
    });
    map.current.on('error', (event) => {
      console.error('Ошибка загрузки карты:', event.error);
    });

    return () => {
      markersRef.current.forEach(m => m.remove());
      markersRef.current = [];
      map.current?.remove();
      map.current = null;
      setMapLoaded(false);
    };
  }, []);

  const addMarkers = useCallback(() => {
    if (!map.current) return;

    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const filteredCases = cases.filter(c => {
      if (filters.categories.length > 0 && !filters.categories.includes(c.category)) return false;
      if (filters.statuses.length > 0 && !filters.statuses.includes(c.status)) return false;
      if (filters.priorities.length > 0 && !filters.priorities.includes(c.priority)) return false;
      if (filters.districts.length > 0 && !filters.districts.includes(c.district)) return false;
      if (filters.date_range.from && new Date(c.created_at) < new Date(filters.date_range.from)) return false;
      if (filters.date_range.to && new Date(c.created_at) > new Date(filters.date_range.to)) return false;
      return true;
    });

    filteredCases.forEach(c => {
      const el = createMarkerElement(c, selectedCaseId);
      
      const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([c.longitude, c.latitude])
        .addTo(map.current!);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        onCaseClick(c.id);
      });

      markersRef.current.push(marker);
    });
  }, [cases, filters, selectedCaseId, onCaseClick]);

  useEffect(() => {
    if (!mapLoaded || !map.current) return;
    addMarkers();
  }, [mapLoaded, addMarkers]);

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-background z-10">
          <div className="text-center">
            <svg className="animate-spin w-10 h-10 mx-auto mb-3 text-primary" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-muted-foreground">Загружаем карту Кызылорды…</p>
          </div>
        </div>
      )}
      
      <div className="absolute bottom-14 left-4 right-16 border border-border bg-card p-3 shadow-lg md:bottom-4 md:left-auto md:right-4 md:w-64">
        <div className="text-xs text-muted-foreground mb-2">Категории обращений</div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Вода и канализация', color: getCategoryColor('water') },
            { label: 'Освещение', color: getCategoryColor('lighting') },
            { label: 'Дороги', color: getCategoryColor('roads') },
            { label: 'Вывоз отходов', color: getCategoryColor('waste') },
            { label: 'Инфраструктура', color: getCategoryColor('infrastructure') },
            { label: 'Другое', color: getCategoryColor('other') },
          ].map(item => (
            <span key={item.label} className="flex items-center gap-1 text-xs">
              <span className="h-2.5 w-3 shrink-0 border border-white/20" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
