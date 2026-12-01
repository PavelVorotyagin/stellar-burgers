import { getOrderByNumberApi, orderBurgerApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { fetchFeeds } from './feedSlice';
import { fetchProfileOrders } from './profileOrdersSlice';
import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type TOrderState = {
  createdOrder: TOrder | null;
  isCreating: boolean;
  createError: string | null;
  details: TOrder | null;
  isLoading: boolean;
  error: string | null;
  requestId: string | null;
};
const initialState: TOrderState = {
  createdOrder: null,
  isCreating: false,
  createError: null,
  details: null,
  isLoading: false,
  error: null,
  requestId: null,
};

export const createOrder = createAsyncThunk(
  'order/create',
  async (ingredients: string[], { dispatch }): Promise<TOrder> => {
    const data = await orderBurgerApi(ingredients);
    void dispatch(fetchFeeds());
    void dispatch(fetchProfileOrders());
    return data.order;
  },
  {
    condition: (_, { getState }): boolean =>
      !(getState() as { order: TOrderState }).order.isCreating,
  }
);

export const fetchOrder = createAsyncThunk(
  'order/fetch',
  async (number: number): Promise<TOrder> => {
    const data = await getOrderByNumberApi(number);
    const order = data.orders[0];
    if (!data.success || !order) throw new Error('Заказ не найден');
    return order;
  }
);

const orderSlice = createSlice({
  name: 'order',
  initialState,
  reducers: {
    clearOrder: (state): void => {
      state.createdOrder = null;
      state.createError = null;
    },
  },
  extraReducers: (builder): void => {
    builder
      .addCase(createOrder.pending, (state): void => {
        state.isCreating = true;
        state.createError = null;
        state.createdOrder = null;
      })
      .addCase(createOrder.fulfilled, (state, action): void => {
        state.isCreating = false;
        state.createdOrder = action.payload;
      })
      .addCase(createOrder.rejected, (state, action): void => {
        state.isCreating = false;
        state.createError = action.error.message ?? 'Не удалось оформить заказ';
      })
      .addCase(fetchOrder.pending, (state, action): void => {
        state.isLoading = true;
        state.error = null;
        state.details = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchOrder.fulfilled, (state, action): void => {
        if (state.requestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.details = action.payload;
        state.requestId = null;
      })
      .addCase(fetchOrder.rejected, (state, action): void => {
        if (state.requestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить заказ';
        state.requestId = null;
      })
      .addCase(logoutUser.fulfilled, (): TOrderState => initialState);
  },
});

export const { clearOrder } = orderSlice.actions;
export default orderSlice.reducer;
