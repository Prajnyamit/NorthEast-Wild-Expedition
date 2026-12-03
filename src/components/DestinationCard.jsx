import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import SmartImage from "./SmartImage";
import { warmTrek } from "../lib/routes";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900&q=80";

export default function DestinationCard({
    d,
    className = "",
    h = "h-[260px]",
    sizes = "(min-width: 768px) 45vw, 80vw",
}) {
    if (!d) return null;

    const meta = [d.code, d.altitude].filter(Boolean).join(" · ");
    const trekId = d.trek_id || d.trekId || d.id?.replace(/^D/, "T");
    const destinationLink = trekId ? `/treks/${trekId}` : "/treks";
    const warm = () => warmTrek(d.image);

    return (
        <Reveal className={className}>
            <Link
                to={destinationLink}
                data-testid={`destination-card-${d.id}`}
                aria-label={`Explore ${d.name || "destination"}`}
                onPointerEnter={warm}
                onFocus={warm}
                onTouchStart={warm}
                className={`group relative block overflow-hidden rounded-xl bg-forest ${h}`}
            >
                <SmartImage
                    src={d.image}
                    fallback={FALLBACK_IMAGE}
                    alt={d.name || "Mountain destination"}
                    widths={[480, 800, 1100]}
                    sizes={sizes}
                    className="img-tone absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/10 to-black/10" />

                {meta && (
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-beige/90 backdrop-blur-sm">
                        {meta}
                    </span>
                )}

                <div className="absolute inset-x-0 bottom-0 p-4 md:p-5">
                    {d.region && (
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">
                            {d.region}
                        </p>
                    )}

                    <h3 className="mt-1 font-serif text-xl font-medium leading-tight text-beige md:text-2xl">
                        {d.name || "Explore the Himalayas"}
                    </h3>

                    {d.description && (
                        <p className="mt-1.5 line-clamp-2 max-w-md text-[13px] leading-relaxed text-beige/70 transition-all duration-300 md:max-h-0 md:translate-y-1 md:opacity-0 md:group-hover:max-h-12 md:group-hover:translate-y-0 md:group-hover:opacity-100">
                            {d.description}
                        </p>
                    )}

                    <span className="mt-2.5 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-beige">
                        View trek
                        <ArrowRight className="h-3.5 w-3.5 text-gold transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                </div>
            </Link>
        </Reveal>
    );
}
