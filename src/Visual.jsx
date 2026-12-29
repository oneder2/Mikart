import React from "react";
export function Chart({ kind }) {
  if (kind === "map")
    return (
      <svg viewBox="0 0 320 150" aria-label="区域访问分布" className="mapArt">
        <path
          fill="var(--rule)"
          d="M32 44 65 23 95 28 107 15 131 31 152 30 150 51 199 56 218 35 251 39 238 24 264 4 286 15 308 16 298 39 276 54 271 68 255 64 241 72 258 95 250 115 226 139 183 127 170 141 142 123 126 130 89 116 70 106 73 86 39 80 12 63Z"
        />
        {[
          [253, 98, 13],
          [239, 71, 9],
          [165, 85, 8],
          [217, 119, 12],
          [94, 56, 5],
          [206, 64, 4],
        ].map(([x, y, r]) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={r}
            fill="var(--primary)"
            stroke="var(--background)"
            strokeWidth="2"
          />
        ))}
      </svg>
    );
  return (
    <div className="chartArt">
      <div>
        <b>{kind === "monitor" ? "实时负载" : "访问趋势"}</b>
        <span>12.01 – 12.07</span>
      </div>
      <svg
        viewBox="0 0 360 110"
        preserveAspectRatio="none"
        aria-label="七日趋势图"
      >
        {[12, 38, 64, 90].map((y) => (
          <path key={y} d={"M0 " + y + "H360"} stroke="var(--rule)" />
        ))}
        {[30, 49, 24, 61, 44, 72, 46, 62, 68, 52, 88, 70, 100, 87].map(
          (h, i) => (
            <rect
              key={i}
              x={i * 26}
              y={108 - h}
              rx="3"
              height={h}
              width="16"
              fill={"var(--chart-" + ((i % 3) + 1) + ")"}
            />
          ),
        )}
        <polyline
          points="0,70 60,60 120,51 180,65 240,32 300,35 360,9"
          fill="none"
          stroke="var(--foreground)"
          strokeWidth="2.5"
        />
      </svg>
    </div>
  );
}
function Illustration({ line }) {
  return (
    <svg
      className="sceneArt"
      viewBox="0 0 400 260"
      fill={line ? "none" : "var(--wash)"}
      stroke={line ? "var(--icon-color)" : "none"}
      strokeWidth="2"
    >
      <rect x="12" y="16" width="376" height="226" rx="110" />
      <circle
        cx="275"
        cy="86"
        r="48"
        fill={line ? "none" : "var(--secondary)"}
      />
      <path
        d="M23 180 113 66 178 146 231 102 372 221 36 220Z"
        fill={line ? "none" : "var(--primary)"}
      />
      <path
        d="M42 220Q144 103 241 188T391 193L390 241H42Z"
        fill={line ? "none" : "var(--tertiary)"}
      />
      <path
        d="M139 237V151L196 100 253 151V237Z"
        fill={line ? "none" : "var(--background)"}
      />
      <path
        d="M184 237V181A16 16 0 0 1 216 181V237M152 150H166V168H152ZM226 150H240V168H226Z"
        fill={line ? "none" : "var(--foreground)"}
      />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={
            "M" + (36 + i * 29) + " " + (66 - i * 12) + "q7 -4 13 4q7 -12 17 -8"
          }
          stroke="var(--foreground)"
          fill="none"
        />
      ))}
    </svg>
  );
}
export default function Visual({ v, data, kind }) {
  const img = (name) => <img src={"/art/" + name + ".webp"} alt="" />;
  switch (v.art) {
    case "solid":
      return (
        <div className="objects">
          {img("puff")}
          {img("cube")}
          {img("sphere")}
        </div>
      );
    case "photo":
      return img(data.image);
    case "product":
      return img("headphones");
    case "custom":
      return <img src={data.upload} alt="自选主视觉" />;
    case "flat":
    case "line":
      return <Illustration line={v.art === "line"} />;
    case "gradient":
      return <div className="fluidArt" />;
    case "type":
      return <div className="letterArt">{data.brand.slice(0, 2)}.</div>;
    case "screen":
      return (
        <div className="productArt">
          <div className="windowArt">●　●　●　　/　{data.brand}</div>
          <Chart kind={kind} />
        </div>
      );
    case "shape":
      return (
        <div className="shapesArt">
          <i />
          <i />
          <i />
          <i />
        </div>
      );
    default:
      return null;
  }
}
