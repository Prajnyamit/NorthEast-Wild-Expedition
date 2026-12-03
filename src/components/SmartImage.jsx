import { useEffect, useRef, useState } from "react";
import { imgSize, imgSrcSet } from "../lib/img";

/**
 * Drop-in <img> that
 *  - asks the host for the size we render (srcSet) instead of the full original
 *  - fades in once decoded (parent shows the shimmer / dark background meanwhile)
 *  - falls back once if the file is missing
 *  - is lazy by default; `priority` makes it eager + high fetch priority (hero / LCP image)
 */
export default function SmartImage({
    src,
    alt = "",
    fallback,
    widths = [480, 800, 1200],
    sizes = "100vw",
    priority = false,
    className = "",
    style,
    ...rest
}) {
    const ref = useRef(null);
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);

    const active = failed || !src ? fallback : src;

    useEffect(() => {
        setLoaded(false);
    }, [active]);

    // images served from cache can finish before React attaches onLoad
    useEffect(() => {
        const el = ref.current;
        if (el && el.complete && el.naturalWidth > 0) setLoaded(true);
    }, [active]);

    if (!active) return null;

    return (
        <img
            ref={ref}
            src={imgSize(active, widths[Math.min(1, widths.length - 1)])}
            srcSet={imgSrcSet(active, widths)}
            sizes={imgSrcSet(active, widths) ? sizes : undefined}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            onLoad={() => setLoaded(true)}
            onError={() => {
                if (!failed && fallback && active !== fallback) setFailed(true);
                else setLoaded(true); // stop shimmering even if nothing could be loaded
            }}
            style={style}
            className={`${className} transition-opacity duration-500 ${loaded ? "opacity-100" : "opacity-0"}`}
            {...rest}
        />
    );
}
