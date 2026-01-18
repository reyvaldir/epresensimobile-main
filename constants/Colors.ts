/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

const tintColorLight = '#2563EB'; // Blue 600 (Primary)
const tintColorDark = '#2563EB';  // Blue 600 (Primary)

export const Colors = {
  light: {
    text: '#1F2937', // Slate 800 (from Dashboard text-slate-800)
    background: '#F8FAFC', // Slate 50 (from Dashboard bg-slate-50 body)
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#F8FAFC', // Slate 50
    background: '#0F172A', // Slate 900 (from Tailwind Config dark)
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
  },
};
