import { useState, useCallback } from "react";
import { Navigation2 } from "lucide-react";
import ModalTheme from "../Modal";
import Tooltips from "../Tooltips";
import type { ScheduleResponse, TripResponse } from "../../types/type";
import ReviewPath from "../modal/ReviewPath";

interface RouteReviewProps {
  data: ScheduleResponse;
  trip: TripResponse | null;
}

export default function RouteReview({ data, trip }: RouteReviewProps) {
  const [open, setOpen] = useState(false);

  const handleOpen = useCallback(() => setOpen(true), []);
  const handleClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="glass cursor-pointer p-3 rounded-lg">
        <Tooltips.Glass title="برنامه ی زمانی ایستگاه ها">
          <Navigation2
            onClick={handleOpen}
            className="dark:text-white text-black max-md:size-4"
          />
        </Tooltips.Glass>
      </div>
      <ModalTheme.Glass
        style={{ padding: "20px" }}
        open={open}
        onClose={handleClose}
        hideScroll
      >
        <ReviewPath data={data} trip={trip} />
      </ModalTheme.Glass>
    </>
  );
}
