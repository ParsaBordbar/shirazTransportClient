import { AccessTimeRounded } from "@mui/icons-material";
import { Box, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface ScheduleHeaderProps {
    startStation: string;
    destinationStation: string;
    onClose: () => void;
}

export default function ScheduleHeader({
    startStation,
    destinationStation,
    onClose,
}: ScheduleHeaderProps) {
    return (
        <Box
            sx={{
                position: "relative",

                px: {
                    xs: 2,
                    sm: 3,
                },

                pt: {
                    xs: 2.5,
                    sm: 3,
                },

                pb: {
                    xs: 2,
                    sm: 2.5,
                },
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",

                    textAlign: "center",

                    gap: 0.75,
                }}
            >
                <Box
                    sx={{
                        width: {
                            xs: 44,
                            sm: 48,
                        },

                        height: {
                            xs: 44,
                            sm: 48,
                        },

                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",

                        borderRadius: 3,

                        backgroundColor: "primary.main",

                        "& svg": {
                            color: "#fff",
                        },
                    }}
                >
                    <AccessTimeRounded
                        sx={{
                            fontSize: {
                                xs: 23,
                                sm: 26,
                            },
                        }}
                    />
                </Box>

                <Typography
                    sx={{
                        mt: 0.5,

                        fontSize: {
                            xs: "1rem",
                            sm: "1.15rem",
                        },

                        fontWeight: 700,

                        color: "text.primary",
                    }}
                >
                    برنامه زمانی ایستگاه‌ها
                </Typography>

                <Typography
                    sx={{
                        fontSize: {
                            xs: "0.8rem",
                            sm: "0.9rem",
                        },

                        fontWeight: 500,

                        color: "text.primary",

                        maxWidth: "90%",
                        lineHeight: 1.8,
                    }}
                >
                    {startStation} — {destinationStation}
                </Typography>
            </Box>

            <IconButton
                onClick={onClose}
                aria-label="بستن"
                sx={{
                    position: "absolute",

                    top: {
                        xs: 10,
                        sm: 14,
                    },

                    right: {
                        xs: 10,
                        sm: 14,
                    },

                    width: 36,
                    height: 36,

                    color: "text.secondary",

                    backgroundColor: "action.hover",

                    "&:hover": {
                        backgroundColor: "action.selected",
                        color: "text.primary",
                    },
                }}
            >
                <CloseIcon fontSize="small" />
            </IconButton>
        </Box>
    );
}