import { fileURLToPath } from 'node:url';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

const appSource = fileURLToPath(new URL('../src/', import.meta.url));
const shim = (file) => fileURLToPath(new URL(`./src/appScreens/shims/${file}`, import.meta.url));

export default defineConfig({
  site: 'https://prboard.app',
  integrations: [react()],
  vite: {
    resolve: {
      alias: [
        { find: /^react-native$/, replacement: 'react-native-web' },
        { find: /^(@|\.)\/lightDarkColor$/, replacement: shim('lightDarkColor.ts') },
        { find: /^@\//, replacement: appSource },
        // Native modules with nothing to do on a web page.
        { find: /^react-native-svg$/, replacement: shim('reactNativeSvg.tsx') },
        { find: /^expo-haptics$/, replacement: shim('expoHaptics.ts') },
        { find: /^react-native-reanimated$/, replacement: shim('reactNativeReanimated.ts') },
        {
          find: /^react-native-gesture-handler\/ReanimatedSwipeable$/,
          replacement: shim('reanimatedSwipeable.tsx'),
        },
      ],
      extensions: ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.jsx', '.js', '.json'],
    },
  },
});
