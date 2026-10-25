export const HISTORY_TOKEN_COOKIE = "history_token";
export const HISTORY_TOKEN_HEADER = "X-History-Token";

export const setCookie = (name: string, value: string, days: number) => {
  const maxAge = days * 24 * 60 * 60;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";

  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
};

export const getCookie = (name: string): string | null => {
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));

  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
};

export const removeCookie = (name: string) => {
  document.cookie = `${name}=; Max-Age=0; Path=/`;
};
