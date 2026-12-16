import { type ArealWeight, resolveBoldTextWeight } from '@/boldText';
import { fonts } from '@/theme';

// Apart from theme.ts, so the website can import the theme: it renders the app's
// components when it builds, and can't load these files.

// As Dinamo ships them: the licence forbids converting the files to another format.
const AREAL_FILES = {
  regular: require('../assets/fonts/ABCAreal-Regular.ttf'),
  medium: require('../assets/fonts/ABCAreal-Medium.ttf'),
  bold: require('../assets/fonts/ABCAreal-Bold.ttf'),
};

const SEMI_MONO_FILES = {
  regular: require('../assets/fonts/ABCArealSemiMono-Regular.ttf'),
  medium: require('../assets/fonts/ABCArealSemiMono-Medium.ttf'),
};

/**
 * The files behind `fonts`, loaded once in `App.tsx`. Areal isn't in git: see the
 * README. With iOS Bold Text on, each family loads the next heavier file, so every style
 * gets bolder without changing (HIG: custom fonts must honour Bold Text); the mono
 * labels move to Semi Mono Medium. Read at launch: a change applies on the next one.
 */
export const buildFontFiles = (isBoldTextEnabled: boolean) => {
  const file = (weight: ArealWeight) =>
    AREAL_FILES[resolveBoldTextWeight(weight, isBoldTextEnabled)];
  return {
    [fonts.regular]: file('regular'),
    [fonts.medium]: file('medium'),
    [fonts.bold]: file('bold'),
    [fonts.mono]: isBoldTextEnabled ? SEMI_MONO_FILES.medium : SEMI_MONO_FILES.regular,
  };
};
