import axios from "axios";

export const getErrorMessage = (
  err: unknown,
  fallback = "Something went wrong.",
): string => {
  if (axios.isAxiosError(err)) {
    return (
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      fallback
    );
  }

  if (err instanceof Error) return err.message || fallback;

  return fallback;
};

export const isAbortError = (err: unknown): boolean =>
  axios.isCancel(err) ||
  (err instanceof Error && err.name === "AbortError") ||
  (axios.isAxiosError(err) && err.code === "ERR_CANCELED");
