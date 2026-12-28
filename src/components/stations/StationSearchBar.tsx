import { InputAdornment, TextField, Box } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

import Loading from "../Loading";

interface StationSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  loading?: boolean;
  placeholder?: string;
}

export default function StationSearchBar({
  value,
  onChange,
  loading = false,
  placeholder = "جستجوی ایستگاه، مسیر و محله‌های اطراف...",
}: StationSearchBarProps) {
  return (
    <TextField
      fullWidth
      placeholder={placeholder}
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

          endAdornment: (
            <InputAdornment position="end">
              <Box
                sx={{
                  width: 20,
                  height: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {loading && <Loading.Spinner />}
              </Box>
            </InputAdornment>
          ),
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

          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",

          color: "text.primary",

          px: {
            xs: 1,
            sm: 1.5,
          },

          transition: "background-color 150ms ease",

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
