"use client";

import { News } from "./News";
import { Podcasts } from "./Podcasts";
import { Reads } from "./Reads";
import { Research } from "./Research";
import { Topics } from "./Topics";
import { Videos } from "./Videos";
import "./hub.css";

/** The Media page (site map: Media): news, articles, blogs and leaflets, videos, podcasts, health topics. */
export default function Hub() {
  return (
    <div className="mh">
      <News index="01" />
      <Research index="02" />
      <Reads index="03" />
      <Videos index="04" />
      <Podcasts index="05" />
      <Topics index="06" />
    </div>
  );
}
