import { Navigation2 } from "lucide-react";
import ModalTheme from "../Modal";
import Tooltips from "../Tooltips";
import type { ScheduleResponse } from "../../types/type";

export default function RouteReview({ data }: { data: ScheduleResponse }) {
  return (
    <ModalTheme.ReviewPath data={data}>
      <Tooltips.Glass title="برنامه ی زمانی ایستگاه ها">
        <Navigation2 className="dark:text-white text-black max-md:size-4" />
      </Tooltips.Glass>
    </ModalTheme.ReviewPath>
  );
}
