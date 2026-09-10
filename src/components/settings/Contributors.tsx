import { useEffect, useState } from "react";
import { Github } from "lucide-react";

const REPO = "ParsaBordbar/shirazMetroClient";
const REPO_URL = `https://github.com/${REPO}`;
const CACHE_KEY = "contributors";
const CACHE_TTL = 24 * 60 * 60 * 1000;

interface Contributor {
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

const readCache = (): Contributor[] | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);

    if (!raw) return null;

    const { at, list } = JSON.parse(raw) as {
      at: number;
      list: Contributor[];
    };

    if (Date.now() - at > CACHE_TTL) return null;

    return list;
  } catch {
    return null;
  }
};

export default function Contributors() {
  const [contributors, setContributors] = useState<Contributor[]>(
    () => readCache() ?? [],
  );

  useEffect(() => {
    if (readCache()) return;

    let cancelled = false;

    fetch(`https://api.github.com/repos/${REPO}/contributors?per_page=12`)
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((list: Contributor[]) => {
        if (cancelled || !Array.isArray(list)) return;

        setContributors(list);

        localStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ at: Date.now(), list }),
        );
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-row-reverse items-center gap-3 px-4 pb-4 sm:px-5 sm:pb-5">
      <a
        href={REPO_URL}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="مشاهده‌ی مخزن در گیت‌هاب"
        className="glass-surface flex size-10 shrink-0 items-center justify-center rounded-full"
      >
        <Github className="size-4 text-black dark:text-white" />
      </a>

      {contributors.length > 0 && (
        <ul className="flex flex-row-reverse flex-wrap items-center gap-2">
          {contributors.map(
            ({ login, avatar_url, html_url, contributions }) => (
              <li key={login} className="flex items-center gap-1">
                <a
                  href={html_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  title={`${login}`}
                  aria-label={`${login}`}
                  className=""
                >
                  <p className="text-right text-base font-medium text-black dark:text-[#9fb3cc]">
                    {login}
                  </p>
                </a>
                <a
                  href={html_url}
                  target="_blank"
                  rel="noreferrer noopener"
                  title={`${login} — ${contributions} کامیت`}
                  aria-label={`${login}، ${contributions} کامیت`}
                >
                  <img
                    src={avatar_url}
                    alt=""
                    width={32}
                    height={32}
                    loading="lazy"
                    className="size-8 rounded-full border border-[var(--surface-border)]"
                  />
                </a>
              </li>
            ),
          )}
        </ul>
      )}
    </div>
  );
}
