import { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { initLenis, scrollTop } from "./lib/lenis";
import { TripProvider } from "./context/TripContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BackToTop from "./components/BackToTop";
import Home from "./pages/Home";
import { PageSkeleton } from "./components/Skeletons";
import { loaders, prefetchRoutesWhenIdle, addPreconnect } from "./lib/routes";

const TrekDetails = lazy(loaders.trekDetails);
const ExperienceDetails = lazy(loaders.experienceDetails);
const Treks = lazy(loaders.treks);
const Destinations = lazy(loaders.destinations);
const Experiences = lazy(loaders.experiences);
const About = lazy(loaders.about);

prefetchRoutesWhenIdle();
addPreconnect([
    "https://docs.google.com",
    "https://lh3.googleusercontent.com",
    "https://images.unsplash.com",
    "https://images.pexels.com",
]);

function ScrollManager() {
    const { pathname } = useLocation();
    useEffect(() => {
        scrollTop();
    }, [pathname]);
    return null;
}

const PageFallback = PageSkeleton;

export default function App() {
    useEffect(() => {
        initLenis();
    }, []);

    return (
        <BrowserRouter>
            <ScrollManager />
            <TripProvider>
                <div className="grain-overlay" aria-hidden="true" />
                <Navbar />
                <main>
                    <Suspense fallback={<PageFallback />}>
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/treks" element={<Treks />} />
                            <Route path="/treks/:id" element={<TrekDetails />} />
                            <Route path="/experiences/:id" element={<ExperienceDetails />} />
                            <Route path="/destinations" element={<Destinations />} />
                            <Route path="/experiences" element={<Experiences />} />
                            <Route path="/about" element={<About />} />
                            <Route path="*" element={<Home />} />
                        </Routes>
                    </Suspense>
                </main>
                <Footer />
                <BackToTop />
                <Toaster
                    position="bottom-right"
                    toastOptions={{
                        style: {
                            background: "#112217",
                            border: "1px solid rgba(194,157,89,0.35)",
                            color: "#F4EFE6",
                        },
                    }}
                />
            </TripProvider>
        </BrowserRouter>
    );
}