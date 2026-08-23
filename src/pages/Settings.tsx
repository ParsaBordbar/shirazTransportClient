import {
  Accessibility,
  Contrast,
  Eye,
  Palette,
  Type,
  Users,
} from "lucide-react";
import {
  THEMES,
  THEME_META,
  useThemeApp,
} from "../components/themes/themeState";
import {
  COLOR_VISION_MODES,
  COLOR_VISION_META,
  TEXT_SCALES,
  TEXT_SCALE_META,
  useAccessibility,
} from "../components/themes/accessibilityState";
import SettingsSection, {
  OptionButton,
  ToggleRow,
} from "../components/settings/SettingsSection";
import Contributors from "../components/settings/Contributors";
import ShirazBackground from "../components/ShirazBackground";

export default function SettingsPage() {
  const { theme, setTheme, meta } = useThemeApp();

  const {
    colorVision,
    setColorVision,
    textScale,
    setTextScale,
    highContrast,
    setHighContrast,
    braille,
    setBraille,
  } = useAccessibility();

  return (
    <main className="min-h-screen px-4 pb-28 pt-6 transition-colors duration-300 sm:px-6 sm:pb-32">
      <ShirazBackground />

      <div className="mx-auto w-full max-w-2xl space-y-5 sm:space-y-6">
        <div>
          <h1 className="text-right text-xl font-semibold text-black sm:text-2xl dark:text-white">
            تنظیمات
          </h1>

          <p className="mt-1 text-right text-xs text-black/70 sm:text-sm dark:text-[#9fb3cc]">
            شخصی‌سازی تجربه‌ی شما
          </p>
        </div>

        <SettingsSection title={`ظاهر — ${meta.label}`} icon={Palette}>
          <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-2 sm:gap-3 sm:px-5 sm:pb-5">
            {THEMES.map((value) => {
              const { label, description, swatch } = THEME_META[value];

              return (
                <OptionButton
                  key={value}
                  active={theme === value}
                  label={label}
                  description={description}
                  onClick={() => setTheme(value)}
                  swatch={
                    <span
                      aria-hidden="true"
                      className="size-8 shrink-0 rounded-lg border border-black/10"
                      style={{
                        background: `linear-gradient(135deg, ${swatch[0]} 55%, ${swatch[1]} 55%)`,
                      }}
                    />
                  }
                />
              );
            })}
          </div>
        </SettingsSection>

        <SettingsSection title="کوررنگی" icon={Eye}>
          <p className="px-4 pb-3 text-right text-[0.7rem] text-black/60 sm:px-5 dark:text-[#9fb3cc]">
            رنگ‌های نقشه اصلاح می‌شوند و مبدا و مقصد علاوه بر رنگ، با شکل هم
            متمایز می‌شوند.
          </p>

          <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-2 sm:gap-3 sm:px-5 sm:pb-5">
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
        </SettingsSection>

        <SettingsSection title="اندازه‌ی متن" icon={Type}>
          <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-3 sm:gap-3 sm:px-5 sm:pb-5">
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
        </SettingsSection>

        <SettingsSection title="کم‌بینایی" icon={Contrast}>
          <div className="flex flex-col gap-2.5 px-4 pb-4 sm:gap-3 sm:px-5 sm:pb-5">
            <ToggleRow
              label="کنتراست بالا"
              description="حذف شیشه‌ای بودن و پررنگ کردن مرزها"
              checked={highContrast}
              onChange={setHighContrast}
            />

            <ToggleRow
              label="خط بریل فارسی"
              description="نمایش متن‌ها با نویسه‌های بریل"
              checked={braille}
              onChange={setBraille}
            />
          </div>
        </SettingsSection>

        <SettingsSection title="مشارکت‌کنندگان" icon={Users}>
          <Contributors />
        </SettingsSection>

        <p className="flex flex-row-reverse items-center gap-2 px-1 text-right text-[0.7rem] text-black/50 dark:text-[#9fb3cc]">
          <Accessibility className="size-3.5 shrink-0" />
          این تنظیمات مستقل از پوسته ذخیره می‌شوند.
        </p>
      </div>
    </main>
  );
}
