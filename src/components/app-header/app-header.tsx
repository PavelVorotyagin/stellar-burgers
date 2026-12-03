import { AppHeaderUI } from '@ui';
import { useMatch } from 'react-router-dom';

import { selectUser } from '@services/selectors';
import { useSelector } from '@services/store';

export const AppHeader = (): React.JSX.Element => {
  const user = useSelector(selectUser);
  const isIngredientPage = !!useMatch('/ingredients/:id');
  return <AppHeaderUI userName={user?.name} isIngredientPage={isIngredientPage} />;
};
