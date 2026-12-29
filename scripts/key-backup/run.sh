#!/usr/bin/env bash
# Checks that the key opens and is the one the app is signed with, then locks it. Prints no secret.
set -euo pipefail
umask 077
WANT="${WANT_FINGERPRINT:-0B:B7:3B:8D:A7:E4:19:46:D7:6F:2A:CB:24:0A:CD:32:D1:F6:4B:D4:D2:36:0E:C7:26:54:49:2C:85:2C:D5:9B}"
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
export KEY_FILE="$WORK/key.p12" OUT_FILE="${OUT_FILE:-out/holy-moo-android-key.html}"
base64 -d <<< "$KEY_B64" > "$KEY_FILE"
# Reading the private key needs the password; listing the certificate alone does not prove it.
if ! keytool -importkeystore -srckeystore "$KEY_FILE" -srcstoretype PKCS12 -srcstorepass:env ANDROID_KEYSTORE_PASSWORD \
  -srcalias destiny-atlas -destkeystore "$WORK/check.p12" -deststoretype PKCS12 -deststorepass:env ANDROID_KEYSTORE_PASSWORD \
  > /dev/null 2>&1; then
  echo "::error::The saved password doesn't open the saved key."; exit 1
fi
LIST="$(keytool -list -v -keystore "$KEY_FILE" -storetype PKCS12 -alias destiny-atlas -storepass:env ANDROID_KEYSTORE_PASSWORD 2> /dev/null)"
if ! grep -qF "$WANT" <<< "$LIST"; then
  echo "::error::This isn't the key the app is signed with."; exit 1
fi
echo "The key opens with its password and matches the app."
mkdir -p "$(dirname "$OUT_FILE")"
node "$HERE/lock.mjs"
