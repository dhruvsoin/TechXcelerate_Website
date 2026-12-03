/** Largest file the upload route accepts. Shared by the browser check and the server. */
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 MB

/** Longest side, in pixels, of a shrunk photo: enough to read an ID card or a UPI screenshot. */
const MAX_EDGE_PX = 1600;
const JPEG_QUALITY = 0.8;
/** Photos smaller than this and already within MAX_EDGE_PX are uploaded as they are. */
const SMALL_ENOUGH_BYTES = 400 * 1024;

const SHRINKABLE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Shrinks a photo in the browser before upload: at most 1600 px on the long side, saved
 * as a JPEG at 80% quality. A 3–5 MB phone photo usually becomes 200–400 KB.
 *
 * PDFs and anything the browser cannot read are returned unchanged, as is the original
 * whenever shrinking would not make it smaller. Browser only.
 */
export async function shrinkImage(file: File): Promise<File> {
  if (!SHRINKABLE_TYPES.has(file.type)) return file;

  let bitmap: ImageBitmap;
  try {
    // 'from-image' applies the photo's EXIF rotation, so phone photos stay upright.
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    return file;
  }

  try {
    const scale = Math.min(1, MAX_EDGE_PX / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= SMALL_ENOUGH_BYTES) return file;

    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    // JPEG has no transparency: put transparent PNGs on white instead of black.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'upload';
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg', lastModified: Date.now() });
  } finally {
    bitmap.close();
  }
}
