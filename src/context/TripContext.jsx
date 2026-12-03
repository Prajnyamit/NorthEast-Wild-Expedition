import { createContext, lazy, Suspense, useContext } from "react";

const TripOverlay = lazy(() => import("../components/TripOverlay"));

const TripContext = createContext(null);

export function TripProvider({ children }) {
    const openTrip = (trip) => {
        window.__openTrip && window.__openTrip(trip);
    };
    return (
        <TripContext.Provider value={{ openTrip }}>
            {children}
            <Suspense fallback={null}><TripOverlay /></Suspense>
        </TripContext.Provider>
    );
}

export const useTrips = () => useContext(TripContext);
