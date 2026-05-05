# 開発ガイド

この文書は Codex Face を実装・拡張する開発者と AI agent 向けです。英語版は [development.md](development.md) です。

## 開発環境

必要なもの:

- Windows 10/11 と PowerShell
- Node.js 18 以上
- Garmin SDK Manager でインストールした Garmin Connect IQ SDK
- `PATH` 上の `monkeyc`、または `tools/ciq-bin/` のラッパー
- Java 17 または Garmin SDK が対応する Java runtime
- 初回 developer key 生成用 OpenSSL
- ブラウザの `Codex` タブ用に、インストール済みで認証済みの Codex CLI
- Garmin ウォッチ、Garmin USB storage mode、Windows portable-device access、または Connect IQ シミュレータ

確認コマンド:

```powershell
node --version
monkeyc --version
java -version
openssl version
```

ローカルスクリプトは、`PATH` 上に `monkeyc` がない場合に `tools/ciq-bin/monkeyc.cmd` も探します。

## プロジェクト構造

```text
codex-face/
  design/
    enum-mappings.json
    face-design.json
    snapshots/
  local/              # Git 管理外のユーザーカスタマイズ
    design/
      enum-mappings.json
    resources/
      drawables/
    snapshots/
    source/
  resources/
    drawables/
    strings/
  scripts/
    build.ps1
    install-to-garmin.ps1
  source/
    CodexFaceApp.mc
    CodexFaceView.mc
    FaceDesign.mc
tools/
  design/
    compile-design.js
  editor/
    server.js
    static/
```

## デザインの正本

Git 管理される OSS テンプレートを変更する場合に編集するファイル:

```text
codex-face\design\face-design.json
```

ブラウザ保存と個人用 Codex カスタマイズは、Git 管理外の local デザインを使います。

```text
codex-face\local\design\face-design.json
```

enum のラベルと enum からアイコンへの対応は次で一元管理します。

```text
codex-face\design\enum-mappings.json
```

ブラウザで enum を編集した内容は、ユーザーカスタマイズとして次に保存します。

```text
codex-face\local\design\enum-mappings.json
```

生成された描画コードは手で編集しません。

```text
codex-face\source\FaceDesign.mc
codex-face\local\source\FaceDesign.mc
```

テンプレートの再生成:

```powershell
node .\tools\design\compile-design.js
```

local デザインの再生成:

```powershell
node .\tools\design\compile-design.js --design .\codex-face\local\design\face-design.json --out .\codex-face\local\source\FaceDesign.mc
```

特定の enum 対応ファイルを使う場合は `--enum-mappings <path>` を追加します。

## デザイン JSON

主なトップレベル項目:

- `device` - ターゲットデバイス ID と画面サイズ
- `theme` - 共通色
- `sample` - ブラウザプレビュー用のダミー値
- `elements` - ウォッチフェイスパーツ

対応 element type:

- `background`
- `bitmap`
- `ring`
- `ticks`
- `hand`
- `text`
- `dataText`
- `iconDataText`
- `hourNumerals`

`zIndex` は小さい順に描画されます。454 x 454 の丸型フェイスでは、中心は `x: 227`, `y: 227` です。

## データソース

一覧は [data-sources.ja.md](data-sources.ja.md) を参照してください。実機データ取得は次で行います。

```text
codex-face\source\CodexFaceView.mc
```

ソースを追加する場合は、次をすべて更新します。

- `CodexFaceView.mc`
- `codex-face/design/face-design.json` の sample
- enum 値を返す source の場合は `codex-face/design/enum-mappings.json`
- `tools/editor/static/app.js` の source list と palette behavior
- `docs/data-sources.md`
- `docs/data-sources.ja.md`

公式 Connect IQ API を優先してください。Watch face で有効な app type と permission が Garmin ドキュメントで確認できない raw sensor API は使わないでください。

## ブラウザエディタ

起動:

```powershell
node .\tools\editor\server.js
```

主な API:

- `GET /api/design`
- `POST /api/design`
- `GET /api/enum-mappings`
- `POST /api/enum-mappings`
- `GET /api/assets`
- `POST /api/assets`
- `GET /api/snapshots`
- `POST /api/snapshots`
- `GET /api/snapshots/:name`
- `POST /api/export`
- `POST /api/compile`
- `POST /api/watch/install`
- `GET /api/watch/install/jobs/:id`
- `GET /api/codex/info`
- `POST /api/codex/run`
- `GET /api/codex/jobs/:id`
- `POST /api/codex/jobs/:id/cancel`

UI は英語と日本語に対応しています。新しいラベルを追加する場合は `tools/editor/static/app.js` の `I18N` または override table に追加します。

