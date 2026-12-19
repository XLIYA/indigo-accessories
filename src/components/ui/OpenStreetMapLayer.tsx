import { createPortal } from 'react-dom'
import { useEffect, useRef, useState } from 'react'
import { DomEvent, divIcon } from 'leaflet'
import { MapPin, Minus, Plus } from 'lucide-react'
import { Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Button } from './button'

export function OpenStreetMapLayer() {
  const map = useMap()
  // Keep the Leaflet credit without the default inline flag artwork.
  useEffect(() => {
    map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>')
  }, [map])
  return (
    <TileLayer
      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
    />
  )
}

export function MapZoom() {
  const container = useRef<HTMLDivElement>(null)
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const [zoom, setZoom] = useState(map.getZoom())
  useEffect(() => {
    const element = container.current!
    DomEvent.disableClickPropagation(element)
    return () => {
      DomEvent.off(element)
    }
  }, [])
  return (
    <div
      ref={container}
      className="delivery-zoom leaflet-control"
      role="group"
      aria-label="بزرگ‌نمایی نقشه"
    >
      <Button
        type="button"
        aria-label="بزرگ‌نمایی"
        disabled={zoom >= map.getMaxZoom()}
        onClick={() => map.zoomIn()}
      >
        <Plus size={19} aria-hidden="true" />
      </Button>
      <Button
        type="button"
        aria-label="کوچک‌نمایی"
        disabled={zoom <= map.getMinZoom()}
        onClick={() => map.zoomOut()}
      >
        <Minus size={19} aria-hidden="true" />
      </Button>
    </div>
  )
}

export function DeliveryMarker({ point }: { point: [number, number] }) {
  // Leaflet positions the marker. React owns its contents.
  const [marker] = useState(() => {
    const target = document.createElement('span')
    const icon = divIcon({
      html: target,
      className: 'delivery-pin',
      iconSize: [34, 34],
      iconAnchor: [17, 33],
    })
    return { target, icon }
  })
  return (
    <>
      <Marker position={point} icon={marker.icon} interactive={false} keyboard={false} />
      {createPortal(
        <MapPin
          size={34}
          aria-hidden="true"
          color="var(--color-ink)"
          fill="var(--color-pink)"
        />,
        marker.target,
      )}
    </>
  )
}
