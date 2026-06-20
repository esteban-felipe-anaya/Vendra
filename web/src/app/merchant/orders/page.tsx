"use client";
import { useEffect } from "react";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Chip from "@mui/material/Chip";
import Skeleton from "@mui/material/Skeleton";
import { useQueryClient } from "@tanstack/react-query";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { useAuth } from "@/lib/auth/AuthProvider";
import { supabase } from "@/lib/supabase/client";
import {
  useShopOrders,
  useTransitionOrder,
  useMyShop,
  merchantKeys,
} from "@/lib/api/merchantHooks";
import { statusColor, statusLabel } from "@/theme/tokens";
import { EmptyState } from "@/components/ui";
import ErrorState from "@/components/merchant/ErrorState";
import OrderCard from "@/components/merchant/OrderCard";
import type { SubOrderDto } from "@/lib/api/types";

const COLUMNS: { key: string; statuses: string[] }[] = [
  { key: "placed", statuses: ["placed"] },
  { key: "accepted", statuses: ["accepted"] },
  { key: "preparing", statuses: ["preparing"] },
  { key: "ready", statuses: ["ready"] },
  {
    key: "in_delivery",
    statuses: ["courier_assigned", "picked_up", "on_the_way"],
  },
  { key: "delivered", statuses: ["delivered"] },
];

const COLUMN_LABELS: Record<string, string> = {
  placed: "New",
  accepted: "Accepted",
  preparing: "Preparing",
  ready: "Ready",
  in_delivery: "In delivery",
  delivered: "Delivered",
};

export default function MerchantOrdersPage() {
  const { role } = useAuth();
  const isShop = role === "shop";
  const qc = useQueryClient();
  const { data: shop } = useMyShop(isShop);
  const { data, isLoading, isError, error, refetch } = useShopOrders(isShop, 8000);
  const transitionMut = useTransitionOrder();

  // Realtime: refresh when this shop's sub_orders change.
  useEffect(() => {
    if (!isShop || !shop?.id) return;
    const channel = supabase
      .channel(`merchant-suborders-${shop.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sub_orders",
          filter: `shop_id=eq.${shop.id}`,
        },
        () => {
          qc.invalidateQueries({ queryKey: merchantKeys.orders });
          qc.invalidateQueries({ queryKey: merchantKeys.dashboard });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [isShop, shop?.id, qc]);

  const handleTransition = (subOrderId: string, to: string) => {
    transitionMut.mutate({ subOrderId, to });
  };

  const orders: SubOrderDto[] = data ?? [];
  const byColumn = (statuses: string[]) =>
    orders.filter((o) => statuses.includes(o.status ?? ""));

  const totalActive = orders.filter(
    (o) => !["delivered", "rejected", "cancelled"].includes(o.status ?? ""),
  ).length;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Orders
          </Typography>
          <Typography color="text.secondary">
            Live board · {totalActive} active order{totalActive === 1 ? "" : "s"}
          </Typography>
        </Box>
      </Stack>

      {isError ? (
        <ErrorState error={error} onRetry={() => refetch()} />
      ) : isLoading ? (
        <Grid container spacing={2}>
          {COLUMNS.map((c) => (
            <Grid key={c.key} size={{ xs: 12, sm: 6, lg: 2 }}>
              <Skeleton variant="rounded" height={36} sx={{ mb: 1.5 }} />
              <Stack spacing={1.5}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <Skeleton key={i} variant="rounded" height={180} sx={{ borderRadius: 3 }} />
                ))}
              </Stack>
            </Grid>
          ))}
        </Grid>
      ) : orders.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ReceiptLongIcon fontSize="inherit" />}
            title="No orders yet"
            subtitle="New orders from customers will show up here in real time."
          />
        </Card>
      ) : (
        <Box sx={{ overflowX: "auto", pb: 1 }}>
          <Grid container spacing={2} wrap="nowrap" sx={{ minWidth: { lg: 0 } }}>
            {COLUMNS.map((col) => {
              const colOrders = byColumn(col.statuses);
              const accent = statusColor(col.statuses[0]);
              return (
                <Grid
                  key={col.key}
                  size={{ xs: 12, sm: 6, lg: 2 }}
                  sx={{ minWidth: { xs: 280, lg: "auto" } }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mb: 1.5 }}
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: accent }} />
                      <Typography fontWeight={700} variant="subtitle2">
                        {COLUMN_LABELS[col.key] ?? statusLabel(col.key)}
                      </Typography>
                    </Stack>
                    <Chip size="small" label={colOrders.length} />
                  </Stack>
                  <Stack spacing={1.5}>
                    {colOrders.length === 0 ? (
                      <Box
                        sx={{
                          py: 4,
                          textAlign: "center",
                          color: "text.disabled",
                          border: (t) => `1px dashed ${t.palette.divider}`,
                          borderRadius: 3,
                        }}
                      >
                        <Typography variant="caption">No orders</Typography>
                      </Box>
                    ) : (
                      colOrders.map((o) => (
                        <OrderCard
                          key={o.id}
                          order={o}
                          onTransition={handleTransition}
                          pending={
                            transitionMut.isPending &&
                            transitionMut.variables?.subOrderId === o.id
                          }
                        />
                      ))
                    )}
                  </Stack>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}
    </Box>
  );
}
