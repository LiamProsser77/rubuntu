const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const clock = document.getElementById("clock");
const desktop = document.getElementById("desktop");

startButton.addEventListener("click", () => {
    startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", (event) => {
    if (!startMenu.contains(event.target) && !startButton.contains(event.target)) {
        startMenu.hidden = true;
    }
});

function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
    });
}

updateClock();
setInterval(updateClock, 1000);

function openApp(name) {
    startMenu.hidden = true;

    const existingWindow = document.querySelector(`[data-app="${name}"]`);

    if (existingWindow) {
        existingWindow.style.display = "flex";
        existingWindow.style.zIndex = Date.now();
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

    appWindow.style.zIndex = Date.now();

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
                    <p>Customize your desktop.</p>
                    <h3>Appearance</h3>
                    <p>Rubuntu purple and orange theme.</p>
                    <h3>Audio</h3>
                    <p>Linux audio integration will connect to system audio services in the installed OS.</p>
                    <h3>Focusrite Scarlett 2i2</h3>
                    <p>Scarlett compatibility is a goal. Device detection and configuration require Linux audio integration.</p>
                </div>
            </div>
        `;

        content.querySelectorAll("[data-setting]").forEach((button) => {
            button.addEventListener("click", () => {
                content.querySelectorAll("[data-setting]").forEach((item) => {
                    item.classList.remove("active");
                });

                button.classList.add("active");

                const heading = content.querySelector(".settings-content h3");
                const paragraph = content.querySelector(".settings-content p");

                heading.textContent = button.dataset.setting;
                paragraph.textContent = `${button.dataset.setting} settings will appear here.`;
            });
        });
    } else if (name === "Files" || name === "Home") {
        content.innerHTML = `
            <h2>${name}</h2>
            <p>Your files and folders will appear here.</p>
            <p>Linux filesystem integration requires the installed Rubuntu system.</p>
        `;
    } else if (name === "Profile") {
        showProfile(content);
    } else if (name === "REAPER") {
        content.innerHTML = `
            <h2>REAPER</h2>
            <p>REAPER will launch as a real Linux application in the installed Rubuntu system.</p>
        `;
    } else if (name === "Brave Browser") {
        content.innerHTML = `
            <h2>Brave Browser</h2>
            <p>Brave will be installed and launched as a separate Linux application.</p>
        `;
    } else if (name === "Terminal") {
        content.innerHTML = `
            <h2>Terminal</h2>
            <p>Rubuntu terminal integration will be added later.</p>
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
    status.textContent = username ? `Signed in as ${username}` : "You are signed out.";

    content.append(heading, status);

    if (username) {
        const signOutButton = document.createElement("button");
        signOutButton.textContent = "Sign out";

        signOutButton.addEventListener("click", () => {
            localStorage.removeItem("rubuntu-username");
            showProfile(content);
        });

        content.appendChild(signOutButton);
    } else {
        const label = document.createElement("label");
        label.textContent = "Username";

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = "Enter your username";

        const signInButton = document.createElement("button");
        signInButton.textContent = "Sign in";

        signInButton.addEventListener("click", () => {
            const name = input.value.trim();

            if (!name) {
                alert("Please enter a username.");
                return;
            }

            localStorage.setItem("rubuntu-username", name);
            showProfile(content);
        });

        content.append(label, input, signInButton);
    }
}

document.querySelectorAll(".start-apps button").forEach((button) => {
    button.addEventListener("click", () => {
        openApp(button.textContent.trim());
    });
});

document.querySelectorAll(".desktop-shortcuts button").forEach((button) => {
    button.addEventListener("dblclick", () => {
        openApp(button.textContent.trim());
    });
});

const rubuntuIcon = document.querySelector("#desktop > .desktop-icon");

if (rubuntuIcon) {
    rubuntuIcon.addEventListener("dblclick", () => {
        openApp("Home");
    });
}

console.log("Rubuntu desktop loaded.");
