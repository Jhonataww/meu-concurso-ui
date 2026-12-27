export interface SelectOption<T extends string = string> {
  value: T;
  label: string;
}

export const optionsOf = <T extends string>(labels: Record<T, string>): SelectOption<T>[] =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
