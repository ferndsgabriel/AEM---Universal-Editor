/**
 * Hero Section — v1
 *
 * Seção hero com título, subtítulo e imagem de fundo.
 * Instrumentada para o Universal Editor via atributos data-aue-*.
 *
 * CF Model: /conf/portal-banco-bradesco/settings/dam/cfm/models/herosection
 * Campos: title (string), subtitle (string), image (content reference)
 */

import { buildAssetUrl, getEditorProps } from "@/server/cms";
import { MODEL_ID } from "./definition";

interface HeroV1Props {
  title?: string;
  subtitle?: string;
  image?: string;
  /** Path do CF no DAM — passado automaticamente pelo [...slug]/page.tsx */
  _path: string;
}

export default function Hero({ title, subtitle, image, _path }: HeroV1Props) {
  const imageUrl = image ? buildAssetUrl(image) : undefined;

  return (
    <section
      className="hero hero--v1"
      style={{
        position: "relative",
        minHeight: "300px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundImage: imageUrl ? `url(${imageUrl})` : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundColor: imageUrl ? undefined : "#1a1a2e",
        color: "#fff",
        padding: "3rem 2rem",
      }}
      {...getEditorProps({
        resource: _path,
        type: "component",
        model: MODEL_ID,
        label: "Hero v1",
      })}
    >
      {/* Overlay escuro quando há imagem */}
      {imageUrl && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        />
      )}

      <div
        className="hero__content"
        style={{
          position: "relative",
          zIndex: 1,
          textAlign: "center",
          maxWidth: "800px",
        }}
      >
        <h1
          className="hero__title"
          style={{ fontSize: "2.5rem", marginBottom: "1rem" }}
          {...getEditorProps({
            prop: "title",
            type: "text",
            label: "Título",
          })}
        >
          {title || "Título do Hero"}
        </h1>

        <p
          className="hero__subtitle"
          style={{ fontSize: "1.25rem", opacity: 0.9 }}
          {...getEditorProps({
            prop: "subtitle",
            type: "text",
            label: "Subtítulo",
          })}
        >
          {subtitle || "Subtítulo do Hero"}
        </p>

        {/* Campo de imagem — renderiza um placeholder clicável para o UE */}
        <div
          style={{ marginTop: "1.5rem" }}
          {...getEditorProps({
            prop: "image",
            type: "media",
            label: "Imagem de fundo",
          })}
        >
          {!imageUrl && (
            <span style={{ opacity: 0.6, fontSize: "0.875rem" }}>
              📷 Clique para selecionar imagem
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
