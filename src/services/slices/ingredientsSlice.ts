import { getIngredientsApi } from '@api';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import type { TIngredient } from '@utils-types';

type TIngredientsState = {
  items: TIngredient[];
  isLoading: boolean;
  error: string | null;
};

const initialState: TIngredientsState = { items: [], isLoading: false, error: null };

export const fetchIngredients = createAsyncThunk(
  'ingredients/fetch',
  async (): Promise<TIngredient[]> => getIngredientsApi(),
  {
    condition: (_, { getState }): boolean =>
      !(getState() as { ingredients: TIngredientsState }).ingredients.isLoading,
  }
);

const ingredientsSlice = createSlice({
  name: 'ingredients',
  initialState,
  reducers: {},
  extraReducers: (builder): void => {
    builder
      .addCase(fetchIngredients.pending, (state): void => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchIngredients.fulfilled, (state, action): void => {
        state.items = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchIngredients.rejected, (state, action): void => {
        state.isLoading = false;
        state.error = action.error.message ?? 'Не удалось загрузить ингредиенты';
      });
  },
});

export default ingredientsSlice.reducer;
