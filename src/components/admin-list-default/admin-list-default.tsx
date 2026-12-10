import type { ReactNode } from 'react';

import { toast } from 'sonner';
import { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';

import { useTranslate } from 'src/locales';
import { useBoolean } from 'src/hooks/use-boolean';
import { useSetState } from 'src/hooks/use-set-state';
import { DashboardContent } from 'src/layouts/dashboard';
import { RouterLink } from 'src/routes/components';
import { useRouter } from 'src/routes/hooks';

import { useTable } from '../table';
import { Iconify } from '../iconify';
import { Datatable } from '../datatable';
import { TableRowActions } from '../table/table-row-actions';
import { AdminTableToolbar } from '../admin-table-toolbar/admin-table-toolbar';
import { AdminActiveFilters } from '../admin-active-filters/admin-active-filters';
import { CustomBreadcrumbs, type BreadcrumbsLinkProps } from '../custom-breadcrumbs';

// ----------------------------------------------------------------------

export type AdminListColumns = {
  id: string;
  label: string;
  fn: (row: any) => ReactNode;
  filterType: string;
  show?: boolean;
  search?: boolean;
  filter?: boolean;
  width?: number;
  align?: string;
};

export type ListFilters = Record<string, { value: any; operator: string }>;

export type ListResult = { items: any[]; total: number; perPage: number };

type AdminListProps = {
  title: string;
  heading: string;
  breadcrumb?: BreadcrumbsLinkProps[];
  columns: AdminListColumns[];
  /** Busca a página (1-based) aplicando os filtros atuais. */
  fetcher: (params: { page: number; filters: ListFilters }) => Promise<ListResult>;
  create?: { label: string; url: string };
  headerActions?: ReactNode;
  actions?: {
    edit?: (id: any) => string;
    onEdit?: (row: any) => void;
    delete?: (id: any) => Promise<unknown>;
  };
  filtersInputs?: {
    type: string;
    name: string;
    id: string;
    label: string;
    operator?: string;
    options?: any[];
  }[];
  /** Muda para recarregar a lista (ex.: depois de uma ação em lote). */
  reloadKey?: number;
};

export default function AdminListDefault({
  title,
  heading,
  breadcrumb,
  columns: columnsProp,
  fetcher,
  create,
  headerActions,
  actions,
  filtersInputs,
  reloadKey = 0,
}: AdminListProps) {
  const router = useRouter();
  const { t } = useTranslate();
  const confirm = useBoolean();

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);
  const [meta, setMeta] = useState({ total: 0, perPage: 30 });

  const table = useTable({ defaultCurrentPage: 1, defaultDense: true });
  const filters = useSetState<ListFilters>({});

  const loadList = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetcher({ page: table.page, filters: filters.state });
      setItems(r.items);
      setMeta({ total: r.total, perPage: r.perPage });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [fetcher, table.page, filters.state]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadList(); }, [loadList, reloadKey]);

  const handleDelete = useCallback(
    async (id: any) => {
      try {
        await actions?.delete?.(id);
        await loadList();
        toast.success(t('messages.success.delete'));
      } catch {
        toast.error(t('messages.error.delete'));
      }
    },
    [actions, loadList, t]
  );

  const columns = useMemo(() => {
    const cols = columnsProp.map((column) => {
      if (column.id === 'name' && actions?.edit) {
        const edit = actions.edit;
        return {
          ...column,
          fn: (row: any) => (
            <Box
              component={RouterLink}
              href={edit(row.id)}
              sx={{ display: 'block', color: 'inherit', textDecoration: 'none', '&:hover': { textDecoration: 'none' } }}
            >
              {column.fn(row)}
            </Box>
          ),
        };
      }
      return column;
    });

    if (actions && (actions.edit || actions.onEdit || actions.delete)) {
      cols.push({
        id: '#action',
        label: '',
        align: 'center',
        filterType: '',
        show: true,
        width: 70,
        fn: (row: any) => (
          <TableRowActions
            row={row}
            canEdit={!!(actions.edit || actions.onEdit)}
            canDelete={!!actions.delete}
            onEditRow={() => (actions.onEdit ? actions.onEdit(row) : actions.edit && router.push(actions.edit(row.id)))}
            onDeleteRow={() => handleDelete(row.id)}
          />
        ),
      });
    }
    return cols;
  }, [columnsProp, actions, handleDelete, router]);

  const columnsShow = columns.filter((c) => c.show);
  const columnsFilterToolbar = columns.filter((c) => c.search);

  return (
    <DashboardContent maxWidth={false}>
      {breadcrumb && (
        <CustomBreadcrumbs
          heading={heading}
          links={breadcrumb}
          action={
            <>
              {headerActions}
              {create && (
                <Button
                  component={RouterLink}
                  href={create.url}
                  variant="contained"
                  color="primary"
                  startIcon={<Iconify icon="mingcute:add-line" />}
                >
                  {create.label}
                </Button>
              )}
            </>
          }
          sx={{ mb: { xs: 3, md: 2 } }}
        />
      )}

      <AdminActiveFilters
        t={t}
        filters={filters}
        columns={columns}
        onApplyFilters={(newFilters) => filters.setState(newFilters, true)}
        filtersInputs={filtersInputs}
      />

      <Card>
        <AdminTableToolbar
          filters={filters}
          onResetPage={() => table.setPage(1)}
          handleOpenDrawer={() => {}}
          columns={columnsFilterToolbar}
          filtersInputs={filtersInputs}
        />

        <Datatable
          columns={columnsShow}
          table={table}
          items={items}
          confirm={confirm}
          loading={loading}
          meta={{
            count: meta.total,
            page: table.page,
            totalPage: Math.max(1, Math.ceil(meta.total / meta.perPage)),
            limit: meta.perPage,
          }}
        />
      </Card>
    </DashboardContent>
  );
}
