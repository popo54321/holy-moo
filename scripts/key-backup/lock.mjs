// Locks the Android signing key and its password into one web page that only BACKUP_PASSWORD opens.
// Run by .github/workflows/key-backup.yml. Built-in Node modules only: no outside code sees the key.
// It never prints the key or a password.
import { readFileSync, writeFileSync } from 'node:fs'
import { webcrypto as crypto } from 'node:crypto'

const { BACKUP_PASSWORD = '', ANDROID_KEYSTORE_PASSWORD = '', KEY_FILE, OUT_FILE } = process.env
// The locked page can be downloaded by others while it is on GitHub, so a short password won't do.
if (BACKUP_PASSWORD.trim() !== BACKUP_PASSWORD || BACKUP_PASSWORD.length < 20) {
  console.error('::error::BACKUP_PASSWORD must have at least 20 characters, with no space or new line at either end.')
  process.exit(1)
}
if (!ANDROID_KEYSTORE_PASSWORD || !KEY_FILE || !OUT_FILE) {
  console.error('::error::The Android key or its password is missing.')
  process.exit(1)
}

const ROUNDS = 1_000_000
const salt = crypto.getRandomValues(new Uint8Array(16))
const iv = crypto.getRandomValues(new Uint8Array(12))
const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(BACKUP_PASSWORD), 'PBKDF2', false, ['deriveKey'])
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
const plain = new TextEncoder().encode(JSON.stringify({
  file: readFileSync(KEY_FILE).toString('base64'), password: ANDROID_KEYSTORE_PASSWORD }))
const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain))

const b64 = (bytes) => Buffer.from(bytes).toString('base64')
const locked = JSON.stringify({ rounds: ROUNDS, salt: b64(salt), iv: b64(iv), data: b64(data) })
const page = readFileSync(new URL('./page.html', import.meta.url), 'utf8')
writeFileSync(OUT_FILE, page.replace('"LOCKED"', () => locked))
console.log('Locked page written.')
