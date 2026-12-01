import { BurgerConstructor, BurgerIngredients } from '@components';
import { Preloader } from '@ui';
import { clsx } from 'clsx';

import { selectIngredientsState } from '@services/selectors';
import { useSelector } from '@services/store';

import styles from './constructor-page.module.css';

export const ConstructorPage = (): React.JSX.Element => {
  const { items, isLoading, error } = useSelector(selectIngredientsState);
  if (isLoading) return <Preloader />;
  if (error)
    return (
      <p role="alert" className="text text_type_main-default">
        {error}
      </p>
    );
  if (!items.length)
    return <p className="text text_type_main-default">Нет ингредиентов</p>;
  return (
    <main className={styles.containerMain}>
      <h1 className={clsx(styles.title, 'text text_type_main-large mt-10 mb-5 pl-5')}>
        Соберите бургер
      </h1>
      <div className={clsx(styles.main, 'pl-5 pr-5')}>
        <BurgerIngredients />
        <BurgerConstructor />
      </div>
    </main>
  );
};
