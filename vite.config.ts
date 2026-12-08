import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * `virtual:photos` is the list of the real photos in public/photos (paths relative to that
 * folder, e.g. "materials/esp32-1.jpg"). A page shows a photo only when its file is in the
 * list, so dropping a file into the folder is all it takes to add one, and a missing photo
 * never leaves a broken picture. The list is read when the dev server starts or the site
 * is built: restart the dev server after adding photos.
 */
function photos(): Plugin {
  const id = 'virtual:photos'
  const walk = (dir: string, base = ''): string[] =>
    existsSync(dir)
      ? readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(join(dir, e.name), `${base}${e.name}/`) : /\.(jpe?g|png|webp|avif)$/i.test(e.name) ? [`${base}${e.name}`] : [],
        )
      : []
  /**
   * `virtual:models` is the same for the CAD files of old versions: the files in
   * public/models/versions, by name ("floodscout-v1.stl"). GLB, glTF, STL and OBJ can be
   * drawn. A version with no file has no 3D model: nothing is ever modelled to fill a gap.
   */
  const models = 'virtual:models'
  const cad = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter((name) => /\.(glb|gltf|stl|obj)$/i.test(name)) : [])
  return {
    name: 'delphylax-photos',
    resolveId: (source) => (source === id || source === models ? `\0${source}` : null),
    load: (resolved) =>
      resolved === `\0${id}`
        ? `export default ${JSON.stringify(walk(join(process.cwd(), 'public/photos')).sort())}`
        : resolved === `\0${models}`
          ? `export default ${JSON.stringify(cad(join(process.cwd(), 'public/models/versions')).sort())}`
          : null,
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), photos()],
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      // the four site pages (Robot, Journey, Materials, Team) and the unlinked funding pitch deck
      // at /pitch/. The engineering test simulator (simulator/index.html) is off the website
      // (Eddie, Dec 8, 2026): it is not built and runs only with `npm run dev`, at /simulator/
      input: { main: 'index.html', journey: 'journey/index.html', materials: 'materials/index.html', team: 'team/index.html', pitch: 'pitch/index.html' },
      output: {
        /**
         * Keep the 3D engine out of the first load. Anything the text pages need
         * (React, the store) goes in `vendor`, animation libraries in `motion`, and
         * three.js itself in `three`, and every other package (its React bindings,
         * post-processing and all of their helpers) in `r3f`. `three` and `r3f` are only
         * fetched with the lazy 3D chunks; the knight's chunk needs `three` alone. The 3D group has to take all of those helpers: a helper left in an
         * app chunk makes `r3f` import that chunk back, and the circular load breaks
         * the production build.
         */
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'vendor', test: /node_modules[\\/](react|react-dom|scheduler|zustand|use-sync-external-store)[\\/]/, priority: 30 },
            { name: 'motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils|gsap|lenis)[\\/]/, priority: 20 },
            // three.js itself, on its own: the knight (src/ui/knight) needs only this, on every page
            { name: 'three', test: /node_modules[\\/]three[\\/]build[\\/]/, priority: 15 },
            { name: 'r3f', test: /node_modules[\\/](?!(?:react|react-dom|scheduler|zustand|use-sync-external-store|framer-motion|motion-dom|motion-utils|gsap|lenis|lucide-react)[\\/])/, priority: 10 },
          ],
        },
      },
    },
  },
})
