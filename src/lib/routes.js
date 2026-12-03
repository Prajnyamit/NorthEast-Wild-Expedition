import { preloadImage } from "./img";

// One loader per lazy route. App.js uses these for React.lazy and the prefetchers use the
// same functions, so a prefetch and the real navigation share a single network request.
export const loaders = {
    treks: () => import("../pages/Treks"),
    trekDetails: () => import("../pages/TrekDetails"),
    experiences: () => import("../pages/Experiences"),
    experienceDetails: () => import("../pages/ExperienceDetails"),
    destinations: () => import("../pages/Destinations"),
    about: () => import("../pages/About"),
};

export const routePrefetch = {
    "/treks": loaders.treks,
    "/destinations": loaders.destinations,
    "/experiences": loaders.experiences,
    "/about": loaders.about,
};

const slowConnection = () => {
    const c = typeof navigator !== "undefined" && (navigator.connection || {});
    return Boolean(c.saveData) || /(^|-)2g$/.test(c.effectiveType || "");
};

// After the landing page has painted, fetch the other route bundles in the background
// so clicking a destination or experience never waits for JavaScript.
export function prefetchRoutesWhenIdle() {
    if (typeof window === "undefined" || slowConnection()) return;
    const queue = [loaders.trekDetails, loaders.treks, loaders.experienceDetails, loaders.destinations, loaders.experiences];
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1200));
    const next = () => {
        const load = queue.shift();
        if (!load) return;
        load().catch(() => {});
        idle(next, { timeout: 4000 });
    };
    window.addEventListener("load", () => idle(next, { timeout: 4000 }), { once: true });
    if (document.readyState === "complete") idle(next, { timeout: 4000 });
}

// Open connections to the image / data hosts early.
export function addPreconnect(hosts) {
    if (typeof document === "undefined") return;
    hosts.forEach((href) => {
        if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = href;
        link.crossOrigin = "anonymous";
        document.head.appendChild(link);
    });
}

// Called when the pointer / finger touches a card: start the page bundle and the big hero
// image right away, so the click lands on a page that is already (nearly) ready.

export function warmTrek(imageUrl) {
    loaders.trekDetails().catch(() => {});
    preloadImage(imageUrl, { widths: [800, 1280, 1920] });
}

export function warmExperience(imageUrl) {
    loaders.experienceDetails().catch(() => {});
    preloadImage(imageUrl, { widths: [800, 1280, 1920] });
}
