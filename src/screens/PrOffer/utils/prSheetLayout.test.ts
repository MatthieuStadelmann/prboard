import { STACKED_LAYOUT_FONT_SCALE } from '@/theme';
import { hasRoomForPrDrawings } from './prSheetLayout';

describe('hasRoomForPrDrawings', () => {
  it('keeps the band and the bar at standard text sizes', () => {
    expect(hasRoomForPrDrawings(1)).toBe(true);
    expect(hasRoomForPrDrawings(STACKED_LAYOUT_FONT_SCALE)).toBe(true);
  });

  it('leaves them out at accessibility sizes, so the accept button stays on screen', () => {
    expect(hasRoomForPrDrawings(STACKED_LAYOUT_FONT_SCALE + 0.01)).toBe(false);
    expect(hasRoomForPrDrawings(3.1)).toBe(false);
  });
});
