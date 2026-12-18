import { useQuery } from '@tanstack/react-query'
import { Button } from '../../components/ui/Controls'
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
function AddressSuggestion({
  point,
  apply,
}: {
  point: [number, number]
  apply: (address: string) => void
}) {
  const { data, isFetching, isError, refetch } = useQuery({
    queryKey: ['address', ...point],
    enabled: false,
    retry: false,
    gcTime: 0,
    queryFn: async ({ signal }) => {
      const url = new URL('https://photon.komoot.io/reverse')
      url.searchParams.set('lat', String(point[0]))
      url.searchParams.set('lon', String(point[1]))
      url.searchParams.set('limit', '1')
      const request = new AbortController()
      const abort = () => request.abort()
      signal.addEventListener('abort', abort, { once: true })
      const timeout = setTimeout(abort, 8000)
      try {
        const response = await fetch(url, {
          signal: request.signal,
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
          headers: { 'Accept-Language': 'fa' },
        })
        if (!response.ok) throw Error()
        const { features } = await response.json()
        const info = features?.[0]?.properties
        if (!info) return ''
        return [
          ...new Set(
            [info.city, info.district, info.street, info.name, info.housenumber].filter(
              (value): value is string => typeof value === 'string' && !!value.trim(),
            ),
          ),
        ]
          .join('، ')
          .slice(0, 220)
      } finally {
        signal.removeEventListener('abort', abort)
        clearTimeout(timeout)
      }
    },
  })
  return (
    <div className="fields" style={{ boxShadow: 'none', marginBlock: 12 }}>
      <small>برای پیشنهاد نشانی، مختصات نشان به سرویس Photon فرستاده می‌شود.</small>
      <Button
        type="button"
        className="text-link"
        pending={isFetching}
        onClick={() => void refetch()}
      >
        دریافت نشانی پیشنهادی
      </Button>
      {data ? (
        <div role="status">
          <p>{data}</p>
          <Button type="button" className="button button-ghost" onClick={() => apply(data)}>
            جای‌گذاری در نشانی
          </Button>
        </div>
      ) : (
        (isError || data === '') && (
          <p role="status">نشانی پیدا نشد. نشانی را دستی بنویس یا نشان را جابه‌جا کن.</p>
        )
      )}
    </div>
  )
}
export default function DeliveryMap({
  apply,
  ...props
}: Props & { apply: (address: string) => void }) {
  return (
    <>
      <MapContainer className="delivery-map" center={props.point ?? [35.7, 51.4]} zoom={12}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Pin {...props} />
      </MapContainer>
      {props.point && <AddressSuggestion point={props.point} apply={apply} />}
    </>
  )
}
