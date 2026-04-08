/**
 * Minimal repro: react-map-gl event handler types
 *
 * Without GVS: passes (e is MapMouseEvent)
 * With GVS: "Parameter 'e' implicitly has an 'any' type"
 *
 * TypeScript resolves react-map-gl through the GVS realpath in the
 * global store, and some consumer-visible type context is lost.
 * In this repro, that shows up as the onClick event parameter
 * collapsing to any under plain tsc.
 */
import Map from "react-map-gl/mapbox";

export function MyMap() {
  return (
    <Map
      mapboxAccessToken="pk.test"
      initialViewState={{ longitude: -122.4, latitude: 37.8, zoom: 14 }}
      style={{ width: 600, height: 400 }}
      onClick={(e) => {
        console.log(e.lngLat);
      }}
    />
  );
}
