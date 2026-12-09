import type { TableRowProps } from '@mui/material/TableRow';

import Stack from '@mui/material/Stack';
import Skeleton from '@mui/material/Skeleton';
import TableRow from '@mui/material/TableRow';
import TableCell from '@mui/material/TableCell';

// ----------------------------------------------------------------------
type TableSkeletonProps = Partial<TableRowProps> & {
  rows?: number;
  columns?: number;
};

export function TableSkeleton({ rows = 5, columns = 6 , ...other }: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <TableRow key={rowIndex}>
          {Array.from({ length: columns }).map((__, colIndex) => (
            <TableCell key={colIndex}>
              <Stack spacing={1}>
                <Skeleton variant="rectangular" height={20} />
              </Stack>
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
