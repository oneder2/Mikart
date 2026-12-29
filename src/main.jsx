import { Explore, Adjust, Library, Edit, Zoom, names, Devices } from "./Studio";
import { sources, download, template } from "./export";
import { signature, learnings, skip, stages } from "./model";

import { useHints, Hint } from "./Hint";
import Drafting from "./Drafting";
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleHelp,
  Copy,
  Download,
  Expand,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Maximize2,
  PanelsTopLeft,
  ChevronRight,
} from "lucide-react";
import Page, { Components } from "./Page";
import { types, icons, start, next } from "./model";

import "./style.css";
import "./studio.css";
import "./rail.css";
import "./guidance.css";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let context;
function tone(hz = 510, delay = 0, gain = 0.04) {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume();
    const o = context.createOscillator(),
      g = context.createGain(),
      t = context.currentTime + delay;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(hz * 1.28, t + 0.068);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(context.destination);
    o.start(t);
    o.stop(t + 0.16);
  } catch {}
}
function Modal({ children, title, close }) {
  const ref = useRef();
  useEffect(() => {
    const m = ref.current;
    m.showModal();
    return () => m.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
function header(step, sound, toggle, help) {
  return (
    <header>
      <div className="brand">
        <img src="/mark.svg" alt="" />
        Mikart
      </div>
      {step !== 1 && (
        <nav aria-label="设计步骤">
          {["选择类型", "探索风格", "生成方案"].map((x, i) => (
            <React.Fragment key={x}>
              {i > 0 && <em className={i <= step ? "on" : ""} />}
              <span
                className={step >= i ? "on" : ""}
                aria-current={step === i ? "step" : undefined}
              >
                <b>{step > i ? <Check size={15} strokeWidth={3} /> : i + 1}</b>
                {x}
              </span>
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="tools">
        <button
          className="icon"
          aria-label={sound ? "关闭音效" : "开启音效"}
          title={sound ? "关闭音效" : "开启音效"}
          onClick={toggle}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button
          className="icon"
          title="使用帮助"
          aria-label="使用帮助"
          onClick={help}
        >
          <CircleHelp />
        </button>
      </div>
    </header>
  );
}
function Setup({ type, choose, begin, zoom, theme, custom }) {
  const [wire, setWire] = useState(false);
  return (
    <main className="setup">
      <h1>选出你喜欢的网页风格</h1>
      <p className="primer">
        先选网站类型，再对比样式。满意后可导出设计规范和网页模板。
      </p>
      <div className="stage">
        <div className="outline">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="browser">
          <div className="chrome">
            <div>
              <i />
              <i />
              <i />
            </div>
            <span aria-live="polite">
              {types[type]} · {wire ? "结构" : "样式"}预览
            </span>
            <div className="previewTools">
              <button
                aria-label={wire ? "查看样式" : "查看结构"}
                title={wire ? "查看样式" : "查看结构"}
                aria-pressed={wire}
                onClick={() => setWire(!wire)}
              >
                <PanelsTopLeft />
              </button>
              <button aria-label="放大预览" onClick={() => zoom(wire)}>
                <Expand />
              </button>
            </div>
          </div>
          <div className="startPreview" key={type + "-" + wire}>
            <Page type={type} theme={theme} wire={wire} custom={custom} />
          </div>
        </div>
        <svg viewBox="0 0 52 56" className="pointer" aria-hidden="true">
          <path
            d="M5 6 Q4 1 10 4 L47 29 Q52 34 45 35 L29 36 20 51 Q16 55 14 48 Z"
            stroke="white"
            strokeWidth="4"
            strokeLinejoin="round"
            fill="#242424"
          />
        </svg>
      </div>
      <div className="kinds" aria-label="产品类型">
        {types.map((name, i) => (
          <button
            key={name}
            aria-pressed={i === type}
            onClick={() => choose(i)}
          >
            <img src={"/art/" + icons[i] + ".webp"} alt="" />
            {name}
            {i === type && (
              <b>
                <Check size={14} strokeWidth={3.6} />
              </b>
            )}
          </button>
        ))}
      </div>
      <button className="primary begin" onClick={begin}>
        开始探索
        <ArrowRight size={22} />
      </button>
    </main>
  );
}
function Result({ state, type, custom, back, reset, zoom }) {
  const v = state.current;
  const { report, profile, colors, files } = sources(state, custom);
  const [device, setDevice] = useState("desktop");
  const [tab, setTab] = useState(0),
    [notice, notify] = useState(""),
    [loading, wait] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(files[tab]);
      notify("已复制");
    } catch {
      document.querySelector("textarea").select();
      notify("已选中，请手动复制");
    }
    setTimeout(() => notify(""), 1750);
  }
  return (
    <main className="result">
      <h1>你的风格方案已就绪</h1>
      <div className="report">
        <div>
          <Devices {...{ device, setDevice }} />
          <button
            className={"finalPreview " + device}
            aria-label="放大最终方案"
            onClick={zoom}
          >
            <Page {...{ type, custom, device }} theme={v} />
            <Maximize2 />
          </button>
          <div className="row">
            <h2>
              {types[type]} · {v.name}
            </h2>
            <span className="swatches">
              {[
                colors.bg,
                colors.ink,
                colors.primary,
                colors.second,
                colors.third,
              ].map((x, i) => (
                <i key={i} title={x} style={{ background: x }} />
              ))}
            </span>
          </div>
          <p className="profile">{profile}</p>
          <details>
            <summary>
              组件示例
              <ChevronRight />
            </summary>
            <Components theme={v} type={type} />
            <p>悬停或按下按钮和卡片，查看动效。</p>
          </details>
          {learnings(state).length > 0 && (
            <details>
              <summary>
                本次选择偏好
                <ChevronRight />
              </summary>
              <p>
                {learnings(state)
                  .map((x) => x.text)
                  .join("，")}
              </p>
            </details>
          )}
          {report.map(([k, n, d]) => (
            <details key={k}>
              <summary>
                <span>{k}</span>
                {n}
                <ChevronRight size={16} />
              </summary>
              <p>{d}</p>
            </details>
          ))}
        </div>
        <div className="exports">
          <h2>带走你的设计</h2>
          <div className="tabs">
            {["提示词", "CSS", "JSON", "Tailwind"].map((x, i) => (
              <button
                key={x}
                aria-pressed={tab === i}
                onClick={() => setTab(i)}
              >
                {x}
              </button>
            ))}
          </div>
          <textarea aria-label="设计内容" value={files[tab]} readOnly />
          <div className="row">
            <button onClick={copy}>
              <Copy />
              {notice || "复制"}
            </button>
            <button
              onClick={() =>
                download(
                  ["prompt.txt", "globals.css", "tokens.json", "theme.css"][
                    tab
                  ],
                  files[tab],
                )
              }
            >
              <Download />
              保存文件
            </button>
          </div>
          <button
            className="primary"
            disabled={loading}
            onClick={() => {
              wait(true);
              template()
                .catch(() => notify("资源加载失败，请重试"))
                .finally(() => wait(false));
            }}
          >
            <Download />
            {loading ? "正在打包" : "下载 HTML 模板"}
          </button>
        </div>
      </div>
      <div className="actions">
        <button onClick={back}>
          <ArrowLeft />
          继续调整
        </button>
        <button onClick={reset}>
          <RotateCcw />
          重新开始
        </button>
      </div>
    </main>
  );
}
function App() {
  const [step, show] = useState(0),
    [type, setType] = useState(0),
    [history, setHistory] = useState(() => [start()]),
    [sound, setSound] = useState(true),
    [modal, open] = useState(null),
    [busy, setBusy] = useState(""),
    [origin, setOrigin] = useState({});
  const state = history.at(-1);
  const tips = useHints();
  const [custom, change] = useState({});
  const [shelf, store] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mikart.shelf.1")) || {};
    } catch {
      return {};
    }
  });
  const [notice, warn] = useState("");
  const noticeTimer = useRef();
  function toast(text) {
    warn(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => warn(""), 1900);
  }
  const bookmarks = shelf[type] || [];
  function save(v) {
    tips.note("save");
    const key = signature(v);
    const existing = bookmarks.some((b) => signature(b) === key);
    const updated = {
      ...shelf,
      [type]: existing
        ? bookmarks.filter((b) => signature(b) !== key)
        : [...bookmarks, v],
    };
    store(updated);
    try {
      localStorage.setItem("mikart.shelf.1", JSON.stringify(updated));
      toast(existing ? "已移除收藏" : "已收藏");
    } catch {
      toast("浏览器存储不可用，收藏仅本次有效");
    }
  }
  function commit(s, keep = false, action = "adjust") {
    if (busy) return;
    if (s !== state) {
      tips.note(action);
      feedback(s);
      setHistory((h) => [...h, s]);
    }
    if (!keep) move(1);
    setOrigin({});
  }

  const play = (...args) => {
    if (sound) tone(...args);
  };
  function feedback(target, delay = 0) {
    const stageOf = (k) => stages.findIndex(([, keys]) => keys.includes(k));
    const stage = stageOf(target.field);
    const group = stages[stage][1];
    const pitch =
      [370, 510, 690][stage] +
      Math.round((90 * group.indexOf(target.field)) / group.length);
    if (stage !== stageOf(state.field)) {
      play(pitch * 0.67, delay, 0.026);
      play(pitch, delay + 0.08, 0.042);
      play(pitch * 1.34, delay + 0.17, 0.027);
    } else if (state.field !== target.field) {
      play(pitch, delay, 0.031);
    } else play(342, 0, 0.025);
  }
  function choose(i) {
    if (busy) return;
    setType(i);
    setHistory([start(i)]);
    change({});
    play(400 + 75 * i);
  }
  function move(n) {
    if (n !== 1) tips.note("leave");
    show(n);
    setBusy("");
    open(null);
    window.scrollTo(0, 0);
  }
  // Animate the real first choice from the last on-screen preview rect.
  const sourceRect = useRef(null);
  useLayoutEffect(() => {
    const from = sourceRect.current;
    if (step !== 1 || !from) return;
    sourceRect.current = null;
    const to = document.querySelector(".retained .pick");
    if (!to) return;
    to.focus({ preventScroll: true, focusVisible: false });
    if (reduced() || !to.animate) return;
    const grid = to.closest(".grid");
    grid.classList.add("arriving");
    const rect = to.getBoundingClientRect();
    const motion = to.animate(
      [
        {
          transformOrigin: "0 0",
          transform:
            "translate(" +
            (from.left - rect.left) +
            "px," +
            (from.top - rect.top) +
            "px) scale(" +
            from.width / rect.width +
            "," +
            from.height / rect.height +
            ")",
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 520, easing: "cubic-bezier(.2,.76,.18,1)" },
    );
    // The grid is keyed by topic and round. Leave its entrance class in
    // place until replacement so the normal deal animation cannot replay.
    return () => {
      motion.cancel();
      grid.classList.remove("arriving");
    };
  }, [step]);
  function begin() {
    if (busy) return;
    tips.note("begin");
    sourceRect.current = document
      .querySelector(".startPreview")
      ?.getBoundingClientRect();
    play(420);
    play(690, 0.15);
    setOrigin({});
    move(1);
  }
  function pick(v, i) {
    if (busy) return;
    open(null);
    const target = next(state, v, custom.upload ? ["art"] : []);
    if (v) play(315, 0, 0.02);
    feedback(target, v && !reduced() ? 0.18 : 0);
    setBusy(v ? String(i) : "shuffle");
    setTimeout(
      () => {
        setOrigin(
          v
            ? {
                "--from-x": i % 2 ? ".5" : "-.5",
                "--from-y": i < 2 ? "-.5" : ".5",
              }
            : {},
        );
        setHistory([...history, target]);
        tips.note(!v ? "shuffle" : v === state.current ? "stay" : "choose");
        setBusy("");
        window.scrollTo(0, 0);
      },
      reduced() ? 0 : 245,
    );
  }
  function undo() {
    if (busy) return;
    if (history.length > 1) {
      tips.note("undo");
      feedback(history.at(-2));
      setHistory(history.slice(0, -1));
    } else {
      play(340);
      move(0);
    }
    setOrigin({});
  }
  function finish() {
    if (busy) return;
    play(470);
    play(690, 0.1);
    play(940, 0.2);
    setBusy(String(state.choices.indexOf(state.current)));
    setTimeout(() => move(2), reduced() ? 0 : 380);
  }
  useEffect(() => {
    function key(e) {
      if (modal !== null || busy || e.altKey || e.metaKey || e.ctrlKey) return;
      if (step === 0) {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          choose((type + (e.key === "ArrowLeft" ? 4 : 1)) % 5);
        }
        if (
          e.key === "Enter" &&
          (e.target === document.body || e.target.closest(".kinds"))
        ) {
          e.preventDefault();
          begin();
        }
      }
      if (step === 1) {
        if (
          /^[1234]$/.test(e.key) &&
          state.choices.length > 1 &&
          state.choices[+e.key - 1]
        )
          pick(state.choices[+e.key - 1], +e.key - 1);
        if (e.key === "Escape") tips.hint ? tips.clear() : undo();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const close = () => {
    if (step === 1 && typeof modal === "number") tips.note("compare");
    open(null);
    play(314);
  };
  const zoom = (i) => {
    if (!busy) {
      if (typeof i === "string") tips.note("tools");
      else tips.clear();
      open(i);
      play(618);
    }
  };
  const help = modal === "help";
  const masthead = header(
    step,
    sound,
    () => {
      if (!sound) tone();
      setSound(!sound);
    },
    () => zoom("help"),
  );
  return (
    <div className={"app step" + step} aria-busy={!!busy}>
      {step !== 1 && <Drafting step={step} />}
      {step !== 1 && masthead}
      {step === 0 ? (
        <Setup
          theme={state.current}
          {...{ type, choose, begin, custom }}
          zoom={(wire) => zoom(wire ? -2 : -1)}
        />
      ) : step === 1 ? (
        <Explore
          masthead={masthead}
          {...{
            state,
            type,
            pick,
            undo,
            finish,
            zoom,
            busy,
            origin,
            canUndo: history.length > 1,
            open: zoom,
            commit,
            custom,
            bookmarks,
            save,
          }}
        />
      ) : (
        <Result
          {...{ state, type, custom }}
          zoom={() => zoom(-1)}
          back={() => {
            play(400);
            move(1);
          }}
          reset={() => {
            play(372);
            setHistory([start(type)]);
            change({});
            move(0);
          }}
        />
      )}

      {step === 1 && !busy && modal === null && tips.hint && (
        <Hint tips={tips} open={zoom} finish={finish} />
      )}
      {notice && modal === null && (
        <span role="status" className="toast">
          {notice}
        </span>
      )}
      {modal !== null && (
        <Modal
          title={
            help
              ? "怎么玩？"
              : names[modal] ||
                types[type] +
                  " · " +
                  [
                    modal === -2 ? "结构预览" : "样式预览",
                    "风格预览",
                    "最终方案",
                  ][step]
          }
          close={close}
        >
          {notice && (
            <span role="status" className="toast">
              {notice}
            </span>
          )}
          {help ? (
            <div className="help">
              <h3>选择网站类型</h3>
              <p>
                点选类型或用左右方向键切换。在探索页点笔形图标，可以替换文案并上传本地图片。
              </p>
              <h3>比较与选择</h3>
              <p>
                每轮保留当前版本和三个候选。点击预览或按数字键 1–4 选择，按 Esc
                返回。手机上滑动切换候选，放大后可用左右方向键切换方案，也可以切换设备、重播和对比。
              </p>
              <h3>设计进度</h3>
              <p>
                每进入一个阶段，图纸会增加一层。点阶段图标可切换阶段，点刻度可跳到对应选项。进度表示探索位置，随时可以定稿。
              </p>
              <h3>调整与锁定</h3>
              <p>
                点滑杆图标，点击维度名称开始单项对比，点箭头直接指定数值。锁定后，选择、换批和组合都会保留它。换一批只更换同一主题，新方向回到整体风格。
              </p>
              <h3>组合与定稿</h3>
              <p>
                点书签收藏喜欢的方案，在收藏与历史中组合设计。满意后随时导出，历史与上传内容只在本次会话中保留。
              </p>
            </div>
          ) : modal === "adjust" ? (
            <Adjust {...{ state, commit, custom }} />
          ) : modal === "edit" ? (
            <Edit
              {...{ custom, type }}
              change={(value) => {
                change(value);
                if (value.upload && state.field === "art") commit(skip(state));
                close();
              }}
            />
          ) : typeof modal === "string" ? (
            <Library
              mode={modal}
              {...{ state, commit, history, custom, save, bookmarks }}
            />
          ) : step === 0 ? (
            <Page
              type={type}
              theme={state.current}
              wire={modal === -2}
              custom={custom}
            />
          ) : (
            <Zoom switchTo={zoom} index={modal} {...{ state, custom, pick }} />
          )}
        </Modal>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
