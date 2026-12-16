import { STACKED_LAYOUT_FONT_SCALE } from '@/theme';
import { hasRoomForLoadedBar } from './prSheetLayout';

describe('hasRoomForLoadedBar', () => {
  it('keeps the bar at standard text sizes', () => {
    expect(hasRoomForLoadedBar(1)).toBe(true);
    expect(hasRoomForLoadedBar(STACKED_LAYOUT_FONT_SCALE)).toBe(true);
  });

  it('leaves it out at accessibility sizes, so the accept button stays on screen', () => {
    expect(hasRoomForLoadedBar(STACKED_LAYOUT_FONT_SCALE + 0.01)).toBe(false);
    expect(hasRoomForLoadedBar(3.1)).toBe(false);
  });
});
