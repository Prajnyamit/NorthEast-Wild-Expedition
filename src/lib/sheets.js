
import { useSyncExternalStore } from "react";

const SHEET_ID_FALLBACK =
    "1NXjMp_8sljN2ohvzFo-tGUGlRDJvBco_U74Y6QwXG2U";

const SHEET_ID =
    (typeof process !== "undefined" &&
        process.env &&
        process.env.REACT_APP_SHEET_ID) ||
    SHEET_ID_FALLBACK;

// Raw sheet rows are kept in localStorage: returning visitors see content instantly and
// the data is refreshed in the background (stale-while-revalidate).
const CACHE_KEY = "mt_sheet_raw_v5";
const CACHE_TTL = 5 * 60 * 1000;

const TABS = {
    settings: ["Site_Settings", "key"],
    hero: ["Hero", "id"],
    destinations: ["Destinations", "id"],
    experiences: ["Experiences", "id"],

    // New experience tabs
    experienceDetails: ["Experience_Details", "id"],
    experienceGallery: ["Experience_Gallery", "id"],

    treks: ["Treks", "id"],
    gallery: ["Trek_Gallery", "id"],
    itinerary: ["Trek_Itinerary", "id"],
    inclusions: ["Trek_Inclusions", "id"],
    exclusions: ["Trek_Exclusions", "id"],
    reviews: ["Trek_Reviews", "id"],
    faq: ["Trek_FAQ", "id"],
    documents: ["Trek_Documents", "id"],
    testimonials: ["Testimonials", "id"],
};

// ---------- CSV parsing ----------

function parseCSV(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const c = text[i];

        if (inQuotes) {
            if (c === '"' && text[i + 1] === '"') {
                cell += '"';
                i++;
            } else if (c === '"') {
                inQuotes = false;
            } else {
                cell += c;
            }
        } else if (c === '"') {
            inQuotes = true;
        } else if (c === ",") {
            row.push(cell);
            cell = "";
        } else if (c === "\n" || c === "\r") {
            if (c === "\r" && text[i + 1] === "\n") i++;

            row.push(cell);
            cell = "";

            rows.push(row);
            row = [];
        } else {
            cell += c;
        }
    }

    if (cell !== "" || row.length) {
        row.push(cell);
        rows.push(row);
    }

    return rows;
}

function toObjects(rows, firstHeader) {
    if (!rows.length) return [];

    const header = rows[0].map((h) => h.trim());

    if (header[0] !== firstHeader) return [];

    return rows
        .slice(1)
        .filter((r) => r.some((c) => String(c ?? "").trim() !== ""))
        .map((r) => {
            const obj = {};

            header.forEach((h, i) => {
                if (h) obj[h] = (r[i] ?? "").trim();
            });

            return obj;
        });
}

// ---------- Helpers ----------

const num = (value) => {
    const parsed = parseFloat(
        String(value ?? "").replace(/[^0-9.-]/g, "")
    );

    return Number.isNaN(parsed) ? 0 : parsed;
};

const bool = (value) =>
    /^(true|yes|1|y)$/i.test(String(value ?? "").trim());


