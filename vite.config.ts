import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import dts from 'vite-plugin-dts'
import { dirname, relative, resolve } from 'path'
import { createRequire } from 'node:module'
import { copyFileSync, mkdirSync, existsSync, readdirSync, readFileSync, writeFileSync } from 'fs'

const sourceDir = resolve(__dirname, 'src')
const normalizedSourceDir = sourceDir.replaceAll('\\', '/') + '/'

// Plugin that ships individual CSS files AND a combined index.css so consumers
// can either `import 'wss3-forge/styles'` (everything) or pick sub-paths.
const copyStyles = () => ({
  name: 'copy-styles',
  closeBundle() {
    const stylesDir = resolve(__dirname, 'dist/styles')
    if (!existsSync(stylesDir)) {
      mkdirSync(stylesDir, { recursive: true })
    }
    const dayPickerStyle = createRequire(import.meta.url).resolve('react-day-picker/style.css')
    const parts: string[] = [readFileSync(dayPickerStyle, 'utf8')]
    const foundations = ['animations.css', 'motion.css']
    const componentStyles = readdirSync(resolve(sourceDir, 'styles'))
      .filter(file => file.endsWith('.css') && !foundations.includes(file)).sort()
    const bundledStyles = [...foundations, ...componentStyles]
    for (const file of bundledStyles) {
      const src = resolve(__dirname, 'src/styles', file)
      const dest = resolve(stylesDir, file)
      copyFileSync(src, dest)
      // Local styles are already included in the combined sheet.
      const content = readFileSync(src, 'utf8').replace(/^@import ["']\.\/([^"']+)["'];\s*$/gm,
        (statement, name: string) => bundledStyles.includes(name) ? '' : statement)
      parts.push(`/* ${file} */\n${content}\n`)
    }
    writeFileSync(resolve(stylesDir, 'index.css'), parts.join('\n'), 'utf8')
  }
})

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ['src/**/*'],
      outDir: 'dist',
      entryRoot: sourceDir,
      // Preserve each module's native declarations, including engine generics. NodeNext
      // requires explicit JavaScript paths for relative imports in published .d.ts files.
      beforeWriteFile(filePath, content) {
        const directory = dirname(resolve(sourceDir, relative(resolve(__dirname, 'dist'), filePath)))
        return { filePath, content: content.replace(/((?:from\s+|import\s*\(\s*|import\s+)["'])(\.{1,2}\/[^"']+)(["'])/g,
          (match, start: string, path: string, end: string) => {
            if (/\.[a-z0-9]+$/i.test(path)) return match
            const index = existsSync(resolve(directory, path, 'index.ts')) || existsSync(resolve(directory, path, 'index.tsx'))
            return start + path + (index ? '/index.js' : '.js') + end
          }) }
      }
    }),
    copyStyles()
  ],
  build: {
    lib: {
      entry: Object.fromEntries(['index', 'calendar-locales', 'base-ui', 'radix', 'radix/combobox', 'react-aria', 'react-aria/drawer', 'recharts', 'sonner'].map(name => [
        name, resolve(sourceDir, `${name}.ts`)
      ])),
      name: 'WebbaForge',
    },
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', /^react-day-picker(?:$|\/(?!.*\.css$))/, /^@base-ui\/react(?:\/|$)/,
        'input-otp', 'react-resizable-panels', 'embla-carousel-react', 'vaul', '@radix-ui/react-dialog', '@radix-ui/react-slider', '@radix-ui/react-slot', '@radix-ui/react-tabs', '@radix-ui/react-tooltip', '@radix-ui/react-toggle-group', '@radix-ui/react-select', /^shiki(?:\/|$)/, 'cmdk', 'recharts', 'sonner', 'radix-ui', /^react-aria-components(?:\/|$)/],
      output: [
        {
          format: 'es',
          preserveModules: true,
          preserveModulesRoot: sourceDir,
          // npm omits folders named node_modules even when they contain generated chunks.
          entryFileNames: chunk => `${chunk.name.replace(/(^|\/)node_modules\//g, '$1vendor/')}.js`,
          // Keep the client boundary on React modules, so the root barrel also exposes server-safe helpers.
          banner({ facadeModuleId, imports }) {
            if (!facadeModuleId?.startsWith(normalizedSourceDir)) return ''
            return facadeModuleId.endsWith('.tsx') || imports.includes('react') ||
              /\/(base-ui|radix|radix\/combobox|react-aria|recharts|sonner)\.ts$/.test(facadeModuleId) ? "'use client';" : ''
          },
          sourcemapExcludeSources: true,
        },
        { format: 'cjs', entryFileNames: '[name].cjs', chunkFileNames: 'shared/[name]-[hash].cjs', sourcemapExcludeSources: true },
      ],
    },
    cssCodeSplit: false,
    sourcemap: true
  }
})
