

import Checkbox from "@mui/material/Checkbox";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import {useTranslate} from "src/locales";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import Box from "@mui/material/Box";
import TableCell from "@mui/material/TableCell";
import TableRow from "@mui/material/TableRow";
import {Scrollbar} from "../scrollbar";
import {UseBooleanReturn} from "../../hooks/use-boolean";
import {
  TableHeadCustom, TableMetaPaginationProps,
  TableNoData,
  TablePaginationCustom,
  TableProps,
  TableSelectedAction, TableSkeleton
} from "../table";
import {Iconify} from "../iconify";


type Props = {
  items: Record<string, any>[],
  columns: Record<string, any>[],
  table: TableProps,
  confirm: UseBooleanReturn,
  meta?: TableMetaPaginationProps,
  selected?: any,
  onSelectAllRows?: any,
  loading?: boolean,
};
export function Datatable({items, columns, table, confirm, meta, loading = false}: Props){
  const { t } = useTranslate();

  return (<>
    <Box sx={{ position: 'relative' }}>
      <TableSelectedAction
        dense={table.dense}
        numSelected={table.selected.length}
        rowCount={items.length}
        onSelectAllRows={(checked) =>
          table.onSelectAllRows(
            checked,
            items.map((row) => row.id)
          )
        }
        action={
          <Tooltip title={t('actions.delete')}>
            <IconButton color="primary" onClick={confirm.onTrue}>
              <Iconify icon="solar:trash-bin-trash-bold" />
            </IconButton>
          </Tooltip>
        }
      />

      <Scrollbar>
        <Table size={table.dense ? 'small' : 'medium'} sx={{ minWidth: 960 }}>
          <TableHeadCustom
            order={table.order}
            orderBy={table.orderBy}
            headLabel={columns}
            rowCount={meta?.count || 0}
            numSelected={table.selected.length}
            onSort={table.onSort}
            onSelectAllRows={(checked) =>
              table.onSelectAllRows(
                checked,
                items.map((row) => row.id)
              )
            }
          />

          <TableBody sx={{ '& > tr:last-of-type > td': { borderBottom: 'none' } }}>
            {loading ? (<TableSkeleton rows={meta?.limit} columns={columns.length} />) : (<>
              {items.map((row, key) => (
                <TableRow key={key}>
                  {columns.map((col, colKey) => {
                    if(col.id === "checkbox"){
                      return <TableCell key={`${key}${colKey}`} padding="checkbox">
                        <Checkbox id={`item${row.id}`} value={row.id} checked={getProperty(row, col.fn, key)} onClick={() => table.onSelectRow(row.id)} />
                      </TableCell>;
                    }
                    return <TableCell key={`${key}${colKey}`} align={col.align ?? 'left'}>{getProperty(row, col.fn, key)}</TableCell>
                  })}
                </TableRow>
              ))}
            </>)}

            <TableNoData notFound={items.length<=0} />
          </TableBody>
        </Table>
      </Scrollbar>
    </Box>


    <TablePaginationCustom
      page={meta?.page || 1}
      count={meta?.totalPage || 0}
      totalItems={meta?.count || 0}
      onChange={table.onChangePage}
      size="small"
    />

  </>);
};


const getProperty = (row:any, selector:any, rowIndex:any): any => {

  if (typeof selector !== 'string' && typeof selector !== 'function') {
    return null;
  }

  if (selector && typeof selector === 'function') {
    return selector(row, rowIndex);
  }

  if (selector && typeof selector === 'string') {
    return row[selector];
  }

  return null;
};
