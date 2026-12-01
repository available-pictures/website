import type { CSSProperties } from "react";

import type { Direction } from "@/shared/localization";

interface PlaceholderProps {
  title: string;
  description?: string;
  logo?: string;
  dir?: Direction;
}

const THIN = "0.25rem";
const DASH = `${THIN} dashed #323232`;

function makeDashedLines(inset: string): CSSProperties[] {
  const sides = ["left", "right", "top", "bottom"] as const;

  return sides.map((side) => {
    const vertical = side === "left" || side === "right";

    const base: CSSProperties = {
      display: "flex",
      position: "absolute",
      ...(vertical
        ? { borderLeft: DASH, top: 0, bottom: 0, width: THIN }
        : { borderTop: DASH, left: 0, right: 0, height: THIN }),
    };

    return { ...base, [side]: inset } as CSSProperties;
  });
}

const DASHED_LINES = makeDashedLines("4rem");

export function Placeholder({
  title = "",
  description = "",
  logo = "",
  dir = "ltr",
}: PlaceholderProps) {
  const isRtl = dir === "rtl";

  return (
    <div
      dir={dir}
      style={{
        backgroundColor: "black",
        color: "#ffffff",
        direction: dir,
        display: "flex",
        height: "100%",
        position: "relative",
        width: "100%",
      }}
    >
      {DASHED_LINES.map((style, i) => (
        <div key={i} style={style}></div>
      ))}

      <div
        style={{
          bottom: "8rem",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          left: isRtl ? "auto" : "8rem",
          position: "absolute",
          right: isRtl ? "8rem" : "auto",
          textAlign: "start",
          top: "8rem",
          width: "56rem",
        }}
      >
        <div
          style={{
            color: "#ffffff",
            fontSize: title.length > 20 ? "4rem" : "4.5rem",
            lineHeight: 1.1,
            letterSpacing: "-0.05rem",
            fontWeight: "bold",
            textWrap: "balance",
            fontFamily: "Geist Bold",
            overflowWrap: "anywhere",
            lineClamp: 3,
            display: "-webkit-box",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {title}
        </div>

        {description ? (
          <div
            style={{
              color: "#a8a29e",
              fontSize: description.length > 64 ? "2.5rem" : "3rem",
              fontWeight: 500,
              lineHeight: 1.1,
              marginTop: "1.5rem",
              textWrap: "balance",
              overflowWrap: "anywhere",
              lineClamp: 3,
              display: "-webkit-box",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {description}
          </div>
        ) : null}
      </div>

      <div
        style={{
          alignItems: "center",
          bottom: "6rem",
          display: "flex",
          left: isRtl ? "6rem" : "auto",
          position: "absolute",
          right: isRtl ? "auto" : "6rem",
        }}
      >
        <img
          alt=""
          src={logo}
          style={{
            borderRadius: "0.75rem",
            objectFit: "contain",
            width: "3rem",
            height: "3rem",
          }}
        />
      </div>
    </div>
  );
}
