import React from "react";
import {
  ArrowUpRight,
  Aperture,
  Layers,
  ChartColumn,
  ShoppingBag,
  BookOpen,
  Box,
  Activity,
  Users,
  Menu,
  Compass,
  Star,
  Heart,
} from "lucide-react";
import { cssVars, changes } from "./model";
import { layouts } from "./layouts";
import { samples, essay } from "./content";
import Visual, { Chart } from "./Visual";
import Wire from "./Wire";
import "./preview.css";

export const content = (type, custom = {}) => ({
  ...samples[type],
  ...Object.fromEntries(Object.entries(custom).filter(([, val]) => val)),
});
function Mark({ v, i, type, brand }) {
  if (v.icon === "none") return null;
  const Icon = brand
    ? [Aperture, Layers, ChartColumn, ShoppingBag, BookOpen][type]
    : [Box, Users, Activity, Compass, Star, Heart][i];
  return (
    <span className="pMark">
      {v.icon === "solid" ? (
        <img
          alt=""
          src={"/art/" + ["puff", "cube", "sphere"][i % 3] + ".webp"}
        />
      ) : (
        <Icon />
      )}
    </span>
  );
}
function Special({ kind }) {
  if (kind === "table")
    return (
      <table>
        <thead>
          <tr>
            {["来源渠道", "访问量", "增长率", "转化率"].map((n) => (
              <th key={n}>{n}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {["自然搜索", "直接访问", "社交媒体", "广告投放", "邮件推荐"].map(
            (n, i) => (
              <tr key={n}>
                <td>{n}</td>
                <td>{[9362, 8217, 6022, 5318, 3721][i]}</td>
                <td>+{13 - i}.2%</td>
                <td>{8 - i}.1%</td>
              </tr>
            ),
          )}
        </tbody>
      </table>
    );
  if (["reader", "news", "tree"].includes(kind))
    return (
      <div className="pEssay">
        {essay.map((x, i) => (
          <p key={i}>{x}</p>
        ))}
      </div>
    );
  return null;
}
function Collection({ v, type, kind, data }) {
  if (["reader", "news", "tree", "table"].includes(kind))
    return <Special kind={kind} />;
  const timeline = kind === "timeline" && type === 2;
  const items = timeline
    ? [
        ["14:32", "完成数据备份"],
        ["13:20", "新增 24 位成员"],
        ["12:18", "每日访问报告已生成"],
        ["10:20", "完成系统更新"],
      ]
    : kind === "map"
      ? [
          ["华东", "46%"],
          ["华南", "32%"],
          ["华北", "22%"],
        ]
      : data.items;
  const many = [
    "matrix",
    "filter",
    "masonry",
    "list",
    "strip",
    "timeline",
    "garden",
    "free",
  ].includes(kind);
  return items.slice(0, many ? 6 : 3).map(([name, value, image], i) => {
    const photo =
      image &&
      (v.card === "photo" ||
        ([1, 3, 4].includes(type) &&
          !["timeline", "list", "garden"].includes(kind)));
    return (
      <div className="pCard" key={name} tabIndex={-1}>
        {photo && (
          <img className="pThumb" alt="" src={"/art/" + image + ".webp"} />
        )}
        {!photo && <Mark v={v} type={type} i={i} />}
        <div className="pMeta">
          <b>{name}</b>
          <span>{value}</span>
        </div>
        {type === 2 && !timeline && <span className="pTrend">↗ {i + 2}%</span>}
        {kind === "garden" && (
          <span>#{["色彩", "建筑", "生活", "书单", "远行", "自然"][i]}　↗</span>
        )}
      </div>
    );
  });
}

const designClasses = (v) =>
  [
    "art",
    "surface",
    "nav",
    "button",
    "card",
    "icon",
    "depth",
    "texture",
    "pattern",
    "light",
    "backdrop",
    "align",
    "font",
    "motion",
    "coverage",
    "weight",
  ]
    .map((k) => k + "-" + v[k])
    .join(" ");
export function Components({ theme: v, type }) {
  return (
    <div className="screen examples">
      <div className={"design " + designClasses(v)} style={cssVars(v)}>
        <div className="pCard" tabIndex={0}>
          {v.card === "photo" && (
            <img alt="" className="pThumb" src="/art/lake.webp" />
          )}
          <Mark v={v} type={type} i={0} />
          <div className="pMeta">
            <b>设计示例</b>
            <span>卡片与图标</span>
          </div>
        </div>
        <span className="pButton" tabIndex={0}>
          <span>主要操作</span>
          <ArrowUpRight />
        </span>
        <div className="sampleInput">输入内容</div>
      </div>
    </div>
  );
}
export default function Page({
  type,
  theme: v,
  custom,
  device = "desktop",
  compare,
  wire,
  play = false,
}) {
  if (wire) return <Wire type={type} theme={v} />;
  const data = content(type, custom);
  const diff = compare ? changes(compare, v) : [];
  const mark = (...fields) =>
    fields.some((k) => diff.includes(k)) ? " modified" : "";
  const { kind } = layouts[type][v.layout];
  const classes = designClasses(v);
  const image = custom?.upload ? (
    <img src={custom.upload} alt="自选主视觉" />
  ) : (
    <Visual v={v} data={data} kind={kind} />
  );
  return (
    <div className={"screen " + device + (play ? " playback" : "")}>
      <div
        className={
          "design site" +
          type +
          " " +
          classes +
          " kind-" +
          kind +
          (custom?.upload ? " hasUpload" : "")
        }
        style={{ ...cssVars(v), "--strength": v.amount / 4 }}
      >
        <div className="pBackdrop" />
        <div className="pPattern" />
        <div className="pTexture" />
        <div className="pOrnament">
          {
            { star: "✦", arrow: "↗", flower: "✿", draw: "〰", shape: "◒" }[
              v.ornament
            ]
          }
        </div>
        <div className={"pNav" + mark("nav", "icon")}>
          <div className="pBrand">
            <Mark v={v} type={type} i={0} brand />
            <b>{data.brand}</b>
          </div>
          <div className="pLinks">
            {data.nav.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
          <span className="pMenu">
            {type === 3 ? <ShoppingBag /> : <Menu />}
          </span>
        </div>
        <div className={"pMain" + mark("layout")}>
          <div
            className={
              "pIntro" +
              mark(
                "font",
                "size",
                "weight",
                "tracking",
                "width",
                "leading",
                "align",
                "hierarchy",
                "pairing",
              )
            }
          >
            <div className="pTag">{data.tag}</div>
            <div className={"pTitle" + (data.title.length > 10 ? " long" : "")}>
              {data.title}
            </div>
            <div className={"pLine" + (data.line.length > 25 ? " long" : "")}>
              {data.line}
            </div>
            <span
              tabIndex={-1}
              className={"pButton" + mark("button", "accent", "motion")}
            >
              <span>{data.cta}</span>
              <ArrowUpRight />
            </span>
          </div>
          <div className={"pVisual" + mark("art", "depth", "light")}>
            {image}
            {type === 2 &&
              v.art !== "screen" &&
              !custom?.upload &&
              !["table", "matrix", "monitor", "workbench", "map"].includes(
                kind,
              ) && (
                <div className="dataOverlay">
                  <Chart kind={kind} />
                </div>
              )}
          </div>
          {[
            "filter",
            "tree",
            "story",
            "magazine",
            "editorial",
            "workbench",
            "monitor",
            "map",
            "overview",
          ].includes(kind) && (
            <div className="pAside">
              {kind === "filter" ? (
                <>
                  全部分类
                  <br />○ 新品
                  <br />○ 家居
                  <br />○ 数码
                  <hr />
                  价格区间
                  <br />¥ 0 – 2,500
                </>
              ) : kind === "tree" ? (
                <>
                  目录
                  <br />⌄ 设计随笔
                  <br />
                  　形状与秩序
                  <br />
                  　色彩笔记
                  <br />› 影像档案
                </>
              ) : kind === "story" ? (
                <>
                  加入 2,400+ 家创意团队
                  <br />
                  <b>Luma　Form　Aster</b>
                </>
              ) : kind === "workbench" ? (
                <>
                  <i className="pDonut" />
                  渠道分布
                </>
              ) : kind === "monitor" ? (
                <>
                  ● 系统在线 · 99.98%
                  <Chart kind={kind} />
                </>
              ) : kind === "overview" ? (
                <>
                  本周概览
                  <br />
                  <b>+18.4%</b>
                  <br />
                  较上周
                </>
              ) : kind === "map" ? (
                <Chart kind="map" />
              ) : type === 3 ? (
                <>
                  本期选物
                  <br />
                  从材料与触感出发，寻找生活里的长久陪伴。
                </>
              ) : (
                <>
                  摄影手记
                  <br />
                  沿着海岸线，追逐黄昏前的最后一束光。
                </>
              )}
            </div>
          )}
          <div
            className={
              "pCollection" +
              mark("surface", "card", "radius", "space", "harmony", "coverage")
            }
          >
            <Collection {...{ type, v, kind, data }} />
          </div>
        </div>
      </div>
    </div>
  );
}
