declare module 'maplibre-gl' {
  export class Map {
    constructor(options: unknown)
    [key: string]: any
  }

  export class Marker {
    constructor(options?: unknown)
    [key: string]: any
  }

  export function setWorkerUrl(url: string): void
}
