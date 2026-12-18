import { filterOptions } from '../picker-options';

const options = [
  { value: 'bazar', label: "Cox's Bazar" },
  { value: 'comilla', label: 'Comilla', otherName: 'Cumilla' },
  { value: 'mirpur', label: 'Mirpur' },
  { value: 'raipur', label: 'Raipur' },
  { value: 'fulbari', label: 'Fulbari' },
  { value: 'sreepur', label: 'Sreepur' },
  { value: 'purba', label: 'Purbadhala' },
];
const find = (query: string) => filterOptions(options, query).map((option) => option.value);

describe('filterOptions', () => {
  it('shows everything without a search', () => {
    expect(filterOptions(options, '  ')).toBe(options);
  });

  it('ignores case, spaces and punctuation', () => {
    expect(find('COXS  bazar')).toEqual(['bazar']);
  });

  it('accepts common spellings', () => {
    expect(find('phulbari')).toEqual(['fulbari']);
    expect(find('sripur')).toEqual(['sreepur']);
  });

  it('finds an option by its other name', () => {
    expect(find('cumil')).toEqual(['comilla']);
  });

  it('puts names starting with the search first', () => {
    expect(find('pur')).toEqual(['purba', 'mirpur', 'raipur', 'sreepur']);
  });

  it('finds nothing for an unknown name', () => {
    expect(find('London')).toEqual([]);
  });
});
