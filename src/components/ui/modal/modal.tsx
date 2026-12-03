import { CloseIcon } from '@krgaa/react-developer-burger-ui-components';
import { ModalOverlayUI } from '@ui';
import { clsx } from 'clsx';
import { memo } from 'react';

import type { TModalUIProps } from './type';

import styles from './modal.module.css';

export const ModalUI = memo(function ModalUI({
  title,
  variant = 'default',
  onClose,
  children,
}: TModalUIProps): React.JSX.Element {
  return (
    <>
      <div
        data-testid="modal"
        className={clsx(styles.modal, {
          [styles.order]: variant === 'order',
          [styles.confirmation]: variant === 'confirmation',
        })}
      >
        <div className={styles.header}>
          <h3
            className={clsx(
              'text',
              variant === 'order' ? 'text_type_digits-default' : 'text_type_main-large'
            )}
          >
            {title}
          </h3>
          <button
            className={styles.button}
            type="button"
            aria-label="Закрыть"
            onClick={onClose}
          >
            <CloseIcon type="primary" />
          </button>
        </div>
        <div className={styles.content}>{children}</div>
      </div>
      <ModalOverlayUI onClick={onClose} />
    </>
  );
});
