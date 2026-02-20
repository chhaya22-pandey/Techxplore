const languageOne = document.getElementById("languageOne");
const languageTwo = document.getElementById("languageTwo");
const compareBtn = document.getElementById("compareBtn");
const sourceText = document.getElementById("sourceText");
const result = document.getElementById("result");
const summaryText = document.getElementById("summaryText");
const langOneLabel = document.getElementById("langOneLabel");
const langTwoLabel = document.getElementById("langTwoLabel");
const langOneFill = document.getElementById("langOneFill");
const langTwoFill = document.getElementById("langTwoFill");
const langOneInfoTitle = document.getElementById("langOneInfoTitle");
const langTwoInfoTitle = document.getElementById("langTwoInfoTitle");
const langOneInfoText = document.getElementById("langOneInfoText");
const langTwoInfoText = document.getElementById("langTwoInfoText");

let languageData = [];
const LANGUAGE_DEFINITIONS = {
    "JavaScript": "JavaScript is a high-level scripting language used to build interactive web pages and modern web apps.",
    "HTML/CSS": "HTML structures web content and CSS styles it. Together, they are core technologies for front-end web design.",
    "Python": "Python is a readable, general-purpose language used in web development, AI, automation, and data science.",
    "SQL": "SQL is a query language used to store, manage, and retrieve data from relational databases.",
    "TypeScript": "TypeScript is JavaScript with static typing, used to build safer and more maintainable applications.",
    "Java": "Java is a widely used object-oriented language known for portability across platforms and enterprise use.",
    "C#": "C# is a modern language by Microsoft commonly used for .NET apps, web backends, and game development.",
    "C++": "C++ is a high-performance language used for systems programming, game engines, and performance-critical software.",
    "PHP": "PHP is a server-side scripting language widely used to build dynamic websites and web applications.",
    "Go": "Go is a simple and fast language designed by Google, popular for backend services and cloud systems.",
    "Rust": "Rust is a systems language focused on memory safety and speed without using a garbage collector.",
    "Kotlin": "Kotlin is a concise language used for Android development and modern backend development.",
    "Ruby": "Ruby is an expressive language known for developer productivity, often used with Ruby on Rails.",
    "C": "C is a foundational systems programming language used in operating systems and embedded software.",
    "Bash/Shell (all shells)": "Bash and shell scripting are used to automate command-line tasks and manage servers."
};

function setPlaceholder(selectEl, text) {
    selectEl.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = text;
    placeholder.disabled = true;
    placeholder.selected = true;
    selectEl.appendChild(placeholder);
}

function fallbackLanguages() {
    return [
        { name: "JavaScript", percent: 63.61 },
        { name: "HTML/CSS", percent: 52.97 },
        { name: "Python", percent: 49.28 },
        { name: "SQL", percent: 48.66 },
        { name: "TypeScript", percent: 38.87 },
        { name: "Java", percent: 30.55 },
        { name: "C#", percent: 27.62 },
        { name: "C++", percent: 22.42 },
        { name: "PHP", percent: 18.58 },
        { name: "Go", percent: 13.24 }
    ];
}

function populateDropdowns(languages) {
    setPlaceholder(languageOne, "Select first language");
    setPlaceholder(languageTwo, "Select second language");

    languages.forEach((item) => {
        const option1 = document.createElement("option");
        option1.value = item.name;
        option1.textContent = `${item.name} (${item.percent}%)`;

        const option2 = option1.cloneNode(true);
        languageOne.appendChild(option1);
        languageTwo.appendChild(option2);
    });

    if (languages.length >= 2) {
        languageOne.selectedIndex = 1;
        languageTwo.selectedIndex = 2;
    }
}

function getLanguageByName(name) {
    return languageData.find((x) => x.name === name);
}

function renderCompare() {
    const selectedOne = languageOne.value;
    const selectedTwo = languageTwo.value;

    if (!selectedOne || !selectedTwo) {
        alert("Please select both languages.");
        return;
    }

    if (selectedOne === selectedTwo) {
        alert("Please select two different languages.");
        return;
    }

    const lang1 = getLanguageByName(selectedOne);
    const lang2 = getLanguageByName(selectedTwo);

    if (!lang1 || !lang2) {
        alert("Language data not available. Please reload page.");
        return;
    }

    const diff = Math.abs(lang1.percent - lang2.percent).toFixed(2);
    const moreUsed = lang1.percent > lang2.percent ? lang1.name : lang2.name;

    langOneLabel.textContent = `${lang1.name}: ${lang1.percent}%`;
    langTwoLabel.textContent = `${lang2.name}: ${lang2.percent}%`;
    langOneFill.style.width = `${lang1.percent}%`;
    langTwoFill.style.width = `${lang2.percent}%`;

    summaryText.textContent = `${moreUsed} is used ${diff}% more (based on survey percentage).`;
    langOneInfoTitle.textContent = lang1.name;
    langTwoInfoTitle.textContent = lang2.name;
    langOneInfoText.textContent = LANGUAGE_DEFINITIONS[lang1.name] || `${lang1.name} is a programming language used in software development.`;
    langTwoInfoText.textContent = LANGUAGE_DEFINITIONS[lang2.name] || `${lang2.name} is a programming language used in software development.`;

    result.classList.remove("hidden");
}

async function loadLanguages() {
    try {
        setPlaceholder(languageOne, "Loading languages...");
        setPlaceholder(languageTwo, "Loading languages...");

        const res = await fetch("/api/compare/languages");
        if (!res.ok) {
            throw new Error("Failed to load language data");
        }

        const data = await res.json();
        languageData = Array.isArray(data.languages) ? data.languages : [];

        if (!languageData.length) {
            languageData = fallbackLanguages();
        }

        sourceText.textContent = `Source: ${data.label || "Open source data"} (${data.source || "N/A"})`;
        populateDropdowns(languageData);
    } catch (error) {
        languageData = fallbackLanguages();
        sourceText.textContent = "Source: Open source fallback dataset";
        populateDropdowns(languageData);
    }
}

compareBtn.addEventListener("click", renderCompare);
loadLanguages();