パーツタブは使用中パーツのみを表示します。`表示` トグルはビューワー専用で、`element.visible` を変更してはいけません。保存デザインを変える操作はパーツ削除です。パレットタブは復元可能な基本パーツと対応データソースをすべて表示し、名前の一部でフィルタでき、必要に応じて `dataText` または `iconDataText` を追加します。ユーザーが明示しない限り、既定の `face-design.json` は基本的な見た目のパーツ中心に保ちます。

Enum タブは enum の表示ラベルと enum からアイコンへの対応を編集します。ブラウザ保存は `codex-face/local/design/enum-mappings.json` だけに書き込みます。ユーザーは PNG/JPG/SVG アイコンをブラウザから追加でき、サーバーは `codex-face/local/resources/drawables/` への保存と local `drawables.xml` の更新を自動で行います。

時計の数字は 1 つの `hourNumerals` element で表します。標準の 3/6/9/12 表示のために、`3`、`6`、`9`、`12` の個別 text element を追加しないでください。

上部バーの時計出力アクションは、現在のブラウザデザインを `codex-face/local/design/face-design.json` に保存し、同時に 1 つだけの install job を開始します。その後 `codex-face/scripts/build.ps1`、`codex-face/scripts/install-to-garmin.ps1` の順で実行します。進行状況とエラーは、ダイアログと job polling API で見える状態を保ってください。

Codex タブは `tools/editor/server.js` 経由で、ローカルの `codex exec` ジョブを 1 つずつ実行します。`--sandbox workspace-write` と `--ask-for-approval never` を使い、ブラウザから書き込めるワークスペースを `codex-face/local/` に限定し、そのパスをブラウザの localStorage に保存します。ジョブごとのデバッグログは Git で無視される `codex-face/logs/codex-jobs/` に書き出します。

このブラウザ runner は軽量な補助経路として扱い、複雑な変更の主経路にしないでください。imagegen、広範囲の編集、生成アセットの移動、ビルド修正の繰り返しは、プロセス状態と追加作業を制御しやすいコンソールまたはメインの Codex セッションで実行します。

## 画像素材

公開可能な再利用素材は次へ置きます。

```text
codex-face\resources\drawables\
```

ウォッチフェイスで使う bitmap は次にも登録します。

```text
codex-face\resources\drawables\drawables.xml
```

生成画像や個人的な試作素材は、Git 管理外の `codex-face\local\resources\drawables\` に置きます。OSS 利用可能で個人情報を含まないと確認できた素材だけを `codex-face\resources\drawables\` に移してください。

ユーザー向けのアイコンカスタマイズは、JavaScript や XML を手で編集しなくてもブラウザの Enum タブからできる状態を保ちます。local `drawables.xml` には local resource だけを書き、通常ビルドでテンプレートの drawable 定義とマージします。同名ファイルが local にある場合は、ブラウザプレビューと local ビルドで local ファイルを優先します。

## ビルド

既定ターゲットのビルドです。local デザイン、local enum 対応、または local resources がある場合は local カスタマイズを使い、local の source/resources を重ねてビルドします。

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

Git 管理されるテンプレートを明示的にビルドする場合:

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

出力:

```text
codex-face\bin\CodexFace.prg
```

初回ビルドでは、存在しない場合にローカル Garmin developer key を生成します。このキーは秘密情報で Git 管理外です。

## インストール

USB 接続した Garmin ウォッチへインストール:

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

別のウォッチでは、Windows 上のポータブルデバイス名を指定します。

## 確認

コードやデザイン変更後に実行します。

```powershell
node --check .\tools\design\compile-design.js
node --check .\tools\editor\server.js
node --check .\tools\editor\static\app.js
node .\tools\design\compile-design.js
.\codex-face\scripts\build.ps1 -Device fenix847mm
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

UI を変更した場合は、サーバーを起動して、プレビュー、言語切替、パーツのロック/解除、位置 Undo、グリッド/スナップ、保存、一時保存/読み込み、PNG 出力も確認します。

## プライバシーと OSS 方針

リポジトリは汎用的に保ちます。次はコミットしません。

- 個人のヘルスデータ
- 実地点や実データが写った天気スクリーンショット
- 個人的な一時保存
- `codex-face/local/` の個人用カスタマイズ
- Codex ジョブログ
- PRG やビルド成果物
- Garmin developer key
- `.env` や秘密情報
- OSS 利用が確認できていないライセンス付き/生成画像

`face-design.json` の sample はダミー値だけにします。実データはユーザーのウォッチ上に留めます。
