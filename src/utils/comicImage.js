export const DEFAULT_COMIC_IMAGE = '/comic-placeholder.svg';

/** Resuelve la portada de un cómic, cayendo al placeholder cuando no hay imagen. */
export function comicImage(imageUrl) {
  return imageUrl || DEFAULT_COMIC_IMAGE;
}
