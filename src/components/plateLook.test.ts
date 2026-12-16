import { colors } from '@/theme';
import { buildPlateStyle, plateTextColor } from './plateLook';

describe('buildPlateStyle', () => {
  it('tells the 1.25 apart from the 2.5', () => {
    expect(buildPlateStyle(1.25).backgroundColor).not.toBe(buildPlateStyle(2.5).backgroundColor);
  });

  it('keeps the PR red off the change plates', () => {
    for (const plate of [2.5, 1.25, 1, 0.5]) {
      expect(buildPlateStyle(plate).backgroundColor).not.toBe(colors.pr);
    }
  });

  it('gives the 1.25 a colour of its own, apart from the white 5', () => {
    expect(buildPlateStyle(1.25).backgroundColor).not.toBe(buildPlateStyle(5).backgroundColor);
    expect(buildPlateStyle(1.25).borderWidth).toBeUndefined();
    expect(buildPlateStyle(2.5).borderWidth).toBeUndefined();
  });
});

describe('plateTextColor', () => {
  it.each([
    [20, colors.paper],
    [15, colors.ink],
    [10, colors.ink],
    [5, colors.ink],
    [2.5, colors.paper],
    [1.25, colors.ink],
  ])('writes the %s in a colour that reads on it', (plate, color) => {
    expect(plateTextColor(plate)).toBe(color);
  });
});
