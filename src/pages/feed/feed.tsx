import { Preloader } from '@ui';
import { FeedUI } from '@ui-pages';
import { useEffect } from 'react';

import { ordersRefreshInterval } from '@services/constants';
import { selectFeed, selectIngredientsState } from '@services/selectors';
import { fetchFeeds } from '@services/slices/feedSlice';
import { useDispatch, useSelector } from '@services/store';

export const Feed = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { orders, isLoading, error } = useSelector(selectFeed);
  const ingredients = useSelector(selectIngredientsState);
  useEffect(() => {
    void dispatch(fetchFeeds());
    const interval = window.setInterval(() => {
      void dispatch(fetchFeeds());
    }, ordersRefreshInterval);
    return (): void => window.clearInterval(interval);
  }, [dispatch]);
  const handleGetFeeds = (): void => {
    void dispatch(fetchFeeds());
  };
  if ((isLoading && !orders.length) || ingredients.isLoading) return <Preloader />;
  const errorText = error ?? ingredients.error;
  return (
    <>
      {errorText && (
        <p role="alert" className="text text_type_main-default">
          {errorText}
        </p>
      )}
      <FeedUI orders={orders} handleGetFeeds={handleGetFeeds} />
    </>
  );
};
