import { Preloader } from '@ui';
import { Navigate, useLocation } from 'react-router-dom';

import { selectUserState } from '@services/selectors';
import { useSelector } from '@services/store';

import type { TLocationState } from '@components/app/type';
import type { ReactElement } from 'react';

type ProtectedRouteProps = { children: ReactElement; onlyUnAuth?: boolean };

export const ProtectedRoute = ({
  children,
  onlyUnAuth = false,
}: ProtectedRouteProps): ReactElement => {
  const { user, isAuthChecked } = useSelector(selectUserState);
  const location = useLocation();
  const state = location.state as TLocationState | null;
  if (!isAuthChecked) return <Preloader />;
  if (onlyUnAuth && user) return <Navigate to={state?.from ?? '/'} replace />;
  if (!onlyUnAuth && !user)
    return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};
