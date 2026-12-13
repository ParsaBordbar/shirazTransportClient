import {
  ArrowLeft,
  Contrast,
  Eye,
  Hand,
  History as HistoryIcon,
  Palette,
  RefreshCw,
  RotateCcw,
  Type,
  Users,
  Link,
} from "lucide-react";

import { THEMES, useThemeApp, type Theme } from "../themes/ThemeContext";

import SettingsSection, { OptionButton, ToggleRow } from "./SettingsSection";

import Contributors from "./Contributors";
import UpdateSection from "./UpdateSection";
import ModalTheme from "../Modal";

import {
  COLOR_VISION_META,
  COLOR_VISION_MODES,
  CONTRAST_META,
  CONTRAST_MODES,
  LIMIT_HISTORY,
  LIMIT_HISTORY_META,
  ONE_HAND_META,
  ONE_HAND_MODES,
  TEXT_SCALE_META,
  TEXT_SCALES,
  useAccessibility,
} from "../themes/accessibilityState";
import React from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import { usePwaUpdate } from "../../pwa/usePwaUpdate";
import SocialMedia from "./SocialMedia";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

type MobileSection =
  | "appearance"
  | "text"
  | "history"
  | "colorVision"
  | "contrast"
  | "oneHand"
  | "update"
  | "contributors";

interface SectionItem {
  id: MobileSection;
  title: string;
  icon: typeof Palette;
}

const ThemeList: Theme[] = [
  "light",
  "dark",
  "watchdogs",
  "cyberpunk",
  "gta",
  "gta-vi",
  // "leonida-coastal",
];

