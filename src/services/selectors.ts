import { createSelector } from '@reduxjs/toolkit';

import type { RootState } from './store';
import type { TIngredient, TOrder, TUser } from '@utils-types';

export const selectIngredients = (state: RootState): TIngredient[] =>
  state.ingredients.items;
export const selectIngredientsState = (state: RootState): RootState['ingredients'] =>
  state.ingredients;
export const selectConstructor = (state: RootState): RootState['burgerConstructor'] =>
  state.burgerConstructor;
export const selectFeed = (state: RootState): RootState['feed'] => state.feed;
export const selectProfileOrders = (state: RootState): RootState['profileOrders'] =>
  state.profileOrders;
export const selectOrderState = (state: RootState): RootState['order'] => state.order;
export const selectUserState = (state: RootState): RootState['user'] => state.user;
export const selectUser = (state: RootState): TUser | null => state.user.user;
export const selectIngredientById = (
  state: RootState,
  id: string | undefined
): TIngredient | undefined =>
  state.ingredients.items.find((ingredient) => ingredient._id === id);
export const selectOrderByNumber = (
  state: RootState,
  number: number
): TOrder | undefined => {
  const orders = [
    state.profileOrders.orders.find((order) => order.number === number),
    state.feed.orders.find((order) => order.number === number),
    state.order.details?.number === number ? state.order.details : undefined,
  ];
  return orders.reduce<TOrder | undefined>((latest, order) => {
    if (!order) return latest;
    if (!latest || Date.parse(order.updatedAt) > Date.parse(latest.updatedAt)) {
      return order;
    }
    return latest;
  }, undefined);
};

export const selectConstructorPrice = createSelector(
  [selectConstructor],
  ({ bun, ingredients }): number =>
    (bun ? bun.price * 2 : 0) +
    ingredients.reduce((total, ingredient) => total + ingredient.price, 0)
);
export const selectIngredientCounters = createSelector(
  [selectConstructor],
  ({ bun, ingredients }): Record<string, number> => {
    const counters: Record<string, number> = {};
    for (const ingredient of ingredients)
      counters[ingredient._id] = (counters[ingredient._id] ?? 0) + 1;
    if (bun) counters[bun._id] = 2;
    return counters;
  }
);
