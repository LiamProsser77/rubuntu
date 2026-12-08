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
const taskbarApps = document.getElementById("taskbar-apps");
const clock = document.getElementById("clock");

let bootTimer;
let highestWindowIndex = 10;
let activeWindow = null;
let draggingWindow = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

const windowStyles = document.createElement("style");

windowStyles.textContent = `
.app-window {
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.app-window.maximized {
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
    height: calc(100% - 64px) !important;
    max-width: none !important;
    max-height: none !important;
    border-radius: 0 !important;
}

.window-controls {
    display: flex;
    align-items: center;
    gap: 5px;
    margin-left: auto;
}

.window-controls button {
    width: 30px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 5px;
    background: rgba(255,255,255,0.12);
    color: white;
    cursor: pointer;
    font-size: 17px;
}

.window-controls button:hover {
    background: rgba(255,255,255,0.25);
}

.window-controls .window-close:hover {
    background: #c93636;
}

.window-titlebar {
    display: flex;
    align-items: center;
    justify-content: space-between;
}

.window-content {
    flex: 1;
    overflow: auto;
}

.taskbar-app-button {
    min-width: 85px;
    max-width: 160px;
    height: 38px;
    padding: 0 12px;
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 7px;
    background: rgba(255,255,255,0.1);
    color: white;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.taskbar-app-button:hover,
.taskbar-app-button.active {
    background: rgba(255,255,255,0.24);
    border-color: rgba(255,255,255,0.35);
}

.taskbar-app-button.minimized {
    opacity: 0.65;
}

.rubuntu-context-menu {
    position: fixed;
    z-index: 99999;
    min-width: 190px;
    padding: 5px;
    background: #211632;
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 8px;
    box-shadow: 0 8px 30px rgba(0,0,0,0.4);
    color: white;
}

.rubuntu-context-menu button {
    display: block;
    width: 100%;
    padding: 9px 12px;
    border: 0;
    border-radius: 5px;
    background: transparent;
    color: white;
    text-align: left;
    cursor: pointer;
    font: inherit;
}

.rubuntu-context-menu button:hover {
    background: rgba(255,255,255,0.14);
}

.rubuntu-context-menu .context-separator {
    height: 1px;
    margin: 5px 4px;
    background: rgba(255,255,255,0.16);
}

.desktop-shortcuts button.selected {
    outline: 1px solid rgba(255,255,255,0.65);
    background: rgba(255,255,255,0.15);
}
`;

document.head.appendChild(windowStyles);

let contextMenu = null;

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

    bootScreen.replaceChildren();

    const cursor = document.createElement("span");
    cursor.className = "boot-cursor";
    cursor.textContent = "_";

    bootScreen.appendChild(cursor);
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

