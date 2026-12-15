import * as Haptics from 'expo-haptics';

// Haptics are a nicety: a phone that can't play one (or refuses) changes nothing.
const ignoreFailure = () => {};

/** A light tick when a value moves one step: a stepper, the "Bar 20 | 15" toggle. */
export const playSelectionHaptic = () => {
  Haptics.selectionAsync().catch(ignoreFailure);
};

/** The PR sheet: the same "it worked" tap iOS plays for Apple Pay. */
export const playSuccessHaptic = () => {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignoreFailure);
};

/** A long-press opening a menu: the firmer tap iOS plays for its context menus. */
export const playLongPressHaptic = () => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignoreFailure);
};
