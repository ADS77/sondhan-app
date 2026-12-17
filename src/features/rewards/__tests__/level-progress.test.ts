import { getLevelProgress, getNextLevelText } from '../level-progress';

const helper = { number: 2, title: 'Helper', fromPoints: 100, nextTitle: 'Supporter', nextPoints: 400 };
const legend = { number: 6, title: 'Legend', fromPoints: 4000, nextTitle: null, nextPoints: null };

describe('level progress', () => {
  it('counts from the start of the level, not from zero', () => {
    expect(getLevelProgress(100, helper)).toBe(0);
    expect(getLevelProgress(250, helper)).toBe(0.5);
    expect(getNextLevelText(250, helper)).toBe('150 more points to Supporter');
  });

  it('is complete at the highest level', () => {
    expect(getLevelProgress(9000, legend)).toBe(1);
    expect(getNextLevelText(9000, legend)).toContain('highest level');
  });
});
