import { colors } from '@/theme';
import { buildPlateStyle, plateTextColor } from './plateLook';

const plateStyle = (plate: number) => buildPlateStyle(plate, (color) => color);

describe('buildPlateStyle', () => {
  it('tells the 1.25 apart from the 2.5', () => {
    expect(plateStyle(1.25).backgroundColor).not.toBe(plateStyle(2.5).backgroundColor);
  });

  it('keeps the PR red off the change plates', () => {
    for (const plate of [2.5, 1.25, 1, 0.5]) {
      expect(plateStyle(plate).backgroundColor).not.toBe(colors.pr);
    }
  });

  it('gives the 1.25 a colour of its own, apart from the white 5', () => {
    expect(plateStyle(1.25).backgroundColor).not.toBe(plateStyle(5).backgroundColor);
    expect(plateStyle(1.25).borderWidth).toBeUndefined();
    expect(plateStyle(2.5).borderWidth).toBeUndefined();
  });
});

describe('plateTextColor', () => {
  it.each([
    [20, '#FFFFFF'],
    [15, '#1A1915'],
    [10, '#1A1915'],
    [5, '#1A1915'],
    [2.5, '#FFFFFF'],
    [1.25, '#1A1915'],
  ])('writes the %s in a colour that reads on it', (plate, color) => {
    expect(plateTextColor(plate)).toBe(color);
  });
});
