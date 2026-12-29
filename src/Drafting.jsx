import React from "react";

function Ruler() {
  return (
    <g transform="translate(-42 200) rotate(-27)">
      <rect width="355" height="72" rx="3" fill="#fafafa" />
      <path d="M1 53H354M1 58H354M12 64H342" strokeWidth=".75" />
      <circle cx="336" cy="35" r="7" />
      {Array.from({ length: 61 }, (_, i) => (
        <g key={i} transform={"translate(" + (13 + i * 5) + " 0)"}>
          <path
            d={"M0 0v" + (i % 10 === 0 ? 24 : i % 5 === 0 ? 17 : 10)}
            strokeWidth={i % 5 === 0 ? 1.4 : 0.8}
          />
          {i % 10 === 0 && (
            <text x="0" y="42">
              {i / 10}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}

function Pencil() {
  return (
    <g transform="translate(142 253) rotate(-31)">
      <path
        d="M0 0 46 -13H274Q283 -13 283 -5V5Q283 13 274 13H46Z"
        fill="#fff"
      />
      <path d="M46 -13 51 -5 46 5 51 13M51 -5H244M46 5H244M243 -13V13M264 -13V13M239 -13V13" />
      <path d="M0 0 16 -4V4Z" fill="currentColor" />
      {[247, 251, 255, 259].map((x) => (
        <path key={x} d={"M" + x + " -13v26"} />
      ))}
      <text x="209" y="2.9" style={{ fontSize: 8 }}>
        HB
      </text>
    </g>
  );
}

function Compass() {
  return (
    <g transform="translate(7 2)">
      <g strokeDasharray="5 4" strokeWidth="1">
        <circle cx="106" cy="236" r="172" />
        <path d="M106 106V270M15 236H367M192 10V255" />
      </g>
      <path d="M228 115A172 172 0 0 1 278 236" strokeWidth="2.6" />
      <path d="M180 236H204M192 224V248M98 236H114M106 228V244" />
      <g fill="#fafafa">
        <rect x="185" y="13" width="14" height="36" rx="3" />
        <path d="M189 16V36M195 16V36M182 41H202V60H182Z" />
        <path d="M185 50 108 199 119 207 202 59Z M199 50 276 199 265 207 182 59Z" />
        <path d="M108 199 106 236 119 207Z M276 199 278 236 265 207Z" />
        <path d="M106 236 110 218M278 236 274 218" strokeWidth="3" />
        <circle cx="192" cy="56" r="17" />
        <circle cx="192" cy="56" r="9" />
        <path d="M187 61 197 51M136 136H248V141H136Z" />
        <rect x="185" y="124" width="14" height="29" rx="3" />
        <path d="M188 129H196M188 133H196M188 137H196M188 141H196M188 145H196M188 149H196" />
        {[151, 233].map((x) => (
          <circle key={x} cx={x} cy="138" r="6" />
        ))}
      </g>
    </g>
  );
}

function Protractor() {
  return (
    <g transform="translate(147 238) rotate(14)">
      <path
        fill="#fafafa"
        fillRule="evenodd"
        d="M-191 0A191 191 0 0 1 191 0V18H-191Z M-116 -18A117.39 117.39 0 0 1 116 -18Z"
      />
      <path d="M-191 0H191 M-140 0A140 140 0 0 1 140 0M-15 0H15M0 -11V11" />
      <circle r="7" />
      {Array.from({ length: 91 }, (_, i) => (
        <g key={i} transform={"rotate(" + (i * 2 - 90) + ")"}>
          <path
            d={"M0 -191v" + (i % 5 ? 10 : 23)}
            strokeWidth={i % 5 ? 0.9 : 1.6}
          />
          {i % 5 === 0 && <text y="-151">{180 - i * 2}</text>}
        </g>
      ))}
    </g>
  );
}

const sheets = [
  [Ruler, Compass],
  [Protractor, Pencil],
  [Pencil, Ruler],
];
export default function Drafting({ step }) {
  return (
    <div className="drafting" aria-hidden="true">
      {sheets[step].map((Tool, i) => (
        <svg
          key={step + "-" + i}
          viewBox="0 0 380 270"
          stroke="currentColor"
          strokeWidth="1.65"
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <Tool />
        </svg>
      ))}
    </div>
  );
}
