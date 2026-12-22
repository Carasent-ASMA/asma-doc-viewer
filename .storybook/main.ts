import type { StorybookConfig } from '@storybook/react-vite'
import type { PluginOption } from 'vite'

// Library-build plugins from vite.config.ts: Storybook needs neither declaration files nor JS-injected CSS.
const LIBRARY_ONLY_PLUGIN = /^(vite:dts|vite-plugin-css-injected-by-js)/

const withoutLibraryOnlyPlugins = (plugins: PluginOption[] = []): PluginOption[] =>
    plugins.flatMap((plugin): PluginOption[] => {
        if (Array.isArray(plugin)) return withoutLibraryOnlyPlugins(plugin)
        return plugin && 'name' in plugin && LIBRARY_ONLY_PLUGIN.test(plugin.name) ? [] : [plugin]
    })

const config: StorybookConfig = {
    stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
    addons: [
        '@storybook/addon-a11y',
        '@storybook/addon-links',
        '@storybook/addon-docs',
        '@storybook/addon-themes',
        '@storybook/addon-vitest',
    ],
    framework: {
        name: '@storybook/react-vite',
        options: {
            builder: {
                viteConfigPath: './vite.config.ts',
            },
        },
    },
    core: { disableTelemetry: true },
    viteFinal: (viteConfig) => ({ ...viteConfig, plugins: withoutLibraryOnlyPlugins(viteConfig.plugins) }),
    typescript: {
        reactDocgen: 'react-docgen-typescript',
        reactDocgenTypescriptOptions: {
            shouldExtractLiteralValuesFromEnum: true,
            shouldRemoveUndefinedFromOptional: true,
            savePropValueAsString: true,
            propFilter: (prop) =>
                prop.parent
                    ? /@material-ui/.test(prop.parent.fileName) || !/node_modules/.test(prop.parent.fileName)
                    : true,
            compilerOptions: {
                allowSyntheticDefaultImports: false,
            },
        },
    },
}
export default config
