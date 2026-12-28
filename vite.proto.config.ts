// The prototype's try-out page: today's app and the new version in one build with few files, because the page it is
// put on takes a limited number of them. `VITE_PROTO=1 npx vite build --config vite.proto.config.ts --outDir …`
// It is never part of the live app.
import { defineConfig, mergeConfig } from 'vite'
import base from './vite.config.ts'

/** Which file a part of the app goes in: one for each art and each page, one for all they share. */
const fileOf = (id: string): string | null => {
  const m = id.match(/\/src\/(arts|pages|sections)\/([^/]+)\//)
  return m ? (m[1] === 'arts' ? m[2] : `p-${m[2]}`) : null
}
const merged = mergeConfig(base, defineConfig({}))
merged.build.chunkImportMap = false
merged.build.rolldownOptions = {
  output: {
    // Plain names: the page keeps each version whole by itself.
    entryFileNames: 'assets/[name].js',
    chunkFileNames: 'assets/[name].js',
    assetFileNames: 'assets/[name][extname]',
    strictExecutionOrder: true,
    codeSplitting: {
      groups: [
        { name: 'styles', test: /\.css$/ },
        { name: 'libs', test: /node_modules[\\/]/ },
        { name: fileOf },
      ],
    },
  },
}
export default merged
