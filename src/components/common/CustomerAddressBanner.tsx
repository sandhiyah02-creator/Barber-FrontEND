import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import DirectionsIcon from "@mui/icons-material/Directions";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

import type { GeoLocationCoords } from "../../types/user.types";
import { buildGoogleMapsDirectionsUrl } from "../../utils/helpers";

interface CustomerAddressBannerProps {
  address?: string;
  location?: GeoLocationCoords;
  showDirections?: boolean;
}

function CustomerAddressBanner({
  address,
  location,
  showDirections = true,
}: CustomerAddressBannerProps) {
  const trimmedAddress = address?.trim();
  const hasCoords =
    location &&
    typeof location.lat === "number" &&
    typeof location.lng === "number";

  if (!trimmedAddress && !hasCoords) {
    return null;
  }

  const mapsUrl = showDirections
    ? buildGoogleMapsDirectionsUrl(trimmedAddress, location)
    : null;

  return (
    <Box
      sx={{
        mt: 1.75,
        p: 1.5,
        borderRadius: 2,
        bgcolor: "#141414",
        border: "1px solid #2A2A2A",
      }}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
        }}
      >
        <Stack direction="row" spacing={1.25} sx={{ alignItems: "flex-start", minWidth: 0 }}>
          <LocationOnIcon
            sx={{ fontSize: 18, color: "#D6A84F", mt: 0.25, flexShrink: 0 }}
          />
          <Box sx={{ minWidth: 0 }}>
            <Stack
              direction="row"
              spacing={1}
              sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.5 }}
            >
              <Typography sx={{ fontSize: 11, color: "#888", fontWeight: 600 }}>
                Customer House Address
              </Typography>
              {hasCoords && (
                <Chip
                  size="small"
                  label={`GPS: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`}
                  sx={{
                    height: 18,
                    fontSize: 10,
                    bgcolor: "rgba(74, 222, 128, 0.12)",
                    color: "#86EFAC",
                    border: "1px solid rgba(74, 222, 128, 0.28)",
                  }}
                />
              )}
            </Stack>
            <Typography sx={{ fontSize: 13, color: "#E5E7EB", mt: 0.25 }}>
              {trimmedAddress ||
                `Pinned GPS Coordinates (${location?.lat}, ${location?.lng})`}
            </Typography>
          </Box>
        </Stack>

        {mapsUrl && (
          <Button
            size="small"
            variant="outlined"
            component="a"
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<DirectionsIcon sx={{ fontSize: 16 }} />}
            endIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
            sx={{
              color: "#D6A84F",
              borderColor: "rgba(214, 168, 79, 0.5)",
              textTransform: "none",
              fontWeight: 700,
              fontSize: 12,
              borderRadius: 2,
              flexShrink: 0,
              "&:hover": {
                borderColor: "#D6A84F",
                bgcolor: "rgba(214, 168, 79, 0.12)",
              },
            }}
          >
            Google Maps
          </Button>
        )}
      </Stack>
    </Box>
  );
}

export default CustomerAddressBanner;

