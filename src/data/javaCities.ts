export interface JavaCity {
  name: string;
  province:
    | 'Banten'
    | 'DKI Jakarta'
    | 'Jawa Barat'
    | 'Jawa Tengah'
    | 'DI Yogyakarta'
    | 'Jawa Timur';
  lat: number;
  lng: number;
}

export interface JavaHighwayEdge {
  from: string;
  to: string;
  distanceKm: number;
}

export const JAVA_CITIES: JavaCity[] = [
  // Banten
  { name: 'Serang', province: 'Banten', lat: -6.12, lng: 106.1503 },
  { name: 'Cilegon', province: 'Banten', lat: -6.0025, lng: 106.0112 },

  // DKI Jakarta & Surroundings
  { name: 'Jakarta', province: 'DKI Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Tangerang', province: 'Banten', lat: -6.1783, lng: 106.6319 },
  { name: 'Depok', province: 'Jawa Barat', lat: -6.4025, lng: 106.7942 },
  { name: 'Bogor', province: 'Jawa Barat', lat: -6.5971, lng: 106.806 },
  { name: 'Bekasi', province: 'Jawa Barat', lat: -6.2383, lng: 106.9756 },

  // Jawa Barat
  { name: 'Karawang', province: 'Jawa Barat', lat: -6.3227, lng: 107.3376 },
  { name: 'Purwakarta', province: 'Jawa Barat', lat: -6.555, lng: 107.443 },
  { name: 'Subang', province: 'Jawa Barat', lat: -6.57, lng: 107.763 },
  { name: 'Bandung', province: 'Jawa Barat', lat: -6.9175, lng: 107.6191 },
  { name: 'Cimahi', province: 'Jawa Barat', lat: -6.8722, lng: 107.5425 },
  { name: 'Sukabumi', province: 'Jawa Barat', lat: -6.9277, lng: 106.93 },
  { name: 'Garut', province: 'Jawa Barat', lat: -7.2279, lng: 107.9087 },
  { name: 'Sumedang', province: 'Jawa Barat', lat: -6.8586, lng: 107.9194 },
  { name: 'Majalengka', province: 'Jawa Barat', lat: -6.8364, lng: 108.2279 },
  { name: 'Indramayu', province: 'Jawa Barat', lat: -6.3373, lng: 108.3258 },
  { name: 'Cirebon', province: 'Jawa Barat', lat: -6.732, lng: 108.5523 },
  { name: 'Kuningan', province: 'Jawa Barat', lat: -6.9759, lng: 108.4839 },
  { name: 'Tasikmalaya', province: 'Jawa Barat', lat: -7.3274, lng: 108.2207 },
  { name: 'Ciamis', province: 'Jawa Barat', lat: -7.3331, lng: 108.3494 },
  { name: 'Banjar', province: 'Jawa Barat', lat: -7.3708, lng: 108.5346 },

  // Jawa Tengah
  { name: 'Tegal', province: 'Jawa Tengah', lat: -6.8694, lng: 109.14 },
  { name: 'Pekalongan', province: 'Jawa Tengah', lat: -6.8895, lng: 109.675 },
  { name: 'Semarang', province: 'Jawa Tengah', lat: -6.9667, lng: 110.4167 },
  { name: 'Demak', province: 'Jawa Tengah', lat: -6.8903, lng: 110.6392 },
  { name: 'Kudus', province: 'Jawa Tengah', lat: -6.8048, lng: 110.8405 },
  { name: 'Jepara', province: 'Jawa Tengah', lat: -6.5944, lng: 110.6711 },
  { name: 'Pati', province: 'Jawa Tengah', lat: -6.755, lng: 111.038 },
  { name: 'Rembang', province: 'Jawa Tengah', lat: -6.8083, lng: 111.6219 },
  { name: 'Blora', province: 'Jawa Tengah', lat: -6.9698, lng: 111.4185 },
  { name: 'Salatiga', province: 'Jawa Tengah', lat: -7.3307, lng: 110.4922 },
  { name: 'Magelang', province: 'Jawa Tengah', lat: -7.4706, lng: 110.2177 },
  { name: 'Purwokerto', province: 'Jawa Tengah', lat: -7.4314, lng: 109.2479 },
  { name: 'Cilacap', province: 'Jawa Tengah', lat: -7.7255, lng: 109.0244 },
  { name: 'Surakarta (Solo)', province: 'Jawa Tengah', lat: -7.5755, lng: 110.8243 },
  { name: 'Klaten', province: 'Jawa Tengah', lat: -7.705, lng: 110.606 },

  // DI Yogyakarta
  { name: 'Yogyakarta', province: 'DI Yogyakarta', lat: -7.7956, lng: 110.3695 },
  { name: 'Sleman', province: 'DI Yogyakarta', lat: -7.7167, lng: 110.35 },
  { name: 'Bantul', province: 'DI Yogyakarta', lat: -7.8833, lng: 110.3333 },
  { name: 'Kulon Progo', province: 'DI Yogyakarta', lat: -7.8667, lng: 110.15 },
  { name: 'Gunung Kidul', province: 'DI Yogyakarta', lat: -7.9833, lng: 110.6167 },

  // Jawa Timur
  { name: 'Ngawi', province: 'Jawa Timur', lat: -7.4044, lng: 111.4464 },
  { name: 'Magetan', province: 'Jawa Timur', lat: -7.6494, lng: 111.3381 },
  { name: 'Madiun', province: 'Jawa Timur', lat: -7.6298, lng: 111.5239 },
  { name: 'Ponorogo', province: 'Jawa Timur', lat: -7.8667, lng: 111.4667 },
  { name: 'Pacitan', province: 'Jawa Timur', lat: -8.2067, lng: 111.0933 },
  { name: 'Nganjuk', province: 'Jawa Timur', lat: -7.605, lng: 111.9036 },
  { name: 'Bojonegoro', province: 'Jawa Timur', lat: -7.15, lng: 111.8833 },
  { name: 'Tuban', province: 'Jawa Timur', lat: -6.8976, lng: 112.0649 },
  { name: 'Lamongan', province: 'Jawa Timur', lat: -7.1167, lng: 112.4167 },
  { name: 'Gresik', province: 'Jawa Timur', lat: -7.1556, lng: 112.6542 },
  { name: 'Surabaya', province: 'Jawa Timur', lat: -7.2575, lng: 112.7521 },
  { name: 'Sidoarjo', province: 'Jawa Timur', lat: -7.4481, lng: 112.7183 },
  { name: 'Mojokerto', province: 'Jawa Timur', lat: -7.4664, lng: 112.4338 },
  { name: 'Jombang', province: 'Jawa Timur', lat: -7.55, lng: 112.2333 },
  { name: 'Kediri', province: 'Jawa Timur', lat: -7.8467, lng: 112.0178 },
  { name: 'Tulungagung', province: 'Jawa Timur', lat: -8.0643, lng: 111.9023 },
  { name: 'Trenggalek', province: 'Jawa Timur', lat: -8.05, lng: 111.7167 },
  { name: 'Blitar', province: 'Jawa Timur', lat: -8.0986, lng: 112.1683 },
  { name: 'Malang', province: 'Jawa Timur', lat: -7.9666, lng: 112.6326 },
  { name: 'Pasuruan', province: 'Jawa Timur', lat: -7.6453, lng: 112.9075 },
  { name: 'Probolinggo', province: 'Jawa Timur', lat: -7.7543, lng: 113.2159 },
  { name: 'Lumajang', province: 'Jawa Timur', lat: -8.1335, lng: 113.2242 },
  { name: 'Jember', province: 'Jawa Timur', lat: -8.1845, lng: 113.7032 },
  { name: 'Bondowoso', province: 'Jawa Timur', lat: -7.9135, lng: 113.8212 },
  { name: 'Situbondo', province: 'Jawa Timur', lat: -7.7062, lng: 114.0095 },
  { name: 'Banyuwangi', province: 'Jawa Timur', lat: -8.2191, lng: 114.3691 },
];

