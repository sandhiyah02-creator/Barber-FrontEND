import { useState, type FormEvent, type ReactNode } from "react";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import ContentCutIcon from "@mui/icons-material/ContentCut";
import EmailIcon from "@mui/icons-material/Email";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import LoginIcon from "@mui/icons-material/Login";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import LockResetIcon from "@mui/icons-material/LockReset";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import MyLocationIcon from "@mui/icons-material/MyLocation";

import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../redux/store";
import { setActiveBarber } from "../../redux/barberSlice";
import { setAuthCredentials } from "../../redux/authSlice";
import { AUTH_STORAGE_KEY, USERS_STORAGE_KEY } from "../../utils/constants";
import type {
  AuthMode,
  GeoLocationCoords,
  PortalRole,
} from "../../types/user.types";
import { getCurrentBrowserLocation } from "../../utils/helpers";
import {
  getApiErrorMessage,
  loadUsers,
  loginUser,
  mapFrontendRole,
  registerUser,
  saveUsers,
} from "../../services/authService";

export type { AuthMode, PortalRole };
export { AUTH_STORAGE_KEY, USERS_STORAGE_KEY };

export interface PortalLoginProps {
  role: PortalRole;
  badge: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  demoName: string;
  demoEmail: string;
  demoPassword?: string;
  redirectTo: string;
  initialMode?: AuthMode;
}

const inputSx = {
  "& .MuiOutlinedInput-root": {
    bgcolor: "#141414",
    borderRadius: 2,
    "& fieldset": { borderColor: "#2C2C2C" },
    "&:hover fieldset": { borderColor: "#D6A84F" },
  },
};

