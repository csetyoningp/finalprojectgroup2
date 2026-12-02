import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Clock,
  Compass,
  Flag,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Route,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  JAVA_CITIES,
  JAVA_CITY_MAP,
  JAVA_HIGHWAY_EDGES,
} from '../data/javaCities';
import {
  RouteOption,
  fetchJavaRoutes,
  findGraphRoutes,
} from '../math/javaRouting';

function formatDuration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = Math.round(mins % 60);
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

export const JavaMapPage: React.FC = () => {
  const [startCity, setStartCity] = useState('Jakarta');
  const [endCity, setEndCity] = useState('Surabaya');
  const [useOsrm, setUseOsrm] = useState(true);
  const [showAlternatives, setShowAlternatives] = useState(true);
  const [showHighwayGraph, setShowHighwayGraph] = useState(false);

  const [routes, setRoutes] = useState<RouteOption[]>(() =>
    findGraphRoutes('Jakarta', 'Surabaya', 3),
  );
  const [selectedRouteId, setSelectedRouteId] = useState<string>('graph-0');
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayLayerRef = useRef<L.LayerGroup | null>(null);
  const highwayLayerRef = useRef<L.LayerGroup | null>(null);

  const sortedCities = useMemo(
    () => [...JAVA_CITIES].sort((a, b) => a.name.localeCompare(b.name)),
    [],
  );

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null,
    [routes, selectedRouteId],
  );

  const handleFindRoutes = async (
    sCity = startCity,
    eCity = endCity,
    osrmFlag = useOsrm,
    altFlag = showAlternatives,
  ) => {
    if (sCity === eCity) return;
    setLoading(true);
    setWarning(null);
    const res = await fetchJavaRoutes(sCity, eCity, osrmFlag, altFlag);
    setRoutes(res.routes);
    if (res.routes[0]) setSelectedRouteId(res.routes[0].id);
    if (res.warning) setWarning(res.warning);
    setLoading(false);
  };

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-7.32, 110.2],
      zoom: 7,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);

    highwayLayerRef.current = L.layerGroup().addTo(map);
    overlayLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      overlayLayerRef.current = null;
      highwayLayerRef.current = null;
    };
  }, []);

  // Draw optional Java Highway Graph G=(V,E) overlay
  useEffect(() => {
    const layer = highwayLayerRef.current;
    if (!layer) return;
    layer.clearLayers();
    if (!showHighwayGraph) return;

    for (const edge of JAVA_HIGHWAY_EDGES) {
      const a = JAVA_CITY_MAP[edge.from];
      const b = JAVA_CITY_MAP[edge.to];
      if (!a || !b) continue;
      L.polyline(
        [
          [a.lat, a.lng],
          [b.lat, b.lng],
        ],
        {
          color: '#3D5D91',
          weight: 2,
          opacity: 0.42,
          dashArray: '4 4',
        },
      )
        .bindTooltip(`${edge.from} — ${edge.to}: ${edge.distanceKm} km`, {
          sticky: true,
        })
        .addTo(layer);
    }
  }, [showHighwayGraph]);

  // Render markers and route polylines cleanly whenever routes/selection update
  useEffect(() => {
    const map = mapRef.current;
    const layer = overlayLayerRef.current;
    if (!map || !layer) return;
    layer.clearLayers();

    // Draw non-selected alternative routes first
    if (showAlternatives) {
      routes.forEach((route) => {
        if (selectedRoute && route.id === selectedRoute.id) return;
        L.polyline(route.coordinates, {
          color: '#5A86CB',
          weight: 4.5,
          opacity: 0.55,
          dashArray: '8 6',
        })
          .bindTooltip(
            `<b>${route.name}</b><br/>${route.distanceKm} km · ${formatDuration(route.durationMin)}<br/><i>Click to select</i>`,
            { sticky: true },
          )
          .on('click', () => setSelectedRouteId(route.id))
          .addTo(layer);
      });
    }

    // Draw selected main route prominently in Burgundy
    if (selectedRoute && selectedRoute.coordinates.length > 0) {
      const mainLine = L.polyline(selectedRoute.coordinates, {
        color: '#6C0820',
        weight: 6,
        opacity: 0.92,
      })
        .bindPopup(
          `<div style="font-family: 'Plus Jakarta Sans', sans-serif; font-size: 12px;">
            <strong style="color:#6C0820;">${selectedRoute.name}</strong><br/>
            Distance: <b>${selectedRoute.distanceKm} km</b><br/>
            Est. Time: <b>${formatDuration(selectedRoute.durationMin)}</b><br/>
            Route: ${selectedRoute.pathCities.join(' → ')}
          </div>`,
        )
        .addTo(layer);

      map.fitBounds(mainLine.getBounds(), { padding: [42, 42], maxZoom: 11 });
    }

    const activeStops = new Set(selectedRoute?.pathCities ?? []);

    // Add all 68 Java city markers (styled crisp circle markers — zero missing PNG assets)
    for (const city of JAVA_CITIES) {
      const isStart = city.name === startCity;
      const isEnd = city.name === endCity;
      const isStop = activeStops.has(city.name);

      let fillColor = '#94A3B8';
      let color = '#FFFFFF';
      let radius = 5;
      let weight = 1.5;

      if (isStart) {
        fillColor = '#16A34A';
        color = '#FFFFFF';
        radius = 9.5;
        weight = 3;
      } else if (isEnd) {
        fillColor = '#6C0820';
        color = '#F2AEBC';
        radius = 10;
        weight = 3.5;
      } else if (isStop) {
        fillColor = '#5A86CB';
        color = '#FFFFFF';
        radius = 7.5;
        weight = 2.5;
      }

      const marker = L.circleMarker([city.lat, city.lng], {
        radius,
        fillColor,
        color,
        weight,
        fillOpacity: isStart || isEnd || isStop ? 0.96 : 0.72,
      });

      const roleTag = isStart
        ? 'START CITY'
        : isEnd
          ? 'DESTINATION'
          : isStop
            ? 'Route Stop'
            : city.province;

      marker.bindTooltip(`<b>${city.name}</b> · ${roleTag}`, {
        direction: 'top',
      });

      marker.bindPopup(
        `<div style="font-family:'Plus Jakarta Sans',sans-serif;font-size:12px;">
          <strong style="color:#6C0820;font-size:13px;">${city.name}</strong><br/>
          <span style="color:#3D5D91;">${city.province}</span><br/>
          <span style="font-family:monospace;font-size:11px;color:#544650;">${city.lat.toFixed(4)}, ${city.lng.toFixed(4)}</span>
        </div>`,
      );

      marker.addTo(layer);
    }
  }, [routes, selectedRoute, showAlternatives, startCity, endCity]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.14em] text-[#6C0820] uppercase">
            Real-World Graph Application · Pulau Jawa
          </p>
          <h1 className="text-2xl font-extrabold text-[#1F1720] sm:text-3xl">
            Java Island Route Map Planner
          </h1>
          <p className="mt-1 text-sm text-[#544650]">
            Interactive geographic route planner across {JAVA_CITIES.length} Java cities combining real road routing (OSRM) with our weighted Highway Graph Dijkstra engine.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            ['Jakarta', 'Bandung'],
            ['Jakarta', 'Yogyakarta'],
            ['Bandung', 'Surabaya'],
            ['Semarang', 'Malang'],
          ].map(([s, e]) => (
            <button
              key={`${s}-${e}`}
              type="button"
              onClick={() => {
                setStartCity(s);
                setEndCity(e);
                void handleFindRoutes(s, e, useOsrm, showAlternatives);
              }}
              className="rounded-xl border border-[#6C0820]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#3D5D91] transition hover:border-[#6C0820] hover:bg-[#FAF2F2] hover:text-[#6C0820]"
            >
              {s} → {e}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Route Controls Left + Live Leaflet Map Right */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Control Panel */}
        <div className="space-y-4 xl:col-span-4">
          <div className="glass-panel space-y-4 rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <Navigation className="h-4 w-4 text-[#6C0820]" />
              <h2 className="text-sm font-extrabold text-[#1F1720]">
                Select Your Route
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold tracking-wide text-[#3D5D91] uppercase">
                  Start City (Origin)
                </label>
                <select
                  value={startCity}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setStartCity(nextStart);
                    if (nextStart === endCity) {
                      const alt = sortedCities.find((c) => c.name !== nextStart);
                      if (alt) setEndCity(alt.name);
                    }
                  }}
                  className="mt-1 w-full rounded-xl border border-[#6C0820]/20 bg-white px-3 py-2.5 text-xs font-bold text-[#1F1720]"
                  aria-label="Start city"
                >
                  {sortedCities.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.province})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-wide text-[#3D5D91] uppercase">
                  Destination City
                </label>
                <select
                  value={endCity}
                  onChange={(e) => setEndCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#6C0820]/20 bg-white px-3 py-2.5 text-xs font-bold text-[#1F1720]"
                  aria-label="Destination city"
                >
                  {sortedCities
                    .filter((c) => c.name !== startCity)
                    .map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.province})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {/* Routing Options */}
            <div className="space-y-2 rounded-xl bg-[#FAF2F2] p-3.5 text-xs">
              <p className="text-[10px] font-bold tracking-wider text-[#6C0820] uppercase">
                Routing &amp; Graph Options
              </p>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#352A33]">
                <input
                  type="checkbox"
                  checked={useOsrm}
                  onChange={(e) => setUseOsrm(e.target.checked)}
                  className="h-4 w-4 accent-[#6C0820]"
                />
                Use OSRM real road routing (recommended)
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#352A33]">
                <input
                  type="checkbox"
                  checked={showAlternatives}
                  onChange={(e) => setShowAlternatives(e.target.checked)}
                  className="h-4 w-4 accent-[#6C0820]"
                />
                Show alternative routes (up to 3)
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-medium text-[#352A33]">
                <input
                  type="checkbox"
                  checked={showHighwayGraph}
                  onChange={(e) => setShowHighwayGraph(e.target.checked)}
                  className="h-4 w-4 accent-[#3D5D91]"
                />
                Overlay Java Highway Graph G = (V, E)
              </label>
            </div>

            <button
              type="button"
              onClick={() => void handleFindRoutes()}
              disabled={loading || startCity === endCity}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#6C0820] px-4 py-3 text-xs font-extrabold text-white shadow-md shadow-[#6C0820]/20 transition hover:bg-[#4E0517] disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Calculating Optimal Routes...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4" />
                  Find Optimal Routes
                </>
              )}
            </button>

            {warning && (
              <p className="rounded-xl border border-[#5A86CB]/30 bg-[#5A86CB]/10 p-3 text-[11px] font-medium text-[#3D5D91]">
                {warning}
              </p>
            )}
          </div>

          {/* Available Route Options */}
          {routes.length > 0 && (
            <div className="glass-panel space-y-3 rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Route className="h-4 w-4 text-[#6C0820]" />
                  <h3 className="text-sm font-bold text-[#1F1720]">
                    Available Routes ({routes.length})
                  </h3>
                </div>
                <span className="rounded-full bg-[#F2DCDB] px-2.5 py-0.5 text-[10px] font-bold text-[#6C0820]">
                  Click to compare
                </span>
              </div>

              <div className="space-y-2.5">
                {routes.map((route, idx) => {
                  const isSelected = selectedRoute?.id === route.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => setSelectedRouteId(route.id)}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[#6C0820] bg-[#F2DCDB]/55 shadow-xs'
                          : 'border-[#6C0820]/12 bg-white hover:bg-[#FAF2F2]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold text-[#1F1720]">
                              {route.name}
                            </span>
                            {idx === 0 && (
                              <span className="rounded-full bg-[#6C0820] px-2 py-0.5 text-[9px] font-bold text-white uppercase">
                                Best
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-snug text-[#544650]">
                            {route.pathCities.join(' → ')}
                          </p>
                        </div>
                        <div className="shrink-0 text-right font-mono">
                          <p className="text-sm font-extrabold text-[#6C0820]">
                            {route.distanceKm} km
                          </p>
                          <p className="text-[11px] font-semibold text-[#3D5D91]">
                            {formatDuration(route.durationMin)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-[#5A86CB]">
                        <span>Source: {route.source}</span>
                        <span>{route.pathCities.length} stops</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Route Stop-by-Stop Breakdown */}
          {selectedRoute && (
            <div className="glass-panel space-y-3 rounded-2xl p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#3D5D91]" />
                <h3 className="text-sm font-bold text-[#1F1720]">
                  Route Details &amp; City Stops
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-[#FAF2F2] p-2.5">
                  <p className="text-[10px] font-bold text-[#6C0820] uppercase">
                    Distance
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#1F1720]">
                    {selectedRoute.distanceKm} km
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF2F2] p-2.5">
                  <p className="text-[10px] font-bold text-[#3D5D91] uppercase">
                    Est. Time
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#1F1720]">
                    {formatDuration(selectedRoute.durationMin)}
                  </p>
                </div>
                <div className="rounded-xl bg-[#FAF2F2] p-2.5">
                  <p className="text-[10px] font-bold text-[#5A86CB] uppercase">
                    Stops
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-extrabold text-[#1F1720]">
                    {selectedRoute.pathCities.length}
                  </p>
                </div>
              </div>

              <ol className="max-h-52 space-y-1.5 overflow-y-auto pr-1 text-xs">
                {selectedRoute.pathCities.map((city, i) => {
                  const isFirst = i === 0;
                  const isLast = i === selectedRoute.pathCities.length - 1;
                  return (
                    <li
                      key={`${city}-${i}`}
                      className="flex items-center justify-between rounded-xl border border-[#6C0820]/10 bg-white px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5">
                        {isFirst ? (
                          <MapPin className="h-4 w-4 text-emerald-600" />
                        ) : isLast ? (
                          <Flag className="h-4 w-4 text-[#6C0820]" />
                        ) : (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5A86CB]/15 font-mono text-[10px] font-bold text-[#3D5D91]">
                            {i}
                          </span>
                        )}
                        <span className="font-bold text-[#1F1720]">{city}</span>
                      </div>
                      <span className="text-[10px] font-semibold text-[#5B4B56]">
                        {isFirst
                          ? 'START'
                          : isLast
                            ? 'DESTINATION'
                            : JAVA_CITY_MAP[city]?.province ?? 'Stop'}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>

        {/* Right Interactive Leaflet Map */}
        <div className="space-y-4 xl:col-span-8">
          <div className="glass-panel overflow-hidden rounded-2xl p-3">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1.5">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#6C0820]" />
                <span className="text-sm font-bold text-[#1F1720]">
                  Interactive Pulau Jawa Map (OpenStreetMap)
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-[#3D5D91]">
                <span>|V| = {JAVA_CITIES.length} cities</span>
                <span>·</span>
                <span>|E| = {JAVA_HIGHWAY_EDGES.length} highways</span>
              </div>
            </div>

            <div
              ref={mapContainerRef}
              className="h-[480px] w-full overflow-hidden rounded-xl border border-[#6C0820]/15 sm:h-[580px]"
              aria-label="Interactive Java Island route map"
            />

            {/* Map Legend */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF2F2] px-4 py-2.5 text-[11px] font-semibold text-[#4C3E48]">
              <div className="flex flex-wrap items-center gap-3.5">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-emerald-600 ring-2 ring-white" />
                  Start City
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#6C0820] ring-2 ring-[#F2AEBC]" />
                  Destination
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded-full bg-[#5A86CB]" />
                  Route Stops
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1 w-5 rounded bg-[#6C0820]" />
                  Selected Route
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-5 border-t-2 border-dashed border-[#5A86CB]" />
                  Alternative Route
                </span>
              </div>
              {selectedRoute && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[#3D5D91]">
                  <Clock className="h-3.5 w-3.5" />
                  Engine: {selectedRoute.source}
                </span>
              )}
            </div>
          </div>

          {/* Discrete Math Connection Note */}
          <div className="glass-misty flex items-start gap-3 rounded-2xl p-4 text-xs leading-relaxed text-[#4C3E48]">
            <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#6C0820]" />
            <p>
              <strong className="text-[#6C0820]">How This Connects to Discrete Mathematics:</strong>{' '}
              Every city on Java Island is a vertex <code className="font-mono font-bold">v ∈ V</code> and every major highway segment is a weighted edge <code className="font-mono font-bold">e = (u, v) ∈ E</code> with road distance weight <code className="font-mono">w(e) &gt; 0</code>. Toggle <em>Overlay Java Highway Graph</em> above to inspect the underlying discrete graph alongside real OSRM road geometry!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
