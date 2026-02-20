const express = require("express");

const router = express.Router();

const SOURCE_URL = "https://survey.stackoverflow.co/2023/";
const CACHE_TTL_MS = 1000 * 60 * 60 * 12;

let cache = {
    data: null,
    fetchedAt: 0
};

function decodeEntities(text) {
    return text
        .replace(/&nbsp;/g, " ")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, "\"");
}

function toPlainText(html) {
    return decodeEntities(
        html
            .replace(/<script[\s\S]*?<\/script>/gi, "\n")
            .replace(/<style[\s\S]*?<\/style>/gi, "\n")
            .replace(/<[^>]+>/g, "\n")
            .replace(/\r/g, "")
    );
}

function parseLanguagesFromSurvey(html) {
    const text = toPlainText(html);

    const sectionStart = text.indexOf("Programming, scripting, and markup languages");
    const sectionEnd = text.indexOf("Databases", sectionStart);

    if (sectionStart === -1 || sectionEnd === -1) {
        return [];
    }

    const section = text.slice(sectionStart, sectionEnd);
    const pattern = /^\s*([A-Za-z][A-Za-z0-9#+./()\- ,']+?)\s+(\d{1,2}(?:\.\d+)?)%\s+\d[\d,]*\s*$/gm;
    const entries = [];
    const seen = new Set();

    let match;
    while ((match = pattern.exec(section)) !== null) {
        const name = match[1].trim().replace(/\s+/g, " ");
        const percent = Number(match[2]);

        if (!name || Number.isNaN(percent) || percent <= 0 || percent > 100) {
            continue;
        }

        // Keep the first block (all respondents) and avoid duplicates from subsequent tabs.
        if (seen.has(name)) {
            continue;
        }

        seen.add(name);
        entries.push({ name, percent });
    }

    return entries.sort((a, b) => b.percent - a.percent);
}

function fallbackData() {
    return [
        { name: "JavaScript", percent: 63.61 },
        { name: "HTML/CSS", percent: 52.97 },
        { name: "Python", percent: 49.28 },
        { name: "SQL", percent: 48.66 },
        { name: "TypeScript", percent: 38.87 },
        { name: "Bash/Shell (all shells)", percent: 32.37 },
        { name: "Java", percent: 30.55 },
        { name: "C#", percent: 27.62 },
        { name: "C++", percent: 22.42 },
        { name: "C", percent: 19.34 },
        { name: "PHP", percent: 18.58 },
        { name: "Go", percent: 13.24 },
        { name: "Rust", percent: 13.05 },
        { name: "Kotlin", percent: 9.06 },
        { name: "Ruby", percent: 6.23 }
    ];
}

router.get("/languages", async (_req, res) => {
    try {
        if (cache.data && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
            return res.json(cache.data);
        }

        const response = await fetch(SOURCE_URL, {
            headers: {
                "User-Agent": "DevTrack-Compare/1.0"
            }
        });

        if (!response.ok) {
            throw new Error(`Failed to fetch source (${response.status})`);
        }

        const html = await response.text();
        const languages = parseLanguagesFromSurvey(html);
        const data = {
            source: SOURCE_URL,
            label: "Stack Overflow Developer Survey 2023",
            languages: languages.length ? languages : fallbackData()
        };

        cache = {
            data,
            fetchedAt: Date.now()
        };

        return res.json(data);
    } catch (error) {
        const data = {
            source: SOURCE_URL,
            label: "Stack Overflow Developer Survey 2023 (fallback)",
            languages: fallbackData()
        };
        return res.json(data);
    }
});

module.exports = router;

