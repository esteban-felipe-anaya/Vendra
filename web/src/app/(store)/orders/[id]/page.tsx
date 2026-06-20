"use client";
import { use, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Grid from "@mui/material/Grid2";
import Stack from "@mui/material/Stack";
import Divider from "@mui/material/Divider";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import Skeleton from "@mui/material/Skeleton";
import Alert from "@mui/material/Alert";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Chip from "@mui/material/Chip";
import StorefrontIcon from "@mui/icons-material/Storefront";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useOrder } from "@/lib/api/hooks";
import { useCancelOrder } from "@/lib/api/storeHooks";
import { money, dateFmt } from "@/lib/format";
import { StatusChip, EmptyState } from "@/components/ui";
import SignInPrompt from "@/components/store/SignInPrompt";
import type { SubOrderDto } from "@/lib/api/types";
import type { MapPoint } from "@/components/store/LiveMap";

const LiveMap = dynamic(() => import("@/components/store/LiveMap"), {
  ssr: false,
  loading: () => <Skeleton variant="rounded" height={320} sx={{ borderRadius: 3 }} />,
});

const TIMELINE = [
  "placed",
  "accepted",
  "preparing",
  "ready",
  "courier_assigned",
  "picked_up",
  "on_the_way",
  "delivered",
] as const;

const labelFor = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function SubOrderTimeline({ status }: { status: string }) {
  if (status === "cancelled" || status === "rejected") {
    return <Chip color="error" label={labelFor(status)} sx={{ fontWeight: 700 }} />;
  }
  const idx = Math.max(0, TIMELINE.indexOf(status as (typeof TIMELINE)[number]));
  return (
    <Stepper activeStep={idx} alternativeLabel sx={{ overflowX: "auto", py: 1 }}>
      {TIMELINE.map((s) => (
        <Step key={s} completed={TIMELINE.indexOf(s) < idx}>
          <StepLabel>{labelFor(s)}</StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}

/** A sub-order card with its own live courier marker (realtime + poll fallback). */
function SubOrderCard({ sub }: { sub: SubOrderDto }) {
  const delivery = sub.delivery;
  const deliveryId = delivery?.id;
  const [live, setLive] = useState<MapPoint | null>(null);

  // Seed from polled lastLocation.
  const polled: MapPoint | null = useMemo(() => {
    const loc = delivery?.lastLocation;
    return loc?.lat != null && loc?.lng != null
      ? { lat: loc.lat, lng: loc.lng, label: delivery?.courierName ?? "Courier" }
      : null;
  }, [delivery]);

  // Realtime subscription to courier_locations for this delivery.
  useEffect(() => {
    if (!deliveryId) return;
    const channel = supabase
      .channel(`courier_locations:${deliveryId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "courier_locations",
          filter: `delivery_id=eq.${deliveryId}`,
        },
        (payload) => {
          const row = (payload.new ?? {}) as { lat?: number; lng?: number };
          if (row.lat != null && row.lng != null) {
            setLive({ lat: row.lat, lng: row.lng, label: delivery?.courierName ?? "Courier" });
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [deliveryId, delivery?.courierName]);

  const courier = live ?? polled;
  const pickup: MapPoint | null =
    delivery?.pickupLat != null && delivery?.pickupLng != null
      ? { lat: delivery.pickupLat, lng: delivery.pickupLng, label: delivery.pickupLabel ?? "Pickup" }
      : null;
  const dropoff: MapPoint | null =
    delivery?.dropoffLat != null && delivery?.dropoffLng != null
      ? { lat: delivery.dropoffLat, lng: delivery.dropoffLng, label: delivery.dropoffLabel ?? "Delivery" }
      : null;

  const showMap = !!(pickup || dropoff || courier);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <StorefrontIcon fontSize="small" color="primary" />
          <Typography fontWeight={700}>{sub.shopName}</Typography>
        </Stack>
        <StatusChip status={sub.status ?? "placed"} />
      </Stack>

      <SubOrderTimeline status={sub.status ?? "placed"} />

      <Divider sx={{ my: 2 }} />
      <Stack spacing={1.5}>
        {(sub.items ?? []).map((it) => (
          <Stack key={it.id} direction="row" spacing={2} alignItems="center">
            <Avatar variant="rounded" src={it.imageUrl ?? undefined} sx={{ width: 48, height: 48 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {it.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {money(it.unitPrice)} × {it.quantity}
              </Typography>
            </Box>
            <Typography fontWeight={700}>{money(it.lineTotal)}</Typography>
          </Stack>
        ))}
      </Stack>

      {delivery?.courierName && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Courier: <b>{delivery.courierName}</b>
        </Typography>
      )}

      {showMap && (
        <Box sx={{ mt: 2 }}>
          <LiveMap pickup={pickup} dropoff={dropoff} courier={courier} />
        </Box>
      )}
    </Paper>
  );
}

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { session, loading } = useAuth();
  const orderQ = useOrder(id, 4000);
  const cancel = useCancelOrder();

  if (loading) return null;
  if (!session) {
    return (
      <Container maxWidth="lg">
        <SignInPrompt title="Order tracking" subtitle="Sign in to track your order." />
      </Container>
    );
  }

  const order = orderQ.data;

  if (orderQ.isLoading) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Skeleton width="40%" height={48} />
        <Skeleton variant="rounded" height={360} sx={{ borderRadius: 3, mt: 2 }} />
      </Container>
    );
  }

  if (orderQ.isError || !order) {
    return (
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <EmptyState
          title="Order not found"
          subtitle={orderQ.error instanceof Error ? orderQ.error.message : undefined}
          action={
            <Button component={Link} href="/orders" variant="contained">
              My orders
            </Button>
          }
        />
      </Container>
    );
  }

  const canCancel = order.status === "placed" || order.status === "accepted";

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ sm: "center" }}
        spacing={1}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Order #{order.id?.slice(0, 8)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Placed {dateFmt(order.createdAt)}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <StatusChip status={order.status ?? "placed"} size="medium" />
          {canCancel && (
            <Button
              color="error"
              variant="outlined"
              onClick={() => cancel.mutate(order.id!)}
              disabled={cancel.isPending}
            >
              {cancel.isPending ? "Cancelling…" : "Cancel order"}
            </Button>
          )}
        </Stack>
      </Stack>

      {cancel.isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {cancel.error instanceof Error ? cancel.error.message : "Could not cancel order."}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2}>
            {(order.subOrders ?? []).map((sub) => (
              <SubOrderCard key={sub.id} sub={sub} />
            ))}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 3, borderRadius: 3, position: { md: "sticky" }, top: 88 }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              Summary
            </Typography>
            <Stack spacing={1} sx={{ my: 2 }}>
              <Row label="Subtotal" value={money(order.itemsSubtotal)} />
              <Row label="Delivery" value={money(order.deliveryFee)} />
              <Row label="Tax" value={money(order.tax)} />
              {(order.discount ?? 0) > 0 && (
                <Row label="Discount" value={`- ${money(order.discount)}`} />
              )}
            </Stack>
            <Divider sx={{ my: 2 }} />
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="h6" fontWeight={800}>
                Total
              </Typography>
              <Typography variant="h6" fontWeight={800} color="primary.main">
                {money(order.total)}
              </Typography>
            </Stack>
            {order.paymentStatus && (
              <Chip
                size="small"
                sx={{ mt: 2 }}
                label={`Payment: ${labelFor(order.paymentStatus)}`}
                color={order.paymentStatus === "paid" ? "success" : "default"}
                variant="outlined"
              />
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between">
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={600}>{value}</Typography>
    </Stack>
  );
}
