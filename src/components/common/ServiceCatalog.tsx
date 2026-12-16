import { useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";

import {
  Box,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Stack,
  Button,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";

import ContentCutIcon from "@mui/icons-material/ContentCut";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import SpaIcon from "@mui/icons-material/Spa";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

import type {
  ServiceCategory,
  ServiceGender,
  ServiceItem,
} from "../../data/services";

const genderTabs: Array<"All" | ServiceGender> = ["All", "Men", "Women"];
type GenderFilter = (typeof genderTabs)[number];
type CategoryFilter = "All" | ServiceCategory;

export interface ServiceCatalogProps {
  services: ServiceItem[];
  headerContent?: ReactNode;
  renderCardActions: (service: ServiceItem) => ReactNode;
  onCoverUpload?: (service: ServiceItem, file: File) => void;
  onCoverReset?: (service: ServiceItem) => void;
  hasCustomCover?: (service: ServiceItem) => boolean;
}

function ServiceCatalog({
  services,
  headerContent,
  renderCardActions,
  onCoverUpload,
  onCoverReset,
  hasCustomCover,
}: ServiceCatalogProps) {
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [selectedGender, setSelectedGender] = useState<GenderFilter>("All");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");

  const genderScopedServices = useMemo(
    () =>
      selectedGender === "All"
        ? services
        : services.filter((item) => item.gender === selectedGender),
    [services, selectedGender]
  );

  const availableCategories = useMemo<CategoryFilter[]>(() => {
    const present = Array.from(
      new Set(genderScopedServices.map((item) => item.category))
    );
    return ["All", ...present];
  }, [genderScopedServices]);

  const effectiveCategory = availableCategories.includes(selectedCategory)
    ? selectedCategory
    : "All";

  const handleGenderChange = (nextGender: GenderFilter) => {
    setSelectedGender(nextGender);
    const nextScoped =
      nextGender === "All"
        ? services
        : services.filter((item) => item.gender === nextGender);
    if (
      selectedCategory !== "All" &&
      !nextScoped.some((item) => item.category === selectedCategory)
    ) {
      setSelectedCategory("All");
    }
  };

  const handleFileChange = (
    service: ServiceItem,
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file && onCoverUpload) {
      onCoverUpload(service, file);
    }
    event.target.value = "";
  };

  const filteredServices =
    effectiveCategory === "All"
      ? genderScopedServices
      : genderScopedServices.filter(
          (item) => item.category === effectiveCategory
        );

  return (
    <Box>
      {headerContent}

      {/* Gender Segmented Toggle + Category Filter Bar */}
      <Stack spacing={2} sx={{ mb: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          {/* All / Men / Women Toggle */}
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              p: 0.5,
              bgcolor: "#141414",
              border: "1px solid #2E2E2E",
              borderRadius: 2.5,
              flexWrap: "wrap",
              gap: 0.5,
              width: { xs: "100%", sm: "auto" },
            }}
          >
            {genderTabs.map((tab) => {
              const active = selectedGender === tab;
              const count =
                tab === "All"
                  ? services.length
                  : services.filter((s) => s.gender === tab).length;

              return (
                <Button
                  key={tab}
                  size="small"
                  onClick={() => handleGenderChange(tab)}
                  sx={{
                    px: { xs: 1.5, sm: 2 },
                    py: 0.75,
                    flex: { xs: "1 1 auto", sm: "0 0 auto" },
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

          <Typography sx={{ fontSize: 13, color: "#888" }}>
            Showing {filteredServices.length} curated{" "}
            {filteredServices.length === 1 ? "service" : "services"}
          </Typography>
        </Stack>

        {/* Sub-category Chips */}
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
          {availableCategories.map((category) => {
            const active = effectiveCategory === category;

            return (
              <Chip
                key={category}
                label={category}
                onClick={() => setSelectedCategory(category)}
                sx={{
                  px: 1,
                  fontWeight: 600,
                  borderRadius: 2,
                  cursor: "pointer",
                  bgcolor: active ? "rgba(214, 168, 79, 0.16)" : "#1B1B1B",
                  color: active ? "#D6A84F" : "#CFCFCF",
                  border: active ? "1px solid #D6A84F" : "1px solid #2E2E2E",
                  "&:hover": {
                    bgcolor: "rgba(214, 168, 79, 0.16)",
                    borderColor: "#D6A84F",
                  },
                }}
              />
            );
          })}
        </Stack>
      </Stack>

      {/* Service cards */}
      {filteredServices.length === 0 ? (
        <Box
          sx={{
            p: 5,
            textAlign: "center",
            borderRadius: 3,
            border: "1px dashed #2E2E2E",
            bgcolor: "#151515",
          }}
        >
          <Typography color="text.secondary">
            {services.length === 0
              ? "No service available."
              : "No services match the selected filter."}
          </Typography>
        </Box>
      ) : (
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
          {filteredServices.map((service) => {
            const coverSrc = service.coverImage;
            const customCoverActive = hasCustomCover?.(service) ?? false;

            return (
              <Card
                key={service.id}
                sx={{
                  background:
                    "linear-gradient(160deg, #1E1E1E 0%, #151515 100%)",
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
                  "&:hover .service-cover": {
                    transform: "scale(1.05)",
                  },
                }}
              >
                {/* Cover Image */}
                <Box sx={{ position: "relative", overflow: "hidden" }}>
                  {coverSrc ? (
                    <CardMedia
                      className="service-cover"
                      component="img"
                      image={coverSrc}
                      alt={service.name}
                      sx={{
                        height: 205,
                        width: "100%",
                        objectFit: "cover",
                        display: "block",
                        transition: "transform 0.4s ease",
                      }}
                    />
                  ) : (
                    <Box
                      className="service-cover"
                      sx={{
                        height: 205,
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 1,
                        background:
                          "radial-gradient(circle at 30% 25%, rgba(214, 168, 79, 0.24) 0%, rgba(48, 39, 25, 0.65) 45%, #161616 100%)",
                        transition: "transform 0.4s ease",
                      }}
                    >
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: "50%",
                          bgcolor: "rgba(214, 168, 79, 0.14)",
                          border: "1px solid rgba(214, 168, 79, 0.4)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {service.gender === "Women" ? (
                          <SpaIcon sx={{ fontSize: 28, color: "#D6A84F" }} />
                        ) : (
                          <ContentCutIcon
                            sx={{ fontSize: 28, color: "#D6A84F" }}
                          />
                        )}
                      </Box>
                      <Typography
                        sx={{ fontSize: 12, color: "#B8A57E", fontWeight: 600 }}
                      >
                        {service.category} · {service.gender}
                      </Typography>
                    </Box>
                  )}

                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(21,21,21,0.92) 0%, rgba(21,21,21,0.22) 50%, rgba(21,21,21,0.45) 100%)",
                      pointerEvents: "none",
                    }}
                  />

                  {/* Top-Left Gender & Tag Badges */}
                  <Stack
                    direction="row"
                    spacing={0.75}
                    sx={{ position: "absolute", top: 12, left: 12 }}
                  >
                    <Box
                      sx={{
                        px: 1.1,
                        py: 0.4,
                        borderRadius: 99,
                        bgcolor:
                          service.gender === "Women"
                            ? "rgba(236, 72, 153, 0.2)"
                            : "rgba(96, 165, 250, 0.2)",
                        backdropFilter: "blur(6px)",
                        border:
                          service.gender === "Women"
                            ? "1px solid rgba(244, 114, 182, 0.45)"
                            : "1px solid rgba(96, 165, 250, 0.45)",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          color:
                            service.gender === "Women" ? "#F9A8D4" : "#93C5FD",
                        }}
                      >
                        {service.gender}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        px: 1.25,
                        py: 0.4,
                        borderRadius: 99,
                        bgcolor: "rgba(17, 17, 17, 0.78)",
                        backdropFilter: "blur(6px)",
                        border: "1px solid rgba(214, 168, 79, 0.4)",
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#D6A84F",
                          letterSpacing: 0.4,
                        }}
                      >
                        {service.tag}
                      </Typography>
                    </Box>
                  </Stack>

                  {/* Bottom-Left Duration Pill */}
                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                      position: "absolute",
                      bottom: 12,
                      left: 12,
                      alignItems: "center",
                      px: 1.25,
                      py: 0.35,
                      borderRadius: 99,
                      bgcolor: "rgba(17, 17, 17, 0.8)",
                      backdropFilter: "blur(6px)",
                      border: "1px solid rgba(255, 255, 255, 0.14)",
                    }}
                  >
                    <AccessTimeIcon sx={{ fontSize: 14, color: "#D6A84F" }} />
                    <Typography
                      sx={{ fontSize: 11, fontWeight: 600, color: "#eee" }}
                    >
                      {service.duration}
                    </Typography>
                  </Stack>

                  {/* Admin-only Cover Upload / Reset Controls */}
                  {onCoverUpload && (
                    <>
                      <input
                        ref={(el) => {
                          fileInputRefs.current[String(service.id)] = el;
                        }}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => handleFileChange(service, e)}
                      />

                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                          position: "absolute",
                          top: 12,
                          right: 12,
                          alignItems: "center",
                        }}
                      >
                        {customCoverActive && onCoverReset && (
                          <Tooltip title="Reset cover">
                            <IconButton
                              size="small"
                              onClick={() => onCoverReset(service)}
                              sx={{
                                bgcolor: "rgba(17, 17, 17, 0.78)",
                                backdropFilter: "blur(6px)",
                                color: "#fff",
                                border: "1px solid rgba(255, 255, 255, 0.18)",
                                "&:hover": {
                                  bgcolor: "rgba(17, 17, 17, 0.95)",
                                  borderColor: "#D6A84F",
                                  color: "#D6A84F",
                                },
                              }}
                            >
                              <RestartAltIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        )}

                        <Button
                          size="small"
                          startIcon={<PhotoCameraIcon sx={{ fontSize: 15 }} />}
                          onClick={() =>
                            fileInputRefs.current[String(service.id)]?.click()
                          }
                          sx={{
                            bgcolor: "rgba(17, 17, 17, 0.78)",
                            backdropFilter: "blur(6px)",
                            color: "#fff",
                            border: "1px solid rgba(255, 255, 255, 0.18)",
                            textTransform: "none",
                            fontSize: 11,
                            fontWeight: 600,
                            px: 1.25,
                            py: 0.4,
                            borderRadius: 99,
                            "&:hover": {
                              bgcolor: "rgba(17, 17, 17, 0.95)",
                              borderColor: "#D6A84F",
                              color: "#D6A84F",
                            },
                          }}
                        >
                          {customCoverActive || coverSrc
                            ? "Change Cover"
                            : "Upload Cover"}
                        </Button>
                      </Stack>
                    </>
                  )}
                </Box>

                <CardContent
                  sx={{
                    p: 2,
                    "&:last-child": { pb: 2 },
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: 1.5,
                        bgcolor: "rgba(214, 168, 79, 0.14)",
                        border: "1px solid rgba(214, 168, 79, 0.28)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {service.gender === "Women" ? (
                        <AutoAwesomeIcon
                          sx={{ fontSize: 15, color: "#D6A84F" }}
                        />
                      ) : (
                        <ContentCutIcon
                          sx={{ fontSize: 15, color: "#D6A84F" }}
                        />
                      )}
                    </Box>

                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, lineHeight: 1.2 }}
                    >
                      {service.name}
                    </Typography>
                  </Stack>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    noWrap
                    sx={{ mt: 0.75, fontSize: 13 }}
                  >
                    {service.description}
                  </Typography>

                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      alignItems: "center",
                      mt: "auto",
                      pt: 1.5,
                      borderTop: "1px solid #262626",
                    }}
                  >
                    <Box>
                      <Typography
                        sx={{ fontSize: 10, color: "#888", lineHeight: 1 }}
                      >
                        STARTING AT
                      </Typography>
                      <Typography
                        sx={{
                          fontWeight: 700,
                          fontSize: 19,
                          color: "#D6A84F",
                          lineHeight: 1.2,
                          mt: 0.25,
                        }}
                      >
                        ₹{service.price}
                      </Typography>
                    </Box>

                    {renderCardActions(service)}
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default ServiceCatalog;

