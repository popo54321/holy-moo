import { describe, expect, it } from 'vitest'
import { leavesApp } from '../core/device/native.ts'

describe('Android app links', () => {
  it('sends links to other sites to the phone browser, and keeps the app’s own pages', () => {
    const app = 'https://localhost'
    expect(leavesApp('https://github.com/popo54321/holy-moo/releases/latest', app)).toBe(true)
    expect(leavesApp('https://www.google.com/maps/search/?api=1&query=x', app)).toBe(true)
    expect(leavesApp('https://localhost/#today', app)).toBe(false)
    expect(leavesApp('#app-and-updates', app)).toBe(false)
    expect(leavesApp('mailto:someone@example.com', app)).toBe(false)
  })
})

describe('a download from inside the Android app', () => {
  it('is left to Android, which opens the whole browser; other sites keep the small window', async () => {
    const { isDownloadPage, ANDROID_GET_PAGE, ANDROID_RELEASES_PAGE, LIVE_WEB_APP } = await import('../core/device/android.ts')
    expect(isDownloadPage(ANDROID_GET_PAGE)).toBe(true)
    expect(isDownloadPage(ANDROID_RELEASES_PAGE)).toBe(true)
    expect(isDownloadPage(LIVE_WEB_APP)).toBe(false)
    expect(isDownloadPage('https://www.google.com/maps/')).toBe(false)
  })
})
