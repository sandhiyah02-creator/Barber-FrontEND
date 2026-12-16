import { useState } from "react";
import { Box, Drawer } from "@mui/material";
import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import Header from "../components/common/Header";

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "#111" }}>
      {/* Desktop Sidebar */}
      <Box sx={{ display: { xs: "none", md: "block" } }}>
        <AdminSidebar />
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
              width: 256,
              bgcolor: "#171717",
              borderRight: "1px solid #2A2A2A",
            },
          },
        }}
      >
        <AdminSidebar inDrawer onNavigate={() => setMobileOpen(false)} />
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, minWidth: 0, p: { xs: 2, sm: 2.5, md: 3 } }}>
        <Header onMenuClick={() => setMobileOpen(true)} />

        <Box component="main" sx={{ mt: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
