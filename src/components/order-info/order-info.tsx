import { Preloader, OrderInfoUI } from '@ui';
import { useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';

import {
  selectIngredientsState,
  selectOrderByNumber,
  selectOrderState,
} from '@services/selectors';
import { fetchOrder } from '@services/slices/orderSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TIngredient } from '@utils-types';

export const OrderInfo = ({
  isModal = false,
}: {
  isModal?: boolean;
}): React.JSX.Element => {
  const dispatch = useDispatch();
  const { number } = useParams();
  const orderNumber = Number(number);
  const orderData = useSelector((state) => selectOrderByNumber(state, orderNumber));
  const { items: ingredients, error: ingredientsError } =
    useSelector(selectIngredientsState);
  const { error, isLoading } = useSelector(selectOrderState);
  const isValidNumber = Number.isInteger(orderNumber) && orderNumber > 0;
  useEffect(() => {
    if (!orderData && isValidNumber) void dispatch(fetchOrder(orderNumber));
  }, [dispatch, orderData, orderNumber, isValidNumber]);
  const orderInfo = useMemo(() => {
    if (!orderData || !ingredients.length) return null;

    const date = new Date(orderData.createdAt);

    type TIngredientsWithCount = Record<string, TIngredient & { count: number }>;

    const ingredientsInfo = orderData.ingredients.reduce(
      (acc: TIngredientsWithCount, item) => {
        if (!acc[item]) {
          const ingredient = ingredients.find((ing) => ing._id === item);
          if (ingredient) {
            acc[item] = {
              ...ingredient,
              count: 1,
            };
          }
        } else {
          acc[item].count++;
        }

        return acc;
      },
      {}
    );

    const total = Object.values(ingredientsInfo).reduce(
      (acc, item) => acc + item.price * item.count,
      0
    );

    return {
      ...orderData,
      ingredientsInfo,
      date,
      total,
    };
  }, [orderData, ingredients]);

  if (!isValidNumber || ingredientsError || (!orderData && error && !isLoading)) {
    return (
      <p role="alert" className="text text_type_main-default">
        {ingredientsError ?? error ?? 'Заказ не найден'}
      </p>
    );
  }

  if (!orderInfo) {
    return <Preloader />;
  }

  return <OrderInfoUI orderInfo={orderInfo} isModal={isModal} />;
};
