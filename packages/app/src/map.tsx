/**
 * Test 3: react-map-gl event handler types
 *
 * Without GVS: passes (e is MapMouseEvent)
 * With GVS: "Parameter 'e' implicitly has an 'any' type"
 *
 * NOT fixed by packageExtensions — deeper symlink resolution issue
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
