export interface TableColumn<T> {
  key: string;
  header: string;
  value?: (row: T) => unknown;
  align?: 'left' | 'center' | 'right';
  width?: string;
}
