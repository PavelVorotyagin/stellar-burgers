import { getOrdersApi } from '@api';
import { createSlice } from '@reduxjs/toolkit';

import { createAppAsyncThunk } from '@services/create-app-async-thunk';

import { logoutUser } from './userSlice';

import type { TOrder } from '@utils-types';

type TProfileOrdersState = {
  orders: TOrder[];
  isLoading: boolean;
  error: string | null;
  requestId: string | null;
};
const initialState: TProfileOrdersState = {
  orders: [],
  isLoading: false,
  error: null,
  requestId: null,
};

export const fetchProfileOrders = createAppAsyncThunk(
  'profileOrders/fetch',
  async (): Promise<TOrder[]> => getOrdersApi(),
  {
    condition: (_, { getState }): boolean => !getState().profileOrders.isLoading,
  }
);

const profileOrdersSlice = createSlice({
  name: 'profileOrders',
  initialState,
  reducers: {},
  extraReducers: (builder): void => {
    builder
      .addCase(fetchProfileOrders.pending, (state, action): void => {
        state.isLoading = true;
        state.error = null;
        state.requestId = action.meta.requestId;
      })
      .addCase(fetchProfileOrders.fulfilled, (state, action): void => {
        if (state.requestId !== action.meta.requestId) return;
        state.orders = action.payload;
        state.isLoading = false;
        state.requestId = null;
      })
      .addCase(fetchProfileOrders.rejected, (state, action): void => {
        if (state.requestId !== action.meta.requestId) return;
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить историю заказов';
        state.requestId = null;
      })
      .addCase(logoutUser.fulfilled, (): TProfileOrdersState => initialState);
  },
});

export default profileOrdersSlice.reducer;
