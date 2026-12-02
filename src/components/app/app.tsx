import { AppHeader, IngredientDetails, Modal, OrderInfo } from '@components';
import {
  ConstructorPage,
  Feed,
  ForgotPassword,
  Login,
  NotFound404,
  Profile,
  ProfileOrders,
  Register,
  ResetPassword,
} from '@pages';
import { Preloader } from '@ui';
import { clsx } from 'clsx';
import { useEffect } from 'react';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';

import { ProtectedRoute } from '@components/protected-route/protected-route';
import { selectIngredientsState } from '@services/selectors';
import { fetchIngredients } from '@services/slices/ingredientsSlice';
import { checkAuth } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { AppContentProps, TLocationState } from './type';

import '../../index.css';

import styles from './app.module.css';

const OrderDetailsRoute = ({
  modal = false,
}: {
  modal?: boolean;
}): React.JSX.Element => {
  const { number } = useParams();
  const navigate = useNavigate();
  const title = '#' + (number ?? '').padStart(6, '0');
  if (modal) {
    return (
      <Modal title={title} variant="order" onClose={() => void navigate(-1)}>
        <OrderInfo isModal />
      </Modal>
    );
  }
  return (
    <main className={styles.orderPageWrap}>
      <h1 className={clsx(styles.orderPageHeader, 'text text_type_digits-default')}>
        {title}
      </h1>
      <OrderInfo />
    </main>
  );
};

const App = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { items: ingredients, isLoading, error } = useSelector(selectIngredientsState);
  useEffect(() => {
    void dispatch(fetchIngredients());
    void dispatch(checkAuth());
  }, [dispatch]);
  const location = useLocation();
  const state = location.state as TLocationState | null;
  const background = state?.background;
  const pathname = (background ?? location).pathname;
  const isConstructorPage = pathname === '/' || pathname.startsWith('/ingredients/');
  return (
    <div className={clsx(styles.app, { [styles.constructorPage]: isConstructorPage })}>
      <AppHeader />
      <AppContent ingredients={ingredients} isLoading={isLoading} error={error} />
    </div>
  );
};

export default App;

const AppContent = ({
  ingredients,
  isLoading,
  error,
}: AppContentProps): React.JSX.Element => {
  if (isLoading) {
    return <Preloader />;
  }

  if (error) {
    return (
      <p role="alert" className={`${styles.message} text text_type_main-medium`}>
        Не удалось загрузить ингредиенты: {error}
      </p>
    );
  }

  if (!ingredients.length) {
    return (
      <p className={`${styles.message} text text_type_main-medium`}>Нет ингредиентов</p>
    );
  }

  return <RouteComponent />;
};

const RouteComponent = (): React.JSX.Element => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as TLocationState | null;
  const background = state?.background;

  return (
    <>
      <Routes location={background ?? location}>
        <Route path="/" element={<ConstructorPage />} />
        <Route path="/feed" element={<Feed />} />
        <Route
          path="/login"
          element={
            <ProtectedRoute onlyUnAuth>
              <Login />
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute onlyUnAuth>
              <Register />
            </ProtectedRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ForgotPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reset-password"
          element={
            <ProtectedRoute onlyUnAuth>
              <ResetPassword />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile/orders"
          element={
            <ProtectedRoute>
              <ProfileOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ingredients/:id"
          element={
            <main className={styles.detailPageWrap}>
              <h1 className={clsx(styles.detailHeader, 'text text_type_main-large')}>
                Детали ингредиента
              </h1>
              <IngredientDetails />
            </main>
          }
        />
        <Route path="/feed/:number" element={<OrderDetailsRoute />} />
        <Route
          path="/profile/orders/:number"
          element={
            <ProtectedRoute>
              <OrderDetailsRoute />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound404 />} />
      </Routes>
      {background && (
        <Routes>
          <Route
            path="/ingredients/:id"
            element={
              <Modal title="Детали ингредиента" onClose={() => void navigate(-1)}>
                <IngredientDetails />
              </Modal>
            }
          />
          <Route path="/feed/:number" element={<OrderDetailsRoute modal />} />
          <Route
            path="/profile/orders/:number"
            element={
              <ProtectedRoute>
                <OrderDetailsRoute modal />
              </ProtectedRoute>
            }
          />
        </Routes>
      )}
    </>
  );
};
