import { afterEach } from 'vitest'

// DOM eslestiricileri ve React DOM temizligi yalniz DOM ortaminda yuklenir (jsdom projesi
// ya da `@vitest-environment jsdom` yorumlu .ts dosyasi). Node ortaminda RTL ve jest-dom'u
// her dosyada yuklemek gereksiz maliyet. Iki ortamin ortak mock'lari setup-mocks.tsx'te.
if (typeof document !== 'undefined') {
  await import('@testing-library/jest-dom/vitest')
  const { cleanup } = await import('@testing-library/react')

  // jsdom 31 gercek bir window.matchMedia getirdi ve 1024px genislikle degerlendiriyor;
  // eskiden fonksiyon hic yoktu ve testler dar (mobil) agaci varsayiyordu. Varsayilani
  // "hicbir medya sorgusu eslesmez" olarak sabitliyoruz; genis ekran isteyen test kendi
  // stub'ini (vi.stubGlobal ya da window.matchMedia atamasi) yine yazar.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  })

  // Her test sonrası React DOM temizliği
  afterEach(() => {
    cleanup()
  })
}
