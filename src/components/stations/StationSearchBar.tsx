import { TextField, InputAdornment } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Loading from "../Loading";

interface StationSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
}

export default function StationSearchBar({
  value,
  onChange,
  loading = false,
}: StationSearchBarProps) {
  return (
    <TextField
      autoFocus
      fullWidth
      placeholder="جستجوی ایستگاه، مسیر و محله‌های اطراف..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon
                sx={{
                  color: "text.secondary",
                  fontSize: {
                    xs: 20,
                    sm: 22,
                  },
                }}
              />
            </InputAdornment>
          ),

          endAdornment: loading ? (
            <InputAdornment position="end">
              <Loading.Spinner className="left-2! right-auto!" />
            </InputAdornment>
          ) : undefined,
        },
      }}
      sx={{
        mb: {
          xs: 3,
          sm: 4,
          md: 5,
        },

        width: {
          xs: "100%",
          sm: "90%",
          md: "75%",
          lg: "65%",
        },

        maxWidth: {
          xs: "100%",
          sm: 600,
          md: 680,
        },

        "& .MuiOutlinedInput-root": {
          minHeight: {
            xs: 48,
            sm: 52,
            md: 56,
          },

          borderRadius: {
            xs: 2.5,
            sm: 3,
          },

          backgroundColor: "var(--surface-bg)",
          border: "1px solid var(--surface-border)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",

          color: "text.primary",

          px: {
            xs: 1,
            sm: 1.5,
          },

          "& fieldset": {
            border: "none",
          },

          "&:hover fieldset": {
            border: "none",
          },

          "&.Mui-focused fieldset": {
            border: "none",
          },
        },

        "& .MuiInputBase-input": {
          fontFamily: '"Estedad", "Roboto", "Arial", sans-serif',

          fontSize: {
            xs: "0.8rem",
            sm: "0.875rem",
            md: "0.95rem",
          },

          py: {
            xs: 1.25,
            sm: 1.5,
          },

          "&::placeholder": {
            color: "text.secondary",
            opacity: 0.7,
          },
        },
      }}
    />
  );
}
