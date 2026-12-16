import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import type { RootState } from "../../redux/store";
import {
  BARBER_ROSTER,
  getBarberAverageRating,
} from "../../redux/barberSlice";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Avatar,
  Stack,
  Grid,
  Divider,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import StarIcon from "@mui/icons-material/Star";
import VerifiedIcon from "@mui/icons-material/Verified";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

const BarberProfile = () => {
  const activeBarber = useSelector(
    (state: RootState) => state.barbers.activeBarber
  );
  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const rosterEntry =
    BARBER_ROSTER.find((b) => b.name === activeBarber) ?? BARBER_ROSTER[0];
  const { rating: liveRating } = getBarberAverageRating(
    rosterEntry.name,
    rosterEntry.rating,
    appointments
  );

  const [name, setName] = useState(rosterEntry.name);
  const [email, setEmail] = useState(rosterEntry.email);
  const [experience, setExperience] = useState(String(rosterEntry.experience));
  const [specialization, setSpecialization] = useState(
    rosterEntry.specialization
  );
  const [bio, setBio] = useState(rosterEntry.bio);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setName(rosterEntry.name);
    setEmail(rosterEntry.email);
    setExperience(String(rosterEntry.experience));
    setSpecialization(rosterEntry.specialization);
    setBio(rosterEntry.bio);
    setSavedNotice(false);
  }, [rosterEntry]);

  const handleSave = () => {
    setSavedNotice(true);
  };

  return (
    <Box>
      <Grid container spacing={3}>
        {/* Left Live Stylist Preview Card */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card
            sx={{
              background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
              border: "1px solid #2C2C2C",
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            {/* Luxury Gold Header Banner */}
            <Box
              sx={{
                height: 92,
                position: "relative",
                background:
                  "linear-gradient(135deg, #3D301A 0%, #241E14 55%, #1B1B1B 100%)",
                borderBottom: "1px solid rgba(214, 168, 79, 0.2)",
              }}
            >
              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  position: "absolute",
                  top: 12,
                  right: 14,
                  alignItems: "center",
                  px: 1.25,
                  py: 0.4,
                  borderRadius: 99,
                  bgcolor: "rgba(17, 17, 17, 0.78)",
                  border: "1px solid rgba(214, 168, 79, 0.35)",
                }}
              >
                <StarIcon sx={{ fontSize: 15, color: "#D6A84F" }} />
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
                  {liveRating}
                </Typography>
              </Stack>
            </Box>

            <CardContent sx={{ p: 3, pt: 0 }}>
              <Avatar
                src={rosterEntry.avatar}
                alt={name}
                sx={{
                  width: 96,
                  height: 96,
                  mx: "auto",
                  mt: -6,
                  bgcolor: "#30291D",
                  color: "#D6A84F",
                  border: "3px solid #D6A84F",
                  boxShadow: "0 0 0 4px #1B1B1B, 0 8px 20px rgba(0,0,0,0.5)",
                }}
              >
                <PersonIcon sx={{ fontSize: 46 }} />
              </Avatar>

              <Stack
                spacing={0.5}
                sx={{ alignItems: "center", textAlign: "center", mt: 1.5 }}
              >
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {name || "Stylist"}
                  </Typography>
                  <VerifiedIcon sx={{ fontSize: 17, color: "#D6A84F" }} />
                </Stack>

                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#D6A84F",
                    letterSpacing: 0.4,
                  }}
                >
                  {rosterEntry.role}
                </Typography>

                <Typography sx={{ fontSize: 12, color: "#888", pt: 0.5 }}>
                  {email}
                </Typography>
              </Stack>

              <Box
                sx={{
                  mt: 2.5,
                  p: 1.5,
                  bgcolor: "#141414",
                  border: "1px solid #2A2A2A",
                  borderRadius: 2.5,
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                  gap: 1.5,
                }}
              >
                <Box>
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                    <ContentCutIcon sx={{ fontSize: 13, color: "#D6A84F" }} />
                    <Typography sx={{ fontSize: 11, color: "#888" }}>
                      Specialty
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
                    {specialization || "—"}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    borderTop: { xs: "1px solid #262626", sm: "none" },
                    borderLeft: { xs: "none", sm: "1px solid #262626" },
                    pt: { xs: 1.25, sm: 0 },
                    pl: { xs: 0, sm: 1.5 },
                  }}
                >
                  <Stack direction="row" spacing={0.6} sx={{ alignItems: "center" }}>
                    <WorkspacePremiumIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                    <Typography sx={{ fontSize: 11, color: "#888" }}>
                      Experience
                    </Typography>
                  </Stack>
                  <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
                    {experience ? `${experience} Years` : "—"}
                  </Typography>
                </Box>
              </Box>

              {bio && (
                <Typography
                  sx={{
                    mt: 2,
                    fontSize: 13,
                    color: "#AAA",
                    textAlign: "center",
                    lineHeight: 1.55,
                  }}
                >
                  {bio}
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Right Edit Profile Form */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card
            sx={{
              background: "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
              border: "1px solid #2C2C2C",
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Stylist Information
              </Typography>
              <Typography sx={{ fontSize: 13, color: "#888", mt: 0.35 }}>
                Update how your profile appears to salon clients
              </Typography>

              <Divider sx={{ my: 2.5, borderColor: "#262626" }} />

              <Stack spacing={2.5}>
                {savedNotice && (
                  <Alert
                    severity="success"
                    icon={<CheckCircleIcon fontSize="small" />}
                    onClose={() => setSavedNotice(false)}
                  >
                    Stylist profile updated successfully.
                  </Alert>
                )}

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Full Name"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSavedNotice(false);
                    }}
                    fullWidth
                  />

                  <TextField
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setSavedNotice(false);
                    }}
                    fullWidth
                  />
                </Stack>

                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    label="Experience (Years)"
                    type="number"
                    value={experience}
                    onChange={(e) => {
                      setExperience(e.target.value);
                      setSavedNotice(false);
                    }}
                    fullWidth
                  />

                  <TextField
                    label="Specialization"
                    value={specialization}
                    onChange={(e) => {
                      setSpecialization(e.target.value);
                      setSavedNotice(false);
                    }}
                    fullWidth
                  />
                </Stack>

                <TextField
                  label="Short Bio"
                  multiline
                  minRows={3}
                  value={bio}
                  onChange={(e) => {
                    setBio(e.target.value);
                    setSavedNotice(false);
                  }}
                  fullWidth
                />

                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <Button
                    variant="contained"
                    onClick={handleSave}
                    sx={{
                      bgcolor: "#D6A84F",
                      color: "#111",
                      fontWeight: 700,
                      textTransform: "none",
                      borderRadius: 2,
                      px: 3.5,
                      py: 1.15,
                      "&:hover": { bgcolor: "#E7BC69" },
                    }}
                  >
                    Save Changes
                  </Button>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BarberProfile;
