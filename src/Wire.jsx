import React from "react";
import {
  ArrowRight,
  Box,
  Layers,
  Zap,
  Aperture,
  Menu,
  ChartColumn,
  ShoppingBag,
} from "lucide-react";
import { cssVars } from "./model";
import "./page.css";
const art = ["puff", "cube", "sphere"];
export default function Wire({ type, theme }) {
  const Logo = [Aperture, Layers, ChartColumn, ShoppingBag, Box][type];
  return (
    <div
      className={"mock wire t" + type}
      style={cssVars(theme)}
      aria-hidden="true"
    >
      <div className="bar">
        <div className="word">
          <Logo />
          <i />
        </div>
        <div className="links">
          <i />
          <i />
          <i />
        </div>
        <div className="menu">
          <Menu />
        </div>
      </div>
      <div className="intro">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="cta">
        <ArrowRight />
      </div>
      <div className="artwork">
        {art.map((a) => (
          <img key={a} alt="" src={"/art/" + a + ".webp"} className={a} />
        ))}
        <div className="chart">
          {[35, 55, 45, 67, 54, 78, 63, 95, 78, 100].map((h, i) => (
            <i key={i} style={{ height: h + "%" }} />
          ))}
        </div>
      </div>
      {[Box, Layers, Zap].map((Icon, i) => (
        <div key={i} className={"feature f" + i}>
          <div className="pic">
            <Icon />
            <img src={"/art/" + art[i] + ".webp"} alt="" />
          </div>
          <div>
            <i />
            <i />
          </div>
        </div>
      ))}
    </div>
  );
}
