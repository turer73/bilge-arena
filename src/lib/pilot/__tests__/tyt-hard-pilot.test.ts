import { describe, expect, it } from 'vitest'
import { readTytHardPilotLinks } from '../tyt-hard-pilot'

const open = {
  TYT_HARD_PILOT_ENABLED: 'true',
  TYT_HARD_PILOT_PDF_URL: 'https://example.com/pilot.pdf',
  TYT_HARD_PILOT_FORM_URL: 'https://example.com/form',
}

describe('readTytHardPilotLinks', () => {
  it('returns both links when the pilot is enabled', () => {
    expect(readTytHardPilotLinks(open)).toEqual({
      pdfUrl: 'https://example.com/pilot.pdf',
      formUrl: 'https://example.com/form',
    })
  })

  it('is closed by default', () => {
    expect(readTytHardPilotLinks({ ...open, TYT_HARD_PILOT_ENABLED: undefined })).toBeNull()
  })

  it('is closed when a link is missing or not https', () => {
    expect(readTytHardPilotLinks({ ...open, TYT_HARD_PILOT_PDF_URL: undefined })).toBeNull()
    expect(readTytHardPilotLinks({ ...open, TYT_HARD_PILOT_FORM_URL: 'http://example.com/form' })).toBeNull()
    expect(readTytHardPilotLinks({ ...open, TYT_HARD_PILOT_FORM_URL: 'javascript:alert(1)' })).toBeNull()
    expect(readTytHardPilotLinks({ ...open, TYT_HARD_PILOT_PDF_URL: 'not a url' })).toBeNull()
  })
})
