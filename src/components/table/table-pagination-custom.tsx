
import Box from '@mui/material/Box';
import {Pagination} from "@mui/material";
import {PaginationProps} from "@mui/material/Pagination/Pagination";

// ----------------------------------------------------------------------

interface TablePaginationCustomProps extends PaginationProps {
  totalItems: number;
}

export function TablePaginationCustom({totalItems, ...other}: TablePaginationCustomProps) {
  return (
    <Box sx={{ position: 'relative', margin: '10px 0' }}>
      <Pagination {...other} />

      {/* <TablePagination */}
      {/*   component="div" */}
      {/*   {...other} */}
      {/*   sx={{ borderTopColor: 'transparent' }} */}
      {/* /> */}

      {/* {onChangeDense && ( */}
      {/*   <FormControlLabel */}
      {/*     label="Dense" */}
      {/*     control={<Switch name="dense" checked={dense} onChange={onChangeDense} />} */}
      {/*     sx={{ */}
      {/*       pl: 2, */}
      {/*       py: 1.5, */}
      {/*       top: 0, */}
      {/*       position: { sm: 'absolute' }, */}
      {/*     }} */}
      {/*   /> */}
      {/* )} */}
    </Box>
  );
}
