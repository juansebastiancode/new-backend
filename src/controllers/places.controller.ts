import { Request, Response } from 'express';

type PlaceSuggestion = {
  label: string;
  secondary?: string;
};

function formatAddress(item: any): PlaceSuggestion {
  const addr = item?.address || {};
  const road = [addr.house_number, addr.road || addr.pedestrian || addr.path].filter(Boolean).join(' ').trim();
  const place =
    addr.amenity ||
    addr.shop ||
    addr.tourism ||
    addr.building ||
    addr.office ||
    '';
  const locality = [
    addr.neighbourhood || addr.suburb || addr.quarter,
    addr.city || addr.town || addr.village || addr.municipality || addr.hamlet,
    addr.state || addr.province,
    addr.postcode,
    addr.country
  ]
    .filter(Boolean)
    .filter((v: string, i: number, arr: string[]) => arr.indexOf(v) === i);

  const main = road || place || item?.name || item?.display_name?.split(',')[0]?.trim() || '';
  const labelParts = [main, ...locality].filter(Boolean);
  const label = labelParts.join(', ') || String(item?.display_name || '').trim();
  const typeHint = String(item?.addresstype || item?.type || '').trim();
  const secondary = typeHint && !label.toLowerCase().includes(typeHint.toLowerCase())
    ? typeHint
    : undefined;

  return { label, secondary };
}

export const searchPlaces = async (req: Request, res: Response): Promise<void> => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      res.json([]);
      return;
    }

    const url =
      `https://nominatim.openstreetmap.org/search` +
      `?format=jsonv2&addressdetails=1&limit=8&accept-language=es` +
      `&q=${encodeURIComponent(q)}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'planB2B/1.0 (local settings places autocomplete)',
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      res.status(502).json({ error: 'No se pudo buscar ubicaciones' });
      return;
    }

    const data: any[] = await response.json();
    const seen = new Set<string>();
    const results: PlaceSuggestion[] = [];

    for (const item of Array.isArray(data) ? data : []) {
      const mapped = formatAddress(item);
      if (!mapped.label || seen.has(mapped.label)) continue;
      seen.add(mapped.label);
      results.push(mapped);
    }

    res.json(results);
  } catch (error) {
    console.error('Error buscando lugares:', error);
    res.status(500).json({ error: 'Error buscando ubicaciones' });
  }
};
