import { BurgerConstructorUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import {
  selectConstructor,
  selectConstructorPrice,
  selectOrderState,
  selectUser,
} from '@services/selectors';
import { clearOrder, createOrder } from '@services/slices/orderSlice';
import { useDispatch, useSelector } from '@services/store';

export const BurgerConstructor = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const constructorItems = useSelector(selectConstructor);
  const price = useSelector(selectConstructorPrice);
  const {
    isCreating: orderRequest,
    createdOrder: orderModalData,
    createError,
  } = useSelector(selectOrderState);
  const onOrderClick = (): void => {
    if (!user) {
      void navigate('/login', { state: { from: location } });
      return;
    }
    if (!constructorItems.bun || orderRequest) return;
    const ingredientIds = [
      constructorItems.bun._id,
      ...constructorItems.ingredients.map((ingredient) => ingredient._id),
      constructorItems.bun._id,
    ];
    void dispatch(createOrder(ingredientIds));
  };
  const closeOrderModal = (): void => {
    if (!orderRequest) dispatch(clearOrder());
  };
  return (
    <BurgerConstructorUI
      price={price}
      orderRequest={orderRequest}
      constructorItems={constructorItems}
      orderModalData={orderModalData}
      onOrderClick={onOrderClick}
      closeOrderModal={closeOrderModal}
      error={createError ?? undefined}
    />
  );
};
