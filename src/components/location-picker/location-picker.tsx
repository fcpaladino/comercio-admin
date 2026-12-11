import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { toast } from 'sonner';
import { useRef, useState, useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

type Props = {
  lat: number | null;
  lng: number | null;
  /** Texto do endereço usado para localizar no mapa (rua, número, bairro, cidade, UF). */
  query: string;
  onChange: (lat: number | null, lng: number | null) => void;
};

const DEFAULT_CENTER: [number, number] = [-23.0, -50.0];
const PIN = L.divIcon({
  className: '',
  html: '<div style="width:26px;height:26px;border-radius:50% 50% 50% 0;background:#FF7A00;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);transform:rotate(-45deg)"></div>',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

/** Mapa (OpenStreetMap) para marcar a posição exata do imóvel: clique ou arraste o pino. */
export function LocationPicker({ lat, lng, query, onChange }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;
  const [searching, setSearching] = useState(false);

  function place(la: number, ln: number, zoom?: number) {
    const m = map.current;
    if (!m) return;
    if (!marker.current) {
      marker.current = L.marker([la, ln], { icon: PIN, draggable: true }).addTo(m);
      marker.current.on('dragend', () => {
        const p = marker.current!.getLatLng();
        cb.current(+p.lat.toFixed(6), +p.lng.toFixed(6));
      });
    } else {
      marker.current.setLatLng([la, ln]);
    }
    if (zoom) m.setView([la, ln], zoom);
  }

  useEffect(() => {
    if (!box.current || map.current) return undefined;
    const m = L.map(box.current).setView(lat != null && lng != null ? [lat, lng] : DEFAULT_CENTER, lat != null ? 17 : 9);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; contribuidores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => {
      place(e.latlng.lat, e.latlng.lng);
      cb.current(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6));
    });
    map.current = m;
    if (lat != null && lng != null) place(lat, lng);
    setTimeout(() => m.invalidateSize(), 200);
    return () => {
      m.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Coordenadas alteradas de fora (carregou o imóvel, limpou o pino).
  useEffect(() => {
    if (!map.current) return;
    if (lat != null && lng != null) {
      const cur = marker.current?.getLatLng();
      if (!cur || cur.lat !== lat || cur.lng !== lng) place(lat, lng, marker.current ? undefined : 17);
    } else if (marker.current) {
      marker.current.remove();
      marker.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lng]);

  async function locate() {
    if (!query.trim()) return toast.error('Preencha o CEP e o endereço primeiro.');
    setSearching(true);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q=${encodeURIComponent(query)}`);
      const j = await r.json();
      if (!j[0]) return toast.error('Endereço não encontrado no mapa. Clique no local exato.');
      const la = +(+j[0].lat).toFixed(6);
      const ln = +(+j[0].lon).toFixed(6);
      place(la, ln, 17);
      cb.current(la, ln);
    } catch {
      toast.error('Não foi possível consultar o mapa agora.');
    } finally {
      setSearching(false);
    }
  }

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
        <Button variant="outlined" size="small" onClick={locate} disabled={searching}>
          {searching ? 'Procurando…' : 'Localizar pelo endereço'}
        </Button>
        {lat != null && (
          <Button size="small" color="inherit" onClick={() => onChange(null, null)}>
            Remover marcação
          </Button>
        )}
        <Typography variant="caption" color="text.secondary">
          {lat != null && lng != null ? `Lat ${lat}, Lng ${lng}` : 'Clique no mapa ou arraste o pino para marcar o local exato.'}
        </Typography>
      </Stack>
      <div ref={box} style={{ height: 340, borderRadius: 12, overflow: 'hidden', zIndex: 0 }} />
    </Stack>
  );
}
