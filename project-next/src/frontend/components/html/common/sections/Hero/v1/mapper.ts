/**
 * Hero Section v1 — Mapper
 *
 * Transforma os dados brutos do AEM antes de chegar ao componente React.
 * Responsabilidades aqui:
 *   - normalização (strings vazias como fallback)
 *   - garantia de tipos (evita undefined onde o componente espera string)
 *
 * O campo `_path` é sempre passado diretamente (prop interna do resolver).
 */
import type { MapperFn } from "@/common/types/registry";

const mapHeroV1: MapperFn = (data) => ({
  title: (data.title as string | undefined) ?? "",
  subtitle: (data.subtitle as string | undefined) ?? "",
  image: data.image as string | undefined,
  // Propriedade interna — sempre repassada sem transformação
  _path: data._path,
});

export default mapHeroV1;
