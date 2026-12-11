import "server-only";

export async function queryPublishedSanity(
  projectId: string,
  query: string,
  params: Record<string, unknown>,
): Promise<unknown> {
  const dataset = process.env.SANITY_DATASET || "production";
  if (!/^[a-z0-9]+$/.test(projectId) || !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)) {
    throw new Error("Invalid SANITY_PROJECT_ID or SANITY_DATASET");
  }
  const url = new URL(`https://${projectId}.api.sanity.io/v2025-02-19/data/query/${dataset}`);
  url.searchParams.set("perspective", "published");
  url.searchParams.set("query", query);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set("$" + name, JSON.stringify(value));
  }
  const token = process.env.SANITY_READ_TOKEN;
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
    headers: token ? { Authorization: "Bearer " + token } : undefined,
  });
  if (!response.ok) throw new Error(`Sanity query returned ${response.status}`);
  return response.json();
}
