import { useEffect, useState } from "react";

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Avatar,
  Rating,
  Typography,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import StarIcon from "@mui/icons-material/Star";
import ContentCutIcon from "@mui/icons-material/ContentCut";
import VerifiedIcon from "@mui/icons-material/Verified";
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import CloseIcon from "@mui/icons-material/Close";

import CommonButton from "../../components/common/CommonButton";
import { useNavigate } from "react-router-dom";
import type { AppDispatch, RootState } from "../../redux/store";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBarbersThunk,
  getBarberAverageRating,
  getBarberReviews,
} from "../../redux/barberSlice";

interface BarberCardItem {
  id: number | string;
  name: string;
  role: string;
  experience: string;
  specialty: string;
  rating: number;
  avatar: string;
}

function Barbers() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [reviewsBarber, setReviewsBarber] = useState<BarberCardItem | null>(
    null
  );

  useEffect(() => {
    dispatch(fetchBarbersThunk());
  }, [dispatch]);

  const rawBarbers = useSelector((state: RootState) => state.barbers.barbers);
  const barbers: BarberCardItem[] = rawBarbers.map((b) => ({
    id: b.id,
    name: b.name,
    role: b.role,
    experience: `${b.experience} Years`,
    specialty: b.specialization,
    rating: b.rating,
    avatar: b.avatar,
  }));

  const appointments = useSelector(
    (state: RootState) => state.appointments.appointments
  );
  const availabilityMap = useSelector(
    (state: RootState) => state.barbers.availabilityMap
  );

  const isBarberBooked = (barberName: string) => {
    return appointments.some(
      (appointment) =>
        appointment.barber === barberName &&
        (appointment.status === "Pending" ||
          appointment.status === "Confirmed")
    );
  };

  const activeReviews = reviewsBarber
    ? getBarberReviews(reviewsBarber.name, appointments)
    : [];
  const activeRatingSummary = reviewsBarber
    ? getBarberAverageRating(
        reviewsBarber.name,
        reviewsBarber.rating,
        appointments
      )
    : { rating: 0, reviewCount: 0 };

  return (
    <Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(3, 1fr)",
          },
          gap: 3,
        }}
      >
        {barbers.map((barber) => {
          const isOnline = availabilityMap[barber.name] !== false;
          const booked = isBarberBooked(barber.name);
          const unavailable = !isOnline || booked;
          const reviews = getBarberReviews(barber.name, appointments);
          const { rating, reviewCount } = getBarberAverageRating(
            barber.name,
            barber.rating,
            appointments
          );
          const latestReview = reviews[0];

          return (
            <Card
              key={barber.id}
              sx={{
                bgcolor: "#1B1B1B",
                color: "white",
                border: "1px solid #2E2E2E",
                borderRadius: 3,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                transition: "all 0.3s ease",
                "&:hover": {
                  borderColor: "#D6A84F",
                  transform: "translateY(-6px)",
                  boxShadow: "0 14px 32px rgba(214, 168, 79, 0.14)",
                },
              }}
            >
              {/* Top Luxury Banner */}
              <Box
                sx={{
                  height: 88,
                  position: "relative",
                  background:
                    "linear-gradient(135deg, #3D301A 0%, #241E14 55%, #1B1B1B 100%)",
                  borderBottom: "1px solid rgba(214, 168, 79, 0.18)",
                }}
              >
                {/* Rating Pill */}
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{
                    position: "absolute",
                    top: 12,
                    left: 14,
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
                    {rating}
                  </Typography>
                </Stack>

                {/* Availability Pill */}
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{
                    position: "absolute",
                    top: 12,
                    right: 14,
                    alignItems: "center",
                    px: 1.25,
                    py: 0.4,
                    borderRadius: 99,
                    bgcolor: !isOnline
                      ? "rgba(248, 113, 113, 0.14)"
                      : booked
                        ? "rgba(255, 255, 255, 0.08)"
                        : "rgba(74, 222, 128, 0.14)",
                    border: !isOnline
                      ? "1px solid rgba(248, 113, 113, 0.35)"
                      : booked
                        ? "1px solid rgba(255, 255, 255, 0.16)"
                        : "1px solid rgba(74, 222, 128, 0.35)",
                  }}
                >
                  <Box
                    sx={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      bgcolor: !isOnline
                        ? "#F87171"
                        : booked
                          ? "#A1A1AA"
                          : "#4ADE80",
                      boxShadow:
                        !isOnline || booked ? "none" : "0 0 8px #4ADE80",
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: !isOnline
                        ? "#FCA5A5"
                        : booked
                          ? "#D4D4D8"
                          : "#86EFAC",
                    }}
                  >
                    {!isOnline ? "Unavailable" : booked ? "Busy" : "Available"}
                  </Typography>
                </Stack>
              </Box>

              <CardContent
                sx={{
                  p: 3,
                  pt: 0,
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                {/* Overlapping Portrait Avatar */}
                <Avatar
                  src={barber.avatar}
                  alt={barber.name}
                  sx={{
                    width: 92,
                    height: 92,
                    mx: "auto",
                    mt: -6,
                    bgcolor: "#30291D",
                    color: "#D6A84F",
                    border: "3px solid #D6A84F",
                    boxShadow: "0 0 0 4px #1B1B1B, 0 8px 20px rgba(0,0,0,0.5)",
                  }}
                >
                  <PersonIcon sx={{ fontSize: 44 }} />
                </Avatar>

                {/* Name & Role */}
                <Stack
                  spacing={0.5}
                  sx={{ alignItems: "center", textAlign: "center", mt: 1.5 }}
                >
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {barber.name}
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
                    {barber.role}
                  </Typography>

                  {/* Visible 5-Star Rating Summary (Clickable to view reviews) */}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    onClick={() => setReviewsBarber(barber)}
                    sx={{
                      alignItems: "center",
                      justifyContent: "center",
                      pt: 0.5,
                      cursor: "pointer",
                      "&:hover .reviews-count": {
                        color: "#D6A84F",
                        textDecoration: "underline",
                      },
                    }}
                  >
                    <Rating
                      value={rating}
                      precision={0.1}
                      readOnly
                      size="small"
                      sx={{
                        color: "#D6A84F",
                        "& .MuiRating-iconEmpty": { color: "#444" },
                      }}
                    />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#fff" }}>
                      {rating}
                    </Typography>
                    <Typography
                      className="reviews-count"
                      sx={{ fontSize: 11.5, color: "#AAA" }}
                    >
                      ({reviewCount} review{reviewCount === 1 ? "" : "s"})
                    </Typography>
                  </Stack>
                </Stack>

                {/* Specialization & Experience Details */}
                <Box
                  sx={{
                    mt: 2.25,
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
                        Specialization
                      </Typography>
                    </Stack>
                    <Typography sx={{ fontSize: 13, fontWeight: 600, mt: 0.5 }}>
                      {barber.specialty}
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
                      {barber.experience}
                    </Typography>
                  </Box>
                </Box>

                {/* Latest Customer Comment Preview */}
                {latestReview && (
                  <Box
                    onClick={() => setReviewsBarber(barber)}
                    sx={{
                      mt: 1.5,
                      p: 1.35,
                      borderRadius: 2,
                      cursor: "pointer",
                      bgcolor: "rgba(214, 168, 79, 0.06)",
                      border: "1px solid rgba(214, 168, 79, 0.22)",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        borderColor: "#D6A84F",
                        bgcolor: "rgba(214, 168, 79, 0.1)",
                      },
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.5,
                      }}
                    >
                      <Typography
                        sx={{ fontSize: 11.5, fontWeight: 700, color: "#D6A84F" }}
                      >
                        {latestReview.customerName} · {latestReview.service}
                      </Typography>
                      <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
                        <StarIcon sx={{ fontSize: 12, color: "#D6A84F" }} />
                        <Typography sx={{ fontSize: 11, fontWeight: 700, color: "#fff" }}>
                          {latestReview.rating}
                        </Typography>
                      </Stack>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: 12,
                        color: "#D1D5DB",
                        fontStyle: "italic",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      &ldquo;{latestReview.comment}&rdquo;
                    </Typography>
                  </Box>
                )}

                <Stack spacing={1} sx={{ mt: "auto", pt: 2.25 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    fullWidth
                    onClick={() => setReviewsBarber(barber)}
                    sx={{
                      color: "#D6A84F",
                      borderColor: "rgba(214, 168, 79, 0.45)",
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 2,
                      "&:hover": {
                        borderColor: "#D6A84F",
                        bgcolor: "rgba(214, 168, 79, 0.1)",
                      },
                    }}
                  >
                    View Customer Reviews ({reviewCount})
                  </Button>

                  <CommonButton
                    label={
                      !isOnline
                        ? "Currently Unavailable"
                        : booked
                          ? "Currently Busy"
                          : "Book Barber"
                    }
                    fullWidth
                    disabled={unavailable}
                    onClick={() =>
                      navigate("/booking", { state: { barber: barber.name } })
                    }
                    sx={{
                      "&.Mui-disabled": {
                        bgcolor: "#262626",
                        color: "#777",
                        border: "1px solid #333",
                      },
                    }}
                  />
                </Stack>
              </CardContent>
            </Card>
          );
        })}
      </Box>

      {/* Customer Reviews Dialog */}
      <Dialog
        open={Boolean(reviewsBarber)}
        onClose={() => setReviewsBarber(null)}
        maxWidth="sm"
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: "#1B1B1B",
              color: "#fff",
              border: "1px solid #333",
              borderRadius: 3,
            },
          },
        }}
      >
        {reviewsBarber && (
          <>
            <DialogTitle
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pb: 1.5,
              }}
            >
              <Stack direction="row" spacing={1.75} sx={{ alignItems: "center" }}>
                <Avatar
                  src={reviewsBarber.avatar}
                  alt={reviewsBarber.name}
                  sx={{
                    width: 50,
                    height: 50,
                    border: "2px solid #D6A84F",
                  }}
                />
                <Box>
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {reviewsBarber.name}
                    </Typography>
                    <VerifiedIcon sx={{ fontSize: 16, color: "#D6A84F" }} />
                  </Stack>

                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <Rating
                      value={activeRatingSummary.rating}
                      precision={0.1}
                      readOnly
                      size="small"
                      sx={{ color: "#D6A84F" }}
                    />
                    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: "#D6A84F" }}>
                      {activeRatingSummary.rating} / 5 ({activeRatingSummary.reviewCount}{" "}
                      review{activeRatingSummary.reviewCount === 1 ? "" : "s"})
                    </Typography>
                  </Stack>
                </Box>
              </Stack>

              <IconButton
                onClick={() => setReviewsBarber(null)}
                sx={{ color: "#aaa" }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>

            <Divider sx={{ borderColor: "#2C2C2C" }} />

            <DialogContent sx={{ pt: 2.25 }}>
              {activeReviews.length === 0 ? (
                <Typography color="text.secondary" sx={{ textAlign: "center", py: 3 }}>
                  No customer reviews yet for {reviewsBarber.name}.
                </Typography>
              ) : (
                <Stack spacing={1.5}>
                  {activeReviews.map((review) => (
                    <Box
                      key={review.id}
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        bgcolor: "#141414",
                        border: "1px solid #2A2A2A",
                      }}
                    >
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        sx={{
                          justifyContent: "space-between",
                          alignItems: { xs: "flex-start", sm: "center" },
                          mb: 0.75,
                        }}
                      >
                        <Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
                          <Avatar
                            sx={{
                              width: 30,
                              height: 30,
                              bgcolor: "rgba(214, 168, 79, 0.16)",
                              color: "#D6A84F",
                              fontSize: 13,
                              fontWeight: 700,
                            }}
                          >
                            {review.customerName.charAt(0).toUpperCase()}
                          </Avatar>
                          <Box>
                            <Typography sx={{ fontSize: 13.5, fontWeight: 700 }}>
                              {review.customerName}
                            </Typography>
                            <Typography sx={{ fontSize: 11, color: "#888" }}>
                              {review.service} · {review.date}
                            </Typography>
                          </Box>
                        </Stack>

                        <Chip
                          size="small"
                          icon={<StarIcon sx={{ fontSize: 13, color: "#D6A84F" }} />}
                          label={`${review.rating}.0`}
                          sx={{
                            height: 24,
                            fontWeight: 700,
                            fontSize: 11.5,
                            bgcolor: "rgba(214, 168, 79, 0.14)",
                            color: "#D6A84F",
                            border: "1px solid rgba(214, 168, 79, 0.35)",
                          }}
                        />
                      </Stack>

                      <Rating
                        value={review.rating}
                        readOnly
                        size="small"
                        sx={{
                          color: "#D6A84F",
                          "& .MuiRating-iconEmpty": { color: "#444" },
                          mb: 0.5,
                        }}
                      />

                      <Typography sx={{ fontSize: 13, color: "#E5E7EB", lineHeight: 1.5 }}>
                        &ldquo;{review.comment}&rdquo;
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </DialogContent>

            <Divider sx={{ borderColor: "#2C2C2C" }} />

            <DialogActions sx={{ p: 2, gap: 1 }}>
              <Button
                onClick={() => setReviewsBarber(null)}
                sx={{ color: "#aaa", textTransform: "none" }}
              >
                Close
              </Button>
              <CommonButton
                label={
                  availabilityMap[reviewsBarber.name] === false
                    ? "Currently Unavailable"
                    : isBarberBooked(reviewsBarber.name)
                      ? "Currently Busy"
                      : `Book ${reviewsBarber.name}`
                }
                disabled={
                  availabilityMap[reviewsBarber.name] === false ||
                  isBarberBooked(reviewsBarber.name)
                }
                onClick={() => {
                  const chosen = reviewsBarber.name;
                  setReviewsBarber(null);
                  navigate("/booking", { state: { barber: chosen } });
                }}
              />
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}

export default Barbers;
