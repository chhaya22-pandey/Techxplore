document.addEventListener("DOMContentLoaded", function () {

const resumeInput = document.getElementById("resumeInput");
const analyzeBtn = document.getElementById("analyzeBtn");
const courseSelect = document.getElementById("courseSelect");

const skillsFoundDiv = document.getElementById("skillsFound");
const skillsGapDiv = document.getElementById("skillsGap");

const progressCircle = document.getElementById("progressCircle");
const progressText = document.getElementById("progressText");

let resumeText = "";

/* ================= COURSE SKILLS ================= */

const courseSkills = {

data_science: [
"python","sql","machine learning","data science",
"tensorflow","pandas","numpy","matplotlib","statistics"
],

full_stack: [
"html","css","javascript","react","node",
"mongodb","express","git"
],

cloud: [
"aws","docker","kubernetes","linux","terraform","devops"
],

cyber: [
"networking","linux","ethical hacking",
"penetration testing","cryptography","firewalls"
]

};

/* ================= READ PDF ================= */

resumeInput.addEventListener("change", function () {

const file = resumeInput.files[0];
if (!file) return;

const reader = new FileReader();

reader.onload = async function () {

try {

const typedArray = new Uint8Array(this.result);
const pdf = await pdfjsLib.getDocument({data: typedArray}).promise;

resumeText = "";

for (let i = 1; i <= pdf.numPages; i++) {
const page = await pdf.getPage(i);
const content = await page.getTextContent();
const strings = content.items.map(item => item.str);
resumeText += strings.join(" ").toLowerCase() + " ";
}

alert("Resume Uploaded Successfully ✅");

} catch (error) {
alert("Error reading PDF");
console.log(error);
}

};

reader.readAsArrayBuffer(file);

});

/* ================= ANALYZE ================= */

analyzeBtn.addEventListener("click", function () {

const selectedCourse = courseSelect.value;

if (!selectedCourse) {
alert("Please select a course");
return;
}

if (!resumeText) {
alert("Please upload resume first");
return;
}

const requiredSkills = courseSkills[selectedCourse];

const matchedSkills = requiredSkills.filter(skill =>
resumeText.includes(skill)
);

const missingSkills = requiredSkills.filter(skill =>
!resumeText.includes(skill)
);

const matchPercent = Math.round(
(matchedSkills.length / requiredSkills.length) * 100
);

/* UPDATE UI */

updateProgress(matchPercent);
displaySkills(matchedSkills, skillsFoundDiv, "success");
displaySkills(missingSkills, skillsGapDiv, "danger");

});

/* ================= PROGRESS ================= */

function updateProgress(percent) {

progressCircle.style.background =
`conic-gradient(#00ffae 0%, rgba(255,255,255,0.1) 0%)`;

progressText.innerText = "0%";

let current = 0;

const interval = setInterval(() => {

if (current >= percent) {
clearInterval(interval);
} else {
current++;
progressCircle.style.background =
`conic-gradient(#00ffae ${current}%, rgba(255,255,255,0.1) ${current}%)`;
progressText.innerText = current + "%";
}

}, 15);

}

/* ================= DISPLAY SKILLS ================= */

function displaySkills(skills, container, type) {

container.innerHTML = "";

if (skills.length === 0) {
container.innerHTML = "<p>None</p>";
return;
}

skills.forEach(skill => {

const span = document.createElement("span");
span.classList.add("badge", type);
span.innerText = skill.toUpperCase();

container.appendChild(span);

});

}

});
