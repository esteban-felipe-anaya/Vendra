"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import Container from "@mui/material/Container";
import InputBase from "@mui/material/InputBase";
import { alpha } from "@mui/material/styles";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCartOutlined";
import FavoriteIcon from "@mui/icons-material/FavoriteBorder";
import StorefrontIcon from "@mui/icons-material/Storefront";
import Logo from "@/components/Logo";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useCart } from "@/lib/api/hooks";
import AuthDialog from "./AuthDialog";

export default function StoreHeader() {
  const { session, role, signOut } = useAuth();
  const { data: cart } = useCart(!!session && role === "customer");
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();

  const count = cart?.itemCount ?? 0;

  return (
    <AppBar position="sticky" sx={{ bgcolor: "background.paper" }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2 }}>
          <Link href="/">
            <Logo size={30} />
          </Link>

          <Box
            component="form"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/products?q=${encodeURIComponent(q)}`);
            }}
            sx={{
              flex: 1,
              maxWidth: 520,
              display: { xs: "none", sm: "flex" },
              alignItems: "center",
              gap: 1,
              px: 2,
              py: 0.5,
              borderRadius: 999,
              bgcolor: (t) => alpha(t.palette.text.primary, 0.04),
            }}
          >
            <SearchIcon fontSize="small" color="action" />
            <InputBase
              placeholder="Search products & shops"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              sx={{ flex: 1 }}
            />
          </Box>

          <Box sx={{ flex: 1, display: { xs: "block", sm: "none" } }} />

          <Button component={Link} href="/shops" sx={{ display: { xs: "none", md: "inline-flex" } }}>
            Shops
          </Button>

          {role === "customer" && (
            <IconButton component={Link} href="/wishlist">
              <FavoriteIcon />
            </IconButton>
          )}
          <IconButton component={Link} href="/cart">
            <Badge badgeContent={count} color="primary">
              <ShoppingCartIcon />
            </Badge>
          </IconButton>

          {session ? (
            <>
              <IconButton onClick={(e) => setAnchor(e.currentTarget)}>
                <Avatar sx={{ width: 32, height: 32, bgcolor: "primary.main" }}>
                  {(role ?? "u")[0].toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu anchorEl={anchor} open={!!anchor} onClose={() => setAnchor(null)}>
                <MenuItem component={Link} href="/orders" onClick={() => setAnchor(null)}>
                  My orders
                </MenuItem>
                <MenuItem component={Link} href="/account" onClick={() => setAnchor(null)}>
                  Account
                </MenuItem>
                {role === "shop" && (
                  <MenuItem component={Link} href="/merchant" onClick={() => setAnchor(null)}>
                    <StorefrontIcon fontSize="small" sx={{ mr: 1 }} /> Merchant portal
                  </MenuItem>
                )}
                <MenuItem
                  onClick={async () => {
                    setAnchor(null);
                    await signOut();
                    router.push("/");
                  }}
                >
                  Sign out
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Button variant="contained" onClick={() => setAuthOpen(true)}>
              Sign in
            </Button>
          )}
        </Toolbar>
      </Container>
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </AppBar>
  );
}
