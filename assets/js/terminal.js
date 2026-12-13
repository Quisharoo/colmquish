// The page's <main id="content"> is the only copy of the site's content.
// Without JavaScript it is the page. With it, each <section data-cmd> becomes a
// command, each <a data-open> becomes an "open" command, and search reads the
// same text.

const themes = ["midnight", "phosphor", "amber", "matrix", "contrast"];

const state = {
  history: [],
  historyIndex: 0,
  theme: localStorage.getItem("terminal-theme") || "midnight",
};

const content = document.getElementById("content");
const sections = [...content.querySelectorAll("section[data-cmd]")];
const links = Object.fromEntries(
  [...content.querySelectorAll("a[data-open]")].map((a) => [a.dataset.open, a.href]),
);

const say = (html) => `\n  ${html}\n`;
const cmd = (name) => `<span class="cmd">${name}</span>`;
const linkTo = (url, text) =>
  `<a href="${url}" target="_blank" rel="noopener">${text}</a>`;

const commands = {};

for (const section of sections) {
  commands[section.dataset.cmd] = {
    desc: section.dataset.desc,
    fn: () => section.cloneNode(true),
  };
}

for (const [name, url] of Object.entries(links)) {
  commands[name] = {
    desc: `open ${name}`,
    fn: () => {
      window.open(url, "_blank", "noopener,noreferrer");
      return say(
        `<span class="success">opening ${name}...</span>\n  ${linkTo(url, '<span class="muted">tap here if nothing opened</span>')}`,
      );
    },
  };
}

Object.assign(commands, {
  search: {
    desc: "search the site",
    fn: (args) => {
      const term = args.join(" ").toLowerCase();
      if (!term) return say(`usage: ${cmd("search [term]")}`);
      const hits = sections.filter((s) =>
        s.textContent.toLowerCase().includes(term),
      );
      if (!hits.length) return say(`<span class="muted">no results for "${escapeHtml(term)}"</span>`);
      return say(hits.map((s) => `• type ${cmd(s.dataset.cmd)}`).join("\n  "));
    },
  },
  copy: {
    desc: `copy a link: ${Object.keys(links).join(", ")}`,
    fn: async ([name = ""]) => {
      const url = links[name.toLowerCase()];
      if (!url) return say(`usage: ${Object.keys(links).map((n) => cmd(`copy ${n}`)).join(", ")}`);
      await navigator.clipboard.writeText(url);
      return say(`<span class="success">copied ${name} url to clipboard</span>`);
    },
  },
  theme: {
    desc: "list or change themes",
    fn: ([name]) => {
      if (!name) {
        const list = themes
          .map((t) => `• ${cmd(t)}${t === state.theme ? ' <span class="muted">(current)</span>' : ""}`)
          .join("\n  ");
        return say(`${list}\n\n  usage: ${cmd("theme [name]")} or shift+tab to cycle`);
      }
      if (!themes.includes(name.toLowerCase())) {
        return say(`<span class="error">unknown theme: ${escapeHtml(name)}</span>`);
      }
      setTheme(name.toLowerCase());
      return say(`theme changed to <span class="accent">${name.toLowerCase()}</span>`);
    },
  },
  clear: {
    desc: "clear the terminal",
    fn: () => {
      output().innerHTML = "";
      return "";
    },
  },
  help: {
    desc: "show commands",
    fn: () => {
      const width = Math.max(...Object.keys(commands).map((n) => n.length)) + 2;
      const rows = Object.entries(commands).map(
        ([name, { desc }]) => `${cmd(name)}${" ".repeat(width - name.length)}${desc}`,
      );
      return say(rows.join("\n  "));
    },
  },
  sudo: {
    desc: "nice try",
    fn: () => say('<span class="error">nice try, but you don\'t have sudo access here.</span>'),
  },
});

const output = () => document.getElementById("output");

