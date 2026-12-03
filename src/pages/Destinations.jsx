import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, MapPin, Mountain, Sun } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SmartImage from "../components/SmartImage";
import { CardGridSkeleton } from "../components/Skeletons";
import { useSiteContent } from "../lib/sheets";
import { warmTrek } from "../lib/routes";
import { SEASONS, currentMonthName, isInSeason, matchesSeason } from "../lib/season";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1100&q=80";

const chip = (active) =>
    `inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
        active ? "border-gold bg-gold text-charcoal" : "border-ink/15 bg-white text-moss hover:border-gold/60"
    }`;

export default function Destinations() {
    const { data, loading, error } = useSiteContent();
    const destinations = data.destinations || [];
    const monthName = currentMonthName();
    const nowCount = destinations.filter((d) => isInSeason(d.season) === true).length;
    const [choice, setChoice] = useState(null);
    const season = choice ?? (nowCount > 0 ? "now" : "all");

    const visible = destinations.filter((d) => {
        if (season === "all") return true;
        if (season === "now") return isInSeason(d.season) === true;
        return matchesSeason(d.season, season);
    });

    return (
        <>
            <PageHeader eyebrow="Destinations" title="Find the place that calls you." description="Explore Himalayan valleys, high mountain meadows and remarkable landscapes. Choose a destination to discover its details and related treks." />
            <section className="bg-canvas" data-testid="destinations-page">
                <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
                    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" data-testid="season-filters" role="group" aria-label="Filter by season">
                        <button type="button" onClick={() => setChoice("now")} disabled={nowCount === 0 && !loading} className={chip(season === "now")}>
                            <Sun className="h-3.5 w-3.5" /> In season · {monthName} <span className="opacity-60">{nowCount}</span>
                        </button>
                        <button type="button" onClick={() => setChoice("all")} className={chip(season === "all")}>All seasons <span className="opacity-60">{destinations.length}</span></button>
                        {SEASONS.map((s) => (
                            <button key={s.key} type="button" onClick={() => setChoice(s.key)} className={chip(season === s.key)}>
                                {s.label} <span className="hidden opacity-60 sm:inline">{s.hint}</span>
                            </button>
                        ))}
                    </div>
                </div>
                <div className="mx-auto max-w-7xl px-5 pb-20 pt-6 lg:px-8">
                    {loading && destinations.length === 0 && <CardGridSkeleton count={8} />}
                    {error && destinations.length === 0 && <p className="py-12 text-sm text-moss">Destinations could not be loaded. Please try again.</p>}
                    {!loading && !error && visible.length === 0 && <p className="py-16 text-center text-sm text-moss">No destinations match this season. Try another filter.</p>}

                    {/* key re-mounts the grid on filter change so it fades in with CSS: no layout animation jank */}
                    <div key={season} className="grid animate-[fadeIn_.35s_ease] gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {visible.map((destination) => {
                            const trekId = destination.trek_id || destination.trekId || destination.id?.replace(/^D/, "T");
                            const warm = () => warmTrek(destination.image);
                            const inSeason = isInSeason(destination.season) === true;
                            return (
                                <article key={destination.id} className="group relative overflow-hidden rounded-xl border border-ink/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl" data-testid={`destination-card-${destination.id}`} onPointerEnter={warm} onTouchStart={warm} onFocus={warm}>
                                    <div className="relative aspect-[16/10] overflow-hidden bg-forest">
                                        <SmartImage src={destination.image} fallback={FALLBACK_IMAGE} alt={destination.name || "Mountain destination"} widths={[400, 640, 900]} sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="img-tone h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-forest/70 via-transparent to-black/10" />
                                        {inSeason && <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-charcoal">In season</span>}
                                        {destination.code && <span className="absolute right-3 top-3 rounded-full bg-black/35 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur">{destination.code}</span>}
                                    </div>
                                    <div className="p-4">
                                        {destination.region && <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-gold-deep"><MapPin className="h-3 w-3" />{destination.region}</p>}
                                        <h2 className="mt-1 font-serif text-xl text-ink">
                                            <Link to={`/treks/${trekId}`} className="after:absolute after:inset-0 after:content-['']">{destination.name}</Link>
                                        </h2>
                                        <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-moss">{destination.description}</p>
                                        <div className="mt-3 flex flex-wrap gap-2 text-[11px] text-moss">
                                            {destination.altitude && <span className="inline-flex items-center gap-1 rounded-full border border-gold/25 px-2.5 py-1"><Mountain className="h-3 w-3 text-gold-deep" />{destination.altitude}</span>}
                                            {destination.season && <span className="inline-flex items-center gap-1 rounded-full border border-gold/25 px-2.5 py-1"><CalendarDays className="h-3 w-3 text-gold-deep" />{destination.season}</span>}
                                        </div>
                                        <span className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">View trek <ArrowRight className="h-3.5 w-3.5 text-gold-deep transition-transform group-hover:translate-x-1" /></span>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>
        </>
    );
}
