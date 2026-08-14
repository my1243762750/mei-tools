import "server-only";

import { isIP } from "node:net";
import { lookup } from "node:dns/promises";

const MAX_HTML_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;

export class UnsafeSiteUrlError extends Error {}

function isPrivateIp(address: string) {
  const normalized = address.toLowerCase();
  if (normalized.startsWith("::ffff:")) {
    return isPrivateIp(normalized.slice(7));
  }
  if (isIP(normalized) === 4) {
    const [a, b] = normalized.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224
    );
  }
  return (
    normalized === "::" ||
    normalized === "::1" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    /^fe[89ab]/.test(normalized)
  );
}

async function assertPublicUrl(url: URL) {
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new UnsafeSiteUrlError("请输入公开的 HTTP 或 HTTPS 网址");
  }
  const hostname = url.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    throw new UnsafeSiteUrlError("不能添加本机或局域网网址");
  }
  const addresses = isIP(hostname)
    ? [{ address: hostname }]
    : await lookup(hostname, { all: true, verbatim: true });
  if (addresses.length === 0 || addresses.some(({ address }) => isPrivateIp(address))) {
    throw new UnsafeSiteUrlError("不能添加本机或局域网网址");
  }
}

async function readLimitedHtml(response: Response) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_HTML_BYTES) {
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(chunks.reduce((total, chunk) => total + chunk.byteLength, 0));
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

function attribute(tag: string, name: string) {
  const match = tag.match(
    new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"),
  );
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
}

function decodeText(value: string) {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

function metadataContent(html: string, keys: string[]) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const key = (attribute(tag, "property") || attribute(tag, "name")).toLowerCase();
    if (keys.includes(key)) return decodeText(attribute(tag, "content"));
  }
  return "";
}

function iconHref(html: string) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const rel = attribute(tag, "rel").toLowerCase();
    if (rel.split(/\s+/).includes("icon")) return attribute(tag, "href");
  }
  return "";
}

export async function readSiteMetadata(rawUrl: string) {
  const originalUrl = new URL(rawUrl);
  await assertPublicUrl(originalUrl);
  let currentUrl = originalUrl;

  try {
    for (let redirectCount = 0; redirectCount <= MAX_REDIRECTS; redirectCount += 1) {
      const response = await fetch(currentUrl, {
        headers: { "user-agent": "Mozilla/5.0 MeiTools/1.0" },
        redirect: "manual",
        signal: AbortSignal.timeout(5000),
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location || redirectCount === MAX_REDIRECTS) break;
        currentUrl = new URL(location, currentUrl);
        await assertPublicUrl(currentUrl);
        continue;
      }
      if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) break;

      const html = await readLimitedHtml(response);
      const title = metadataContent(html, ["og:title", "twitter:title"])
        || decodeText(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
      const description = metadataContent(html, [
        "og:description",
        "description",
        "twitter:description",
      ]);
      const icon = iconHref(html);
      return {
        name: (title || originalUrl.hostname.replace(/^www\./, "")).slice(0, 80),
        description: description.slice(0, 200),
        iconUrl: new URL(icon || "/favicon.ico", currentUrl).href,
      };
    }
  } catch (error) {
    if (error instanceof UnsafeSiteUrlError) throw error;
  }

  return {
    name: originalUrl.hostname.replace(/^www\./, "").slice(0, 80),
    description: "",
    iconUrl: null,
  };
}
