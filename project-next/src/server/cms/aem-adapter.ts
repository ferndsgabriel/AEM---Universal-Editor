/**
 * AEM Adapter
 *
 * Implementa a interface CMSAdapter para se comunicar com o Adobe Experience Manager.
 * Encapsula toda a lógica específica do AEM, incluindo chamadas de API, mapeamento de dados e construção de URLs de ativos.
 *
 * Este módulo é o único ponto de contato entre o código do portal e o AEM, garantindo que o restante do código permaneça agnóstico em relação ao CMS.
 *
 */

import type { CMSAdapter } from "./adapter";
import type { NormalizedPage } from "@/common/types/page";
import type { PortalPage } from "@/common/types/aem";
import { fetchPage } from "./providers/aem/client";
import { getAuthHeader } from "./providers/aem/auth";
import { buildAssetUrl } from "./providers/aem/assets";

/**
 * Mapeia os dados brutos da página AEM (PortalPage) para o NormalizedPage agnóstico ao CMS.
 *
 * Este é o ÚNICO lugar onde a estrutura específica do AEM é traduzida.
 * Atualmente, é quase um repasse — remove apenas o campo ":type" específico do Sling.
 */
function mapAEMToNormalizedPage(raw: PortalPage): NormalizedPage {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { ":type": _slingType, ueEnabled, ueUrl, ...page } = raw;
  return {
    ...page,
    editor: {
      enabled: ueEnabled ?? false,
      serviceUrl: ueUrl,
    },
    editorContentPath: `${page.path}/jcr:content`,
    editorContainerPath: `${page.path}/jcr:content/root`,
  };
}

/**
 * AEM adapter — busca dados de página via Sling Model Exporter e mapeia
 * o resultado para o contrato compartilhado NormalizedPage.
 */
export const aemAdapter: CMSAdapter = {
  async getPage(path) {
    const raw = await fetchPage(path);
    return raw ? mapAEMToNormalizedPage(raw) : null;
  },

  async getRedirect() {
    // Portal sem integração com redirects legados — sempre sem redirect.
    return null;
  },

  buildAssetUrl(assetRef) {
    return buildAssetUrl(assetRef);
  },

  async getAuthHeaders() {
    return { Authorization: await getAuthHeader() };
  },
};
