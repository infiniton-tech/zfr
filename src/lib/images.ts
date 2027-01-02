const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.*)$/;

/**
 * Asks Cloudinary for a resized, modern-format copy of an uploaded photo.
 * Local images and URLs that already carry a transformation pass through.
 */
export function sizedImage(src: string, width: number): string {
  return src.replace(CLOUDINARY_UPLOAD, `$1f_auto,q_auto,c_limit,w_${width}/$2`);
}
