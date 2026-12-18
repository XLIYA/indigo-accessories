import { TileLayer } from 'react-leaflet'
// Leaflet requires an HTML string for visible attribution in its control.
export function OpenStreetMapLayer() {
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  )
}
