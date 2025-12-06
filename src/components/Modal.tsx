import { useState, type ReactNode } from "react";
import { ApiStation } from "../data/apiStations";
import { CornerDownLeft, LogOutIcon } from "lucide-react";
import type { Station } from "../types/type";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";

const Modal = {
  ReviewPath: ({
    children,
    endIndex,
    startIndex,
    data,
    className,
    onConfirm,
  }: {
    children: ReactNode;
    startIndex: number;
    endIndex: number;
    data: Station[];
    className?: string;
    onConfirm?: () => void;
  }) => {
    const [open, setOpen] = useState(false);
    const handleClickOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    return (
      <>
        <div
          onClick={handleClickOpen}
          className={`${className} cursor-pointer backdrop-blur-xl rounded-xl p-3`}
        >
          {children}
        </div>

        <Dialog
          open={open}
          onClose={handleClose}
          sx={{
            "& .MuiPaper-root": {
              m: { md: 0 },
              padding: "8px",
              width: "100%",
              backdropFilter: "blur(24px)",
              backgroundColor: "rgba(255, 255, 255, 0.6)",
              p: "12px",
              borderRadius: "12px",
            },
          }}
        >
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              color: "#D32F2F",
              fontWeight: 700,
            }}
          >
            <LogOutIcon color="error" />
            Log Out
          </DialogTitle>

          <DialogContent>
            <DialogContentText
              sx={{
                fontSize: "16px",
                color: "text.secondary",
                fontWeight: 500,
              }}
              className="flex flex-col gap-2 mt-3"
            >
              {data.map((st, idx) => {
                const isStart = idx === 0;
                const isEnd = idx === data.length - 1;
                return (
                  <li key={idx} className="flex items-center gap-2">
                    <Typography
                      className={`flex-1 p-2.5 text-right rounded-xl text-sm font-semibold text-black bg-white/60`}
                    >
                      {st.title}
                    </Typography>
                    {idx !== 0 && (
                      <CornerDownLeft
                        className={`${isEnd && "!text-red-500"} text-black/40 w-4 h-4`}
                      />
                    )}
                  </li>
                );
              })}
            </DialogContentText>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button
              onClick={handleClose}
              sx={{
                fontWeight: 600,
                textTransform: "none",
                color: "text.primary",
              }}
            >
              Cancel
            </Button>
          </DialogActions>
        </Dialog>
      </>
    );
  },
};

export default Modal;

{
  /* <div className="w-2/3 mx-auto bg-white/20 backdrop-blur-xl p-4 rounded-2xl mt-3 shadow-lg text-black flex flex-col gap-3 max-h-96 overflow-y-auto">
  <h3 className="font-bold text-lg text-center">مرور مسیر ایستگاه‌ها</h3>

  <p className="text-center text-sm">
    از <strong>{ApiStation[startIndex].title}</strong> تا{" "}
    <strong>{ApiStation[endIndex].title}</strong>
  </p>

  <ul className="flex flex-col gap-2 mt-3">
    {segment.map((st, idx) => {
      const isStart = idx === 0;
      const isEnd = idx === segment.length - 1;
      return (
        <li key={idx} className="flex items-center gap-2">
          <div
            className={`flex-1 p-2.5 text-right rounded-xl text-sm font-semibold text-black bg-white/60`}
          >
            {st.title}
          </div>
          {idx !== 0 && (
            <CornerDownLeft
              className={`${isEnd && "!text-red-500"} text-black/40 w-4 h-4`}
            />
          )}
        </li>
      );
    })}
  </ul>
</div>; */
}
