
import { Button } from "@mui/material";
import type { ButtonProps } from "@mui/material";

interface CommonButtonProps extends ButtonProps {
  label: string;
}

function CommonButton({
  label,
  variant = "contained",
  ...rest
}: CommonButtonProps) {
  return (
    <Button
      variant={variant}
      {...rest}
      sx={{
        bgcolor: "#D6A84F",
        color: "#111",
        fontWeight: 700,
        textTransform: "none",
        borderRadius: 2,
        px: 3,
        py: 1.2,
        "&:hover": {
          bgcolor: "#E7BC69",
        },
        ...rest.sx,
      }}
    >
      {label}
    </Button>
  );
}

export default CommonButton;
