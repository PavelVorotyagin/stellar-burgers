import {
  ApiError,
  forgotPasswordApi,
  getUserApi,
  loginUserApi,
  logoutApi,
  refreshToken,
  registerUserApi,
  resetPasswordApi,
  updateUserApi,
} from '@api';
import { createSlice, isFulfilled, isPending, isRejected } from '@reduxjs/toolkit';

import { createAppAsyncThunk } from '@services/create-app-async-thunk';
import { deleteCookie, getCookie, setCookie } from '@utils/cookie';

import type { TLoginData, TRegisterData } from '@api';
import type { TUser } from '@utils-types';

type TUserState = {
  user: TUser | null;
  isAuthChecked: boolean;
  isChecking: boolean;
  isLoading: boolean;
  error: string | null;
};

const initialState: TUserState = {
  user: null,
  isAuthChecked: false,
  isChecking: false,
  isLoading: false,
  error: null,
};

const saveAuthData = (data: {
  user: TUser;
  accessToken: string;
  refreshToken: string;
}): TUser => {
  setCookie('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data.user;
};

const clearAuthData = (): void => {
  deleteCookie('accessToken');
  localStorage.removeItem('refreshToken');
};

export const checkAuth = createAppAsyncThunk(
  'user/checkAuth',
  async (): Promise<TUser | null> => {
    if (!getCookie('accessToken') && !localStorage.getItem('refreshToken')) return null;
    try {
      if (!getCookie('accessToken')) await refreshToken();
      const data = await getUserApi();
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearAuthData();
        return null;
      }
      throw error;
    }
  },
  {
    condition: (_, { getState }): boolean => !getState().user.isChecking,
  }
);

export const loginUser = createAppAsyncThunk(
  'user/login',
  async (data: TLoginData): Promise<TUser> => saveAuthData(await loginUserApi(data))
);
export const registerUser = createAppAsyncThunk(
  'user/register',
  async (data: TRegisterData): Promise<TUser> =>
    saveAuthData(await registerUserApi(data))
);
export const updateUser = createAppAsyncThunk(
  'user/update',
  async (data: Partial<TRegisterData>): Promise<TUser> =>
    (await updateUserApi(data)).user
);
export const logoutUser = createAppAsyncThunk('user/logout', async (): Promise<void> => {
  const data = await logoutApi();
  if (!data.success) throw new Error('Не удалось выйти из аккаунта');
  clearAuthData();
});
export const forgotPassword = createAppAsyncThunk(
  'user/forgotPassword',
  async (email: string): Promise<void> => {
    await forgotPasswordApi({ email });
    localStorage.setItem('resetPassword', 'true');
  }
);
export const resetPassword = createAppAsyncThunk(
  'user/resetPassword',
  async (data: { password: string; token: string }): Promise<void> => {
    await resetPasswordApi(data);
    localStorage.removeItem('resetPassword');
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearUserError: (state): void => {
      state.error = null;
    },
  },
  extraReducers: (builder): void => {
    builder
      .addCase(checkAuth.pending, (state): void => {
        state.isChecking = true;
      })
      .addCase(checkAuth.fulfilled, (state, action): void => {
        state.user = action.payload;
        state.isAuthChecked = true;
        state.isChecking = false;
      })
      .addCase(checkAuth.rejected, (state): void => {
        state.isAuthChecked = true;
        state.isChecking = false;
      })
      .addCase(loginUser.fulfilled, (state, action): void => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(registerUser.fulfilled, (state, action): void => {
        state.user = action.payload;
        state.isAuthChecked = true;
      })
      .addCase(updateUser.fulfilled, (state, action): void => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state): void => {
        state.user = null;
      })
      .addMatcher(
        isPending(
          loginUser,
          registerUser,
          updateUser,
          logoutUser,
          forgotPassword,
          resetPassword
        ),
        (state): void => {
          state.isLoading = true;
          state.error = null;
        }
      )
      .addMatcher(
        isFulfilled(
          loginUser,
          registerUser,
          updateUser,
          logoutUser,
          forgotPassword,
          resetPassword
        ),
        (state): void => {
          state.isLoading = false;
        }
      )
      .addMatcher(
        isRejected(
          loginUser,
          registerUser,
          updateUser,
          logoutUser,
          forgotPassword,
          resetPassword
        ),
        (state, action): void => {
          state.isLoading = false;
          state.error = action.error.message ?? 'Не удалось выполнить запрос';
        }
      );
  },
});

export const { clearUserError } = userSlice.actions;
export default userSlice.reducer;
