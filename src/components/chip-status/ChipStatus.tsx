import Chip from "@mui/material/Chip";

type Props = {
  value: boolean|null;
  txtTrue?: string;
  txtFalse?: string;
  txtNull?: string;
};

export function ChipStatus({value, txtTrue = 'Ativo', txtFalse = 'Inativo', txtNull = 'Pendente'}: Props) {
  if(value === null) return <Chip label={txtNull} color="default" variant="soft" />;
  if(!value) return <Chip label={txtFalse} color="error" variant="soft" />;
  return <Chip label={txtTrue} color="success" variant="soft"/>;
}
