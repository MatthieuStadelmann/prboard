// expo-haptics on the website: nothing to play, and nothing is pressed at build time.
const done = () => Promise.resolve();
export const selectionAsync = done;
export const notificationAsync = done;
export const impactAsync = done;
export const NotificationFeedbackType = { Success: 'success', Warning: 'warning', Error: 'error' };
export const ImpactFeedbackStyle = { Light: 'light', Medium: 'medium', Heavy: 'heavy' };
