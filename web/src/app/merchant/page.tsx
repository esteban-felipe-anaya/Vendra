"use client";
import Link from "next/link";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid2";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Stack from "@mui/material/Stack";
import Skeleton from "@mui/material/Skeleton";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import { BarChart } from "@mui/x-charts/BarChart";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import ReceiptIcon from "@mui/icons-material/ReceiptLongOutlined";
import PendingActionsIcon from "@mui/icons-material/PendingActionsOutlined";
import InventoryIcon from "@mui/icons-material/Inventory2Outlined";
import StarIcon from "@mui/icons-material/StarRateRounded";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useShopDashboard } from "@/lib/api/merchantHooks";
import { money, dateFmt } from "@/lib/format";
import { tokens } from "@/theme/tokens";
import { StatusChip, EmptyState } from "@/components/ui";
import KpiCard from "@/components/merchant/KpiCard";
import ErrorState from "@/components/merchant/ErrorState";
import type { SubOrderDto } from "@/lib/api/types";

export default function MerchantDashboardPage() {
  const { role } = useAuth();
  const { data, isLoading, isError, error, refetch } = useShopDashboard(role === "shop");

  if (isError) return <ErrorState error={error} onRetry={() => refetch()} />;

  const recent: SubOrderDto[] = data?.recentOrders ?? [];

  // Chart: value of the most recent orders (oldest -> newest, last 10).
  const chartOrders = [...recent].reverse().slice(-10);
  const chartData = chartOrders.map((o) => Number(o.itemsSubtotal ?? 0));
  const chartLabels = chartOrders.map((o, i) =>
    o.createdAt ? new Date(o.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : `#${i + 1}`,
  );

  return (
    <Box>
      <Typography variant="h4" fontWeight={800} gutterBottom>
        Dashboard
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        An overview of your shop’s performance.
      </Typography>

      {/* KPIs */}
      <Grid container spacing={2}>
        {isLoading
          ? Array.from({ length: 5 }).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <Skeleton variant="rounded" height={92} sx={{ borderRadius: 3 }} />
              </Grid>
            ))
          : (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <KpiCard
                  label="Revenue"
                  value={money(data?.revenue)}
                  icon={<PaymentsIcon />}
                  color={tokens.accent.emerald}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <KpiCard
                  label="Total orders"
                  value={Number(data?.ordersTotal ?? 0).toLocaleString()}
                  icon={<ReceiptIcon />}
                  color={tokens.brand.primary}
                  caption={`${Number(data?.ordersToday ?? 0)} today`}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <KpiCard
                  label="Pending"
                  value={Number(data?.pending ?? 0).toLocaleString()}
                  icon={<PendingActionsIcon />}
                  color={tokens.semantic.warning}
                  caption="Need action"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <KpiCard
                  label="Products"
                  value={Number(data?.productCount ?? 0).toLocaleString()}
                  icon={<InventoryIcon />}
                  color={tokens.semantic.info}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                <KpiCard
                  label="Rating"
                  value={Number(data?.ratingAvg ?? 0).toFixed(1)}
                  icon={<StarIcon />}
                  color="#F59E0B"
                  caption="Average"
                />
              </Grid>
            </>
          )}
      </Grid>

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {/* Chart */}
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Typography fontWeight={700} gutterBottom>
                Recent order values
              </Typography>
              {isLoading ? (
                <Skeleton variant="rounded" height={300} />
              ) : chartData.length === 0 ? (
                <EmptyState
                  icon={<ReceiptLongIcon fontSize="inherit" />}
                  title="No orders yet"
                  subtitle="Order values will appear here as customers buy from you."
                />
              ) : (
                <BarChart
                  height={300}
                  xAxis={[{ scaleType: "band", data: chartLabels }]}
                  series={[
                    {
                      data: chartData,
                      label: "Order subtotal",
                      color: tokens.brand.primary,
                      valueFormatter: (v) => money(v ?? 0),
                    },
                  ]}
                  margin={{ left: 64, right: 16, top: 24, bottom: 24 }}
                />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent orders */}
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography fontWeight={700}>Recent orders</Typography>
                <Button size="small" component={Link} href="/merchant/orders">
                  View all
                </Button>
              </Stack>
              {isLoading ? (
                <Stack spacing={1.5}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} variant="rounded" height={56} />
                  ))}
                </Stack>
              ) : recent.length === 0 ? (
                <EmptyState
                  icon={<ReceiptLongIcon fontSize="inherit" />}
                  title="No recent orders"
                />
              ) : (
                <Stack divider={<Divider flexItem />} spacing={0}>
                  {recent.slice(0, 6).map((o) => (
                    <Stack
                      key={o.id}
                      direction="row"
                      alignItems="center"
                      spacing={1.5}
                      sx={{ py: 1.25 }}
                    >
                      <Avatar
                        variant="rounded"
                        src={o.items?.[0]?.imageUrl || undefined}
                        sx={{ width: 40, height: 40, bgcolor: "grey.100" }}
                      >
                        {(o.items?.[0]?.name ?? "?")[0]}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flex: 1 }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {o.items?.length ?? 0} item{(o.items?.length ?? 0) === 1 ? "" : "s"} ·{" "}
                          {money(o.itemsSubtotal)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {dateFmt(o.createdAt)}
                        </Typography>
                      </Box>
                      <StatusChip status={o.status ?? "placed"} />
                    </Stack>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
