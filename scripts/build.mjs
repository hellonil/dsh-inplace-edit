import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import esbuild from 'esbuild'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

await mkdir(resolve(root, 'lib'), { recursive: true })

await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['src/host.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2024',
  packages: 'external',
  sourcemap: false,
})

const client = await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['src/client.tsx'],
  bundle: true,
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
  write: false,
})
const body = client.outputFiles[0].text
const wrapped = `window.__ModuleLoader__.load({
  id: "dsh-inplace-edit",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
${body}
    return module.exports;
  }
});
`
await writeFile(resolve(root, 'lib/client.js'), wrapped)
const host = await readFile(resolve(root, 'lib/index.js'), 'utf8')
if (!host.includes('rollback') || !wrapped.includes('edit.action')) {
  throw new Error('build output is missing the host service or the client copy')
}
