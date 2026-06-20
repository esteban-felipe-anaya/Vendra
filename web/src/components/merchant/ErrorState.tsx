"use client";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

export default function ErrorState({
  error,
  onRetry,
}: {
  error?: unknown;
  onRetry?: () => void;
}) {
  const message =
    (error as { message?: string } | undefined)?.message ?? "Something went wrong.";
  return (
    <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
      <ErrorOutlineIcon sx={{ fontSize: 48, color: "error.main", mb: 1 }} />
      <Typography variant="h6" gutterBottom>
        Couldn’t load this page
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {message}
      </Typography>
      {onRetry && (
        <Button variant="outlined" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Box>
  );
}
