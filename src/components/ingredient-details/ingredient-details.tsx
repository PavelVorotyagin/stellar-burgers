import { IngredientDetailsUI, Preloader } from '@ui';
import { useParams } from 'react-router-dom';

import { selectIngredientById, selectIngredientsState } from '@services/selectors';
import { useSelector } from '@services/store';

export const IngredientDetails = (): React.JSX.Element => {
  const { id } = useParams();
  const ingredientData = useSelector((state) => selectIngredientById(state, id));
  const { isLoading, error } = useSelector(selectIngredientsState);
  if (isLoading) return <Preloader />;
  if (!ingredientData)
    return (
      <p role="alert" className="text text_type_main-default">
        {error ?? 'Ингредиент не найден'}
      </p>
    );
  return <IngredientDetailsUI ingredientData={ingredientData} />;
};
