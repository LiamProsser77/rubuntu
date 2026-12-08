const bootScreen = document.getElementById("boot-screen");
const logoScreen = document.getElementById("logo-screen");
const setupWizard = document.getElementById("setup-wizard");
const loginScreen = document.getElementById("login-screen");
const desktop = document.getElementById("desktop");

const setupForm = document.getElementById("setup-form");
const setupName = document.getElementById("setup-name");
const setupPassword = document.getElementById("setup-password");
const setupPasswordConfirm = document.getElementById("setup-password-confirm");
const setupCountry = document.getElementById("setup-country");
const setupTimezone = document.getElementById("setup-timezone");
const setupError = document.getElementById("setup-error");

const loginForm = document.getElementById("login-form");
const loginPassword = document.getElementById("login-password");
const loginUsername = document.getElementById("login-username");
const loginError = document.getElementById("login-error");

const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const clock = document.getElementById("clock");

let bootTimer;
let highestWindowIndex = 10;

function hideScreens() {
    bootScreen.hidden = true;
    logoScreen.hidden = true;
    setupWizard.hidden = true;
    loginScreen.hidden = true;
    desktop.hidden = true;
}

function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

function startClock() {
    updateClock();
    setInterval(updateClock, 1000);
}

function showBootScreen() {
    clearTimeout(bootTimer);
    hideScreens();
    bootScreen.hidden = false;

    bootTimer = setTimeout(() => {
        bootScreen.hidden = true;
        logoScreen.hidden = false;

        bootTimer = setTimeout(() => {
            logoScreen.hidden = true;

            if (localStorage.getItem("rubuntu-password-hash")) {
                showLogin();
            } else {
                showSetup();
            }
        }, 2000);
    }, 5000);
}

function showSetup() {
    hideScreens();
    setupWizard.hidden = false;
    setupError.textContent = "";
}

function showLogin() {
    hideScreens();
    loginScreen.hidden = false;
    loginError.textContent = "";

    const username = localStorage.getItem("rubuntu-username");

    loginUsername.textContent = username
        ? `Welcome back, ${username}`
        : "Welcome back";

    loginPassword.value = "";
    loginPassword.focus();
}

function showDesktop() {
    hideScreens();
    desktop.hidden = false;
    startMenu.hidden = true;
    updateClock();
}

async function hashPassword(password) {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error("Secure password storage is unavailable in this browser.");
    }

    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

setupForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = setupName.value.trim();
    const password = setupPassword.value;
    const confirmation = setupPasswordConfirm.value;
    const country = setupCountry.value;
    const timezone = setupTimezone.value;

    setupError.textContent = "";

    if (!name || !password || !confirmation || !country || !timezone) {
        setupError.textContent = "Please complete every field.";
        return;
    }

    if (password.length < 8) {
        setupError.textContent = "Your password must be at least 8 characters.";
        return;
    }

    if (password !== confirmation) {
        setupError.textContent = "Your passwords do not match.";
        return;
    }

    try {
        const passwordHash = await hashPassword(password);

        localStorage.setItem("rubuntu-username", name);
        localStorage.setItem("rubuntu-password-hash", passwordHash);
        localStorage.setItem("rubuntu-country", country);
        localStorage.setItem("rubuntu-timezone", timezone);

        showDesktop();
    } catch (error) {
        setupError.textContent = error.message;
    }
});

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginError.textContent = "";

    try {
        const enteredHash = await hashPassword(loginPassword.value);
        const savedHash = localStorage.getItem("rubuntu-password-hash");

        if (enteredHash !== savedHash) {
            loginError.textContent = "Incorrect password.";
            loginPassword.value = "";
            loginPassword.focus();
            return;
        }

        showDesktop();
    } catch (error) {
        loginError.textContent = error.message;
    }
});

startButton.addEventListener("click", (event) => {
    event.stopPropagation();
    startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", (event) => {
    if (
        startMenu &&
        !startMenu.contains(event.target) &&
        !startButton.contains(event.target)
    ) {
        startMenu.hidden = true;
    }
});

function openApp(name) {
    startMenu.hidden = true;

    const existingWindows = Array.from(
        desktop.querySelectorAll(".app-window")
    );

    const existingWindow = existingWindows.find(
        windowElement => windowElement.dataset.app === name
    );

    if (existingWindow) {
        existingWindow.style.display = "flex";
        existingWindow.style.zIndex = ++highestWindowIndex;
        return;
    }

    const appWindow = document.createElement("section");
    appWindow.className = "app-window";
    appWindow.dataset.app = name;
    appWindow.style.zIndex = ++highestWindowIndex;

    const titlebar = document.createElement("div");
    titlebar.className = "window-titlebar";

    const title = document.createElement("span");
    title.textContent = name;

    const closeButton = document.createElement("button");
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close window");

    closeButton.addEventListener("click", () => {
        appWindow.remove();
    });

    titlebar.append(title, closeButton);

    const content = document.createElement("div");
    content.className = "window-content";

    appWindow.append(titlebar, content);
    desktop.appendChild(appWindow);

    appWindow.addEventListener("mousedown", () => {
        appWindow.style.zIndex = ++highestWindowIndex;
    });

    loadAppContent(name, content);
}

