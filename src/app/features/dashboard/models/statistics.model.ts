import { IconName } from '../../../shared/components/icon/icon';

export interface Statistic {
  id: string;
  label: string;
  value: string;
  icon?: IconName;
  tone?: 'success' | 'error';
  fullWidth?: boolean;
}
