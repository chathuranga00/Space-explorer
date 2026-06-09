import * as THREE from 'three'

type TextureCallback = (texture: THREE.Texture) => void

class TextureManager {
  private loader = new THREE.TextureLoader()
  private cache = new Map<string, THREE.Texture>()
  private panelTextures = new Set<THREE.Texture>()

  loadJpg(
    url: string,
    onLoad?: TextureCallback,
    onError?: (err: unknown) => void,
  ): THREE.Texture {
    const cached = this.cache.get(url)
    if (cached) {
      onLoad?.(cached)
      return cached
    }

    const texture = this.loader.load(
      url,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.wrapS = THREE.RepeatWrapping
        tex.wrapT = THREE.RepeatWrapping
        this.cache.set(url, tex)
        onLoad?.(tex)
      },
      undefined,
      (err) => onError?.(err),
    )

    return texture
  }

  trackPanelTexture(texture: THREE.Texture) {
    this.panelTextures.add(texture)
  }

  loadPanelJpg(url: string, onLoad?: TextureCallback): THREE.Texture {
    const texture = this.loadJpg(url, (tex) => {
      this.panelTextures.add(tex)
      onLoad?.(tex)
    })
    this.panelTextures.add(texture)
    return texture
  }

  disposePanelTextures() {
    this.panelTextures.forEach((tex) => {
      tex.dispose()
      for (const [key, cached] of this.cache.entries()) {
        if (cached === tex) this.cache.delete(key)
      }
    })
    this.panelTextures.clear()
  }

  disposeAll() {
    this.cache.forEach((tex) => tex.dispose())
    this.cache.clear()
    this.panelTextures.clear()
  }
}

export const textureManager = new TextureManager()

export const TEXTURE_URLS = {
  planetSurface: '/textures/planet_surface.jpg',
  panelBackground: '/textures/panel_bg.jpg',
} as const