setupForm.addEventListener("submit", async event => {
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

loginForm.addEventListener("submit", async event => {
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

startButton.addEventListener("click", event => {
    event.stopPropagation();
    closeContextMenu();
    startMenu.hidden = !startMenu.hidden;
});

document.addEventListener("click", event => {
    if (
        startMenu &&
        !startMenu.contains(event.target) &&
        !startButton.contains(event.target)
    ) {
        startMenu.hidden = true;
    }

    if (contextMenu && !contextMenu.contains(event.target)) {
        closeContextMenu();
    }
});

function closeContextMenu() {
    if (contextMenu) {
        contextMenu.remove();
        contextMenu = null;
    }
}

function showContextMenu(x, y, items) {
    closeContextMenu();

    contextMenu = document.createElement("div");
    contextMenu.className = "rubuntu-context-menu";

    items.forEach(item => {
        if (item.separator) {
            const separator = document.createElement("div");
            separator.className = "context-separator";
            contextMenu.appendChild(separator);
            return;
        }

        const button = document.createElement("button");
        button.textContent = item.label;

        button.addEventListener("click", () => {
            closeContextMenu();
            item.action();
        });

        contextMenu.appendChild(button);
    });

    document.body.appendChild(contextMenu);

    const menuRect = contextMenu.getBoundingClientRect();

    contextMenu.style.left = `${Math.min(x, window.innerWidth - menuRect.width - 8)}px`;
    contextMenu.style.top = `${Math.min(y, window.innerHeight - menuRect.height - 8)}px`;
}

function updateTaskbar() {
    if (!taskbarApps) {
        return;
    }

    taskbarApps.replaceChildren();

    desktop.querySelectorAll(".app-window").forEach(appWindow => {
        const button = document.createElement("button");
        button.className = "taskbar-app-button";
        button.textContent = appWindow.dataset.app;

        if (appWindow.hidden) {
            button.classList.add("minimized");
        }

        if (activeWindow === appWindow && !appWindow.hidden) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            if (appWindow.hidden) {
                appWindow.hidden = false;
                focusWindow(appWindow);
            } else if (activeWindow === appWindow) {
                minimizeWindow(appWindow);
            } else {
                focusWindow(appWindow);
            }

            updateTaskbar();
        });

        taskbarApps.appendChild(button);
    });
}

function focusWindow(appWindow) {
    if (!appWindow || !appWindow.isConnected) {
        activeWindow = null;
        updateTaskbar();
        return;
    }

    appWindow.hidden = false;
    activeWindow = appWindow;
    appWindow.style.zIndex = ++highestWindowIndex;

    updateTaskbar();
}

function minimizeWindow(appWindow) {
    if (!appWindow) {
        return;
    }

    appWindow.hidden = true;

    if (activeWindow === appWindow) {
        activeWindow = null;

        const otherWindows = Array.from(
            desktop.querySelectorAll(".app-window:not([hidden])")
        );

        if (otherWindows.length) {
            focusWindow(otherWindows[otherWindows.length - 1]);
        }
    }

    updateTaskbar();
}

function maximizeWindow(appWindow) {
    const isMaximized = appWindow.classList.toggle("maximized");

    const maximizeButton = appWindow.querySelector(".window-maximize");
    maximizeButton.textContent = isMaximized ? "❐" : "□";
    maximizeButton.setAttribute(
        "aria-label",
        isMaximized ? "Restore window" : "Maximize window"
    );
}

function closeWindow(appWindow) {
    if (!appWindow) {
        return;
    }

    appWindow.remove();

    if (activeWindow === appWindow) {
        activeWindow = null;

        const remainingWindows = Array.from(
            desktop.querySelectorAll(".app-window:not([hidden])")
        );

        if (remainingWindows.length) {
            focusWindow(remainingWindows[remainingWindows.length - 1]);
        }
    }

    updateTaskbar();
}

function closeActiveWindow() {
    if (activeWindow) {
        closeWindow(activeWindow);
    }
}

document.addEventListener("keydown", event => {
    if (event.key !== "Escape") {
        return;
    }

    if (contextMenu) {
        closeContextMenu();
        return;
    }

    if (startMenu && !startMenu.hidden) {
        startMenu.hidden = true;
        return;
    }

    if (activeWindow) {
        closeActiveWindow();
    }
});

function openApp(name) {
    startMenu.hidden = true;
    closeContextMenu();

    const existingWindows = Array.from(
        desktop.querySelectorAll(".app-window")
    );

    const existingWindow = existingWindows.find(
        windowElement => windowElement.dataset.app === name
    );

    if (existingWindow) {
        existingWindow.hidden = false;
        focusWindow(existingWindow);
        return;
    }

    const appWindow = document.createElement("section");
    appWindow.className = "app-window";
    appWindow.dataset.app = name;

    const titlebar = document.createElement("div");
    titlebar.className = "window-titlebar";

    const title = document.createElement("span");
    title.textContent = name;

    const controls = document.createElement("div");
    controls.className = "window-controls";

    const minimizeButton = document.createElement("button");
    minimizeButton.className = "window-minimize";
    minimizeButton.textContent = "−";
    minimizeButton.setAttribute("aria-label", "Minimize window");

    minimizeButton.addEventListener("click", event => {
        event.stopPropagation();
        minimizeWindow(appWindow);
    });

    const maximizeButton = document.createElement("button");
    maximizeButton.className = "window-maximize";
    maximizeButton.textContent = "□";
    maximizeButton.setAttribute("aria-label", "Maximize window");

    maximizeButton.addEventListener("click", event => {
        event.stopPropagation();
        maximizeWindow(appWindow);
    });

    const closeButton = document.createElement("button");
    closeButton.className = "window-close";
    closeButton.textContent = "×";
    closeButton.setAttribute("aria-label", "Close window");

    closeButton.addEventListener("click", event => {
        event.stopPropagation();
        closeWindow(appWindow);
    });

    controls.append(minimizeButton, maximizeButton, closeButton);
    titlebar.append(title, controls);

    const content = document.createElement("div");
    content.className = "window-content";

    appWindow.append(titlebar, content);
    desktop.appendChild(appWindow);

    appWindow.addEventListener("mousedown", () => {
        focusWindow(appWindow);
    });

    appWindow.addEventListener("contextmenu", event => {
        event.preventDefault();
        event.stopPropagation();

        focusWindow(appWindow);

        showContextMenu(event.clientX, event.clientY, [
            {
                label: "Minimize",
                action: () => minimizeWindow(appWindow)
            },
            {
                label: appWindow.classList.contains("maximized")
                    ? "Restore"
                    : "Maximize",
                action: () => maximizeWindow(appWindow)
            },
            { separator: true },
            {
                label: "Close",
                action: () => closeWindow(appWindow)
            }
        ]);
    });

    titlebar.addEventListener("mousedown", event => {
        if (
            event.target.closest(".window-controls") ||
            event.button !== 0 ||
            appWindow.classList.contains("maximized")
        ) {
            return;
        }

        focusWindow(appWindow);

        const rect = appWindow.getBoundingClientRect();

        draggingWindow = appWindow;
        dragOffsetX = event.clientX - rect.left;
        dragOffsetY = event.clientY - rect.top;

        event.preventDefault();
    });

    focusWindow(appWindow);
    loadAppContent(name, content);
    updateTaskbar();
}

document.addEventListener("mousemove", event => {
    if (!draggingWindow) {
        return;
    }

    const maxX = window.innerWidth - draggingWindow.offsetWidth;
    const maxY = window.innerHeight - draggingWindow.offsetHeight - 64;

    const x = Math.max(0, Math.min(event.clientX - dragOffsetX, maxX));
    const y = Math.max(0, Math.min(event.clientY - dragOffsetY, maxY));

    draggingWindow.style.left = `${x}px`;
    draggingWindow.style.top = `${y}px`;
});

document.addEventListener("mouseup", () => {
    draggingWindow = null;
});

desktop
