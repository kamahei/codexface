# Codex Face

Codex Face は、Codex と対話しながら Garmin Connect IQ のウォッチフェイスを作るための OSS 向けプロジェクトです。Git 管理される `codex-face/design/face-design.json` はテンプレートデザインです。ブラウザ保存と個人用の Codex カスタマイズは、Git 管理外の `codex-face/local/` に書き込まれます。

英語の既定ドキュメントは [README.md](README.md) です。

## 現在のターゲット

- アプリフォルダ: `codex-face`
- 主な開発デバイス: tactix 8 / fēnix 8 47 mm 系の `fenix847mm`
- フェイスサイズ: 454 x 454 px、丸型
- 実機上のアプリ名: `Codex Face`

このプロジェクトは tactix 専用ではありません。必要な Connect IQ API に対応しているデバイスであれば、`codex-face/manifest.xml` に product を追加して拡張できます。

## 必要な開発環境

- Windows PowerShell
- Node.js 18 以上
- Garmin SDK Manager でインストールした Garmin Connect IQ SDK
- `PATH` 上の `monkeyc`、または `tools/ciq-bin/` の生成済みラッパー
- Java 17 または Garmin SDK が対応する Java runtime
- 初回のローカル developer key 生成用 OpenSSL
- ブラウザの `Codex` タブを使う場合は、ログイン済みの Codex CLI
- 最終確認用の Garmin ウォッチまたは Connect IQ シミュレータ

Garmin 公式ドキュメント:

- Connect IQ SDK: https://developer.garmin.com/connect-iq/sdk/
- Connect IQ API docs: https://developer.garmin.com/connect-iq/api-docs/
- Complications API: https://developer.garmin.com/connect-iq/api-docs/Toybox/Complications.html
- Weather API: https://developer.garmin.com/connect-iq/api-docs/Toybox/Weather.html

## クイックスタート

リポジトリ直下でプレビューサーバーを起動します。

```powershell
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

## ブラウザ UI

UI は英語と日本語に対応しています。上部の言語セレクタで切り替えます。

主な機能:

- 現在のフェイスをプレビュー
- 使用中パーツの選択
- 使用中パーツをフェイスから削除
- パーツパレットから対応デバイスデータを追加
- パーツパレットから削除した基本パーツを復元
- 名前の一部でパーツパレットをフィルタ
- 奥にあるパーツを調整しやすいように、パーツをロックしてプレビュー上で選択できないようにする
- 保存やビルド結果を変えず、ブラウザプレビュー内だけでパーツを非表示
- ドラッグ、矢印ボタン、`x` / `y` による位置調整
- 直前の位置移動を Undo
- 色の変更
- テキスト/データのフォントと Garmin フォントサイズ変更
- ring の radius、ticks の radius/length、針の length/width、bitmap サイズ、アイコンサイズなどの変更
- 時計の数字パーツを 3/6/9/12、全数字、非表示、カスタムから設定
- enum の表示ラベルと enum からアイコンへの対応を編集
- ユーザー local の PNG/JPG/SVG アイコンをブラウザから追加
- 2 から 32 分割のグリッド表示
- グリッドへのスナップ
- 現在のフェイスをビルドして、接続中の Garmin ウォッチへ出力
- メインデザインへの保存
- 一時保存と読み込み
- PNG プレビュー出力
- ローカル Web UI から、Git 管理外の local ワークスペース内で Codex CLI を実行

## ビルド

既定の tactix 8 / fēnix 8 47 mm ターゲット向けに PRG を作成します。

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm
```

local デザイン、local enum 対応、または local resources がある場合、ビルドスクリプトは local カスタマイズを使い、次を再生成します。

```text
codex-face\local\source\FaceDesign.mc
```

出力先:

```text
codex-face\bin\CodexFace.prg
```

Git 管理されるテンプレートをビルドしたい場合は `-Template` を付けます。

```powershell
.\codex-face\scripts\build.ps1 -Device fenix847mm -Template
```

## 実機へインストール

Garmin ウォッチを USB 接続してから実行します。

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "tactix 8 - 51mm"
```

別の Garmin モデルでは、Windows 上のポータブルデバイス名を指定します。

```powershell
.\codex-face\scripts\install-to-garmin.ps1 -PortableDeviceName "Your Garmin Device Name"
```

コピー後、ウォッチを安全に取り外し、ウォッチ側のフェイス一覧から `Codex Face` を選びます。

## プライバシーと OSS 方針

個人データはコミットしないでください。このリポジトリに入れるのは、ソースコード、公開可能なドキュメント、ダミーのサンプル値、再利用可能な素材だけにします。

ヘルスデータや天気データはユーザーの実機上で実行時に読み取ります。スクリーンショット、スナップショット、ログなどを手動で保存しない限り、リポジトリには入りません。

ブラウザの `Codex` タブは `codex-face/local/` に閉じ込められており、Git 管理されるテンプレートファイルを更新できません。各 Codex ジョブは `codex-face/logs/codex-jobs/` にローカルデバッグログを書き出し、このディレクトリは Git で無視されます。

ブラウザで保存したデザイン、enum 対応、ユーザー追加アイコンは `codex-face/local/` 配下に残ります。ユーザー追加アイコンは `codex-face/local/resources/drawables/` に保存され、Git で無視されます。

Git 管理外にするもの:

- `codex-face/bin/`
- `codex-face/previews/*.png`
- `codex-face/design/snapshots/*.json`
- `codex-face/local/`
- `codex-face/logs/`
- Garmin developer key
- `.prg`、`.iq`、debug XML、MIR、生成ビルド成果物
- `.env` などの秘密情報

## ドキュメント

- [docs/user-manual.md](docs/user-manual.md) - 英語ユーザーマニュアル
- [docs/user-manual.ja.md](docs/user-manual.ja.md) - 日本語ユーザーマニュアル
- [docs/development.md](docs/development.md) - 英語開発ガイド
- [docs/development.ja.md](docs/development.ja.md) - 日本語開発ガイド
- [docs/data-sources.md](docs/data-sources.md) - 英語データソース一覧
- [docs/data-sources.ja.md](docs/data-sources.ja.md) - 日本語データソース一覧
- [AGENTS.md](AGENTS.md) - AI agent 向け実装ガイド
