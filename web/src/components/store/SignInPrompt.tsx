"use client";
import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import AuthDialog from "./AuthDialog";

export default function SignInPrompt({
  title = "Sign in to continue",
  subtitle = "You need to be signed in to view this page.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ textAlign: "center", py: 10, px: 2 }}>
      <LockOutlinedIcon sx={{ fontSize: 48, opacity: 0.4, mb: 1 }} />
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {subtitle}
      </Typography>
      <Button variant="contained" size="large" onClick={() => setOpen(true)}>
        Sign in
      </Button>
      <AuthDialog open={open} onClose={() => setOpen(false)} />
    </Box>
  );
}
