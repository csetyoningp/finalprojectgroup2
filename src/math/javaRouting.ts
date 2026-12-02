import {
  JAVA_CITIES,
  JAVA_CITY_MAP,
  JAVA_HIGHWAY_EDGES,
} from '../data/javaCities';

export interface RouteOption {
  id: string;
  name: string;
  source: 'OSRM' | 'Graph Dijkstra';
  distanceKm: number;
  durationMin: number;
  pathCities: string[];
  coordinates: [number, number][]; // [lat, lng]
}

export function haversineKm(
  a: [number, number],
  b: [number, number],
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
}

function buildHighwayAdjacency(
  blockedEdges?: Set<string>,
): Map<string, { to: string; weight: number }[]> {
  const adj = new Map<string, { to: string; weight: number }[]>();
  for (const c of JAVA_CITIES) adj.set(c.name, []);

  for (const e of JAVA_HIGHWAY_EDGES) {
    const key1 = `${e.from}--${e.to}`;
    const key2 = `${e.to}--${e.from}`;
    if (blockedEdges?.has(key1) || blockedEdges?.has(key2)) continue;
    adj.get(e.from)?.push({ to: e.to, weight: e.distanceKm });
    adj.get(e.to)?.push({ to: e.from, weight: e.distanceKm });
  }
  return adj;
}

function dijkstraPath(
  startCity: string,
  endCity: string,
  blockedEdges?: Set<string>,
  penalizedEdges?: Set<string>,
): { path: string[]; distanceKm: number } | null {
  const adj = buildHighwayAdjacency(blockedEdges);
  const dist = new Map<string, number>();
  const realDist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  const unvisited = new Set<string>();

  for (const c of JAVA_CITIES) {
    dist.set(c.name, c.name === startCity ? 0 : Infinity);
    realDist.set(c.name, c.name === startCity ? 0 : Infinity);
    prev.set(c.name, null);
    unvisited.add(c.name);
  }

  while (unvisited.size > 0) {
    let u: string | null = null;
    let best = Infinity;
    for (const node of unvisited) {
      const d = dist.get(node) ?? Infinity;
      if (d < best) {
        best = d;
        u = node;
      }
    }
    if (!u || !Number.isFinite(best)) break;
    unvisited.delete(u);
    if (u === endCity) break;

    for (const edge of adj.get(u) ?? []) {
      if (!unvisited.has(edge.to)) continue;
      const edgeKey = `${u}--${edge.to}`;
      const revKey = `${edge.to}--${u}`;
      const multiplier =
        penalizedEdges?.has(edgeKey) || penalizedEdges?.has(revKey) ? 1.55 : 1;
      const alt = best + edge.weight * multiplier;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        realDist.set(edge.to, (realDist.get(u) ?? 0) + edge.weight);
        prev.set(edge.to, u);
      }
    }
  }

  const finalReal = realDist.get(endCity) ?? Infinity;
  if (!Number.isFinite(finalReal)) return null;

  const path: string[] = [];
  let curr: string | null = endCity;
  while (curr) {
    path.push(curr);
    if (curr === startCity) break;
    curr = prev.get(curr) ?? null;
  }
  path.reverse();
  if (path[0] !== startCity) return null;

  return { path, distanceKm: Math.round(finalReal * 10) / 10 };
}

/**
 * Computes up to 3 distinct shortest / alternative routes on the Java Highway Graph
 * using Dijkstra's algorithm with edge penalization for alternative corridors.
 */
