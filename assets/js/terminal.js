// The page's <main id="content"> is the only copy of the site's content.
// Without JavaScript it is the page. With it, each <section data-cmd> becomes a
// command, each <a data-open> becomes an "open" command, and search reads the
// same text. Every command adds one entry to the log, like a coding agent's CLI.

const history = [];
let historyIndex = 0;

const content = document.getElementById("content");
const sections = [...content.querySelectorAll("section[data-cmd]")];
const links = Object.fromEntries(
  [...content.querySelectorAll("a[data-open]")].map((a) => [a.dataset.open, a.href]),
);

const cmd = (name) => `<span class="cmd">${name}</span>`;

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// One log entry: a bulleted body, plus an optional dim detail line under it.
function entry(body, { kind = "", detail = "" } = {}) {
  const item = document.createElement("div");
  item.className = `entry ${kind}`.trim();
  if (typeof body === "string") item.innerHTML = body;
  else item.append(body);
  if (detail) item.insertAdjacentHTML("beforeend", `<div class="detail">${detail}</div>`);
  return item;
}

const commands = {};

for (const section of sections) {
  commands[section.dataset.cmd] = {
    desc: section.dataset.desc,
    fn: () => entry(section.cloneNode(true), { detail: `▸ read index.html#${section.dataset.cmd}` }),
  };
}

for (const [name, url] of Object.entries(links)) {
  commands[name] = {
    desc: `open ${name}`,
    fn: () => {
      window.open(url, "_blank", "noopener,noreferrer");
      return entry(`opened ${name}`, {
        detail: `└ <a href="${url}" target="_blank" rel="noopener">tap here if nothing opened</a>`,
      });
    },
  };
}

Object.assign(commands, {
  search: {
    desc: "search the site",
    fn: (args) => {
      const term = args.join(" ").toLowerCase();
      if (!term) return entry(`usage: ${cmd("search [term]")}`);
      const hits = sections.filter((s) => s.textContent.toLowerCase().includes(term));
      if (!hits.length) return entry(`no results for "${escapeHtml(term)}"`, { kind: "dim" });
      return entry(`found "${escapeHtml(term)}" in ${hits.length} section${hits.length > 1 ? "s" : ""}`, {
        detail: `└ type ${hits.map((s) => cmd(s.dataset.cmd)).join(" or ")}`,
      });
    },
  },
  copy: {
    desc: `copy a link: ${Object.keys(links).join(", ")}`,
    fn: async ([name = ""]) => {
      const url = links[name.toLowerCase()];
      if (!url) return entry(`usage: ${Object.keys(links).map((n) => cmd(`copy ${n}`)).join(", ")}`);
      await navigator.clipboard.writeText(url);
      return entry(`copied ${name} link`, { detail: `└ ${url}` });
    },
  },
  clear: {
    desc: "clear the log",
    fn: () => {
      output().replaceChildren();
      return null;
    },
  },
  help: {
    desc: "show commands",
    fn: () => {
      const width = Math.max(...Object.keys(commands).map((n) => n.length)) + 2;
      const rows = Object.entries(commands)
        .map(([name, { desc }]) => `${cmd(name)}${" ".repeat(width - name.length)}<span class="muted">${desc}</span>`)
        .join("\n");
      return entry(`commands<pre>${rows}</pre>`, {
        detail: "└ tab completes · ↑ recalls · ctrl+l clears",
      });
    },
  },
  sudo: {
    desc: "nice try",
    fn: () => entry("permission denied", { kind: "error", detail: "└ nice try" }),
  },
});

const output = () => document.getElementById("output");

function append(node) {
  output().append(node);
  node.scrollIntoView({ block: "end" });
}

function echo(text) {
  const row = document.createElement("div");
  row.className = "you";
  row.textContent = text;
  append(row);
}

async function executeCommand(input) {
  const trimmed = input.trim();
  if (!trimmed) return;
  history.push(trimmed);
  historyIndex = history.length;
  echo(trimmed);

  const [name, ...args] = trimmed.split(/\s+/);
  const command = commands[name.toLowerCase()];
  if (!command) {
    append(entry(`command not found: ${escapeHtml(name)}`, {
      kind: "error",
      detail: `└ type ${cmd("help")} to see commands`,
    }));
    return;
  }
  document.getElementById("status-last").textContent = name.toLowerCase();
  const result = await command.fn(args);
  if (result) append(result);
}

function updateTime() {
  document.getElementById("status-time").textContent = new Date().toLocaleTimeString("en-IE", {
    timeZone: "Europe/Dublin",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function boot() {
  append(entry(
    `<span class="bold">∴ colm quish</span> <span class="muted">(colmquish.com)</span>
<span class="muted">role:</span>      engineering manager
<span class="muted">directory:</span> ~/dublin`,
    { kind: "welcome" },
  ));
  append(commands.whoami.fn());
  append(entry(`<span class="tip">Tip:</span> type ${cmd("help")}, or pick a command below.`, { kind: "dim" }));
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("command-input");

  updateTime();
  setInterval(updateTime, 30000);

  const shortcuts = document.getElementById("command-shortcuts");
  for (const section of sections) {
    const button = document.createElement("button");
    button.type = "button";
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
      historyIndex = Math.min(history.length, Math.max(0, historyIndex + (e.key === "ArrowUp" ? -1 : 1)));
      input.value = history[historyIndex] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const value = input.value.trim().toLowerCase();
      if (!value) return;
      const matches = Object.keys(commands).filter((c) => c.startsWith(value));
      if (matches.length === 1) input.value = matches[0] + " ";
      else if (matches.length > 1) append(entry(matches.map(cmd).join("  "), { kind: "dim" }));
    } else if (e.ctrlKey && e.key === "l") {
      e.preventDefault();
      output().replaceChildren();
    } else if (e.ctrlKey && e.key === "c") {
      e.preventDefault();
      echo(input.value + "^C");
      input.value = "";
    }
  });

  document.getElementById("log").addEventListener("click", (e) => {
    if (!e.target.closest("a, button") && !getSelection().toString()) input.focus();
  });

  boot();
  input.focus();
});
