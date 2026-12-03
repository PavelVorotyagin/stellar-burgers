import * as api from '@api';
import { afterEach, describe, expect, jest, test } from '@jest/globals';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '@services/rootReducer';

import reducer, { fetchIngredients } from '../ingredientsSlice';
import { bun, filling, sauce } from './fixtures';

const initialState: ReturnType<typeof reducer> = {
  items: [],
  isLoading: false,
  error: null,
};

describe('Редьюсер ingredients', () => {
  test('возвращает начальное состояние для undefined и неизвестного экшена', () => {
    expect(reducer(undefined, { type: 'UNKNOWN' })).toEqual(initialState);
  });

  test('не изменяет существующее состояние при неизвестном экшене', () => {
    const state = { ...initialState, items: [bun, filling] };

    expect(reducer(state, { type: 'UNKNOWN' })).toBe(state);
  });

  describe('fetchIngredients.pending', () => {
    test('включает загрузку и сбрасывает предыдущую ошибку, сохраняя ингредиенты', () => {
      const state = {
        items: [bun],
        isLoading: false,
        error: 'Ошибка предыдущей загрузки',
      };

      const result = reducer(state, fetchIngredients.pending('request-id', undefined));

      expect(result).toEqual({ items: [bun], isLoading: true, error: null });
      expect(state).toEqual({
        items: [bun],
        isLoading: false,
        error: 'Ошибка предыдущей загрузки',
      });
    });
  });

  describe('fetchIngredients.fulfilled', () => {
    test('заменяет ингредиенты ответом сервера и завершает загрузку', () => {
      const state = { ...initialState, items: [bun], isLoading: true };
      const ingredients = [filling, sauce];

      const result = reducer(
        state,
        fetchIngredients.fulfilled(ingredients, 'request-id', undefined)
      );

      expect(result).toEqual({ items: ingredients, isLoading: false, error: null });
      expect(state.items).toEqual([bun]);
    });

    test('сохраняет пустой массив, если сервер не вернул ингредиентов', () => {
      const state = { ...initialState, items: [bun], isLoading: true };

      expect(
        reducer(state, fetchIngredients.fulfilled([], 'request-id', undefined))
      ).toEqual(initialState);
    });
  });

  describe('fetchIngredients.rejected', () => {
    test('сохраняет сообщение ошибки и завершает загрузку без потери ингредиентов', () => {
      const state = { ...initialState, items: [bun], isLoading: true };

      const result = reducer(
        state,
        fetchIngredients.rejected(
          new Error('Сервер недоступен'),
          'request-id',
          undefined
        )
      );

      expect(result).toEqual({
        items: [bun],
        isLoading: false,
        error: 'Сервер недоступен',
      });
    });

    test('использует стандартное сообщение, если у ошибки отсутствует message', () => {
      const action = {
        ...fetchIngredients.rejected(null, 'request-id', undefined),
        error: {},
      };

      expect(reducer({ ...initialState, isLoading: true }, action)).toEqual({
        ...initialState,
        error: 'Не удалось загрузить ингредиенты',
      });
    });
  });
});

describe('Загрузка ingredients через fetchIngredients', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('загружает ингредиенты через API и сохраняет их в сторе', async () => {
    const request = jest
      .spyOn(api, 'getIngredientsApi')
      .mockResolvedValue([bun, filling]);
    const store = configureStore({ reducer: rootReducer });

    const action = await store.dispatch(fetchIngredients());

    expect(fetchIngredients.fulfilled.match(action)).toBe(true);
    expect(request).toHaveBeenCalledTimes(1);
    expect(store.getState().ingredients).toEqual({
      items: [bun, filling],
      isLoading: false,
      error: null,
    });
  });

  test('записывает ошибку запроса в стор и завершает загрузку', async () => {
    jest.spyOn(api, 'getIngredientsApi').mockRejectedValue(new Error('Сбой сети'));
    const store = configureStore({ reducer: rootReducer });

    const action = await store.dispatch(fetchIngredients());

    expect(fetchIngredients.rejected.match(action)).toBe(true);
    expect(store.getState().ingredients).toEqual({
      items: [],
      isLoading: false,
      error: 'Сбой сети',
    });
  });

  test('не отправляет повторный запрос, пока предыдущая загрузка не завершена', async () => {
    const request = jest.spyOn(api, 'getIngredientsApi').mockResolvedValue([bun]);
    const state = rootReducer(undefined, { type: 'UNKNOWN' });
    const store = configureStore({
      reducer: rootReducer,
      preloadedState: {
        ...state,
        ingredients: { ...initialState, isLoading: true },
      },
    });

    const action = await store.dispatch(fetchIngredients());

    expect(action).toMatchObject({ meta: { condition: true } });
    expect(request).not.toHaveBeenCalled();
    expect(store.getState().ingredients.isLoading).toBe(true);
  });
});
