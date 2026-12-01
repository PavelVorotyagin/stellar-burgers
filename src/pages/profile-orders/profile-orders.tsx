import { Preloader } from '@ui';
import { ProfileOrdersUI } from '@ui-pages';
import { useEffect } from 'react';

import { ordersRefreshInterval } from '@services/constants';
import { selectIngredientsState, selectProfileOrders } from '@services/selectors';
import { fetchProfileOrders } from '@services/slices/profileOrdersSlice';
import { useDispatch, useSelector } from '@services/store';

export const ProfileOrders = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector(selectProfileOrders);
  const ingredients = useSelector(selectIngredientsState);
  useEffect(() => {
    void dispatch(fetchProfileOrders());
    const interval = window.setInterval(() => {
      void dispatch(fetchProfileOrders());
    }, ordersRefreshInterval);
    return (): void => window.clearInterval(interval);
  }, [dispatch]);
  if ((isLoading && !orders.length) || ingredients.isLoading) return <Preloader />;
  const errorText = error ?? ingredients.error;
  return (
    <>
      {errorText && (
        <p role="alert" className="text text_type_main-default">
          {errorText}
        </p>
      )}
      <ProfileOrdersUI orders={orders} />
    </>
  );
};
