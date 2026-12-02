import { describe, expect, it } from 'vitest';
import { findGraphRoutes } from '../javaRouting';
import { JAVA_CITIES } from '../../data/javaCities';

describe('Java Island Highway Graph Routing Engine', () => {
  it('connects all 68 Java cities without isolated components', () => {
    for (const city of JAVA_CITIES) {
      if (city.name === 'Jakarta') continue;
      const routes = findGraphRoutes('Jakarta', city.name, 1);
      expect(routes.length).toBeGreaterThanOrEqual(1);
      expect(routes[0].pathCities[0]).toBe('Jakarta');
      expect(routes[0].pathCities[routes[0].pathCities.length - 1]).toBe(city.name);
      expect(routes[0].distanceKm).toBeGreaterThan(0);
    }
  });

  it('produces shortest + alternative routes for Jakarta to Surabaya', () => {
    const routes = findGraphRoutes('Jakarta', 'Surabaya', 3);
    expect(routes.length).toBeGreaterThanOrEqual(2);
    expect(routes[0].distanceKm).toBeLessThanOrEqual(routes[1].distanceKm);
    expect(routes[0].coordinates.length).toBe(routes[0].pathCities.length);
  });

  it('finds valid west-to-east full Java route from Cilegon to Banyuwangi', () => {
    const routes = findGraphRoutes('Cilegon', 'Banyuwangi', 2);
    expect(routes.length).toBeGreaterThanOrEqual(1);
    expect(routes[0].distanceKm).toBeGreaterThan(800);
  });
});
