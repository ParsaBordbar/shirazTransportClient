import { Contrast, Eye, Hand, Palette, Type, Users } from "lucide-react";

import { THEMES, useThemeApp, type Theme } from "../themes/ThemeContext";

import SettingsSection, { OptionButton, ToggleRow } from "./SettingsSection";

import Contributors from "./Contributors";
import ModalTheme from "../Modal";
import {
  COLOR_VISION_META,
  COLOR_VISION_MODES,
  CONTRAST_META,
  CONTRAST_MODES,
  ONE_HAND_META,
  ONE_HAND_MODES,
  TEXT_SCALE_META,
  TEXT_SCALES,
  useAccessibility,
} from "../themes/accessibilityState";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { theme, setTheme } = useThemeApp();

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
  } = useAccessibility();

  const themes: Theme[] = [
    "light",
    "dark",
    // "gta",
    // "persepolis",
    "watchdogs",
    "cyberpunk",
  ];

  return (
    <ModalTheme.Glass
      style={{
        padding: "20px",
      }}
      size="sm"
      open={open}
      onClose={onClose}
      hideScroll
    >
      <div className="w-full space-y-5 sm:space-y-6">
        <div>
          <h1 className="text-right text-xl font-semibold text-black sm:text-2xl dark:text-white">
            تنظیمات
          </h1>

          <p className="mt-1 text-right text-xs text-black/70 sm:text-sm dark:text-[#9fb3cc]">
            شخصی‌سازی تجربه‌ی شما
          </p>
        </div>

        <SettingsSection title={`ظاهر — ${THEMES[theme].name}`} icon={Palette}>
          <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2 sm:gap-2">
            {themes.map((themeId) => {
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
                        className="inline-block size-4 shrink-0 rounded-full sm:size-6"
                        style={{
                          background: value.colors.appBg,
                        }}
                      />

                      <span
                        className="inline-block size-4 shrink-0 rounded-full sm:size-6"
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
          <div className="grid grid-cols-2 gap-2.5 p-4 sm:grid-cols-4 sm:gap-2">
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

        <SettingsSection title="دید رنگی" icon={Eye}>
          <div className="grid grid-cols-2 gap-2.5 p-4 sm:grid-cols-4 sm:gap-2">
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
            هم متمایز می‌شوند.
          </p>
        </SettingsSection>

        <SettingsSection title="کنتراست و راحتی چشم" icon={Contrast}>
          <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-3 sm:gap-2">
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
          <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-3 sm:gap-2">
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
            روی گوشی، انتخاب مسیر، دکمه‌های بزرگ‌نمایی و منو در دسترس انگشت شست
            قرار می‌گیرند و دکمه‌ها بزرگ‌تر می‌شوند.
          </p>
        </SettingsSection>

        <SettingsSection title="مشارکت‌کنندگان" icon={Users}>
          <Contributors />
        </SettingsSection>
      </div>
    </ModalTheme.Glass>
  );
}
