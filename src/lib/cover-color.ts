const cache = new Map<string, Promise<string | null>>();

/** Most common color in RGBA pixel data, as a hex string. */
function dominantColor(data: Uint8ClampedArray): string | null {
  // Group close shades together, then average the largest group.
  const buckets = new Map<number, [number, number, number, number]>();
  let best: [number, number, number, number] | null = null;

  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = data.subarray(i, i + 4);
    if (a < 128) continue;
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const bucket = buckets.get(key) ?? [0, 0, 0, 0];
    bucket[0] += r;
    bucket[1] += g;
    bucket[2] += b;
    bucket[3] += 1;
    buckets.set(key, bucket);
    if (!best || bucket[3] > best[3]) best = bucket;
  }

  if (!best) return null;
  const count = best[3];
  return `#${best
    .slice(0, 3)
    .map((sum) =>
      Math.round(sum / count)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

/**
 * Main color of a cover image, or null if it can't be read (failed load, or a
 * host that doesn't allow cross-origin pixel access).
 */
export function coverColor(url: string): Promise<string | null> {
  let color = cache.get(url);
  if (!color) {
    color = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = 32;
        canvas.height = 48;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return resolve(null);
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        try {
          resolve(
            dominantColor(
              context.getImageData(0, 0, canvas.width, canvas.height).data,
            ),
          );
        } catch {
          resolve(null);
        }
      };
      img.onerror = () => resolve(null);
      img.src = url;
    });
    cache.set(url, color);
  }
  return color;
}
