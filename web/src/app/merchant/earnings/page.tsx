"use client";
import { useMemo } from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import HourglassTopIcon from "@mui/icons-material/HourglassTopOutlined";
import PaidIcon from "@mui/icons-material/PaidOutlined";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useShopDashboard, useShopOrders } from "@/lib/api/merchantHooks";
import { money, dateFmt } from "@/lib/format";
import { StatusChip, EmptyState } from "@/components/ui";
import { tokens } from "@/theme/tokens";
import KpiCard from "@/components/merchant/KpiCard";
import ErrorState from "@/components/merchant/ErrorState";
import type { SubOrderDto } from "@/lib/api/types";

export default function MerchantEarningsPage() {
  const { role } = useAuth();
  const isShop = role === "shop";
  const dashboard = useShopDashboard(isShop);
  const orders = useShopOrders(isShop);

  const delivered = useMemo<SubOrderDto[]>(
    () => (orders.data ?? []).filter((o) => o.status === "delivered"),
    [orders.data],
  );

  const totals = useMemo(() => {
    let paid = 0;
    let pending = 0;
    for (const o of delivered) {
      const payout = Number(o.shopPayout ?? 0);
      if ((o.payoutStatus ?? "").toLowerCase() === "paid") paid += payout;
      else pending += payout;
    }
    return { paid, pending };
  }, [delivered]);

  const columns = useMemo<GridColDef<SubOrderDto>[]>(
    () => [
      {
        field: "orderId",
        headerName: "Order",
        flex: 1,
        minWidth: 140,
        valueGetter: (_value, row) => `#${(row.orderId ?? row.id ?? "").slice(0, 8)}`,
      },
      {
        field: "createdAt",
        headerName: "Date",
        width: 180,
        valueFormatter: (value) => dateFmt(value as string),
      },
      {
        field: "itemsSubtotal",
        headerName: "Order total",
        width: 130,
        valueFormatter: (value) => money(value as number),
      },
      {
        field: "shopPayout",
        headerName: "Your payout",
        width: 140,
        renderCell: (params) => (
          <Typography variant="body2" fontWeight={700} color="success.main">
            {money(params.value as number)}
          </Typography>
        ),
      },
      {
        field: "payoutStatus",
        headerName: "Payout status",
        width: 150,
        renderCell: (params) => <StatusChip status={(params.value as string) || "pending"} />,
      },
    ],
    [],
  );

  if (dashboard.isError) {
    return <ErrorState error={dashboard.error} onRetry={() => dashboard.refetch()} />;
  }

  const d = dashboard.data;

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Earnings
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Your revenue and payouts.
      </Typography>

      <Grid container spacing={2}>
        {dashboard.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
              <Skeleton variant="rounded" height={92} sx={{ borderRadius: 3 }} />
            </Grid>
          ))
        ) : (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Total revenue"
                value={money(d?.revenue)}
                icon={<PaymentsIcon />}
                color={tokens.accent.emerald}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Paid out"
                value={money(totals.paid)}
                icon={<PaidIcon />}
                color={tokens.brand.primary}
                caption="Delivered & settled"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Pending payout"
                value={money(totals.pending)}
                icon={<HourglassTopIcon />}
                color={tokens.semantic.warning}
                caption="Awaiting settlement"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <KpiCard
                label="Total orders"
                value={Number(d?.ordersTotal ?? 0).toLocaleString()}
                icon={<AccountBalanceWalletIcon />}
                color={tokens.semantic.info}
              />
            </Grid>
          </>
        )}
      </Grid>

      <Card sx={{ mt: 3 }}>
        <Box sx={{ p: 2.5, pb: 1.5 }}>
          <Typography fontWeight={700}>Delivered orders & payouts</Typography>
        </Box>
        {orders.isError ? (
          <ErrorState error={orders.error} onRetry={() => orders.refetch()} />
        ) : (
          <DataGrid
            autoHeight
            rows={delivered}
            columns={columns}
            getRowId={(r) => r.id as string}
            loading={orders.isLoading}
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
                  icon={<PaymentsIcon fontSize="inherit" />}
                  title="No payouts yet"
                  subtitle="Delivered orders and their payouts will appear here."
                />
              ),
            }}
          />
        )}
      </Card>
    </Box>
  );
}
