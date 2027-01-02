# 🛠️ 技術仕様・アーキテクチャ詳細 (Technical Specifications)

[⬅️ README（トップ）へ戻る](../README.md) | [🥋 全国制覇モード](club-mode.md) | [⚔️ 一本勝負バトルシステム](battle-system.md) | [🧭 攻略ガイド](strategy-guide.md)

---

本書では、『高校剣道 激闘の軌跡 - 一本勝負 -』を支えるフロントエンド技術、音響合成システム、リアルタイム描画エンジン、SVGプロシージャル生成、永続化設計、およびUI/UX設計について解説します。

---

## 目次
- [1. システム全体構成](#1-システム全体構成)
- [2. SVG プロシージャル顔写真生成エンジン（FaceGenerator）](#2-svg-プロシージャル顔写真生成エンジンfacegenerator)
  - [2.1 シード値決定論的アルゴリズム](#21-シード値決定論的アルゴリズム)
  - [2.2 レイヤー構成と幾何学パーツ生成](#22-レイヤー構成と幾何学パーツ生成)
  - [2.3 生徒手帳モーダルUIと戦歴スナップショット](#23-生徒手帳モーダルuiと戦歴スナップショット)
- [3. HTML5 Video API によるオープニングムービー制御](#3-html5-video-api-によるオープニングムービー制御)
  - [3.1 両ゲームモードへの専用OPアニメーション配備](#31-両ゲームモードへの専用opアニメーション配備)
  - [3.2 インライン再生・音量同期・一括ON/OFF切替](#32-インライン再生音量同期一括onoff切替)
- [4. Web Audio API 音響・プロシージャル音声合成システム](#4-web-audio-api-音響プロシージャル音声合成システム)
  - [4.1 Single Audio Player パターンによるBGM制御](#41-single-audio-player-パターンによるbgm制御)
  - [4.2 プロシージャル審判号令・剣士別気合声合成](#42-プロシージャル審判号令剣士別気合声合成)
  - [4.3 竹刀打撃音・鍔迫り合い・和太鼓打音合成](#43-竹刀打撃音鍔迫り合い和太鼓打音合成)
  - [4.4 厳格な剣道作法に基づくリアルタイム発声制御](#44-厳格な剣道作法に基づくリアルタイム発声制御)
- [5. HTML5 Canvas 60fps リアルタイム描画 ＆ SVGデータ可視化](#5-html5-canvas-60fps-リアルタイム描画--svgデータ可視化)
  - [5.1 64コマスプライト定義 ＆ 2ボーンIKアニメーション](#51-64コマスプライト定義--2ボーンikアニメーション)
  - [5.2 袴・道着のプロシージャル描画 ＆ 竹刀のしなり](#52-袴道着のプロシージャル描画--竹刀のしなり)
  - [5.3 パーティクル演出 ＆ SVGレーダーチャート・ブラケット描画](#53-パーティクル演出--svgレーダーチャートブラケット描画)
- [6. UI/UX設計・永続化・レスポンシブ対応](#6-uiux設計永続化レスポンシブ対応)
  - [6.1 Glassmorphism（透過すりガラス）＆ 主要モーダル群](#61-glassmorphism透過すりガラス--主要モーダル群)
  - [6.2 localStorage データ永続化設計](#62-localstorage-データ永続化設計)
  - [6.3 モバイル・Safe Area最適化 ＆ 保留バナー進行UX](#63-モバイルsafe-area最適化--保留バナー進行ux)
- [7. 関連ドキュメント・リンク](#7-関連ドキュメントリンク)

---

## 1. システム全体構成

本ゲームは外部フレームワーク（React, Vue, Phaser等）や外部CSSライブラリに一切依存せず、**Pure Vanilla JavaScript (ES6+), SVG, HTML5 Canvas, Web Audio API, HTML5 Video API** のみで構築されたゼロ・ディペンデンシーのハイパフォーマンスWebアプリケーションです。

```mermaid
graph TD
    subgraph UI_Layer ["UI / Presentation Layer"]
        HTML[index.html / style.css]
        Glass[Glassmorphism UI / HUD / モバイル固定バー]
        Modals[生徒手帳・戦績レポート・巻物皆伝書・ルール・拡大ブラケット]
        Radar[SVG 4軸/8軸レーダーチャート・トーナメント表]
        Chibi[Canvas ミニキャラ防具描画]
    end

    subgraph Game_Logic ["Game Logic Layer"]
        ClubMgr[club.js - 部活・全376校育成・大会・勝ち抜き戦・選手名鑑]
        GameEngine[game.js - バトルエンジン・適応型AI・Canvas描画・皆伝書]
        FaceGen[face.js - SVGプロシージャル顔写真生成・生徒手帳]
    end

    subgraph Media_Storage ["Media & Storage Layer"]
        BGMMgr[bgm.js - Single Audio BGMマネージャー]
        WebAudio[game.js - Web Audio フォルマント合成・SE]
        VideoPlayer[index.html - HTML5 Video OPアニメーション]
        Storage[localStorage - 部活セーブ・永続特典・皆伝記録・設定]
    end

    HTML --> ClubMgr
    HTML --> GameEngine
    ClubMgr --> GameEngine
    ClubMgr --> FaceGen
    GameEngine --> FaceGen
    GameEngine --> BGMMgr
    GameEngine --> WebAudio
    ClubMgr --> VideoPlayer
    GameEngine --> VideoPlayer
    ClubMgr --> Radar
    GameEngine --> Radar
    ClubMgr --> Chibi
    FaceGen --> Modals
    ClubMgr --> Modals
    GameEngine --> Modals
    ClubMgr --> Storage
    GameEngine --> Storage
    BGMMgr --> Storage
```

---

## 2. SVG プロシージャル顔写真生成エンジン（FaceGenerator）

外部画像ファイル（PNG/JPG）を大量に保持・通信することなく、コードのみで全国376校・数千名規模の高校生剣士の証明写真アバターを描画する専用エンジン（`js/face.js`）を搭載しています。

### 2.1 シード値決定論的アルゴリズム
部員や対戦相手のID・シード値をハッシュ化（擬似乱数生成器）し、同一キャラクターであれば常に同一の顔グラフィックが決定論的に再現されます。

### 2.2 レイヤー構成と幾何学パーツ生成
SVGベクターグラフィックス（**`viewBox="0 0 120 160"` / 3:4比率**。用途に応じて部員カード `64×80`、生徒手帳 `110×146`、寄せ書き `34×45` 等へスケーリング）の多重レイヤー構造で描画されます：
1. **背景レイヤー（5種）**: 証明写真グラデーション（`blue_grad`, `cyan_grad`, `gray_grad`, `cream_grad`, `navy_grad`）
2. **体・制服レイヤー（5種＋特別衣装）**: 学ラン（`gakuran`）、ブレザー（`blazer_tie`）、シャツ（`shirt`）、白道着（`dougi_white`）、紺道着（`dougi_navy`）、霞用リボンブレザー（`blazer_ribbon`）
3. **首・輪郭・肌レイヤー**: 輪郭4種、肌色5種（色白〜剣道焼け）とシャドウ
4. **耳・目・眉・鼻・口レイヤー**: 目8種（瞳色4種）、眉6種、鼻3種、口6種
5. **髪型・髪色レイヤー**: 男子高校生向け髪型9種（＋霞用ポニーテール等）、髪色6種＋ハイライト
6. **アクセサリーレイヤー（6種）**: なし、角眼鏡（`glasses_square`）、丸眼鏡（`glasses_round`）、鼻絆創膏（`bandage_nose`）、頬絆創膏（`bandage_cheek`）、目元のほくろ（`mole_eye`）

### 2.3 生徒手帳モーダルUIと戦歴スナップショット
- 部員カード・他校選手・トーナメント表・選手名鑑・試合カードをクリックすると、革手帳風の見開きモーダル（`#studentHandbookModal`）を表示。
- **左ページ（身分証明書）**: SVG顔写真（割印付き）、学年、氏名、役職バッジ（主将・助っ人・IH個人代表）、所属校、校長之印。
- **右ページ（活動カルテ）**: 推定総合戦力、得意構え、必殺技覚醒状態、基礎4能力（疲労時は実効HP併記）、四至打突バー（MAX 99）、顧問／主将評言または他校選手紹介、および**主な大会戦歴バッジ（`careerHighlights`）**。
- 歴代戦績表からは、出場当時の能力値・顔写真・戦歴を保存したスナップショット（`createHistoryMemberSnapshot`）で当時の生徒手帳を復元表示できます。

---

## 3. HTML5 Video API によるオープニングムービー制御

### 3.1 両ゲームモードへの専用OPアニメーション配備
- **全国制覇モード**: `img/story/prologue_revival_anime.mp4`（埃をかぶった道場の南京錠を外し再興する創部ストーリー）
- **勝ち抜き五人掛けモード**: `img/story/trial_op_anime.mp4`（龍神館道場の厳かな門をくぐり試練に挑むストーリー）

### 3.2 インライン再生・音量同期・一括ON/OFF切替
- モバイルブラウザでの全画面強制表示を回避するため `playsinline controls preload="auto"` を付与。
- 音量・ミュート状態は `KendoBGM` とリアルタイム同期され、動画再生中はBGMを自動停止、終了またはスキップ時に次シーンのBGMへシームレスにハンドオフ。
- キーボード操作（`Space` / `Enter` で一時停止・再生、`Esc` でスキップ）に対応。
- タイトル画面の **`#globalOpAnimeToggle`**（`localStorage` キー: `kendo_opening_anime_enabled`）により両モードのOP再生を一括ON/OFF可能。五人掛け画面上部の `🎬 OP` ボタンからはいつでも再鑑賞できます。

---

## 4. Web Audio API 音響・プロシージャル音声合成システム

### 4.1 Single Audio Player パターンによるBGM制御
モバイルブラウザ（iOS Safari / Android Chrome）における自動再生制限（Autoplay Policy）をクリアするため、単一の `HTMLAudioElement` インスタンスを使い回す **Single Audio Player パターン**（`js/bgm.js`）を採用しています。

- **シーン別トラック一覧（`SCENE_TRACKS`）**:
  - `title`: `bgm/Before_the_Strike.mp3`（1回再生）
  - `club`: `bgm/Bare_Feet_on_Polished_Pine.mp3`（ループ）
  - `match`: `bgm/Stance_and_Steel.mp3`（ループ）
  - `ceremony` / `farewell`: `bgm/The_Sunlit_Dojo.mp3`（1回再生・大会閉会式／3年生引退・新主将指名）
  - `victory` / `gold`: `bgm/Gold_in_the_Dojo.mp3`（1回再生・優勝表彰式／免許皆伝授与式）
  - `tournament`: 無音停止
- **フェードイン切替 ＆ 音量一括連動**:
  - トラック切替時は即座に `pause()` → `currentTime = 0` → `src` 切替後、**400ms（30ms刻み）の線形フェードイン**を実行。
  - デフォルト音量は `0.65`。音量・ミュート変更時は `KendoGameEngine.updateAudioVolume()` を呼び出し、効果音・気合声・審判号令・OP動画の音量も一括連動。
  - **iOS/iPad 静音対策**: `audio.volume` が読み取り専用である制約に対応するため、ミュート／音量0時は `pause()`（`_pausedForMute`）で確実に無音化。
  - **初回起動ガイダンス**: 未再生時は音量スライダー位置に `#bgmPromptBadge`（「画面をクリックしてBGMを再生」）を表示。

### 4.2 プロシージャル審判号令・剣士別気合声合成
外部の音声ファイルを使わず、ブラウザ内蔵の **Web Audio API** のみで人間の発声をフォルマント合成しています（`SpeechSynthesis` をフォールバックとして保持）。

```mermaid
flowchart LR
    A[Pulse / Sawtooth Wave<br>剣士別基本周波数 145-300Hz] --> B[Bandpass Filter 1<br>第1フォルマント F1]
    A --> C[Bandpass Filter 2<br>第2フォルマント F2]
    A --> D[Bandpass Filter 3<br>第3フォルマント F3]
    B --> E[Dynamic Gain Envelope<br>ADSR音量エンベロープ]
    C --> E
    D --> E
    E --> F[Master Gain / Volume Sync]
    F --> G[Audio Destination]
```

- **審判号令合成（2種）**: `playRefereeHajimeShout`（「始め！」）および `playRefereeShobuAriShout`（「勝負あり！」）。母音フォルマント共鳴周波数（F1, F2, F3）を並列フィルタリングし、語尾のピッチベンドで気迫を再現。
- **剣士別気合・技名発声（`playKiaiVoice`）**: `playMenShout` / `playKoteShout` / `playDoShout` / `playTsukiShout` / `playKakegoeShout` を剣士ごとの基本ピッチ（プレイヤー240Hz、健太265Hz、佐々木215Hz、鬼塚155Hz、霞300Hz、龍禅145Hz）でゼロ遅延合成。

### 4.3 竹刀打撃音・鍔迫り合い・和太鼓打音合成
- **竹刀の鋭い打突音（`playShinaiSnap`）**: ホワイトノイズバースト＋急峻なハイパスフィルターと瞬間ディケイで乾いた打突音を再現。
- **和太鼓打音（`playTaikoDon`）**: サイン波の急激なピッチ下降＋低域ブーストと打撃ノイズで重厚な響きを表現。
- これらと各種オシレータを組み合わせ、`attack` / `special` / `break` / `block` / `hurt` / `clash` / `kiai` / `win` / `lose` の全SEを生成。

### 4.4 厳格な剣道作法に基づくリアルタイム発声制御
- **攻撃成功側のみ発声**: 技が命中した剣士のみが技名を発声。
- **防御成功時・攻撃被弾側・失敗側は完全無言**: 受音SEのみが響き、声を発しません。
- **掛け声「ヤァァァ！」**: 崩し成功時および双方防御・気合時（または体勢崩壊相手への防御・気合時）のみ、インパクト到達タイミング（380ms）でSEとシンクロ発声。
- **相討ち時の沈黙**: 双方が被弾側となるため完全沈黙。

---

## 5. HTML5 Canvas 60fps リアルタイム描画 ＆ SVGデータ可視化

### 5.1 64コマスプライト定義 ＆ 2ボーンIKアニメーション
- スプライトシート `img/kendo.png`（`2304×2400`、`288×300` × 8列×8行＝全64コマ）のモーション定義に加え、**関節補間＋2ボーン・インバースキネマティクス（`solveIK`）**によるリアルタイム描画エンジンを構築。
- 試合キャンバス（`182×200`）および部室ダッシュボードのミニキャラ（`renderMiniFighter`：`91×100`、DPR対応）の両方で、12色の防具カラーを反映した60fps描画を実行。

### 5.2 袴・道着のプロシージャル描画 ＆ 竹刀のしなり
- **袴の揺れ（`drawHakama`）**: 剣士のステップや踏み込みに応じた `sway` パラメータを用い、ベジェ曲線によるプロシージャル描画で藍染め袴のなびきを表現。
- **竹刀のしなり（`drawShinai`）**: 打突命中時の先端座標遅延により、竹刀の湾曲と残像をリアルタイム描画。

### 5.3 パーティクル演出 ＆ SVGレーダーチャート・ブラケット描画
- **パーティクル**: 踏み込みの砂埃（`spawnDust`）、鍔迫り合いの火花（`spawnSparks`）、必殺・激突時の衝撃波（`spawnShockwave`）、気合オーラを描画。
- **SVGレーダーチャート**:
  - **部員カード（8軸）**: 基礎4能力＋打突4技術の幾何学レーダーチャート（基準値50超で限界突破オーラ）。
  - **試合中選手カード（4軸・`generateFighterRadarSvg`）**: 面・小手・胴・突き（MAX 99、`viewBox="0 0 160 118"`、値>50で🔥アイコン＋グロー強調、激突時の使用技ノードハイライト）＋直下にミニ基礎能力（`腕 / 敏 / 気`）。
- **SVGトーナメントブラケット**: 個人戦（16名・128枠94名）および団体戦（8校・64枠47校）の対戦表をSVGコネクタ線付きで動的生成し、全画面拡大モーダル（`#bracketZoomModal`）にも対応。

---

## 6. UI/UX設計・永続化・レスポンシブ対応

### 6.1 Glassmorphism（透過すりガラス）＆ 主要モーダル群
和風の伝統美とモダンUIを融合させた **Glassmorphism** を採用し、`index.html` および動的モーダルで以下の画面群を構成しています：
- **主要ビュー**: `#modeSelectScreen`（タイトル／モード選択）、`#clubModeView`（全国制覇モード）、`#trialOpeningView`（五人掛けOP動画）、`#combatAreaWrap`（共通実戦戦闘エリア）、`#clubMobilePortal`（モバイル固定ボトムバー用ポータル）。
- **主要モーダル**:
  1. `#storyDialogueModal`（勝ち抜きストーリー会話ダイアログ＋拡大対応イラスト）
  2. `#menkyoKaidenModal`（免許皆伝之証・エピローグモーダル）
  3. `#menkyoScrollCertModal`（巻物形式「免許皆伝之書」モーダル）
  4. `#studentHandbookModal`（生徒手帳・身分証明書モーダル）
  5. `#battleRuleModal`（一本勝負バトル・ルールガイドモーダル）
  6. `#clubLogModal`（全国制覇モード：部活動日誌・データ管理モーダル）
  7. `#rivalSchoolRecordModal` / `#bracketZoomModal`（学校戦績レポート／トーナメント表拡大モーダル・動的生成）

### 6.2 `localStorage` データ永続化設計
サーバーレス環境で快適に周回・継続プレイできるよう、目的別にキーを分離して永続化しています：
- **部活セーブデータ**: 部員・全376校データ・カレンダー・歴代戦績・個別稽古設定・オートレスト設定等を保存。
- **`kendo_club_permanent_perks_v1`**: 全国制覇特典（主将試合の自動化）を永続メタ実績として保存（部活データリセット後も引き継ぎ）。
- **`kendo_menkyo_kaiden_v1`**: 勝ち抜き五人掛け制覇記録（初回／最新達成日時、最終決まり手、通算制覇回数）を保存し、タイトル画面の免許皆伝バッジおよび巻物証書へ反映。
- **`kendo_bgm_volume` / `kendo_bgm_muted`**: BGM・SE・動画共通の音量およびミュート設定。
- **`kendo_opening_anime_enabled`**: 両モード共通のオープニングアニメ再生ON/OFF設定。

### 6.3 モバイル・Safe Area最適化 ＆ 保留バナー進行UX
- **Safe Area ＆ タッチ最適化**: `safe-area-inset-*` を考慮したレイアウト、最小48pxのタップターゲット、`touch-action: manipulation;` によるダブルタップズーム防止。
- **スマホ専用UI**: 部活ダッシュボードの `👥 部員一覧` / `🎋 稽古・特訓` タブ切替、下部固定ボトムバー、試合カードのレーダーチャート開閉トグル（`📊`）。
- **保留バナー進行 ＆ スクロール位置復元**: 大会終了後の新年度進級や部活イベントは強制遷移せず道場上部の保留バナーから任意実行可能。ダッシュボードの縦・横スクロール位置も遷移を跨いで自動復元されます。

---

## 7. 関連ドキュメント・リンク

- [⬅️ README（トップ）へ戻る](../README.md)
- [🥋 全国制覇モード ドキュメント](club-mode.md)
- [⚔️ 一本勝負バトルシステム ドキュメント](battle-system.md)
- [🧭 完全攻略ガイド](strategy-guide.md)
- [🎮 ブラウザで今すぐプレイ（GitHub Pages）](https://rinevo.github.io/Kendo/)
