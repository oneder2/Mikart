import React, { useState, useRef, useEffect } from "react";
import {
  Monitor,
  Tablet,
  Smartphone,
  Bookmark,
  Shuffle,
  ArrowRight,
  ArrowLeft,
  Maximize2,
  Check,
  SlidersHorizontal,
  LockKeyhole,
  LockKeyholeOpen,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  Play,
  PenLine,
  Layers,
  SkipForward,
  Compass,
  Trash2,
  ArrowUpDown,
} from "lucide-react";
import Progress from "./Progress";
import Page, { Components } from "./Page";
import { samples } from "./content";
import {
  stages,
  title,
  label,
  keys,
  toggleLocks,
  colorKeys,
  skip,
  jump,
  signature,
  changes,
  values,
  presets,
  apply,
  merge,
  learnings,
} from "./model";
import { layouts } from "./layouts";
import { palette } from "./colors";
export const names = {
  adjust: "调整与锁定",
  library: "收藏与历史",
  history: "收藏与历史",
  edit: "替换预览内容",
  styles: "风格库",
  mix: "组合设计",
};
export function Devices({ device, setDevice }) {
  return (
    <div className="segments">
      {[
        ["desktop", "桌面端", Monitor],
        ["tablet", "平板端", Tablet],
        ["phone", "手机端", Smartphone],
      ].map(([k, n, Icon]) => (
        <button
          key={k}
          onClick={() => setDevice(k)}
          aria-pressed={device === k}
        >
          <Icon />
          {n}
        </button>
      ))}
    </div>
  );
}
function Difference({ type, v, base }) {
  const diff = changes(base, v);
  return (
    <div className="diff">
      {diff.length
        ? diff.map((k) => (
            <span key={k}>
              {title(k)}　{label(type, base, k)} → <b>{label(type, v, k)}</b>
            </span>
          ))
        : "当前版本"}
    </div>
  );
}
export function Zoom({ state: s, index, custom, pick, switchTo }) {
  const [device, setDevice] = useState("desktop"),
    [before, toggle] = useState(false),
    [replay, play] = useState(0);
  const v = index < 0 ? s.current : s.choices[index];
  const base = s.current;
  const multiple = index >= 0 && s.choices.length > 1;
  function step(delta) {
    toggle(false);
    switchTo((index + delta + s.choices.length) % s.choices.length);
  }
  useEffect(() => {
    if (!multiple) return;
    const handle = (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  });
  return (
    <>
      <div className="zoomTools">
        {multiple && (
          <div className="zoomSwitch">
            <button aria-label="上一方案" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <b aria-live="polite">
              {before || index === 0 ? <Check /> : "ABCD"[index]}
            </b>
            <button aria-label="下一方案" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
        <Devices {...{ device, setDevice }} />
        <button onClick={() => play(replay + 1)}>
          <Play />
          重播动效
        </button>
        {v !== base && (
          <button onClick={() => toggle(!before)}>
            <RotateCcw />
            {before ? "查看候选" : "切回当前版"}
          </button>
        )}
      </div>
      <div className={"viewer " + device}>
        <Page
          key={replay}
          play
          type={s.type}
          theme={before ? base : v}
          {...{ device, custom }}
        />
      </div>
      {multiple && (
        <button
          className="primary"
          onClick={() => pick(before ? base : v, before ? 0 : index)}
        >
          {before ? "保留当前版" : "选择这一版"}
          <ArrowRight />
        </button>
      )}
      {v !== base && (
        <details className="zoomDiff">
          <summary>
            差异 · {changes(base, v).length}
            <ChevronRight />
          </summary>
          <Difference type={s.type} v={v} base={base} />
        </details>
      )}
    </>
  );
}

function DetailBadge({ field, v, current, i }) {
  const delta = v[field] - current[field];
  return (
    <>
      {field === "radius" && (
        <svg className="measureCorner" viewBox="0 0 32 24" aria-hidden="true">
          <path
            d="M2 22V2H30"
            fill="none"
            stroke="#9197a7"
            strokeDasharray="2 2"
          />
          <rect
            x="2"
            y="2"
            width="53"
            height="45"
            fill="#dce6ff"
            stroke="#2854bd"
            strokeWidth="2.4"
            rx={v.radius * 0.5}
          />
        </svg>
      )}
      {field === "space" && (
        <span
          className="measureSpace"
          aria-hidden="true"
          style={{ gap: v.space * 0.65 }}
        >
          <i />
          <i />
        </span>
      )}
      {i > 0 &&
        Number.isFinite(delta) &&
        [
          "size",
          "tracking",
          "radius",
          "space",
          "leading",
          "weight",
          "width",
        ].includes(field) && (
          <span className="delta">
            {delta > 0 ? "+" : ""}
            {Number(delta.toFixed(2))}
          </span>
        )}
    </>
  );
}
export function Explore({
  state: s,
  masthead,
  custom,
  pick,
  undo,
  finish,
  open,
  busy,
  origin,
  canUndo,
  commit,
  bookmarks,
  save,
}) {
  const { choices, current, round, field, type, locks } = s;
  const [slide, setSlide] = useState(1),
    [flip, setFlip] = useState(false);
  const swipe = useRef(null);
  const [guides, setGuides] = useState(true);

  const frozen = choices.length === 1;
  const go = (i) => {
    setSlide(((i + 2) % 3) + 1);
    setFlip(false);
  };
  const chooseMotion = field === "motion";
  const kind = layouts[type][current.layout].kind;
  const component =
    ["surface", "card", "icon", "radius", "space"].includes(field) &&
    (["reader", "tree", "table", "news", "minimal"].includes(kind) ||
      (field === "surface" && current.card !== "auto"));
  const detail =
    (["pattern", "texture", "ornament"].includes(field) &&
      current.amount === 0) ||
    (field === "amount" &&
      current.pattern === "none" &&
      current.texture === "none" &&
      current.ornament === "none");
  const artOnly =
    (field === "art" || field === "light" || field === "depth") &&
    kind === "minimal";
  const sample = detail || component || artOnly;
  const card = (v, i) => {
    const favorite = bookmarks.some((b) => signature(b) === signature(v));
    const adjusted = field === "all" && i > 0 && v.name === current.name;
    const info = adjusted
      ? changes(current, v)
          .map((k) => label(type, v, k))
          .join(" · ")
      : label(type, v, field);
    const c = palette(v);
    const preview = detail
      ? {
          ...v,
          ...(field === "amount"
            ? { pattern: "grid", ornament: "star" }
            : { amount: 3 }),
        }
      : artOnly
        ? { ...v, layout: 0 }
        : v;
    const visible = i === 0 || i === slide;
    return (
      <article
        key={i}
        style={{
          "--index": i,
          "--x": i % 2 ? ".5" : "-.5",
          "--y": i < 2 ? "-.5" : ".5",
        }}
        className={
          (i === 0 ? "retained " : "") +
          (busy === String(i) ? "picked " : "") +
          (visible ? "active " : "") +
          (chooseMotion ? "animated " : "")
        }
      >
        <div className="caption">
          <span className="badge">
            <b>{i === 0 ? <Check /> : String.fromCharCode(65 + i)}</b>
            {i === 0 && <span className="srOnly">当前版本</span>}
            <small title={info}>{info}</small>
            {guides && <DetailBadge {...{ field, v, current, i }} />}
            {colorKeys.includes(field) && (
              <span className="dots">
                {[c.bg, c.primary, c.second, c.third].map((x, j) => (
                  <i key={j} style={{ background: x }} />
                ))}
              </span>
            )}
          </span>
          <button
            title={favorite ? "取消收藏" : "收藏"}
            className="pin icon"
            aria-pressed={favorite}
            aria-label={(favorite ? "取消收藏" : "收藏") + "方案 " + (i + 1)}
            onClick={() => save(v)}
          >
            <Bookmark fill={favorite ? "currentColor" : "none"} />
          </button>
          <button
            title="放大"
            className="magnify icon"
            aria-label={"放大方案 " + (i + 1)}
            onClick={() => open(i)}
          >
            <Maximize2 />
          </button>
        </div>
        <button
          className="pick"
          disabled={frozen}
          aria-label={"选择方案 " + (i + 1) + " " + info}
          onClick={() => pick(v, i)}
        >
          {component ? (
            <Components
              type={type}
              theme={field === "surface" ? { ...v, card: "auto" } : v}
            />
          ) : (
            <Page
              {...{ type, custom }}
              theme={preview}
              compare={sample ? undefined : current}
              play={chooseMotion}
            />
          )}
        </button>
      </article>
    );
  };
  return (
    <main
      data-topic={field}
      data-guides={guides && !frozen}
      className={"explore " + (busy ? "choosing" : "")}
    >
      <aside className="rail">
        {masthead}
        <Progress
          state={s}
          {...{ custom, commit, open, sample, guides, setGuides }}
        />
        <div className="studioBar">
          {[
            ["adjust", SlidersHorizontal, names.adjust, locks.length],
            ["styles", Layers, names.styles],
            ["edit", PenLine, "内容"],
            ["library", Bookmark, names.library, bookmarks.length],
          ].map(([id, Icon, text, count]) => (
            <button
              key={id}
              aria-label={text}
              title={text}
              onClick={() => open(id)}
            >
              <Icon />
              {!!count && <sup>{count}</sup>}
            </button>
          ))}
        </div>
        <footer>
          <button
            title={canUndo ? "撤销上次操作" : "返回网站类型"}
            onClick={undo}
            aria-label={canUndo ? "返回上轮" : "返回选型"}
          >
            <ArrowLeft />
            返回
          </button>
          {!frozen && (
            <>
              <button
                title="保留当前版，换一组同类选项"
                onClick={() => pick(null)}
              >
                <Shuffle />
                换一批
              </button>
              <button
                title="保留当前版，进入下一项"
                onClick={() =>
                  commit(skip(s, custom.upload ? ["art"] : []), false, "skip")
                }
              >
                <SkipForward />
                跳过
              </button>
              <button
                title="回到整体风格，保留锁定项"
                onClick={() => commit(jump(s, "all"))}
              >
                <Compass />
                新方向
              </button>
            </>
          )}
          <button className="finish bright" onClick={finish}>
            满意了
            <ArrowRight />
          </button>
        </footer>
      </aside>
      <section className="canvas" aria-label="方案对比">
        <div
          className={
            "grid " + (frozen ? "single " : "") + (flip ? "flipped" : "")
          }
          key={round + "-" + s.batch + "-" + field}
          style={origin}
          onTouchStart={(e) => (swipe.current = e.touches[0])}
          onTouchEnd={(e) => {
            if (!swipe.current) return;
            const dx = e.changedTouches[0].clientX - swipe.current.clientX,
              dy = e.changedTouches[0].clientY - swipe.current.clientY;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy))
              go(slide - Math.sign(dx));
            swipe.current = null;
          }}
        >
          {choices.map(card)}
        </div>
        {!frozen && (
          <div className="pager">
            <button aria-label="上一方案" onClick={() => go(slide - 1)}>
              <ChevronLeft />
            </button>
            {[1, 2, 3].map((i) => (
              <button key={i} aria-pressed={i === slide} onClick={() => go(i)}>
                {"ABCD"[i]}
              </button>
            ))}
            <button aria-label="下一方案" onClick={() => go(slide + 1)}>
              <ChevronRight />
            </button>
            <button
              onClick={() => setFlip(!flip)}
              aria-label="交换位置"
              title="交换位置"
            >
              <ArrowUpDown />
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
export function Adjust({ state: s, commit, custom }) {
  const [direct, setDirect] = useState("");
  const Lock = ({ fields }) => {
    const locked = fields.every((k) => s.locks.includes(k));
    const name = fields.length > 1 ? "配色" : title(fields[0]);
    return (
      <button
        className="lock"
        aria-label={(locked ? "解锁" : "锁定") + name}
        aria-pressed={locked}
        onClick={() => commit(toggleLocks(s, fields), true)}
      >
        {locked ? <LockKeyhole /> : <LockKeyholeOpen />}
        {fields.length > 1 && (locked ? "解锁配色" : "锁定配色")}
      </button>
    );
  };
  return (
    <div className="adjust">
      <div className="row">
        <p>点维度名称进入对比，点锁保留当前选择。</p>
        <Lock fields={colorKeys} />
      </div>
      {stages.map(([stage, fields]) => (
        <React.Fragment key={stage}>
          <h3>{stage}</h3>
          <div className="dimensions">
            {fields.map((k) =>
              k === "art" && custom.upload ? (
                <div key={k}>
                  <small>主视觉使用自选图片，可在「内容」中移除。</small>
                </div>
              ) : (
                <div key={k} className={s.field === k ? "selected" : ""}>
                  <button
                    className="dimension"
                    disabled={s.locks.includes(k)}
                    onClick={() => commit(jump(s, k))}
                  >
                    <b>{title(k)}</b>
                    <small>{label(s.type, s.current, k)}</small>
                  </button>
                  {k !== "all" && (
                    <>
                      <button
                        className="direct"
                        aria-label={"指定" + title(k)}
                        disabled={s.locks.includes(k)}
                        onClick={() => setDirect(direct === k ? "" : k)}
                      >
                        <ChevronRight />
                      </button>
                      <Lock fields={[k]} />
                    </>
                  )}
                  {direct === k && !s.locks.includes(k) && (
                    <div className="options">
                      <Page type={s.type} theme={s.current} custom={custom} />
                      {values(s.type, k).map((value) => (
                        <button
                          key={value}
                          aria-pressed={s.current[k] === value}
                          onClick={() =>
                            commit(apply(s, { ...s.current, [k]: value }), true)
                          }
                        >
                          {label(s.type, { [k]: value }, k)}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>
        </React.Fragment>
      ))}
      <button className="primary" onClick={() => commit(s)}>
        完成调整
      </button>
    </div>
  );
}
export function Edit({ custom, type, change }) {
  const [draft, set] = useState(custom),
    [error, fail] = useState(""),
    [busy, wait] = useState(false);
  async function upload(file) {
    if (!file) return;
    wait(true);
    fail("");
    try {
      const img = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      img.close();
      set((d) => ({ ...d, upload: canvas.toDataURL("image/webp", 0.88) }));
    } catch {
      fail("图片读取失败，请尝试 JPG、PNG 或 WebP。");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="edit">
      <p>仅在当前项目中使用。上传的图片会覆盖所有主视觉，移除后恢复探索。</p>
      {Object.entries({
        brand: "品牌名",
        title: "标题",
        line: "介绍",
        cta: "操作按钮",
      }).map(([k, n], i) => (
        <label key={k}>
          {n}
          <input
            value={draft[k] || ""}
            maxLength={[16, 15, 46, 8][i]}
            placeholder={samples[type][k]}
            onChange={(e) => set({ ...draft, [k]: e.target.value })}
          />
        </label>
      ))}
      <label>
        主视觉图片
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => upload(e.target.files[0])}
        />
      </label>
      {draft.upload && (
        <div className="row">
          <img src={draft.upload} alt="自选图片" />
          <button onClick={() => set({ ...draft, upload: "" })}>
            移除图片
          </button>
        </div>
      )}
      <div role="alert">{error}</div>
      <button className="primary" disabled={busy} onClick={() => change(draft)}>
        {busy ? "正在处理" : "应用内容"}
      </button>
    </div>
  );
}
export function Library({
  state: s,
  custom,
  commit,
  bookmarks,
  save,
  history,
  mode,
}) {
  const [tab, select] = useState(
    mode === "styles" ? "风格" : mode === "history" ? "历史" : "收藏",
  );
  const [family, familySet] = useState("全部");
  const [sources, set] = useState({});
  const [seen, view] = useState(null);
  const [limit, more] = useState(12);
  const past = [
    ...new Map(
      history
        .slice()
        .reverse()
        .map((x) => [signature(x.current), x.current]),
    ).values(),
  ];
  const list =
    tab === "风格"
      ? presets.filter((v) => family === "全部" || v.family === family)
      : tab === "收藏"
        ? bookmarks
        : past;
  const chosen = keys.reduce(
    (acc, k) => ({ ...acc, [k]: bookmarks[sources[k]]?.[k] ?? s.current[k] }),
    { ...s.current },
  );
  const base = s.current,
    type = s.type;
  const example = seen ? merge(s, seen) : chosen;
  const button = (x, fn, selected) => (
    <button key={x} aria-pressed={selected} onClick={fn}>
      {x}
    </button>
  );
  const pick = (v) => commit(apply(s, v));
  return (
    <div className="library">
      {mode === "styles" ? (
        <div className="segments">
          {["全部", ...new Set(presets.map((v) => v.family))].map((x) =>
            button(x, () => familySet(x), x === family),
          )}
        </div>
      ) : (
        <div className="segments">
          {["收藏", "历史", "组合设计", "偏好记录"].map((x) =>
            button(
              x,
              () => {
                select(x);
                view(null);
              },
              x === tab,
            ),
          )}
        </div>
      )}
      {seen || (tab === "组合设计" && bookmarks.length > 0) ? (
        <div className="comparison">
          <div className="duo">
            <div>
              <b>当前版本</b>
              <Page {...{ type, custom }} theme={base} />
            </div>
            <div>
              <b>{seen ? "应用后" : "组合预览"}</b>
              <Page {...{ type, custom }} theme={example} />
            </div>
          </div>
          <Difference type={type} base={base} v={example} />
          {seen ? (
            <button onClick={() => view(null)}>
              <ArrowLeft />
              返回列表
            </button>
          ) : (
            <div className="mixer">
              {keys.map((k) => (
                <label key={k}>
                  {title(k)}
                  {s.locks.includes(k) && " · 已锁定"}
                  <select
                    aria-label={"组合" + title(k)}
                    value={sources[k] ?? ""}
                    disabled={s.locks.includes(k)}
                    onChange={(e) => set({ ...sources, [k]: e.target.value })}
                  >
                    <option value="">当前 · {label(type, base, k)}</option>
                    {bookmarks.map((v, i) => (
                      <option key={i} value={i}>
                        #{i + 1} {v.name} · {label(type, v, k)}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
          <button className="primary" onClick={() => pick(example)}>
            应用{seen ? "此方案" : "组合"}
          </button>
        </div>
      ) : tab === "偏好记录" ? (
        <div className="records">
          <p>
            根据本次选择统计。单项选择权重更高，跳过、换批和锁定的维度不计票。
          </p>
          {learnings(s).map((x) => (
            <div key={x.k}>
              {x.text}
              <meter value={x.weight} max={Math.max(4, x.weight)} />
            </div>
          ))}
          {learnings(s).length === 0 && <p>做出第一次选择后即可查看。</p>}
        </div>
      ) : (
        <>
          <p>
            {tab === "历史"
              ? "选择一个曾用版本，与当前版本并排对比。"
              : tab === "风格"
                ? "应用风格会保留锁定项。"
                : "收藏保存在此浏览器，按网站类型分类。可在组合设计中按编号取用。"}
          </p>
          {!list.length && (
            <p className="empty">点击方案右上角的书签，保存喜欢的设计。</p>
          )}
          <div className="shelf">
            {list.slice(0, limit).map((v, i) => (
              <div key={signature(v)}>
                <button className="thumb" onClick={() => view(v)}>
                  <Page type={type} custom={custom} theme={v} />
                </button>
                <div className="row">
                  <b>
                    #{i + 1} {v.name} · {label(type, v, "layout")}
                  </b>
                  <button
                    aria-label={
                      (tab === "收藏" ? "移除" : "收藏") + "第" + (i + 1) + "版"
                    }
                    onClick={() => save(v)}
                  >
                    {tab === "收藏" ? (
                      <Trash2 />
                    ) : (
                      <Bookmark
                        fill={
                          bookmarks.some((b) => signature(b) === signature(v))
                            ? "currentColor"
                            : "none"
                        }
                      />
                    )}
                  </button>
                </div>
                <div className="row">
                  <button onClick={() => view(v)}>对比</button>
                  <button onClick={() => pick(v)}>
                    应用
                    <ArrowRight />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {limit < list.length && (
            <button className="more" onClick={() => more(limit + 12)}>
              查看更多
            </button>
          )}
        </>
      )}
    </div>
  );
}
