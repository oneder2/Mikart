import React from "react";
import { prompts } from "./guidance";
import {
  Eye,
  EyeOff,
  Blocks,
  Palette,
  ScanLine,
  Check,
  LockKeyhole,
} from "lucide-react";
import { stages, title, jump } from "./model";
import { palette } from "./colors";

// Each new stage adds a sheet to the same drawing. Keep the geometry legible
// even with a very light theme or motion disabled.
function Drawing({ index, theme }) {
  const c = palette(theme);
  return (
    <svg
      className="plans"
      viewBox="0 0 192 148"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g strokeWidth=".8" strokeDasharray="3 4" opacity=".44">
        <path d="M96 3V143M7 62l150 76M184 62 35 138M8 85l148-75M184 85 36 10" />
        <circle cx="96" cy="74" r="63" />
      </g>
      <g className="planBase" transform="translate(0 22)">
        <path d="M18 58v5l78 40 78-40v-5" fill="#dfdfdf" />
        <path d="m18 58 78-40 78 40-78 40Z" fill="#fcfcfc" />
        <g transform="matrix(.78 .4 -.78 .4 96 18)" strokeWidth="1.7">
          <path
            d="M9 10h82v10H9zM9 29h37v37H9zM54 29h37v37H54zM9 75h22v15H9zM39 75h22v15H39zM69 75h22v15H69z"
            fill="#e7e8ea"
          />
          <path d="m9 29 37 37m0-37L9 66M59 37h25M59 44h16M59 56h11" />
        </g>
      </g>
      {index > 0 && (
        <g className="sheet" transform="translate(0 2)">
          <path d="M18 58v5l78 40 78-40v-5" fill={c.primary} />
          <path d="m18 58 78-40 78 40-78 40Z" fill={c.bg} />
          <g transform="matrix(.78 .4 -.78 .4 96 18)" stroke="none">
            {[c.primary, c.second, c.third, c.ink].map((color, i) => (
              <rect
                key={i}
                fill={color}
                x={10 + i * 21}
                y="10"
                width="17"
                height="80"
                rx="3"
              />
            ))}
          </g>
        </g>
      )}
      {index === 2 && (
        <g className="sheet" transform="translate(0 -15)">
          <path d="M18 58v4l78 40 78-40v-4" fill="#d4d4d4" />
          <path d="m18 58 78-40 78 40-78 40Z" fill={c.bg} />
          <g transform="matrix(.78 .4 -.78 .4 96 18)" stroke="none">
            <rect x="10" y="12" width="80" height="76" rx="6" fill={c.panel} />
            <circle cx="29" cy="35" r="12" fill={c.primary} />
            <path d="M48 31h34M48 40h21" stroke={c.ink} strokeWidth="4" />
            <rect
              x="15"
              y="59"
              width="70"
              height="18"
              rx={Math.min(9, theme.radius / 2)}
              fill={c.primary}
            />
            <path d="M37 68h26" stroke={c.onPrimary} strokeWidth="3" />
          </g>
        </g>
      )}
      <g className="sights" style={{ "--rise": -[0, 20, 37][index] + "px" }}>
        {[
          [18, 80],
          [96, 40],
          [174, 80],
          [96, 120],
        ].map(([x, y]) => (
          <rect
            key={x + "-" + y}
            x={x - 3}
            y={y - 3}
            width="6"
            height="6"
            fill="#fff"
          />
        ))}
      </g>
    </svg>
  );
}
const icons = [Blocks, Palette, ScanLine];
export default function Progress({
  state: s,
  custom,
  commit,
  open,
  sample,
  guides,
  setGuides,
}) {
  const index = stages.findIndex(([, fields]) => fields.includes(s.field));
  const frozen = s.choices.length === 1;
  const visible = (fields) =>
    fields.filter(
      (k) => !s.locks.includes(k) && !(custom.upload && k === "art"),
    );
  const fields = visible(stages[index][1]);
  const pos = fields.indexOf(s.field);
  return (
    <section className="phase" aria-label="设计进度">
      <Drawing index={index} theme={s.current} />
      <div className="phaseSteps">
        {stages.map(([name, group], i) => {
          const Icon = icons[i];
          const target = visible(group)[0];
          return (
            <button
              key={name}
              disabled={!target || frozen}
              title={name}
              aria-label={name}
              aria-current={i === index ? "step" : undefined}
              data-past={i < index}
              onClick={() => {
                if (i !== index) commit(jump(s, target));
              }}
            >
              <span>{i < index ? <Check /> : <Icon />}</span>
              <small>{["方向", "视觉", "细节"][i]}</small>
            </button>
          );
        })}
      </div>
      <div className="phaseTopic" aria-live="polite" aria-atomic="true">
        <h1 key={s.field}>
          {frozen ? (
            <>
              <LockKeyhole />
              已锁定
            </>
          ) : (
            s.topic
          )}
        </h1>
        {!frozen && s.field !== "all" && (
          <button
            className="showGuides"
            aria-pressed={guides}
            title={guides ? "隐藏对比标记" : "显示对比标记"}
            aria-label="对比标记"
            onClick={() => setGuides(!guides)}
          >
            {guides ? <Eye /> : <EyeOff />}
          </button>
        )}
        <span className="srOnly">
          {stages[index][0]}，第 {pos + 1} 项，共 {fields.length} 项
        </span>
        {sample && !frozen && (
          <span className="sampleTag" title="局部示例，放大查看实际页面">
            局部
          </span>
        )}
      </div>
      <p className="phaseHint" key={s.field} id="compareHelp">
        {frozen ? "点滑杆解锁，或直接定稿。" : prompts[s.field]}
      </p>
      <div className="ticks" aria-label="本阶段选项">
        {fields.map((k, i) => (
          <button
            key={k}
            aria-current={k === s.field ? "step" : undefined}
            aria-label={"对比" + title(k)}
            title={title(k)}
            data-previous={i < pos}
            onClick={() =>
              k === s.field ? open("adjust") : commit(jump(s, k))
            }
          >
            <i />
          </button>
        ))}
      </div>
    </section>
  );
}
