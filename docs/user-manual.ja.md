# ユーザーマニュアル

この文書は、Codex Face のローカルブラウザプレビューの使い方を説明します。英語版は [user-manual.md](user-manual.md) です。

## 基本の考え方

主なデザイン変更と実装は Codex が行います。ユーザーは「針をもっとスタイリッシュに」「歩数を左下へ移動」などをチャットで伝え、Codex がデザインやソースを編集します。

ブラウザ UI は自由作図アプリではありません。現在のフェイス確認、既存パーツの選択、小さな調整、保存、一時保存、読み込み、プレビュー画像出力のための補助ツールです。

## サーバー起動

リポジトリ直下で実行します。

```powershell
cd D:\codexface
node .\tools\editor\server.js
```

ブラウザで開きます。

```text
http://127.0.0.1:5177/
```

別ポートを使う場合:

```powershell
node .\tools\editor\server.js 5178
```

停止するには、起動した PowerShell で `Ctrl+C` を押します。

## 言語

UI は英語と日本語に対応しています。上部の言語セレクタで切り替えます。これはエディタ UI の言語だけを変えます。ウォッチフェイス上の曜日や日付の言語は、`weekdayEn`、`weekdayJa`、`dateEn`、`dateJa` などのデータソースで選びます。

## 画面構成

- 左側: 現在のウォッチフェイスプレビュー
- 右側: タブ式コントロール
- 上部: 保存、一時保存、PNG 出力、言語セレクタ
- プレビュー操作: グリッド、分割数、スナップ

## パーツタブ

一覧からパーツを選びます。`表示` は、そのパーツをブラウザプレビュー内だけで表示/非表示にします。`codex-face/design/face-design.json` は変更せず、ビルドしたウォッチフェイスからも削除されません。

ロック用チェックボックスでパーツをロックできます。ロック中のパーツは表示されたままですが、プレビュー上のクリックやパーツ行クリックでは選択されません。大きな前面パーツが奥のパーツ選択を邪魔するときに使います。再編集したい場合は同じチェックボックスで解除します。

削除ボタンで、使用中のパーツをフェイスから外せます。背景パーツは UI から削除できません。

ロックされていないパーツは、プレビュー上をクリックして選ぶこともできます。

## パレットタブ

基本パーツと、対応しているデバイスデータソースがカテゴリ別に並びます。フィルタ欄に `step`、`ring`、`hand` など名前の一部を入力すると候補を絞り込めます。

削除した基本パーツは `復元` でフェイスに戻せます。データパーツは `追加` を押すとフェイスに配置されます。すでに使用中のデータソースは `追加済み` と表示されます。

新しいデータパーツは時計の下寄り中央に追加されます。追加後は調整タブで位置、色、フォント、prefix/suffix、アイコン、サイズを変更します。

## Enumタブ

Enum タブでは、enum 値を返すデータソースの表示を編集できます。たとえば天気 condition の数値を `Partly Cloudy` のような文字列にしたり、値に応じたアイコンに対応付けたりできます。

テンプレートの既定値は次にあります。

```text
codex-face\design\enum-mappings.json
```

ブラウザで `Enum対応を保存` を押すと、ユーザーカスタマイズとして次に保存します。

```text
codex-face\local\design\enum-mappings.json
```

ブラウザ保存では Git 管理されるテンプレートは変更しません。local の enum 対応がある場合、通常ビルドはそれを使います。`-Template` ビルドでは local の enum 対応を使いません。

