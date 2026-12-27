const pad = (value: number): string => String(value).padStart(2, '0');

export const toLocalInput = (iso: string | null): string => {
  if (!iso) {
    return '';
  }

  const date = new Date(iso);

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

export const fromLocalInput = (value: string): string | null =>
  value ? new Date(value).toISOString() : null;
