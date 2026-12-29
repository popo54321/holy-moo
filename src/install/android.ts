// The "Download for Android" link: our own page (public/android/index.html) with the newest APK beside it. The APK is
// built by .github/workflows/android.yml and copied there by deploy.yml (HANDOVER.md, "Android app").

/** The Android app's package id. Never change it: phones treat a new id as a different app. */
export const ANDROID_PACKAGE = 'io.github.popo54321.destinyatlas'

const RELEASES = 'https://github.com/popo54321/holy-moo/releases'

/** The page that lists every Android release. */
export const ANDROID_RELEASES_PAGE = `${RELEASES}/latest`

/** The live web app, which iPhones add to the home screen. */
export const LIVE_WEB_APP = 'https://popo54321.github.io/holy-moo/'

/** The page with the newest APK and the steps. Not the APK itself: a download started from no page gets stuck in other apps' browser windows. */
export const ANDROID_GET_PAGE = `${LIVE_WEB_APP}android/`

/** Links that lead to a file to install. The Android app opens these in the phone's whole browser, not in a small window over the app. */
export const isDownloadPage = (href: string): boolean => href.startsWith(ANDROID_GET_PAGE) || href.startsWith(RELEASES)

/**
 * True in a browser on an Android phone or tablet, and not inside the installed app (opened
 * from the home screen, or by the Android app, which tells the page it came from
 * "android-app://" plus its package id). There the APK download is the main button in App
 * and updates.
 */
export function showAndroidDownload(opts: { userAgent: string; standalone: boolean; referrer: string }): boolean {
  if (!/Android/i.test(opts.userAgent)) return false
  if (opts.standalone) return false
  return !opts.referrer.startsWith(`android-app://${ANDROID_PACKAGE}`)
}
