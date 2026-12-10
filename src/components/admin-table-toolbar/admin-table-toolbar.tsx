import type { UseSetStateReturn } from 'src/hooks/use-set-state';
import { useCallback, useState } from 'react';
import Stack from '@mui/material/Stack';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';
import { usePopover, CustomPopover } from 'src/components/custom-popover';
import { useTranslate } from 'src/locales';
import { ComparisonOperator } from 'src/utils/comparison-operator';
import {debounce, OutlinedInput, SelectChangeEvent} from '@mui/material';
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import Checkbox from "@mui/material/Checkbox";
// import { exportToExcel, printTable } from 'src/utils/exportUtils';

// ----------------------------------------------------------------------

type Props = {
  dateError?: boolean;
  onResetPage?: () => void;
  filters: UseSetStateReturn<any>;
  handleOpenDrawer: () => void;
  columns: any[];
  filtersInputs?: any;
};

export function AdminTableToolbar({
                                    filters,
                                    onResetPage,
                                    dateError,
                                    handleOpenDrawer,
                                    columns,
                                    filtersInputs
                                  }: Props) {
  const { t } = useTranslate();
  const popover = usePopover();

  const handleFilterName = async (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    columns.forEach((col) => {
      filters.setField(col.id, {
        value: event.target.value,
        operator: ComparisonOperator.Contains,
      });
    });
  };

  const handleSelect = async(name:string, event: SelectChangeEvent<string>) => {
    filters.setField(name, {
      value: event.target.value,
      operator: ComparisonOperator.Equal,
    });
  }

  const handleNumber = (filter: any, event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    filters.setField(filter.name, {
      value: event.target.value,
      operator: filter.operator || ComparisonOperator.Equal,
    });
  };


  return (
    <>
      <Stack
        spacing={2}
        alignItems={{ xs: 'flex-end', md: 'center' }}
        direction={{ xs: 'column', md: 'row' }}
        sx={{ p: 2.5 }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={2}
          flexGrow={1}
          sx={{ width: 1 }}
        >
          <TextField
            fullWidth
            size="small"
            onChange={debounce((event) => {
              handleFilterName(event);
              if (onResetPage) onResetPage();
            }, 500)}
            placeholder={t('search.inputLabel')}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify
                    icon="eva:search-fill"
                    sx={{ color: 'text.disabled' }}
                  />
                </InputAdornment>
              ),
            }}
          />

          {filtersInputs?.map((filter:any) => (<Stack key={filter.name}>
            {filter.type === 'select' && <FormControl sx={{ flexShrink: 0, width: { xs: 1, md: 200 } }} size="small">
              <InputLabel htmlFor={`user-filter-${filter.name}-select-label`}>{filter.label}</InputLabel>
              <Select
                value={filters.state[filter.name] ? filters.state[filter.name]?.value : ''}
                onChange={event => handleSelect(filter.name, event)}
                input={<OutlinedInput size="small" label="Perfil" />}
                inputProps={{ id: `user-filter-${filter.name}-select-label` }}
                size="small"
              >
                {filter?.options.map((option:any) => (
                  <MenuItem key={option.id} value={option.id}>{option.name}</MenuItem>
                ))}
              </Select>
            </FormControl>}
            {filter.type === 'number' && <TextField
              type="number"
              size="small"
              label={filter.label}
              value={filters.state[filter.name]?.value || ''}
              onChange={(event) => handleNumber(filter, event)}
              sx={{ width: { xs: 1, md: 160 } }}
              inputProps={{ min: 0, step: '0.01' }}
            />}
          </Stack>))}




          {/* <IconButton onClick={() => handleOpenDrawer()}> */}
          {/*  <Iconify icon="solar:filter-line-duotone" /> */}
          {/* </IconButton> */}
          {/* <IconButton onClick={popover.onOpen}>
                        <Iconify icon="eva:more-vertical-fill" />
                    </IconButton> */}
        </Stack>
      </Stack>
      {/*
            <CustomPopover
                open={popover.open}
                anchorEl={popover.anchorEl}
                onClose={popover.onClose}
                slotProps={{ arrow: { placement: 'right-top' } }}
            >
                <MenuList>
                    <MenuItem onClick={handlePrint}>
                        <Iconify icon="solar:printer-minimalistic-bold" />
                        {t('actions.print')}
                    </MenuItem>

                    <MenuItem onClick={handleExport}>
                        <Iconify icon="solar:export-bold" />
                        {t('actions.export')}
                    </MenuItem>
                </MenuList>
            </CustomPopover> */}
    </>
  );
}
