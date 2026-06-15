import type { ComponentDefinition } from "@/common/types/aem";

export const MODEL_ID = "html-shared--hero";

const definition: ComponentDefinition = {
  modelId: MODEL_ID,
  name: "hero",
  version: "v1",
  title: "Hero Section",
  description: "Seção hero com título, subtítulo e imagem de fundo",
  group: "html/_shared",
  icon: "image",
  fields: [
    { name: "title", label: "Título", type: "text" },
    { name: "subtitle", label: "Subtítulo", type: "text" },
    {
      name: "image",
      label: "Imagem",
      type: "asset",
      filter: {
        mimeTypes: ["image/png", "image/jpeg", "image/webp"],
        path: "/content/dam/bradesco",
      },
    },
  ],
};

export default definition;

/** Loader para code-splitting — o bundler resolve o import estático. */
export const load = () => import("./Hero");
