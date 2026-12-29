import { useColorScheme } from 'react-native';
import { colors } from '@/theme';
import { useBorderColors } from './useBorderColors';

jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(),
}));

const useBorderColorIn = (theme: 'light' | 'dark') => {
  jest.mocked(useColorScheme).mockReturnValue(theme);
  return useBorderColors().toBorderColor;
};

describe('useBorderColors', () => {
  it("gives a plain colour from the app's theme, never a pair", () => {
    expect(useBorderColorIn('light')(colors.ink)).toBe('#1A1915');
    expect(useBorderColorIn('dark')(colors.ink)).toBe('#EDEEEF');
  });

  it('keeps a colour that is the same in both themes', () => {
    expect(useBorderColorIn('dark')(colors.prBadge)).toBe(colors.prBadge);
  });
});
