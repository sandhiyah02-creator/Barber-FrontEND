import { useEffect, useRef, useState, type ChangeEvent } from "react";

import {
  Alert,
  Box,
  CircularProgress,
  Typography,
  Stack,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  IconButton,
  Divider,
  Tooltip,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CloseIcon from "@mui/icons-material/Close";
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera";
import RefreshIcon from "@mui/icons-material/Refresh";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../redux/store";
import {
  clearServiceError,
  createServiceThunk,
  deleteService,
  deleteServiceThunk,
  fetchServicesThunk,
  updateService,
  updateServiceThunk,
} from "../../redux/serviceSlice";
import { parseDurationMinutes } from "../../services/serviceService";
import {
  services as defaultServices,
  type ServiceCategory,
  type ServiceGender,
  type ServiceItem,
} from "../../data/services";
import ServiceCatalog from "../../components/common/ServiceCatalog";
import TimeSlotsManagerModal from "../../components/admin/TimeSlotsManagerModal";
import { readFileAsCompressedDataUrl } from "../../utils/helpers";

const categoryOptions: ServiceCategory[] = [
  "Hair",
  "Beard",
  "Spa & Care",
  "Packages",
];

const defaultCoverByName = Object.fromEntries(
  defaultServices.map((s) => [s.name.trim().toLowerCase(), s.coverImage])
) as Record<string, string | undefined>;

const getDefaultCover = (service: Pick<ServiceItem, "name">): string | undefined =>
  defaultCoverByName[service.name.trim().toLowerCase()];

interface ServiceFormState {
  name: string;
  gender: ServiceGender;
  category: ServiceCategory;
  tag: string;
  duration: string;
  price: string;
  description: string;
  coverImage?: string;
}

const emptyForm: ServiceFormState = {
  name: "",
  gender: "Men",
  category: "Hair",
  tag: "Popular",
  duration: "30 min",
  price: "",
  description: "",
  coverImage: undefined,
};

const ManageServices = () => {
  const dispatch = useDispatch<AppDispatch>();
  const services = useSelector((state: RootState) => state.services.services);
  const loading = useSelector((state: RootState) => state.services.loading);
  const submitting = useSelector(
    (state: RootState) => state.services.submitting
  );
  const apiError = useSelector((state: RootState) => state.services.error);
  const dialogFileInputRef = useRef<HTMLInputElement | null>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null
  );
  const [form, setForm] = useState<ServiceFormState>(emptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [slotsOpen, setSlotsOpen] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  useEffect(() => {
    dispatch(fetchServicesThunk());
  }, [dispatch]);

  const openAddDialog = () => {
    setEditingService(null);
    setForm(emptyForm);
    setFormError(null);
    setDialogOpen(true);
  };

  const openEditDialog = (service: ServiceItem) => {
    setEditingService(service);
    setForm({
      name: service.name,
      gender: service.gender,
      category: service.category,
      tag: service.tag,
      duration: service.duration,
      price: String(service.price),
      description: service.description,
      coverImage: service.coverImage,
    });
    setFormError(null);
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setEditingService(null);
    setFormError(null);
  };

  const handleDialogImageUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await readFileAsCompressedDataUrl(file);
      setForm((prev) => ({ ...prev, coverImage: dataUrl }));
    } catch {
      setFormError("Could not read the selected image file.");
    }
  };

  const handleCardCoverUpload = async (service: ServiceItem, file: File) => {
    try {
      const dataUrl = await readFileAsCompressedDataUrl(file);
      dispatch(updateService({ ...service, coverImage: dataUrl }));
    } catch {
      // Ignore invalid image files
    }
  };

  const handleCardCoverReset = (service: ServiceItem) => {
    dispatch(
      updateService({
        ...service,
        coverImage: getDefaultCover(service),
      })
    );
  };

  const hasCustomCover = (service: ServiceItem): boolean => {
    const defaultCover = getDefaultCover(service);
    if (defaultCover !== undefined) {
      return service.coverImage !== defaultCover;
    }
    return Boolean(service.coverImage);
  };

  const handleSave = async () => {
    const trimmedName = form.name.trim();
    const trimmedDuration = form.duration.trim();
    const numericPrice = Number(form.price);
    const durationMinutes = parseDurationMinutes(trimmedDuration);

    if (
      !trimmedName ||
      !trimmedDuration ||
      Number.isNaN(numericPrice) ||
      numericPrice < 0
    ) {
      setFormError(
        "Please enter a valid service name, duration, and non-negative price."
      );
      return;
    }

    const descriptionText =
      form.description.trim() ||
      "Professional salon treatment tailored to your style.";
    const uiMeta: Partial<ServiceItem> = {
      gender: form.gender,
      category: form.category,
      tag: form.tag.trim() || "Popular",
      coverImage: form.coverImage,
    };

    try {
      if (editingService?.backendId) {
        const res = await dispatch(
          updateServiceThunk({
            id: editingService.backendId,
            payload: {
              name: trimmedName,
              description: descriptionText,
              price: numericPrice,
              duration: durationMinutes,
            },
            uiMeta,
          })
        ).unwrap();
        setNotice({
          type: "success",
          message: res.message || "Service updated successfully.",
        });
      } else if (editingService) {
        dispatch(
          updateService({
            ...editingService,
            name: trimmedName,
            gender: form.gender,
            category: form.category,
            tag: form.tag.trim() || "Popular",
            duration: `${durationMinutes} min`,
            durationMinutes,
            price: numericPrice,
            description: descriptionText,
            coverImage: form.coverImage,
          })
        );
      } else {
        const res = await dispatch(
          createServiceThunk({
            payload: {
              name: trimmedName,
              description: descriptionText,
              price: numericPrice,
              duration: durationMinutes,
            },
            uiMeta,
          })
        ).unwrap();
        setNotice({
          type: "success",
          message: res.message || "Service created successfully.",
        });
      }

      handleClose();
    } catch (err) {
      setFormError(
        typeof err === "string" ? err : "Failed to save service."
      );
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    const confirmed = window.confirm(
      `Delete "${service.name}" from salon services?`
    );
    if (!confirmed) return;

    if (service.backendId) {
      try {
        const res = await dispatch(
          deleteServiceThunk(service.backendId)
        ).unwrap();
        setNotice({
          type: "success",
          message: res.message || "Service deleted successfully.",
        });
      } catch (err) {
        setNotice({
          type: "error",
          message: typeof err === "string" ? err : "Failed to delete service.",
        });
      }
    } else {
      dispatch(deleteService(service.id));
    }
  };

  return (
    <Box>
      {(notice || apiError) && (
        <Alert
          severity={notice?.type ?? "error"}
          onClose={() => {
            setNotice(null);
            dispatch(clearServiceError());
          }}
          sx={{ mb: 2.5 }}
        >
          {notice?.message ?? apiError}
        </Alert>
      )}
      <ServiceCatalog
        services={services}
        headerContent={
          <Stack
            direction={{ xs: "column", sm: "row" }}
            spacing={2}
            sx={{
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              mb: 3,
            }}
          >
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
                Manage Services
              </Typography>

              <Typography color="text.secondary">
                Add, edit, or upload cover images (syncs live to Customer view).
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} sx={{ flexWrap: "wrap", gap: 1, alignItems: "center" }}>
              {loading && <CircularProgress size={18} sx={{ color: "#D6A84F" }} />}
              <Tooltip title="Refresh from server">
                <IconButton
                  onClick={() => dispatch(fetchServicesThunk())}
                  disabled={loading}
                  sx={{
                    color: "#D6A84F",
                    bgcolor: "#1B1B1B",
                    border: "1px solid #2E2E2E",
                    borderRadius: 2,
                    "&:hover": { borderColor: "#D6A84F" },
                  }}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Button
                variant="outlined"
                startIcon={<AccessTimeIcon />}
                onClick={() => setSlotsOpen(true)}
                sx={{
                  color: "#D6A84F",
                  borderColor: "rgba(214, 168, 79, 0.55)",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.25,
                  "&:hover": {
                    borderColor: "#D6A84F",
                    bgcolor: "rgba(214, 168, 79, 0.1)",
                  },
                }}
              >
                Edit Time Slots
              </Button>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openAddDialog}
                sx={{
                  bgcolor: "#D6A84F",
                  color: "#111",
                  fontWeight: 700,
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.5,
                  "&:hover": { bgcolor: "#E7BC69" },
                }}
              >
                Add Service
              </Button>
            </Stack>
          </Stack>
        }
        onCoverUpload={handleCardCoverUpload}
        onCoverReset={handleCardCoverReset}
        hasCustomCover={hasCustomCover}
        renderCardActions={(service) => (
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<EditIcon sx={{ fontSize: 15 }} />}
              onClick={() => openEditDialog(service)}
              sx={{
                color: "#D6A84F",
                borderColor: "rgba(214, 168, 79, 0.65)",
                textTransform: "none",
                fontWeight: 600,
                fontSize: 12,
                borderRadius: 2,
                px: 1.5,
                py: 0.55,
                "&:hover": {
                  borderColor: "#D6A84F",
                  bgcolor: "rgba(214, 168, 79, 0.12)",
                },
              }}
            >
              Edit
            </Button>

            <Tooltip title={`Delete ${service.name}`}>
              <IconButton
                size="small"
                aria-label={`Delete ${service.name}`}
                onClick={() => handleDelete(service)}
                sx={{
                  color: "#F87171",
                  border: "1px solid rgba(248, 113, 113, 0.35)",
                  borderRadius: 2,
                  "&:hover": {
                    bgcolor: "rgba(248, 113, 113, 0.14)",
                    borderColor: "#F87171",
                  },
                }}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        )}
      />

      {/* Add / Edit Service Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleClose}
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
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {editingService ? "Edit Service" : "Add New Service"}
          </Typography>
          <IconButton onClick={handleClose} sx={{ color: "#aaa" }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <Divider sx={{ borderColor: "#2C2C2C" }} />

        <DialogContent sx={{ pt: 2.5 }}>
          <Stack spacing={2}>
            {formError && <Alert severity="error">{formError}</Alert>}

            {/* Service Cover Image Upload & Preview */}
            <Box>
              <Typography
                sx={{ fontSize: 12, color: "#aaa", fontWeight: 600, mb: 1 }}
              >
                Service Cover Image
              </Typography>
              <input
                ref={dialogFileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleDialogImageUpload}
              />
              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={2}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px dashed #3A3A3A",
                  bgcolor: "#141414",
                  alignItems: "center",
                }}
              >
                <Box
                  sx={{
                    width: { xs: "100%", sm: 130 },
                    height: 82,
                    borderRadius: 1.5,
                    overflow: "hidden",
                    bgcolor: "#1F1F1F",
                    border: "1px solid #2E2E2E",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {form.coverImage ? (
                    <Box
                      component="img"
                      src={form.coverImage}
                      alt={form.name || "Service cover preview"}
                      sx={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <PhotoCameraIcon sx={{ color: "#666", fontSize: 28 }} />
                  )}
                </Box>

                <Stack spacing={1} sx={{ flex: 1, width: "100%" }}>
                  <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<PhotoCameraIcon sx={{ fontSize: 16 }} />}
                      onClick={() => dialogFileInputRef.current?.click()}
                      sx={{
                        color: "#D6A84F",
                        borderColor: "#D6A84F",
                        textTransform: "none",
                        fontWeight: 600,
                      }}
                    >
                      {form.coverImage ? "Change Image" : "Upload Image"}
                    </Button>

                    {form.coverImage && (
                      <Button
                        size="small"
                        startIcon={<RestartAltIcon sx={{ fontSize: 16 }} />}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            coverImage: editingService
                              ? getDefaultCover(editingService)
                              : undefined,
                          }))
                        }
                        sx={{
                          color: "#BDBDBD",
                          textTransform: "none",
                        }}
                      >
                        {editingService && getDefaultCover(editingService)
                          ? "Reset Default"
                          : "Remove"}
                      </Button>
                    )}
                  </Stack>

                  <Typography sx={{ fontSize: 11, color: "#777" }}>
                    Recommended: JPG or PNG. Uploaded images appear immediately on
                    the Customer Services page.
                  </Typography>
                </Stack>
              </Stack>
            </Box>

            <TextField
              label="Service Name"
              fullWidth
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                select
                label="For"
                fullWidth
                value={form.gender}
                onChange={(e) =>
                  setForm({ ...form, gender: e.target.value as ServiceGender })
                }
              >
                <MenuItem value="Men">Men</MenuItem>
                <MenuItem value="Women">Women</MenuItem>
              </TextField>

              <TextField
                select
                label="Category"
                fullWidth
                value={form.category}
                onChange={(e) =>
                  setForm({
                    ...form,
                    category: e.target.value as ServiceCategory,
                  })
                }
              >
                {categoryOptions.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
              <TextField
                label="Price (₹)"
                type="number"
                fullWidth
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />

              <TextField
                label="Duration (e.g. 30 min)"
                fullWidth
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
              />
            </Stack>

            <TextField
              label="Badge Tag (e.g. Popular, Best Value)"
              fullWidth
              value={form.tag}
              onChange={(e) => setForm({ ...form, tag: e.target.value })}
            />

            <TextField
              label="Description"
              fullWidth
              multiline
              minRows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </Stack>
        </DialogContent>

        <Divider sx={{ borderColor: "#2C2C2C" }} />

        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={handleClose}
            sx={{ color: "#aaa", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={submitting}
            sx={{
              bgcolor: "#D6A84F",
              color: "#111",
              fontWeight: 700,
              textTransform: "none",
              "&:hover": { bgcolor: "#E7BC69" },
            }}
          >
            {submitting
              ? "Saving..."
              : editingService
                ? "Save Changes"
                : "Add Service"}
          </Button>
        </DialogActions>
      </Dialog>

      <TimeSlotsManagerModal
        open={slotsOpen}
        onClose={() => setSlotsOpen(false)}
      />
    </Box>
  );
};

export default ManageServices;
