import { useState, useCallback } from "react";
import { Navigation2 } from "lucide-react";
import ModalTheme from "../Modal";
import Tooltips from "../Tooltips";
import BusReviewPath from "../modal/BusReviewPath";
import type { BusTripPlan } from "../../types/bus";

interface BusRouteReviewProps {
  plan: BusTripPlan;
}

export default function BusRouteReview({ plan }: BusRouteReviewProps) {
  const [open, setOpen] = useState(false);

  const handleOpen = useCallback(() => setOpen(true), []);
  const handleClose = useCallback(() => setOpen(false), []);

  return (
    <>
      <Tooltips.Glass title="برنامه سفر اتوبوس">
        <div
          onClick={handleOpen}
          className="glass-surface cursor-pointer p-2 rounded-xl"
        >
          <Navigation2 className="size-4 dark:text-white text-black" />
        </div>
      </Tooltips.Glass>
      <ModalTheme.Glass
        style={{ padding: "20px" }}
        open={open}
        onClose={handleClose}
        hideScroll
      >
        <BusReviewPath plan={plan} />
      </ModalTheme.Glass>
    </>
  );
}
