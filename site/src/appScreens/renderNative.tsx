import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
// @ts-expect-error react-native-web ships no types; the alias points react-native at it.
import { AppRegistry } from 'react-native-web';

let renderCount = 0;

/** Renders React Native elements to HTML and the CSS react-native-web made for them. */
export const renderNative = (element: ReactElement) => {
  const appKey = `Screen${renderCount++}`;
  AppRegistry.registerComponent(appKey, () => () => element);
  const { element: app, getStyleElement } = AppRegistry.getApplication(appKey, {});
  const html = renderToStaticMarkup(app);
  const css = renderToStaticMarkup(getStyleElement());
  return { html, css };
};
