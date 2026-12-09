import MenuList from "@mui/material/MenuList";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import {useBoolean} from "src/hooks/use-boolean";
import {CustomPopover, usePopover} from "src/components/custom-popover";
import {Iconify} from "src/components/iconify";
import {ConfirmDialog} from "src/components/custom-dialog";
import {useTranslate} from "src/locales";

type Props = {
  row: any,
  onEditRow?: any,
  onDeleteRow?: any,
  canEdit?: boolean,
  canDelete?: boolean,
};

export function TableRowActions({row, onEditRow, onDeleteRow, canEdit = true, canDelete = true}: Props){
  const {t} = useTranslate();

  const confirm = useBoolean();

  const popover = usePopover();

  return (<>

    <Stack direction="row" alignItems="center">
      <IconButton color={popover.open ? 'inherit' : 'default'} onClick={popover.onOpen}>
        <Iconify icon="eva:more-vertical-fill" />
      </IconButton>
    </Stack>

    <CustomPopover
      open={popover.open}
      anchorEl={popover.anchorEl}
      onClose={popover.onClose}
      slotProps={{ arrow: { placement: 'right-top' } }}
    >
      <MenuList>
        {canEdit && <MenuItem
            onClick={() => {
              onEditRow(row?.id);
              popover.onClose();
            }}
          >
            <Iconify icon="solar:pen-bold" />
            {t('actions.edit')}
          </MenuItem>}

        {canDelete && <MenuItem
            onClick={() => {
              confirm.onTrue();
              popover.onClose();
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon="solar:trash-bin-trash-bold" />
            {t('actions.delete')}
          </MenuItem>}

      </MenuList>
    </CustomPopover>

    <ConfirmDialog
      open={confirm.value}
      onClose={confirm.onFalse}
      title={t('actions.delete')}
      content={t('actions.messages.delete')}
      action={
        <Button variant="contained" color="error" onClick={()=>{
          onDeleteRow(row);
          confirm.onFalse();
        }}>
          {t('actions.delete')}
        </Button>
      }
    />

  </>);
}
