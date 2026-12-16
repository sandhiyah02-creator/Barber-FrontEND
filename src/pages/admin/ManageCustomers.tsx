import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Stack,
  Avatar,
  TextField,
  InputAdornment,
  Button,
  Grid,
} from "@mui/material";

import PeopleIcon from "@mui/icons-material/People";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import DirectionsIcon from "@mui/icons-material/Directions";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PendingActionsIcon from "@mui/icons-material/PendingActions";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import { fetchAdminAppointmentsThunk } from "../../redux/appointmentSlice";
import {
  fetchAllCustomersApi,
  getApiErrorMessage,
} from "../../services/authService";
import type {
  GeoLocationCoords,
  UserProfileApiData,
} from "../../types/user.types";
import { buildGoogleMapsDirectionsUrl } from "../../utils/helpers";

interface CustomerRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  location?: GeoLocationCoords;
  visits: number;
  status: "Active" | "Inactive";
}

const filterTabs = ["All", "Active", "Inactive"] as const;
type FilterTab = (typeof filterTabs)[number];

const ManageCustomers = () => {
  const dispatch = useDispatch<AppDispatch>();
  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );

  const [rawCustomers, setRawCustomers] = useState<UserProfileApiData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<FilterTab>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const handleRefresh = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchAllCustomersApi();
      setRawCustomers(data);
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load customers."));
      setRawCustomers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    dispatch(fetchAdminAppointmentsThunk());
    fetchAllCustomersApi()
      .then((data) => {
        if (!active) return;
        setRawCustomers(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, "Failed to load customers."));
        setRawCustomers([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [dispatch]);

  const customers = useMemo<CustomerRow[]>(() => {
    return rawCustomers.map((user) => {
      const userId = user._id ?? user.id ?? user.email;
      const lowerEmail = user.email.toLowerCase();
      const lowerName = user.name.trim().toLowerCase();

      const matchingBookings = appointments.filter(
        (a) =>
          (a.customerEmail && a.customerEmail.toLowerCase() === lowerEmail) ||
          (a.customerName && a.customerName.trim().toLowerCase() === lowerName)
      );
      const activeBookings = matchingBookings.filter(
        (a) => a.status !== "Cancelled"
      );
      const isInactive =
        matchingBookings.length > 0 && activeBookings.length === 0;

      return {
        id: userId,
        name: user.name,
        email: user.email,
        phone: user.mobile || "",
        address: user.address || "",
        location: user.location,
        visits: activeBookings.length,
        status: isInactive ? "Inactive" : "Active",
      };
    });
  }, [rawCustomers, appointments]);

  const activeCount = customers.filter((c) => c.status === "Active").length;
  const inactiveCount = customers.filter((c) => c.status === "Inactive").length;

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return customers.filter((c) => {
      if (selectedStatus !== "All" && c.status !== selectedStatus) {
        return false;
      }
      if (!query) return true;
      return (
        c.name.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query) ||
        c.phone.includes(query) ||
        c.address.toLowerCase().includes(query)
      );
    });
  }, [customers, selectedStatus, searchQuery]);

  const kpis = [
    {
      title: "Total Customers",
      value: customers.length,
      icon: <PeopleIcon />,
      color: "#D6A84F",
      tint: "rgba(214, 168, 79, 0.14)",
    },
    {
      title: "Active Members",
      value: activeCount,
      icon: <CheckCircleIcon />,
      color: "#4ADE80",
      tint: "rgba(74, 222, 128, 0.14)",
    },
    {
      title: "Inactive Members",
      value: inactiveCount,
      icon: <PendingActionsIcon />,
      color: "#94A3B8",
      tint: "rgba(148, 163, 184, 0.14)",
    },
  ];

  return (
    <Box>
      {error && (
        <Alert severity="error" onClose={() => setError(null)} sx={{ mb: 2.5 }}>
          {error}
        </Alert>
      )}

      {/* Summary KPI Row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {kpis.map((kpi) => (
          <Grid size={{ xs: 12, sm: 4 }} key={kpi.title}>
            <Card
              sx={{
                background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
                border: "1px solid #2A2A2A",
                borderRadius: 3,
              }}
            >
              <CardContent sx={{ p: 2.25 }}>
                <Stack
                  direction="row"
                  sx={{ justifyContent: "space-between", alignItems: "center" }}
                >
                  <Box>
                    <Typography sx={{ fontSize: 13, color: "#9E9E9E" }}>
                      {kpi.title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                      {kpi.value}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      bgcolor: kpi.tint,
                      border: `1px solid ${kpi.color}44`,
                      color: kpi.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {kpi.icon}
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filter Tabs + Search */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          mb: 2.5,
        }}
      >
        <Stack
          direction="row"
          spacing={0.75}
          sx={{
            p: 0.5,
            bgcolor: "#141414",
            border: "1px solid #2E2E2E",
            borderRadius: 2.5,
          }}
        >
          {filterTabs.map((tab) => {
            const active = selectedStatus === tab;
            const count =
              tab === "All"
                ? customers.length
                : customers.filter((c) => c.status === tab).length;

            return (
              <Button
                key={tab}
                size="small"
                onClick={() => setSelectedStatus(tab)}
                sx={{
                  px: 2,
                  py: 0.65,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  bgcolor: active ? "#D6A84F" : "transparent",
                  color: active ? "#111" : "#BDBDBD",
                  "&:hover": {
                    bgcolor: active ? "#E7BC69" : "rgba(214, 168, 79, 0.1)",
                    color: active ? "#111" : "#fff",
                  },
                }}
              >
                {tab} ({count})
              </Button>
            );
          })}
        </Stack>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Tooltip title="Refresh from server">
            <IconButton
              onClick={handleRefresh}
              disabled={loading}
              sx={{
                color: "#D6A84F",
                bgcolor: "#1B1B1B",
                border: "1px solid #2E2E2E",
                borderRadius: 2,
                "&:hover": { borderColor: "#D6A84F" },
              }}
            >
              {loading ? (
                <CircularProgress size={18} sx={{ color: "#D6A84F" }} />
              ) : (
                <RefreshIcon fontSize="small" />
              )}
            </IconButton>
          </Tooltip>

          <TextField
            size="small"
            placeholder="Search name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            sx={{
              minWidth: { xs: "100%", sm: 260 },
              flex: 1,
              "& .MuiOutlinedInput-root": {
                bgcolor: "#161616",
                borderRadius: 2.5,
                "& fieldset": { borderColor: "#2E2E2E" },
                "&:hover fieldset": { borderColor: "#D6A84F" },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#888", fontSize: 19 }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>
      </Stack>

      {/* Customer Directory Table */}
      <Card
        sx={{
          background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
          border: "1px solid #2A2A2A",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box sx={{ overflowX: "auto" }}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#141414" }}>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Customer
                </TableCell>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Email
                </TableCell>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Phone
                </TableCell>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Address
                </TableCell>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Visits
                </TableCell>
                <TableCell sx={{ color: "#D6A84F", fontWeight: 700, borderColor: "#262626" }}>
                  Status
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    sx={{ textAlign: "center", py: 5, color: "#aaa", borderColor: "#262626" }}
                  >
                    <CircularProgress size={20} sx={{ color: "#D6A84F", mr: 1.25, verticalAlign: "middle" }} />
                    Loading customers...
                  </TableCell>
                </TableRow>
              ) : filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    sx={{ textAlign: "center", py: 5, color: "#888", borderColor: "#262626" }}
                  >
                    {customers.length === 0
                      ? "No customers are registered yet."
                      : "No customers match your filter."}
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) => {
                  const isActive = customer.status === "Active";

                  return (
                    <TableRow
                      key={customer.id}
                      sx={{
                        transition: "background 0.2s ease",
                        "&:hover": { bgcolor: "rgba(214, 168, 79, 0.05)" },
                      }}
                    >
                      <TableCell sx={{ borderColor: "#242424" }}>
                        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
                          <Avatar
                            sx={{
                              width: 36,
                              height: 36,
                              bgcolor: "rgba(214, 168, 79, 0.16)",
                              color: "#D6A84F",
                              fontWeight: 700,
                              fontSize: 14,
                              border: "1px solid rgba(214, 168, 79, 0.35)",
                            }}
                          >
                            {customer.name[0]?.toUpperCase() || "C"}
                          </Avatar>
                          <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                            {customer.name}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ borderColor: "#242424" }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <EmailIcon sx={{ fontSize: 15, color: "#888" }} />
                          <Typography sx={{ fontSize: 13, color: "#CFCFCF" }}>
                            {customer.email}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ borderColor: "#242424" }}>
                        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                          <PhoneIcon sx={{ fontSize: 15, color: "#888" }} />
                          <Typography sx={{ fontSize: 13, color: "#CFCFCF" }}>
                            {customer.phone || "—"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell sx={{ borderColor: "#242424", maxWidth: 260 }}>
                        {(() => {
                          const mapsUrl = buildGoogleMapsDirectionsUrl(
                            customer.address,
                            customer.location
                          );
                          if (!customer.address && !mapsUrl) {
                            return (
                              <Typography sx={{ fontSize: 13, color: "#666" }}>
                                —
                              </Typography>
                            );
                          }
                          return (
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignItems: "center", justifyContent: "space-between" }}
                            >
                              <Stack
                                direction="row"
                                spacing={0.75}
                                sx={{ alignItems: "center", minWidth: 0 }}
                              >
                                <LocationOnIcon
                                  sx={{ fontSize: 15, color: "#D6A84F", flexShrink: 0 }}
                                />
                                <Typography
                                  noWrap
                                  title={customer.address}
                                  sx={{ fontSize: 13, color: "#CFCFCF" }}
                                >
                                  {customer.address || "Pinned GPS"}
                                </Typography>
                              </Stack>

                              {mapsUrl && (
                                <Tooltip title="Open Google Maps Directions">
                                  <IconButton
                                    size="small"
                                    component="a"
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                      color: "#D6A84F",
                                      border: "1px solid rgba(214, 168, 79, 0.35)",
                                      borderRadius: 1.5,
                                      "&:hover": {
                                        bgcolor: "rgba(214, 168, 79, 0.14)",
                                        borderColor: "#D6A84F",
                                      },
                                    }}
                                  >
                                    <DirectionsIcon sx={{ fontSize: 15 }} />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </Stack>
                          );
                        })()}
                      </TableCell>

                      <TableCell sx={{ borderColor: "#242424" }}>
                        <Chip
                          size="small"
                          label={`${customer.visits} visit${customer.visits === 1 ? "" : "s"}`}
                          sx={{
                            bgcolor: "#232323",
                            color: "#DDD",
                            fontWeight: 600,
                            fontSize: 12,
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ borderColor: "#242424" }}>
                        <Chip
                          label={customer.status}
                          size="small"
                          sx={{
                            bgcolor: isActive
                              ? "rgba(74, 222, 128, 0.14)"
                              : "rgba(148, 163, 184, 0.14)",
                            color: isActive ? "#86EFAC" : "#CBD5E1",
                            border: isActive
                              ? "1px solid rgba(74, 222, 128, 0.35)"
                              : "1px solid rgba(148, 163, 184, 0.3)",
                            fontWeight: 700,
                            fontSize: 11,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </Box>
      </Card>
    </Box>
  );
};

export default ManageCustomers;
