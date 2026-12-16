import { useState } from "react";
import { Box, Drawer } from "@mui/material";
import { Outlet } from "react-router-dom";
import CustomerSidebar from "../components/customer/CustomerSidebar";
import Header from "../components/common/Header";

function CustomerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#111" }}>
      {/* Desktop Sidebar */}
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <CustomerSidebar />
      </Box>

      {/* Mobile Navigation Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{ display: { xs: "block", md: "none" } }}
        slotProps={{
          paper: {
            sx: {
              width: 250,
              bgcolor: "#191919",
              borderRight: "1px solid #303030",
            },
          },
        }}
      >
        <CustomerSidebar inDrawer onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      {/* Main content */}
      <Box sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 2.5, md: 3 } }}>
        <Header onMenuClick={() => setMobileOpen(true)} />

        <Box sx={{ mt: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default CustomerLayout;
