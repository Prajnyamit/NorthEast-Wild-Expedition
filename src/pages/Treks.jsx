import { useMemo, useState } from "react";
import { ArrowRight, Search, MessageCircle, Sun } from "lucide-react";
import AdventureCard from "../components/AdventureCard";
import { CardGridSkeleton } from "../components/Skeletons";
import PageHeader from "../components/PageHeader";
import { useSiteContent } from "../lib/sheets";
import { SEASONS, currentMonth, currentMonthName, isInSeason, matchesSeason } from "../lib/season";

const WHATSAPP_NUMBER = "918822565517";
const EMPTY_TREKS = [];

const chip = (active) =>
    `inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
        active ? "border-gold bg-gold text-charcoal" : "border-ink/15 bg-white text-moss hover:border-gold/60"
    }`;

export default function Treks() {
    const { data, loading, error } = useSiteContent();
    const treks = data.treks ?? EMPTY_TREKS;
    const [query, setQuery] = useState("");
    const [region, setRegion] = useState("All regions");
    // null = "not chosen yet": we default to "in season now" when there is something to show
    const [seasonChoice, setSeasonChoice] = useState(null);

    const month = currentMonth();
    const monthName = currentMonthName();

    const regions = useMemo(
        () => ["All regions", ...Array.from(new Set(treks.map((t) => t.region).filter(Boolean))).sort()],
        [treks]
    );

    const nowCount = useMemo(() => treks.filter((t) => isInSeason(t.season, month) === true).length, [treks, month]);
    const season = seasonChoice ?? (nowCount > 0 ? "now" : "all");

    const seasonCounts = useMemo(
        () => Object.fromEntries(SEASONS.map((s) => [s.key, treks.filter((t) => matchesSeason(t.season, s.key)).length])),
        [treks]
    );

    const visibleTreks = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = treks.filter((trek) => {
            if (region !== "All regions" && trek.region !== region) return false;
            if (season === "now" && isInSeason(trek.season, month) !== true) return false;
            if (season !== "now" && season !== "all" && !matchesSeason(trek.season, season)) return false;
            if (!q) return true;
            return [trek.title, trek.name, trek.region, trek.description, trek.season]
                .filter(Boolean).join(" ").toLowerCase().includes(q);
        });
        // when browsing everything, put what is in season right now first
        if (season === "all") {
            return [...list].sort(
                (a, b) => Number(isInSeason(b.season, month) === true) - Number(isInSeason(a.season, month) === true)
            );
        }
        return list;
    }, [treks, query, region, season, month]);

    const filtersActive = query || region !== "All regions" || season !== (nowCount > 0 ? "now" : "all");
    const reset = () => { setQuery(""); setRegion("All regions"); setSeasonChoice(null); };

    const enquiryLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Hi Northeast Wild Expedition! Please help me compare the available treks, dates and package details."
    )}`;

    return (
        <>
            <PageHeader
                eyebrow="Trek collection"
                title="Choose your next trail."
                description="Explore Himalayan routes by landscape, region and season. Open any trek to review its route outline, then contact our team to confirm current departures, permits, availability and pricing."
            />
            <section className="min-h-[60vh] bg-canvas pb-20 pt-8" data-testid="treks-page">
                <div className="mx-auto max-w-7xl px-5 lg:px-8">
                    {/* Compact filter bar */}
                    <div className="mb-6 rounded-2xl border border-ink/10 bg-white p-4 md:p-5">
                        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]">
                            <label className="flex items-center gap-3 rounded-xl border border-ink/15 bg-canvas px-4 py-2.5">
                                <Search className="h-4 w-4 shrink-0 text-moss" />
                                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search trek or destination" aria-label="Search treks" className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-moss/70" />
                            </label>
                            <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Filter by region" className="rounded-xl border border-ink/15 bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-gold">
                                {regions.map((item) => <option key={item} value={item}>{item}</option>)}
                            </select>
                            <a href={enquiryLink} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-beige transition hover:bg-olive">
                                <MessageCircle className="h-4 w-4" /> Trek advice
                            </a>
                        </div>

                        <div className="no-scrollbar -mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" data-testid="season-filters" role="group" aria-label="Filter by season">
                            <button type="button" onClick={() => setSeasonChoice("now")} className={chip(season === "now")} disabled={nowCount === 0 && !loading} title={nowCount === 0 ? `No treks list ${monthName} as a best month` : undefined}>
                                <Sun className="h-3.5 w-3.5" /> In season · {monthName}
                                <span className="opacity-60">{nowCount}</span>
                            </button>
                            <button type="button" onClick={() => setSeasonChoice("all")} className={chip(season === "all")}>
                                All seasons <span className="opacity-60">{treks.length}</span>
                            </button>
                            {SEASONS.map((s) => (
                                <button key={s.key} type="button" onClick={() => setSeasonChoice(s.key)} className={chip(season === s.key)}>
                                    {s.label} <span className="hidden opacity-60 sm:inline">{s.hint}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading && treks.length === 0 && <CardGridSkeleton count={8} />}
                    {error && treks.length === 0 && <p className="py-14 text-center text-sm text-moss">Could not load treks right now. Please try again shortly.</p>}
                    {!loading && !error && treks.length === 0 && <p className="py-14 text-center text-sm text-moss">No treks are listed yet.</p>}

                    {treks.length > 0 && (
                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-moss">
                                <strong className="text-ink">{visibleTreks.length}</strong> {visibleTreks.length === 1 ? "trek" : "treks"}
                                {season === "now" && <> suited to <strong className="text-ink">{monthName}</strong></>}
                            </p>
                            {filtersActive && (
                                <button type="button" onClick={season === "now" && !query && region === "All regions" ? () => setSeasonChoice("all") : reset} className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep hover:text-ink">
                                    {season === "now" && !query && region === "All regions" ? "Show all seasons" : "Clear filters"}
                                </button>
                            )}
                            {!filtersActive && season === "now" && (
                                <button type="button" onClick={() => setSeasonChoice("all")} className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep hover:text-ink">Show all seasons</button>
                            )}
                        </div>
                    )}

                    {visibleTreks.length > 0 ? (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {visibleTreks.map((trek, index) => <AdventureCard key={trek.id} trip={trek} delay={(index % 4) * 0.04} />)}
                        </div>
                    ) : treks.length > 0 ? (
                        <div className="rounded-2xl border border-dashed border-ink/20 px-6 py-12 text-center">
                            <p className="font-serif text-2xl text-ink">No matching trails found.</p>
                            <p className="mt-2 text-sm text-moss">Try another season, search term or region.</p>
                            <button type="button" onClick={reset} className="mt-5 text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep hover:text-ink">Reset filters</button>
                        </div>
                    ) : null}

                    <div className="mt-12 rounded-2xl bg-beige p-6 md:flex md:items-center md:justify-between md:p-7">
                        <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-deep">Need a little help?</p>
                            <h2 className="mt-2 font-serif text-2xl text-ink">Not sure which trek is right for you?</h2>
                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-moss">Tell us your preferred dates, experience level and the kind of landscape you want to explore. We can help you understand the options.</p>
                        </div>
                        <a href={enquiryLink} target="_blank" rel="noreferrer" className="mt-5 inline-flex shrink-0 items-center gap-2 rounded-full bg-gold px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-charcoal transition hover:bg-glow md:mt-0">Talk to our team <ArrowRight className="h-4 w-4" /></a>
                    </div>
                </div>
            </section>
        </>
    );
}
