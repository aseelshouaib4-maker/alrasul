"use client";

import "./about-us.css";
import { useRef } from "react";
import { aboutUs } from "@/lib/aboutUs";
import type { Locale } from "@/lib/content";
import { SiteProvider, useSite } from "../SiteContext";
import { useReveals } from "../motion";
import { Curtain } from "../about/parts";
import Header from "../Header";
import Footer from "../Footer";
import Hem from "../Hem";
import Banner from "./Banner";
import Who from "./Who";
import Purpose from "./Purpose";
import Numbers from "./Numbers";
import HeartRoom from "./HeartRoom";
import Recognitions from "./Recognitions";
import Checks from "./Checks";

/** The page's copy in its language. */
export const useCopy = () => aboutUs[useSite().locale];

function Body() {
  const root = useRef<HTMLElement>(null);
  const { ready } = useSite();
  useReveals(root, ready);
  return (
    <>
      <main ref={root} className="au" id="top">
        <Banner />
        {/* As on the homepage: the page rises over the opening photo, led by the hem. */}
        <div className="sheet au-sheet">
          <Hem />
          <Who />
          <Purpose />
          <Numbers />
          <HeartRoom />
          <Recognitions />
          <Checks />
        </div>
      </main>
      <Footer />
    </>
  );
}

/**
 * About us, one page. The hospital's own photos lead it: one strong picture or
 * one very large phrase to a screen, and each section moves in its own way.
 */
export default function AboutUs({ locale }: { locale: Locale }) {
  return (
    <SiteProvider locale={locale}>
      <Curtain />
      <Header current="/about" />
      <Body />
    </SiteProvider>
  );
}
