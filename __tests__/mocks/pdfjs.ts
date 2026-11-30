import { vi } from 'vitest'

export const createMockPage = (overrides: Record<string, unknown> = {}) => {
  const view = (overrides.view ?? [0, 0, 595, 842]) as number[]
  const rotate = (overrides.rotate ?? 0) as number
  const viewWidth = view[2]! - view[0]!
  const viewHeight = view[3]! - view[1]!
  return {
    view,
    rotate,
    getAnnotations: vi.fn(() => Promise.resolve([])),
    getTextContent: vi.fn(() => Promise.resolve({ items: [] })),
    getViewport: vi.fn(
      ({
        scale = 1,
        rotation = rotate,
      }: { scale?: number; rotation?: number } = {}) => {
        const [width, height] =
          rotation % 180 === 0
            ? [viewWidth, viewHeight]
            : [viewHeight, viewWidth]
        return {
          width: width * scale,
          height: height * scale,
          scale,
          clone: vi.fn(
            ({
              scale: newScale,
            }: { scale?: number; dontFlip?: boolean } = {}) => ({
              width: width * (newScale ?? scale),
              height: height * (newScale ?? scale),
              scale: newScale ?? scale,
            })
          ),
        }
      }
    ),
    render: vi.fn(() => ({ promise: Promise.resolve() })),
    ...overrides,
  }
}

export const createMockDoc = (
  numPages = 3,
  overrides?: Record<string, unknown>
) => {
  const pages = Array.from({ length: numPages }, () => createMockPage())
  return {
    _pdfInfo: {},
    annotationStorage: { size: 0 },
    getData: vi.fn(() => Promise.resolve(new Uint8Array([1, 2, 3]))),
    getMetadata: vi.fn(() =>
      Promise.resolve({ contentDispositionFilename: 'document.pdf' })
    ),
    getPage: vi.fn((num: number) => Promise.resolve(pages[num - 1])),
    saveDocument: vi.fn(() => Promise.resolve(new Uint8Array([4, 5, 6]))),
    destroy: vi.fn(),
    numPages,
    ...overrides,
  }
}

export const createMockLoadingTask = (
  doc: ReturnType<typeof createMockDoc>,
  overrides?: Record<string, unknown>
) => ({
  onPassword: null as
    | ((callback: (password: unknown) => void, response: number) => void)
    | null,
  onProgress: null as
    | ((params: { loaded: number; total: number }) => void)
    | null,
  destroy: vi.fn(),
  promise: Promise.resolve(doc),
  ...overrides,
})