function appendOutput(node) {
  if (typeof node === "string") output().insertAdjacentHTML("beforeend", node);
  else output().append(node);
  const body = document.getElementById("terminal-body");
  body.scrollTop = body.scrollHeight;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function echo(text, suffix = "") {
  appendOutput(`<span class="prompt">∴</span> <span class="accent">${escapeHtml(text)}</span>${suffix}\n`);
}

async function executeCommand(input) {
  const trimmed = input.trim();
  if (!trimmed) return;
  state.history.push(trimmed);
  state.historyIndex = state.history.length;

  const [name, ...args] = trimmed.split(/\s+/);
  echo(trimmed);
  const command = commands[name.toLowerCase()];
  if (!command) {
    appendOutput(say(`<span class="error">command not found: ${escapeHtml(name)}</span>\n  type ${cmd("help")} for available commands.`) + "\n");
    return;
  }
  const result = await command.fn(args);
  if (result) appendOutput(result);
  if (typeof result === "string" && result) appendOutput("\n");
}

function setTheme(name) {
  document.body.className = `theme-${name}`;
  state.theme = name;
  localStorage.setItem("terminal-theme", name);
}

function cycleTheme() {
  setTheme(themes[(themes.indexOf(state.theme) + 1) % themes.length]);
  appendOutput(`\n  <span class="muted">theme: ${state.theme}</span>\n\n`);
}

function updateTime() {
  document.getElementById("status-time").textContent =
    new Date().toLocaleTimeString("en-IE", {
      timeZone: "Europe/Dublin",
      hour: "2-digit",
      minute: "2-digit",
    }) + " Dublin";
}

function boot() {
  const banner = [
    "   ___|   _ \\   |       \\  |       _ \\   |   | _ _|   ___|   |   | ",
    "  |      |   |  |      |\\/ |      |   |  |   |   |  \\___ \\   |   | ",
    "  |      |   |  |      |   |      |   |  |   |   |        |  ___ | ",
    " \\____| \\___/  _____| _|  _|     \\__\\_\\ \\___/  ___| _____/  _|  _| ",
  ].join("\n");
  appendOutput(`<pre class="accent banner" aria-hidden="true">${banner}</pre>`);
  appendOutput(commands.whoami.fn());
  appendOutput(`\n  type ${cmd("help")} to see commands.\n\n`);
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("command-input");

  setTheme(state.theme);
  updateTime();
  setInterval(updateTime, 30000);

  const shortcuts = document.getElementById("command-shortcuts");
  for (const section of sections) {
    const button = document.createElement("button");
    button.className = "cmd-shortcut";
    button.textContent = section.dataset.cmd;
    button.addEventListener("click", async () => {
      await executeCommand(section.dataset.cmd);
      input.focus();
    });
    shortcuts.append(button);
  }

  document.getElementById("command-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const value = input.value;
    input.value = "";
    await executeCommand(value);
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const step = e.key === "ArrowUp" ? -1 : 1;
      state.historyIndex = Math.min(
        state.history.length,
        Math.max(0, state.historyIndex + step),
      );
      input.value = state.history[state.historyIndex] || "";
    } else if (e.key === "Tab" && e.shiftKey) {
      e.preventDefault();
      cycleTheme();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const value = input.value.trim().toLowerCase();
      if (!value) return;
      const matches = Object.keys(commands).filter((c) => c.startsWith(value));
      if (matches.length === 1) input.value = matches[0] + " ";
      else if (matches.length > 1) {
        echo(value);
        appendOutput(`<span class="muted">${matches.join("  ")}</span>\n\n`);
      }
    } else if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      output().innerHTML = "";
    } else if (e.ctrlKey && e.key === "c") {
      e.preventDefault();
      echo(input.value, "^C\n");
      input.value = "";
    }
  });

  document.getElementById("terminal").addEventListener("click", (e) => {
    if (!e.target.closest("a, button") && !getSelection().toString()) input.focus();
  });
  document.getElementById("help-btn").addEventListener("click", () => executeCommand("help"));

  boot();
  input.focus();
});
