/* HERO SLIDER */
let slides = document.querySelectorAll(".slide");
let index = 0;

setInterval(()=>{
slides[index].classList.remove("active");
index = (index + 1) % slides.length;
slides[index].classList.add("active");
},3000);


/* FEATURE TABS */
function openFeature(num){

let features = document.querySelectorAll(".feature-box");
let buttons = document.querySelectorAll(".tab-btn");

features.forEach(f => f.classList.remove("active"));
buttons.forEach(b => b.classList.remove("active"));

document.getElementById("feature"+num).classList.add("active");
buttons[num-1].classList.add("active");

}
