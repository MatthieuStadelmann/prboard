import { fitBrandName } from './fitBrandName';

describe('fitBrandName', () => {
  it('fills the width between the margins of an iPhone 17', () => {
    expect(fitBrandName(402).fontSize).toBeCloseTo(148.2, 1);
  });

  it('gets smaller on a narrow phone', () => {
    expect(fitBrandName(320).fontSize).toBeLessThan(fitBrandName(402).fontSize);
  });

  it('puts the stem of the B on the margin, where the tagline starts', () => {
    const { fontSize, marginHorizontal } = fitBrandName(402);
    expect(marginHorizontal).toBeCloseTo(-0.083 * fontSize);
  });
});
