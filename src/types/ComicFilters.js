/**
 * Modelo de filtros para el catálogo de cómics.
 * Escalable: añadir un nuevo filtro = añadir una clave aquí,
 * una línea en filtersToSearchParams y un campo en el formulario de búsqueda.
 */
export const DEFAULT_FILTERS = {
  q: '', // búsqueda por nombre
  // publisher: '',  // reservado para el futuro
  // minPrice: '',   // reservado para el futuro
};

/**
 * Serializa los filtros a un objeto plano para URLSearchParams,
 * omitiendo los campos vacíos para no ensuciar la URL.
 */
export function filtersToSearchParams(filters) {
  return Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== '' && v != null)
  );
}

/**
 * Reconstruye el objeto de filtros a partir de URLSearchParams / useSearchParams.
 */
export function searchParamsToFilters(searchParams) {
  return {
    ...DEFAULT_FILTERS,
    q: searchParams.get('q') ?? '',
  };
}
