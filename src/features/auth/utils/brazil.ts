import data from '../data/brazil.json';

import type { SelectOption } from '../components/SelectField';

type Brazil = { states: { uf: string; name: string }[]; cities: Record<string, string[]> };

const brazil = data as Brazil;

export const STATE_OPTIONS: SelectOption[] = brazil.states.map((state) => ({
  value: state.uf,
  label: `${state.name} (${state.uf})`,
}));

const cityOptions = new Map<string, SelectOption[]>();

export function citiesOf(uf: string): SelectOption[] {
  if (!cityOptions.has(uf)) {
    cityOptions.set(
      uf,
      (brazil.cities[uf] ?? []).map((name) => ({ value: name, label: name }))
    );
  }
  return cityOptions.get(uf) ?? [];
}

export const isState = (uf: string) => brazil.states.some((state) => state.uf === uf);

export const isCityOf = (uf: string, city: string) => (brazil.cities[uf] ?? []).includes(city);
