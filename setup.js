// Rubuntu First-Boot Setup

const steps = document.querySelectorAll(".setup-step");

function showStep(stepId) {
    steps.forEach((step) => {
        step.classList.toggle("active", step.id === stepId);
    });
}

// Move through setup screens
document.querySelectorAll(".setup-next").forEach((button) => {
    button.addEventListener("click", () => {
        const nextStep = button.dataset.next;

        if (nextStep) {
            showStep(nextStep);
        }
    });
});

// Finish setup
const finishButton = document.getElementById("finish-setup");

finishButton.addEventListener("click", () => {
    const keyboard = document.getElementById("keyboard-layout").value;
    const country = document.getElementById("country").value;

    if (!country) {
        alert("Please select your country.");
        return;
    }

    // Save setup preferences for this browser prototype
    const preferences = {
        keyboard: keyboard,
        country: country,
        completed: true
    };

    localStorage.setItem(
        "rubuntu-settings",
        JSON.stringify(preferences)
    );

    showStep("finishing-step");

    // Demo transition into desktop
    const status = document.querySelector(".setup-status");

    status.textContent = "Starting Rubuntu...";

    setTimeout(() => {
        window.location.href = "index.html";
    }, 1200);
});

// Skip setup if already completed in this browser
const savedSettings = localStorage.getItem("rubuntu-settings");

if (savedSettings) {
    try {
        const settings = JSON.parse(savedSettings);

        if (settings.completed === true) {
            window.location.replace("index.html");
        }
    } catch (error) {
        localStorage.removeItem("rubuntu-settings");
    }
}

console.log("Rubuntu setup loaded.");
