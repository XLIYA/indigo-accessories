import { MapContainer, useMapEvents } from 'react-leaflet'
import {
  OpenStreetMapLayer,
  MapZoom,
  DeliveryMarker,
} from '../../components/ui/OpenStreetMapLayer'
import 'leaflet/dist/leaflet.css'

type Props = { point: [number, number] | null; change: (point: [number, number]) => void }

function Pin({ point, change }: Props) {
  useMapEvents({
    click({ latlng }) {
      change([latlng.lat, latlng.lng])
    },
  })
  return point ? <DeliveryMarker point={point} /> : null
}
export default function DeliveryMap(props: Props) {
  return (
    <MapContainer
      className="delivery-map"
      center={props.point ?? [35.7, 51.4]}
      zoom={15}
      zoomControl={false}
    >
      <OpenStreetMapLayer />
      <MapZoom />
      <Pin {...props} />
    </MapContainer>
  )
}
