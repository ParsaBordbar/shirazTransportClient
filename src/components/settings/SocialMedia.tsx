import { Link } from "react-router-dom";

const REPO_URL = "https://github.com/ParsaBordbar/shirazMetroClient";
const INSTAGRAM_URL = "https://www.instagram.com/shiraztransport.platform";

interface LinkType {
  label: string;
  link: string;
  username?: string;
}

const SOCIAL_MEDIA: LinkType[] = [
  {
    label: "گیتهاب",
    link: REPO_URL,
  },
  {
    label: "اینستاگرام",
    link: INSTAGRAM_URL,
    username: "shiraztransport.platform",
  },
];

export default function SocialMedia() {
  return (
    <div className="flex flex-col gap-3 px-2.5 pb-2.5 sm:px-4 sm:pb-4">
      <ul className="flex flex-col gap-2">
        {SOCIAL_MEDIA.map(({ label, link, username }) => (
          <li key={label} className="glass-surface rounded-2xl px-3 py-2">
            <Link
              to={link}
              target="_blank"
              className="flex flex-row-reverse justify-between items-center gap-3"
              rel="noreferrer noopener"
            >
              <span className="truncate text-sm font-bold text-black dark:text-white">
                {label}
              </span>
              <span className="truncate text-sm font-bold text-black dark:text-white">
                {username}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
