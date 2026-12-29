import { useEffect } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

// Which steps this visitor has already seen, comma separated. Tracking steps
// rather than a single "done" flag means a step added later (like history) is
// still shown once to people who finished the tour before it existed.
const SEEN_KEY = "tour-steps";
// Pre-step-tracking flag: "done" meant the first three steps were seen.
const LEGACY_KEY = "tour";
const LEGACY_STEPS = ["map", "stations", "settings"];

const STEPS = [
  {
    tab: "map",
    title: "نقشه",
    description:
      "ایستگاه مبدأ و مقصد را روی نقشه یا از بالای صفحه انتخاب کنید تا مسیر، زمان حرکت و قطار بعدی را ببینید. برای دسترس‌پذیری، دکمهٔ میکروفون وسط نوار انتخاب ایستگاه گفتارتان را روی همین دستگاه به ایستگاه تبدیل می‌کند: «از میدان آزادی به دانشگاه».",
  },
  {
    tab: "stations",
    title: "ایستگاه‌ها",
    description:
      "فهرست ایستگاه‌های مترو و اتوبوس. برای هر ایستگاه مترو، مسیرهای دسترسی، محله‌های اطراف و وضعیت دسترسی با ویلچر را ببینید؛ برای هر ایستگاه اتوبوس، خطوط عبوری از آن را.",
  },
  {
    tab: "history",
    title: "تاریخچه",
    description:
      "سفرهایی که برنامه‌ریزی می‌کنید اینجا ذخیره می‌شوند تا با یک لمس دوباره سراغشان بروید. بدون حساب کاربری و با یک شناسه‌ی ناشناس؛ تعداد سفرهای ذخیره‌شده را از تنظیمات تغییر دهید و هر وقت خواستید همه را پاک کنید.",
  },
  {
    tab: "settings",
    title: "تنظیمات",
    description:
      "تم، اندازه‌ی متن، دید رنگی، کنتراست و حالت استفاده با یک دست را از اینجا تنظیم کنید.",
  },
];

const seenSteps = (): Set<string> => {
  try {
    const seen = new Set(
      (localStorage.getItem(SEEN_KEY) ?? "").split(",").filter(Boolean),
    );
    if (localStorage.getItem(LEGACY_KEY) === "done") {
      LEGACY_STEPS.forEach((tab) => seen.add(tab));
    }
    return seen;
  } catch {
    // Storage blocked: never nag on every visit.
    return new Set(STEPS.map((step) => step.tab));
  }
};

const markSeen = (tabs: string[]) => {
  try {
    const seen = seenSteps();
    tabs.forEach((tab) => seen.add(tab));
    localStorage.setItem(SEEN_KEY, [...seen].join(","));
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
    const seen = seenSteps();
    const steps = STEPS.filter((step) => !seen.has(step.tab));
    if (steps.length === 0) return;

    const tour = driver({
      // A lone catch-up step (e.g. history for returning users) needs no "1 of 1".
      showProgress: steps.length > 1,
      progressText: "{{current}} از {{total}}",
      overlayColor: "#050a14",
      overlayOpacity: 0.6,
      stagePadding: 6,
      stageRadius: 14,
      popoverClass: "metro-tour",
      nextBtnText: "بعدی",
      prevBtnText: "قبلی",
      // First-time visitors are starting out; returning ones just got a hint.
      doneBtnText: steps.length === STEPS.length ? "شروع کنیم" : "متوجه شدم",
      steps: steps.map((step) => ({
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
        markSeen(steps.map((step) => step.tab));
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
