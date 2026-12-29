import './proto/shim.ts'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.ts'
import App from './App.tsx'
import ProtoApp from './proto/ProtoApp.tsx'
import { inPcFrame } from './proto/pc.ts'
import { PROTO } from './proto/proto.ts'
import { seedSample } from './proto/sample.ts'
import { setUpInstall } from './install/install.ts'
import { getLang } from './i18n/lang.ts'
import { isNative, setUpNative } from './install/native.ts'
import { setUpPhoneFix } from './install/phoneFix.ts'

// Before anything is drawn: the phone layout even when the phone asks for the desktop site.
if (!inPcFrame) setUpPhoneFix()

if (isNative()) {
  // The Android app: its own links, files and printing, and its own updates (HANDOVER "Android app").
  setUpNative()
  void import('./install/androidUpdate.ts').then((m) => m.startNativeUpdates())
  // Reminders (HANDOVER "Reminders"): none are planned until someone turns one on.
  void import('./reminders/notify.ts').then((m) => m.startReminders())
} else if (!PROTO) {
  setUpInstall()
}
if (PROTO) seedSample()
document.documentElement.lang = getLang()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {PROTO ? <ProtoApp /> : <App />}
  </StrictMode>,
)
