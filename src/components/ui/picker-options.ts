export type PickerOption<T> = {
  /** Unique value for the option */
  value: T;
  /** Display label for the option */
  label: string;
  /** Another name the option is found by */
  otherName?: string;
};

/** Ignores case, spaces, punctuation and common spellings: "coxs bazar", or "phulbari" for Fulbari. */
function simplify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s'’.,-]/g, '')
    .replace(/ph/g, 'f')
    .replace(/ee/g, 'i');
}

/** Options with the searched text in their name. Those starting with it come first. */
export function filterOptions<T>(options: readonly PickerOption<T>[], query: string): readonly PickerOption<T>[] {
  const searched = simplify(query);
  if (!searched) {
    return options;
  }
  const namesOf = ({ label, otherName = '' }: PickerOption<T>) => [simplify(label), simplify(otherName)];
  const matches = options.filter((option) => namesOf(option).some((name) => name.includes(searched)));
  const startsWithSearch = (option: PickerOption<T>) => namesOf(option).some((name) => name.startsWith(searched));
  return [...matches.filter(startsWithSearch), ...matches.filter((option) => !startsWithSearch(option))];
}