export function findGraphRoutes(
  startCity: string,
  endCity: string,
  maxRoutes = 3,
): RouteOption[] {
  if (!JAVA_CITY_MAP[startCity] || !JAVA_CITY_MAP[endCity] || startCity === endCity) {
    return [];
  }

  const results: { path: string[]; distanceKm: number }[] = [];
  const seenKeys = new Set<string>();
  const penalized = new Set<string>();

  const first = dijkstraPath(startCity, endCity);
  if (first) {
    results.push(first);
    seenKeys.add(first.path.join('->'));
    for (let i = 0; i < first.path.length - 1; i++) {
      penalized.add(`${first.path[i]}--${first.path[i + 1]}`);
    }
  }

  // Generate alternative routes via penalized corridor search + mid-edge blocking
  if (first && maxRoutes > 1) {
    const alt1 = dijkstraPath(startCity, endCity, undefined, penalized);
    if (alt1 && !seenKeys.has(alt1.path.join('->'))) {
      results.push(alt1);
      seenKeys.add(alt1.path.join('->'));
      for (let i = 0; i < alt1.path.length - 1; i++) {
        penalized.add(`${alt1.path[i]}--${alt1.path[i + 1]}`);
      }
    }

    // Try blocking interior edges of the shortest path to find distinct corridors
    for (let i = 1; i < first.path.length - 1 && results.length < maxRoutes; i++) {
      const blocked = new Set<string>([`${first.path[i - 1]}--${first.path[i]}`]);
      const candidate = dijkstraPath(startCity, endCity, blocked, penalized);
      if (candidate && !seenKeys.has(candidate.path.join('->'))) {
        results.push(candidate);
        seenKeys.add(candidate.path.join('->'));
      }
    }
  }

  results.sort((a, b) => a.distanceKm - b.distanceKm);

  return results.slice(0, maxRoutes).map((r, idx) => ({
    id: `graph-${idx}`,
    name: idx === 0 ? 'Recommended Route (Shortest)' : `Alternative Route ${idx + 1}`,
    source: 'Graph Dijkstra',
    distanceKm: r.distanceKm,
    // Average Java intercity highway speed ~62 km/h
    durationMin: Math.round((r.distanceKm / 62) * 60),
    pathCities: r.path,
    coordinates: r.path.map((name) => {
      const c = JAVA_CITY_MAP[name];
      return [c.lat, c.lng] as [number, number];
    }),
  }));
}

/**
 * Finds intermediate Java cities passed near an OSRM road polyline.
 */
function inferCitiesAlongPolyline(
  startCity: string,
  endCity: string,
  coords: [number, number][],
): string[] {
  const passed: { name: string; idx: number }[] = [];
  const step = Math.max(1, Math.floor(coords.length / 180));

  for (const city of JAVA_CITIES) {
    if (city.name === startCity || city.name === endCity) continue;
    let bestDist = Infinity;
    let bestIdx = -1;
    for (let i = 0; i < coords.length; i += step) {
      const d = haversineKm([city.lat, city.lng], coords[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestDist <= 18 && bestIdx >= 0) {
      passed.push({ name: city.name, idx: bestIdx });
    }
  }

  passed.sort((a, b) => a.idx - b.idx);
  const compact = passed.slice(0, 8).map((p) => p.name);
  return [startCity, ...compact, endCity];
}

/**
 * Fetches real road driving routes from public HTTPS OSRM API; gracefully falls back
 * to our Dijkstra Java Highway Graph if offline or rate-limited.
 */
export async function fetchJavaRoutes(
  startCity: string,
  endCity: string,
  useOsrm: boolean,
  showAlternatives: boolean,
): Promise<{ routes: RouteOption[]; warning?: string }> {
  const maxRoutes = showAlternatives ? 3 : 1;
  const start = JAVA_CITY_MAP[startCity];
  const end = JAVA_CITY_MAP[endCity];
  if (!start || !end || startCity === endCity) {
    return { routes: [] };
  }

  if (useOsrm) {
    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 7500);
      const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&alternatives=${showAlternatives ? 'true' : 'false'}`;

      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeout);

      if (res.ok) {
        const data = (await res.json()) as {
          code: string;
          routes?: {
            distance: number;
            duration: number;
            geometry: { coordinates: [number, number][] };
          }[];
        };

        if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
          const osrmRoutes: RouteOption[] = data.routes
            .slice(0, maxRoutes)
            .map((r, idx) => {
              const latLngs: [number, number][] = r.geometry.coordinates.map(
                ([lng, lat]) => [lat, lng],
              );
              return {
                id: `osrm-${idx}`,
                name:
                  idx === 0
                    ? 'Recommended Road Route'
                    : `Alternative Road Route ${idx + 1}`,
                source: 'OSRM',
                distanceKm: Math.round((r.distance / 1000) * 10) / 10,
                durationMin: Math.round(r.duration / 60),
                pathCities: inferCitiesAlongPolyline(startCity, endCity, latLngs),
                coordinates: latLngs,
              };
            });

          // If user requested alternatives and OSRM returned only 1, supplement with Dijkstra alternatives
          if (showAlternatives && osrmRoutes.length === 1) {
            const graphAlts = findGraphRoutes(startCity, endCity, 3).slice(1);
            return { routes: [...osrmRoutes, ...graphAlts].slice(0, 3) };
          }
          return { routes: osrmRoutes };
        }
      }
    } catch {
      const fallback = findGraphRoutes(startCity, endCity, maxRoutes);
      return {
        routes: fallback,
        warning:
          'OSRM public routing server did not respond in time — automatically switched to our Dijkstra Java Highway Graph engine.',
      };
    }
  }

  return { routes: findGraphRoutes(startCity, endCity, maxRoutes) };
}