const driveId = (url = "") => {
    const value = String(url);

    const match =
        value.match(/drive\.google\.com\/file\/d\/([^/?#]+)/) ||
        value.match(/\/d\/([^/?#]+)/) ||
        value.match(/[?&]id=([^&#]+)/);

    return value.includes("drive.google.com") && match
        ? match[1]
        : null;
};

export const img = (url = "") => {
    if (!url) return "";

    const id = driveId(url);

    return id
        ? `https://lh3.googleusercontent.com/d/${id}`
        : url;
};

const pdf = (url = "") => {
    const id = driveId(url);

    return id
        ? {
            url: `https://drive.google.com/file/d/${id}/view`,
            download: `https://drive.google.com/uc?export=download&id=${id}`,
        }
        : {
            url,
            download: url,
        };
};


const groupBy = (rows, key) =>
    rows.reduce((acc, row) => {
        const value = row[key];

        if (!value) return acc;

        (acc[value] = acc[value] || []).push(row);

        return acc;
    }, {});

// ---------- Shape the data ----------

function build(raw, detailsReady = true) {
    // Trek-related data
    const gallery = groupBy(
        [...raw.gallery].sort(
            (a, b) => num(a.order) - num(b.order)
        ),
        "trek_id"
    );

    const dayOrder = (row) => {
        const value = String(row.day || row.day_number || row.order || "");
        const match = value.match(/\d+/);
        return match ? Number(match[0]) : 0;
    };

    const itinerary = groupBy(
        [...raw.itinerary].sort((a, b) => dayOrder(a) - dayOrder(b)),
        "trek_id"
    );

    const inclusions = groupBy(raw.inclusions, "trek_id");
    const exclusions = groupBy(raw.exclusions, "trek_id");
    const reviews = groupBy(raw.reviews, "trek_id");
    const faq = groupBy(raw.faq, "trek_id");
    const documents = groupBy(raw.documents, "trek_id");

    const destinations = raw.destinations.map((d) => ({ ...d, image: img(d.image) }));
    const heroSourceImage = String(raw.hero[0]?.image || "").trim();

    const sheetTreks = raw.treks
        .filter((t) => t.id)
        .map((t) => {
            const [lat, lng] = (t.coords || "")
                .split(",")
                .map((x) => parseFloat(x));

            const id = t.id;
            const linkedDestination = destinations.find((destination) =>
                destination.id === (t.destination_id || t.destinationId) ||
                String(destination.id || "").replace(/^D/i, "T").toUpperCase() === String(t.id).toUpperCase() ||
                (t.destination_code && destination.code === t.destination_code) ||
                [t.destination, t.title, t.name].some((value) => {
                    const a = String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    const b = String(destination.name || "").toLowerCase().replace(/[^a-z0-9]/g, "");
                    return a && b && (a.includes(b) || b.includes(a));
                })
            );
            const suppliedTrekImage = String(t.hero_image || t.image || "").trim();
            const imageIsHomepageHero = suppliedTrekImage && heroSourceImage && suppliedTrekImage === heroSourceImage;
            const trekImage = imageIsHomepageHero ? "" : suppliedTrekImage;

            return {
                ...t,
                image: img(trekImage || linkedDestination?.image || ""),
                group_size: num(t.group_size),
                rating: num(t.rating),
                reviews: num(t.reviews),
                featured: bool(t.featured),

                lat: Number.isNaN(lat) ? null : lat,
                lng: Number.isNaN(lng) ? null : lng,

                gallery: (gallery[id] || []).map((g) => ({
                    ...g,
                    image: img(g.image),
                    order: num(g.order),
                })),

                itinerary: itinerary[id] || [],

                inclusions: (inclusions[id] || []).map(
                    (x) => x.item
                ),

                exclusions: (exclusions[id] || []).map(
                    (x) => x.item
                ),

                reviewList: (reviews[id] || []).map((r) => ({
                    ...r,
                    rating: num(r.rating),
                    avatar: img(r.avatar),
                })),

                faq: faq[id] || [],

                documents: (documents[id] || []).map((d) => ({
                    ...d,
                    ...pdf(d.url),
                })),
            };
        });

    // Create a basic trek record for each destination that has no matching
    // Treks-tab row. The destination remains the source for its name, image,
    // region and editorial description; itinerary data is attached by trek_id.
    // Commercial fields such as price, difficulty and inclusions are never guessed.
    const existingTrekIds = new Set(sheetTreks.map((trek) => String(trek.id).toUpperCase()));
    const destinationTreks = destinations
        .map((destination) => {
            const trekId = String(
                destination.trek_id || destination.trekId ||
                String(destination.id || "").replace(/^D/i, "T")
            ).toUpperCase();
            if (!trekId || existingTrekIds.has(trekId)) return null;

            const trekItinerary = itinerary[trekId] || [];
            return {
                id: trekId,
                destination_id: destination.id,
                title: destination.name || "Himalayan Trek",
                name: destination.name || "Himalayan Trek",
                region: destination.region || "Uttarakhand",
                location: destination.region || "Uttarakhand",
                description: destination.description || "Explore this Himalayan destination. Contact us for route and departure information.",
                image: destination.image || "",
                altitude: destination.altitude || "",
                season: destination.season || "",
                code: destination.code || "",
                duration: trekItinerary.length
                    ? `${trekItinerary.length} days (itinerary outline)`
                    : detailsReady ? "Contact for duration" : "",
                price: "",
                difficulty: "",
                featured: false,
                itinerary: trekItinerary,
                gallery: (gallery[trekId] || []).map((g) => ({
                    ...g,
                    image: img(g.image),
                    order: num(g.order),
                })),
                inclusions: (inclusions[trekId] || []).map((x) => x.item),
                exclusions: (exclusions[trekId] || []).map((x) => x.item),
                reviewList: (reviews[trekId] || []).map((r) => ({
                    ...r,
                    rating: num(r.rating),
                    avatar: img(r.avatar),
                })),
                faq: faq[trekId] || [],
                documents: (documents[trekId] || []).map((d) => ({ ...d, ...pdf(d.url) })),
                isDestinationFallback: true,
            };
        })
        .filter(Boolean);

    const treks = [...sheetTreks, ...destinationTreks];

    // Experience details, indexed by experience ID
    const experienceDetails = Object.fromEntries(
        raw.experienceDetails
            .filter((item) => item.id)
            .map((item) => [item.id, item])
    );

    // Experience gallery, grouped by experience ID
    const experienceGallery = groupBy(
        [...raw.experienceGallery].sort(
            (a, b) => num(a.order) - num(b.order)
        ),
        "experience_id"
    );

    // Combine listing information with detail information
    const experiences = raw.experiences
        .filter((e) => e.id)
        .map((e) => {
            const details = experienceDetails[e.id] || {};

            return {
                ...e,
                ...details,

                // Prefer the detail image, otherwise use listing image
                image: img(details.image || e.image),

                gallery: (experienceGallery[e.id] || []).map(
                    (g) => ({
                        ...g,
                        image: img(g.image),
                        order: num(g.order),
                    })
                ),
            };
        });

    return {
        settings: Object.fromEntries(
            raw.settings.map((s) => [s.key, s.value])
        ),

        hero: raw.hero[0]
            ? {
                  ...raw.hero[0],
                  image: img(raw.hero[0].image),
              }
            : null,

        destinations,

        experiences,
        treks,

        // Existing homepage functionality
        adventures: treks.filter((t) => t.featured).length
            ? treks.filter((t) => t.featured)
            : treks.slice(0, 3),

        testimonials: raw.testimonials.map((t) => ({
            ...t,
            avatar: img(t.avatar),
            rating: num(t.rating),
        })),
    };
}

// ---------- Fetching ----------
//
// The 15 sheet tabs used to be loaded together and the whole site waited for all of them.
// Now they load in three independent groups and the UI updates as each one lands:
//   hero    -> tiny, fetched first so the landing image can start downloading at once
//   core    -> what the home / listing pages need (destinations, experiences, treks ...)
//   detail  -> itinerary, gallery, FAQ, reviews ... only needed on the detail pages

const HERO_KEYS = ["hero"];
const CORE_KEYS = ["settings", "destinations", "experiences", "experienceDetails", "treks", "testimonials"];
const DETAIL_KEYS = [
    "experienceGallery", "gallery", "itinerary", "inclusions",
    "exclusions", "reviews", "faq", "documents",
];
const OPTIONAL = new Set(["experienceDetails", "experienceGallery"]);
const REQUIRED_FOR_CONTENT = ["destinations", "treks", "experiences"];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchTab([tab, firstHeader], optional = false) {
    const url =
        `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq` +
        `?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;

    let lastError;
    for (let attempt = 0; attempt < 2; attempt++) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return toObjects(parseCSV(await response.text()), firstHeader);
        } catch (error) {
            lastError = error;
            if (attempt === 0) await sleep(600); // one quick retry for flaky mobile networks
        }
    }
    console.warn(`[sheets] Could not load tab "${tab}"${optional ? " (optional)" : ""}:`, lastError);
    return null; // null = failed, [] = loaded but empty
}

// ---------- Store (module level, shared by every component) ----------

const EMPTY_DATA = {
    settings: {},
    hero: null,
    destinations: [],
    experiences: [],
    treks: [],
    adventures: [],
    testimonials: [],
};

const raw = {};
Object.keys(TABS).forEach((key) => { raw[key] = []; });

let state = {
    data: EMPTY_DATA,
    heroReady: false,
    coreReady: false,
    detailsReady: false,
    error: null,
};
const listeners = new Set();

function publish(patch = {}) {
    state = { ...state, ...patch };
    state.data = build(raw, state.detailsReady);
    listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
const getSnapshot = () => state;

function readCache() {
    try {
        const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
        return cached && cached.raw ? cached : null;
    } catch {
        return null;
    }
}

function writeCache() {
    try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), raw }));
    } catch {
        // Storage full or blocked: the site still works, it just won't be instant next time.
    }
}

async function loadGroup(keys) {
    const results = await Promise.all(keys.map((key) => fetchTab(TABS[key], OPTIONAL.has(key))));
    keys.forEach((key, i) => {
        // never overwrite good cached rows with a failed fetch
        if (results[i] !== null) raw[key] = results[i];
    });
    return results.every((r) => r !== null);
}

let started = false;

export function loadSiteContent({ force = false } = {}) {
    if (started && !force) return;
    started = true;

    const cached = readCache();
    if (cached) {
        Object.assign(raw, cached.raw);
        const hasContent = REQUIRED_FOR_CONTENT.some((k) => (raw[k] || []).length);
        publish({ heroReady: true, coreReady: hasContent, detailsReady: hasContent });
        if (Date.now() - cached.t < CACHE_TTL && hasContent && !force) return;
    }

    // hero first, on its own: tiny request, lets the landing image start downloading immediately
    loadGroup(HERO_KEYS).then(() => publish({ heroReady: true }));

    const corePromise = loadGroup(CORE_KEYS).then((ok) => {
        const hasContent = REQUIRED_FOR_CONTENT.some((k) => (raw[k] || []).length);
        publish({
            coreReady: true,
            error: hasContent ? null : new Error("Could not load content from the spreadsheet."),
        });
        return ok;
    });

    const detailPromise = loadGroup(DETAIL_KEYS).then((ok) => {
        publish({ detailsReady: true });
        return ok;
    });

    Promise.all([corePromise, detailPromise]).then(writeCache);
}

// Start downloading as soon as this file is imported, before React has even mounted.
if (typeof window !== "undefined") loadSiteContent();

// ---------- React hooks ----------

// const { data, loading, error, detailsReady } = useSiteContent();
export function useSiteContent() {
    const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    return {
        data: s.data,
        loading: !s.coreReady,
        heroReady: s.heroReady,
        detailsReady: s.detailsReady,
        error: s.coreReady ? s.error : null,
    };
}

// const { trek, loading } = useTrek("T001");
export function useTrek(id) {
    const { data, loading, error, detailsReady } = useSiteContent();
    const normalizedId = String(id || "").trim().toUpperCase();
    return {
        trek: data.treks.find((t) => String(t.id).trim().toUpperCase() === normalizedId) || null,
        loading,
        detailsReady,
        error,
    };
}

// const { experience, loading } = useExperience("E001");
export function useExperience(id) {
    const { data, loading, error, detailsReady } = useSiteContent();
    return {
        experience: data.experiences.find((e) => e.id === id) || null,
        loading,
        detailsReady,
        error,
    };
}
