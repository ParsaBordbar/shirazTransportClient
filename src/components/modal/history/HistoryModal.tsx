import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import { ArrowLeft, Navigation2, Trash2, TriangleAlert } from "lucide-react";
import useGetHistory from "../../../hooks/useGetHistory";
import useDeleteAllHistory from "../../../hooks/useDeleteAllHistory";
import { useAccessibility } from "../../themes/accessibilityState";
import type { HistoryEntry } from "../../../types/history";
import ModalTheme from "../../Modal";

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
}

const MODE_LABEL: Record<HistoryEntry["mode"], string> = {
  metro: "مترو",
  bus: "اتوبوس",
};

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

export default function HistoryModal({ open, onClose }: HistoryModalProps) {
  const { fetchHistory, data, loading, error, count } = useGetHistory();
  const {
    deleteAllHistory,
    loading: deleting,
    error: deleteError,
  } = useDeleteAllHistory();
  const { limitHistory } = useAccessibility();
  const navigate = useNavigate();

  const [confirmOpen, setConfirmOpen] = useState(false);

  // "all" -> no limit param, otherwise "5" | "10" | "15" -> number
  const limit = limitHistory === "all" ? undefined : Number(limitHistory);

  useEffect(() => {
    if (open) {
      fetchHistory(limit);
    } else {
      setConfirmOpen(false);
    }
  }, [open, fetchHistory, limit]);

  const handleSelect = (entry: HistoryEntry) => {
    onClose();
    navigate(
      `/trip/${encodeURIComponent(entry.origin.id)}/${encodeURIComponent(entry.dest.id)}`,
    );
  };

  const handleConfirmDelete = async () => {
    const ok = await deleteAllHistory();

    if (ok) {
      setConfirmOpen(false);
      fetchHistory(limit);
    }
  };

  const handleCancelDelete = () => {
    if (!deleting) setConfirmOpen(false);
  };

  const hasItems = !loading && !error && data.length > 0;

  return (
    <>
      <ModalTheme.Glass
        style={{ padding: "20px" }}
        open={open}
        onClose={onClose}
        size="sm"
      >
        <Box sx={{ p: 2.5 }} dir="rtl">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="h6" fontWeight={700}>
                تاریخچه سفرها
              </Typography>

              {hasItems && (
                <Box
                  component="span"
                  aria-label={`${count} سفر`}
                  sx={{
                    px: 1,
                    minWidth: 24,
                    height: 24,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 700,
                    backgroundColor: "var(--chip-bg)",
                  }}
                >
                  {count.toLocaleString("fa-IR")}
                </Box>
              )}
            </Box>

            {hasItems && (
              <Button
                size="small"
                color="error"
                variant="outlined"
                startIcon={<Trash2 size={16} />}
                onClick={() => setConfirmOpen(true)}
                sx={{ borderRadius: 2, fontWeight: 500, gap: 1 }}
              >
                پاک کردن همه
              </Button>
            )}
          </Box>

          {loading && (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          )}

          {!loading && error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}

          {!loading && !error && data.length === 0 && (
            <Typography
              variant="body2"
              sx={{ opacity: 0.7, py: 3 }}
              align="center"
            >
              هنوز سفری ثبت نشده است.
            </Typography>
          )}

          {hasItems && (
            <Box
              component="ul"
              sx={{
                listStyle: "none",
                m: 0,
                p: 0,
                maxHeight: "400px",
                overflowY: "auto",
                scrollbarWidth: "none",
                msOverflowStyle: "none",
                "&::-webkit-scrollbar": {
                  display: "none",
                },
              }}
            >
              {data.map((entry) => {
                const isMetro = entry.mode === "metro";

                return (
                  <Box
                    component="li"
                    key={`${entry.at}-${entry.origin.id}-${entry.dest.id}`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 1.5,
                      py: 1.5,
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      "&:last-of-type": { borderBottom: "none" },
                    }}
                  >
                    <Box
                      sx={{
                        minWidth: 0,
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.5,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Typography variant="body1" fontWeight={600}>
                          {entry.origin.name}
                        </Typography>
                        <ArrowLeft size={16} />
                        <Typography variant="body1" fontWeight={600}>
                          {entry.dest.name}
                        </Typography>
                      </Box>

                      <Typography variant="caption" sx={{ opacity: 0.7 }}>
                        {MODE_LABEL[entry.mode]} · {formatDate(entry.at)}
                      </Typography>
                    </Box>

                    <Button
                      size="small"
                      variant="contained"
                      disabled={!isMetro}
                      onClick={() => handleSelect(entry)}
                      startIcon={<Navigation2 size={16} />}
                      aria-label={`نمایش مسیر ${entry.origin.name} به ${entry.dest.name}`}
                      sx={{
                        flexShrink: 0,
                        borderRadius: 2,
                        fontWeight: 600,
                        gap: 1,
                        whiteSpace: "nowrap",
                      }}
                    >
                      نمایش مسیر
                    </Button>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      </ModalTheme.Glass>

      {/* confirm delete all */}
      <ModalTheme.Glass
        open={confirmOpen}
        onClose={handleCancelDelete}
        size="xs"
        showCloseButton={false}
      >
        <Box
          dir="rtl"
          role="alertdialog"
          aria-labelledby="delete-history-title"
          aria-describedby="delete-history-desc"
          sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 2.5,
                backgroundColor: "var(--chip-bg)",
                color: "error.main",
              }}
            >
              <TriangleAlert size={22} />
            </Box>

            <Typography id="delete-history-title" variant="h6" fontWeight={700}>
              پاک کردن تاریخچه
            </Typography>
          </Box>

          <Typography
            id="delete-history-desc"
            variant="body2"
            sx={{ opacity: 0.8, lineHeight: 1.9 }}
          >
            آیا مطمئن هستید که می‌خواهید همه سفرهای ذخیره‌شده را پاک کنید؟ این
            کار قابل بازگشت نیست.
          </Typography>

          {deleteError && (
            <Typography color="error" variant="body2">
              {deleteError}
            </Typography>
          )}

          <Box sx={{ display: "flex", gap: 1.5, mt: 1 }}>
            <Button
              fullWidth
              variant="contained"
              color="error"
              onClick={handleConfirmDelete}
              disabled={deleting}
              sx={{ py: 1.2, borderRadius: 3, fontWeight: 600 }}
            >
              {deleting ? (
                <CircularProgress size={22} color="inherit" />
              ) : (
                "بله، پاک کن"
              )}
            </Button>

            <Button
              fullWidth
              variant="outlined"
              onClick={handleCancelDelete}
              disabled={deleting}
              sx={{ py: 1.2, borderRadius: 3, fontWeight: 600 }}
            >
              انصراف
            </Button>
          </Box>
        </Box>
      </ModalTheme.Glass>
    </>
  );
}
