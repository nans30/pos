interface BranchOsmMapProps {
  lat: number
  lng: number
  label: string
  className?: string
  zoomDelta?: number
}

export function BranchOsmMap({
  lat,
  lng,
  label,
  className = '',
  zoomDelta = 0.006,
}: BranchOsmMapProps) {
  const minLon = (lng - zoomDelta).toFixed(5)
  const minLat = (lat - zoomDelta * 0.72).toFixed(5)
  const maxLon = (lng + zoomDelta).toFixed(5)
  const maxLat = (lat + zoomDelta * 0.72).toFixed(5)

  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${lat.toFixed(5)}%2C${lng.toFixed(5)}`

  return (
    <iframe
      title={`OpenStreetMap for ${label}`}
      src={src}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className={`osm-map-frame ${className}`}
    />
  )
}
