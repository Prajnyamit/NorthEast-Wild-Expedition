import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock, MapPin, Mountain, Star } from "lucide-react";
import { Reveal } from "./Reveal";
import SmartImage from "./SmartImage";
import { warmTrek } from "../lib/routes";
import { isInSeason } from "../lib/season";

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=700&q=80";

// Compact trek card: 16:10 image, tight padding, whole card is clickable.
export default function AdventureCard({ trip, delay = 0, sizes = "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" }) {
    if (!trip) return null;

    const location = trip.region || trip.start_location || "";
    const duration = trip.duration || "";
    const altitude = trip.altitude || "";
    const rating = Number(trip.rating);
    const hasRating = Number.isFinite(rating) && rating > 0;
    const hasPrice = trip.price !== null && trip.price !== undefined && trip.price !== "";
    const inSeason = isInSeason(trip.season) === true;
    const warm = () => warmTrek(trip.image);

    return (
        <Reveal delay={delay} className="h-full">
            <article
                onPointerEnter={warm}
                onFocus={warm}
                onTouchStart={warm}
                className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-gold/15 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                data-testid={`trip-card-${trip.id}`}
            >
                <div className="relative aspect-[16/10] overflow-hidden bg-forest">
                    <SmartImage
                        src={trip.image}
                        fallback={FALLBACK_IMAGE}
                        alt={trip.title || "Trekking adventure"}
                        widths={[400, 640, 900]}
                        sizes={sizes}
                        className="img-tone h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {inSeason && (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-charcoal shadow">
                            <span className="h-1.5 w-1.5 rounded-full bg-forest" />
                            In season
                        </span>
                    )}

                    {trip.difficulty && (
                        <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-charcoal/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-beige backdrop-blur-sm">
                            {trip.difficulty}
                        </span>
                    )}

                    {hasRating && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-canvas/95 px-2.5 py-1 font-mono text-[11px] font-medium text-ink">
                            <Star className="h-3 w-3 fill-gold text-gold" />
                            {rating.toFixed(1)}
                        </span>
                    )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                    {trip.code && (
                        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold-deep">
                            {trip.code}
                        </p>
                    )}

                    <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-ink">
                        <Link
                            to={`/treks/${trip.id}`}
                            data-testid={`explore-trip-button-${trip.id}`}
                            className="line-clamp-2 outline-none after:absolute after:inset-0 after:content-[''] focus-visible:underline"
                        >
                            {trip.title || "Mountain Trek"}
                        </Link>
                    </h3>

                    {location && (
                        <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-moss">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-olive" />
                            <span className="line-clamp-1">{location}</span>
                        </p>
                    )}

                    <div className="mt-3 flex min-h-[2.25rem] flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-ink/10 pt-3 text-xs text-moss">
                        {duration && (
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3.5 w-3.5 text-olive" />
                                {duration}
                            </span>
                        )}
                        {altitude && (
                            <span className="inline-flex items-center gap-1.5">
                                <Mountain className="h-3.5 w-3.5 text-olive" />
                                {altitude}
                            </span>
                        )}
                        {trip.season && (
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-3.5 w-3.5 text-olive" />
                                {trip.season}
                            </span>
                        )}
                    </div>

                    <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                        <div className="min-w-0">
                            <p className="text-[10px] uppercase tracking-[0.18em] text-ink/45">
                                {hasPrice ? "From" : "Pricing"}
                            </p>
                            <p className="truncate font-serif text-base font-semibold text-ink">
                                {hasPrice ? trip.price : "On enquiry"}
                                {hasPrice && (
                                    <span className="ml-1 font-sans text-[10px] font-normal text-ink/45">/ person</span>
                                )}
                            </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gold px-3.5 py-2 text-xs font-semibold text-charcoal transition-colors group-hover:bg-glow">
                            View trek
                            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </span>
                    </div>
                </div>
            </article>
        </Reveal>
    );
}
