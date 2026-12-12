export type ApiHealth = {
  status: string;
};

export const apiBaseUrl = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:18080"
).replace(/\/$/, "");

export async function checkApiHealth(signal?: AbortSignal): Promise<ApiHealth> {
  const response = await fetch(`${apiBaseUrl}/actuator/health`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`Backend health check returned HTTP ${response.status}`);
  }

  return response.json() as Promise<ApiHealth>;
}
