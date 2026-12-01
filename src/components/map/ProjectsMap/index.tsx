import { useContext, useRef } from "react"
import '@arcgis/map-components/components/arcgis-map'
import '@arcgis/map-components/components/arcgis-search'
import '@arcgis/map-components/components/arcgis-home'
import '@arcgis/map-components/components/arcgis-zoom'
import '@arcgis/map-components/components/arcgis-expand'
import '@arcgis/map-components/components/arcgis-basemap-gallery'
import MapCtx from "../context"
import { useDebounce, useSetMapView, useFilterProjects } from './hooks'

// Types
import type { ArcgisMap } from '@arcgis/map-components/components/arcgis-map'
import { ProjectInterface } from "../../../context/App/types"

function ProjectsMap({ projects }: { projects: ProjectInterface[] }) {
  const { basemap } = useContext(MapCtx)
  const mapRef = useRef<ArcgisMap>(null)
  const filtered = useFilterProjects(projects)
  const debounced = useDebounce(filtered, 500)
  useSetMapView(mapRef, debounced)

  return (
    <arcgis-map
      ref={mapRef}
      className="w-full h-full calcite-mode-dark"
      basemap={basemap}
      center="-86.86897349,35.92531721"
      zoom={12}
    >
      <arcgis-search slot="top-right"></arcgis-search>
      <arcgis-home slot="top-right"></arcgis-home>
      <arcgis-zoom slot="top-right"></arcgis-zoom>
      <arcgis-expand slot="top-right">
        <arcgis-basemap-gallery></arcgis-basemap-gallery>
      </arcgis-expand>
    </arcgis-map>
  )
}

export default ProjectsMap
