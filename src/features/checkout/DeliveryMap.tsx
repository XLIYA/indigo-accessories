import { MapContainer, TileLayer, CircleMarker, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
type Props = { point: [number, number] | null; change: (point: [number, number]) => void }
function Pin({ point, change }: Props) {
  useMapEvents({
    click({ latlng }) {
      change([latlng.lat, latlng.lng])
    },
  })
  return point ? (
    <CircleMarker
      center={point}
      color="#151611"
      fillColor="#e85aa7"
      fillOpacity={1}
      radius={10}
    />
  ) : null
}
export default function DeliveryMap(props: Props) {
  return (
    <MapContainer className="delivery-map" center={props.point ?? [35.7, 51.4]} zoom={12}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Pin {...props} />
    </MapContainer>
  )
}
