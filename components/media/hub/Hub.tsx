"use client";

import { News } from "./News";
import { Podcasts } from "./Podcasts";
import { Reads } from "./Reads";
import { Research } from "./Research";
import { Topics } from "./Topics";
import { Videos } from "./Videos";
import "./hub.css";

export type Looks = { research: "stack" | "journal"; reads: "list" | "pairs" };
/** Two sections still have two looks to choose from; ?research=journal and ?reads=pairs show the other look until then. */
export const LOOKS: Looks = { research: "stack", reads: "list" };

/** The Media page (site map: Media): news, articles, blogs and leaflets, videos, podcasts, health topics. */
export default function Hub({ looks = LOOKS }: { looks?: Looks }) {
  return (
    <div className="mh">
      <News index="01" />
      <Research index="02" look={looks.research} />
      <Reads index="03" look={looks.reads} />
      <Videos index="04" />
      <Podcasts index="05" />
      <Topics index="06" />
    </div>
  );
}
