import { useContext, useState, useEffect, useMemo, useRef } from "react"
import MapView from '@arcgis/core/views/MapView'
import Point from '@arcgis/core/geometry/Point'
import Graphic from '@arcgis/core/Graphic'
import GraphicsLayer from '@arcgis/core/layers/GraphicsLayer'
import PictureMarkerSymbol from "@arcgis/core/symbols/PictureMarkerSymbol"
import TextSymbol from "@arcgis/core/symbols/TextSymbol"
import Multipoint from '@arcgis/core/geometry/Multipoint'
import MapCtx from "../context"
import { mapHitTest, projectMarkerMap } from "./utils"

// Types
import type { ArcgisMap } from '@arcgis/map-components/components/arcgis-map'
import type { ImmediateClickEvent } from '@arcgis/core/views/input/types'
import * as AppTypes from '@/context/App/types'
import { ProjectInterface } from "../../../context/App/types"

/**
* Returns filtered capital projects
**/
export const useFilterProjects = (projects: ProjectInterface[]) => {
  const { filters } = useContext(MapCtx)

  return useMemo(
    () => projects.filter(project => filters.some(filter => filter === project.type)),
    [projects, filters]
  )
}

/**
* Handles map creation and changes to capital projects input
**/
export const useSetMapView = (mapRef: React.RefObject<ArcgisMap | null>, projects: AppTypes.ProjectInterface[]) => {
  const [view, setView] = useState<MapView | null>(null)

  useCreateMapView(mapRef, setView)
  useUpdateMapExtent(view, projects)
  useSetMapGraphics(projects, view)
}

/**
* Debounces values for improved map stability
**/
export const useDebounce = <T>(value: T, delay: number): T => { // Debouncer
  const [state, setState] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setState(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return state
}

/**
* Wires up the arcgis-map element: graphics layers and click selection
**/
const useCreateMapView = (mapRef: React.RefObject<ArcgisMap | null>, setView: React.Dispatch<React.SetStateAction<MapView | null>>) => {
  const { dispatch } = useContext(MapCtx)

  useEffect(() => {
    const mapElement = mapRef.current
    if(!mapElement) return

    const onViewReady = () => {
      const map = mapElement.map
      if(!map || map.findLayerById('pointGraphicsLayer')) {
        setView(mapElement.view)
        return
      }

      map.addMany([
        new GraphicsLayer({ id: 'pointGraphicsLayer' }),
        new GraphicsLayer({ id: 'textGraphicsLayer', minScale: 20000 })
      ])

      setView(mapElement.view)
    }

    const onClick = async (e: CustomEvent<ImmediateClickEvent>) => {
      const results = (await mapElement.view.hitTest(e.detail)).results

      const mapHit = mapHitTest(results)

      if(mapHit) {
        const hit = mapHit as AppTypes.MapHitInterface
        dispatch({ type: 'SET_SELECTION', payload: hit.graphic.attributes.uuid })
      } else dispatch({ type: 'SET_SELECTION', payload: '' })
    }

    mapElement.addEventListener('arcgisViewReadyChange', onViewReady)
    mapElement.addEventListener('arcgisViewImmediateClick', onClick)

    // Handles an element that is already ready before the listener attaches
    if(mapElement.ready) onViewReady()

    return () => {
      mapElement.removeEventListener('arcgisViewReadyChange', onViewReady)
      mapElement.removeEventListener('arcgisViewImmediateClick', onClick)
    }
  }, [dispatch, mapRef, setView])
}

/**
* Handles active capital projects map graphics
**/
const useSetMapGraphics = (projects: AppTypes.ProjectInterface[], view: MapView | null) => {

  useEffect(() => {
    if(!view) return

    const pointGraphicsLayer = view.map?.findLayerById('pointGraphicsLayer') as GraphicsLayer | undefined
    const textGraphicsLayer = view.map?.findLayerById('textGraphicsLayer') as GraphicsLayer | undefined
    if(!pointGraphicsLayer || !textGraphicsLayer) return
    pointGraphicsLayer.removeAll()
    textGraphicsLayer.removeAll()

    projects.forEach(project => {
      const point = new Point({
        longitude: project.xCoordinate,
        latitude: project.yCoordinate
      })

      const pictureMarker = new PictureMarkerSymbol({
        url: projectMarkerMap.get(project.type),
        width: "32px",
        height: "32px",
        yoffset: "14px"
      })

      const graphic = new Graphic({
        geometry: point,
        symbol: pictureMarker,
        attributes: { uuid: project.uuid }
      })

      const labelText = new TextSymbol({
        text: project.name,
        color: "#FFFFFF",
        yoffset: -14,
        font: { size: 10 }
      })

      const label = new Graphic({
        geometry: point,
        symbol: labelText
      })

      pointGraphicsLayer.add(graphic)
      textGraphicsLayer.add(label)
    })
  }, [view, projects])
}

/**
* Handles map extent update
**/
const useUpdateMapExtent = (view: MapView | null, projects: AppTypes.ProjectInterface[]) => {
  const prevUuidsRef = useRef<string>('')

  useEffect(() => {
    if(!view) return

    const uuids = projects.map(p => p.uuid).sort().join(',')
    if(uuids === prevUuidsRef.current) return
    prevUuidsRef.current = uuids

    if(projects.length) {
      const multipoint = new Multipoint({
        points: projects.map(project => [project.xCoordinate, project.yCoordinate])
      })

      const viewExtent = multipoint.extent

      if(viewExtent) {
        view.goTo(viewExtent.expand(1.1), {
          animate: true,
          duration: 300
        }).catch(err => console.log(err))
      }
    }
  }, [view, projects])
}