const IMAGE_URL_PATTERN = /^https?:\/\/\S+\.(avif|gif|jpe?g|png|svg|webp)(\?\S*)?$/i;

type RichTextLike = {
  plain_text?: string;
  href?: string | null;
};

function normalizeUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function extractStandaloneImageUrl(items: RichTextLike[] | undefined): string | null {
  if (!items || items.length !== 1) return null;

  const item = items[0];
  const plainText = normalizeUrl(item.plain_text);
  const href = normalizeUrl(item.href);
  const candidate = href || plainText;

  if (!candidate) return null;
  return IMAGE_URL_PATTERN.test(candidate) ? candidate : null;
}
