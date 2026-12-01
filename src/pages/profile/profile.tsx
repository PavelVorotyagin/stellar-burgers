import { Preloader } from '@ui';
import { ProfileUI } from '@ui-pages';
import { useEffect, useState } from 'react';

import { selectUserState } from '@services/selectors';
import { clearUserError, updateUser } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

import type { TRegisterData } from '@api';
import type { ChangeEvent, SyntheticEvent } from 'react';

export const Profile = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const { user, error, isLoading } = useSelector(selectUserState);
  const [formValue, setFormValue] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    password: '',
  });
  useEffect(() => {
    dispatch(clearUserError());
  }, [dispatch]);
  useEffect(() => {
    setFormValue({ name: user?.name ?? '', email: user?.email ?? '', password: '' });
  }, [user]);
  const isFormChanged =
    formValue.name !== user?.name ||
    formValue.email !== user?.email ||
    !!formValue.password;
  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    if (!isFormChanged || isLoading) return;
    const changes: Partial<TRegisterData> = {};
    if (formValue.name !== user?.name) changes.name = formValue.name;
    if (formValue.email !== user?.email) changes.email = formValue.email;
    if (formValue.password) changes.password = formValue.password;
    void dispatch(updateUser(changes));
  };
  const handleCancel = (event: SyntheticEvent): void => {
    event.preventDefault();
    setFormValue({ name: user?.name ?? '', email: user?.email ?? '', password: '' });
    dispatch(clearUserError());
  };
  const handleInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setFormValue((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };
  if (isLoading) return <Preloader />;
  return (
    <ProfileUI
      formValue={formValue}
      isFormChanged={isFormChanged}
      handleCancel={handleCancel}
      handleSubmit={handleSubmit}
      handleInputChange={handleInputChange}
      updateUserError={error ?? undefined}
    />
  );
};
