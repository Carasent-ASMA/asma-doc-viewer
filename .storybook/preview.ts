import { useEffect, useGlobals } from 'storybook/preview-api'
import { withThemeByClassName } from '@storybook/addon-themes'
import 'tailwindcss/tailwind.css'
import './normalize.css'
import './variables.css'
import './index.css'


export const parameters = {
    // themes: {
    //     default: 'default',
    //     list: [
    //         { name: 'default', class: 'theme-default', color: 'blue' },
    //         { name: 'fretex', class: 'theme-fretex', color: 'red' },
    //         { name: 'greenish', class: 'theme-greenish', color: 'green' },
    //     ],
    // },
    actions: { argTypesRegex: '^on[A-Z].*' },
    controls: {
        expanded: true, // Adds the description and default columns
        matchers: {
            color: /(background|color)$/i,
            date: /Date$/,
        },
    },
    a11y: {
        // `test-storybook` (addon-vitest) fails a story on any axe violation, as the former
        // test-runner `checkA11y` hook did. Per-story `parameters.a11y.config.rules` still apply.
        test: 'error',
    },
}

export const useTheme = (StoryFn) => {
    const [globals] = useGlobals()

    useEffect(() => {
        document.body.setAttribute('data-theme', globals.theme)
    }, [globals])

    return StoryFn()
}

export const decorators = [
    useTheme,
    withThemeByClassName({
        themes: {
            default: 'default',
            fretex: 'fretex',
            greenish: 'greenish',
        },
        defaultTheme: 'greenish',
    }),
]
