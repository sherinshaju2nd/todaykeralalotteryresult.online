/** Icon and share-image artwork drawn with next/og (no image files to maintain). */
import { ImageResponse } from "next/og";
import { site } from "./site";

const { brand, brandDark, accent, paper, ink } = site.colors;

const iconArt = (size: number): React.ReactElement => {
  const unit = size / 48;
  const base = { width: size, height: size, display: "flex", alignItems: "center", justifyContent: "center" } as const;
    return (
      <div style={{ ...base, background: brand, borderRadius: 13 * unit }}>
        <div
          style={{
            width: 32 * unit,
            height: 28 * unit,
            marginTop: 5 * unit,
            borderRadius: 6 * unit,
            background: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: brand,
            fontSize: 20 * unit,
            fontWeight: 800,
          }}
        >
          3
          <div
            style={{ width: 6 * unit, height: 6 * unit, borderRadius: 3 * unit, background: accent, marginLeft: 2 * unit, marginBottom: 10 * unit }}
          />
        </div>
      </div>
    );
};

export const renderIcon = (size: number): ImageResponse => new ImageResponse(iconArt(size), { width: size, height: size });

const OG_STYLE = { background: brand, color: "#ffffff", rule: accent };

/** 1200×630 share image: icon, site name, tagline and domain in the site's own colours. */
export const renderShareImage = (): ImageResponse => {
  const { background, color, rule } = OG_STYLE;
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background,
          color,
        }}
      >
        <div style={{ display: "flex" }}>{iconArt(120)}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>{site.name}</div>
          <div style={{ fontSize: 36, marginTop: 20, opacity: 0.85 }}>{site.tagline}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 30 }}>
          <div style={{ width: 96, height: 10, background: rule, marginRight: 24 }} />
          {site.domain}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
};