// Defaults used when the user hits "Reset".
const DEFAULT_THEME: Theme = "light";
const DEFAULT_TEXT_SCALE = TEXT_SCALES[0];
const DEFAULT_BOLD_TEXT = false;
const DEFAULT_LIMIT_HISTORY = LIMIT_HISTORY[0];
const DEFAULT_COLOR_VISION = COLOR_VISION_MODES[0];
const DEFAULT_CONTRAST = CONTRAST_MODES[0];
const DEFAULT_ONE_HAND = ONE_HAND_MODES[0];

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { theme, setTheme } = useThemeApp();
  const isMobile = useIsMobile();
  const { needRefresh } = usePwaUpdate();

  const {
    textScale,
    setTextScale,
    boldText,
    setBoldText,
    colorVision,
    setColorVision,
    contrast,
    setContrast,
    oneHand,
    setOneHand,
    limitHistory,
    setLimitHistory,
  } = useAccessibility();

  const [mobileSection, setMobileSection] =
    React.useState<MobileSection | null>(null);

  const [confirmingReset, setConfirmingReset] = React.useState(false);

  const sections: SectionItem[] = [
    {
      id: "appearance",
      title: `ظاهر — ${THEMES[theme].name}`,
      icon: Palette,
    },
    {
      id: "text",
      title: "متن",
      icon: Type,
    },
    {
      id: "history",
      title: "محدودیت تاریخچه",
      icon: HistoryIcon,
    },
    {
      id: "colorVision",
      title: "دید رنگی",
      icon: Eye,
    },
    {
      id: "contrast",
      title: "کنتراست و راحتی چشم",
      icon: Contrast,
    },
    {
      id: "oneHand",
      title: "استفاده با یک دست",
      icon: Hand,
    },
    {
      id: "update",
      title: "به‌روزرسانی برنامه",
      icon: RefreshCw,
    },
    {
      id: "contributors",
      title: "مشارکت‌کنندگان",
      icon: Users,
    },
  ];

  const selectedSection = sections.find(
    (section) => section.id === mobileSection,
  );

  const handleResetAll = () => {
    setTheme(DEFAULT_THEME);
    setTextScale(DEFAULT_TEXT_SCALE);
    setBoldText(DEFAULT_BOLD_TEXT);
    setLimitHistory(DEFAULT_LIMIT_HISTORY);
    setColorVision(DEFAULT_COLOR_VISION);
    setContrast(DEFAULT_CONTRAST);
    setOneHand(DEFAULT_ONE_HAND);
    setConfirmingReset(false);
  };

  const ResetButton = ({ className = "" }: { className?: string }) => (
    <div className={`flex items-center gap-2 ${className}`}>
      {confirmingReset ? (
        <>
          <button
            type="button"
            onClick={handleResetAll}
            className="rounded-lg cursor-pointer bg-red-500/10 px-3 py-1.5 text-xs font-semibold text-red-500 transition active:scale-95"
          >
            بله، بازنشانی کن
          </button>

          <button
            type="button"
            onClick={() => setConfirmingReset(false)}
            className="rounded-lg cursor-pointer glass-surface px-3 py-1.5 text-xs font-semibold text-black dark:text-white"
          >
            انصراف
          </button>
          <span className="text-xs text-black/60 dark:text-[#9fb3cc]">
            بازنشانی شود؟
          </span>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingReset(true)}
          className="flex items-center cursor-pointer gap-1.5 rounded-lg glass-surface px-3 py-1.5 text-xs font-semibold text-black transition active:scale-95 dark:text-white"
        >
          بازنشانی تنظیمات
          <RotateCcw size={14} />
        </button>
      )}
    </div>
  );

  const renderSectionContent = (section: MobileSection) => {
    switch (section) {
      case "appearance":
        return (
          <SettingsSection
            title={`ظاهر — ${THEMES[theme].name}`}
            icon={Palette}
          >
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "p-2.5! gap-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {ThemeList.map((themeId) => {
                const value = THEMES[themeId];

                return (
                  <OptionButton
                    key={value.id}
                    active={theme === themeId}
                    label={value.name}
                    description={value.meta.description}
                    onClick={() => setTheme(themeId)}
                    swatch={
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-center gap-1"
                      >
                        <span
                          className={`inline-block shrink-0 rounded-full ${
                            isMobile ? "size-4" : "size-6"
                          }`}
                          style={{
                            background: value.colors.appBg,
                          }}
                        />

                        <span
                          className={`inline-block shrink-0 rounded-full ${
                            isMobile ? "size-4" : "size-6"
                          }`}
                          style={{
                            background: value.colors.accent,
                          }}
                        />
                      </div>
                    }
                  />
                );
              })}
            </div>
          </SettingsSection>
        );

      case "text":
        return (
          <SettingsSection title="متن" icon={Type}>
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "gap-2.5 p-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {TEXT_SCALES.map((scale) => (
                <OptionButton
                  key={scale}
                  active={textScale === scale}
                  label={TEXT_SCALE_META[scale].label}
                  description={TEXT_SCALE_META[scale].description}
                  onClick={() => setTextScale(scale)}
                />
              ))}
            </div>

            <div className={` ${isMobile ? "px-2.5 pb-2.5" : "px-4 pb-4"}`}>
              <ToggleRow
                label="متن ضخیم"
                description="خوانایی بیشتر با نوشته‌های پررنگ‌تر"
                checked={boldText}
                onChange={setBoldText}
              />
            </div>
          </SettingsSection>
        );

      case "history":
        return (
          <SettingsSection title="محدودیت تاریخچه" icon={HistoryIcon}>
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "gap-2.5 p-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {LIMIT_HISTORY.map((value) => (
                <OptionButton
                  key={value}
                  active={limitHistory === value}
                  label={LIMIT_HISTORY_META[value].label}
                  description={LIMIT_HISTORY_META[value].description}
                  onClick={() => setLimitHistory(value)}
                />
              ))}
            </div>
          </SettingsSection>
        );

      case "colorVision":
        return (
          <SettingsSection title="دید رنگی" icon={Eye}>
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "gap-2.5 p-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {COLOR_VISION_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={colorVision === mode}
                  label={COLOR_VISION_META[mode].label}
                  description={COLOR_VISION_META[mode].description}
                  onClick={() => setColorVision(mode)}
                />
              ))}
            </div>

            <p className="px-4 pb-4 text-right text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
              رنگ‌های نقشه اصلاح می‌شوند و مسیر و ایستگاه‌ها با شکل و الگو هم از
              هم متمایز می‌شوند
            </p>
          </SettingsSection>
        );

      case "contrast":
        return (
          <SettingsSection title="کنتراست و راحتی چشم" icon={Contrast}>
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "gap-2.5 p-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {CONTRAST_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={contrast === mode}
                  label={CONTRAST_META[mode].label}
                  description={CONTRAST_META[mode].description}
                  onClick={() => setContrast(mode)}
                />
              ))}
            </div>
          </SettingsSection>
        );

      case "oneHand":
        return (
          <SettingsSection title="استفاده با یک دست" icon={Hand}>
            <div
              className={`grid grid-cols-1   ${
                isMobile ? "gap-2.5 p-2.5" : "grid-cols-2 gap-2 p-4"
              }`}
            >
              {ONE_HAND_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={oneHand === mode}
                  label={ONE_HAND_META[mode].label}
                  description={ONE_HAND_META[mode].description}
                  onClick={() => setOneHand(mode)}
                />
              ))}
            </div>

            <p className="px-4 pb-4 text-right text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
              روی گوشی، انتخاب مسیر، دکمه‌های بزرگ‌نمایی و منو در دسترس انگشت
              شست قرار می‌گیرند و دکمه‌ها بزرگ‌تر می‌شوند
            </p>
          </SettingsSection>
        );

      case "update":
        return <UpdateSection />;

      case "contributors":
        return (
          <SettingsSection title="مشارکت‌کنندگان" icon={Users}>
            <Contributors />
          </SettingsSection>
        );

      default:
        return null;
    }
  };

  return (
    <ModalTheme.Glass
      style={{
        padding: "20px",
      }}
      size="sm"
      open={open}
      onClose={() => {
        setMobileSection(null);
        setConfirmingReset(false);
        onClose();
      }}
      hideScroll
    >
      {isMobile ? (
        <div className="w-full">
          <div className="mb-5">
            {mobileSection === null ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="mt-1 text-right text-xs text-black/70 dark:text-[#9fb3cc]">
                    شخصی‌سازی تجربه‌ی شما
                  </p>
                  <h1 className="text-right text-xl font-semibold text-black dark:text-white">
                    تنظیمات
                  </h1>
                </div>
                <ResetButton className="self-end-safe" />
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileSection(null)}
                  aria-label="بازگشت"
                  className="flex p-4 shrink-0 items-center justify-center rounded-full glass-surface shadow-none!"
                >
                  <ArrowLeft size={16} className="text-black dark:text-white" />
                </button>

                <div className="min-w-0 flex-1">
                  <h1 className="truncate text-right text-xl font-semibold text-black dark:text-white">
                    {selectedSection?.title}
                  </h1>

                  <p className="mt-1 text-right text-xs text-black/60 dark:text-[#9fb3cc]">
                    تنظیمات این بخش
                  </p>
                </div>
              </div>
            )}
          </div>

          {mobileSection === null ? (
            <div className="space-y-2.5">
              {sections.map((section) => {
                const Icon = section.icon;

                return (
                  <button
                    key={section.id}
                    type="button"
                    dir="rtl"
                    onClick={() => setMobileSection(section.id)}
                    className="group glass-surface shadow-none! flex w-full items-center gap-3 rounded-2xl border border-black/10 bg-black/[0.025] min-[600px]:p-4 p-2.5 text-right transition active:scale-[0.98] dark:border-white/10 dark:bg-white/[0.03]"
                  >
                    <div className="relative flex size-10 shrink-0 items-center justify-center rounded-xl glass-surface">
                      <Icon size={20} className="dark:text-white text-black" />

                      {section.id === "update" && needRefresh && (
                        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-black" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-black dark:text-white">
                        {section.title}
                      </div>

                      <div className="mt-0.5 text-xs text-black/50 dark:text-white/40">
                        برای مشاهده تنظیمات ضربه بزنید
                      </div>
                    </div>

                    <ArrowLeft
                      size={16}
                      className="shrink-0 text-black transition-transform group-hover:-translate-x-0.5 dark:text-white"
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            /* Mobile selected section */
            <div className="max-h-[calc(100vh-150px)]">
              {renderSectionContent(mobileSection)}
            </div>
          )}
        </div>
      ) : (
        <div className="w-full space-y-5 sm:space-y-6">
          <div className="flex items-center justify-between gap-2">
            <ResetButton />
            <div>
              <h1 className="text-right text-xl font-semibold text-black sm:text-2xl dark:text-white">
                تنظیمات
              </h1>

              <p className="mt-1 text-right text-xs text-black/70 sm:text-sm dark:text-[#9fb3cc]">
                شخصی‌سازی تجربه‌ی شما
              </p>
            </div>
          </div>

          <SettingsSection
            title={`ظاهر — ${THEMES[theme].name}`}
            icon={Palette}
          >
            <div className="grid grid-cols-2 gap-2 p-4">
              {ThemeList.map((themeId) => {
                const value = THEMES[themeId];

                return (
                  <OptionButton
                    key={value.id}
                    active={theme === themeId}
                    label={value.name}
                    description={value.meta.description}
                    onClick={() => setTheme(themeId)}
                    swatch={
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-center gap-1"
                      >
                        <span
                          className="inline-block size-6 shrink-0 rounded-full"
                          style={{
                            background: value.colors.appBg,
                          }}
                        />

                        <span
                          className="inline-block size-6 shrink-0 rounded-full"
                          style={{
                            background: value.colors.accent,
                          }}
                        />
                      </div>
                    }
                  />
                );
              })}
            </div>
          </SettingsSection>

          <SettingsSection title="متن" icon={Type}>
            <div className="grid grid-cols-2 gap-2 p-4">
              {TEXT_SCALES.map((scale) => (
                <OptionButton
                  key={scale}
                  active={textScale === scale}
                  label={TEXT_SCALE_META[scale].label}
                  description={TEXT_SCALE_META[scale].description}
                  onClick={() => setTextScale(scale)}
                />
              ))}
            </div>

            <div className="px-4 pb-4">
              <ToggleRow
                label="متن ضخیم"
                description="خوانایی بیشتر با نوشته‌های پررنگ‌تر"
                checked={boldText}
                onChange={setBoldText}
              />
            </div>
          </SettingsSection>

          <SettingsSection title="محدودیت تاریخچه" icon={HistoryIcon}>
            <div className="grid grid-cols-2 gap-2 p-4">
              {LIMIT_HISTORY.map((value) => (
                <OptionButton
                  key={value}
                  active={limitHistory === value}
                  label={LIMIT_HISTORY_META[value].label}
                  description={LIMIT_HISTORY_META[value].description}
                  onClick={() => setLimitHistory(value)}
                />
              ))}
            </div>
          </SettingsSection>

          <SettingsSection title="دید رنگی" icon={Eye}>
            <div className="grid grid-cols-2 gap-2 p-4">
              {COLOR_VISION_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={colorVision === mode}
                  label={COLOR_VISION_META[mode].label}
                  description={COLOR_VISION_META[mode].description}
                  onClick={() => setColorVision(mode)}
                />
              ))}
            </div>

            <p className="px-4 pb-4 text-right text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
              رنگ‌های نقشه اصلاح می‌شوند و مسیر و ایستگاه‌ها با شکل و الگو هم از
              هم متمایز می‌شوند
            </p>
          </SettingsSection>

          <SettingsSection title="کنتراست و راحتی چشم" icon={Contrast}>
            <div className="grid grid-cols-3 gap-2 p-4">
              {CONTRAST_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={contrast === mode}
                  label={CONTRAST_META[mode].label}
                  description={CONTRAST_META[mode].description}
                  onClick={() => setContrast(mode)}
                />
              ))}
            </div>
          </SettingsSection>

          <SettingsSection title="استفاده با یک دست" icon={Hand}>
            <div className="grid grid-cols-3 gap-2 p-4">
              {ONE_HAND_MODES.map((mode) => (
                <OptionButton
                  key={mode}
                  active={oneHand === mode}
                  label={ONE_HAND_META[mode].label}
                  description={ONE_HAND_META[mode].description}
                  onClick={() => setOneHand(mode)}
                />
              ))}
            </div>

            <p className="px-4 pb-4 text-right text-[0.7rem] text-black/60 dark:text-[#9fb3cc]">
              روی گوشی، انتخاب مسیر، دکمه‌های بزرگ‌نمایی و منو در دسترس انگشت
              شست قرار می‌گیرند و دکمه‌ها بزرگ‌تر می‌شوند
            </p>
          </SettingsSection>

          <UpdateSection />

          <SettingsSection title="مشارکت‌کنندگان" icon={Users}>
            <Contributors />
          </SettingsSection>

          <SettingsSection title="لینک" icon={Link}>
            <SocialMedia />
          </SettingsSection>
        </div>
      )}
    </ModalTheme.Glass>
  );
}