function loadAppContent(name, content) {
    if (name === "Settings") {
        content.innerHTML = `
            <div class="settings-panel">
                <aside class="settings-sidebar">
                    <button class="active" data-setting="Appearance">Appearance</button>
                    <button data-setting="Sound">Sound</button>
                    <button data-setting="Devices">Devices</button>
                    <button data-setting="Keyboard">Keyboard</button>
                    <button data-setting="Users">Users</button>
                    <button data-setting="About">About</button>
                </aside>
                <div class="settings-content">
                    <h2>Rubuntu Settings</h2>
                    <h3>Appearance</h3>
                    <p>Rubuntu purple and orange theme.</p>
                </div>
            </div>
        `;

        content.querySelectorAll("[data-setting]").forEach(button => {
            button.addEventListener("click", () => {
                content.querySelectorAll("[data-setting]").forEach(item => {
                    item.classList.remove("active");
                });

                button.classList.add("active");

                const settingsContent = content.querySelector(".settings-content");
                const heading = settingsContent.querySelector("h3");
                const paragraph = settingsContent.querySelector("p");

                heading.textContent = button.dataset.setting;

                const descriptions = {
                    Appearance: "Customize the Rubuntu desktop appearance.",
                    Sound: "Audio device configuration will be connected to Linux audio services.",
                    Devices: "Connected devices will appear here.",
                    Keyboard: "Keyboard settings will appear here.",
                    Users: "User account settings will appear here.",
                    About: "Rubuntu is an Ubuntu-based desktop operating system."
                };

                paragraph.textContent = descriptions[button.dataset.setting];
            });
        });
    } else if (name === "Files" || name === "Home") {
        content.innerHTML = `
            <h2>${name}</h2>
            <p>Your files and folders will appear here.</p>
            <p>Real file access requires the installed Rubuntu system.</p>
        `;
    } else if (name === "Profile") {
        showProfile(content);
    } else if (name === "REAPER") {
        content.innerHTML = `
            <h2>REAPER</h2>
            <p>REAPER will launch as a real Linux application in the installed Rubuntu system.</p>
            <p>Audio interface support, including the Focusrite Scarlett 2i2, requires Linux audio integration and hardware testing.</p>
        `;
    } else if (name === "Brave Browser") {
        content.innerHTML = `
            <h2>Brave Browser</h2>
            <p>Brave will launch as a separate Linux application in the installed system.</p>
        `;
    } else if (name === "Terminal") {
        content.innerHTML = `
            <h2>Terminal</h2>
            <p>Terminal integration will be added to the installed Rubuntu system.</p>
        `;
    } else if (name === "LibreOffice Calc") {
        content.innerHTML = `
            <h2>LibreOffice Calc</h2>
            <p>LibreOffice Calc will launch as a real Linux application in the installed system.</p>
        `;
    }
}

function showProfile(content) {
    const username = localStorage.getItem("rubuntu-username");

    content.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "Profile";

    const status = document.createElement("p");
    status.textContent = username
        ? `Signed in as ${username}`
        : "No user is signed in.";

    content.append(heading, status);

    const country = localStorage.getItem("rubuntu-country");
    const timezone = localStorage.getItem("rubuntu-timezone");

    if (country && timezone) {
        const details = document.createElement("p");
        details.textContent = `Country: ${country} | Time zone: ${timezone}`;
        content.appendChild(details);
    }
}

function signOut() {
    desktop.querySelectorAll(".app-window").forEach(windowElement => {
        windowElement.remove();
    });

    showLogin();
}

function restart() {
    desktop.querySelectorAll(".app-window").forEach(windowElement => {
        windowElement.remove();
    });

    showBootScreen();
}

function shutdown() {
    clearTimeout(bootTimer);
    hideScreens();

    bootScreen.hidden = false;
    bootScreen.replaceChildren();

    const message = document.createElement("div");
    message.className = "shutdown-message";
    message.textContent = "Rubuntu is shut down.";

    const powerButton = document.createElement("button");
    powerButton.textContent = "Power on";
    powerButton.addEventListener("click", () => {
        bootScreen.innerHTML = '<div class="boot-cursor">_</div>';
        showBootScreen();
    });

    bootScreen.append(message, powerButton);
}

document.querySelectorAll(".start-apps button").forEach(button => {
    button.addEventListener("click", () => {
        openApp(button.dataset.app || button.textContent.trim());
    });
});

document.querySelectorAll(".desktop-shortcuts button").forEach(button => {
    button.addEventListener("dblclick", () => {
        openApp(button.dataset.app || button.textContent.trim());
    });
});

document.getElementById("sign-out-button")?.addEventListener("click", signOut);
document.getElementById("restart-button")?.addEventListener("click", restart);
document.getElementById("shutdown-button")?.addEventListener("click", shutdown);

startClock();
showBootScreen();
