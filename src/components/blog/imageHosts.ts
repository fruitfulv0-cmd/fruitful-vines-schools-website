const UNOPTIMIZED_HOSTS = new Set([
  "www.notion.so",
  "notion.so",
  "files.notion.so",
  "prod-files-secure.s3.us-west-2.amazonaws.com",
]);

export function shouldBypassImageOptimization(src: string): boolean {
  if (!src.startsWith("http://") && !src.startsWith("https://")) {
    return false;
  }

  try {
    const url = new URL(src);
    return UNOPTIMIZED_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}