ユーザー用アイコンは Enum タブから PNG/JPG/SVG を追加します。ファイルは `codex-face\local\resources\drawables\` に保存され、local の `drawables.xml` は自動更新されます。追加後はアイコン一覧と enum のアイコン選択欄に表示されます。

## Codexタブ

このタブでは、ローカル Web UI から直接 Codex CLI を実行できます。ブラウザ runner は `codex-face\local\` に閉じ込められているため、Git 管理されるテンプレートファイルを更新できません。依頼内容を書き、コマンドプレビューを確認してから `Codexを実行` を押します。

サーバーは次を実行します。

```text
codex --ask-for-approval never exec -C "codex-face\local" --sandbox workspace-write -
```

依頼内容は標準入力で渡されます。`現在のフェイスJSONを含める` を有効にすると、保存前のレイアウト変更を含むブラウザ上の現在デザインが依頼に追加されます。同時に実行できる Codex ジョブは 1 つだけです。実行中のジョブは `キャンセル` で停止できます。

Codex によるカスタマイズは、デザイン JSON を `codex-face\local\design\face-design.json`、生成ソースを `codex-face\local\source\FaceDesign.mc`、個人用素材を `codex-face\local\resources\drawables\` に書き込む運用です。

Codex タブは軽いローカル依頼用として使ってください。実行経路は `browser -> tools/editor/server.js -> codex exec` なので、画像生成、複数ファイルにまたがる大きな変更、ビルドエラー修正の繰り返し、生成アセットの移動などは途中で止まったり、生成物がプロジェクト外に残ったりすることがあります。大きなウォッチフェイス変更はコンソールの Codex またはこのチャットで行い、ブラウザ UI はプレビューと軽い調整に使う運用を推奨します。

各実行は `codex-face\logs\codex-jobs\` にデバッグログを書き出します。Codex タブのジョブ出力の上部にログパスが表示されます。このディレクトリは Git で無視されます。

local ワークスペースのパスはブラウザの localStorage に保存されます。ジョブ出力はページに表示され、デバッグログは削除するまで Git で無視されるローカルログディレクトリに残ります。

## 調整タブ

表示される項目は選択中パーツによって変わります。

- 位置: ドラッグ、矢印ボタン、`x`、`y`
- データ: `source`、`prefix`、`suffix`、固定文字、必要な場合の icon 名
- フォント: Garmin フォント名、横揃え、縦揃え
- サイズ: ring の radius、tick の radius/length/width、針の length/width/tail/cap、bitmap サイズ、アイコンサイズ/gap
- 色: パーツが持つ `color` または `*Color`

時計の数字は 1 つのパーツです。データ欄で 3/6/9/12、すべての数字、非表示、カスタム数字を選べます。サイズ欄では radius、フォント欄と色欄では数字の見た目を変更できます。

454 x 454 の丸型フェイスでは中心は次です。

```text
x: 227
y: 227
```

`移動を元に戻す` で、ドラッグ、矢印ボタン、`x` / `y` の直接編集、スナップによる直前の位置変更を元に戻せます。入力欄にフォーカスがないときは `Ctrl+Z` / `Cmd+Z` でも使えます。

## グリッドとスナップ

`グリッド` を有効にするとガイド線を表示します。`分割` で時計サイズを 2 から 32 分割できます。`スナップ` を有効にすると、ドラッグや分割変更時に選択中パーツが近いグリッド交点へ移動します。

## 保存

`保存` を押すと、ブラウザ上のデザインを次へ保存します。

```text
codex-face\local\design\face-design.json
```

保存時に次も再生成します。

```text
codex-face\local\source\FaceDesign.mc
```

Git 管理される `codex-face\design\face-design.json` と `codex-face\source\FaceDesign.mc` は OSS テンプレートとして残します。

enum の表示ラベルやアイコン対応の保存は、フェイスデザインの保存とは別です。Enum タブで変更した場合は、Enum タブの保存ボタンを使います。

## カスタムアイコン

ユーザー固有のアイコンは、ブラウザの Enum タブから追加します。PNG/JPG/SVG ファイルを選び、必要なら自動生成された `resource id` を変更して、`local アイコンを追加` を押します。

保存先:

```text
codex-face\local\resources\drawables\
```

local の resource 定義もサーバーが自動更新します。

```text
codex-face\local\resources\drawables\drawables.xml
```

通常は JavaScript や XML を手で編集する必要はありません。通常の local ビルドではテンプレートの drawable 定義と local の drawable 定義をマージします。同名ファイルが local にある場合は、ブラウザプレビューと local ビルドで local ファイルを優先します。`-Template` ビルドでは local アイコンを使いません。

## 時計へ出力

`時計へ出力` を押すと、現在のブラウザ上のフェイスを保存し、PRG をビルドして、接続中の Garmin ウォッチへ転送します。

ダイアログには保存、ビルド、転送の状態とコマンド出力が表示されます。Garmin の USB mass-storage ドライブまたはポータブルデバイスにアクセスできない場合は転送で失敗し、ダイアログにエラーが表示されます。

## 一時保存

`一時保存` を押すと、現在のブラウザ上のデザインを一時 JSON として保存します。

保存先:

```text
codex-face\local\snapshots\
```

一時保存は Git 管理外です。個人的な試行錯誤や実データ由来のレイアウトが入る可能性があるためです。読み込みはブラウザ上の状態だけを変えます。メインデザインにする場合は `保存` を押します。

## PNG 出力

`PNG` を押すと、プレビュー canvas を次へ出力します。

```text
codex-face\previews\latest.png
```

プレビュー画像は Git 管理外です。実データを使った画像にはヘルスデータや天気情報が写る可能性があるため、共有前に確認してください。

## デザイン後のビルド

デザインを保存したあと、PRG を作ります。local デザイン、local enum 対応、または local resources がある場合、通常ビルドは local カスタマイズを使います。

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

Git 管理されるテンプレートをビルドする場合は次を使います。

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

出力先:

```text
codex-face\bin\CodexFace.prg
```

## 実機へのインストール

Garmin ウォッチを USB 接続して実行します。

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

別の Garmin モデルでは、Windows 上のポータブルデバイス名を指定します。

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "Your Garmin Device Name"
```

コピー後、ウォッチを安全に取り外し、ウォッチ側のフェイス一覧から `Codex Face` を選びます。

## よくあるトラブル

ブラウザが開けない場合は、`node .\tools\editor\server.js` が起動したままか、開いているポートが正しいか確認してください。

実機データが `--` になる場合は、デバイス、シミュレータ、権限、センサー状態、天気キャッシュなどがその値を返していない可能性があります。

実機に反映されない場合は、`保存`、PRG ビルド、再インストール、ウォッチ側でのフェイス再選択を確認してください。
