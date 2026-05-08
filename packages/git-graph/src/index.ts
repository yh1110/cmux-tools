import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const INSTALL_HINT = "tig is not installed. Install with: brew install tig";

function findGitRoot(cwd: string): string | null {
  const result = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    cwd,
    encoding: "utf8",
  });
  if (result.status !== 0) return null;
  return result.stdout.trim() || null;
}

function ensureTig(): void {
  const result = spawnSync("tig", ["--version"], { encoding: "utf8" });
  if (result.status !== 0 || result.error) {
    process.stderr.write(`${INSTALL_HINT}\n`);
    process.exit(127);
  }
}

// VSCode "Git Graph" 風の main view を作る tigrc プリセット。
// graph=v2 はマージ枝を含めた色付きグラフ、refs=yes でブランチ/タグ tip を表示。
const TIGRC_PRESET = `
set main-view = line-number:no,interval=5 id:yes date:default author:abbreviated commit-title:graph=v2,refs=yes,overflow=no
set refs-view = line-number:no,interval=5 id:yes date:default author:abbreviated ref commit-title
set blame-view = id:yes,color date:default author:abbreviated line-number:yes,interval=5 text
set log-view = line-number:no,interval=5 text
set show-changes = yes
set show-notes = yes
set show-untracked = yes
set ignore-case = smart-case
set wrap-lines = no
set tab-size = 4
set diff-options = -m --first-parent
set main-options = --all --topo-order
set vertical-split = auto
set split-view-height = 67%
set split-view-width = 50%
set status-show-untracked-files = yes
set mouse = yes

# Quality-of-life keybinds
bind generic g move-first-line
bind generic G move-last-line
bind main    R refresh
bind generic <Ctrl-r> refresh
`;

function writeTigrcPreset(): string {
  const dir = mkdtempSync(join(tmpdir(), "cmux-git-graph-"));
  const path = join(dir, "tigrc");
  writeFileSync(path, TIGRC_PRESET, "utf8");
  return path;
}

function main(): void {
  ensureTig();

  const cwd = process.cwd();
  const root = findGitRoot(cwd);
  if (!root) {
    process.stderr.write(
      `Not a git repository: ${cwd}\nRun cmux-git-graph from inside a git working tree.\n`,
    );
    process.exit(1);
  }

  const tigrc = writeTigrcPreset();
  const passthrough = process.argv.slice(2);
  // 引数なしなら "tig --all" 相当（main view + 全ブランチ）で開く。
  const args = passthrough.length > 0 ? passthrough : [];

  const child = spawn("tig", args, {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      TIGRC_USER: tigrc,
    },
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
