"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Hero from "@/components/scroll/Hero";
import { useScroll } from "@/components/scroll/SmoothScroll";
import { EVENTS } from "@/content/events";
import { LANDMARKS, PATHWAY_STOPS, REALM_MAP } from "@/content/realm-map";
import { notifyRealmCamera, realmActions, realmCamera, realmStore, useRealm, type RealmStage } from "./realm-store";
import EventNavigation from "./EventNavigation";
import { playSfx, realmAudio } from "@/components/sound/realm-audio";
import EventDetailsPanel from "./EventDetailsPanel";
import { AtmosphericEffects, CompassRose, MapOrnaments, MobileRealmNav, RealmProgressIndicator, RealmWorld } from "./RealmMap";
import { preloadRealmRegion } from "./TiledRealmLayer";

gsap.registerPlugin(ScrollTrigger);

const MapLife = dynamic(() => import("./MapLife"), { ssr: false });
const DESKTOP_MAP = "(min-width: 1024px)";
const isDesktopMap = () => window.matchMedia(DESKTOP_MAP).matches;
const subscribeDesktopMap = (notify: () => void) => {
  const viewport = window.matchMedia(DESKTOP_MAP);
  viewport.addEventListener("change", notify);
  return () => viewport.removeEventListener("change", notify);
};
const serverDesktopMap = () => false;

/** Scroll length of the pinned experience, in % of the viewport height. Tune pacing here. */
export const REALM_SCROLL = { desktop: 1050, mobile: 760 } as const;

/** Master timeline segments (timeline time = % of the scroll). */
const T = { fade: 0, map: 15, panels: 22, travel: 28, finale: 92, end: 100 } as const;
const SEG = (T.finale - T.travel) / EVENTS.length;
const ARRIVE = 0.55; // share of each event's segment spent travelling; the rest is the stay

const RATIO = REALM_MAP.width / REALM_MAP.height;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Through the clouds. The camera rises from the hero into the cloud layer, the screen turns
 * white-grey, and the clouds part over the map. Underneath, the map opens close on its own castle
 * at the same spot on screen as the hero's (this point on the photo, as a fraction of the photo
 * frame) before pulling back to the whole realm.
 */
const HERO_CASTLE = { x: 0.635, y: 0.31 } as const;
const MAP_CASTLE = LANDMARKS.castle;
const CUT = { push: 1.6, rise: 10, zDesktop: 2.2, zMobile: 1.8, at: T.fade + 7.5 } as const;

/** Which way (x, y) each cloud of the pass flies off as the camera goes through it. */
const PASS_CLOUDS = [[-1, -0.45], [1, 0.35], [-0.7, 0.85], [0.85, -0.6], [-1, 0.3], [0.9, 0.75]] as const;

/**
 * Hero → through the clouds → map → ten locations → finale, all driven by one scrubbed, pinned
 * GSAP timeline, so scrolling up reverses everything. Clicking an event scrolls to its
 * point on the timeline, which keeps scroll, camera and selection in sync.
 */
