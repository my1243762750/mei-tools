export function normalizeSearch(value: string) {
  return value.trim().toLocaleLowerCase("zh-CN");
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
