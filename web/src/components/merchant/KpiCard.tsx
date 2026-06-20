"use client";
import Card from "@mui/material/Card";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { alpha } from "@mui/material/styles";
import type { ReactNode } from "react";

export default function KpiCard({
  label,
  value,
  icon,
  color,
  caption,
}: {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  color: string;
  caption?: string;
}) {
  return (
    <Card sx={{ p: 2.5, height: "100%", display: "flex", gap: 2, alignItems: "center" }}>
      <Box
        sx={{
          width: 52,
          height: 52,
          borderRadius: 3,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          color,
          bgcolor: alpha(color, 0.14),
          "& svg": { fontSize: 28 },
        }}
      >
        {icon}
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary" noWrap>
          {label}
        </Typography>
        <Typography variant="h5" fontWeight={800} noWrap>
          {value}
        </Typography>
        {caption && (
          <Typography variant="caption" color="text.secondary">
            {caption}
          </Typography>
        )}
      </Box>
    </Card>
  );
}
