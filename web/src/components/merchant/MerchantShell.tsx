"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import Avatar from "@mui/material/Avatar";
import { alpha, useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/SpaceDashboardOutlined";
import InventoryIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptIcon from "@mui/icons-material/ReceiptLongOutlined";
import PaymentsIcon from "@mui/icons-material/PaymentsOutlined";
import StorefrontIcon from "@mui/icons-material/StorefrontOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import ArrowBackIcon from "@mui/icons-material/ArrowBackIosNew";
import Logo from "@/components/Logo";
import { Loading } from "@/components/ui";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useMyShop } from "@/lib/api/merchantHooks";

const EXPANDED = 248;
const COLLAPSED = 76;

const NAV = [
  { href: "/merchant", label: "Dashboard", icon: <DashboardIcon /> },
  { href: "/merchant/products", label: "Products", icon: <InventoryIcon /> },
  { href: "/merchant/orders", label: "Orders", icon: <ReceiptIcon /> },
  { href: "/merchant/earnings", label: "Earnings", icon: <PaymentsIcon /> },
  { href: "/merchant/profile", label: "Shop profile", icon: <StorefrontIcon /> },
];

function NavList({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <List sx={{ px: 1, py: 1, flex: 1 }}>
      {NAV.map((item) => {
        const active =
          item.href === "/merchant"
            ? pathname === "/merchant"
            : pathname.startsWith(item.href);
        const button = (
          <ListItemButton
            component={Link}
            href={item.href}
            selected={active}
            onClick={onNavigate}
            sx={{
              borderRadius: 2,
              minHeight: 46,
              justifyContent: collapsed ? "center" : "flex-start",
              px: collapsed ? 1 : 2,
              "&.Mui-selected": {
                bgcolor: (t) => alpha(t.palette.primary.main, 0.12),
                color: "primary.main",
                "& .MuiListItemIcon-root": { color: "primary.main" },
                "&:hover": { bgcolor: (t) => alpha(t.palette.primary.main, 0.18) },
              },
            }}
          >
            <ListItemIcon
              sx={{ minWidth: 0, mr: collapsed ? 0 : 2, justifyContent: "center" }}
            >
              {item.icon}
            </ListItemIcon>
            {!collapsed && (
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: 600, fontSize: 14 }}
              />
            )}
          </ListItemButton>
        );
        return (
          <ListItem key={item.href} disablePadding sx={{ mb: 0.5 }}>
            {collapsed ? (
              <Tooltip title={item.label} placement="right">
                <Box sx={{ width: "100%" }}>{button}</Box>
              </Tooltip>
            ) : (
              button
            )}
          </ListItem>
        );
      })}
    </List>
  );
}

export default function MerchantShell({ children }: { children: ReactNode }) {
  const { loading, role, signOut } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isShop = role === "shop";
  const { data: shop } = useMyShop(isShop);

  if (loading) {
    return (
      <Box sx={{ minHeight: "100dvh", display: "grid", placeItems: "center" }}>
        <Loading label="Loading merchant portal…" />
      </Box>
    );
  }

  if (!isShop) {
    return (
      <Box
        sx={{
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          textAlign: "center",
          p: 3,
        }}
      >
        <Box>
          <StorefrontIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
          <Typography variant="h5" fontWeight={800} gutterBottom>
            Access restricted
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3, maxWidth: 420 }}>
            This area is for Vendra merchants. A merchant account is required to
            manage a shop, products and orders.
          </Typography>
          <Button component={Link} href="/" variant="contained" size="large">
            Go to store
          </Button>
        </Box>
      </Box>
    );
  }

  const width = collapsed ? COLLAPSED : EXPANDED;

  const drawerContent = (mobile: boolean) => (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Toolbar sx={{ px: 2, gap: 1 }}>
        {collapsed && !mobile ? <Logo size={30} mark /> : <Logo size={28} />}
      </Toolbar>
      <Divider />
      <NavList
        collapsed={collapsed && !mobile}
        onNavigate={mobile ? () => setMobileOpen(false) : undefined}
      />
      <Divider />
      <Box sx={{ p: collapsed && !mobile ? 1 : 2 }}>
        <Button
          fullWidth
          color="inherit"
          startIcon={!(collapsed && !mobile) ? <ArrowBackIcon sx={{ fontSize: 14 }} /> : undefined}
          component={Link}
          href="/"
          sx={{ justifyContent: collapsed && !mobile ? "center" : "flex-start", color: "text.secondary" }}
        >
          {collapsed && !mobile ? <ArrowBackIcon sx={{ fontSize: 16 }} /> : "Back to store"}
        </Button>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh", bgcolor: "background.default" }}>
      {/* Desktop sidebar */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width,
            flexShrink: 0,
            whiteSpace: "nowrap",
            "& .MuiDrawer-paper": {
              width,
              boxSizing: "border-box",
              borderRight: (t) => `1px solid ${t.palette.divider}`,
              transition: theme.transitions.create("width", {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
              overflowX: "hidden",
            },
          }}
        >
          {drawerContent(false)}
        </Drawer>
      )}

      {/* Mobile temporary drawer */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ "& .MuiDrawer-paper": { width: EXPANDED, boxSizing: "border-box" } }}
        >
          {drawerContent(true)}
        </Drawer>
      )}

      <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <AppBar
          position="sticky"
          elevation={0}
          sx={{
            bgcolor: "background.paper",
            color: "text.primary",
            borderBottom: (t) => `1px solid ${t.palette.divider}`,
          }}
        >
          <Toolbar sx={{ gap: 1.5 }}>
            <IconButton
              edge="start"
              onClick={() =>
                isMobile ? setMobileOpen(true) : setCollapsed((c) => !c)
              }
              aria-label="Toggle navigation"
            >
              <MenuIcon />
            </IconButton>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }}>
              <Avatar
                src={shop?.logoUrl || undefined}
                variant="rounded"
                sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: 16, fontWeight: 700 }}
              >
                {(shop?.name ?? "S")[0]?.toUpperCase()}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1 }}>
                  Merchant portal
                </Typography>
                <Typography fontWeight={800} noWrap sx={{ lineHeight: 1.2 }}>
                  {shop?.name ?? "My shop"}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ flex: 1 }} />

            <Button
              component={Link}
              href="/"
              size="small"
              startIcon={<StorefrontIcon />}
              sx={{ display: { xs: "none", sm: "inline-flex" } }}
            >
              View store
            </Button>
            <Tooltip title="Sign out">
              <IconButton
                onClick={async () => {
                  await signOut();
                  router.push("/");
                }}
                aria-label="Sign out"
              >
                <LogoutIcon />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Box component="main" sx={{ flex: 1, p: { xs: 2, md: 3 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