function PortalLogin({
  role,
  badge,
  title,
  subtitle,
  icon,
  demoName,
  demoEmail,
  redirectTo,
  initialMode = "signin",
}: PortalLoginProps) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [prevInitialMode, setPrevInitialMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [geoLocation, setGeoLocation] = useState<GeoLocationCoords | undefined>(
    undefined
  );
  const [locating, setLocating] = useState(false);
  const [specialization, setSpecialization] = useState("");
  const [experience, setExperience] = useState("2");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (initialMode !== prevInitialMode) {
    setPrevInitialMode(initialMode);
    setMode(initialMode);
    setError(null);
    setSuccessMsg(null);
  }

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setSuccessMsg(null);
    setPassword("");
    setConfirmPassword("");
  };

  const handlePinCurrentLocation = async () => {
    try {
      setLocating(true);
      setError(null);
      const coords = await getCurrentBrowserLocation();
      setGeoLocation(coords);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not get GPS location."
      );
    } finally {
      setLocating(false);
    }
  };

  const handleSignIn = async () => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.trim().length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }

    try {
      setLoading(true);

      const result = await loginUser({
        email: trimmedEmail,
        password,
      });

      if (result.frontendRole !== role) {
        setError(
          `This account belongs to the ${result.frontendRole} portal. Please switch to the ${result.frontendRole} portal.`
        );
        return;
      }

      const user = result.data;

      dispatch(
        setAuthCredentials({
          session: {
            id: user.id,
            role: result.frontendRole,
            name: user.name,
            email: user.email,
            mobile: user.mobile,
            phone: user.mobile,
            address: user.address,
            location: user.location,
            experience: user.experience,
            specialization: user.specialization,
            isAvailable: user.isAvailable,
            rememberMe,
            signedInAt: new Date().toISOString(),
          },
          token: result.token,
        })
      );

      if (result.frontendRole === "Barber") {
        dispatch(setActiveBarber(user.name));
      }

      navigate(redirectTo);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "Invalid email or password. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = phone.trim();
    const trimmedSpecialization = specialization.trim();
    const parsedExperience =
      role === "Barber" && experience.trim() !== ""
        ? Number(experience)
        : undefined;

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (
      role === "Customer" &&
      trimmedPhone.replace(/\D/g, "").length < 10
    ) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (
      parsedExperience !== undefined &&
      (Number.isNaN(parsedExperience) || parsedExperience < 0)
    ) {
      setError("Experience must be a non-negative number.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Password must be at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await registerUser({
        name: trimmedName,
        email: trimmedEmail,
        password,
        role: mapFrontendRole(role),
        mobile: trimmedPhone || undefined,
        ...(role === "Customer" && address.trim()
          ? {
              address: address.trim(),
              ...(geoLocation ? { location: geoLocation } : {}),
            }
          : {}),
        ...(role === "Barber"
          ? {
              experience: parsedExperience ?? 0,
              specialization: trimmedSpecialization || undefined,
            }
          : {}),
      });

      const loginResult = await loginUser({
        email: trimmedEmail,
        password,
      });

      if (loginResult.frontendRole !== role) {
        setError(
          `This account belongs to the ${loginResult.frontendRole} portal. Please switch to the ${loginResult.frontendRole} portal.`
        );
        return;
      }

      const user = loginResult.data;

      dispatch(
        setAuthCredentials({
          session: {
            id: user.id,
            role: loginResult.frontendRole,
            name: user.name,
            email: user.email,
            mobile: user.mobile || trimmedPhone || undefined,
            phone: user.mobile || trimmedPhone || undefined,
            address: user.address || address.trim() || undefined,
            location: user.location || geoLocation,
            experience: user.experience,
            specialization: user.specialization,
            isAvailable: user.isAvailable,
            rememberMe,
            signedInAt: new Date().toISOString(),
          },
          token: loginResult.token,
        })
      );

      if (loginResult.frontendRole === "Barber") {
        dispatch(setActiveBarber(user.name));
      }

      navigate(redirectTo);
    } catch (err: unknown) {
      setError(
        getApiErrorMessage(err, "Failed to create account. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Please enter your registered email address.");
      return;
    }
    if (password.trim().length < 4) {
      setError("New password must be at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const users = loadUsers();
    const existingIndex = users.findIndex(
      (u) => u.role === role && u.email.toLowerCase() === trimmedEmail
    );

    if (existingIndex !== -1) {
      users[existingIndex].password = password;
      saveUsers(users);
    } else {
      users.push({
        role,
        name:
          trimmedEmail === demoEmail.toLowerCase()
            ? demoName
            : trimmedEmail.split("@")[0],
        email: trimmedEmail,
        password,
      });
      saveUsers(users);
    }

    setMode("signin");
    setPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccessMsg(
      `Password reset successfully for ${trimmedEmail}. You can now sign in.`
    );
  };

const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === "signin") {
      await handleSignIn();
    } else if (mode === "signup") {
      await handleSignUp();
    } else {
      handleForgotPassword();
    }
  };

  const headingTitle =
    mode === "signup"
      ? `Create ${role} Account`
      : mode === "forgot"
        ? "Reset Password"
        : title;

  const headingSubtitle =
    mode === "signup"
      ? `Sign up to access your StyleCraft ${role.toLowerCase()} account`
      : mode === "forgot"
        ? "Enter your email and set a new password"
        : subtitle;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 4,
        background:
          "radial-gradient(circle at top right, rgba(214, 168, 79, 0.16) 0%, rgba(36, 29, 18, 0.45) 35%, #111111 72%)",
      }}
    >
      <Card
        sx={{
          width: "100%",
          maxWidth: 460,
          background: "linear-gradient(160deg, #1E1E1E 0%, #141414 100%)",
          color: "#fff",
          border: "1px solid rgba(214, 168, 79, 0.28)",
          borderRadius: 3.5,
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          {/* Brand & Role Header */}
          <Stack
            spacing={1.5}
            sx={{ alignItems: "center", textAlign: "center", mb: 2.5 }}
          >
            <Avatar
              sx={{
                width: 54,
                height: 54,
                bgcolor: "#D6A84F",
                color: "#111",
                boxShadow: "0 8px 20px rgba(214, 168, 79, 0.35)",
              }}
            >
              <ContentCutIcon />
            </Avatar>

            <Chip
              size="small"
              icon={<Box sx={{ display: "flex", color: "#D6A84F" }}>{icon}</Box>}
              label={badge}
              sx={{
                px: 0.75,
                fontWeight: 700,
                fontSize: 11,
                letterSpacing: 0.4,
                bgcolor: "rgba(214, 168, 79, 0.14)",
                color: "#D6A84F",
                border: "1px solid rgba(214, 168, 79, 0.35)",
              }}
            />

            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                {headingTitle}
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#9E9E9E", mt: 0.5 }}>
                {headingSubtitle}
              </Typography>
            </Box>
          </Stack>

          {/* Sign In / Sign Up Mode Toggle */}
          {mode !== "forgot" && (
            <Stack
              direction="row"
              spacing={0.75}
              sx={{
                p: 0.5,
                mb: 2.5,
                bgcolor: "#121212",
                border: "1px solid #2A2A2A",
                borderRadius: 2.5,
              }}
            >
              <Button
                fullWidth
                size="small"
                onClick={() => switchMode("signin")}
                sx={{
                  py: 0.8,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  bgcolor: mode === "signin" ? "#D6A84F" : "transparent",
                  color: mode === "signin" ? "#111" : "#BDBDBD",
                  "&:hover": {
                    bgcolor:
                      mode === "signin"
                        ? "#E7BC69"
                        : "rgba(214, 168, 79, 0.1)",
                  },
                }}
              >
                Sign In
              </Button>

              <Button
                fullWidth
                size="small"
                onClick={() => switchMode("signup")}
                sx={{
                  py: 0.8,
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  bgcolor: mode === "signup" ? "#D6A84F" : "transparent",
                  color: mode === "signup" ? "#111" : "#BDBDBD",
                  "&:hover": {
                    bgcolor:
                      mode === "signup"
                        ? "#E7BC69"
                        : "rgba(214, 168, 79, 0.1)",
                  },
                }}
              >
                Sign Up
              </Button>
            </Stack>
          )}

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {successMsg && (
            <Alert
              severity="success"
              icon={<CheckCircleIcon fontSize="small" />}
              sx={{ mb: 2 }}
            >
              {successMsg}
            </Alert>
          )}

          {/* Form */}
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={2}>
              {mode === "signup" && (
                <>
                  <TextField
                    label="Full Name"
                    placeholder="Enter your name"
                    fullWidth
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                    }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <PersonIcon sx={{ color: "#888", fontSize: 19 }} />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />

                  <TextField
                    label={
                      role === "Customer"
                        ? "Mobile Number"
                        : "Mobile Number (Optional)"
                    }
                    required={role === "Customer"}
                    placeholder="e.g. 9876543210"
                    fullWidth
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setError(null);
                    }}
                    slotProps={{
                      input: {
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: "#888", fontSize: 19 }} />
                          </InputAdornment>
                        ),
                      },
                    }}
                    sx={inputSx}
                  />

                  {role === "Customer" && (
                    <Stack spacing={1}>
                      <TextField
                        label="House Address (Optional)"
                        placeholder="Door No, Street, Area, City, Pincode"
                        multiline
                        minRows={2}
                        fullWidth
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        slotProps={{
                          input: {
                            startAdornment: (
                              <InputAdornment
                                position="start"
                                sx={{ alignSelf: "flex-start", mt: 1 }}
                              >
                                <LocationOnIcon
                                  sx={{ color: "#888", fontSize: 19 }}
                                />
                              </InputAdornment>
                            ),
                          },
                        }}
                        sx={inputSx}
                      />

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center", justifyContent: "space-between" }}
                      >
                        <Button
                          type="button"
                          size="small"
                          startIcon={<MyLocationIcon sx={{ fontSize: 15 }} />}
                          onClick={handlePinCurrentLocation}
                          disabled={locating}
                          sx={{
                            color: "#D6A84F",
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: 12,
                          }}
                        >
                          {locating
                            ? "Detecting GPS..."
                            : geoLocation
                              ? "Update GPS Pin"
                              : "Pin Current Location"}
                        </Button>

                        {geoLocation && (
                          <Chip
                            size="small"
                            label={`GPS: ${geoLocation.lat.toFixed(4)}, ${geoLocation.lng.toFixed(4)}`}
                            onDelete={() => setGeoLocation(undefined)}
                            sx={{
                              height: 22,
                              fontSize: 11,
                              bgcolor: "rgba(74, 222, 128, 0.14)",
                              color: "#86EFAC",
                              border: "1px solid rgba(74, 222, 128, 0.3)",
                            }}
                          />
                        )}
                      </Stack>
                    </Stack>
                  )}

                  {role === "Barber" && (
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                      <TextField
                        label="Specialization"
                        placeholder="e.g. Classic Haircuts"
                        fullWidth
                        value={specialization}
                        onChange={(e) => setSpecialization(e.target.value)}
                        sx={inputSx}
                      />
                      <TextField
                        label="Experience (Years)"
                        type="number"
                        slotProps={{ htmlInput: { min: 0 } }}
                        sx={{ ...inputSx, width: { xs: "100%", sm: 165 } }}
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                      />
                    </Stack>
                  )}
                </>
              )}

              <TextField
                label="Email Address"
                type="email"
                placeholder={demoEmail}
                fullWidth
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon sx={{ color: "#888", fontSize: 19 }} />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={inputSx}
              />

              <TextField
                label={mode === "forgot" ? "New Password" : "Password"}
                type={showPassword ? "text" : "password"}
                placeholder={
                  mode === "forgot"
                    ? "Enter a new password"
                    : "Enter your password"
                }
                fullWidth
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon
                          sx={{ color: "#888", fontSize: 19 }}
                        />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                          onClick={() => setShowPassword((prev) => !prev)}
                          sx={{ color: "#888" }}
                        >
                          {showPassword ? (
                            <VisibilityOffIcon fontSize="small" />
                          ) : (
                            <VisibilityIcon fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
                sx={inputSx}
              />

              {(mode === "signup" || mode === "forgot") && (
                <TextField
                  label={
                    mode === "forgot"
                      ? "Confirm New Password"
                      : "Confirm Password"
                  }
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  fullWidth
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError(null);
                  }}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon
                            sx={{ color: "#888", fontSize: 19 }}
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                  sx={inputSx}
                />
              )}

              {mode === "signin" && (
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        sx={{
                          color: "#666",
                          "&.Mui-checked": { color: "#D6A84F" },
                        }}
                      />
                    }
                    label={
                      <Typography sx={{ fontSize: 12.5, color: "#BDBDBD" }}>
                        Remember me
                      </Typography>
                    }
                  />

                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => switchMode("forgot")}
                    sx={{
                      color: "#D6A84F",
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Forgot password?
                  </Link>
                </Stack>
              )}

              <Button
                type="submit"
                disabled={loading}
                variant="contained"
                fullWidth
                startIcon={
                  mode === "signup" ? (
                    <PersonAddIcon />
                  ) : mode === "forgot" ? (
                    <LockResetIcon />
                  ) : (
                    <LoginIcon />
                  )
                }
                sx={{
                  py: 1.25,
                  bgcolor: "#D6A84F",
                  color: "#111",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  fontSize: 15,
                  "&:hover": { bgcolor: "#E7BC69" },
                }}
              >
                {loading
                  ? mode === "signup"
                    ? "Creating Account..."
                    : "Signing In..."
                  : mode === "signup"
                    ? `Create ${role} Account`
                    : mode === "forgot"
                      ? "Reset Password"
                      : `Sign In as ${role}`}
              </Button>

              {mode === "signin" && (
                <Typography
                  sx={{
                    fontSize: 12.5,
                    color: "#9E9E9E",
                    textAlign: "center",
                    pt: 0.5,
                  }}
                >
                  New here?{" "}
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => switchMode("signup")}
                    sx={{
                      color: "#D6A84F",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Create Account
                  </Link>
                </Typography>
              )}

              {mode === "signup" && (
                <Typography
                  sx={{ fontSize: 12.5, color: "#9E9E9E", textAlign: "center" }}
                >
                  Already have an account?{" "}
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    onClick={() => switchMode("signin")}
                    sx={{
                      color: "#D6A84F",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Sign In
                  </Link>
                </Typography>
              )}

              {mode === "forgot" && (
                <Button
                  type="button"
                  size="small"
                  startIcon={<ArrowBackIcon sx={{ fontSize: 16 }} />}
                  onClick={() => switchMode("signin")}
                  sx={{
                    color: "#BDBDBD",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Back to Sign In
                </Button>
              )}
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default PortalLogin;
