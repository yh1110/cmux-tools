import { spawn, spawnSync } from "node:child_process";

type Backend = "yazi" | "broot";

const INSTALL_HINT =
  "Neither yazi nor broot is installed.\n" +
  "Install one of:\n" +
  "  brew install yazi   # recommended (Rust file manager)\n" +
  "  brew install broot  # alternative tree-style explorer";

function which(cmd: string): boolean {
  const result = spawnSync("sh", ["-c", `command -v ${cmd}`], {
    encoding: "utf8",
  });
  return result.status === 0;
}

function findGitRoot(cwd: string): string | null {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    cwd,
    encoding: "utf8",
  });
  if (result.status !== 0) return null;
  return result.stdout.trim() || null;
}

function pickBackend(): Backend | null {
  const explicit = process.env.CMUX_FILE_TREE_BACKEND;
  if (explicit === "yazi" || explicit === "broot") {
    if (which(explicit)) return explicit;
  }
  if (which("yazi")) return "yazi";
  if (which("broot")) return "broot";
  return null;
}

function buildArgs(backend: Backend, cwd: string, passthrough: string[]): string[] {
  if (passthrough.length > 0) return passthrough;
  if (backend === "yazi") {
    return [cwd];
  }
  // broot: --git-status でステータスバッジ表示、--show-git-info でブランチ表示
  return ["--git-status", "--show-git-info", cwd];
}

function main(): void {
  const backend = pickBackend();
  if (!backend) {
    process.stderr.write(`${INSTALL_HINT}\n`);
    process.exit(127);
  }

  const cwd = process.cwd();
  // git リポ内なら toplevel から開く（VSCode Explorer と同じ感覚）。
  const startDir = findGitRoot(cwd) ?? cwd;
  const args = buildArgs(backend, startDir, process.argv.slice(2));

  const child = spawn(backend, args, {
    cwd: startDir,
    stdio: "inherit",
    env: process.env,
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      process.kill(process.pid, signal);
      return;
    }
    process.exit(code ?? 0);
  });
}

main();
