import { describe, expect, test } from '@jest/globals';

import reducer, {
  addIngredient,
  moveIngredient,
  removeIngredient,
} from '../constructorSlice';
import { createOrder } from '../orderSlice';
import { bun, filling, order, sauce } from './fixtures';

import type { TConstructorState } from '@utils-types';

const initialState: TConstructorState = { bun: null, ingredients: [] };

const createState = (): TConstructorState => ({
  bun: { ...bun, id: 'bun-instance' },
  ingredients: [
    { ...filling, id: 'filling-first' },
    { ...sauce, id: 'sauce-instance' },
    { ...filling, id: 'filling-second' },
  ],
});

describe('Редьюсер burgerConstructor', () => {
  test('возвращает начальное состояние для undefined и неизвестного экшена', () => {
    expect(reducer(undefined, { type: 'UNKNOWN' })).toEqual(initialState);
  });

  test('не изменяет собранный бургер при неизвестном экшене', () => {
    const state = createState();

    expect(reducer(state, { type: 'UNKNOWN' })).toBe(state);
  });

  describe('addIngredient', () => {
    test('добавляет булку отдельно от начинки', () => {
      const action = addIngredient(bun);

      expect(reducer(initialState, action)).toEqual({
        bun: action.payload,
        ingredients: [],
      });
      expect(action.payload.id).toEqual(expect.any(String));
      expect(action.payload.id.length).toBeGreaterThan(0);
    });

    test('заменяет выбранную булку, сохраняя начинку', () => {
      const state = createState();
      const action = addIngredient({ ...bun, _id: 'bun-002', name: 'Другая булка' });

      const result = reducer(state, action);

      expect(result.bun).toEqual(action.payload);
      expect(result.ingredients).toEqual(state.ingredients);
      expect(state.bun).toEqual({ ...bun, id: 'bun-instance' });
    });

    test.each([filling, sauce])(
      'добавляет $type в конец списка начинки',
      (ingredient) => {
        const state = createState();
        const action = addIngredient(ingredient);

        const result = reducer(state, action);

        expect(result.bun).toEqual(state.bun);
        expect(result.ingredients).toEqual([...state.ingredients, action.payload]);
        expect(state.ingredients).toHaveLength(3);
      }
    );

    test('создаёт разные id для двух экземпляров одного ингредиента', () => {
      const first = addIngredient(filling);
      const second = addIngredient(filling);
      const result = reducer(reducer(initialState, first), second);

      expect(result.ingredients).toEqual([first.payload, second.payload]);
      expect(first.payload._id).toBe(second.payload._id);
      expect(first.payload.id).not.toBe(second.payload.id);
    });
  });

  describe('removeIngredient', () => {
    test('удаляет только выбранный экземпляр, сохраняя такой же продукт и булку', () => {
      const state = createState();

      const result = reducer(state, removeIngredient('filling-first'));

      expect(result.bun).toEqual(state.bun);
      expect(result.ingredients).toEqual(state.ingredients.slice(1));
      expect(state.ingredients).toHaveLength(3);
    });

    test('сохраняет содержимое конструктора при неизвестном id', () => {
      const state = createState();

      expect(reducer(state, removeIngredient('missing-id'))).toEqual(state);
    });
  });

  describe('moveIngredient', () => {
    test.each([
      {
        from: 0,
        to: 2,
        expected: ['sauce-instance', 'filling-second', 'filling-first'],
      },
      {
        from: 2,
        to: 0,
        expected: ['filling-second', 'filling-first', 'sauce-instance'],
      },
    ])(
      'перемещает ингредиент с позиции $from на позицию $to',
      ({ from, to, expected }) => {
        const state = createState();

        const result = reducer(state, moveIngredient({ from, to }));

        expect(result.ingredients.map((ingredient) => ingredient.id)).toEqual(expected);
        expect(result.ingredients).toHaveLength(3);
        expect(result.bun).toEqual(state.bun);
        expect(state).toEqual(createState());
      }
    );

    test.each([
      { from: -1, to: 0 },
      { from: 0, to: -1 },
      { from: 3, to: 0 },
      { from: 0, to: 3 },
      { from: 1, to: 1 },
    ])('не меняет порядок для перемещения $from → $to', ({ from, to }) => {
      const state = createState();

      expect(reducer(state, moveIngredient({ from, to }))).toEqual(state);
    });

    test('не изменяет пустой конструктор при попытке перемещения', () => {
      expect(reducer(initialState, moveIngredient({ from: 0, to: 1 }))).toBe(
        initialState
      );
    });
  });

  describe('Жизненный цикл createOrder', () => {
    test('сохраняет бургер при pending, пока сервер не подтвердил заказ', () => {
      const state = createState();

      expect(reducer(state, createOrder.pending('request-id', order.ingredients))).toBe(
        state
      );
    });

    test('очищает булку и все начинки только при fulfilled', () => {
      const state = createState();

      const result = reducer(
        state,
        createOrder.fulfilled(order, 'request-id', order.ingredients)
      );

      expect(result).toEqual(initialState);
      expect(state).toEqual(createState());
    });

    test('сохраняет бургер при rejected для повторного оформления', () => {
      const state = createState();
      const action = createOrder.rejected(
        new Error('Заказ не оформлен'),
        'request-id',
        order.ingredients
      );

      expect(reducer(state, action)).toBe(state);
    });
  });
});
