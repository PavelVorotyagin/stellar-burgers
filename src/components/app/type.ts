import type { TIngredient } from '@utils-types';
import type { Location } from 'react-router-dom';

export type TLocationState = {
  background?: Location;
  from?: Location;
};

export type AppContentProps = {
  ingredients: TIngredient[];
  isLoading: boolean;
  error: string | null;
};
