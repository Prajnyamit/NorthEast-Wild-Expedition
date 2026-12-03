// Image URL helpers: request the size we actually render instead of the original file.
// Works for Google Drive (lh3), Unsplash and Pexels. Other hosts are returned untouched.

const DRIVE_RE = /^(https:\/\/lh3\.googleusercontent\.com\/d\/[^=?#/]+)(=.*)?$/;

export function imgSize(url, w = 900) {
    if (!url) return url;
    try {
        const drive = String(url).match(DRIVE_RE);
        if (drive) return `${drive[1]}=w${w}`;

        const u = new URL(url);
        if (u.hostname.includes("unsplash.com")) {
            u.searchParams.delete("fm"); // a fixed fm=jpg would override auto=format (webp/avif)
            u.searchParams.set("w", String(w));
            u.searchParams.set("q", "70");
            u.searchParams.set("auto", "format");
            u.searchParams.set("fit", "crop");
            return u.toString();
        }
        if (u.hostname.includes("pexels.com")) {
            u.searchParams.delete("h");
            u.searchParams.delete("dpr");
            u.searchParams.set("auto", "compress");
            u.searchParams.set("cs", "tinysrgb");
            u.searchParams.set("w", String(w));
            return u.toString();
        }
        return url;
    } catch {
        return url;
    }
}

export function canResize(url) {
    if (!url) return false;
    return DRIVE_RE.test(url) || /unsplash\.com|pexels\.com/.test(url);
}

// "480w, 800w, 1200w" style srcset. Returns undefined for hosts we cannot resize.
export function imgSrcSet(url, widths = [480, 800, 1200]) {
    if (!canResize(url)) return undefined;
    return widths.map((w) => `${imgSize(url, w)} ${w}w`).join(", ");
}

const warmed = new Set();

// Warm the browser cache for an image (used on hover / touch of a card).
export function preloadImage(url, { widths = [800, 1280, 1920], sizes = "100vw" } = {}) {
    if (typeof window === "undefined" || !url || warmed.has(url)) return;
    warmed.add(url);
    const el = new Image();
    el.decoding = "async";
    const set = imgSrcSet(url, widths);
    if (set) {
        el.sizes = sizes;
        el.srcset = set;
    }
    el.src = imgSize(url, widths[Math.min(1, widths.length - 1)]);
}
