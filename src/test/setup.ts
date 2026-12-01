import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// Mock ResizeObserver for ArcGIS
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}))

vi.mock('@arcgis/core/Map', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/views/MapView', () => ({
  default: vi.fn(() => ({}))
}))

// jsdom can't load the web components' CSS/assets, so stub the side-effect imports
vi.mock('@arcgis/map-components/components/arcgis-map', () => ({}))
vi.mock('@arcgis/map-components/components/arcgis-search', () => ({}))
vi.mock('@arcgis/map-components/components/arcgis-home', () => ({}))
vi.mock('@arcgis/map-components/components/arcgis-zoom', () => ({}))
vi.mock('@arcgis/map-components/components/arcgis-expand', () => ({}))
vi.mock('@arcgis/map-components/components/arcgis-basemap-gallery', () => ({}))

vi.mock('@arcgis/core/geometry/Point', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/Graphic', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/layers/GraphicsLayer', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/symbols/PictureMarkerSymbol', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/symbols/TextSymbol', () => ({
  default: vi.fn(() => ({}))
}))

vi.mock('@arcgis/core/geometry/Multipoint', () => ({
  default: vi.fn(() => ({}))
}))