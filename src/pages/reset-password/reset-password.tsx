import { Preloader } from '@ui';
import { ResetPasswordUI } from '@ui-pages';
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { selectUserState } from '@services/selectors';
import { clearUserError, resetPassword } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

export const ResetPassword = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isLoading } = useSelector(selectUserState);
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [canResetPassword] = useState(() => !!localStorage.getItem('resetPassword'));
  useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);
  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    if (isLoading) return;
    void dispatch(resetPassword({ password, token })).then((action) => {
      if (resetPassword.fulfilled.match(action))
        void navigate('/login', { replace: true });
    });
  };
  if (!canResetPassword) return <Navigate to="/forgot-password" replace />;
  if (isLoading) return <Preloader />;
  return (
    <ResetPasswordUI
      errorText={error ?? undefined}
      password={password}
      token={token}
      setPassword={setPassword}
      setToken={setToken}
      handleSubmit={handleSubmit}
    />
  );
};
