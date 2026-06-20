"use client";
import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogActions from "@mui/material/DialogActions";
import CircularProgress from "@mui/material/CircularProgress";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/EditOutlined";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import InventoryIcon from "@mui/icons-material/Inventory2Outlined";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMyProducts, useDeleteProduct } from "@/lib/api/merchantHooks";
import { money } from "@/lib/format";
import { EmptyState } from "@/components/ui";
import ErrorState from "@/components/merchant/ErrorState";
import ProductFormDialog from "@/components/merchant/ProductFormDialog";
import type { ProductDto } from "@/lib/api/types";

export default function MerchantProductsPage() {
  const { role } = useAuth();
  const { data, isLoading, isError, error, refetch } = useMyProducts(role === "shop");
  const deleteMut = useDeleteProduct();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDto | null>(null);
  const [deleting, setDeleting] = useState<ProductDto | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (p: ProductDto) => {
    setEditing(p);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleting?.id) return;
    try {
      await deleteMut.mutateAsync(deleting.id);
    } finally {
      setDeleting(null);
    }
  };

  const columns = useMemo<GridColDef<ProductDto>[]>(
    () => [
      {
        field: "imageUrl",
        headerName: "",
        width: 64,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        renderCell: (params) => (
          <Avatar
            variant="rounded"
            src={params.value || undefined}
            sx={{ width: 40, height: 40, bgcolor: "grey.100" }}
          >
            {(params.row.name ?? "?")[0]}
          </Avatar>
        ),
      },
      {
        field: "name",
        headerName: "Product",
        flex: 1,
        minWidth: 180,
        renderCell: (params) => (
          <Typography variant="body2" fontWeight={600} noWrap>
            {params.value}
          </Typography>
        ),
      },
      {
        field: "price",
        headerName: "Price",
        width: 120,
        valueFormatter: (value) => money(value as number),
      },
      {
        field: "stock",
        headerName: "Stock",
        width: 110,
        renderCell: (params) => {
          const stock = Number(params.value ?? 0);
          return (
            <Chip
              size="small"
              label={stock}
              color={stock === 0 ? "error" : stock < 5 ? "warning" : "default"}
              variant={stock === 0 ? "filled" : "outlined"}
            />
          );
        },
      },
      {
        field: "soldCount",
        headerName: "Sold",
        width: 90,
        valueGetter: (value) => Number(value ?? 0),
      },
      {
        field: "active",
        headerName: "Status",
        width: 110,
        renderCell: (params) => {
          const active = Number(params.row.stock ?? 0) > 0;
          return (
            <Chip
              size="small"
              label={active ? "Active" : "Out of stock"}
              color={active ? "success" : "default"}
              variant="outlined"
            />
          );
        },
      },
      {
        field: "actions",
        headerName: "",
        width: 110,
        sortable: false,
        filterable: false,
        disableColumnMenu: true,
        align: "right",
        headerAlign: "right",
        renderCell: (params) => (
          <Stack direction="row" spacing={0.5}>
            <Button size="small" onClick={() => openEdit(params.row)} startIcon={<EditIcon fontSize="small" />}>
              Edit
            </Button>
            <Button
              size="small"
              color="error"
              onClick={() => setDeleting(params.row)}
              aria-label="Delete"
            >
              <DeleteIcon fontSize="small" />
            </Button>
          </Stack>
        ),
      },
    ],
    [],
  );

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }} spacing={2}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Products
          </Typography>
          <Typography color="text.secondary">Manage your inventory and listings.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>
          New product
        </Button>
      </Stack>

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : (
        <Card>
          <DataGrid
            autoHeight
            rows={data ?? []}
            columns={columns}
            getRowId={(r) => r.id as string}
            loading={isLoading}
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
            sx={{
              border: 0,
              "& .MuiDataGrid-columnHeaders": { bgcolor: "grey.50" },
              "& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within": { outline: "none" },
            }}
            slots={{
              noRowsOverlay: () => (
                <EmptyState
                  icon={<InventoryIcon fontSize="inherit" />}
                  title="No products yet"
                  subtitle="Add your first product to start selling."
                  action={
                    <Button variant="contained" startIcon={<AddIcon />} onClick={openNew}>
                      New product
                    </Button>
                  }
                />
              ),
            }}
          />
        </Card>
      )}

      <ProductFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        product={editing}
      />

      <Dialog open={!!deleting} onClose={() => setDeleting(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete product?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            “{deleting?.name}” will be permanently removed. This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button color="inherit" onClick={() => setDeleting(null)} disabled={deleteMut.isPending}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={confirmDelete}
            disabled={deleteMut.isPending}
            startIcon={deleteMut.isPending ? <CircularProgress size={16} color="inherit" /> : undefined}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
