// Season helpers. Sheet "season" values look like "Mar – Jun · Sep – Nov", "May – Oct",
// "Oct – Mar", "Winter", "All year". We expand them into a set of months (1–12).

const MONTH_RE =
    "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const MONTH_INDEX = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const toMonth = (token) => MONTH_INDEX[token.slice(0, 3)];

const KEYWORDS = [
    [/all[\s-]*year|year[\s-]*round|throughout|any\s*time/, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]],
    [/post[\s-]*monsoon/, [9, 10, 11]],
    [/pre[\s-]*monsoon/, [4, 5, 6]],
    [/monsoon|rainy/, [7, 8, 9]],
    [/winter/, [12, 1, 2]],
    [/spring/, [3, 4, 5]],
    [/summer/, [4, 5, 6]],
    [/autumn|fall/, [9, 10, 11]],
];

const cache = new Map();

export function getMonthSet(value) {
    const key = String(value || "");
    if (cache.has(key)) return cache.get(key);

    let text = key.toLowerCase().replace(/[–—−]/g, "-");
    const months = new Set();

    // 1) ranges: "mar - jun", "oct to mar" (wraps over the new year)
    const range = new RegExp(`\\b${MONTH_RE}[a-z]*\\s*(?:-|to|through|till|until)\\s*${MONTH_RE}\\b`, "g");
    text = text.replace(range, (_, a, b) => {
        let m = toMonth(a);
        const end = toMonth(b);
        for (let i = 0; i < 12; i++) {
            months.add(m);
            if (m === end) break;
            m = (m % 12) + 1;
        }
        return " ";
    });

    // 2) single months: "sep", "october"
    const single = new RegExp(`\\b${MONTH_RE}\\b`, "g");
    text = text.replace(single, (_, a) => {
        months.add(toMonth(a));
        return " ";
    });

    // 3) keywords: "winter", "all year"
    KEYWORDS.forEach(([re, list]) => {
        if (re.test(text)) list.forEach((m) => months.add(m));
    });

    cache.set(key, months);
    return months;
}

export const currentMonth = () => new Date().getMonth() + 1;

export const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];
export const currentMonthName = () => MONTH_NAMES[currentMonth() - 1];

// true / false when we can tell, null when the sheet has no (readable) season.
export function isInSeason(value, month = currentMonth()) {
    const set = getMonthSet(value);
    if (!set.size) return null;
    return set.has(month);
}

export const SEASONS = [
    { key: "winter", label: "Winter", hint: "Dec – Feb", months: [12, 1, 2] },
    { key: "spring", label: "Spring", hint: "Mar – May", months: [3, 4, 5] },
    { key: "summer", label: "Summer & Monsoon", hint: "Jun – Aug", months: [6, 7, 8] },
    { key: "autumn", label: "Autumn", hint: "Sep – Nov", months: [9, 10, 11] },
];

export function matchesSeason(value, seasonKey) {
    const season = SEASONS.find((s) => s.key === seasonKey);
    if (!season) return true;
    const set = getMonthSet(value);
    return season.months.some((m) => set.has(m));
}
