/** The version of the package, stamped in by Vite at build time. */
declare const __APP_VERSION__: string

/** True on the page Vite serves while Zeus is developed, false in a build. */
declare const __APP_DEV__: boolean

/** A stylesheet imported for its effect: Vite bundles it (TypeScript 6 checks such imports). */
declare module '*.css'
