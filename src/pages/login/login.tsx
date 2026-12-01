import { Preloader } from '@ui';
import { LoginUI } from '@ui-pages';
import { useEffect, useState } from 'react';

import { selectUserState } from '@services/selectors';
import { clearUserError, loginUser } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { SyntheticEvent } from 'react';

export const Login = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { error, isLoading } = useSelector(selectUserState);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);
  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    if (!isLoading) void dispatch(loginUser({ email, password }));
  };
  if (isLoading) return <Preloader />;
  return (
    <LoginUI
      errorText={error ?? ''}
      email={email}
      password={password}
      setEmail={setEmail}
      setPassword={setPassword}
      handleSubmit={handleSubmit}
    />
  );
};
