/**
 * FinSight AI — Vitest Setup File
 */

import { beforeAll, afterAll } from 'vitest'

beforeAll(() => {
  // Mock window.matchMedia for Recharts & responsive hooks
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  })
})
