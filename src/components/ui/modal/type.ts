import type { ReactNode } from 'react';

export type TModalUIProps = {
  title: string;
  variant?: 'default' | 'order' | 'confirmation';
  onClose: () => void;
  children?: ReactNode;
};
