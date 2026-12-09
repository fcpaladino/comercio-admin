
import {Label} from "../label";

type Props = {
  value: boolean,
};

export function TableRowActive({value}: Props){

  return (<>

    <Label
      variant="soft"
      color={
        (value === true && 'success') ||
        (value === false && 'error') ||
        'default'
      }
    >
      {value ? 'Ativo' : 'Inativo'}
    </Label>

  </>);
}
