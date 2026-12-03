import { BurgerConstructor, BurgerIngredients } from '@components';
import { clsx } from 'clsx';

import styles from './constructor-page.module.css';

export const ConstructorPage = (): React.JSX.Element => {
  return (
    <main className={styles.containerMain}>
      <h1 className={clsx(styles.title, 'text text_type_main-large mt-10 mb-5')}>
        Соберите бургер
      </h1>
      <div className={styles.main}>
        <BurgerIngredients />
        <BurgerConstructor />
      </div>
    </main>
  );
};
