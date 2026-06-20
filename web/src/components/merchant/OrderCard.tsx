"use client";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Avatar from "@mui/material/Avatar";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";
import { StatusChip } from "@/components/ui";
import { money, dateFmt } from "@/lib/format";
import type { SubOrderDto } from "@/lib/api/types";

interface Action {
  label: string;
  to: string;
  color?: "primary" | "error" | "success" | "inherit";
  variant?: "contained" | "outlined" | "text";
}

const ACTIONS: Record<string, Action[]> = {
  placed: [
    { label: "Accept", to: "accepted", color: "primary", variant: "contained" },
    { label: "Reject", to: "rejected", color: "error", variant: "outlined" },
  ],
  accepted: [
    { label: "Start preparing", to: "preparing", color: "primary", variant: "contained" },
  ],
  preparing: [
    { label: "Mark ready", to: "ready", color: "success", variant: "contained" },
  ],
};

export default function OrderCard({
  order,
  onTransition,
  pending,
}: {
  order: SubOrderDto;
  onTransition: (subOrderId: string, to: string) => void;
  pending?: boolean;
}) {
  const status = order.status ?? "placed";
  const actions = ACTIONS[status] ?? [];
  const items = order.items ?? [];

  return (
    <Card variant="outlined" sx={{ borderRadius: 3 }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700} noWrap>
              Order #{(order.orderId ?? order.id ?? "").slice(0, 8)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {dateFmt(order.createdAt)}
            </Typography>
          </Box>
          <StatusChip status={status} />
        </Stack>

        <Stack spacing={1} sx={{ my: 1.5 }}>
          {items.slice(0, 4).map((it) => (
            <Stack key={it.id} direction="row" alignItems="center" spacing={1.25}>
              <Avatar
                variant="rounded"
                src={it.imageUrl || undefined}
                sx={{ width: 32, height: 32, bgcolor: "grey.100", fontSize: 13 }}
              >
                {(it.name ?? "?")[0]}
              </Avatar>
              <Typography variant="body2" sx={{ flex: 1, minWidth: 0 }} noWrap>
                {it.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                ×{it.quantity}
              </Typography>
              <Typography variant="body2" fontWeight={600}>
                {money(it.lineTotal ?? Number(it.unitPrice ?? 0) * Number(it.quantity ?? 0))}
              </Typography>
            </Stack>
          ))}
          {items.length > 4 && (
            <Typography variant="caption" color="text.secondary">
              + {items.length - 4} more item(s)
            </Typography>
          )}
        </Stack>

        <Divider />
        <Stack direction="row" justifyContent="space-between" sx={{ mt: 1.5 }}>
          <Box>
            <Typography variant="caption" color="text.secondary" display="block">
              Customer total
            </Typography>
            <Typography fontWeight={700}>{money(order.itemsSubtotal)}</Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography variant="caption" color="text.secondary" display="block">
              Your payout
            </Typography>
            <Typography fontWeight={700} color="success.main">
              {money(order.shopPayout)}
            </Typography>
          </Box>
        </Stack>

        {actions.length > 0 ? (
          <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
            {actions.map((a) => (
              <Button
                key={a.to}
                size="small"
                fullWidth
                color={a.color}
                variant={a.variant}
                disabled={pending}
                startIcon={pending ? <CircularProgress size={14} color="inherit" /> : undefined}
                onClick={() => order.id && onTransition(order.id, a.to)}
              >
                {a.label}
              </Button>
            ))}
          </Stack>
        ) : (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: "block" }}>
            {status === "ready"
              ? "Ready — waiting for a courier to pick up."
              : "Handled by courier."}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
