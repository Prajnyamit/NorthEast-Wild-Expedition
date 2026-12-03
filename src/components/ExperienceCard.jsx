import { Link } from "react-router-dom";
import {
    MountainSnow,
    Footprints,
    Axe,
    Tent,
    Binoculars,
    Sparkles,
    CarFront,
    Mountain,
    ArrowUpRight,
    Landmark,
    Users,
    Flower2,
} from "lucide-react";
import { Reveal } from "./Reveal";
import SmartImage from "./SmartImage";
import { warmExperience } from "../lib/routes";

const ICONS = {
    MountainSnow,
    Footprints,
    Axe,
    Tent,
    Binoculars,
    Sparkles,
    CarFront,
    Landmark,
    Users,
    Flower2,
};

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=800&q=80";

export default function ExperienceCard({ e, className = "", sizes = "(min-width: 768px) 30vw, 50vw" }) {
    if (!e) return null;

    const Icon = ICONS[e.icon] || Mountain;
    const warm = () => warmExperience(e.image);

    return (
        <Reveal className={className}>
            <Link
                to={`/experiences/${e.id}`}
                data-testid={`experience-card-${e.id}`}
                aria-label={`Explore ${e.title || "experience"}`}
                onPointerEnter={warm}
                onFocus={warm}
                onTouchStart={warm}
                className="group relative block h-full min-h-0 w-full overflow-hidden rounded-xl bg-forest"
            >
                <SmartImage
                    src={e.image}
                    fallback={FALLBACK_IMAGE}
                    alt={e.title || "Experience"}
                    widths={[400, 700, 1000]}
                    sizes={sizes}
                    className="img-tone absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-forest/95 via-forest/15 to-black/10" />

                <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/30 p-2 backdrop-blur-sm">
                    <Icon className="h-3.5 w-3.5 text-gold" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-3.5 md:p-4">
                    {e.tag && (
                        <p className="line-clamp-1 font-mono text-[9px] uppercase tracking-[0.2em] text-gold md:text-[10px]">
                            {e.tag}
                        </p>
                    )}

                    <div className="mt-0.5 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                            <h3 className="line-clamp-2 font-serif text-base font-medium leading-snug text-beige md:text-lg">
                                {e.title || "Explore the Outdoors"}
                            </h3>

                            {e.location && (
                                <p className="mt-0.5 line-clamp-1 text-[11px] text-beige/70 md:text-xs">
                                    {e.location}
                                </p>
                            )}
                        </div>

                        <span className="mb-0.5 hidden shrink-0 rounded-full border border-white/15 bg-black/30 p-1.5 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:opacity-100 md:block">
                            <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                        </span>
                    </div>
                </div>
            </Link>
        </Reveal>
    );
}