export default function CinematicRealmExperience() {
  const root = useRef<HTMLElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const enteredOnce = useRef(false);
  const transitioning = useRealm((s) => s.transitionSlug);
  const desktopEffects = useSyncExternalStore(subscribeDesktopMap, isDesktopMap, serverDesktopMap);
  const router = useRouter();
  const { scrollTo, registerTarget } = useScroll();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    realmStore.set({ transitionSlug: null });
    const q = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const stageEl = q(".realm-stage"), world = q(".realm-world");
    const livePaths = el.querySelectorAll<SVGPathElement>(".realm-path-live, .realm-path-glow");
    const html = document.documentElement;
    const awakeTimers: number[] = [];
    const clearAwakeTimers = () => {
      while (awakeTimers.length) window.clearTimeout(awakeTimers.pop());
    };
    const triggerAwakening = () => {
      if (enteredOnce.current) return;
      enteredOnce.current = true;
      stageEl.dataset.awake = "1";
      awakeTimers.push(
        window.setTimeout(() => {
          realmStore.set({ awakened: true });
          playSfx("clockwork");
        }, 900),
      );
      awakeTimers.push(window.setTimeout(() => (stageEl.dataset.awake = "2"), 2200));
      awakeTimers.push(window.setTimeout(() => (stageEl.dataset.awake = "3"), 3800));
    };

    // ---------- Camera controller (2.5D: transforms on the world layer) ----------
    // cx / cy: where on screen (0–1) the camera's target point sits
    const cam = { u: 0.5, v: 0.5, z: 1.45, cx: 0.5, cy: 0.5 };
    let vw = stageEl.clientWidth, vh = stageEl.clientHeight;
    let layoutW = 0, layoutBucket = 0;
    let lastTransform = "";
    let lastInverseScale = "";
    let lastPath: number | undefined;
    const apply = () => {
      if (!vw || !vh) return;
      const W = Math.max(vw, vh * RATIO), H = W / RATIO;
      const s = cam.z;
      let tx = vw * cam.cx - cam.u * W * s, ty = vh * cam.cy - cam.v * H * s;
      tx = Math.min(0, Math.max(vw - W * s, tx));
      ty = Math.min(0, Math.max(vh - H * s, ty));
      const ws = W * s, hs = H * s;
      if (realmCamera.u !== cam.u || realmCamera.v !== cam.v || realmCamera.z !== s ||
          realmCamera.tx !== tx || realmCamera.ty !== ty || realmCamera.ws !== ws ||
          realmCamera.hs !== hs || realmCamera.vw !== vw || realmCamera.vh !== vh) {
        Object.assign(realmCamera, { u: cam.u, v: cam.v, z: s, tx, ty, ws, hs, vw, vh });
        notifyRealmCamera();
      }
      // Sharp *and* smooth zoom: finer 1/8-octave layout buckets keep scale(r) within ±4.4%
      // so the 5504px map renders virtually 1:1 with DOM pixels even when zoomed in closely.
      const bucket = Math.pow(2, Math.round(Math.log2(s) * 8) / 8);
      if (bucket !== layoutBucket || Math.abs(layoutW - W * bucket) > 1) {
        layoutBucket = bucket;
        layoutW = Math.round(W * bucket);
        world.style.width = `${layoutW}px`;
        world.style.height = `${Math.round(H * bucket)}px`;
        world.style.setProperty("--stroke", String(1792 / layoutW)); // 1 screen px in path units
      }
      const r = (W * s) / layoutW;
      const transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${r.toFixed(5)})`;
      const inverseScale = (1 / r).toFixed(5);
      if (lastTransform !== transform) {
        world.style.transform = lastTransform = transform;
      }
      if (lastInverseScale !== inverseScale) {
        world.style.setProperty("--inv", inverseScale); // markers keep their size
        lastInverseScale = inverseScale;
      }
    };
    const setPath = (p: number) => {
      if (lastPath === p) return;
      lastPath = p;
      livePaths.forEach((l) => (l.style.strokeDashoffset = String(1 - p)));
      realmCamera.path = p;
      realmAudio?.path(p);
    };
    // Where the hero's castle sits on screen. Read from layout offsets (not getBoundingClientRect),
    // so the push-in's own scale and the photo's slow camera drift don't skew it.
    const intro = q(".realm-intro");
    const castlePt = { x: 0, y: 0, fx: 0.5, fy: 0.3 };
    const placeCastle = () => {
      const frame = intro.querySelector<HTMLElement>(".photo-frame");
      if (!frame) return;
      castlePt.x = frame.offsetLeft + HERO_CASTLE.x * frame.offsetWidth;
      castlePt.y = frame.offsetTop + HERO_CASTLE.y * frame.offsetHeight;
      castlePt.fx = castlePt.x / Math.max(1, el.clientWidth);
      castlePt.fy = castlePt.y / Math.max(1, el.clientHeight);
      const bg = intro.querySelector<HTMLElement>("[data-l=bg]");
      if (bg) bg.style.transformOrigin = `${castlePt.x}px ${castlePt.y}px`; // the photo zooms into the castle
    };
    placeCastle();
    ScrollTrigger.addEventListener("refreshInit", placeCastle);

    const ro = new ResizeObserver(() => {
      vw = stageEl.clientWidth;
      vh = stageEl.clientHeight;
      apply();
    });
    ro.observe(stageEl);

    const viewport = () => (isDesktopMap() ? "desktop" : "mobile");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      // Simple, accessible version: static map, instant focus on click, every event reachable.
      Object.assign(cam, { z: 1, u: 0.5, v: 0.5 });
      apply();
      setPath(1);
      realmStore.set({ stage: "map", discovered: EVENTS.length });
      const unreg = registerTarget("realm-map", () => stageEl.getBoundingClientRect().top + window.scrollY);
      const io = new IntersectionObserver(
        ([e]) => {
          html.dataset.realm = e.isIntersecting ? "map" : "";
          if (e.isIntersecting) {
            realmStore.set({ awakened: true });
            stageEl.dataset.awake = "3";
          }
          realmAudio?.progress(e.isIntersecting ? 20 : 0); // valley sound above, sky over the map
        },
        { threshold: 0.5 },
      );
      io.observe(stageEl);
      realmActions.goToEvent = (i) => {
        const lm = LANDMARKS[EVENTS[i].landmark];
        preloadRealmRegion(lm.gx, lm.gy);
        Object.assign(cam, { u: lm.gx, v: lm.gy, z: REALM_MAP.eventZoom[viewport()], cy: 0.42 });
        apply();
        playSfx("chime");
        realmStore.set({ active: i, arrived: true });
      };
      realmActions.inspectZoom = (z, eventIndex) => {
        const lm = typeof eventIndex === "number" && EVENTS[eventIndex] ? LANDMARKS[EVENTS[eventIndex].landmark] : null;
        if (lm) preloadRealmRegion(lm.gx, lm.gy);
        Object.assign(cam, {
          ...(lm ? { u: lm.gx, v: lm.gy, cy: 0.42 } : {}),
          z: gsap.utils.clamp(1, REALM_MAP.maxUsableZoom[viewport()], z),
        });
        apply();
      };
      realmActions.enterEventDecree = (_i, slug) => {
        playSfx("parchment");
        router.push(`/events/${slug}`);
      };
      return () => {
        clearAwakeTimers();
        unreg();
        io.disconnect();
        ro.disconnect();
        ScrollTrigger.removeEventListener("refreshInit", placeCastle);
        html.dataset.realm = "";
      };
    }

    const mm = gsap.matchMedia();
    mm.add({ desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)" }, (ctx) => {
      const desktop = !!ctx.conditions?.desktop;
      const maxZoom = desktop ? REALM_MAP.maxUsableZoom.desktop : REALM_MAP.maxUsableZoom.mobile;
      const zoom = desktop ? REALM_MAP.eventZoom.desktop : REALM_MAP.eventZoom.mobile;
      const pathProxy = { p: 0 };
      // The map camera starts close on its castle, at the same screen point as the hero's castle.
      const cutZ = desktop ? CUT.zDesktop : CUT.zMobile;
      const cutCam = () => ({ u: MAP_CASTLE.gx, v: MAP_CASTLE.gy, z: cutZ, cx: castlePt.fx, cy: castlePt.fy });
      Object.assign(cam, cutCam());
      apply();
      setPath(0);

      let last = { stage: "", active: -2, arrived: false, discovered: -1 };
      stageEl.style.visibility = "hidden";
      const sync = (t: number) => {
        realmAudio?.progress(t);
        // the map is behind the hero until the clouds close: don't make the browser draw it before then
        stageEl.style.visibility = t < (desktop ? CUT.at - 3.5 : T.fade + 0.4) ? "hidden" : "";
        let stage: RealmStage = "hero", active = -1, arrived = false, discovered = 0;
        if (t >= T.fade + 0.5) stage = "fade";
        if (t >= T.map) stage = "map";
        if (t >= T.travel) {
          stage = "travel";
          const k = Math.min(EVENTS.length - 1, Math.floor((t - T.travel) / SEG));
          const local = (t - T.travel) / SEG - k;
          active = k;
          arrived = local >= ARRIVE;
          discovered = arrived ? k + 1 : k;
        }
        if (t >= T.finale) {
          stage = "finale";
          active = -1;
          arrived = false;
          discovered = EVENTS.length;
        }
        if (stage !== last.stage || active !== last.active || arrived !== last.arrived || discovered !== last.discovered) {
          last = { stage, active, arrived, discovered };
          realmStore.set({ stage, active, arrived, discovered, ...(active !== realmStore.get().active ? { detailsOpen: false } : {}) });
          html.dataset.realm = stage === "hero" ? "" : stage;
          if (stage === "map" || stage === "travel" || stage === "finale") triggerAwakening();
        }
      };

      // The map stays pinned for one extra screen after its story ends (HOLD, in timeline units). While it
      // holds, the About page rises over it (see .home-flow in globals.css), so it stacks on the held map.
      const HOLD = 10000 / (desktop ? REALM_SCROLL.desktop : REALM_SCROLL.mobile);
      const TOTAL = T.end + HOLD;

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => {
            // The phone scene uses 100svh, which stays stable when the browser toolbar moves.
            const height = desktop ? window.innerHeight : stageEl.clientHeight;
            return `+=${((desktop ? REALM_SCROLL.desktop : REALM_SCROLL.mobile) / 100 + 1) * height}`;
          },
          pin: true,
          // The spacer is already in the markup, so GSAP never moves the section in the DOM. Moving it
          // restarted every hero CSS animation, including the whole intro, on each refresh.
          pinSpacer: spacer.current,
          // Lenis already smooths the wheel, so keep this short; on touch (no Lenis smoothing) a
          // little more catch-up irons out finger jitter.
          scrub: desktop ? true : 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => sync(Math.min(T.end, self.progress * TOTAL)),
        },
      });
      tl.set({}, {}, TOTAL); // fix the timeline length: the story (100 units) plus the held screen

      // 1 — the camera rises from the hero into the cloud layer…
      const hl = (n: string) => el.querySelector(`.realm-intro [data-l=${n}]`);
      const mist = q(".realm-pass-mist");
      const puffs = el.querySelectorAll<HTMLElement>(".realm-pass-cloud");
      if (desktop) tl.to(hl("content"), { yPercent: -20, autoAlpha: 0, duration: 3.5, ease: "power1.in" }, T.fade + 0.5)
        .to(hl("near"), { yPercent: 45, scale: 1.35, autoAlpha: 0, duration: 5, ease: "power1.in" }, T.fade + 0.5) // clouds slip under the camera
        .to(hl("birds"), { autoAlpha: 0, duration: 3 }, T.fade + 0.5)
        .to(hl("eagles"), { autoAlpha: 0, duration: 2.5 }, T.fade + 0.5)
        // Only the castle photo moves (one image layer). Scaling the whole hero, with its dozen
        // cloud, mist and light layers, ran the browser out of graphics memory and left stale or
        // missing tiles when scrolling back. The rest of the scene fades out during the rise instead.
        .to(hl("atmos"), { autoAlpha: 0, duration: 4.5, ease: "power1.in" }, T.fade + 0.5)
        .fromTo(hl("bg"), { scale: 1, yPercent: 0 }, { scale: CUT.push, yPercent: CUT.rise, duration: CUT.at - T.fade - 0.5, ease: "sine.inOut" }, T.fade + 0.5)
        // …the screen turns white-grey, and behind it the hero is swapped for the map…
        .fromTo(mist, { autoAlpha: 0 }, { autoAlpha: 1, duration: 3.4, ease: "sine.inOut" }, CUT.at - 3.7)
        .to(intro, { autoAlpha: 0, duration: 0.3 }, CUT.at - 0.3)
        // …then it thins out over the kingdom
        .to(mist, { autoAlpha: 0, duration: 4.6, ease: "sine.inOut" }, CUT.at + 0.4)
        .fromTo(q(".realm-stage-dim"), { opacity: 0.55 }, { opacity: 0, duration: 4 }, CUT.at);
      else {
        // Phones: a line of fire climbs the screen and burns the hero away, uncovering the map beneath it
        const burn = q(".realm-burn");
        const from = T.fade + 0.5;
        tl.fromTo(intro, { clipPath: "inset(0% 0 0% 0)" }, { clipPath: "inset(0% 0 100% 0)", duration: CUT.at - 0.3 - from, ease: "none" }, from)
          .fromTo(burn, { top: "100%" }, { top: "0%", duration: CUT.at - 0.3 - from, ease: "none" }, from)
          .fromTo(burn, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: "none" }, from)
          .to(burn, { autoAlpha: 0, duration: 0.5, ease: "none" }, CUT.at - 0.8)
          .to(intro, { autoAlpha: 0, duration: 0.3 }, CUT.at - 0.3);
      }
      // …while the clouds stream past one after another: each starts small in the middle, grows and
      // flies off to its side, so there is always cloud ahead and nothing ever stops or turns back
      if (desktop) puffs.forEach((c, i) => {
        const x = Number(c.dataset.x), y = Number(c.dataset.y);
        const at = T.fade + 0.6 + i * 1.2, life = 7.2;
        tl.fromTo(c, { scale: 0.45, xPercent: x * 8, yPercent: y * 8 + 12 }, { scale: 2.4, xPercent: x * 88, yPercent: y * 100, duration: life, ease: "sine.in" }, at)
          .fromTo(c, { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.2, ease: "sine.out" }, at)
          .to(c, { autoAlpha: 0, duration: 2.4, ease: "sine.in" }, at + life - 2.4);
      });
      // 2–3 — the camera pulls back from the castle until the whole kingdom is in view
      tl.fromTo(
        cam,
        { u: () => cutCam().u, v: () => cutCam().v, z: () => cutCam().z, cx: () => cutCam().cx, cy: () => cutCam().cy },
        { u: 0.5, v: 0.5, z: 1, cx: 0.5, cy: 0.5, duration: T.panels - CUT.at, ease: "sine.inOut", onUpdate: apply },
        CUT.at,
      )
        .fromTo(q(".realm-frame"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 4 }, T.map + 1);
      // 4 — event panels. Only the lists this width displays are animated: to measure an element that isn't
      // displayed, GSAP moves it about the page, which restyles everything (13 times over, on phones)
      if (desktop) {
        tl.fromTo(q(".realm-nav-online"), { autoAlpha: 0, x: -24 }, { autoAlpha: 1, x: 0, duration: 3, ease: "power2.out" }, T.panels)
          .fromTo(q(".realm-nav-offline"), { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 3, ease: "power2.out" }, T.panels + 0.4)
          .fromTo(el.querySelectorAll(".realm-nav-item"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.25 }, T.panels + 0.6);
      } else {
        tl.fromTo(q(".realm-mobile-nav"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 3 }, T.panels);
      }
      // 5 — travel to each location; the pathway draws itself along the way
      EVENTS.forEach((ev, i) => {
        const lm = LANDMARKS[ev.landmark];
        const at = T.travel + i * SEG;
        tl.to(
          cam,
          {
            u: lm.gx,
            v: lm.gy,
            z: zoom,
            cy: desktop ? 0.42 : 0.4,
            duration: SEG * ARRIVE,
            ease: "power2.inOut",
            onStart: () => preloadRealmRegion(lm.gx, lm.gy),
            onUpdate: apply,
          },
          at,
        )
          .to(pathProxy, { p: PATHWAY_STOPS[i], duration: SEG * ARRIVE, ease: "power1.inOut", onUpdate: () => setPath(pathProxy.p) }, at);
      });
      // 6 — the whole kingdom, every location lit
      tl.to(cam, { u: 0.5, v: 0.5, z: 1, cy: 0.5, duration: T.end - T.finale - 1, ease: "power2.inOut", onUpdate: apply }, T.finale)
        .to(pathProxy, { p: 1, duration: 4, onUpdate: () => setPath(pathProxy.p) }, T.finale)
        .fromTo(q(".realm-exit"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 2.5 }, T.end - 2.5);

      const st = tl.scrollTrigger!;
      const yAt = (t: number) => st.start + (t / TOTAL) * (st.end - st.start);
      const eventAt = (i: number) => T.travel + (i + ARRIVE + 0.2) * SEG; // arrived, card shown
      const unreg = registerTarget("realm-map", () => yAt(T.panels + 4.4)); // map shown, panels fully revealed
      const syncRealmHash = () => {
        if (window.location.hash === "#realm-map") {
          scrollTo("realm-map", { duration: 0.75, easing: easeInOutCubic });
        }
      };
      const hashTimer = window.location.hash === "#realm-map" ? window.setTimeout(syncRealmHash, 140) : 0;
      window.addEventListener("hashchange", syncRealmHash);
      // Flights between events take longer the further they go, and ease in and out.
      realmActions.goToEvent = (i) => {
        const lm = LANDMARKS[EVENTS[i].landmark];
        if (lm) preloadRealmRegion(lm.gx, lm.gy);
        const span = Math.abs(eventAt(i) - Math.min(T.end, st.progress * TOTAL));
        playSfx("chime");
        scrollTo(yAt(eventAt(i)), { duration: Math.min(2.1, 0.65 + span * 0.03), easing: easeInOutCubic });
      };
      realmActions.inspectZoom = (z, eventIndex) => {
        const target = typeof eventIndex === "number" && EVENTS[eventIndex] ? LANDMARKS[EVENTS[eventIndex].landmark] : null;
        if (target) preloadRealmRegion(target.gx, target.gy);
        else preloadRealmRegion(cam.u, cam.v);
        Object.assign(cam, {
          ...(target ? { u: target.gx, v: target.gy, cy: desktop ? 0.42 : 0.4 } : {}),
          z: gsap.utils.clamp(1, maxZoom, z),
        });
        apply();
      };
      realmActions.enterEventDecree = (i, slug) => {
        if (realmStore.get().transitionSlug) return;
        realmStore.set({ transitionSlug: slug, active: i, hover: i, hoverFromMap: false, detailsOpen: false });
        playSfx("parchment");
        router.push(`/events/${slug}`);
      };

      // Restrained desktop mouse parallax (4–11px) moving terrain+sprites+markers locked together
      let plxRaf = 0;
      let targetPx = 0, targetPy = 0, curPx = 0, curPy = 0;
      const canHover = desktop && window.matchMedia("(hover: hover)").matches;
      const tickPlx = () => {
        plxRaf = 0;
        if (document.hidden || !html.dataset.realm || html.dataset.realm === "hero") return;
        const settled = Math.abs(targetPx - curPx) < 0.005 && Math.abs(targetPy - curPy) < 0.005;
        curPx = settled ? targetPx : curPx + (targetPx - curPx) * 0.08;
        curPy = settled ? targetPy : curPy + (targetPy - curPy) * 0.08;
        stageEl.style.setProperty("--plx-x", `${(-curPx * 5).toFixed(2)}px`);
        stageEl.style.setProperty("--plx-y", `${(-curPy * 4).toFixed(2)}px`);
        if (!settled) plxRaf = window.requestAnimationFrame(tickPlx);
      };
      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        targetPx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
        targetPy = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        if (!plxRaf) plxRaf = window.requestAnimationFrame(tickPlx);
      };
      if (canHover) {
        stageEl.addEventListener("pointermove", onPointerMove, { passive: true });
      }

      const onKeyDown = (e: KeyboardEvent) => {
        if (!html.dataset.realm || html.dataset.realm === "hero") return;
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (e.key === "+" || e.key === "=") realmActions.inspectZoom(Math.min(maxZoom, cam.z + 0.35));
        else if (e.key === "-" || e.key === "_") realmActions.inspectZoom(Math.max(1, cam.z - 0.35));
        else if (e.key === "0") realmActions.inspectZoom(zoom);
      };
      const onInspectEvent = (e: Event) => {
        const detail = (e as CustomEvent<{ z?: number; eventIndex?: number }>).detail;
        if (detail && typeof detail.z === "number") realmActions.inspectZoom(detail.z, detail.eventIndex);
      };
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("realm-inspect-zoom", onInspectEvent);

      return () => {
        clearAwakeTimers();
        window.clearTimeout(hashTimer);
        window.cancelAnimationFrame(plxRaf);
        window.removeEventListener("hashchange", syncRealmHash);
        stageEl.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("realm-inspect-zoom", onInspectEvent);
        unreg();
        stageEl.style.visibility = "";
        html.dataset.realm = "";
      };
    });

    return () => {
      mm.revert();
      ro.disconnect();
      ScrollTrigger.removeEventListener("refreshInit", placeCastle);
    };
  }, [registerTarget, scrollTo, router]);

  return (
    <div ref={spacer}>
      <section ref={root} className="realm" aria-label="The Realm of TechXcelerate">
        {/* ---------- The hidden kingdom ---------- */}
        <div
          id="realm-map"
          className={`realm-stage ${transitioning ? "is-entering-decree" : ""}`}
          data-transition={transitioning ? "entering" : undefined}
          data-lenis-prevent-touch={desktopEffects ? undefined : ""}
        >
          <div className="realm-camera">
            <RealmWorld />
          </div>
          {desktopEffects && <><MapLife /><AtmosphericEffects /></>}
          <div className="realm-stage-dim" aria-hidden="true" hidden={!desktopEffects} />

          <div className="realm-frame" aria-hidden="true">
            {desktopEffects && <><MapOrnaments /><CompassRose /></>}
          </div>

          <h2 className="sr-only">The Realm of TechXcelerate</h2>

          <RealmProgressIndicator />
          <EventNavigation mode="online" />
          <EventNavigation mode="offline" />
          <MobileRealmNav />
          <EventDetailsPanel />
        </div>

        {/* ---------- The hero, which the camera pushes into ---------- */}
        <div className="realm-intro">
          <Hero scrollParallax={false} />
        </div>
        {/* The cloud layer the camera passes through between the hero and the map */}
        <div className="realm-burn" aria-hidden="true" />
        <div className="realm-pass" aria-hidden="true">
          <div className="realm-pass-mist" />
          {PASS_CLOUDS.map(([x, y], i) => (
            <div key={i} className={`realm-pass-cloud realm-pass-c${i + 1}`} data-x={x} data-y={y} />
          ))}
        </div>
        {/* A plain shade at the foot of the map, so it melts into the next chapter */}
        <div className="realm-exit" aria-hidden="true" />
      </section>
    </div>
  );
}
