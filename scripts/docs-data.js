/* tasecode Deep Documentation Corpus
 * Grounded directly in tasecode README.md, AGENTS.md, and docs/*.md.
 * Structured as plain data so rendering is 100% DOM-safe (no unsafe innerHTML)
 * and instantly searchable across every heading, command, table, and paragraph.
 */
(function (global) {
  "use strict";

  var DOCS = [
    {
      id: "getting-started",
      category: "Start here",
      title: "Getting started",
      summary: "Architecture, core interfaces, shared daemon, and first-launch setup.",
      readTime: "4 min",
      tags: ["overview", "tase", "tase app", "tasedaemon", "onboarding", "setup"],
      sections: [
        {
          id: "what-is-tasecode",
          title: "What tasecode is",
          blocks: [
            {
              type: "p",
              text: "tasecode is a Rust coding-agent workbench for your local machine. It provides a native desktop app (`tase app`), a keyboard-driven terminal UI (`tase`), and a scriptable CLI (`tase ask`, `tase crew`, `tase binary`, `tase call`, `tase mcp`)."
            },
            {
              type: "p",
              text: "Instead of locking you into one vendor, tasecode drives the coding CLIs you already installed (`claude`, `codex`, `opencode`, `grok`, ACP agents), 50+ OpenAI-compatible API providers, and local model servers (Ollama, LM Studio, llama.cpp, vLLM, LiteLLM). Claude is completely optional."
            }
          ]
        },
        {
          id: "three-surfaces",
          title: "One daemon, three surfaces",
          blocks: [
            {
              type: "p",
              text: "Sessions execute inside `tasedaemon`, not inside the desktop window or terminal process. Both `tase app` and `tase` start the daemon automatically when none is running, attach to its sessions, and detach cleanly without interrupting in-flight turns."
            },
            {
              type: "table",
              headers: ["Surface", "Launch command", "Best for"],
              rows: [
                ["Desktop app", "`tase app [folder]`", "Inline diff review, multi-tab Crew runs, persistent bots, integrated terminal, and offline voice mode"],
                ["Terminal UI", "`tase`", "Fast keyboard-first coding inside your existing terminal emulator or SSH session"],
                ["CLI & Local API", "`tase ask`, `tase call`, `tase mcp`", "One-shot prompts, shell scripting, CI-free local verification, and MCP bridges"]
              ]
            },
            {
              type: "callout",
              tone: "info",
              title: "Closing the app never kills a running turn",
              text: "Because `tasedaemon` owns active sessions and the persistent bot host, you can close the window, restart your compositor, and reopen `tase app` right back into the same live run."
            }
          ]
        },
        {
          id: "first-launch",
          title: "First launch and setup card",
          blocks: [
            {
              type: "p",
              text: "On a new profile, the desktop app opens a four-step setup card: Theme, Agents, Projects, and First bot. Every step is optional and can be skipped with `Esc` or Skip setup, and reopened anytime from Settings -> General -> Show setup again."
            },
            {
              type: "list",
              items: [
                "Theme: pick dark, light, or follow your OS appearance (16 built-in themes plus custom TOML themes).",
                "Agents: reviews coding apps, environment keys, and local servers detected on your computer. Nothing is enabled until you confirm.",
                "Projects: suggests recent project folders by name and date only, plus Add folder.",
                "First bot: optionally create a persistent bot with a name, avatar, provider, and model."
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Check detected providers without starting a chat\ntase providers\n\n# Launch the desktop app in the current repository\ntase app .\n\n# Launch the terminal UI in demo mode (no credentials required)\ntase -- --demo"
            }
          ]
        }
      ]
    },
    {
      id: "installation",
      category: "Start here",
      title: "Installation and building",
      summary: "Per-user no-root installers, shared daemon layout, updates, and source builds.",
      readTime: "6 min",
      tags: ["install", "install.sh", "install.ps1", "linux", "macos", "windows", "cargo", "rust", "tasedaemon", "uninstall"],
      sections: [
        {
          id: "per-user-install",
          title: "Install for one user (no root)",
          blocks: [
            {
              type: "p",
              text: "tasecode installs per user with no root or admin privileges required. An installed package places `tase` and `tasecode` on your `PATH` pointing to the same launcher, and keeps the internal `tasecode-gui` and `tasecode-tui` binaries beside it."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Linux (x86-64 / ARM64) and macOS (Apple Silicon)\n./install.sh --from tasecode-linux-x86_64.tar\n\n# Skip downloading the 90 MB offline voice model\n./install.sh --from tasecode-linux-x86_64.tar --no-voice\n\n# Custom bin and app folders\n./install.sh --from tasecode-linux-x86_64.tar --dir ~/.local/bin --app ~/.local/share/tasecode/app\n\n# Remove tasecode and release its daemon registration\n./install.sh --uninstall"
            },
            {
              type: "code",
              lang: "powershell",
              code: "# Windows (x86-64)\n.\\install.ps1 -From .\\tasecode-windows-x86_64.zip\n\n# Skip voice model download\n.\\install.ps1 -From .\\tasecode-windows-x86_64.zip -NoVoice\n\n# Uninstall\n.\\install.ps1 -Uninstall"
            },
            {
              type: "p",
              text: "Installers verify third-party notices (`THIRD_PARTY.md` and `licenses/`) and a matching `tasedaemon` binary before committing files. On Linux, `install.sh` also installs the `.desktop` entry and hicolor icons; on macOS it creates `~/Applications/Tasecode.app`."
            }
          ]
        },
        {
          id: "paths-and-daemon",
          title: "Platform data and daemon locations",
          blocks: [
            {
              type: "table",
              headers: ["Platform", "Application data directory", "Shared tasedaemon directory"],
              rows: [
                ["Linux", "`${XDG_DATA_HOME:-~/.local/share}/tasecode-2`", "`${XDG_DATA_HOME:-~/.local/share}/tasedaemon`"],
                ["macOS", "`~/Library/Application Support/tasecode-2`", "`~/Library/Application Support/tasedaemon`"],
                ["Windows", "`%APPDATA%\\tasecode-2`", "`%LOCALAPPDATA%\\Programs\\TaseDaemon`"]
              ]
            },
            {
              type: "p",
              text: "Set `TASEDAEMON_SERVICE=none` before the first install to skip creating a login service; clients will start the daemon on demand instead. Uninstalling tasecode leaves user data, sessions, and provider logins untouched, and keeps `tasedaemon` if another registered Tase product still uses it."
            }
          ]
        },
        {
          id: "build-from-source",
          title: "Building from source",
          blocks: [
            {
              type: "p",
              text: "Building from source requires Rust 1.98.0 (pinned in `rust-toolchain.toml`) and Git 2.41 or newer. CMake is not required: TLS uses `rustls` with `ring`, and the voice engine compiles through the `cc` crate."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Debian / Ubuntu system libraries\nsudo apt install build-essential pkg-config git bubblewrap \\\n  libxkbcommon-dev libxkbcommon-x11-dev libfontconfig-dev libfreetype-dev \\\n  libwayland-dev libx11-xcb-dev libxcb1-dev \\\n  libvulkan1 mesa-vulkan-drivers xdg-desktop-portal\n\n# Arch Linux system libraries\nsudo pacman -S --needed base-devel pkgconf git bubblewrap \\\n  libxkbcommon libxkbcommon-x11 fontconfig freetype2 wayland libxcb \\\n  vulkan-icd-loader xdg-desktop-portal\n\n# Release build (fat LTO, max 16 parallel jobs)\ncargo build --locked --release --jobs 16 -p tasecode-gui -p tasecode-cli -p tasecode-tui"
            },
            {
              type: "p",
              text: "On macOS, full Xcode compiles Metal shaders ahead of time. If you only have Command Line Tools installed, pass `--features runtime-shaders` when building `tasecode-gui`."
            }
          ]
        }
      ]
    },
    {
      id: "providers",
      category: "Providers and models",
      title: "Providers and authentication",
      summary: "Connect coding CLIs, 50+ API services, local servers, and custom OpenAI-compatible endpoints.",
      readTime: "5 min",
      tags: ["claude", "codex", "opencode", "grok", "ollama", "lm studio", "vllm", "api key", "acp", "providers"],
      sections: [
        {
          id: "provider-groups",
          title: "Four ways to connect models",
          blocks: [
            {
              type: "p",
              text: "Open Settings -> Providers (or run `tase providers`). Every detected or configured provider appears with a clear status word (`Ready`, `Signed out`, `Found`, `Not installed`, or `Key needed`) and a switch."
            },
            {
              type: "table",
              headers: ["Category", "Supported services", "How authentication works"],
              rows: [
                ["Subscription coding CLIs", "Claude Code, Codex, Grok, OpenCode, Gemini CLI, GitHub Copilot CLI, Cursor agent, Kimi CLI, Qwen Code", "Uses each tool's official login flow; tasecode never reads or exports their credential stores"],
                ["API keys (50+ services)", "Anthropic, OpenAI, OpenRouter, xAI, DeepSeek, Gemini, Mistral, Groq, Together, Hugging Face, Vercel AI Gateway, OpenCode Zen/Go, and more", "Masked key saved in owner-only `provider-credentials.json` or read from standard environment variables"],
                ["Local model servers", "Ollama, LM Studio, llama.cpp, vLLM, LiteLLM", "Connects to your computer or LAN server; no key required for plain local `http://`"],
                ["Custom endpoints", "Any OpenAI-compatible HTTPS API", "Base URL stored in `provider-endpoints.json` separately from secrets"]
              ]
            }
          ]
        },
        {
          id: "claude-routes",
          title: "Claude subscription vs API key",
          blocks: [
            {
              type: "p",
              text: "Claude has two separate routes in `tase providers`:"
            },
            {
              type: "list",
              items: [
                "Subscription (`claude-cli`): driven through the Rust Agent SDK (`crates/engine/claude-sdk`) over stream-json stdio using your installed Claude Code CLI (`claude`, then `/login`).",
                "API key (`anthropic`): native Anthropic HTTP provider using `ANTHROPIC_API_KEY` or a key saved in Settings -> Providers."
              ]
            }
          ]
        },
        {
          id: "credential-rules",
          title: "Credential storage and transport safety",
          blocks: [
            {
              type: "list",
              items: [
                "Provider switches live in owner-only `provider-choices.json` (provider IDs only). Switching a provider off stops tasecode from using it without deleting your saved key or CLI login.",
                "Saved API keys live in owner-only `provider-credentials.json` (mode `0600`). They are excluded from settings exports and are never injected into agent shell commands or other provider CLIs (except a saved Gemini key passed as `GEMINI_API_KEY` to Gemini CLI).",
                "API keys are only ever sent over `https://`, or over `http://` to `localhost`. Plain `http://` to another machine on your LAN only works without a key."
              ]
            }
          ]
        }
      ]
    },
    {
      id: "auto-model",
      category: "Providers and models",
      title: "Auto-model and roles",
      summary: "Zero-token task routing across 7 roles, effort levels, context meter, and compaction.",
      readTime: "6 min",
      tags: ["auto", "roles", "quick", "effort", "compaction", "context", "roles.toml", "auto.toml", "route explain"],
      sections: [
        {
          id: "how-auto-works",
          title: "How Auto picks a model",
          blocks: [
            {
              type: "p",
              text: "New sessions start on Auto. For every turn, tasecode classifies the request locally using zero tokens: role, task shape (bug fix, feature, mechanical, read-heavy, build/test loop, UI, review), difficulty, vision needs, and context budget."
            },
            {
              type: "p",
              text: "The scorer (`tasecode_router::auto`) evaluates only your connected, transport-ready models with verified capabilities and remaining quota, selecting the route expected to finish the task at the lowest total cost including retry risk. A model you pick manually always overrides Auto."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Inspect how Auto scores candidates without calling a model\ntase route explain \"Refactor the parser into a streaming trait\" --role programmer\n\n# One-shot prompt using Auto\ntase ask -m auto \"Explain why the cache hit rate dropped\""
            }
          ]
        },
        {
          id: "canonical-roles",
          title: "The seven canonical roles",
          blocks: [
            {
              type: "table",
              headers: ["Role", "Purpose", "Override syntax"],
              rows: [
                ["Default", "General coding, architecture, and conversation", "`@default`"],
                ["Quick", "Short lookups, greetings, and read-only web questions (zero-token routing)", "`@quick`"],
                ["Programmer", "Implementation, multi-file edits, and build/test loops", "`@programmer`"],
                ["Auditor", "Code review and requirement verification (labelled Reviewer in Settings)", "`@auditor`"],
                ["Security", "Security-focused review of diffs and trust boundaries", "`@security`"],
                ["Designer", "UI visual verification against screenshots and specs", "`@designer`"],
                ["Tester", "End-to-end user testing of running applications", "`@tester`"]
              ]
            }
          ]
        },
        {
          id: "role-precedence",
          title: "Precedence and configuration",
          blocks: [
            {
              type: "p",
              text: "Per-role defaults live in `roles.toml` (edited via Settings -> Models and Settings -> Crew), while global preferences (`Cheapest`, `Balanced`, `Fastest`) live in `auto.toml`:"
            },
            {
              type: "code",
              lang: "toml",
              code: "# <data dir>/auto.toml\nall = false              # roles without an explicit model use Auto\nlean = 0.5               # 0 cheapest expected to pass .. 1 best result\ntime_weight = 0.1        # Balanced default\nstay_rounds = 1          # fix rounds kept on the current model before escalating"
            },
            {
              type: "p",
              text: "Replies carry a transparent label such as `Quick · Haiku 5.5` or `Default · Sonnet 5.5 · medium effort`. Open Models used / Why to inspect the exact requested versus observed model identities."
            }
          ]
        },
        {
          id: "effort-and-context",
          title: "Effort levels, context meter, and compaction",
          blocks: [
            {
              type: "list",
              items: [
                "Effort (`Ctrl+K` in GUI, `Alt+E` in TUI): Auto, Low, Medium, High, plus XHigh and Max where supported. Auto scales effort with task difficulty and bumps one step on fix rounds while keeping Quick at no thinking.",
                "Context meter: shows current usage against the model catalog capacity excluding output reservation.",
                "Auto-compaction (`Settings -> Context -> Summarize long chats`): Off, 70% (recommended), or 85%. Optional experimental background compaction is off by default."
              ]
            }
          ]
        }
      ]
    },
    {
      id: "binary",
      category: "Providers and models",
      title: "Binary mode (Core + Satellite)",
      summary: "Pair a frontier Core for architecture and review with a fast Satellite for edits and tests.",
      readTime: "6 min",
      tags: ["binary", "core", "satellite", "delegate", "fast", "ultrafast", "checkpoints", "done-check"],
      sections: [
        {
          id: "binary-overview",
          title: "How Core and Satellite collaborate",
          blocks: [
            {
              type: "p",
              text: "Binary is a Solo-mode option. You converse with a single **Core** model that investigates, designs, and makes final judgments. For multi-file mechanical edits and build/test loops, the Core calls `delegate` to dispatch a self-contained task to a persistent **Satellite** model."
            },
            {
              type: "list",
              items: [
                "Synchronous and safe: delegations run one at a time in your checkout so Git diffstats stay tied to each task.",
                "Compact return envelope: the Core receives changed file stats, a bounded escaped diff (max 60 rows), executed commands with exit outcomes, and a short report — never the Satellite's noisy full transcript.",
                "One persistent Satellite per session: created lazily on first delegation so its append-only conversation preserves prompt cache prefixes across tasks."
              ]
            }
          ]
        },
        {
          id: "binary-cli-and-sets",
          title: "Saved Binary sets and CLI usage",
          blocks: [
            {
              type: "p",
              text: "In the desktop model palette (`Ctrl+K` / `Cmd+K`), switch to Binary to save named **Binary sets** (Core, Satellite, Effort, and Speed mode) or pick from cached Auto pairs. From the CLI:"
            },
            {
              type: "code",
              lang: "sh",
              code: "# Preview eligible Core and Satellite rankings (makes no model call)\ntase binary --list\n\n# Run a Binary task on Auto seats with an independent verification check\ntase binary --core auto --satellite auto \\\n  --budget-usd 1.50 --done-check \"cargo test\" \\\n  \"Rename fetch_user to load_user across the workspace\""
            }
          ]
        },
        {
          id: "speed-and-verification",
          title: "Speed modes, checkpoints, and task evidence",
          blocks: [
            {
              type: "p",
              text: "Speed modes (`Off`, `Fast`, `Ultrafast`) apply to the Core only and are strictly user-selected (Auto never enables them). Calls in speed mode are recorded distinctly (e.g. `Opus 5.5 (Fast)`) so usage history stays accurate."
            },
            {
              type: "callout",
              tone: "warn",
              title: "Claims are never verification",
              text: "A model ending its turn or claiming tests passed leaves the task Unverified. A task is marked Success only when an accepted independent `--done-check` passes against a witnessed Git commit and clean tree. Every Solo and Binary turn in a Git repo is also saved as a restorable checkpoint (`/history`)."
            }
          ]
        }
      ]
    },
    {
      id: "crew",
      category: "Workflows",
      title: "Crew and Voyage autonomous builds",
      summary: "Multi-agent projects led by the Captain with isolated Git worktrees, verification gates, and autonomy controls.",
      readTime: "7 min",
      tags: ["crew", "voyage", "captain", "worktree", "autonomy", "milestones", "requirements", "cadence"],
      sections: [
        {
          id: "crew-flow",
          title: "Concept to verified build",
          blocks: [
            {
              type: "p",
              text: "Crew is tasecode's goal-driven multi-agent mode. You describe a concept (plus optional design screenshots or docs), and the **Captain** orchestrates intake Q&A, a numbered requirements checklist, milestone planning, parallel worktree implementation, and independent verification."
            },
            {
              type: "code",
              lang: "text",
              code: "Concept -> Intake Q&A -> Requirements -> Plan\n  -> Build (isolated worktrees) -> Verify (Auditor, Tester, Designer) -> Done"
            },
            {
              type: "p",
              text: "Every crew member works in its own Git worktree assigned by the Captain. Nobody edits your shared checkout directly. The Captain merges a task lane only after checks and the Auditor pass."
            }
          ]
        },
        {
          id: "voyage-mode",
          title: "Crew · Voyage (deeper planning)",
          blocks: [
            {
              type: "p",
              text: "Enable Voyage (`/voyage` or `tase crew --voyage`) for larger builds that benefit from thorough upfront alignment:"
            },
            {
              type: "list",
              items: [
                "Plain-language summary check ('Here's what I heard') before generating requirements.",
                "A fresh Auditor critiques the requirements checklist for untestable items or gaps before you review it.",
                "Mandatory run script and runnable Stage 1 skeleton so every subsequent stage can be tested live.",
                "End-of-stage regression checks plus live Tester exploration of the running app."
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Start a Voyage run from a brief file\ntase crew --voyage -f brief.md\n\n# Unattended run accepting plan defaults with explicit budget and role overrides\ntase crew --voyage --yes --autonomy auto --budget 10.00 \\\n  --programmer claude-cli/sonnet --auditor claude-cli/opus -f brief.md"
            }
          ]
        },
        {
          id: "autonomy",
          title: "Autonomy levels and never-automatic boundaries",
          blocks: [
            {
              type: "table",
              headers: ["Autonomy level", "You approve", "Captain decides alone"],
              rows: [
                ["Ask me", "Requirements, plan, every escalation, and out-of-policy permissions", "Only actions already allowed by policy"],
                ["Approve the plan (default)", "Requirements and implementation plan once", "Escalations (logged to Exchanges) and merges after Auditor passes"],
                ["Full auto", "Nothing (except hard safety boundaries)", "All of the above within your configured budget cap"]
              ]
            },
            {
              type: "callout",
              tone: "warn",
              title: "Never auto-approved at any level",
              text: "Catastrophic commands on the deny list, `git push`, reading or writing secrets, actions outside the session root or worktrees, and spending past your budget cap always stop for explicit human approval."
            }
          ]
        },
        {
          id: "solo-to-crew-and-cadence",
          title: "Solo-to-Crew promotion and commit cadence",
          blocks: [
            {
              type: "p",
              text: "Any Solo chat can switch to Crew (`Ctrl+O` or `/crew` in TUI, or the Crew tab on desktop) without starting over. The conversation history and open review diff carry forward into Requirements."
            },
            {
              type: "p",
              text: "Per-folder commit cadence (`Settings -> Crew -> Folders -> Commits` or `/cadence at-merge|as-they-work`) lets you choose one commit when a lane lands or incremental commits for every checked step, authored with your Git identity and structured `Tasecode-*` provenance trailers."
            }
          ]
        }
      ]
    },
    {
      id: "bots",
      category: "Workflows",
      title: "Persistent bots and group rooms",
      summary: "Durable local host (`tase host`), private DMs, owner-only group rooms, handoffs, threads, and approvals any time.",
      readTime: "7 min",
      tags: ["bots", "host", "tase host", "tase bot", "tase group", "rooms", "handoffs", "threads", "approvals", "coalescing", "trackers", "watches", "notifications", "toolkit"],
      sections: [
        {
          id: "durable-host",
          title: "The durable local host",
          blocks: [
            {
              type: "p",
              text: "Persistent bots run inside a local durable host (`tase host`, integrated with `tasedaemon` in shared installs). Named bots keep running after you close the desktop app or terminal, and resume cleanly after machine restarts."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Host lifecycle\ntase host start\ntase host status\ntase host routes\n\n# Create and talk to a persistent bot\ntase bot create reviewer --provider claude-cli --model sonnet \\\n  --folder ~/Projects/myapp --files read-only\ntase bot send reviewer \"Audit the auth middleware for race conditions\"\ntase bot history reviewer"
            }
          ]
        },
        {
          id: "approvals-and-coalescing",
          title: "Approvals any time, coalescing, and chat commands",
          blocks: [
            {
              type: "list",
              items: [
                "Approvals never time out: after 60 seconds without an answer, the waiting turn parks so the bot can work on other conversations; answering hours later or after a restart resumes it cleanly (`tase bot approve`, `tase bot deny --note`, `tase bot answer`).",
                "Automatic usage-limit resume: a run paused by a provider quota limit with a known reset within 24 hours automatically resumes 30 seconds after reset (up to 3 times per run).",
                "Coalescing (on by default): up to 8 messages (8 KiB) sent while a bot is busy combine into one prompt and one reply (`tase host settings --coalesce off` disables it).",
                "Host chat commands: single-line `!stop`, `!retry`, `!status`, `!schedules`, `!trackers`, `!watches`, `!notifications`, `!reset-session`, and `!help` are handled directly by the host and never consume model tokens."
              ]
            }
          ]
        },
        {
          id: "bot-toolkit",
          title: "Durable trackers, website watches, schedules, and notifications",
          blocks: [
            {
              type: "p",
              text: "Every persistent bot can manage durable SQLite trackers, native Tasks Hub automation, scheduled follow-ups, memory, Linear/GitHub issues (read and create), SSRF-guarded website/RSS/JSON watches, and Desktop/Mobile notifications through the local `$TASECODE_SECRETS_URL` control proxy or the 35 bot toolkit MCP tools (`tase mcp` / `tase bot mcp <bot_id>`). Everything runs locally — bots never get email accounts or phone calling capabilities."
            },
            {
              type: "list",
              items: [
                "Structured persistent trackers: organize follow-ups, checklists, priorities, and due dates per bot (`tase bot trackers list|add|update|delete`).",
                "Zero-token website, RSS, and JSON watches: poll HTTP/HTTPS endpoints with private-IP/DNS/redirect SSRF blocking, `ETag`/`Last-Modified` conditional requests, and normalized change detection — waking a bot with `<untrusted_web_content>` isolation only when content changes (`tase bot watches add|list|update|delete|check`).",
                "Durable notifications: bots send owner notifications (`tase bot notifications send|list|ack`) surfaced directly in Desktop Inbox and Mobile alerts.",
                "Scoped access keys, paired-machine grants & Linux headless sandboxes: issue protocol-bound access keys with persisted SQLite activity logs and instant revocation (`tase bot key create|list|activity|revoke`), grant per-machine actions across paired hosts with owner-only permission routing (`tase bot machine grant|revoke|list`), isolate each local bot in a `0700` workspace with Bubblewrap + seccomp-BPF + rlimits + configurable network policy (`tase bot sandbox`), and export/import bot workspaces without browser cookies or secrets (`tase bot export [--no-workspace]`)."
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Add a persistent tracker item and a zero-token release watcher\ntase bot trackers add reviewer \"Audit auth token rotation\" --list release --priority high\ntase bot watches add reviewer --name Releases --url https://example.com/releases.xml \\\n  --kind rss --interval 600 --wake-bot --check-now\ntase bot notifications list --unread"
            }
          ]
        },
        {
          id: "group-rooms-handoffs",
          title: "Private group rooms, compressed Comms media, and threads",
          blocks: [
            {
              type: "p",
              text: "Group rooms are strictly owner-only and hold up to 8 bots, with a 600-second working-time bound per reply (excluding approval waits) and optional spend caps. A room never sees any bot's private DM history, private memory, or secrets."
            },
            {
              type: "p",
              text: "Paired Comms channels work across Desktop, TUI, and Mobile with inline viewers for images, voice notes, and file attachments: uploads compress images and gzip/zlib-compress payloads under tight caps and verify SHA-256 checksums on download."
            },
            {
              type: "p",
              text: "Handoffs are off by default per room. Enable them with `tase group handoffs <room> --on` so a bot can pass work to another member via `@Name` inside a bounded thread (default limits: 3 hops, 8 handoffs per thread, 3 targets per reply, 3 handoffs received per bot). Reply threads keep side discussions out of the main room."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Create a room, add members, enable bounded handoffs, and follow a thread\ntase group create release-prep\ntase group add release-prep builder reviewer\ntase group handoffs release-prep --on\ntase group send release-prep \"@builder prepare changelog and pass to @reviewer\"\ntase group thread list release-prep"
            }
          ]
        }
      ]
    },
    {
      id: "memory-secrets",
      category: "Workflows",
      title: "Memory, secret vault, evals, and ACP",
      summary: "Per-bot memory, encrypted secret vault with loopback egress proxy, delayed masking, reply reviews, and ACP agents.",
      readTime: "7 min",
      tags: ["memory", "secrets", "vault", "egress proxy", "masking", "evals", "review judge", "acp", "backup"],
      sections: [
        {
          id: "bot-memory",
          title: "Per-bot memory and shared memory repos",
          blocks: [
            {
              type: "p",
              text: "Each persistent bot maintains its own `memory.sqlite` database. Episodes are recorded from settled turns without extra model calls, while explicit facts can be added, corrected, searched, or forgotten (`tase bot memory add|search|correct|forget|undo`)."
            },
            {
              type: "p",
              text: "Retrieval combines SQLite FTS5 with bounded per-turn evidence selection. Consolidation is metered, transparent, and toggleable per bot."
            }
          ]
        },
        {
          id: "secret-vault",
          title: "Encrypted secret vault and egress proxy",
          blocks: [
            {
              type: "p",
              text: "Secrets live in an account-wide vault plus optional per-bot secrets, granted explicitly per bot. Values are encrypted at rest with a key in your OS keyring (or a passphrase-protected file keyring unlocked with `tase secret unlock`), are write-only, and are never included in backups or mounted into sandboxes."
            },
            {
              type: "list",
              items: [
                "Egress proxy by default: bots access `$TASECODE_SECRETS_URL` (`GET /list`, `POST /request`, `POST /exec`). The host injects the secret into outbound requests only for that secret's allowed hosts, upgrading HTTPS rules to TLS on port 443 — the model never sees the raw secret value.",
                "Room isolation: group room turns, reply threads, and handoffs receive zero secrets (`/list` is empty; `/request` and `/exec` are refused before any approval opens).",
                "Delayed chat masking: detected secret patterns (`[REDACTED:<class>]`) and registered values (`[secret:<NAME>]`) are masked in history after a configurable delay (default 1 hour; `replace` or `hide` mode via `tase host settings --mask-secrets-after`)."
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Add a write-only secret from stdin/prompt and grant it to one bot\ntase secret add github_api --allow-host api.github.com\ntase secret grant github_api release-bot\ntase host backup --out ~/backups/tase-host-snapshot"
            }
          ]
        },
        {
          id: "evals-and-acp",
          title: "Reply reviews (evals) and ACP agents",
          blocks: [
            {
              type: "p",
              text: "Every finished bot run can be checked by built-in rules, sandboxed per-bot check commands, and an optional judge model (`tase host settings --eval-judge <route> --eval-model <model>`). Failing drafts revise up to twice before delivery. On desktop, click any reply to inspect its review card, criteria, drafts, and judge cost (`tase bot evals list|trend`)."
            },
            {
              type: "p",
              text: "External agents speaking the Agent Client Protocol (`goose`, Gemini CLI, and others) register with `tase acp add` and always run inside a Linux Bubblewrap sandbox rooted at the bot's working folder, receiving secrets exclusively through the egress proxy."
            }
          ]
        }
      ]
    },
    {
      id: "issues-review-preview",
      category: "Workflows",
      title: "Tasks hub, issues, review chapters, and previews",
      summary: "Linear-like Tasks & Automation Hub, Comms-to-GitHub issue creation, auto-triggered bot sessions with @mention Q&A, guided diff chapters, and live loopback previews.",
      readTime: "8 min",
      tags: ["tasks", "automation", "issues", "linear", "github", "comms", "mentions", "recap", "review", "chapters", "pr", "preview", "worktree.toml", "library", "terminal", "cli"],
      sections: [
        {
          id: "tasks-automation-hub",
          title: "Native Tasks & Automation Hub (Comms to GitHub to Bot Session)",
          blocks: [
            {
              type: "p",
              text: "Track end-to-end automated engineering work from the dedicated **Tasks** hub across Desktop (Linear-style Board & List views with a Detail Inspector), Mobile (`Tasks` drawer tab), TUI (`/tasks`), and CLI (`tase tasks`). Tasks created from Comms conversations also stay visible in each room's **Work** tab with live GitHub issue links, priority badges, stakeholders, and `@mention` notification banners."
            },
            {
              type: "list",
              items: [
                "Comms conversation intake with clarifying Q&A: `@mention` a bot inside a Comms room with coworkers and ask it to read the thread and create GitHub issues. The bot reads recent conversation context with speaker names, asks clarifying questions right in Comms when requirements or repository targets are ambiguous, then creates documented tasks and linked GitHub issues.",
                "Automatic bot sessions: newly created tasks automatically trigger the assigned bot to spin up a tasecode session with the full GitHub issue, priority, labels, and stakeholder context.",
                "Interactive session Q&A and `@mention` notifications: while starting or working on a task, a bot can pause to ask a clarifying question and `@mention` a specific owner or coworker (`tasks_ask` / `POST $TASECODE_SECRETS_URL/tasks/ask`). Notifications surface in both the Tasks Hub and Comms Work tab, and replying (`tase tasks answer <id> <reply>` or the inline Reply & Resume box) automatically resumes the bot session."
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Create a GitHub or Linear issue directly, or manage automated tasks from CLI\ntase issues create \"Fix OAuth refresh race\" --source github --label auth --label bug\ntase tasks create \"Fix OAuth refresh race\" --repo acme/api --priority high --github --auto-start\ntase tasks list --status needs_input\ntase tasks answer tsk_1 \"Use 15-minute access token TTL and singleflight refresh\""
            }
          ]
        },
        {
          id: "issues-and-recaps",
          title: "Linear & GitHub issues intake and executive recaps",
          blocks: [
            {
              type: "p",
              text: "Browse, create, filter by team or workflow state, comment on, and update status for **Linear** and **GitHub** (`gh`) issues from Desktop (`Folder menu -> Issues`), Mobile (`IssuesSheet`), CLI (`tase issues create|list|show|comment|state`), or MCP (`issues_create`), then launch a Solo chat or Voyage in one click with a structured prompt and suggested branch name."
            },
            {
              type: "p",
              text: "Linear personal API keys are stored privately on the host at `<data dir>/integrations/linear.key` (mode `0600`) and are never echoed back in RPC replies. Every completed Voyage or Solo turn with edits, check results, or pending prompts surfaces a deterministic 3-line executive recap (`session.recap`) summarizing what changed, test counts, and the next user action without extra model calls."
            }
          ]
        },
        {
          id: "review-chapters-and-prs",
          title: "Guided review chapters, inline comments, and mobile PR merge",
          blocks: [
            {
              type: "p",
              text: "Switch the Desktop Review panel between **Files** and risk-badged **Chapters** (`review.chapters`) to inspect logical change groups first, attach line-level inline diff comments directly back to the active agent (`review.send_comments`), fold/unfold code blocks and imports directly in the file viewer (`[` / Fold All / Unfold All), and apply or discard changes cleanly."
            },
            {
              type: "p",
              text: "On Mobile, `PrPanel` brings full end-of-turn git and PR flow over the encrypted daemon link—per-hunk Accept/Reject (`review.hunk_decision`), commit, push, create PR (`prCreate`), inspect CI checks (`prStatus`), run 1-tap CI failure diagnosis (`ciFix`), and merge (`prMerge`)—alongside in-chat Model/Effort/Binary switching, Steer/Queue while busy, Rename/Compact/Undo/Close, conversation search, Quick Open file search, and checkpoint preview/restore."
            }
          ]
        },
        {
          id: "loopback-app-previews",
          title: "Live loopback dev-server app previews",
          blocks: [
            {
              type: "p",
              text: "tasecode automatically discovers loopback dev servers matching your project folder (or custom entries in `.tasecode/preview.toml`) and exposes them in Desktop `PreviewModal` and Mobile `PreviewSheet` over the end-to-end encrypted daemon channel (`preview.ports`, `preview.fetch`)."
            },
            {
              type: "p",
              text: "The proxy enforces strict SSRF guardrails: loopback-only targets, no non-loopback redirects or URL credentials, stripped `Set-Cookie` headers, and a 2 MiB response cap. Tap **Looks good** or **Needs fix** (`preview.feedback`) to send structured notes—plus an optional private PNG capture under `<data dir>/previews/`—directly to your agent."
            }
          ]
        },
        {
          id: "worktree-recipes-pool",
          title: "Trusted worktree recipes and pre-warmed reserve pool",
          blocks: [
            {
              type: "p",
              text: "Define `.tasecode/worktree.toml` setup and teardown scripts for new Voyage/isolation worktrees. Every recipe is hashed with SHA-256 and gated by an owner-only cryptographic trust store (`<data dir>/worktree_trust.json`, mode `0600`, `FileLock`) so modified scripts never execute silently (`worktree.recipe`, `worktree.trust`)."
            },
            {
              type: "p",
              text: "Keep a pre-warmed reserve slot at `.tasecode/worktree-pool/warm-0` (`worktree.pool` `status`, `warm`, `prune`) so isolated lanes start without waiting on dependency installation."
            }
          ]
        },
        {
          id: "library-cli-terminal",
          title: "Unified library, universal CLI roster, and Mobile PTY terminal",
          blocks: [
            {
              type: "p",
              text: "Open `/library` on Desktop (`LibraryModal`) or **Library** on Mobile (`LibrarySheet`) to search and insert saved prompts (`library.prompt.save`), inspect discovered project and user skills, verify configured MCP servers without exposing secret environment values, and view non-blocking `PATH` detection across 12 coding CLIs and ACP agents (`cli.detected`: Claude Code, Codex, OpenCode, Grok, Gemini CLI, GitHub Copilot, Cursor, Kimi CLI, Qwen Code, Antigravity, Amp, and Droid)."
            },
            {
              type: "p",
              text: "From Mobile, open a live per-project PTY shell (`TerminalSheet`) attached to `tasedaemon` so you can run interactive commands on your workstation right alongside agent turns."
            }
          ]
        }
      ]
    },
    {
      id: "voice",
      category: "Tools and interfaces",
      title: "Offline voice mode",
      summary: "100% local speech-to-text (Parakeet TDT-CTC 110M) and text-to-speech (Piper / system speech) with zero network sockets.",
      readTime: "5 min",
      tags: ["voice", "dictation", "parakeet", "piper", "tts", "stt", "alt+v", "offline", "sha256"],
      sections: [
        {
          id: "voice-architecture",
          title: "On-device dictation and read aloud",
          blocks: [
            {
              type: "p",
              text: "The standalone desktop app on Linux, macOS, and Windows includes an offline voice mode. Dictation uses NVIDIA Parakeet TDT-CTC 110M (Q4_K_M, 90 MB) compiled directly into the app via `transcribe.cpp` — no speech server, no cloud API, and no network socket."
            },
            {
              type: "list",
              items: [
                "Dictate: press `Alt+V` (`Cmd+Option+V` on macOS) or click the mic button. Recording stops on `Alt+V` or at `max_seconds`. Transcribed text inserts at your caret for review and is never sent automatically.",
                "Cancel: press `Esc` during recording or transcription to discard cleanly.",
                "Read aloud: press `Alt+Shift+V` (`Cmd+Option+Shift+V` on macOS) or click Read aloud on any finished reply. Markdown is stripped and code blocks are read as 'Code block omitted.'",
                "Zero background recording: audio is captured only after you trigger dictation, written to mode-`0600` scratch files in `$XDG_RUNTIME_DIR/tasecode-voice/`, and deleted immediately after transcription."
              ]
            }
          ]
        },
        {
          id: "voice-config",
          title: "Configuration and checksums",
          blocks: [
            {
              type: "p",
              text: "Both `install.sh` and `install.ps1` download and SHA-256 verify the Parakeet model (and Piper voice on Linux) unless `--no-voice` is passed. The app itself never downloads models. Configure voice under `[voice]` in `<data dir>/settings.toml`:"
            },
            {
              type: "code",
              lang: "toml",
              code: "[voice]\nenabled = true\nmodel = \"\"                  # default: parakeet-tdt_ctc-110m-Q4_K_M.gguf\nlanguage = \"en\"\nthreads = 8                 # 1 to 64\nmax_seconds = 120           # 1 to 600\nengine = \"auto\"             # \"auto\" (Piper -> system), \"piper\", or \"system\"\ntts_command = \"piper-tts\"   # \"piper\" on macOS and Windows"
            },
            {
              type: "table",
              headers: ["File", "Size", "Pinned SHA-256"],
              rows: [
                ["`models/parakeet-tdt_ctc-110m-Q4_K_M.gguf`", "89,989,600 B", "`486414fd90185a8c8a4ced7c123cfb133ff4f7958426c6b8bd9049946b56b448`"],
                ["`voices/en_US-lessac-medium.onnx`", "63,201,294 B", "`5efe09e69902187827af646e1a6e9d269dee769f9877d17b16b1b46eeaaf019f`"],
                ["`voices/en_US-lessac-medium.onnx.json`", "4,885 B", "`efe19c417bed055f2d69908248c6ba650fa135bc868b0e6abb3da181dab690a0`"]
              ]
            }
          ]
        }
      ]
    },
    {
      id: "codemode",
      category: "Tools and interfaces",
      title: "Codemode scripting",
      summary: "Rust-native TypeScript orchestration sandbox for batching tool calls without a JS runtime.",
      readTime: "5 min",
      tags: ["codemode", "execute", "typescript", "sandbox", "tools", "promise.all", "rust"],
      sections: [
        {
          id: "codemode-why",
          title: "One script instead of ten tool turns",
          blocks: [
            {
              type: "p",
              text: "Codemode lets an agent send one `execute` script that invokes multiple tools concurrently (`Promise.all`) and filters large outputs before returning a concise result to the model context. tasecode runs the interpreter natively in Rust (`crates/engine/codemode`) with no Node, V8, or sidecar process."
            },
            {
              type: "code",
              lang: "ts",
              code: "// Example orchestration script executed by an agent\nconst files = await tools.tasecode.glob({ pattern: \"crates/**/Cargo.toml\" });\nconst checks = await Promise.all(\n  files.split(\"\\n\").slice(0, 8).map(p => tools.tasecode.read({ path: p }))\n);\nreturn checks.map((c, i) => ({ file: i, lines: c.split(\"\\n\").length }));"
            }
          ]
        },
        {
          id: "codemode-bounds",
          title: "Security bounds and role modes",
          blocks: [
            {
              type: "p",
              text: "Every `tools.<namespace>.<tool>()` call goes through the exact same role allowlist and permission policy as a direct tool call. `eval`, `Function`, `fetch`, `process`, timers, and module imports do not exist in the sandbox."
            },
            {
              type: "table",
              headers: ["Resource bound", "Enforced limit"],
              rows: [
                ["Wall clock per script", "600 seconds (yields every 1,024 steps)"],
                ["Concurrent tool calls", "At most 8 in flight per script"],
                ["Output returned to model", "4,000 tokens (full output saved to private temp file)"],
                ["Interpreter memory", "256 MiB allocation budget; 64 MiB max single string"],
                ["Per-agent store (`$codemode.store`)", "256 KiB per key, 1 MiB total (committed on success only)"]
              ]
            },
            {
              type: "code",
              lang: "sh",
              code: "# Control codemode per role in Crew or chat\ntase crew --codemode programmer=only --codemode auditor=only\n\n# Interactive slash command\n/codemode programmer auto"
            }
          ]
        }
      ]
    },
    {
      id: "computer-browser",
      category: "Tools and interfaces",
      title: "Computer use and browser use",
      summary: "Fenced desktop automation with instant emergency stop, and isolated Chromium CDP / Firefox BiDi browser sessions.",
      readTime: "6 min",
      tags: ["computer use", "browser use", "cdp", "bidi", "chromium", "firefox", "fence", "safety", "browser.toml"],
      sections: [
        {
          id: "computer-use",
          title: "Fenced computer use",
          blocks: [
            {
              type: "p",
              text: "Computer use is off by default (Settings -> Tools -> Computer use). When enabled, agents get a single compact `computer` tool that prefers structured UI accessibility trees (`tree` -> `e2 button \"Submit\"`) before taking 1280 px change-detected screenshots."
            },
            {
              type: "list",
              items: [
                "Application fencing: restrict actions to a single app, PID, or window title. Pointer and keyboard events outside the fence are refused before being sent; tasecode never acts on its own window unless explicitly fenced to it.",
                "Hard safety stops: password fields, sign-in windows, system settings, Delete keys, and Send/Buy/Delete buttons always ask for approval even when 'without asking' is enabled.",
                "Instant kill switch: press `Esc` or global `Ctrl+Alt+Esc` (`Ctrl+Option+Esc` on macOS) at any moment to stop immediately."
              ]
            }
          ]
        },
        {
          id: "browser-use",
          title: "Isolated browser use",
          blocks: [
            {
              type: "p",
              text: "Browser use drives a fresh, headless Chromium (CDP: Chrome, Edge, Chromium, Brave) or Firefox (WebDriver BiDi) process with isolated per-session browser contexts. It never touches your everyday profile, saved passwords, cookies, or browsing history."
            },
            {
              type: "code",
              lang: "toml",
              code: "# <data dir>/browser.toml (kept outside projects so agents cannot widen allow lists)\nenabled = \"auto\"        # auto (web projects), on, or off\nprogram = \"auto\"        # chrome -> edge -> chromium -> brave -> firefox\nheaded = false\nidle_minutes = 5\nallow = []              # optional allowlist; \"*.example.com\" matches subdomains\nblock = []              # hosts blocked completely, including subresources"
            },
            {
              type: "p",
              text: "Safety rules are enforced in Rust code, not prompts. Check browser detection from the CLI with `tase browser`. Safari is diagnostic-only and refused by the browser tool because safaridriver cannot enforce destination policy."
            }
          ]
        }
      ]
    },
    {
      id: "api-mcp",
      category: "Automation and integration",
      title: "Local API, MCP, and remote machines",
      summary: "Private loopback JSON-RPC API, stdio and scoped HTTPS MCP integration, and end-to-end encrypted machine pairing.",
      readTime: "6 min",
      tags: ["api", "json-rpc", "mcp", "tase call", "tase mcp", "muse", "remote", "machines", "pairing"],
      sections: [
        {
          id: "local-api",
          title: "Local JSON-RPC API on 127.0.0.1",
          blocks: [
            {
              type: "p",
              text: "The shared `tasedaemon` exposes an authenticated JSON-RPC 2.0 API bound strictly to `127.0.0.1` (never `0.0.0.0`). Discovery credentials (`port`, `token`, `pid`) live in owner-only `<data dir>/api.json` with a fresh random token on every run."
            },
            {
              type: "code",
              lang: "sh",
              code: "# Call the local API directly from your shell\ntase call api.methods\ntase call providers.list\ntase call session.create model=claude-cli/sonnet title=\"parser bug\"\ntase call session.send session=1 text=\"Why does the parser drop the last line?\"\ntase status --watch\n\n# Or stream events over HTTP/1.1 with curl\nF=\"${XDG_DATA_HOME:-$HOME/.local/share}/tasecode-2/api.json\"\nT=$(jq -r .token \"$F\"); P=$(jq -r .port \"$F\")\ncurl -sN \"http://127.0.0.1:$P/events?session=1\" -H \"Authorization: Bearer $T\""
            }
          ]
        },
        {
          id: "mcp-integration",
          title: "MCP server (`tase mcp`)",
          blocks: [
            {
              type: "p",
              text: "Connect Muse Code or any stdio MCP client to your local `tasecode` sessions, Auto router, delegation engine, Voyage controls, and (when `tase host` is running) all 26 persistent-bot toolkit tools (`schedule_*`, `tracker_*`, `watch_*`, `notify_*`, `memory_*`, `issues_*`) without sharing provider keys. Use `tase bot mcp <bot_id>` to pin all toolkit calls to a single bot:"
            },
            {
              type: "code",
              lang: "json",
              code: "{\n  \"mcpServers\": {\n    \"tasecode\": {\n      \"command\": \"tase\",\n      \"args\": [\"mcp\"]\n    }\n  }\n}"
            },
            {
              type: "p",
              text: "For remote Streamable HTTP MCP access (off by default), create per-bot keys under Settings -> Connectivity -> Bot access with least-privilege scopes enforced in Rust:"
            },
            {
              type: "table",
              headers: ["Scope", "Allowed operations"],
              rows: [
                ["Read-only", "List and read sessions, transcripts, status, Voyage progress, and costs; cannot mutate or answer permissions"],
                ["Can run sessions", "Read access plus create sessions, send prompts, and explicitly allow-once or deny session permissions"],
                ["Full control", "All connector tools including Crew/Voyage controls, still enforcing plan approval and confirmation gates"]
              ]
            }
          ]
        },
        {
          id: "remote-machines",
          title: "End-to-end encrypted remote machines, CPace codes, and SSH bootstrap",
          blocks: [
            {
              type: "p",
              text: "Remote access is off by default. Enable it on the owning machine in Settings -> Remote access, pair quickly using a short CPace PAKE code with SAS word verification (`tase pair` on Desktop/CLI or the Code tab in Mobile `PairForm`), generate a one-time QR/link (`tase pair --qr`), or bootstrap any SSH-reachable host in one command (`tase machine bootstrap <user@host>`). Traffic is end-to-end encrypted to the owning daemon's pinned key; relays never see plaintext and no inbound firewall port is required."
            }
          ]
        }
      ]
    },
    {
      id: "cli-reference",
      category: "Automation and integration",
      title: "CLI and shortcut reference",
      summary: "Filterable index of `tase` subcommands, slash commands, and keyboard shortcuts.",
      readTime: "5 min",
      tags: ["cli", "commands", "shortcuts", "hotkeys", "slash commands", "reference"],
      sections: [
        {
          id: "cli-commands",
          title: "Command-line subcommands",
          blocks: [
            {
              type: "p",
              text: "All CLI commands run through `tase` (or its alias `tasecode`). Use the filter below to narrow commands instantly."
            },
            {
              type: "filterTable",
              placeholder: "Filter commands (e.g. bot, crew, daemon, secret, mcp, voice)...",
              headers: ["Command", "Purpose"],
              rows: [
                ["`tase`", "Launch the interactive terminal UI (TUI); pass TUI flags after `--` (e.g. `tase -- --demo`)"],
                ["`tase app [dir]`", "Start the native desktop app detached from the terminal"],
                ["`tase providers`", "List detected coding CLIs, API keys, and local model servers with status"],
                ["`tase ask [-m auto|route] <prompt>`", "Run a one-shot prompt from the command line (`--done-check`, `--browser`, `--json`)"],
                ["`tase binary [--list] <prompt>`", "Run a Binary Core + Satellite task or preview ranked seats (`--core`, `--satellite`, `--budget-usd`)"],
                ["`tase crew [--voyage] [-f brief.md]`", "Start a Crew or Voyage multi-agent build (`--autonomy`, `--codemode`, `--computer`, `--yes`)"],
                ["`tase route explain <task>`", "Show Auto-model candidate scores, pass priors, and expected costs without calling a model"],
                ["`tase models recommendations`", "Inspect, verify, or manage signed recommendation bundles"],
                ["`tase daemon start|stop|status|run`", "Control the shared `tasedaemon` background service"],
                ["`tase serve [--port N]`", "Ensure `tasedaemon` is running and print its private loopback API address"],
                ["`tase call <method> [k=v ...]`", "Call any JSON-RPC method on the local daemon API"],
                ["`tase status [--watch]`", "Show or stream live session activity as JSON lines"],
                ["`tase mcp`", "Start the stdio MCP server bridging `tasedaemon` and (when running) all 26 `tase host` bot toolkit tools"],
                ["`tase host start|stop|status|routes|settings`", "Manage the durable persistent-bot host and global settings (`--coalesce`, `--mask-secrets-after`)"],
                ["`tase host backup|restore`", "Create or restore a checksummed host snapshot (never includes raw secrets or logins)"],
                ["`tase bot create|list|show|edit|send|history|watch`", "Create, configure, message, and observe persistent bots"],
                ["`tase bot mcp <bot_id>`", "Start the stdio MCP server with toolkit calls pinned to one bot"],
                ["`tase bot trackers list|add|update|delete`", "Manage persistent structured tracker lists and tasks for a bot"],
                ["`tase bot watches list|add|update|delete|check`", "Manage SSRF-guarded zero-token website, RSS, and JSON watches"],
                ["`tase bot notifications list|send|ack`", "Send, inspect, and acknowledge durable Desktop/Mobile bot notifications"],
                ["`tase bot approve|deny|answer|resume|retry|cancel`", "Respond to parked approvals, questions, usage waits, or failed runs"],
                ["`tase bot memory add|list|search|correct|forget|undo`", "Inspect and curate a bot's local FTS5 memory store"],
                ["`tase bot evals list|show|trend|rerun|config`", "Inspect reply quality scores, trends, and review judge configuration"],
                ["`tase group create|add|remove|handoffs|send|history`", "Manage owner-only multi-bot group rooms and bounded handoffs"],
                ["`tase group thread list|show|stop|start|send`", "Inspect, watch, or stop group handoff threads"],
                ["`tase secret add|list|grant|revoke|unlock|lock`", "Manage the encrypted secret vault and per-bot host grants"],
                ["`tase acp add|list|show|remove|test|env`", "Register and probe sandboxed Agent Client Protocol (ACP) agents"],
                ["`tase pair [--code CODE | --qr | --link]`", "Pair devices with a short CPace PAKE code + SAS verification, or output a one-time QR/link"],
                ["`tase machine bootstrap <user@host>`", "Connect over SSH, start `tasedaemon`, enable remote access, and pair the host in one command"],
                ["`tase machines add|list|sessions|history|send|remove`", "Pair and interact with sessions on remote machines over encrypted channels"],
                ["`tase update [check|status|channel|enable|disable]`", "Check cryptographically signed release channels (`stable` / `beta`) and configure auto-checks"],
                ["`tase browser [--path X]`", "Detect installed Chromium/Firefox browsers and run CDP/BiDi checks"],
                ["`tase privacy`", "Print the bundled offline privacy notice and network inventory to stdout"]
              ]
            }
          ]
        },
        {
          id: "shortcuts",
          title: "Keyboard shortcuts and slash commands",
          blocks: [
            {
              type: "table",
              headers: ["Shortcut / Command", "Where", "Action"],
              rows: [
                ["`Ctrl+K` / `Cmd+K`", "Desktop", "Open model palette (Auto, Single, Binary sets, Effort, Speed)"],
                ["`Ctrl+N`", "Desktop", "Start a new session"],
                ["`Ctrl+1..9` / `Ctrl+Tab`", "Desktop (Crew)", "Jump directly to or cycle through Crew agent tabs"],
                ["`Alt+V` / `Cmd+Option+V`", "Desktop", "Start or stop offline voice dictation into the composer"],
                ["`Alt+Shift+V` / `Cmd+Option+Shift+V`", "Desktop", "Read the latest finished reply aloud (or stop reading)"],
                ["`Ctrl+Alt+Esc` / `Ctrl+Option+Esc`", "Global (Computer use)", "Emergency stop for active computer-use actions"],
                ["`Ctrl+P` / `Alt+E`", "TUI", "Open model/Binary picker / cycle Effort level"],
                ["`/crew`, `/voyage`, `/binary`, `/history`", "Composer", "Switch modes or inspect restorable turn checkpoints"],
                ["`/library`, `/worktrees`, `/folder`, `/privacy`", "Composer", "Open Prompts/Skills/MCP/CLIs library, manage worktrees, switch folder, or view privacy notice"],
                ["`/codemode`, `/cadence`, `/review`, `/usage`", "Composer", "Adjust script mode, commit cadence, open Review, or inspect usage"] ,
                ["`!stop`, `!retry`, `!status`, `!reset-session`, `!help`", "Bot DM / Room", "Host-handled chat commands (zero model tokens)"]
              ]
            }
          ]
        }
      ]
    },
    {
      id: "privacy-security",
      category: "Security and trust",
      title: "Privacy and security architecture",
      summary: "Telemetry controls, complete network inventory, Bubblewrap Git isolation, and owner-only storage.",
      readTime: "6 min",
      tags: ["privacy", "security", "telemetry", "bubblewrap", "bwrap", "git", "0600", "network inventory", "credentials"],
      sections: [
        {
          id: "zero-telemetry",
          title: "Telemetry and network behavior",
          blocks: [
            {
              type: "p",
              text: "tasecode itself sends no telemetry, analytics, or crash reports and does not check for app updates. It creates no install ID, machine ID, or account. Connected provider CLIs and optional opt-in features have their own network behavior, documented in the bundled privacy notice (`Settings -> Privacy`, `/privacy`, or `tase privacy`)."
            },
            {
              type: "list",
              items: [
                "**Provider CLI telemetry opt-outs**: when launching Claude Code or Codex, tasecode sets their documented telemetry opt-out flags (`DISABLE_TELEMETRY=1`, `DISABLE_ERROR_REPORTING=1`, `analytics.enabled=false`) by default. You can change this under `Settings -> Privacy -> Let provider apps send their own usage data`. Other CLIs (Grok, Gemini, Copilot, Cursor, Kimi, Qwen) keep their own telemetry settings.",
                "**Client headers**: API and CLI requests identify the client (`tasecode/<version>` or `CLAUDE_AGENT_SDK_CLIENT_APP=tasecode/<version>`).",
                "**Optional benchmark export (`tase lab send`)**: strictly opt-in; sends bounded aggregate outcomes, costs, and timings only to an HTTPS collector you configure (none built in).",
                "**Public model info (`models.dev`)**: off by default; uses a built-in snapshot unless enabled in `Settings -> Privacy`.",
                "**No remote image loading**: the desktop app's HTTP client is disabled so model replies can never beacon or fetch remote images."
              ]
            }
          ]
        },
        {
          id: "bubblewrap-git",
          title: "Hardened Git inside Bubblewrap (Linux)",
          blocks: [
            {
              type: "p",
              text: "On Linux, every Git operation tasecode runs executes inside a private `bubblewrap` (`bwrap`) namespace against a sealed snapshot of your Git configuration captured before execution. Repository-supplied hooks, filters, external diffs, or post-preparation config races cannot execute arbitrary code."
            },
            {
              type: "p",
              text: "Without `bubblewrap`, tasecode refuses Git execution with an explicit error instead of silently falling back to unisolated Git."
            }
          ]
        },
        {
          id: "filesystem-and-shell",
          title: "Owner-only storage and shell credential stripping",
          blocks: [
            {
              type: "table",
              headers: ["Boundary", "Protection"],
              rows: [
                ["Data directory & secrets", "Owner-only modes: `0700` for directories, `0600` for credentials, API tokens, paired machines, usage ledger, and session archives"],
                ["Agent shell commands", "Strips provider API keys and inherited credential-like variables (`*_KEY`, `*_TOKEN`, `*_SECRET`, `*_PASSWORD`, `AWS_*`, `GITHUB_TOKEN`, `SSH_AUTH_SOCK`, `DATABASE_URL`, etc.)"],
                ["Loopback listeners", "All local listeners bind strictly to `127.0.0.1` with random per-run tokens and same-user verification"],
                ["TLS clients", "All outbound HTTPS uses `rustls` with platform roots, zero cookies, and redirects refused"]
              ]
            }
          ]
        }
      ]
    },
    {
      id: "attribution",
      category: "Security and trust",
      title: "Attribution and third-party notices",
      summary: "Open-source libraries, speech models, typography, community themes, design inspirations, and locked dependency inventories.",
      readTime: "6 min",
      tags: ["attribution", "third-party", "licenses", "notices", "gpui", "codemode", "paseo", "opencode", "voice", "parakeet", "piper", "fonts", "themes"],
      sections: [
        {
          id: "built-from-scratch",
          title: "Built from scratch, grounded in open source",
          blocks: [
            {
              type: "p",
              text: "tasecode is built primarily from scratch in Rust, TypeScript, and React Native — including the multi-agent engine, Auto router, Binary orchestration, Crew and Voyage workflows, durable local bot host (`tase host`), shared `tasedaemon`, terminal UI, and mobile client. Where tasecode builds on, adapts, or takes design inspiration from open-source work, those upstream projects are credited here."
            },
            {
              type: "callout",
              tone: "info",
              title: "Complete notices ship with every build",
              text: "Full machine-generated dependency inventories, exact embedded asset hashes, and preserved upstream license texts ship with every release in `THIRD_PARTY.md`, `apps/gui/THIRD_PARTY.md`, `licenses/RUST-NOTICES.md`, `licenses/assets.json`, `licenses/upstream/sources.json`, and `apps/mobile/THIRD_PARTY.md`. Both `install.sh` and `install.ps1` verify `THIRD_PARTY.md` and `licenses/` before committing installed files."
            }
          ]
        },
        {
          id: "desktop-rendering",
          title: "Desktop UI and rendering",
          blocks: [
            {
              type: "table",
              headers: ["Component", "Upstream project", "License", "Usage in tasecode"],
              rows: [
                ["**GPUI** (`gpui-pre` 0.3.7)", "`zed-industries/zed` (Copyright 2022–2025 Zed Industries, Inc.)", "`Apache-2.0`", "Vendored and patched under `vendor/gpui-pre` via `[patch.crates-io]`. Patched for alpha-preserving text-run shaping cache (`src/text_system.rs`) and layout measure-closure cleanup (`src/taffy.rs`)."],
                ["**GPUI wgpu renderer** (`gpui-pre-wgpu` 0.3.7)", "`zed-industries/zed` (`zed@1a28cff`, Copyright Zed Industries)", "`Apache-2.0`", "Vendored and patched under `vendor/gpui-pre-wgpu` for faster Vulkan-first warm start, single swapchain configure, and threaded render-pipeline creation."],
                ["**GPUI Component & GPUI Base** (0.7.0)", "`longbridge/gpui-kit` (Copyright 2024–2026 Longbridge)", "`Apache-2.0`", "`gpui-base` vendored and patched under `vendor/gpui-base` for single-clock stream fade and retained-layout cleanup; `crates/desktop/kit/src/ui/chat_scroller.rs` is a modified port of `MessageScroller`."],
                ["**wgpu-hal** (29.0.4)", "`gfx-rs/wgpu` (gfx-rs developers)", "`MIT OR Apache-2.0`", "Vendored and patched under `vendor/wgpu-hal` (`ALLOCATION_GRANULARITY = 1` in `src/vulkan/command.rs` to keep Vulkan command buffer pools lean)."],
                ["**Ely GPUI Components**", "`ZacharyZhang-NY/Ely-GPUI-Components` (Copyright 2026 Ely GPUI Component contributors)", "`MIT` (dual `MIT OR Apache-2.0`)", "Adapted UI primitives for tool-call groups, rate-limit notices, empty/error states, shortcut lists, and the calendar heatmap. No Ely icons, fonts, or theme files are bundled."]
              ]
            }
          ]
        },
        {
          id: "engine-codemode-models",
          title: "Engine, CodeMode, and model catalog data",
          blocks: [
            {
              type: "table",
              headers: ["Component", "Upstream project", "License", "Usage in tasecode"],
              rows: [
                ["**CodeMode** (`crates/engine/codemode`)", "`anomalyco/opencode` at commit `388406238bd5`", "`MIT`", "Rust port of `packages/codemode`, `packages/opencode/src/tool/code-mode.ts`, their model-visible descriptions and diagnostics, and ported tests in `crates/engine/codemode/tests/`. Upstream MIT text pinned in `licenses/upstream/anomalyco--opencode--LICENSE.txt`."],
                ["**Built-in model catalog** (`models_dev.toml`)", "`anomalyco/models.dev` (Copyright 2025 models.dev)", "`MIT`", "Derived model metadata snapshot in `crates/engine/router/src/models_dev.toml`, refreshed with `tase models refresh-builtin`. Hand-sourced provider page facts live separately in `models_dev_overrides.toml`."]
              ]
            }
          ]
        },
        {
          id: "design-acknowledgments",
          title: "Design and ergonomics acknowledgments",
          blocks: [
            {
              type: "p",
              text: "tasecode explicitly credits visual and ergonomic inspiration even when all implementation code, styling, and assets are written from scratch."
            },
            {
              type: "table",
              headers: ["Project", "Copyright & license", "Scope of acknowledgment"],
              rows: [
                ["**Paseo** (`getpaseo/paseo`)", "Copyright (c) 2025–present Mohamed Boudra (`Apache-2.0`)", "Desktop settings and onboarding layout, spacing, type sizes, radii, and short interface labels adapted from Paseo v0.15.3; mobile slide-over navigation drawer layout took visual inspiration from Paseo. No Paseo code, name, logo, or assets are used in desktop or mobile."],
                ["**OpenCode** (`anomalyco/opencode`)", "`MIT`", "High-level UX inspiration for the mobile unified composer card ergonomics, alongside the MIT-licensed Rust port of CodeMode noted above. All `apps/mobile` code, styling, and assets are written from scratch; no upstream code or assets are used in `apps/mobile`."]
              ]
            }
          ]
        },
        {
          id: "offline-voice-speech",
          title: "Offline voice and speech models",
          blocks: [
            {
              type: "table",
              headers: ["Component", "Upstream & copyright", "License", "Notes"],
              rows: [
                ["**transcribe.cpp** (0.4.1)", "The transcribe.cpp authors (2026)", "`MIT`", "Vendored and patched under `vendor/transcribe-cpp` and `vendor/transcribe-cpp-sys`; compiled via the `cc` crate with every change documented in `PATCHES.md`."],
                ["**ggml**", "The ggml authors (2023–2026)", "`MIT`", "Core and CPU backend compiled inside `vendor/transcribe-cpp-sys`."],
                ["**Silero VAD**", "Silero Team (2020–present)", "`MIT`", "Voice activity detection compiled inside `vendor/transcribe-cpp-sys`."],
                ["**Parakeet TDT-CTC 110M** (`Q4_K_M` GGUF)", "Original model: `nvidia/parakeet-tdt_ctc-110m` (NVIDIA NeMo & Suno.ai); GGUF conversion: `handy-computer/parakeet-tdt_ctc-110m-gguf`", "`CC-BY-4.0`", "Downloaded and SHA-256 verified by installers at install time (not committed to the repository). Weights were repackaged to GGUF Q4_K_M, not retrained."],
                ["**Piper TTS & Voices**", "`rhasspy/piper-voices` (`en_US-lessac-medium`)", "`MIT`", "Optional offline read-aloud voice downloaded and SHA-256 verified by installers on Linux."]
              ]
            }
          ]
        },
        {
          id: "typography-icons-themes",
          title: "Typography, icons, and community theme palettes",
          blocks: [
            {
              type: "list",
              items: [
                "**Inter** (`rsms/inter`, Copyright 2020 The Inter Project Authors) — `SIL OFL-1.1` (embedded in desktop, mobile, and self-hosted on `tase.sh`).",
                "**JetBrains Mono** (`JetBrains/JetBrainsMono`, Copyright 2020 The JetBrains Mono Project Authors) — `SIL OFL-1.1` (embedded in desktop, mobile, and self-hosted on `tase.sh`).",
                "**Lucide Icons & Feather-derived icons** — Lucide (`ISC`, Copyright 2026 Lucide Icons and Contributors) and Feather-derived icons (`MIT`, Copyright 2013–present Cole Bemis), sourced via `gpui-kit-assets` 0.7.0 on desktop and Lucide 1.43.0 on mobile."
              ]
            },
            {
              type: "p",
              text: "Alongside the two original presets (`Tasecode Dark` and `Tasecode Light`), `crates/desktop/kit/src/themes.rs` embeds 14 community color palettes:"
            },
            {
              type: "table",
              headers: ["Built-in presets", "Upstream palette source", "License"],
              rows: [
                ["Catppuccin Mocha, Catppuccin Latte", "`catppuccin/palette`", "`MIT`"],
                ["Ethereal, Hackerman, Matte Black, Osaka Jade", "`basecamp/omarchy`", "`MIT`"],
                ["Everforest", "`sainnhe/everforest`", "`MIT`"],
                ["Flexoki Light", "`kepano/flexoki`", "`MIT`"],
                ["Gruvbox", "`morhetz/gruvbox` (author `morhetz`)", "`MIT/X11` (declared in README)"],
                ["Kanagawa", "`rebelot/kanagawa.nvim`", "`MIT`"],
                ["Nord", "`nordtheme/nord`", "`MIT`"],
                ["Rosé Pine, Rosé Pine Dawn", "`rose-pine/palette`", "`MIT`"],
                ["Tokyo Night", "`folke/tokyonight.nvim` (following `enkia`'s original)", "`Apache-2.0` / `MIT`"]
              ]
            }
          ]
        },
        {
          id: "dependency-inventories",
          title: "Locked dependency inventories",
          blocks: [
            {
              type: "table",
              headers: ["Inventory", "Scope", "Verification & file"],
              rows: [
                ["**Rust workspace**", "1,077 locked external crates (including dev, build, non-host target dependencies, and the 6 vendored modified crates under `vendor/`)", "Full versions, checksums, SPDX expressions, and license texts in `licenses/RUST-NOTICES.md` (`scripts/third_party_notices.py --check`)."],
                ["**Mobile app**", "479 locked npm packages (including React Native, Expo, and platform prebuilt build tools); zero GPL/AGPL-only packages", "Generated from `package-lock.json` via `npm run notices` in `apps/mobile/THIRD_PARTY.md`."]
              ]
            }
          ]
        }
      ]
    }
  ];

  global.TASE_DOCS = DOCS;
})(window);
