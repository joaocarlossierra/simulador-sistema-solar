import { getBodyById, getChildrenOf } from '@/lib/data/bodies';

describe('bodies', () => {
  it('getBodyById retorna existente e undefined caso contrário', () => {
    expect(getBodyById('mars')?.id).toBe('mars');
    expect(getBodyById('unknown')).toBeUndefined();
  });

  it('getChildrenOf retorna filhos', () => {
    const moons = getChildrenOf('jupiter').map((b) => b.id);
    expect(moons.length).toBeGreaterThan(0);
    expect(moons).toEqual(expect.arrayContaining(['io', 'europa']));
    expect(getChildrenOf('nope')).toEqual([]);
  });
});
