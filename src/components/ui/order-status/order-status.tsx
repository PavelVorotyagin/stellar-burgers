import type { OrderStatusUIProps } from './type';

export const OrderStatusUI = ({
  textStyle,
  text,
}: OrderStatusUIProps): React.JSX.Element => (
  <p className="text text_type_main-default pt-2" style={{ color: textStyle }}>
    {text}
  </p>
);
