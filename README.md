# cmux-tools

[cmux](https://cmux.com) の Dock（右サイドバー）に組み込んで使う TUI ツール集です。

VSCode の Explorer / Git Graph 拡張機能のような体験を、ターミナル側で再現することを目指しています。

## 同梱ツール

| パッケージ | 何ができるか | 中身 |
|---|---|---|
| `@cmux-tools/git-graph` | VSCode Git Graph 風のコミットグラフを TUI で表示 | [tig](https://jonas.github.io/tig/) のラッパー（独自 tigrc プリセットを注入） |
| `@cmux-tools/file-tree` | VSCode Explorer 風のファイルツリーを TUI で表示 | [yazi](https://yazi-rs.github.io/) または [broot](https://dystroy.org/broot/) のラッパー |

外部ツールを直接呼ぶだけのラッパーですが、以下のような薄い付加価値を入れています:

- `git rev-parse --show-toplevel` で **git ルートから自動的に開始**
- 依存ツール未導入時に **`brew install ...` の導線を出して exit 127**
- バックエンド（yazi / broot）の **自動選択 + 環境変数による上書き**
- tig には **`graph=v2` + `--all`** で枝分かれ含むグラフを既定表示する preset を同梱

## 必要なもの

- macOS / Linux
- [Bun](https://bun.sh) >= 1.1
- [cmux](https://cmux.com)（Dock 機能を使う場合）
- 各ツールが依存する CLI（後述の `brew install`）

## クイックスタート

### 1. リポジトリを取得

```bash
git clone https://github.com/yh1110/cmux-tools.git ~/team/cmux-tools
cd ~/team/cmux-tools
bun install
```

### 2. 依存 CLI をインストール

```bash
# macOS
brew install tig yazi
# broot は file-tree のフォールバック用（任意）
brew install broot
```

Linux は各ディストロのパッケージマネージャか公式手順で `tig` / `yazi` を入れてください。

### 3. 単体で動かす

```bash
bun run git-graph    # tig が起動
bun run file-tree    # yazi が起動
```

### 4. グローバルコマンドとして使う

各パッケージ dir で `bun link` を実行すると、`~/.bun/bin/` に bin が登録されて PATH からどこでも呼べるようになります。

```bash
cd packages/git-graph && bun link
cd ../file-tree       && bun link
```

確認:

```bash
which cmux-git-graph cmux-file-tree
# /Users/<you>/.bun/bin/cmux-git-graph
# /Users/<you>/.bun/bin/cmux-file-tree
```

> NOTE: `bun link <package-name>` は他プロジェクトの `node_modules` に依存として差し込みたい時だけ使うコマンドです。CLI として使うだけなら上記 2 行で十分です。

### 5. cmux Dock に登録

#### 方法 A: このリポを開いた時だけ表示

`~/team/cmux-tools` を cmux のワークスペースで開けば、同梱の `.cmux/dock.json` が読み込まれ、初回 trust gate を承認するとサイドバーに **Files** と **Git Graph** が並びます。

#### 方法 B: どのプロジェクトでも常に表示

`bun link` 済みであれば、グローバル設定として配置:

```bash
mkdir -p ~/.config/cmux
cat > ~/.config/cmux/dock.json <<'EOF'
{
  "controls": [
    { "id": "file-tree", "title": "Files",     "command": "cmux-file-tree", "cwd": ".", "height": 320 },
    { "id": "git-graph", "title": "Git Graph", "command": "cmux-git-graph", "cwd": "." }
  ]
}
EOF
```

cmux のあらゆるワークスペースの右サイドバーに常駐します。

## 使い方

### `cmux-git-graph`

引数なしで起動すると、tig が以下のプリセットで開きます:

- `commit-title:graph=v2,refs=yes` — マージ枝を含むカラーグラフ + ブランチ/タグ tip
- `--all --topo-order` — 全 ref を topological order で表示
- `g` / `G` で先頭 / 末尾、`<Ctrl-r>` でリフレッシュなどのキーバインド追加

tig の通常引数はそのまま渡せます:

```bash
cmux-git-graph status
cmux-git-graph blame path/to/file.ts
cmux-git-graph show HEAD
```

カスタマイズしたい場合は、ホームの `~/.tigrc` が後から読まれるので上書き設定可能です。

### `cmux-file-tree`

引数なしで起動すると yazi が git ルートで開きます。

バックエンド優先順位:

1. `CMUX_FILE_TREE_BACKEND=yazi` または `=broot` で明示指定があればそれを使用
2. yazi が PATH にあれば yazi
3. broot が PATH にあれば broot
4. どちらも無ければ `brew install` の案内を出して exit

引数はバックエンドにそのまま渡されます。

```bash
cmux-file-tree                          # git root から起動
cmux-file-tree path/to/dir              # 任意のパス
CMUX_FILE_TREE_BACKEND=broot cmux-file-tree   # broot を強制
```

## ディレクトリ構成

```
.
├── .cmux/dock.json              # このリポ用の cmux Dock 設定
├── packages/
│   ├── git-graph/               # @cmux-tools/git-graph
│   │   ├── bin/cmux-git-graph
│   │   └── src/index.ts
│   └── file-tree/               # @cmux-tools/file-tree
│       ├── bin/cmux-file-tree
│       └── src/index.ts
├── package.json                 # Bun workspace ルート
└── tsconfig.json
```

## 開発

```bash
bun install
bun run git-graph     # 直接実行
bun run file-tree
```

新しいツールを追加する場合は `packages/<name>/` を切って `package.json` の `bin` を生やすだけで Bun workspace に乗ります。

## ライセンス

MIT
