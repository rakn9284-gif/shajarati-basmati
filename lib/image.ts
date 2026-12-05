/**
 * Reads an image file and returns a compressed JPEG data URL.
 *
 * Field photos are kept in localStorage, so images are downscaled and
 * re-encoded before storage to keep the snapshot small.
 */
export function compressImage(
  file: File,
  maxSize = 1280,
  quality = 0.72,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not decode the image."));
      img.onload = () => {
        try {
          const scale = Math.min(
            1,
            maxSize / Math.max(img.width, img.height || 1),
          );
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Canvas is unavailable."));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch (error) {
          reject(error);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
