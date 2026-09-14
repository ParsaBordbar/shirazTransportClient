import { Github } from "lucide-react";
import { Link } from "react-router-dom";

const REPO_URL = "https://github.com/ParsaBordbar/shirazMetroClient";

interface Member {
  name: string;
  role: string;
  photo: string;
  githubLink: string;
}

const TEAM: Member[] = [
  {
    name: "پارسا بردبار",
    role: "بک‌اند و فرانت‌اند",
    photo: "/contributors/parsa-bordbar.webp",
    githubLink: "https://github.com/ParsaBordbar",
  },
  {
    name: "سید محمدامین مساوات",
    role: "فرانت‌اند",
    photo: "/contributors/mohammadamin-mosavat.webp",
    githubLink: "https://github.com/MohammadMosavat",
  },
  {
    name: "سروش باقریه",
    role: "استقرار و CI/CD",
    photo: "/contributors/soroush-bagherieh.webp",
    githubLink: "https://github.com/SorooshBa",
  },
  {
    name: "علیرضا سعاتمند",
    role: "تست و نوآوری",
    photo: "/contributors/alireza-saadatmand.webp",
    githubLink: "https://github.com/AlirezaSaadatmand",
  },
  {
    name: "صادق قاسمی",
    role: "تست و نوآوری",
    photo: "/contributors/sadegh-ghasemi.webp",
    githubLink: "https://github.com/Sadesm",
  },
];

export default function Contributors() {
  return (
    <div className="flex flex-col gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
      <ul className="flex flex-col gap-2">
        {TEAM.map(({ name, role, photo, githubLink }) => (
          <li key={name} className="glass-surface rounded-2xl px-3 py-2">
            <Link
              to={githubLink}
              target="_blank"
              className="flex flex-row-reverse items-center gap-3"
              rel="noreferrer noopener"
            >
              <img
                src={photo}
                alt=""
                width={44}
                height={44}
                loading="lazy"
                className="size-11 shrink-0 rounded-full border border-[var(--surface-border)] object-cover"
              />
              <span className="flex min-w-0 flex-1 flex-col items-end leading-tight">
                <span className="truncate text-sm font-bold text-black dark:text-white">
                  {name}
                </span>
                <span className="truncate text-xs text-black/60 dark:text-[#9fb3cc]">
                  {role}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer noopener"
        className="glass-surface flex flex-row-reverse items-center justify-end gap-2 self-end rounded-full px-3 py-1.5 text-xs font-semibold text-black dark:text-white"
      >
        <Github className="size-4" />
        مخزن در گیت‌هاب
      </a> */}
    </div>
  );
}
