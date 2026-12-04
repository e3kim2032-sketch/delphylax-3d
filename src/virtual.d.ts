/** the real photos in public/photos, as paths relative to that folder (see vite.config.ts) */
declare module 'virtual:photos' {
  const files: string[]
  export default files
}

/** the CAD files of old versions in public/models/versions, by file name (see vite.config.ts) */
declare module 'virtual:models' {
  const files: string[]
  export default files
}
