// import {
//   Accessibility,
//   Contrast,
//   Eye,
//   Palette,
//   Type,
//   Users,
// } from "lucide-react";
// import {
//   THEMES,
//   useThemeApp,
// } from "../components/themes/ThemeContext";
// import {
//   COLOR_VISION_MODES,
//   COLOR_VISION_META,
//   TEXT_SCALES,
//   TEXT_SCALE_META,
//   useAccessibility,
// } from "../components/themes/accessibilityState";
// import SettingsSection, {
//   OptionButton,
//   ToggleRow,
// } from "../components/settings/SettingsSection";
// import Contributors from "../components/settings/Contributors";
// import ShirazBackground from "../components/ShirazBackground";
// import { Container } from "@mui/material";

// export default function SettingsPage() {
//   const { theme, setTheme, meta } = useThemeApp();

//   const {
//     colorVision,
//     setColorVision,
//     textScale,
//     setTextScale,
//     highContrast,
//     setHighContrast,
//     braille,
//     setBraille,
//   } = useAccessibility();

//   return (
//     <Container
//       maxWidth="lg"
//       sx={{
//         position: "relative",
//         zIndex: 1,

//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         width: "100%",
//         p: {
//           xs: "24px",
//           sm: "24px",
//           md: "48px",
//         },
//       }}
//     >
//       <ShirazBackground />

//       <div className="mx-auto w-full space-y-5 sm:space-y-6">
//         <div>
//           <h1 className="text-right text-xl font-semibold text-black sm:text-2xl dark:text-white">
//             تنظیمات
//           </h1>

//           <p className="mt-1 text-right text-xs text-black/70 sm:text-sm dark:text-[#9fb3cc]">
//             شخصی‌سازی تجربه‌ی شما
//           </p>
//         </div>

//         <SettingsSection title={`ظاهر — ${meta.label}`} icon={Palette}>
//           <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-2 md:grid-cols-3 sm:gap-3 sm:px-5 sm:pb-5">
//             {THEMES.map((value) => {
//               const { label, description, swatch } = THEME_META[value];

//               return (
//                 <OptionButton
//                   key={value}
//                   active={theme === value}
//                   label={label}
//                   description={description}
//                   onClick={() => setTheme(value)}
//                   swatch={
//                     <div
//                       aria-hidden="true"
//                       className="flex shrink-0 items-center gap-1"
//                     >
//                       <span
//                         className="inline-block size-4 shrink-0 rounded-full sm:size-6 md:size-7"
//                         style={{
//                           background: swatch[0],
//                         }}
//                       />
//                       <span
//                         className="inline-block size-4 shrink-0 rounded-full sm:size-6 md:size-7"
//                         style={{
//                           background: swatch[1],
//                         }}
//                       />
//                     </div>
//                   }
//                 />
//               );
//             })}
//           </div>
//         </SettingsSection>

//         <SettingsSection title="کوررنگی" icon={Eye}>
//           <p className="px-4 pb-3 text-right text-[0.7rem] text-black/60 sm:px-5 dark:text-[#9fb3cc]">
//             رنگ‌های نقشه اصلاح می‌شوند و مبدا و مقصد علاوه بر رنگ، با شکل هم
//             متمایز می‌شوند.
//           </p>

//           <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-2 md:grid-cols-4 sm:gap-3 sm:px-5 sm:pb-5">
//             {COLOR_VISION_MODES.map((mode) => (
//               <OptionButton
//                 key={mode}
//                 active={colorVision === mode}
//                 label={COLOR_VISION_META[mode].label}
//                 description={COLOR_VISION_META[mode].description}
//                 onClick={() => setColorVision(mode)}
//               />
//             ))}
//           </div>
//         </SettingsSection>

//         <SettingsSection title="اندازه‌ی متن" icon={Type}>
//           <div className="grid grid-cols-1 gap-2.5 px-4 pb-4 sm:grid-cols-3 sm:gap-3 sm:px-5 sm:pb-5">
//             {TEXT_SCALES.map((scale) => (
//               <OptionButton
//                 key={scale}
//                 active={textScale === scale}
//                 label={TEXT_SCALE_META[scale].label}
//                 description={TEXT_SCALE_META[scale].description}
//                 onClick={() => setTextScale(scale)}
//               />
//             ))}
//           </div>
//         </SettingsSection>

//         <SettingsSection title="کم‌بینایی" icon={Contrast}>
//           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 px-4 pb-4 sm:gap-3 sm:px-5 sm:pb-5">
//             <ToggleRow
//               label="کنتراست بالا"
//               description="حذف شیشه‌ای بودن و پررنگ کردن مرزها"
//               checked={highContrast}
//               onChange={setHighContrast}
//             />

//             <ToggleRow
//               label="خط بریل فارسی"
//               description="نمایش متن‌ها با نویسه‌های بریل"
//               checked={braille}
//               onChange={setBraille}
//             />
//           </div>
//         </SettingsSection>

//         <SettingsSection title="مشارکت‌کنندگان" icon={Users}>
//           <Contributors />
//         </SettingsSection>

//         <p className="flex flex-row-reverse items-center gap-2 px-1 text-right text-[0.7rem] text-black/50 dark:text-[#9fb3cc]">
//           <Accessibility className="size-3.5 shrink-0" />
//           این تنظیمات مستقل از پوسته ذخیره می‌شوند.
//         </p>
//       </div>
//     </Container>
//   );
// }
