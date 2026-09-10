import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

const STORAGE_KEY = "tour";

const STEPS = [
  {
    tab: "map",
    title: "نقشه",
    description:
      "ایستگاه مبدأ و مقصد را روی نقشه یا از بالای صفحه انتخاب کنید تا مسیر، زمان حرکت و قطار بعدی را ببینید.",
  },
  {
    tab: "stations",
    title: "ایستگاه‌ها",
    description:
      "فهرست همه‌ی ایستگاه‌ها به همراه مسیرهای دسترسی، محله‌های اطراف و وضعیت دسترسی با ویلچر.",
  },
  {
    tab: "settings",
    title: "تنظیمات",
    description:
      "تم، اندازه‌ی متن، دید رنگی، کنتراست و حالت استفاده با یک دست را از اینجا تنظیم کنید.",
  },
];

const hasSeenTour = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "done";
  } catch {
    return true;
  }
};

const markTourSeen = () => {
  try {
    localStorage.setItem(STORAGE_KEY, "done");
  } catch {
    return;
  }
};

const clearDriverClasses = () =>
  document.body.classList.remove(
    "driver-active",
    "driver-fade",
    "driver-simple",
    "driver-no-scroll",
  );

export default function TourGuide() {
  useEffect(() => {
    if (hasSeenTour()) return;

    const tour = driver({
      showProgress: true,
      progressText: "{{current}} از {{total}}",
      overlayColor: "#050a14",
      overlayOpacity: 0.6,
      stagePadding: 6,
      stageRadius: 14,
      popoverClass: "metro-tour",
      nextBtnText: "بعدی",
      prevBtnText: "قبلی",
      doneBtnText: "شروع کنیم",
      steps: STEPS.map((step) => ({
        element: `[data-tour="tab-${step.tab}"]`,
        popover: {
          title: step.title,
          description: step.description,
          side: "top" as const,
          align: "center" as const,
        },
      })),
      onDestroyed: () => {
        clearDriverClasses();
        markTourSeen();
      },
    });

    const id = window.setTimeout(() => tour.drive(), 600);

    return () => {
      window.clearTimeout(id);
      tour.destroy();
      clearDriverClasses();
    };
  }, []);

  return null;
}