export const JAVA_CITY_MAP: Record<string, JavaCity> = Object.fromEntries(
  JAVA_CITIES.map((c) => [c.name, c]),
);

/**
 * Connected major Java highway & arterial network (Trans-Java Toll, Pantura,
 * Central Corridor, and Jalur Selatan) modeled as a weighted undirected graph G=(V,E).
 */
export const JAVA_HIGHWAY_EDGES: JavaHighwayEdge[] = [
  // Banten & Jabodetabek
  { from: 'Cilegon', to: 'Serang', distanceKm: 19 },
  { from: 'Serang', to: 'Tangerang', distanceKm: 64 },
  { from: 'Tangerang', to: 'Jakarta', distanceKm: 28 },
  { from: 'Jakarta', to: 'Depok', distanceKm: 26 },
  { from: 'Jakarta', to: 'Bekasi', distanceKm: 23 },
  { from: 'Depok', to: 'Bogor', distanceKm: 27 },
  { from: 'Bogor', to: 'Sukabumi', distanceKm: 60 },
  { from: 'Bogor', to: 'Cimahi', distanceKm: 118 },
  { from: 'Bekasi', to: 'Karawang', distanceKm: 46 },

  // Jawa Barat (Pantura, Cipularang, Cipali, Selatan)
  { from: 'Karawang', to: 'Purwakarta', distanceKm: 36 },
  { from: 'Karawang', to: 'Subang', distanceKm: 58 },
  { from: 'Purwakarta', to: 'Cimahi', distanceKm: 52 },
  { from: 'Purwakarta', to: 'Subang', distanceKm: 40 },
  { from: 'Cimahi', to: 'Bandung', distanceKm: 12 },
  { from: 'Sukabumi', to: 'Bandung', distanceKm: 96 },
  { from: 'Subang', to: 'Indramayu', distanceKm: 75 },
  { from: 'Subang', to: 'Sumedang', distanceKm: 54 },
  { from: 'Bandung', to: 'Sumedang', distanceKm: 47 },
  { from: 'Bandung', to: 'Garut', distanceKm: 64 },
  { from: 'Sumedang', to: 'Majalengka', distanceKm: 44 },
  { from: 'Majalengka', to: 'Cirebon', distanceKm: 48 },
  { from: 'Indramayu', to: 'Cirebon', distanceKm: 54 },
  { from: 'Cirebon', to: 'Kuningan', distanceKm: 36 },
  { from: 'Garut', to: 'Tasikmalaya', distanceKm: 54 },
  { from: 'Tasikmalaya', to: 'Ciamis', distanceKm: 20 },
  { from: 'Kuningan', to: 'Ciamis', distanceKm: 55 },
  { from: 'Ciamis', to: 'Banjar', distanceKm: 27 },

  // Jawa Barat <-> Jawa Tengah
  { from: 'Cirebon', to: 'Tegal', distanceKm: 74 },
  { from: 'Banjar', to: 'Cilacap', distanceKm: 68 },
  { from: 'Banjar', to: 'Purwokerto', distanceKm: 88 },
  { from: 'Tegal', to: 'Purwokerto', distanceKm: 92 },

  // Jawa Tengah & DI Yogyakarta
  { from: 'Tegal', to: 'Pekalongan', distanceKm: 65 },
  { from: 'Pekalongan', to: 'Semarang', distanceKm: 95 },
  { from: 'Purwokerto', to: 'Cilacap', distanceKm: 48 },
  { from: 'Purwokerto', to: 'Magelang', distanceKm: 132 },
  { from: 'Cilacap', to: 'Kulon Progo', distanceKm: 138 },
  { from: 'Semarang', to: 'Salatiga', distanceKm: 48 },
  { from: 'Semarang', to: 'Demak', distanceKm: 28 },
  { from: 'Demak', to: 'Kudus', distanceKm: 27 },
  { from: 'Demak', to: 'Jepara', distanceKm: 46 },
  { from: 'Kudus', to: 'Jepara', distanceKm: 34 },
  { from: 'Kudus', to: 'Pati', distanceKm: 26 },
  { from: 'Pati', to: 'Rembang', distanceKm: 38 },
  { from: 'Pati', to: 'Blora', distanceKm: 56 },
  { from: 'Rembang', to: 'Blora', distanceKm: 36 },
  { from: 'Salatiga', to: 'Magelang', distanceKm: 46 },
  { from: 'Salatiga', to: 'Surakarta (Solo)', distanceKm: 52 },
  { from: 'Magelang', to: 'Sleman', distanceKm: 33 },
  { from: 'Sleman', to: 'Yogyakarta', distanceKm: 12 },
  { from: 'Yogyakarta', to: 'Bantul', distanceKm: 13 },
  { from: 'Yogyakarta', to: 'Kulon Progo', distanceKm: 29 },
  { from: 'Yogyakarta', to: 'Gunung Kidul', distanceKm: 39 },
  { from: 'Yogyakarta', to: 'Klaten', distanceKm: 31 },
  { from: 'Klaten', to: 'Surakarta (Solo)', distanceKm: 33 },
  { from: 'Gunung Kidul', to: 'Pacitan', distanceKm: 68 },

  // Jawa Tengah <-> Jawa Timur
  { from: 'Rembang', to: 'Tuban', distanceKm: 65 },
  { from: 'Blora', to: 'Bojonegoro', distanceKm: 64 },
  { from: 'Blora', to: 'Ngawi', distanceKm: 66 },
  { from: 'Surakarta (Solo)', to: 'Ngawi', distanceKm: 82 },
  { from: 'Surakarta (Solo)', to: 'Magetan', distanceKm: 72 },
  { from: 'Surakarta (Solo)', to: 'Pacitan', distanceKm: 98 },

  // Jawa Timur
  { from: 'Tuban', to: 'Bojonegoro', distanceKm: 44 },
  { from: 'Tuban', to: 'Lamongan', distanceKm: 54 },
  { from: 'Bojonegoro', to: 'Lamongan', distanceKm: 68 },
  { from: 'Bojonegoro', to: 'Nganjuk', distanceKm: 65 },
  { from: 'Lamongan', to: 'Gresik', distanceKm: 29 },
  { from: 'Gresik', to: 'Surabaya', distanceKm: 22 },
  { from: 'Ngawi', to: 'Madiun', distanceKm: 34 },
  { from: 'Ngawi', to: 'Nganjuk', distanceKm: 58 },
  { from: 'Magetan', to: 'Madiun', distanceKm: 25 },
  { from: 'Madiun', to: 'Ponorogo', distanceKm: 30 },
  { from: 'Madiun', to: 'Nganjuk', distanceKm: 49 },
  { from: 'Pacitan', to: 'Ponorogo', distanceKm: 78 },
  { from: 'Ponorogo', to: 'Trenggalek', distanceKm: 51 },
  { from: 'Trenggalek', to: 'Tulungagung', distanceKm: 33 },
  { from: 'Tulungagung', to: 'Kediri', distanceKm: 31 },
  { from: 'Tulungagung', to: 'Blitar', distanceKm: 34 },
  { from: 'Nganjuk', to: 'Kediri', distanceKm: 34 },
  { from: 'Nganjuk', to: 'Jombang', distanceKm: 41 },
  { from: 'Kediri', to: 'Jombang', distanceKm: 44 },
  { from: 'Kediri', to: 'Blitar', distanceKm: 43 },
  { from: 'Jombang', to: 'Mojokerto', distanceKm: 29 },
  { from: 'Mojokerto', to: 'Surabaya', distanceKm: 51 },
  { from: 'Mojokerto', to: 'Sidoarjo', distanceKm: 39 },
  { from: 'Surabaya', to: 'Sidoarjo', distanceKm: 25 },
  { from: 'Blitar', to: 'Malang', distanceKm: 76 },
  { from: 'Sidoarjo', to: 'Malang', distanceKm: 68 },
  { from: 'Sidoarjo', to: 'Pasuruan', distanceKm: 41 },
  { from: 'Malang', to: 'Pasuruan', distanceKm: 56 },
  { from: 'Malang', to: 'Lumajang', distanceKm: 112 },
  { from: 'Pasuruan', to: 'Probolinggo', distanceKm: 42 },
  { from: 'Probolinggo', to: 'Lumajang', distanceKm: 49 },
  { from: 'Probolinggo', to: 'Situbondo', distanceKm: 97 },
  { from: 'Lumajang', to: 'Jember', distanceKm: 64 },
  { from: 'Jember', to: 'Bondowoso', distanceKm: 34 },
  { from: 'Jember', to: 'Banyuwangi', distanceKm: 102 },
  { from: 'Bondowoso', to: 'Situbondo', distanceKm: 36 },
  { from: 'Situbondo', to: 'Banyuwangi', distanceKm: 92 },
];
