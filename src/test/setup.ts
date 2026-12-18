import '@testing-library/jest-dom/vitest'

Object.defineProperty(window, 'scrollTo', {
  configurable: true,
  value: () => undefined,
})

// jsdom does not implement pointer capture or scrolling used by Radix.
HTMLElement.prototype.hasPointerCapture ??= () => false
HTMLElement.prototype.releasePointerCapture ??= () => undefined
HTMLElement.prototype.scrollIntoView ??= () => undefined
