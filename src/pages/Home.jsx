import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Hero from "../components/Hero";
import StatsBand from "../components/StatsBand";
import DestinationCard from "../components/DestinationCard";
import ExperienceCard from "../components/ExperienceCard";
import AdventureCard from "../components/AdventureCard";
import TestimonialCard from "../components/TestimonialCard";
import DarkBanner from "../components/DarkBanner";
import WhyUs from "../components/WhyUs";
import InspirationGallery from "../components/InspirationGallery";
import Newsletter from "../components/Newsletter";
import { Reveal, SectionHeading } from "../components/Reveal";
import { CardGridSkeleton, TileSkeleton } from "../components/Skeletons";
import { useSiteContent } from "../lib/sheets";
import { currentMonthName, isInSeason } from "../lib/season";

// Compact destination bento: 5 tiles on desktop (7/5 then 4/4/4), swipeable row on phones.
const DEST_LAYOUT = [
    { className: "w-[78%] shrink-0 snap-start md:w-auto md:col-span-7", h: "h-[280px] md:h-[300px]" },
    { className: "w-[78%] shrink-0 snap-start md:w-auto md:col-span-5", h: "h-[280px] md:h-[300px]" },
    { className: "w-[78%] shrink-0 snap-start md:w-auto md:col-span-4", h: "h-[280px] md:h-[240px]" },
    { className: "w-[78%] shrink-0 snap-start md:w-auto md:col-span-4", h: "h-[280px] md:h-[240px]" },
    { className: "w-[78%] shrink-0 snap-start md:w-auto md:col-span-4", h: "h-[280px] md:h-[240px]" },
];

const BENTO = [
    "col-span-2 row-span-2",
    "col-span-2",
    "col-span-1",
    "col-span-1",
    "col-span-2",
    "col-span-1",
    "col-span-1",
];

export default function Home() {
    const { data, loading } = useSiteContent();
    const destinations = (data.destinations || []).slice(0, DEST_LAYOUT.length);
    const experiences = (data.experiences || []).slice(0, BENTO.length);
    const testimonials = data.testimonials || [];

    // Treks that are in season this month come first; otherwise fall back to the featured ones.
    const month = currentMonthName();
    const allTreks = data.treks || [];
    const seasonal = allTreks
        .filter((t) => isInSeason(t.season) === true)
        .sort((a, b) => Number(b.featured) - Number(a.featured));
    const showSeasonal = seasonal.length > 0;
    const trekPicks = (showSeasonal ? seasonal : data.adventures || []).slice(0, 4);

    return (
        <>
            <Hero />
            <StatsBand />
            {/* <Marquee /> */}

            <section id="adventures" className="bg-canvas py-20" data-testid="featured-adventures">
                <div className="mx-auto max-w-7xl px-5 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <SectionHeading
                            eyebrow={showSeasonal ? `In season · ${month}` : "Trek Collection"}
                            title={showSeasonal ? `Treks to do this ${month}.` : "Find a trail that feels like yours."}
                            description={
                                showSeasonal
                                    ? "Routes whose best season includes this month. Contact our team to confirm current departures, availability and package details."
                                    : "Compare the routes, landscapes and itinerary outlines. Contact our team to confirm current departures, availability and package details."
                            }
                        />
                        <Reveal delay={0.2}>
                            <Link to="/treks" className="group inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold-deep">
                                {showSeasonal ? `All ${seasonal.length} in season` : "All treks"}
                                <ArrowRight className="h-4 w-4 text-gold-deep transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                        </Reveal>
                    </div>
                    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {loading && trekPicks.length === 0
                            ? <CardGridSkeleton count={4} className="contents" />
                            : trekPicks.map((t, i) => <AdventureCard key={t.id} trip={t} delay={(i % 4) * 0.05} />)}
                    </div>
                    <div className="mt-8 text-center">
                        <Link to="/treks" className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink transition hover:border-gold hover:bg-beige">
                            Explore all treks <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>

            <section id="experiences" className="bg-beige py-16 md:py-20" data-testid="adventure-experiences">
                <div className="mx-auto max-w-7xl px-5 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <SectionHeading
                        eyebrow="Culture · Nature · Heritage"
                        title="Discover the soul of every destination."
                        description="From vibrant tribal festivals and ancient traditions to extraordinary landscapes and living heritage, explore experiences beyond the trail."
                           
                        />
                        <Reveal delay={0.2}>
                            <Link
                                to="/experiences"
                                data-testid="home-view-all-experiences"
                                className="group inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold-deep"
                            >
                                All Experiences
                                <ArrowRight className="h-4 w-4 text-gold-deep transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                        </Reveal>
                    </div>
                    
                    <div className="mt-10 grid grid-flow-dense auto-rows-[150px] grid-cols-2 gap-3 md:mt-12 md:auto-rows-[170px] md:grid-cols-4 md:gap-4">
                        {loading && experiences.length === 0
                            ? BENTO.map((layout, i) => <TileSkeleton key={i} className={layout} h="h-full" />)
                            : experiences.map((e, i) => (
                                  <ExperienceCard key={e.id} e={e} className={BENTO[i]} />
                              ))}
                    </div>
                </div>
            </section>

            <section id="destinations" className="bg-canvas py-16 md:py-20" data-testid="featured-destinations">
                <div className="mx-auto max-w-7xl px-5 lg:px-8">
                    <div className="flex flex-wrap items-end justify-between gap-6">
                        <SectionHeading
                            eyebrow="Featured Adventures"
                            title="Ranges that stay with you."
                            description="From the lush valleys of Northeast India to the majestic Himalayan landscapes of Uttarakhand — discover extraordinary destinations, one trail at a time."
                        />
                        <Reveal delay={0.2}>
                            <Link
                                to="/destinations"
                                data-testid="home-view-all-destinations"
                                className="group inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:text-gold-deep"
                            >
                                All Adventures
                                <ArrowRight className="h-4 w-4 text-gold-deep transition-transform duration-300 group-hover:translate-x-1" />
                            </Link>
                        </Reveal>
                    </div>
                    <div className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:mt-12 md:grid md:grid-cols-12 md:gap-4 md:overflow-visible md:px-0 md:pb-0">
                        {loading && destinations.length === 0
                            ? DEST_LAYOUT.map((layout, i) => (
                                  <div key={i} className={layout.className}>
                                      <TileSkeleton h={layout.h} />
                                  </div>
                              ))
                            : destinations.map((d, i) => (
                                  <DestinationCard key={d.id} d={d} className={DEST_LAYOUT[i].className} h={DEST_LAYOUT[i].h} />
                              ))}
                    </div>
                </div>
            </section>

            <DarkBanner />


            <WhyUs />
            {/* <InspirationGallery /> */}

            {testimonials.length > 0 && (
                <section className="defer-render bg-beige py-16 md:py-20" data-testid="testimonials-section">
                    <div className="mx-auto max-w-7xl px-5 lg:px-8">
                        <SectionHeading eyebrow="Traveller stories" title="Notes from the trail." description="Experiences shared by travellers who have journeyed with us." />
                        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                            {testimonials.map((t, i) => (
                                <TestimonialCard key={t.id} t={t} delay={(i % 4) * 0.08} />
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <Newsletter />
        </>
    );
}
