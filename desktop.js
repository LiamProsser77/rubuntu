// Rubuntu Desktop
// Main desktop interactions

const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const clock = document.getElementById("clock");

// Start menu
startButton.addEventListener("click", () => {
    startMenu.hidden = !startMenu.hidden;
});

// Close Start menu when clicking outside
document.addEventListener("click", (event) => {
    if (
        !startMenu.contains(event.target) &&
        !startButton.contains(event.target)
    ) {
        startMenu.hidden = true;
    }
});

// Live clock
function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);

// Application window manager
const desktop = document.getElementById("desktop");

function openApp(name) {
    startMenu.hidden = true;

    // Do not open duplicates
    const existingWindow = document.querySelector(
        `[data-app="${name}"]`
    );

    if (existingWindow) {
        existingWindow.style.display = "block";
        return;
    }

    const appWindow = document.createElement("section");

    appWindow.className = "app-window";
    appWindow.dataset.app = name;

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

    loadAppContent(name, content);
}

// Application content
function loadAppContent(name, content) {
    if (name === "Settings") {
        content.innerHTML = `
            <div class="settings-panel">
                <aside class="settings-sidebar">
                    <button class="active">Appearance</button>
                    <button>Sound</button>
                    <button>Devices</button>
                    <button>Keyboard</button>
                    <button>Users</button>
                    <button>About</button>
                </aside>

                <div class="settings-content">
                    <h2>Rubuntu Settings</h2>
                    <p>Customize your desktop.</p>

                    <h3>Appearance</h3>
                    <p>Rubuntu purple and orange theme</p>

                    <h3>Audio</h3>
                    <p>
                        Audio device configuration will be connected
                        to Linux audio services in the real OS.
                    </p>

                    <h3>Focusrite Scarlett 2i2</h3>
                    <p>
                        Scarlett support is a compatibility goal.
                        Actual device detection and controls require
                        Linux audio integration.
                    </p>
                </div>
            </div>
        `;
    }

    else if (name === "Files" || name === "Home") {
        content.innerHTML = `
            <h2>${name}</h2>
            <p>Your files and folders will appear here.</p>
            <p>Linux filesystem integration is coming next.</p>
        `;
    }

    else if (name === "Profile") {
        showProfile(content);
    }

    else if (name === "REAPER") {
        content.innerHTML = `
            <h2>REAPER</h2>
            <p>
                REAPER will launch as a real Linux application
                in the installed Rubuntu system.
            </p>
        `;
    }

    else if (name === "Brave Browser") {
        content.innerHTML = `
            <h2>Brave Browser</h2>
            <p>
                Brave will be installed and launched as a
                separate Linux application.
            </p>
        `;
    }

    else if (name === "Terminal") {
        content.innerHTML = `
            <h2>Terminal</h2>
            <p>Rubuntu terminal integration will be added later.</p>
        `;
    }

    else if (name === "LibreOffice Calc") {
        content.innerHTML = `
            <h2>LibreOffice Calc</h2>
            <p>LibreOffice will launch as a real Linux application.</p>
        `;
    }
}

// Profile and user session
function showProfile(content) {
    const username = localStorage.getItem("rubuntu-username");

    content.innerHTML = `
        <h2>Profile</h2>

        <p id="profile-status">
            ${username
                ? `Signed in as ${username}`
                : "You are signed out."}
        </p>

        <div id="profile-controls">
            ${
                username
                ? `<button id="sign-out">Sign out</button>`
                : `
                    <label for="username">Username</label>
                    <input id="username" type="text"
                        placeholder="Enter your username">
                    <button id="sign-in">Sign in</button>
                `
            }
        </div>
    `;

    const signInButton = content.querySelector("#sign-in");

    if (signInButton) {
        signInButton.addEventListener("click", () => {
            const input = content.querySelector("#username");
            const name = input.value.trim();

            if (!name) {
                alert("Please enter a username.");
                return;
            }

            localStorage.setItem("rubuntu-username", name);
            showProfile(content);
        });
    }

    const signOutButton = content.querySelector("#sign-out");

    if (signOutButton) {
        signOutButton.addEventListener("click", () => {
            localStorage.removeItem("rubuntu-username");
            showProfile(content);
        });
    }
}

// Start menu application buttons
document.querySelectorAll(".start-apps button").forEach((button) => {
    button.addEventListener("click", () => {
        openApp(button.textContent.trim());
    });
});

// Desktop icon
const desktopIcon = document.querySelector(".desktop-icon");

desktopIcon.addEventListener("dblclick", () => {
    openApp("Home");
});

console.log("Rubuntu desktop loaded.");
