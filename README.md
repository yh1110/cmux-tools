# cmux-tools

[cmux](https://cmux.com) のタブで打って起動する、TUI 系 git/ファイル可視化ツール集です。

VSCode の Explorer / Git Graph 拡張機能のような体験を、ターミナル側のシンプルなコマンドで再現することを目指しています。

## 同梱ツール

| コマンド | 何ができるか | 中身 |
|---|---|---|
| `seseragi`（せせらぎ） | VSCode Git Graph 風のコミットグラフを TUI で表示 | [tig](https://jonas.github.io/tig/) のラッパー（独自 tigrc プリセットを注入） |
| `shidare`（枝垂れ） | VSCode Explorer 風のファイルツリーを TUI で表示 | [yazi](https://yazi-rs.github.io/) または [broot](https://dystroy.org/broot/) のラッパー |

外部ツールを直接呼ぶだけのラッパーですが、以下のような薄い付加価値を入れています:

- `git rev-parse --show-toplevel` で **git ルートから自動的に開始**
- 依存ツール未導入時に **`brew install ...` の導線を出して exit 127**
- バックエンド（yazi / broot）の **自動選択 + 環境変数による上書き**
- tig には **`graph=v2` + `--all`** で枝分かれ含むグラフを既定表示する preset を同梱

## 必要なもの

- macOS / Linux
- [Bun](https://bun.sh) >= 1.1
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
# broot は shidare のフォールバック用（任意）
brew install broot
```

Linux は各ディストロのパッケージマネージャか公式手順で `tig` / `yazi` を入れてください。

### 3. グローバルコマンドとして使う

各パッケージ dir で `bun link` を実行すると、`~/.bun/bin/` に bin が登録されて PATH からどこでも呼べるようになります。

```bash
cd packages/shidare  && bun link
cd ../seseragi       && bun link
```

確認:

```bash
which shidare seseragi
# /Users/<you>/.bun/bin/shidare
# /Users/<you>/.bun/bin/seseragi
```

> NOTE: `bun link <package-name>` は他プロジェクトの `node_modules` に依存として差し込みたい時だけ使うコマンドです。CLI として使うだけなら上記 2 行で十分です。

## 使い方

### `seseragi`

引数なしで起動すると、tig が以下のプリセットで開きます:

- `commit-title:graph=v2,refs=yes` — マージ枝を含むカラーグラフ + ブランチ/タグ tip
- `--all --topo-order` — 全 ref を topological order で表示
- `g` / `G` で先頭 / 末尾、`<Ctrl-r>` でリフレッシュなどのキーバインド追加

tig の通常引数はそのまま渡せます:

```bash
seseragi status
seseragi blame path/to/file.ts
seseragi show HEAD
```

カスタマイズしたい場合は、ホームの `~/.tigrc` が後から読まれるので上書き設定可能です。

### `shidare`

引数なしで起動すると yazi が git ルートで開きます。

バックエンド優先順位:

1. `SHIDARE_BACKEND=yazi` または `=broot` で明示指定があればそれを使用
2. yazi が PATH にあれば yazi
3. broot が PATH にあれば broot
4. どちらも無ければ `brew install` の案内を出して exit

引数はバックエンドにそのまま渡されます。

```bash
shidare                          # git root から起動
shidare path/to/dir              # 任意のパス
SHIDARE_BACKEND=broot shidare   # broot を強制
```

## ディレクトリ構成

```
.
├── packages/
│   ├── shidare/                # @cmux-tools/shidare
│   │   ├── bin/shidare
│   │   └── src/index.ts
│   └── seseragi/               # @cmux-tools/seseragi
│       ├── bin/seseragi
│       └── src/index.ts
├── package.json                 # Bun workspace ルート
└── tsconfig.json
```

## 開発

```bash
bun install
bun run shidare       # 直接実行
bun run seseragi
```

新しいツールを追加する場合は `packages/<name>/` を切って `package.json` の `bin` を生やすだけで Bun workspace に乗ります。

## ネーミング

- **shidare**（枝垂れ）— ディレクトリの枝分かれを、しだれる枝に見立てて
- **seseragi**（せせらぎ）— コミットの流れを、川のせせらぎに見立てて

## ライセンス

MIT
