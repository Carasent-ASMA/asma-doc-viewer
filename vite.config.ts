/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import dts from 'vite-plugin-dts'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'
import packageJson from './package.json' with { type: 'json' }

// Keep React and React DOM (including their subpath imports) external
// so the consuming app provides a single runtime compatible with 18/19.
// This avoids bundling local React internals like react/jsx-runtime.
const peerDependencies = Object.keys(packageJson.peerDependencies)
const externalPackages = [...peerDependencies, ...Object.keys(packageJson.devDependencies)]

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        react({
            jsxRuntime: 'automatic',
        }),
        dts({
            insertTypesEntry: true,
            exclude: ['node_modules/**/*', 'src/stories/**', 'src/**/*.stories.tsx', 'src/components/**/makeData.ts'],
            // vite-plugin-dts 4 also emits `src/locales/*.json.d.ts`; no published declaration imports them.
            beforeWriteFile: (filePath) => (filePath.endsWith('.json.d.ts') ? false : undefined),
        }),
        cssInjectedByJsPlugin(),
    ],
    resolve: {
        // Bare `src/...` imports resolve through the tsconfig `paths`.
        tsconfigPaths: true,
    },
    oxc: {
        // Oxc honours tsconfig `verbatimModuleSyntax` and keeps `import { type X } from '..'` as `import '..'`,
        // which turns those type-only imports of src/index.ts into a runtime import cycle
        // ("Cannot access 'DocViewer' before initialization"). Drop them, as vite 4 (esbuild 0.17) did.
        typescript: { onlyRemoveTypeImports: false },
    },
    build: {
        sourcemap: true,
        lib: {
            entry: resolve('src', 'index.ts'),
            name: 'asmaDocViewer',
            formats: ['es'],
            fileName: (format) => `asmaDocViewer.${format}.js`,
        },
        rolldownOptions: {
            external: (id) => externalPackages.includes(id) || id.startsWith('react/') || id.startsWith('react-dom/'),
            output: {
                globals: {
                    react: 'React',
                    'react/jsx-runtime': 'react/jsx-runtime',
                    'react-dom': 'ReactDOM',
                },
                // Vite keeps whitespace in ES library builds; minify fully, as the former terser output plugin did.
                minify: true,
            },
        },
    },
    test: {
        projects: [
            {
                extends: true,
                plugins: [
                    storybookTest({
                        configDir: fileURLToPath(new URL('./.storybook', import.meta.url)),
                    }),
                ],
                test: {
                    name: 'storybook',
                    browser: {
                        enabled: true,
                        headless: true,
                        provider: playwright({}),
                        instances: [
                            {
                                browser: 'chromium',
                            },
                        ],
                    },
                },
            },
        ],
    },
})
