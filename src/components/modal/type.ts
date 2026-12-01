import type { ReactNode } from 'react';

export type TModalProps = {
  title: string;
  variant?: 'default' | 'order' | 'confirmation';
  onClose: () => void;
  children?: ReactNode;
};
