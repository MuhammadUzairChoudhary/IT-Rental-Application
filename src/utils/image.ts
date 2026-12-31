/** Returns a resized thumbnail URL for list/card views when supported by the CDN. */
export function thumbnailUrl(uri: string | null | undefined, width = 400): string | undefined {
  if (!uri) return undefined;
  if (uri.includes('images.unsplash.com')) {
    return uri
      .replace(/([?&])w=\d+/g, `$1w=${width}`)
      .replace(/([?&])h=\d+/g, `$1h=${width}`);
  }
  return uri;
}
