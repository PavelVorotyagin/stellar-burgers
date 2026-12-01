import { ProfileMenuUI } from '@ui';
import { useLocation, useNavigate } from 'react-router-dom';

import { selectUserState } from '@services/selectors';
import { logoutUser } from '@services/slices/userSlice';
import { useDispatch, useSelector } from '@services/store';

export const ProfileMenu = (): React.JSX.Element => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { error, isLoading } = useSelector(selectUserState);
  const handleLogout = (): void => {
    if (isLoading) return;
    void dispatch(logoutUser()).then((action) => {
      if (logoutUser.fulfilled.match(action)) void navigate('/login', { replace: true });
    });
  };
  return (
    <>
      <ProfileMenuUI handleLogout={handleLogout} pathname={pathname} />
      {pathname !== '/profile' && error && (
        <p role="alert" className="text text_type_main-default">
          {error}
        </p>
      )}
    </>
  );
};
