import type { TIngredient, TOrder } from '@utils-types';

export const bun: TIngredient = {
  _id: 'bun-001',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 80,
  fat: 24,
  carbohydrates: 53,
  calories: 420,
  price: 1255,
  image: '/bun.png',
  image_mobile: '/bun-mobile.png',
  image_large: '/bun-large.png',
};

export const filling: TIngredient = {
  ...bun,
  _id: 'main-001',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  price: 424,
};

export const sauce: TIngredient = {
  ...bun,
  _id: 'sauce-001',
  name: 'Соус Spicy-X',
  type: 'sauce',
  price: 90,
};

export const order: TOrder = {
  _id: 'order-001',
  number: 123456,
  name: 'Космический бургер',
  status: 'done',
  ingredients: [bun._id, filling._id, sauce._id, bun._id],
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};
