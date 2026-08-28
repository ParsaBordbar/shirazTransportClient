import { Palette, Type, Users } from "lucide-react";

import {
  THEMES,
  useThemeApp,
  type Theme,
} from "../themes/ThemeContext";

// import {
//   TEXT_SCALES,
//   TEXT_SCALE_META,
//   useAccessibility,
// } from "../themes/AccessibilityContext";

import SettingsSection, {
  OptionButton,
} from "./SettingsSection";

import Contributors from "./Contributors";
import ModalTheme from "../Modal";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export default function SettingsModal({
  open,
  onClose,
}: SettingsModalProps) {
  const {
    theme,
    setTheme,
  } = useThemeApp();

  // const {
  //   textScale,
  //   setTextScale,
  // } = useAccessibility();

  const themes: Theme[] = [
    "light",
    "dark",
    "gta",
    "persepolis",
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

        <SettingsSection
          title={`ظاهر — ${THEMES[theme].name}`}
          icon={Palette}
        >
          <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-2 sm:gap-2">
            {themes.map(
              (themeId) => {
                const value =
                  THEMES[themeId];

                return (
                  <OptionButton
                    key={value.id}
                    active={
                      theme ===
                      themeId
                    }
                    label={
                      value.name
                    }
                    description={
                      value.meta
                        .description
                    }
                    onClick={() =>
                      setTheme(
                        themeId,
                      )
                    }
                    swatch={
                      <div
                        aria-hidden="true"
                        className="flex shrink-0 items-center gap-1"
                      >
                        <span
                          className="inline-block size-4 shrink-0 rounded-full sm:size-6"
                          style={{
                            background:
                              value
                                .colors
                                .appBg,
                          }}
                        />

                        <span
                          className="inline-block size-4 shrink-0 rounded-full sm:size-6"
                          style={{
                            background:
                              value
                                .colors
                                .accent,
                          }}
                        />
                      </div>
                    }
                  />
                );
              },
            )}
          </div>
        </SettingsSection>

        {/* <SettingsSection
          title="اندازه‌ی متن"
          icon={Type}
        >
          <div className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-3 sm:gap-2">
            {TEXT_SCALES.map(
              (scale) => (
                <OptionButton
                  key={scale}
                  active={
                    textScale ===
                    scale
                  }
                  label={
                    TEXT_SCALE_META[
                      scale
                    ].label
                  }
                  description={
                    TEXT_SCALE_META[
                      scale
                    ].description
                  }
                  onClick={() =>
                    setTextScale(
                      scale,
                    )
                  }
                />
              ),
            )}
          </div>
        </SettingsSection> */}

        <SettingsSection
          title="مشارکت‌کنندگان"
          icon={Users}
        >
          <Contributors />
        </SettingsSection>
      </div>
    </ModalTheme.Glass>
  );
}
