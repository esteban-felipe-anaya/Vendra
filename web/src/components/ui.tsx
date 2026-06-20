"use client";
import Chip from "@mui/material/Chip";
import Box from "@mui/material/Box";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import Skeleton from "@mui/material/Skeleton";
import Grid from "@mui/material/Grid2";
import { alpha } from "@mui/material/styles";
import { statusColor, statusLabel } from "@/theme/tokens";
import type { ReactNode } from "react";

export function StatusChip({ status, size = "small" }: { status: string; size?: "small" | "medium" }) {
  const c = statusColor(status);
  return (
    <Chip
      size={size}
      label={statusLabel(status)}
      sx={{ bgcolor: alpha(c, 0.14), color: c, fontWeight: 700 }}
    />
  );
}

export function Loading({ label }: { label?: string }) {
  return (
    <Box sx={{ display: "grid", placeItems: "center", py: 8, gap: 2 }}>
      <CircularProgress />
      {label && (
        <Typography color="text.secondary" variant="body2">
          {label}
        </Typography>
      )}
    </Box>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
      {icon && <Box sx={{ fontSize: 48, mb: 1, opacity: 0.5 }}>{icon}</Box>}
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      {subtitle && (
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {subtitle}
        </Typography>
      )}
      {action}
    </Box>
  );
}

export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, i) => (
        <Grid key={i} size={{ xs: 6, sm: 4, md: 3 }}>
          <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
          <Skeleton width="80%" sx={{ mt: 1 }} />
          <Skeleton width="40%" />
        </Grid>
      ))}
    </Grid>
  );
}
