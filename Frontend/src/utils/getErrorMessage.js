export default function getErrorMessage(error, fallback) {
  const status = error?.response?.status;
  const data = error?.response?.data;

  const fromApi =
    (typeof data === "string" && data) ||
    (data && typeof data.message === "string" && data.message) ||
    (data && typeof data.error === "string" && data.error);

  if (fromApi) return fromApi;

  if (status === 401) return "Session expired. Please login again.";
  if (status === 403) return "You don’t have permission to perform this action.";
  if (status === 404) return fallback || "Requested data was not found.";

  const msg = error?.message || "";
  if (msg.toLowerCase().includes("network")) return "Cannot reach the server. Please check the backend is running.";

  return fallback || "Something went wrong. Please try again.";
}

