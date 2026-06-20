"use client";
import { createTheme } from "@mui/material/styles";
import { tokens } from "./tokens";

/** Vendra MUI theme — built from the shared design tokens. Used by web and (mirrored) admin. */
export const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: tokens.brand.primary,
      dark: tokens.brand.primaryDark,
      light: tokens.brand.primaryLight,
      contrastText: tokens.brand.onPrimary,
    },
    secondary: {
      main: tokens.accent.emerald,
      dark: tokens.accent.emeraldDark,
      light: tokens.accent.emeraldLight,
      contrastText: "#FFFFFF",
    },
    success: { main: tokens.semantic.success },
    warning: { main: tokens.semantic.warning },
    error: { main: tokens.semantic.error },
    info: { main: tokens.semantic.info },
    background: { default: tokens.neutral[50], paper: tokens.neutral[0] },
    text: { primary: tokens.neutral[900], secondary: tokens.neutral[500] },
    divider: tokens.neutral[200],
  },
  shape: { borderRadius: tokens.radius.md },
  typography: {
    fontFamily: tokens.font.body,
    h1: { fontFamily: tokens.font.display, fontWeight: 800, letterSpacing: "-0.02em" },
    h2: { fontFamily: tokens.font.display, fontWeight: 800, letterSpacing: "-0.02em" },
    h3: { fontFamily: tokens.font.display, fontWeight: 700, letterSpacing: "-0.01em" },
    h4: { fontFamily: tokens.font.display, fontWeight: 700 },
    h5: { fontFamily: tokens.font.display, fontWeight: 700 },
    h6: { fontFamily: tokens.font.display, fontWeight: 600 },
    button: { fontWeight: 600, textTransform: "none" },
  },
  components: {
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: tokens.radius.pill, paddingInline: 18 } },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radius.lg,
          border: `1px solid ${tokens.neutral[200]}`,
          boxShadow: "0 1px 2px 0 rgba(15,23,42,0.04)",
        },
      },
    },
    MuiPaper: { styleOverrides: { rounded: { borderRadius: tokens.radius.lg } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiAppBar: {
      defaultProps: { color: "inherit", elevation: 0 },
      styleOverrides: { root: { borderBottom: `1px solid ${tokens.neutral[200]}` } },
    },
  },
});
