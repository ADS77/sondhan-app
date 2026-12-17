import { getSafeLineHeight } from '../line-height';

const body = { fontSize: 15, lineHeight: 22 };

describe('getSafeLineHeight', () => {
  test('gives large text enough room for its letters', () => {
    expect(getSafeLineHeight(body, { fontSize: 22 })).toBe(29);
  });

  test('leaves text alone that already fits', () => {
    expect(getSafeLineHeight(body, { fontSize: 14 })).toBeUndefined();
    expect(getSafeLineHeight(body, undefined)).toBeUndefined();
  });

  test('keeps a line height the style sets itself', () => {
    expect(getSafeLineHeight(body, { fontSize: 22, lineHeight: 24 })).toBeUndefined();
  });
});
