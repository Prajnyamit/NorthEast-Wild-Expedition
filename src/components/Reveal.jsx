import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export const EASE = [0.16, 1, 0.3, 1];

// One shared IntersectionObserver for every <Reveal>. Previously each card created its own
// framer-motion whileInView observer and animated for 0.9s, which felt like lag while scrolling.
// The animation itself is plain CSS (.reveal in index.css) and starts 160px BEFORE the element
// scrolls into view, so by the time the visitor sees it, it is already there.
let sharedObserver = null;
const callbacks = new WeakMap();

function observe(el, onShow) {
    if (typeof IntersectionObserver === "undefined") {
        onShow();
        return () => {};
    }
    if (!sharedObserver) {
        sharedObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const cb = callbacks.get(entry.target);
                    sharedObserver.unobserve(entry.target);
                    callbacks.delete(entry.target);
                    cb && cb();
                });
            },
            { rootMargin: "0px 0px 160px 0px", threshold: 0.01 }
        );
    }
    callbacks.set(el, onShow);
    sharedObserver.observe(el);
    return () => {
        sharedObserver && sharedObserver.unobserve(el);
        callbacks.delete(el);
    };
}

export function Reveal({ children, delay = 0, y = 18, className = "" }) {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        return observe(el, () => el.classList.add("is-in"));
    }, []);

    return (
        <div
            ref={ref}
            className={`reveal ${className}`}
            style={{ "--reveal-delay": `${Math.min(delay, 0.3)}s`, "--reveal-y": `${y}px` }}
        >
            {children}
        </div>
    );
}

export function MaskedLine({ children, delay = 0, className = "" }) {
    return (
        <span className={`block overflow-hidden ${className}`}>
            <motion.span
                className="block will-change-transform"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay, ease: EASE }}
            >
                {children}
            </motion.span>
        </span>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    description,
    dark = false,
    align = "left",
    className = "",
}) {
    return (
        <div className={`max-w-2xl ${align === "center" ? "mx-auto" : ""} ${className}`}>
            {eyebrow && (
                <Reveal>
                    <p className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-gold">
                        <span className="inline-block h-px w-8 bg-gold" aria-hidden="true" />
                        {eyebrow}
                    </p>
                </Reveal>
            )}
            <Reveal delay={0.06}>
                <h2
                    className={`mt-3 font-serif text-3xl font-medium leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.5rem] ${
                        dark ? "text-beige" : "text-ink"
                    }`}
                >
                    {title}
                </h2>
            </Reveal>
            {description && (
                <Reveal delay={0.12}>
                    <p
                        className={`mt-4 text-base leading-relaxed sm:text-lg ${
                            dark ? "text-sage" : "text-moss"
                        }`}
                    >
                        {description}
                    </p>
                </Reveal>
            )}
        </div>
    );
}
