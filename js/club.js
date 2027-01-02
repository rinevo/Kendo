/**
 * ⚔️ 剣道 (Kendo) - 全国制覇モード (高校剣道部 世代交代シミュレーション)
 *
 * プレイヤーは3年生主将として剣道部を率い、
 * 12月3週の地区大会（都道府県予選）で優勝し、
 * 毎年3月4週の全国選抜大会（47都道府県代表）での優勝を目指す。
 * 4月1週に進級と新入部員、9月1週に3年生引退と新主将指名。
 * 試合状況も含めた巻き戻し不可のリアルタイムオートセーブ完備。
 */

(function () {
    'use strict';

    const SAVE_KEY = 'kendo_nationwide_cycle_save_v2';
    const PERMANENT_PERKS_KEY = 'kendo_club_permanent_perks_v1';

    // ───────────────────────────────────────────
    // マスターデータ（47都道府県・ランダム生成用）
    // ───────────────────────────────────────────
    const PREFECTURES = [
        '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
        '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
        '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県',
        '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県',
        '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県',
        '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
    ];

    // 47都道府県の隣県マップ（合同練習試合の遠征先選定用）
    const NEIGHBOR_PREFECTURES = {
        '北海道': ['青森県'],
        '青森県': ['北海道', '岩手県', '秋田県'],
        '岩手県': ['青森県', '宮城県', '秋田県'],
        '宮城県': ['岩手県', '秋田県', '山形県', '福島県'],
        '秋田県': ['青森県', '岩手県', '宮城県', '山形県'],
        '山形県': ['秋田県', '宮城県', '福島県', '新潟県'],
        '福島県': ['宮城県', '山形県', '茨城県', '栃木県', '群馬県', '新潟県'],
        '茨城県': ['福島県', '栃木県', '埼玉県', '千葉県'],
        '栃木県': ['福島県', '茨城県', '群馬県', '埼玉県'],
        '群馬県': ['福島県', '栃木県', '埼玉県', '新潟県', '長野県'],
        '埼玉県': ['茨城県', '栃木県', '群馬県', '千葉県', '東京都', '山梨県', '長野県'],
        '千葉県': ['茨城県', '埼玉県', '東京都', '神奈川県'],
        '東京都': ['埼玉県', '千葉県', '神奈川県', '山梨県'],
        '神奈川県': ['東京都', '千葉県', '山梨県', '静岡県'],
        '新潟県': ['山形県', '福島県', '群馬県', '富山県', '長野県'],
        '富山県': ['新潟県', '石川県', '長野県', '岐阜県'],
        '石川県': ['富山県', '福井県', '岐阜県'],
        '福井県': ['石川県', '岐阜県', '滋賀県', '京都府'],
        '山梨県': ['埼玉県', '東京都', '神奈川県', '長野県', '静岡県'],
        '長野県': ['群馬県', '埼玉県', '新潟県', '富山県', '山梨県', '岐阜県', '静岡県', '愛知県'],
        '岐阜県': ['富山県', '石川県', '福井県', '長野県', '愛知県', '三重県', '滋賀県'],
        '静岡県': ['神奈川県', '山梨県', '長野県', '愛知県'],
        '愛知県': ['長野県', '岐阜県', '静岡県', '三重県'],
        '三重県': ['岐阜県', '愛知県', '滋賀県', '京都府', '奈良県', '和歌山県'],
        '滋賀県': ['福井県', '岐阜県', '三重県', '京都府'],
        '京都府': ['福井県', '三重県', '滋賀県', '大阪府', '兵庫県', '奈良県'],
        '大阪府': ['京都府', '兵庫県', '奈良県', '和歌山県'],
        '兵庫県': ['京都府', '大阪府', '鳥取県', '岡山県', '徳島県'],
        '奈良県': ['三重県', '京都府', '大阪府', '和歌山県'],
        '和歌山県': ['三重県', '大阪府', '奈良県', '徳島県'],
        '鳥取県': ['兵庫県', '島根県', '岡山県', '広島県'],
        '島根県': ['鳥取県', '広島県', '山口県'],
        '岡山県': ['兵庫県', '鳥取県', '広島県', '香川県'],
        '広島県': ['鳥取県', '島根県', '岡山県', '山口県', '愛媛県'],
        '山口県': ['島根県', '広島県', '福岡県', '大分県'],
        '徳島県': ['兵庫県', '和歌山県', '香川県', '愛媛県', '高知県'],
        '香川県': ['岡山県', '徳島県', '愛媛県'],
        '愛媛県': ['広島県', '徳島県', '香川県', '高知県', '大分県'],
        '高知県': ['徳島県', '愛媛県'],
        '福岡県': ['山口県', '佐賀県', '熊本県', '大分県'],
        '佐賀県': ['福岡県', '長崎県'],
        '長崎県': ['佐賀県', '熊本県'],
        '熊本県': ['福岡県', '長崎県', '大分県', '宮崎県', '鹿児島県'],
        '大分県': ['山口県', '愛媛県', '福岡県', '熊本県', '宮崎県'],
        '宮崎県': ['熊本県', '大分県', '鹿児島県'],
        '鹿児島県': ['熊本県', '宮崎県', '沖縄県'],
        '沖縄県': ['鹿児島県'],
    };

    // 自校の隣県に所属する実在代表校を1校選出
    function selectNeighborRivalSchool(myPref) {
        ensureRivalSchoolsInitialized();
        const pref = myPref || ClubState.prefecture || '東京都';
        const neighborPrefs = NEIGHBOR_PREFECTURES[pref] || [];
        let candidates = (ClubState.rivalSchools || []).filter((s) => !s.isLocal && neighborPrefs.includes(s.pref));
        if (candidates.length === 0) {
            candidates = (ClubState.rivalSchools || []).filter((s) => !s.isLocal);
        }
        return candidates.length > 0 ? getRandomItem(candidates) : null;
    }

    const SCHOOL_PREFIXES = [
        '青雲', '白鷺', '鳳凰', '玄武', '龍泉', '紫苑', '明鏡', '蒼天', '黒鉄', '桜ヶ丘',
        '鳴神', '水鏡', '覇道', '北嶺', '南風', '常盤', '橘', '修道', '武蔵野', '開誠',
        '帝京', '錦城', '翔陽', '栄光', '星陵', '清風', '大成', '敬愛', '洛南', '育英',
        '神明', '東雲', '晃華', '光星', '武陽', '聖道', '城北', '城南', '山陽', '北辰',
        '天翔', '紅蓮', '翠嵐', '白虎', '朱雀', '金剛', '銀嶺', '旭日', '暁星', '春風',
        '秋月', '冬華', '雷鳴', '疾風', '烈火', '不動', '一刀', '正心', '誠武', '剛健',
        '鵬翼', '鶴城', '鷹峯', '松韻', '竹林'
    ];

    const SURNAMES = [
        '佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '山本', '中村', '小林', '加藤',
        '吉田', '山田', '佐々木', '山口', '松本', '井上', '木村', '林', '斎藤', '清水',
        '阿部', '森', '池田', '橋本', '山崎', '石川', '中島', '前田', '藤田', '小川',
        '後藤', '岡田', '長谷川', '村上', '近藤', '石井', '坂本', '遠藤', '青木', '藤井',
        '西村', '福田', '太田', '三浦', '藤原', '岡本', '松田', '中川', '中野', '原田'
    ];

    const FIRSTNAMES = [
        '健太', '蓮', '慎之介', '剛太', '伊織', '大和', '翔太', '悠斗', '陸', '蒼空',
        '陽翔', '颯真', '晴樹', '大輝', '隼人', '拓海', '駿', '悠真', '健一', '龍之介',
        '武蔵', '虎太郎', '直樹', '航平', '誠', '匠', '涼平', '光', '湊', '樹',
        '颯太', '朝陽', '仁', '亮太', '修平', '一真', '達也', '圭佑', '啓太', '拓哉'
    ];

    const CONDITION_DATA = {
        best: { label: '絶好調', icon: '😆', statMod: 1.15, textClass: 'cond-best' },
        good: { label: '好調', icon: '🙂', statMod: 1.08, textClass: 'cond-good' },
        normal: { label: '普通', icon: '😐', statMod: 1.0, textClass: 'cond-normal' },
        poor: { label: '不調', icon: '😕', statMod: 0.92, textClass: 'cond-poor' },
        worst: { label: '絶不調', icon: '😫', statMod: 0.85, textClass: 'cond-worst' },
    };
    const CONDITION_KEYS = ['worst', 'poor', 'normal', 'good', 'best'];

    const POS_NAMES = ['先鋒', '次鋒', '中堅', '副将', '大将'];

    function getRandomItem(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    function generateRandomName() {
        return `${getRandomItem(SURNAMES)} ${getRandomItem(FIRSTNAMES)}`;
    }

    function generateRandomSchool(pref = null) {
        const p = pref || getRandomItem(PREFECTURES);
        const name = `${getRandomItem(SCHOOL_PREFIXES)}高校`;
        return { fullName: `${name} (${p})`, shortName: name, pref: p };
    }

    // ───────────────────────────────────────────
    // パラメータ上限 ＆ 成長ヘルパー
    // ───────────────────────────────────────────
    const STAT_HARD_MAX = 99;           // 腕力・敏捷・気魄・面・小手・胴・突きの絶対最大値
    const UNIVERSAL_STAT_FLOOR_CAP = 50; // 誰でも稽古で到達できる最低保証上限（51以上は選手固有の才能限界）
    const HEALTH_HARD_MAX = 8;          // 体力の最大値
    const TALENT_CAP_SYSTEM_VERSION = 2; // 才能限界値ハードキャップ＆個性化システムバージョン

    // 選手のパラメータ別才能限界値（ハードキャップ：50〜99）を取得
    function getMemberStatCap(m, category, key) {
        if (category === 'base' && key === 'maxHealth') {
            return HEALTH_HARD_MAX;
        }
        let capVal = 70;
        if (m && m.talentCaps) {
            if (category === 'base' && typeof m.talentCaps[key] === 'number') {
                capVal = m.talentCaps[key];
            } else if (category === 'skill') {
                if (m.talentCaps.skills && typeof m.talentCaps.skills[key] === 'number') {
                    capVal = m.talentCaps.skills[key];
                } else if (typeof m.talentCaps[key] === 'number') {
                    capVal = m.talentCaps[key];
                }
            }
        }
        return Math.min(STAT_HARD_MAX, Math.max(UNIVERSAL_STAT_FLOOR_CAP, Math.round(capVal)));
    }

    // イベント報酬・特訓等での直接パラメータ増減（50までは誰でも上昇、51以上は選手固有の才能限界でハードキャップ）
    function applyCappedStatDelta(m, category, key, delta) {
        if (!m || !delta) return 0;
        let curVal = 0;
        if (category === 'base') {
            curVal = m[key] || 0;
        } else if (category === 'skill') {
            if (!m.skills) m.skills = { men: 8, kote: 8, do: 8, tsuki: 6 };
            curVal = m.skills[key] || 0;
        } else {
            return 0;
        }

        const statCap = getMemberStatCap(m, category, key);
        let finalVal = curVal;
        if (delta > 0) {
            if (curVal >= statCap) return 0;
            finalVal = Math.min(statCap, curVal + delta);
        } else {
            finalVal = Math.max(1, curVal + delta);
        }

        const actual = finalVal - curVal;
        if (actual === 0) return 0;
        if (category === 'base') {
            m[key] = finalVal;
        } else {
            m.skills[key] = finalVal;
        }
        return actual;
    }

    // 疲労度による成長係数ヘルパー
    // 疲労度0%で 1.0 (100%)、疲労度90%で 0.0 (0%)、疲労度100%で -0.10 (-10%)
    function getFatigueGrowthMultiplier(fatigue) {
        const f = Math.max(0, Math.min(100, typeof fatigue === 'number' ? fatigue : 0));
        if (f <= 90) {
            return 1.0 - (f / 90);
        } else {
            return -0.10 * ((f - 90) / 10);
        }
    }

    // パラメータ成長ヘルパー（部員固有の隠し成長率および疲労度を適用、50までは誰でも到達可能・51以上は才能限界値でハードキャップ、疲労度100%時は能力低下ペナルティ）
    function growStat(m, category, key, baseGain) {
        if (!baseGain || baseGain <= 0) return 0;

        // 各部員のパラメータ毎の隠し成長率（通常部員: 50%〜150%、助っ人部員: 特化80〜120%・他50〜75%）
        let gRate = 1.0;
        if (m && m.growthRates && typeof m.growthRates[key] === 'number') {
            gRate = m.growthRates[key];
        } else if (m && typeof m.growthRate === 'number') {
            gRate = m.growthRate;
        }
        // 疲労度による成長率補正（0%で100%、90%で0%、100%で-10%）
        const fMultiplier = getFatigueGrowthMultiplier(m ? m.fatigue : 0);
        const effectiveRate = gRate * fMultiplier;
        const rawGain = baseGain * effectiveRate;

        let effectiveGain = 0;
        if (rawGain > 0) {
            const intGain = Math.floor(rawGain);
            const fracGain = rawGain - intGain;
            effectiveGain = intGain + (Math.random() < fracGain ? 1 : 0);
        } else if (rawGain < 0) {
            const absGain = Math.abs(rawGain);
            const intLoss = Math.floor(absGain);
            const fracLoss = absGain - intLoss;
            const loss = intLoss + (Math.random() < fracLoss ? 1 : 0);
            effectiveGain = -loss;
        }

        if (effectiveGain === 0) return 0;

        let curVal = 0;
        if (category === 'base') {
            curVal = m[key] || 0;
        } else if (category === 'skill') {
            if (!m.skills) m.skills = { men: 8, kote: 8, do: 8, tsuki: 6 };
            curVal = m.skills[key] || 0;
        }

        const statCap = getMemberStatCap(m, category, key);
        const minLimit = 1; // パラメータ下限値
        let finalVal = curVal;
        if (effectiveGain > 0) {
            // 才能限界値（ハードキャップ）到達済みの場合はそれ以上上昇しない
            if (curVal >= statCap) return 0;
            finalVal = Math.min(statCap, curVal + effectiveGain);
        } else {
            finalVal = Math.max(minLimit, curVal + effectiveGain);
        }

        const actualGain = finalVal - curVal;
        if (actualGain === 0) return 0;

        if (category === 'base') {
            m[key] = finalVal;
        } else if (category === 'skill') {
            m.skills[key] = finalVal;
        }

        return actualGain;
    }

    // 大会試合後のパラメータ成長＆疲労度蓄積ヘルパー
    const MOVE_KEY_MAP = {
        '面': 'men',
        '上段面': 'men',
        '引き面': 'men',
        '諸手引き面': 'men',
        '小手': 'kote',
        '引き小手': 'kote',
        '胴': 'do',
        '抜き胴': 'do',
        '引き胴': 'do',
        '突き': 'tsuki',
        '離れ突き': 'tsuki',
    };

    function getMoveKey(moveName) {
        if (!moveName) return 'men';
        if (moveName.includes('小手')) return 'kote';
        if (moveName.includes('胴')) return 'do';
        if (moveName.includes('突き') || moveName.includes('突')) return 'tsuki';
        return 'men';
    }

    function getMoveDisplayName(key) {
        if (key === 'kote') return '小手';
        if (key === 'do') return '胴';
        if (key === 'tsuki') return '突き';
        return '面';
    }

    function applyBoutGrowth(member, stats) {
        if (!member || !stats) return null;
        const gains = [];

        // 1. 決まった技のパラメータをUP
        const winningMoves = Array.isArray(stats.winningMoves) && stats.winningMoves.length > 0
            ? stats.winningMoves
            : (stats.winningMove ? [stats.winningMove] : []);

        const skillGainCounts = {};
        winningMoves.forEach((move) => {
            const key = getMoveKey(move);
            skillGainCounts[key] = (skillGainCounts[key] || 0) + 1;
        });

        Object.keys(skillGainCounts).forEach((key) => {
            const baseGain = skillGainCounts[key];
            const actual = growStat(member, 'skill', key, baseGain);
            if (actual > 0) {
                gains.push(`${getMoveDisplayName(key)}+${actual}`);
            } else if (actual < 0) {
                gains.push(`${getMoveDisplayName(key)}${actual}`);
            }
        });

        // 2. 技がヒットした回数に応じて敏捷性をUP
        const hits = stats.hits || stats.playerHits || 0;
        if (hits >= 2) {
            const agiGain = hits >= 4 ? 2 : 1;
            const actual = growStat(member, 'base', 'agi', agiGain);
            if (actual > 0) gains.push(`敏捷+${actual}`);
            else if (actual < 0) gains.push(`敏捷${actual}`);
        } else if (hits >= 1 && Math.random() < 0.7) {
            const actual = growStat(member, 'base', 'agi', 1);
            if (actual > 0) gains.push(`敏捷+${actual}`);
            else if (actual < 0) gains.push(`敏捷${actual}`);
        }

        // 3. 攻撃の防御に成功した回数に応じて気魄（気力）UP
        const blocks = stats.blocks || stats.playerBlocks || 0;
        if (blocks >= 2) {
            const spiGain = blocks >= 4 ? 2 : 1;
            const actual = growStat(member, 'base', 'spi', spiGain);
            if (actual > 0) gains.push(`気魄+${actual}`);
            else if (actual < 0) gains.push(`気魄${actual}`);
        } else if (blocks >= 1 && Math.random() < 0.75) {
            const actual = growStat(member, 'base', 'spi', 1);
            if (actual > 0) gains.push(`気魄+${actual}`);
            else if (actual < 0) gains.push(`気魄${actual}`);
        }

        // 4. 鍔迫り合い押し込み制覇ボーナス（腕力）
        const pushWins = stats.pushWins || 0;
        if (pushWins > 0 && Math.random() < 0.6) {
            const actual = growStat(member, 'base', 'str', 1);
            if (actual > 0) gains.push(`腕力+${actual}`);
            else if (actual < 0) gains.push(`腕力${actual}`);
        }

        // 5. 勝負の決着までにかかったターン数 ＆ 減らされたHP量（被ダメージ）に応じて疲労度UP
        const rounds = Math.max(1, stats.rounds || 3);
        const lostHp = Math.max(0, stats.playerHpLost !== undefined ? stats.playerHpLost : (stats.lostHp || 0));
        // 試合中動的疲労度計算式（ターン × 1.2% + 被ダメ × 4.5%）と完全に統合
        const turnFatigue = rounds * 1.2;
        const damageFatigue = lostHp * 4.5;
        const calcFatigue = Math.round(turnFatigue + damageFatigue);
        const totalFatigue = Math.min(45, Math.max(5, stats.playerFatigueAdded !== undefined ? stats.playerFatigueAdded : calcFatigue));
        member.fatigue = Math.min(100, Math.max(0, (member.fatigue || 0) + totalFatigue));

        return {
            gainsText: gains.length > 0 ? gains.join(', ') : '成長なし',
            fatigueAdded: totalFatigue,
            summary: `【成長】${gains.length > 0 ? gains.join(', ') : '維持'} (疲労+${totalFatigue}%)`
        };
    }

    // 部員オブジェクトの安全取得（セーブデータ復元後のディープコピーや参照切れを解消し、常にClubState.membersの本物を取得）
    function getRealClubMember(target) {
        if (!target) return null;
        const id = target.memberId || target.id || (target.memberRef && target.memberRef.id);
        if (id) {
            const found = ClubState.members.find((m) => m.id === id);
            if (found) return found;
        }
        if (target.name) {
            const foundByName = ClubState.members.find((m) => m.name === target.name);
            if (foundByName) return foundByName;
        }
        return null;
    }

    // 大会戦績ボーナス（個人戦・団体戦終了時に戦績に応じた心技体の成長を付与）
    function applyTournamentRankBonus(member, rankLabel, isNational = false, isIndividual = false) {
        if (!member) return null;
        const gains = [];
        const nationalMultiplier = isNational ? 1.5 : 1.0;

        // 戦績ランクごとの基礎成長値
        let spiGain = 1;
        let physGain = 0;
        let skillGain = 0;
        let hpGain = 0;
        let fatigueRelief = 0;

        if (rankLabel === '優勝') {
            spiGain = Math.round(3 * nationalMultiplier);
            physGain = Math.round(2 * nationalMultiplier);
            skillGain = Math.round(2 * nationalMultiplier);
            hpGain = 1;
            fatigueRelief = 30;
        } else if (rankLabel === '準優勝') {
            spiGain = Math.round(2 * nationalMultiplier);
            physGain = Math.round(1 * nationalMultiplier);
            skillGain = Math.round(2 * nationalMultiplier);
            fatigueRelief = 20;
        } else if (rankLabel === 'ベスト4') {
            spiGain = Math.round(2 * nationalMultiplier);
            physGain = Math.round(1 * nationalMultiplier);
            skillGain = Math.round(1 * nationalMultiplier);
            fatigueRelief = 15;
        } else if (rankLabel === 'ベスト8') {
            spiGain = Math.round(1 * nationalMultiplier);
            physGain = Math.round(1 * nationalMultiplier);
            skillGain = Math.round(1 * nationalMultiplier);
            fatigueRelief = 10;
        } else if (rankLabel === '2回戦敗退' || rankLabel === '3回戦敗退' || rankLabel === '4回戦敗退') {
            spiGain = 1;
            skillGain = 1;
            fatigueRelief = 5;
        } else {
            // 初戦敗退等（悔しさをバネにする精神鍛錬）
            spiGain = 1;
        }

        // 1. 気魄（spi）の成長
        if (spiGain > 0) {
            const actual = growStat(member, 'base', 'spi', spiGain);
            if (actual > 0) gains.push(`気魄+${actual}`);
        }

        // 2. 身体能力（腕力 str / 敏捷 agi）の成長
        if (physGain > 0) {
            const actualStr = growStat(member, 'base', 'str', physGain);
            if (actualStr > 0) gains.push(`腕力+${actualStr}`);
            const actualAgi = growStat(member, 'base', 'agi', physGain);
            if (actualAgi > 0) gains.push(`敏捷+${actualAgi}`);
        }

        // 3. 得意技および全技パラメータの成長
        if (skillGain > 0) {
            const favTech = getMemberFavoriteAttack(member);
            const actualFav = growStat(member, 'skill', favTech, skillGain);
            if (actualFav > 0) gains.push(`${getMoveDisplayName(favTech)}+${actualFav}`);

            if (rankLabel === '優勝' || rankLabel === '準優勝') {
                ['men', 'kote', 'do', 'tsuki'].filter((t) => t !== favTech).forEach((t) => {
                    const subGain = growStat(member, 'skill', t, 1);
                    if (subGain > 0) gains.push(`${getMoveDisplayName(t)}+${subGain}`);
                });
            }
        }

        // 4. 体力上限UP（優勝時のみ・最大8まで）
        if (hpGain > 0 && member.maxHealth < HEALTH_HARD_MAX) {
            member.maxHealth = Math.min(HEALTH_HARD_MAX, member.maxHealth + hpGain);
            gains.push(`体力+${hpGain}`);
        }

        // 5. 達成感による疲労回復
        if (fatigueRelief > 0) {
            member.fatigue = Math.max(0, (member.fatigue || 0) - fatigueRelief);
        }

        if (gains.length > 0) {
            playStatUpSound();
        }

        return {
            member: member,
            memberId: member.id,
            name: member.name,
            rankLabel: rankLabel,
            gains: gains,
            summary: `${member.name}（${rankLabel}）: ${gains.length > 0 ? gains.join(', ') : '現状維持'}`
        };
    }

    // ───────────────────────────────────────────
    // 練習メニュー
    // ───────────────────────────────────────────
    const PRACTICE_MENUS = [
        {
            id: 'basics',
            name: 'すり足・基礎体力',
            icon: '🏃',
            desc: '足さばきと持久力を強化。敏捷・体力が向上。疲労【小】',
            fatigueCost: 10,
            apply: (m) => {
                growStat(m, 'base', 'agi', 1 + (Math.random() < 0.5 ? 1 : 0));
                if (Math.random() < 0.35 && m.maxHealth < HEALTH_HARD_MAX) m.maxHealth += 1;
            },
        },
        {
            id: 'suburi',
            name: '素振り・面打ち',
            icon: '⚔️',
            desc: '竹刀を振り込み、面のキレと腕力を鍛える。面が大幅向上＋腕力アップ。疲労【中】',
            fatigueCost: 14,
            apply: (m) => {
                growStat(m, 'skill', 'men', 1 + (Math.random() < 0.6 ? 1 : 0));
                if (Math.random() < 0.8) growStat(m, 'base', 'str', 1);
            },
        },
        {
            id: 'kote',
            name: '小手打ち・出ばな',
            icon: '⚡',
            desc: '相手の起こりを捉える鋭い小手打ちを反復。小手が大幅向上＋敏捷アップ。疲労【中】',
            fatigueCost: 14,
            apply: (m) => {
                growStat(m, 'skill', 'kote', 1 + (Math.random() < 0.6 ? 1 : 0));
                if (Math.random() < 0.75) growStat(m, 'base', 'agi', 1);
            },
        },
        {
            id: 'do',
            name: '胴打ち・抜き胴',
            icon: '🌀',
            desc: '鋭い体さばきと冴えのある胴打ちを磨く。胴が大幅向上＋腕力・敏捷アップ。疲労【中】',
            fatigueCost: 14,
            apply: (m) => {
                growStat(m, 'skill', 'do', 1 + (Math.random() < 0.6 ? 1 : 0));
                if (Math.random() < 0.45) growStat(m, 'base', 'str', 1);
                if (Math.random() < 0.45) growStat(m, 'base', 'agi', 1);
            },
        },
        {
            id: 'tsuki',
            name: '諸手突き・間合い',
            icon: '🎯',
            desc: '一瞬の踏み込みで喉元を貫く突きを鍛錬。突きが大幅向上＋敏捷アップ。疲労【中】',
            fatigueCost: 15,
            apply: (m) => {
                growStat(m, 'skill', 'tsuki', 1 + (Math.random() < 0.6 ? 1 : 0));
                if (Math.random() < 0.45) growStat(m, 'base', 'agi', 1);
            },
        },
        {
            id: 'kakari',
            name: '追い込み・掛かり稽古',
            icon: '🔥',
            desc: '息を極限まで切らして打ち込む猛稽古。全技（面・小手・胴・突き）と体力・敏捷・気魄を総合強化。疲労【大】',
            fatigueCost: 25,
            apply: (m) => {
                if (Math.random() < 0.4 && m.maxHealth < HEALTH_HARD_MAX) m.maxHealth += 1;
                if (Math.random() < 0.4) growStat(m, 'base', 'agi', 1);
                if (Math.random() < 0.7) growStat(m, 'base', 'spi', 1);
                if (Math.random() < 0.65) growStat(m, 'skill', 'men', 1);
                if (Math.random() < 0.65) growStat(m, 'skill', 'kote', 1);
                if (Math.random() < 0.65) growStat(m, 'skill', 'do', 1);
                if (Math.random() < 0.65) growStat(m, 'skill', 'tsuki', 1);
            },
        },
        {
            id: 'zazen',
            name: '座禅・見取り稽古',
            icon: '🧘',
            desc: '精神を研ぎ澄まし気魄を鍛える。見取り稽古で技の閃き（面・小手・胴・突き）＋調子アップ・疲労回復【-15%】',
            fatigueCost: -15,
            apply: (m) => {
                growStat(m, 'base', 'spi', 1 + (Math.random() < 0.3 ? 1 : 0));
                // 見取り稽古による技の閃き（面・小手・胴・突きからランダムで1つを50%の確率で+1）
                if (Math.random() < 0.5) {
                    const skills = ['men', 'kote', 'do', 'tsuki'];
                    const chosen = skills[Math.floor(Math.random() * skills.length)];
                    growStat(m, 'skill', chosen, 1);
                }
                improveCondition(m);
            },
        },
        {
            id: 'rest',
            name: '休養・道具手入れ',
            icon: '🍵',
            desc: '疲労を完全に抜き、竹刀と防具を手入れして英気を養う。疲労【大幅回復】',
            fatigueCost: -45,
            apply: (m) => {
                improveCondition(m);
                if (Math.random() < 0.5) improveCondition(m);
            },
        },
    ];

    function improveCondition(member) {
        const curIdx = CONDITION_KEYS.indexOf(member.condition);
        if (curIdx < CONDITION_KEYS.length - 1) member.condition = CONDITION_KEYS[curIdx + 1];
    }

    function dropCondition(member) {
        const curIdx = CONDITION_KEYS.indexOf(member.condition);
        if (curIdx > 0) member.condition = CONDITION_KEYS[curIdx - 1];
    }

    // ───────────────────────────────────────────
    // 高校生らしい部活ライフイベント マスターデータ
    // ───────────────────────────────────────────
    const CLUB_EVENTS = [
        // ── 1. 季節・年間行事イベント（カレンダー月・週連動） ──
        {
            id: 'freshman_demo',
            category: 'seasonal',
            month: 4,
            week: 3,
            title: '🌸 新歓演武会！新入生への気迫の模範稽古',
            seasonTag: '🌸 春の息吹 ｜ 4月3週',
            image: 'img/event/freshman_demo.png',
            fallbackIcon: '🌸',
            fallbackTitle: '新歓演武会と道場見学',
            tagline: '〜春光射す道場、新入生の熱い視線に鋭い竹刀が閃く〜',
            narration: '放課後の道場には、たくさんの新入生が見学に詰めかけていた。<br>静寂を切り裂く鋭い踏み込みと気迫のこもった打突音に、ギャラリーから大きなどよめきと感嘆の声が上がる！',
            dialogues: [
                { speaker: '主将', text: '全員、いつも通りの気迫を見せてやれ！これが我が校の剣道だ！' },
                { speaker: '部員', text: '「めぇぇぇん！」鋭い打突が決まり、新入生たちの目が輝いている！' },
            ],
            effectsDesc: '🔥 部員全員の気魄 +2 ｜ 🌟 全員の調子が上昇！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 2);
                    improveCondition(m);
                });
                return '新入生たちの前で堂々の演武を披露！部員全員の気魄が向上し、調子が上がりました！';
            },
        },
        {
            id: 'midterm_study',
            category: 'seasonal',
            month: 5,
            week: 2,
            title: '📚 中間考査前の放課後勉強会！目指せ全員赤点回避',
            seasonTag: '📚 新緑の初夏 ｜ 5月2週',
            image: 'img/event/study_session.png',
            fallbackIcon: '📖',
            fallbackTitle: '放課後勉強会・赤点回避',
            tagline: '〜竹刀をシャープペンに持ち替え、文武両道の団結へ〜',
            narration: '中間テスト直前、稽古時間を短縮して道場の隅で勉強会を開催！<br>「大会に出るには赤点回避が絶対条件だぞ！」主将のゲキを受け、部員同士で教え合う温かい時間が流れる。',
            dialogues: [
                { speaker: '主将', text: '文武両道こそ真の剣士！誰一人赤点を取らせるわけにはいかないぞ！' },
                { speaker: '部員', text: '先輩、この数学の公式がどうしても…！あ、なるほど！解けました！' },
            ],
            effectsDesc: '🧠 全員の気魄 +1 ｜ 🍵 疲労度 -15 ｜ 🌟 士気高揚！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 1);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 15);
                    improveCondition(m);
                });
                return '勉強会でチームの絆が深まりました！部員全員の気魄+1、疲労度-15、調子が向上！';
            },
        },
        {
            id: 'rainy_maintenance',
            category: 'seasonal',
            month: 6,
            week: 3,
            title: '☔ 梅雨の静かな道場と竹刀メンテナンス',
            seasonTag: '☔ 水無月の雨 ｜ 6月3週',
            image: 'img/event/rainy_maintenance.png',
            fallbackIcon: '☔',
            fallbackTitle: '静かな道場と道具手入れ',
            tagline: '〜外はしとしと降る雨、静かに座して道具を慈しむ〜',
            narration: '外は激しい雨。湿気で傷みやすい竹刀を皆で点検し、丁寧にささくれを削って弦を締め直す。<br>道具を大切にする心が、打突の鋭さと冴えを生み出していく。',
            dialogues: [
                { speaker: '主将', text: '道具を粗末にする者に、一本の冴えは宿らない。丁寧に仕上げよう。' },
                { speaker: '部員', text: '握り直すと吸い付くように構えやすいです！次の稽古が楽しみです！' },
            ],
            effectsDesc: '⚔️ 全員の面・小手・胴技術 +1 ｜ 🍵 疲労度 -10',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'skill', 'men', 1);
                    applyCappedStatDelta(m, 'skill', 'kote', 1);
                    applyCappedStatDelta(m, 'skill', 'do', 1);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 10);
                });
                return '竹刀の手入れで道具への愛着と技の冴えが向上！面・小手・胴技術+1、疲労度-10！';
            },
        },
        {
            id: 'final_exam_clear',
            category: 'seasonal',
            month: 7,
            week: 2,
            title: '📝 期末考査突破！全員無事クリアで夏本番へ',
            seasonTag: '📝 夏の訪れ ｜ 7月2週',
            image: 'img/event/final_exam_clear.png',
            fallbackIcon: '📝',
            fallbackTitle: '期末考査突破・夏へ突入',
            tagline: '〜テストを乗り越えた達成感！心置きなく剣道に没頭できる〜',
            narration: '期末考査の最終日、結果発表！全員無事に合格点をクリアし補習を回避！<br>晴れやかな笑顔で道場に集まった部員たち。いよいよ夏休みの本格的な鍛錬が始まる！',
            dialogues: [
                { speaker: '部員', text: '主将！全員赤点なしで乗り切りました！補習免除です！' },
                { speaker: '主将', text: 'よくやった！これで心置きなく稽古に打ち込めるぞ。夏合宿、気合入れていくぞ！' },
            ],
            effectsDesc: '🌟 全員の調子が上昇 ｜ 🍵 疲労度 -20 ｜ 🔥 気魄 +1',
            apply: (state) => {
                state.members.forEach((m) => {
                    improveCondition(m);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 20);
                    applyCappedStatDelta(m, 'base', 'spi', 1);
                });
                return '期末考査を全員クリア！安堵と高揚感で全員の調子が向上、疲労度-20、気魄+1！';
            },
        },
        {
            id: 'summer_camp',
            category: 'seasonal',
            month: 7,
            week: 4,
            title: '🔥 炎天下の夏期強化合宿！限界突破の千本素振り',
            seasonTag: '🔥 盛夏合宿 ｜ 7月4週',
            image: 'img/event/summer_camp.png',
            fallbackIcon: '🔥',
            fallbackTitle: '夏期強化合宿・千本素振り',
            tagline: '〜砂浜を蹴り、太陽に向かって振り下ろす！限界を超えた絆〜',
            narration: '照りつける太陽とセミの声。朝の砂浜ダッシュから始まった地獄の強化合宿。<br>全員が声を枯らして竹刀を振り抜き、己の限界を打ち破った！',
            dialogues: [
                { speaker: '主将', text: 'あと百本！腕が上がらなくなってからが本当の稽古だ！声を上げろ！' },
                { speaker: '部員', text: '「ウオオオッ！」道場と砂浜に魂の叫びがこだまする！' },
            ],
            effectsDesc: '💪 腕力 +2 ｜ 🏃 敏捷 +1 ｜ 🔥 気魄 +3 ｜ ❤️ 体力 +1（※疲労度+20）',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'str', 2);
                    applyCappedStatDelta(m, 'base', 'agi', 1);
                    applyCappedStatDelta(m, 'base', 'spi', 3);
                    m.maxHealth = Math.min(HEALTH_HARD_MAX, (m.maxHealth || 5) + 1);
                    m.health = Math.min(m.maxHealth, (m.health || 5) + 1);
                    m.fatigue = Math.min(100, (m.fatigue || 0) + 20);
                });
                return '過酷な夏合宿を乗り越え肉体と精神が劇的進化！体力+1、腕力+2、敏捷+1、気魄+3！（疲労+20）';
            },
        },
        {
            id: 'summer_watermelon',
            category: 'seasonal',
            month: 8,
            week: 3,
            title: '🍉 猛暑の稽古後！キンキンに冷えたスイカとアイス',
            seasonTag: '🍉 盛夏のオアシス ｜ 8月3週',
            image: 'img/event/summer_watermelon.png',
            fallbackIcon: '🍉',
            fallbackTitle: 'スイカとアイスの差し入れ',
            tagline: '〜汗だくの縁側、冷たい甘みが乾いた喉を潤す青春の味〜',
            narration: '気温35度を超える猛暑の稽古が終わった瞬間、氷水で冷やした特大スイカとアイスが登場！<br>「うまい！」「生き返る〜！」道場の縁側に部員たちの最高の笑顔が弾ける。',
            dialogues: [
                { speaker: '部員', text: '冷たくて甘くて最高です…！生き返りました！' },
                { speaker: '主将', text: 'しっかり水分と塩分を取れよ！後半も気合で乗り切るぞ！' },
            ],
            effectsDesc: '🍵 チーム全員の疲労度 -50 ｜ 😆 全員の調子が【絶好調】へ！',
            apply: (state) => {
                state.members.forEach((m) => {
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 50);
                    m.condition = 'best';
                });
                return '冷えたスイカとアイスで身も心も全快！全員の疲労度-50、調子が【絶好調】になりました！';
            },
        },
        {
            id: 'sports_festival',
            category: 'seasonal',
            month: 10,
            week: 2,
            title: '🍁 体育祭激走！部活動対抗リレーで袴姿の快走',
            seasonTag: '🍁 秋晴れの祭典 ｜ 10月2週',
            image: 'img/event/sports_festival.png',
            fallbackIcon: '🏃',
            fallbackTitle: '体育祭・部活対抗リレー',
            tagline: '〜万国旗たなびく秋空、タスキを繋ぐ剣士の韋駄天ダッシュ〜',
            narration: '全校生徒が熱狂する体育祭の華・部活動対抗リレー！<br>剣道着と袴姿に赤タスキ、竹刀をバトン代わりに全速力でトラックを駆け抜ける姿に、観客席から大歓声！',
            dialogues: [
                { speaker: '部員', text: '主将、バトン頼みます！すり足ダッシュで差をつけました！' },
                { speaker: '主将', text: 'よし受け取った！剣道部の意地を見せてやる！ゴールまで突っ走るぞ！' },
            ],
            effectsDesc: '🏃 部員全員の敏捷 +2 ｜ 🌟 全員の調子が上昇！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'agi', 2);
                    improveCondition(m);
                });
                return '部活動対抗リレーで快走し学校中の注目の的に！全員の敏捷+2、調子が向上しました！';
            },
        },
        {
            id: 'autumn_practice_match',
            category: 'seasonal',
            month: 10,
            week: 4,
            title: '⚔️ 隣県の強豪校と激突！熱気に満ちた合同練習試合',
            seasonTag: '⚔️ 実りの秋・遠征 ｜ 10月4週',
            image: 'img/event/practice_match.png',
            fallbackIcon: '⚔️',
            fallbackTitle: '他校との合同練習試合',
            tagline: '〜鍔迫り合いの火花、見知らぬ強豪の剣風が闘志に火を点ける〜',
            narration: '隣県の強豪高校へ遠征しての合同練習試合！<br>全国レベルの鋭い出ばな技や重厚な攻防を肌で体感し、実戦の勘と技のバリエーションが飛躍的に磨かれた！',
            dialogues: [
                { speaker: '部員', text: '相手校の先鋒、踏み込みがものすごく速い…！でもタイミングは見切りました！' },
                { speaker: '主将', text: '恐れず間合いを制しろ！ここでの経験が冬の選抜予選で必ず生きる！' },
            ],
            effectsDesc: '⚔️ 全員の面・小手・胴・突き +1 ｜ 🔥 気魄 +2',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'skill', 'men', 1);
                    applyCappedStatDelta(m, 'skill', 'kote', 1);
                    applyCappedStatDelta(m, 'skill', 'do', 1);
                    applyCappedStatDelta(m, 'skill', 'tsuki', 1);
                    applyCappedStatDelta(m, 'base', 'spi', 2);
                });
                return '強豪校との激戦を通じて実戦力が飛躍！全員の全技パラメータ+1、気魄+2！';
            },
        },
        {
            id: 'cleaning_race',
            category: 'seasonal',
            month: 11,
            week: 2,
            title: '🧹 年末前の道場大掃除！白熱の雑巾がけレース',
            seasonTag: '🧹 晩秋の道場 ｜ 11月2週',
            image: 'img/event/cleaning_race.png',
            fallbackIcon: '🧹',
            fallbackTitle: '道場大掃除・雑巾がけ',
            tagline: '〜床の木目を磨き上げ、いつしか全力ダッシュ勝負へ〜',
            narration: '日頃の稽古への感謝を込めた大掃除。<br>誰が一番早く端まで拭き終えるか、いつの間にか全員参加のガチンコ雑巾がけレースが勃発！下半身が知らず知らず鍛え上げられた！',
            dialogues: [
                { speaker: '部員', text: '誰にも負けませんよ！雑巾がけなら私のすり足が最速です！' },
                { speaker: '主将', text: '足腰の鍛錬にもってこいだな！ピカピカの道場で次の稽古に挑もう！' },
            ],
            effectsDesc: '🏃 敏捷 +1 ｜ 💪 腕力 +1 ｜ 🍵 疲労度 -10',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'agi', 1);
                    applyCappedStatDelta(m, 'base', 'str', 1);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 10);
                });
                return '道場が鏡のようにピカピカに！雑巾がけダッシュで敏捷+1、腕力+1、疲労度-10！';
            },
        },
        {
            id: 'year_end_soba',
            category: 'seasonal',
            month: 12,
            week: 4,
            title: '🍲 一年の締めくくり！稽古納めと温かい年越しそば',
            seasonTag: '🍲 師走の温もり ｜ 12月4週',
            image: 'img/event/year_end_soba.png',
            fallbackIcon: '🍲',
            fallbackTitle: '稽古納めと年越しそば',
            tagline: '〜竹刀を納め、湯気立つそばを啜る。仲間と共に駆け抜けた1年〜',
            narration: '今年最後の稽古を終え、道場の畳に車座になって熱々の年越しそばを囲む。<br>嬉しい勝利も悔しい敗戦も、すべてこの仲間と分かち合ってきた。絆を胸に新年へ！',
            dialogues: [
                { speaker: '部員', text: 'あぁ…出汁が身体に染み渡ります…！今年一年、本当にありがとうございました！' },
                { speaker: '主将', text: 'みんな本当によく頑張った。来年は必ず、全国の頂点へ全員で行くぞ！' },
            ],
            effectsDesc: '🍵 全員の疲労度 -35 ｜ 😆 全員の調子が【絶好調】へ！',
            apply: (state) => {
                state.members.forEach((m) => {
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 35);
                    m.condition = 'best';
                });
                return '年越しそばで心身ともに温まりました！全員の疲労度-35、調子が【絶好調】へ上昇！';
            },
        },
        {
            id: 'cold_training',
            category: 'seasonal',
            month: 1,
            week: 1,
            title: '🌅 息白き極寒の寒稽古！神社への必勝祈願初詣',
            seasonTag: '🌅 新春の誓い ｜ 1月1週',
            image: 'img/event/cold_training.png',
            fallbackIcon: '🌅',
            fallbackTitle: '極寒の寒稽古と初詣',
            tagline: '〜凍てつく道場の床、白く吐く息。新春の朝日に捧げる必勝の祈り〜',
            narration: '新春早朝の極寒の道場。裸足で踏みしめる板張りの冷たさに気合いが引き締まる！<br>稽古後は全員で近所の神社へ駆け足で初詣。二礼二拍手一礼、誓うは全国制覇！',
            dialogues: [
                { speaker: '主将', text: '寒さに負けるな！この寒さを耐え抜いた者だけが、春の舞台で輝ける！' },
                { speaker: '部員', text: '「めぇぇぇん！」神社の絵馬に全員で「全国制覇」と書き込みました！' },
            ],
            effectsDesc: '🔥 全員の気魄 +4 ｜ 🛡️ 不動心の覚醒！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 4);
                    improveCondition(m);
                });
                return '新春の寒稽古と必勝祈願で精神が研ぎ澄まされました！全員の気魄+4、調子向上！';
            },
        },
        {
            id: 'valentine_beans',
            category: 'seasonal',
            month: 2,
            week: 2,
            title: '🍫 節分豆まき＆バレンタインチョコの差し入れ',
            seasonTag: '🍫 如月の笑顔 ｜ 2月2週',
            image: 'img/event/valentine_beans.png',
            fallbackIcon: '🍫',
            fallbackTitle: '節分とバレンタイン',
            tagline: '〜道場に響く笑い声！鬼退治の豆まきと甘いチョコで士気最高潮〜',
            narration: '節分の鬼役をめぐってじゃんけん勝負！道場に笑い声が響く。<br>さらに放課後、クラスメイトや後輩からバレンタインチョコの差し入れが届き、部員たちのテンションは最高潮に！',
            dialogues: [
                { speaker: '部員', text: '「鬼は〜外！福は〜内！」主将、チョコの差し入れ貰っちゃいました！' },
                { speaker: '主将', text: 'ははは、浮かれるなよ！だがその笑顔の勢いのまま、春の大会まで駆け抜けよう！' },
            ],
            effectsDesc: '🌟 全員の調子が向上 ｜ 🍵 疲労度 -15 ｜ 🔥 気魄 +1',
            apply: (state) => {
                state.members.forEach((m) => {
                    improveCondition(m);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 15);
                    applyCappedStatDelta(m, 'base', 'spi', 1);
                });
                return '豆まきとチョコで道場が大いに盛り上がりました！全員の調子向上、疲労度-15、気魄+1！';
            },
        },
        {
            id: 'graduation_farewell',
            category: 'seasonal',
            month: 3,
            week: 2,
            condition: (state) => {
                // 部員に3年生が在籍したことがあり、前年9月（当年度9月）に引退した3年生が存在する場合のみ発生
                return !!(
                    state.lastRetiredSeniors &&
                    state.lastRetiredSeniors.year === state.year &&
                    Array.isArray(state.lastRetiredSeniors.members) &&
                    state.lastRetiredSeniors.members.length > 0
                );
            },
            title: '🎓 先輩たちへの感謝！道場での胴上げと旅立ちの誓い',
            seasonTag: '🎓 旅立ちの春 ｜ 3月2週',
            image: 'img/event/graduation_farewell.png',
            fallbackIcon: '🎓',
            fallbackTitle: '卒業生への送辞と胴上げ',
            tagline: '〜制服姿の先輩たちへ花束を。受け継がれる伝統、新たな覚悟〜',
            narration: '高校の卒業式を終えた先輩たちが道場へ最後の挨拶に訪れる。<br>後輩たちから花束の贈呈と、道場が揺れるほどの感謝の胴上げ！「あとは任せたぞ」託された想いが胸に熱く灯る。',
            dialogues: [
                { speaker: '主将', text: '先輩方、今まで本当にありがとうございました！先輩方の教えを胸に必ず全国を制覇します！' },
                { speaker: '部員', text: '「せーの、そーれ！」宙を舞う先輩たちの晴れやかな笑顔！' },
            ],
            effectsDesc: '🔥 全員の気魄 +3 ｜ 💪 腕力 +1 ｜ 🌟 主将の統率力覚醒！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 3);
                    applyCappedStatDelta(m, 'base', 'str', 1);
                    improveCondition(m);
                });
                return '卒業生を胴上げで送り出し、伝統のバトンを受け継ぎました！全員の気魄+3、腕力+1、調子向上！';
            },
        },

        // ── 2. 状況・条件連動イベント ──
        {
            id: 'slump_night_talk',
            category: 'conditional',
            triggerRate: 0.10, // 稽古後 約10%
            condition: (state) => state.members.some((m) => m.condition === 'worst' || m.condition === 'poor'),
            title: '🌙 月明かりの居残り稽古！スランプを打ち破る一本',
            seasonTag: '🌙 静夜の絆',
            image: 'img/event/slump_night_talk.png',
            fallbackIcon: '🌙',
            fallbackTitle: 'スランプ脱出の深夜稽古',
            tagline: '〜消灯前の道場、静かに向き合う二人。迷いを断ち切る鋭い打突〜',
            narration: '最近スランプに悩んでいた部員が、一人道場に残って素振りを繰り返していた。<br>そこへ主将がそっと歩み寄り竹刀を交える。「焦るな、お前の打突は素晴らしいものを持ってる」迷いがスーッと晴れていく。',
            dialogues: [
                { speaker: '主将', text: '力を抜け。結果を気にしすぎて構えが小さくなってるぞ。思い切り打ち込んでこい！' },
                { speaker: '部員', text: '「めぇぇぇん！」…あ、今の感触…！主将、私、掴めました！' },
            ],
            effectsDesc: '✨ 不調部員の調子が【絶好調】へ！ ｜ ⚔️ 得意技 +3！',
            apply: (state) => {
                const target = state.members.find((m) => m.condition === 'worst' || m.condition === 'poor') || state.members[0];
                if (target) {
                    target.condition = 'best';
                    if (!target.skills) target.skills = { men: 10, kote: 10, do: 10, tsuki: 8 };
                    const fav = target.favStance === 'jodan' ? 'men' : target.favStance === 'waki' ? 'do' : 'kote';
                    applyCappedStatDelta(target, 'skill', fav, 3);
                    return `主将の温かい指導で【${target.name}】がスランプを完全に脱出！調子が【絶好調】になり、得意技が+3強化されました！`;
                }
                return '居残り稽古で部員の迷いが晴れました！';
            },
        },
        {
            id: 'manager_onigiri',
            category: 'conditional',
            triggerRate: 0.10, // 稽古後 約10%
            condition: (state) => {
                const totalFatigue = state.members.reduce((acc, m) => acc + (m.fatigue || 0), 0);
                return (totalFatigue / Math.max(1, state.members.length)) >= 45;
            },
            title: '🍙 愛情満点！特大スタミナおにぎりとレモン蜂蜜漬け',
            seasonTag: '🍙 心温まる差し入れ',
            image: 'img/event/manager_onigiri.png',
            fallbackIcon: '🍙',
            fallbackTitle: '特大スタミナおにぎり',
            tagline: '〜過酷な稽古の合間、心尽くしの差し入れが疲れた体を芯から癒す〜',
            narration: '連日の猛稽古で全員が疲労困憊の中、マネージャーから特大スタミナおにぎりと冷えたレモン蜂蜜漬けの差し入れ！<br>「皆さんお疲れ様です！いっぱい食べてくださいね！」道場に笑顔と活力が戻る！',
            dialogues: [
                { speaker: '部員', text: '鮭に昆布に梅干し！大きくて具だくさんでめちゃくちゃ美味しいです！' },
                { speaker: '主将', text: 'ありがたいな…！みんなの支えがあってこそ稽古に打ち込める。感謝して完食しよう！' },
            ],
            effectsDesc: '🍵 チーム全員の疲労度 -45 ｜ 🌟 全員の調子が上昇！',
            apply: (state) => {
                state.members.forEach((m) => {
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 45);
                    improveCondition(m);
                });
                return '特大おにぎりとレモンの差し入れで疲労が一気に回復！全員の疲労度-45、調子向上！';
            },
        },
        {
            id: 'cross_club_training',
            category: 'conditional',
            triggerRate: 0.10, // 稽古後 約10%
            condition: (state) => state.members.some((m) => m.isClubDual),
            title: '🤝 助っ人部員が伝授！他部直伝のフィジカルトレーニング',
            seasonTag: '🤝 異種目コラボ特訓',
            image: 'img/event/cross_club_training.png',
            fallbackIcon: '🤝',
            fallbackTitle: '他部直伝フィジカルトレーニング',
            tagline: '〜異なる部活の知恵が融合！新たな体の使い方に目覚める〜',
            narration: '助っ人部員が元いた部活（陸上や柔道など）の秘伝フィジカルトレーニングを剣道部に紹介！<br>「剣道のすり足や体当たりにもめちゃくちゃ応用できますよ！」部員全員で挑戦し、新境地を開拓！',
            dialogues: [
                { speaker: '部員', text: '体幹と股関節の使い方が全然違います！下半身がブレなくなりました！' },
                { speaker: '主将', text: '掛け持ち助っ人の視点が部を強くする。素晴らしいメニューだ、取り入れよう！' },
            ],
            effectsDesc: '🏃 全員の敏捷 +2 ｜ 💪 腕力 +2',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'agi', 2);
                    applyCappedStatDelta(m, 'base', 'str', 2);
                });
                return '助っ人部員考案のトレーニングで下半身と体幹が強化！全員の敏捷+2、腕力+2！';
            },
        },
        {
            id: 'legendary_ob_visit',
            category: 'conditional',
            triggerRate: 0.08, // 今まで通り 約8%
            condition: (state) => state.members && state.members.length > 0,
            title: '🥋 かつて全国を制した伝説のOB先輩が電撃来訪！',
            seasonTag: '🥋 伝説の襲来',
            image: 'img/event/legendary_ob_visit.png',
            fallbackIcon: '🥋',
            fallbackTitle: '伝説のOB先輩・電撃来訪',
            tagline: '〜防具を担いでふらりと登場！鬼のような掛かり稽古で限界突破〜',
            narration: '「おいおい、声が小さいんじゃないか？」道場の引き戸が開き、全国優勝経験を持つ伝説のOB先輩が登場！<br>容赦のない怒涛の掛かり稽古を全員につけられ、道場には熱気と闘志が渦巻いた！',
            dialogues: [
                { speaker: 'OB先輩', text: '気迫で負けてどうする！構えを崩さず前へ出ろ！まだいけるぞ！' },
                { speaker: '主将', text: '「ありがとうございましたッ！」これが全国を獲った人の気迫…！負けていられない！' },
            ],
            effectsDesc: '💪 腕力 +2 ｜ 🔥 気魄 +3 ｜ ⚔️ 面技術 +2',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'str', 2);
                    applyCappedStatDelta(m, 'base', 'spi', 3);
                    applyCappedStatDelta(m, 'skill', 'men', 2);
                });
                return '伝説のOB先輩から魂の猛稽古を受けました！全員の腕力+2、気魄+3、面技術+2！';
            },
        },

        // ── 3. 日常ランダムイベント ──
        {
            id: 'after_school_snack',
            category: 'daily',
            title: '🍗 部活帰りの寄り道！商店街での熱々買い食い',
            seasonTag: '🍗 放課後の幸福',
            image: 'img/event/after_school_snack.png',
            fallbackIcon: '🍗',
            fallbackTitle: '放課後の寄り道買い食い',
            tagline: '〜夕焼け空の下、竹刀袋を背負ってかじる揚げたてコロッケ〜',
            narration: 'ハードな稽古を終えた帰り道、駅前の商店街で揚げたての熱々コロッケとファミチキを皆で買い食い！<br>サクサクの衣とジューシーな肉汁に、今日一日の疲れがスーッと溶けていく何気ない幸福。',
            dialogues: [
                { speaker: '部員', text: '稽古の後の買い食い、なんでこんなに美味しいんでしょうね！' },
                { speaker: '主将', text: 'しっかり食って筋肉に変えろよ！明日も厳しい稽古が待ってるからな！' },
            ],
            effectsDesc: '🍵 チーム全員の疲労度 -15 ｜ 🌟 全員の調子が上昇！',
            apply: (state) => {
                state.members.forEach((m) => {
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 15);
                    improveCondition(m);
                });
                return '放課後の買い食いで笑顔がこぼれました！全員の疲労度-15、調子が向上！';
            },
        },
        {
            id: 'rainy_meditation',
            category: 'daily',
            title: '🌧️ 激しい通り雨と道場の静けさ・不動の座禅瞑想',
            seasonTag: '🌧️ 雨宿りと静寂',
            image: 'img/event/rainy_meditation.png',
            fallbackIcon: '🧘',
            fallbackTitle: '雨宿りの座禅瞑想',
            tagline: '〜屋根を叩く雨音、心を無にして正座する道場での静かな時間〜',
            narration: '稽古終了と同時に外は猛烈な夕立。雨宿りを兼ねて、道場の照明を落とし全員で静かに座禅を組む。<br>雨音に包まれながら呼吸を整えると、心が研ぎ澄まされ不動心が宿っていく。',
            dialogues: [
                { speaker: '主将', text: '雨音に耳を澄ませろ。雑念を捨て、心を鏡のように澄み切らせるんだ。' },
                { speaker: '部員', text: '深く息を吐くと、頭の中のモヤモヤが消えて驚くほど集中できました。' },
            ],
            effectsDesc: '🔥 全員の気魄 +2 ｜ 🍵 疲労度 -10',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 2);
                    m.fatigue = Math.max(0, (m.fatigue || 0) - 10);
                });
                return '静かな雨の座禅で不動心が研ぎ澄まされました！全員の気魄+2、疲労度-10！';
            },
        },
        {
            id: 'clubroom_treasure',
            category: 'daily',
            title: '📷 部室の奥から発掘！歴代先輩の記念アルバムと寄せ書き',
            seasonTag: '📷 伝統の息吹',
            image: 'img/event/clubroom_treasure.png',
            fallbackIcon: '📜',
            fallbackTitle: '歴代の寄せ書きとアルバム',
            tagline: '〜埃をかぶったアルバムを開くと、そこには黄金期の熱き誓い〜',
            narration: '部室のロッカーの整理中、歴代の先輩たちが残した古いアルバムと布製の部旗を発見！<br>「目指せ全国制覇！」と力強く書かれた寄せ書きに、時代を超えた熱い情熱が込み上げてくる。',
            dialogues: [
                { speaker: '部員', text: '見てください主将！10年前の先輩たちの写真です！みんな今の私たちと同じ顔してます！' },
                { speaker: '主将', text: 'この人たちも同じ道場で汗を流したんだな。先輩たちに恥じない結果を残そう！' },
            ],
            effectsDesc: '🔥 部員全員の気魄 +2 ｜ 🌟 全員の調子が上昇！',
            apply: (state) => {
                state.members.forEach((m) => {
                    applyCappedStatDelta(m, 'base', 'spi', 2);
                    improveCondition(m);
                });
                return '歴代先輩の熱い想いに触れ闘志が再燃！全員の気魄+2、調子が向上！';
            },
        },
    ];

    // イベント表示用データ構築
    function buildEventData(eventDef) {
        if (!eventDef) return null;
        const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0] || { name: '主将' };
        const otherMembers = ClubState.members.filter((m) => !m.isPlayer);
        const randomMember = otherMembers.length > 0 ? getRandomItem(otherMembers) : captain;

        let dialogues = [];
        let retiredSeniors = [];

        // 3月2週「旅立ちの春（卒業式）」特有の処理：前年9月に引退した3年生元部員と掛け合い
        if (eventDef.id === 'graduation_farewell') {
            retiredSeniors = (ClubState.lastRetiredSeniors && Array.isArray(ClubState.lastRetiredSeniors.members))
                ? ClubState.lastRetiredSeniors.members
                : [];

            if (retiredSeniors.length > 0) {
                // 先輩代表（元主将がいれば元主将、いなければ1人目）
                const mainSenior = retiredSeniors.find((s) => s.wasPlayer || s.isPlayer) || retiredSeniors[0];
                const subSenior = retiredSeniors.find((s) => s.id !== mainSenior.id);

                // 1. 先輩代表からの激励の言葉
                dialogues.push({
                    speaker: mainSenior.name,
                    speakerRole: '卒業生',
                    isSenior: true,
                    retiredMember: mainSenior,
                    text: `${captain.name}、新チームを立派に引っ張ってくれたな。お前たちなら絶対に全国の頂点に立てる！俺たちの想いも連れて行ってくれ！`,
                });

                // 2. 2人目の先輩がいればその言葉
                if (subSenior) {
                    dialogues.push({
                        speaker: subSenior.name,
                        speakerRole: '卒業生',
                        isSenior: true,
                        retiredMember: subSenior,
                        text: `道場もお前たちに託したぞ！たまにはOBとして稽古をつけてやるから覚悟しておけよ！`,
                    });
                }

                // 3. 現主将からの送辞と誓い
                dialogues.push({
                    speaker: captain.name,
                    speakerRole: '主将',
                    memberId: captain.id,
                    text: `${mainSenior.name}先輩方、今まで本当にありがとうございました！先輩方の教えを胸に、必ず全国制覇を果たします！`,
                });

                // 4. 後輩部員たちの胴上げ掛け声
                dialogues.push({
                    speaker: randomMember.name,
                    speakerRole: '部員',
                    memberId: randomMember.id,
                    text: `「せーの、そーれ！」宙を舞う先輩たちの晴れやかな笑顔！道場に感謝の胴上げと歓声が響き渡る！`,
                });
            }
        }

        // デフォルトの会話構築
        if (dialogues.length === 0) {
            dialogues = (eventDef.dialogues || []).map((d) => {
                const targetMember = d.speaker === '主将' ? captain : d.speaker === '部員' ? randomMember : null;
                const speakerName = targetMember ? targetMember.name : d.speaker;
                return {
                    speaker: speakerName,
                    speakerRole: d.speaker,
                    memberId: targetMember ? targetMember.id : null,
                    text: d.text.replace(/\{captain\}/g, captain.name).replace(/\{member\}/g, randomMember.name),
                };
            });
        }

        let narration = eventDef.narration;
        let practiceOpponentSchoolId = null;
        let practiceOpponentSchoolName = null;
        let practiceOpponentPref = null;

        if (eventDef.id === 'autumn_practice_match') {
            const oppSchool = selectNeighborRivalSchool(ClubState.prefecture);
            if (oppSchool) {
                practiceOpponentSchoolId = oppSchool.id;
                practiceOpponentSchoolName = oppSchool.schoolName;
                practiceOpponentPref = oppSchool.pref;
                const oppPower = Math.round(getRivalSchoolTeamPower(oppSchool, true));
                narration = `隣県・<strong>${escapeHtml(oppSchool.pref)}代表【${escapeHtml(oppSchool.schoolName)}】</strong>（新チーム戦力 ${oppPower}）へ遠征しての合同練習試合！<br>全国レベルの鋭い出ばな技や重厚な攻防を肌で体感し、実戦の勘と技のバリエーションを磨く絶好の機会だ！`;
            }
        }

        return {
            id: eventDef.id,
            title: eventDef.title,
            seasonTag: eventDef.seasonTag,
            image: eventDef.image,
            fallbackIcon: eventDef.fallbackIcon,
            fallbackTitle: eventDef.fallbackTitle,
            tagline: eventDef.tagline,
            narration: narration,
            dialogues: dialogues,
            retiredSeniors: retiredSeniors,
            effectsDesc: eventDef.effectsDesc,
            practiceOpponentSchoolId: practiceOpponentSchoolId,
            practiceOpponentSchoolName: practiceOpponentSchoolName,
            practiceOpponentPref: practiceOpponentPref,
        };
    }

    // 各イベントの年間発生管理（1年に同じイベントは最大1回のみ発生）
    function hasEventTriggeredThisYear(eventId) {
        if (!ClubState.eventHistoryByYear) return false;
        const list = ClubState.eventHistoryByYear[ClubState.year];
        return Array.isArray(list) && list.includes(eventId);
    }

    function markEventTriggeredThisYear(eventId) {
        if (!ClubState.eventHistoryByYear) {
            ClubState.eventHistoryByYear = {};
        }
        if (!Array.isArray(ClubState.eventHistoryByYear[ClubState.year])) {
            ClubState.eventHistoryByYear[ClubState.year] = [];
        }
        if (!ClubState.eventHistoryByYear[ClubState.year].includes(eventId)) {
            ClubState.eventHistoryByYear[ClubState.year].push(eventId);
        }
    }

    // イベント発生判定エンジン
    function checkAndTriggerClubEvent(deferImmediateLaunch = false) {
        if (!ClubState.members || ClubState.members.length === 0) return false;

        let pickedEvent = null;
        // 1. 季節固定イベントのチェック (カレンダーの月・週が完全一致 ＆ 今年度未発生 ＆ 条件関数がある場合は合致)
        const seasonalEvent = CLUB_EVENTS.find((e) => {
            if (e.category !== 'seasonal') return false;
            if (e.month !== ClubState.month || e.week !== ClubState.week) return false;
            if (hasEventTriggeredThisYear(e.id)) return false;
            if (typeof e.condition === 'function') {
                try {
                    if (!e.condition(ClubState)) return false;
                } catch (err) {
                    return false;
                }
            }
            return true;
        });
        if (seasonalEvent) {
            pickedEvent = seasonalEvent;
        } else {
            // 2. 条件付きイベントのチェック（発生条件を満たした上で、個別確率10% [OBは8%] で抽選・年1回制限なし）
            const matchedConditionals = CLUB_EVENTS.filter((e) => {
                if (e.category !== 'conditional') return false;
                if (typeof e.condition === 'function') {
                    try {
                        if (!e.condition(ClubState)) return false;
                    } catch (err) {
                        return false;
                    }
                }
                const rate = typeof e.triggerRate === 'number' ? e.triggerRate : 0.10;
                return Math.random() < rate;
            });

            if (matchedConditionals.length > 0) {
                pickedEvent = getRandomItem(matchedConditionals);
            } else if (Math.random() < 0.10) {
                // 3. 日常ランダムイベントのチェック (通常週の約10%で発生・年1回制限なし)
                const dailyEvents = CLUB_EVENTS.filter((e) => e.category === 'daily');
                if (dailyEvents.length > 0) {
                    pickedEvent = getRandomItem(dailyEvents);
                }
            }
        }

        if (pickedEvent) {
            // 年1回制限の記録は季節固定イベントのみ
            if (pickedEvent.category === 'seasonal') {
                markEventTriggeredThisYear(pickedEvent.id);
            }
            if (deferImmediateLaunch) {
                // 大会終了直後など：即時遷移させず保留し、まず練習メニュー画面を表示
                ClubState.pendingEventData = buildEventData(pickedEvent);
                return false;
            } else {
                triggerClubEvent(pickedEvent);
                return true;
            }
        }

        return false;
    }

    // イベント発動・データ構築
    function triggerClubEvent(eventDef) {
        if (!eventDef) return;
        ClubState.currentEventData = buildEventData(eventDef);
        ClubState.viewPhase = 'event_scene';
    }

    // イベント完了・効果適用
    function completeClubEvent() {
        if (!ClubState.currentEventData) {
            ClubState.viewPhase = 'dashboard';
            renderClubUI();
            return;
        }

        const eventDef = CLUB_EVENTS.find((e) => e.id === ClubState.currentEventData.id);
        let logSummary = '';
        if (eventDef && typeof eventDef.apply === 'function') {
            try {
                logSummary = eventDef.apply(ClubState);
            } catch (err) {
                console.error('[KendoClub] Error applying event effects:', err);
            }
        }

        const logMsg = `✨【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】${ClubState.currentEventData.title}！${logSummary ? ' ' + logSummary : ''}`;
        ClubState.activityLog.unshift(logMsg);
        playStatUpSound();

        ClubState.currentEventData = null;
        ClubState.viewPhase = 'dashboard';

        if (ClubState.advanceWeekOnEventComplete) {
            ClubState.advanceWeekOnEventComplete = false;
            advanceCalendarWeek();
        } else {
            saveClubData();
            renderClubUI();
        }
    }

    // 10月4週「合同練習試合」を5人制団体戦として開始
    function triggerPracticeMatch(opponentSchoolId = null) {
        ensureRivalSchoolsInitialized();
        if ((ClubState.members || []).length < 5) {
            completeClubEvent();
            return;
        }
        let school = opponentSchoolId
            ? (ClubState.rivalSchools || []).find((s) => s.id === opponentSchoolId)
            : null;
        if (!school) {
            school = selectNeighborRivalSchool(ClubState.prefecture);
        }
        if (!school) {
            completeClubEvent();
            return;
        }

        const oppTeam = buildRivalTeamForTournament(school, false);
        ClubState.currentMatchData = {
            type: 'practice_match',
            isIndividual: false,
            title: `⚔️ 合同練習試合（対 ${oppTeam.schoolName}）`,
            rounds: [
                {
                    roundIndex: 0,
                    roundName: '合同練習試合（5人制団体戦）',
                    oppTeam: oppTeam,
                },
            ],
            bracket: null,
            currentRoundIdx: 0,
            activeBouts: null,
            isTournamentOver: false,
            rankAchieved: null,
        };

        ClubState.currentEventData = null;
        ClubState.viewPhase = 'match_sim';
        setupCurrentBouts();
        saveClubData();
        renderClubUI();
    }

    // 合同練習試合の終了処理（公式戦戦績にはカウントせず、イベント効果＋勝利ボーナスを反映）
    function finishPracticeMatch() {
        const match = ClubState.currentMatchData;
        const boutsData = match && match.activeBouts;
        const isWin = !!(boutsData && boutsData.finalResult === 'win');
        const oppName = (boutsData && boutsData.schoolName) || '隣県の強豪校';
        const oppPref = (boutsData && boutsData.pref) ? `（${boutsData.pref}）` : '';
        const scoreStr = boutsData
            ? `${boutsData.myWins || 0}勝${boutsData.enemyWins || 0}敗${boutsData.draws ? `${boutsData.draws}分` : ''}`
            : '';

        // 合同練習試合イベント本来の効果を適用
        const eventDef = CLUB_EVENTS.find((e) => e.id === 'autumn_practice_match');
        if (eventDef && typeof eventDef.apply === 'function') {
            try {
                eventDef.apply(ClubState);
            } catch (err) {
                console.error('[KendoClub] Error applying practice match event effects:', err);
            }
        }

        // 勝利時の追加ボーナス（全員の気魄+1 ＆ 調子アップ）
        if (isWin) {
            (ClubState.members || []).forEach((m) => {
                applyCappedStatDelta(m, 'base', 'spi', 1);
                improveCondition(m);
            });
        }

        const resultLabel = isWin ? '見事勝利！' : '白熱の激戦！';
        const bonusNote = isWin
            ? '全員の全技+1・気魄+3・調子UP！'
            : '全員の全技+1・気魄+2！';
        ClubState.activityLog.unshift(
            `⚔️【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】隣県・${oppName}${oppPref}との合同練習試合（${scoreStr}）${resultLabel} ${bonusNote}`
        );
        playStatUpSound();

        ClubState.currentMatchData = null;
        ClubState.viewPhase = 'dashboard';

        if (ClubState.advanceWeekOnEventComplete) {
            ClubState.advanceWeekOnEventComplete = false;
            advanceCalendarWeek();
        } else {
            saveClubData();
            renderClubUI();
        }
    }

    // ───────────────────────────────────────────
    // 部員ジェネレータ ＆ 個性アーキタイプ
    // ───────────────────────────────────────────
    let memberIdCounter = 1;

    // 部員の個性アーキタイプ（パラメータの強弱付け ＆ 得意技アサイン）
    const MEMBER_ARCHETYPES = [
        {
            id: 'power',
            typeName: '剛腕パワー型',
            stance: 'jodan',
            specialTechnique: 'gouriki_men',
            statMod: { hp: 1, str: 6, agi: -2, spi: 1 },
            skillMod: { men: 5, kote: 0, do: 1, tsuki: -1 },
            desc: '恵まれた体格と豪腕から繰り出す重烈な上段面が武器。力で相手を圧倒する。'
        },
        {
            id: 'speed',
            typeName: '韋駄天スピード型',
            stance: 'chudan',
            specialTechnique: 'dengeki_kote',
            statMod: { hp: 0, str: -2, agi: 7, spi: 1 },
            skillMod: { men: 1, kote: 6, do: 0, tsuki: 2 },
            desc: '驚異的な足さばきと瞬発力を誇り、電光石火の出ばな小手を的確に狙い撃つ。'
        },
        {
            id: 'spirit',
            typeName: '不動心気魄型',
            stance: 'chudan',
            specialTechnique: 'shiden_tsuki',
            statMod: { hp: 1, str: 1, agi: -1, spi: 7 },
            skillMod: { men: 1, kote: 1, do: 5, tsuki: 0 },
            desc: '強靭な精神力と粘り強さを持ち、激しい競り合いから鋭い胴を抜く不動の剣士。'
        },
        {
            id: 'tsuki',
            typeName: '電光石火・突き技巧型',
            stance: 'chudan',
            specialTechnique: 'tensho_tsuki',
            statMod: { hp: 0, str: 1, agi: 4, spi: 2 },
            skillMod: { men: 0, kote: 1, do: -1, tsuki: 8 },
            desc: '針の穴を通すような高精度の突きを放ち、一瞬の隙から喉元を射抜く精密技術派。'
        },
        {
            id: 'counter',
            typeName: '後の先カウンター型',
            stance: 'waki',
            specialTechnique: 'hayate_do',
            statMod: { hp: 0, str: 0, agi: 2, spi: 5 },
            skillMod: { men: -1, kote: 2, do: 7, tsuki: 1 },
            desc: '刀を低く構える下段の構えから相手の打ち気を誘い、電撃の返し胴を炸裂させる職人肌。'
        },
        {
            id: 'allround',
            typeName: '万能バランス型',
            stance: 'chudan',
            specialTechnique: 'hien_men',
            statMod: { hp: 1, str: 3, agi: 3, spi: 3 },
            skillMod: { men: 3, kote: 3, do: 3, tsuki: 2 },
            desc: '心技体の基本が極めて高水準で穴がなく、どんな相手とも互角以上に戦える優等生。'
        },
        {
            id: 'talent',
            typeName: '大器晩成・原石型',
            stance: 'chudan',
            specialTechnique: 'tenkou_men',
            statMod: { hp: 0, str: -1, agi: -1, spi: 2 },
            skillMod: { men: 1, kote: 1, do: 1, tsuki: 1 },
            desc: '経験はまだ浅いものの底知れぬ素質を秘めており、今後の稽古での急成長が期待される。'
        }
    ];

    // 他部からの掛け持ち（助っ人）テンプレート
    const DUAL_CLUB_TEMPLATES = [
        {
            club: '陸上部',
            badge: '陸上部',
            specialTechnique: 'dengeki_kote',
            desc: '陸上部と掛け持ちの助っ人部員。圧倒的なスプリント力で瞬時に間合いを詰めるが、掛け持ちのため剣道の成長は緩やか。',
            stance: 'chudan',
            statMod: { hp: 0, str: -1, agi: 6, spi: 1 },
            skillMod: { men: 1, kote: 4, do: 0, tsuki: 1 }
        },
        {
            club: '柔道部',
            badge: '柔道部',
            specialTechnique: 'gouriki_men',
            desc: '柔道部と掛け持ちの助っ人部員。強靭な体幹と膂力を誇るが、竹刀の扱いにまだ慣れておらず成長は控えめ。',
            stance: 'chudan',
            statMod: { hp: 2, str: 6, agi: -2, spi: 2 },
            skillMod: { men: 3, kote: 0, do: 2, tsuki: -1 }
        },
        {
            club: '野球部',
            badge: '野球部',
            specialTechnique: 'hien_men',
            desc: '野球部と掛け持ちの助っ人部員。鋭いバットスイングを活かした面打ちは強烈だが、掛け持ちのため技術の習得に時間を要する。',
            stance: 'jodan',
            statMod: { hp: 1, str: 5, agi: 1, spi: 2 },
            skillMod: { men: 5, kote: -1, do: 1, tsuki: -1 }
        },
        {
            club: '吹奏楽部',
            badge: '吹奏楽部',
            specialTechnique: 'shiden_tsuki',
            desc: '吹奏楽部と掛け持ちの助っ人部員。金管楽器で鍛えた肺活量と響き渡る気合が武器だが、剣道の練習量は限られる。',
            stance: 'chudan',
            statMod: { hp: -1, str: -2, agi: 0, spi: 7 },
            skillMod: { men: 2, kote: 0, do: 1, tsuki: 3 }
        },
        {
            club: '卓球部',
            badge: '卓球部',
            specialTechnique: 'dengeki_kote',
            desc: '卓球部と掛け持ちの助っ人部員。卓越した動体視力と瞬時の反射速度で小手を狙うが、竹刀を振る筋力の成長は緩やか。',
            stance: 'chudan',
            statMod: { hp: 0, str: -2, agi: 5, spi: 1 },
            skillMod: { men: 0, kote: 5, do: 0, tsuki: 1 }
        },
        {
            club: '将棋部',
            badge: '将棋部',
            specialTechnique: 'hayate_do',
            desc: '将棋部と掛け持ちの助っ人部員。相手の打ち気を先読みする洞察力を持つが、体力・筋力の成長速度は通常より控えめ。',
            stance: 'waki',
            statMod: { hp: -1, str: -2, agi: 1, spi: 6 },
            skillMod: { men: -1, kote: 1, do: 5, tsuki: 2 }
        }
    ];

    // パラメータ別才能限界値（50〜99）の共通ジェネレータ
    // 50までは誰でも稽古で上昇可能。51以上は各項目独立のべき乗分布（50 + round(49 * u^p)）で決定し、
    // 選手ごとの明確な特徴（ばらつき）を生みつつ、極めて稀に偶然オール99の超天才が発生することも自然許容する。
    function buildPowerLawTalentCaps(options = {}) {
        const {
            archId = 'allround',
            favTechStat = null,
            talentTier = 'normal',
            isPlayer = false,
            isClubDual = false,
            dualClub = null,
        } = options;

        const ALL_KEYS = ['str', 'agi', 'spi', 'men', 'kote', 'do', 'tsuki'];

        // アーキタイプに応じたスロット配分（ace / strong / normal / weak）
        let aceKeys = [];
        let strongKeys = [];
        let weakKeys = [];

        if (isClubDual) {
            if (dualClub === '陸上部') { aceKeys = ['agi', 'kote']; weakKeys = ['str', 'do']; }
            else if (dualClub === '柔道部') { aceKeys = ['str', 'men']; weakKeys = ['agi', 'tsuki']; }
            else if (dualClub === '野球部') { aceKeys = ['str', 'tsuki']; weakKeys = ['kote', 'do']; }
            else if (dualClub === '卓球部') { aceKeys = ['agi', 'kote']; weakKeys = ['str', 'men']; }
            else if (dualClub === '吹奏楽部') { aceKeys = ['spi', 'do']; weakKeys = ['str', 'tsuki']; }
            else if (dualClub === '将棋部') { aceKeys = ['spi', 'do']; weakKeys = ['str', 'agi']; }
            else { aceKeys = ['agi']; weakKeys = ['tsuki']; }
        } else if (archId === 'power') {
            aceKeys = ['str', 'men'];
            strongKeys = ['spi'];
            weakKeys = ['agi', 'tsuki'];
        } else if (archId === 'speed') {
            aceKeys = ['agi', 'kote'];
            strongKeys = ['men'];
            weakKeys = ['str', 'do'];
        } else if (archId === 'spirit') {
            aceKeys = ['spi', 'do'];
            strongKeys = ['tsuki'];
            weakKeys = ['agi', 'kote'];
        } else if (archId === 'tsuki') {
            aceKeys = ['tsuki'];
            strongKeys = ['agi', 'spi'];
            weakKeys = ['men', 'do'];
        } else if (archId === 'counter') {
            aceKeys = ['do', 'spi'];
            strongKeys = ['kote'];
            weakKeys = ['men', 'str'];
        } else if (archId === 'talent') {
            // 大器晩成・原石型：ランダムに2項目が最得意、2項目が準得意（毎回異なる個性）
            const shuffled = [...ALL_KEYS].sort(() => Math.random() - 0.5);
            aceKeys = shuffled.slice(0, 2);
            strongKeys = shuffled.slice(2, 4);
            weakKeys = [];
        } else {
            // 万能バランス型：極端な苦手は作らず、ランダムに1〜2項目だけ準得意寄りにして自然な凹凸を付与
            const shuffled = [...ALL_KEYS].sort(() => Math.random() - 0.5);
            strongKeys = shuffled.slice(0, 3);
            weakKeys = [];
        }

        // 得意技の必要ステータスは最得意スロットに組み込み、奥義覚醒の道を開く
        if (favTechStat && ALL_KEYS.includes(favTechStat) && !aceKeys.includes(favTechStat)) {
            aceKeys = [...aceKeys, favTechStat];
            strongKeys = strongKeys.filter((k) => k !== favTechStat);
            weakKeys = weakKeys.filter((k) => k !== favTechStat);
        }

        // 素質区分ごとのべき乗指数（小さいほど80〜99が出やすく、大きいほど50付近に集まりやすい。人工的天井カットなし）
        const effectiveTier = isClubDual
            ? 'dual'
            : (isPlayer && talentTier === 'normal' ? 'elite' : talentTier);

        const EXPONENT_TABLE = {
            prodigy: { ace: 0.85, strong: 1.35, normal: 1.85, weak: 2.60 },
            elite:   { ace: 1.25, strong: 1.90, normal: 2.50, weak: 3.40 },
            normal:  { ace: 1.90, strong: 2.70, normal: 3.60, weak: 4.60 },
            dual:    { ace: 2.10, strong: 3.20, normal: 4.40, weak: 5.20 },
        };
        const expSet = EXPONENT_TABLE[effectiveTier] || EXPONENT_TABLE.normal;

        const span = STAT_HARD_MAX - UNIVERSAL_STAT_FLOOR_CAP; // 49 (50..99)
        const result = {};
        ALL_KEYS.forEach((key) => {
            let slot = 'normal';
            if (aceKeys.includes(key)) slot = 'ace';
            else if (strongKeys.includes(key)) slot = 'strong';
            else if (weakKeys.includes(key)) slot = 'weak';

            const p = expSet[slot];
            const u = Math.random();
            const cap = UNIVERSAL_STAT_FLOOR_CAP + Math.round(span * Math.pow(u, p));
            result[key] = Math.min(STAT_HARD_MAX, Math.max(UNIVERSAL_STAT_FLOOR_CAP, cap));
        });

        return result;
    }

    // 部員の才能限界値の自動算出（自校部員用フォーマット: { str, agi, spi, skills: { men, kote, do, tsuki } }）
    function generateTalentCaps(archetype, isPlayer = false, isClubDual = false, talentTier = 'normal', dualClub = null) {
        const archId = archetype ? archetype.id : 'allround';
        const favTechStat = (archetype && archetype.specialTechnique && RIVAL_REQ_STAT_MAP[archetype.specialTechnique]) || null;
        const flat = buildPowerLawTalentCaps({
            archId,
            favTechStat,
            talentTier,
            isPlayer,
            isClubDual,
            dualClub,
        });
        return {
            str: flat.str,
            agi: flat.agi,
            spi: flat.spi,
            skills: {
                men: flat.men,
                kote: flat.kote,
                do: flat.do,
                tsuki: flat.tsuki,
            }
        };
    }

    // ───────────────────────────────────────────
    // 部員固有の防具カラーテーマパレット
    // ───────────────────────────────────────────
    const ARMOR_THEMES = [
        {
            id: 'kuro',
            name: '黒漆塗',
            badgeBg: 'rgba(15, 23, 42, 0.85)',
            badgeBorder: 'rgba(148, 163, 184, 0.45)',
            dotColor: '#64748b',
            armor: {
                doStops: ['#0f172a', '#1e293b', '#334155', '#1e293b', '#0a0f1d'],
                muneFill: '#0f172a',
                muneStitch: 'rgba(226, 232, 240, 0.8)',
                tareLine: 'rgba(148, 163, 184, 0.6)',
            }
        },
        {
            id: 'tame',
            name: '溜塗',
            badgeBg: 'rgba(59, 7, 7, 0.85)',
            badgeBorder: 'rgba(239, 68, 68, 0.45)',
            dotColor: '#dc2626',
            armor: {
                doStops: ['#3b0707', '#7f1d1d', '#b91c1c', '#601010', '#250505'],
                muneFill: '#1a0606',
                muneStitch: 'rgba(251, 191, 36, 0.85)',
                tareLine: 'rgba(248, 113, 113, 0.65)',
            }
        },
        {
            id: 'konpi',
            name: '紺ピ藍塗',
            badgeBg: 'rgba(8, 47, 73, 0.85)',
            badgeBorder: 'rgba(14, 165, 233, 0.45)',
            dotColor: '#0284c7',
            armor: {
                doStops: ['#082f49', '#0369a1', '#0ea5e9', '#075985', '#0c4a6e'],
                muneFill: '#0f172a',
                muneStitch: 'rgba(56, 189, 248, 0.88)',
                tareLine: 'rgba(56, 189, 248, 0.65)',
            }
        },
        {
            id: 'oribe',
            name: '織部翠漆',
            badgeBg: 'rgba(5, 46, 22, 0.85)',
            badgeBorder: 'rgba(34, 197, 94, 0.45)',
            dotColor: '#16a34a',
            armor: {
                doStops: ['#052e16', '#15803d', '#22c55e', '#166534', '#041e0e'],
                muneFill: '#061a10',
                muneStitch: 'rgba(134, 239, 172, 0.85)',
                tareLine: 'rgba(74, 222, 128, 0.65)',
            }
        },
        {
            id: 'shikon',
            name: '紫紺塗',
            badgeBg: 'rgba(46, 16, 101, 0.85)',
            badgeBorder: 'rgba(168, 85, 247, 0.45)',
            dotColor: '#9333ea',
            armor: {
                doStops: ['#2e1065', '#581c87', '#9333ea', '#4c1d95', '#1e1b4b'],
                muneFill: '#1a0b36',
                muneStitch: 'rgba(216, 180, 254, 0.88)',
                tareLine: 'rgba(192, 132, 252, 0.65)',
            }
        },
        {
            id: 'kohaku',
            name: '琥珀飴色',
            badgeBg: 'rgba(66, 32, 6, 0.85)',
            badgeBorder: 'rgba(234, 179, 8, 0.45)',
            dotColor: '#ca8a04',
            armor: {
                doStops: ['#422006', '#a16207', '#eab308', '#854d0e', '#271202'],
                muneFill: '#1c1917',
                muneStitch: 'rgba(253, 224, 71, 0.92)',
                tareLine: 'rgba(250, 204, 21, 0.75)',
            }
        },
        {
            id: 'akebono',
            name: '曙塗',
            badgeBg: 'rgba(24, 24, 27, 0.85)',
            badgeBorder: 'rgba(249, 115, 22, 0.45)',
            dotColor: '#ea580c',
            armor: {
                doStops: ['#18181b', '#450a0a', '#dc2626', '#991b1b', '#09090b'],
                muneFill: '#18181b',
                muneStitch: 'rgba(251, 146, 60, 0.9)',
                tareLine: 'rgba(249, 115, 22, 0.65)',
            }
        },
        {
            id: 'isushigin',
            name: '燻し銀塗',
            badgeBg: 'rgba(30, 41, 59, 0.85)',
            badgeBorder: 'rgba(203, 213, 225, 0.45)',
            dotColor: '#94a3b8',
            armor: {
                doStops: ['#1e293b', '#475569', '#94a3b8', '#334155', '#0f172a'],
                muneFill: '#111827',
                muneStitch: 'rgba(203, 213, 225, 0.9)',
                tareLine: 'rgba(148, 163, 184, 0.7)',
            }
        },
        {
            id: 'shinshu',
            name: '真朱漆',
            badgeBg: 'rgba(76, 5, 25, 0.85)',
            badgeBorder: 'rgba(244, 63, 94, 0.45)',
            dotColor: '#e11d48',
            armor: {
                doStops: ['#4c0519', '#9f1239', '#e11d48', '#881337', '#2e020d'],
                muneFill: '#1c040a',
                muneStitch: 'rgba(254, 205, 211, 0.9)',
                tareLine: 'rgba(251, 113, 133, 0.7)',
            }
        },
        {
            id: 'asagi',
            name: '浅葱青磁',
            badgeBg: 'rgba(4, 47, 46, 0.85)',
            badgeBorder: 'rgba(20, 184, 166, 0.45)',
            dotColor: '#0d9488',
            armor: {
                doStops: ['#042f2e', '#0f766e', '#14b8a6', '#115e59', '#021e1d'],
                muneFill: '#041f1e',
                muneStitch: 'rgba(153, 246, 228, 0.88)',
                tareLine: 'rgba(45, 212, 191, 0.65)',
            }
        },
        {
            id: 'tetsukon',
            name: '鉄紺塗',
            badgeBg: 'rgba(15, 23, 42, 0.85)',
            badgeBorder: 'rgba(99, 102, 241, 0.45)',
            dotColor: '#4f46e5',
            armor: {
                doStops: ['#1e1b4b', '#312e81', '#4338ca', '#1e1b4b', '#0f172a'],
                muneFill: '#111827',
                muneStitch: 'rgba(199, 210, 254, 0.88)',
                tareLine: 'rgba(129, 140, 248, 0.65)',
            }
        },
        {
            id: 'ogon',
            name: '黄金梨地',
            badgeBg: 'rgba(41, 37, 36, 0.85)',
            badgeBorder: 'rgba(245, 158, 11, 0.45)',
            dotColor: '#f59e0b',
            armor: {
                doStops: ['#292524', '#78350f', '#d97706', '#92400e', '#1c1917'],
                muneFill: '#1c1917',
                muneStitch: 'rgba(254, 240, 138, 0.95)',
                tareLine: 'rgba(251, 191, 36, 0.78)',
            }
        }
    ];

    function assignMemberArmorTheme(member, existingThemes = []) {
        if (member.armorTheme && member.armorTheme.themeName) {
            return;
        }

        let pool = [...ARMOR_THEMES];
        const unused = pool.filter(t => !existingThemes.includes(t.id));
        if (unused.length > 0) pool = unused;

        let selected = null;
        if (member.isPlayer) {
            selected = pool.find(t => ['ogon', 'kuro', 'konpi', 'tame'].includes(t.id)) || pool[0];
        } else if (member.isClubDual) {
            const clubMap = {
                '陸上部': 'asagi',
                '柔道部': 'kuro',
                '野球部': 'shinshu',
                '吹奏楽部': 'shikon',
                '卓球部': 'konpi',
                '将棋部': 'kohaku'
            };
            const prefId = clubMap[member.originalClub];
            selected = pool.find(t => t.id === prefId) || pool[0];
        } else if (member.archetypeId === 'power') {
            selected = pool.find(t => ['tame', 'shinshu', 'akebono', 'kuro'].includes(t.id)) || pool[0];
        } else if (member.archetypeId === 'speed') {
            selected = pool.find(t => ['asagi', 'konpi', 'isushigin'].includes(t.id)) || pool[0];
        } else if (member.archetypeId === 'spirit') {
            selected = pool.find(t => ['shikon', 'tetsukon', 'oribe'].includes(t.id)) || pool[0];
        } else if (member.archetypeId === 'tsuki') {
            selected = pool.find(t => ['isushigin', 'asagi', 'kohaku'].includes(t.id)) || pool[0];
        } else if (member.archetypeId === 'counter') {
            selected = pool.find(t => ['tame', 'kohaku', 'shikon'].includes(t.id)) || pool[0];
        } else {
            const hash = (member.id || member.name || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
            selected = pool[hash % pool.length];
        }

        if (!selected) selected = ARMOR_THEMES[0];

        member.armorTheme = {
            ...selected.armor,
            themeId: selected.id,
            themeName: selected.name,
            badgeBg: selected.badgeBg,
            badgeBorder: selected.badgeBorder,
            dotColor: selected.dotColor,
        };
    }

    // 部員のパラメータ別隠し成長率の生成（各パラメータ50%〜150%の範囲で個性を付与）
    function generateGrowthRates(archetype, isPlayer = false, isClubDual = false, dualTemplate = null, talentTier = 'normal') {
        const stats = ['str', 'agi', 'spi', 'men', 'kote', 'do', 'tsuki'];
        const rates = {};

        if (isClubDual) {
            // 他部助っ人部員：掛け持ちのため全体としては控えめ（0.50〜0.75）だが、部活特性パラメータは0.85〜1.25まで伸びる
            const club = dualTemplate ? dualTemplate.club : null;
            stats.forEach((st) => {
                let base = 0.52 + Math.random() * 0.18; // 0.52〜0.70
                if (club === '陸上部' && (st === 'agi' || st === 'kote')) base += 0.40;
                else if (club === '柔道部' && (st === 'str' || st === 'men')) base += 0.40;
                else if (club === '野球部' && (st === 'str' || st === 'tsuki')) base += 0.35;
                else if (club === '卓球部' && (st === 'agi' || st === 'kote')) base += 0.35;
                else if (club === '吹奏楽部' && (st === 'spi' || st === 'do')) base += 0.35;
                else if (club === '将棋部' && (st === 'spi' || st === 'do')) base += 0.35;
                rates[st] = Math.round(Math.min(1.50, Math.max(0.50, base)) * 100) / 100;
            });
            return rates;
        }

        // 通常部員：中央値 1.00、アーキタイプによる得意・苦手傾斜（50%〜150%）を付与
        const archId = archetype ? archetype.id : 'allround';
        stats.forEach((st) => {
            let base = 0.90 + Math.random() * 0.20; // 0.90〜1.10

            if (archId === 'power') {
                if (st === 'str' || st === 'men') base += 0.28 + Math.random() * 0.15; // 1.18〜1.50
                else if (st === 'agi' || st === 'tsuki') base -= 0.25 + Math.random() * 0.15; // 0.50〜0.85
            } else if (archId === 'speed') {
                if (st === 'agi' || st === 'kote') base += 0.28 + Math.random() * 0.15; // 1.18〜1.50
                else if (st === 'str' || st === 'do') base -= 0.25 + Math.random() * 0.15; // 0.50〜0.85
            } else if (archId === 'spirit') {
                if (st === 'spi' || st === 'do') base += 0.28 + Math.random() * 0.15; // 1.18〜1.50
                else if (st === 'agi') base -= 0.20 + Math.random() * 0.15; // 0.55〜0.90
            } else if (archId === 'tsuki') {
                if (st === 'tsuki') base += 0.32 + Math.random() * 0.15; // 1.22〜1.50
                else if (st === 'agi') base += 0.15 + Math.random() * 0.10;
                else if (st === 'men' || st === 'do') base -= 0.22 + Math.random() * 0.15;
            } else if (archId === 'counter') {
                if (st === 'do') base += 0.30 + Math.random() * 0.15; // 1.20〜1.50
                else if (st === 'spi') base += 0.18 + Math.random() * 0.12;
                else if (st === 'men') base -= 0.25 + Math.random() * 0.15;
            } else if (archId === 'allround') {
                base += (Math.random() - 0.5) * 0.25; // 0.78〜1.22（バランス型）
            } else if (archId === 'talent') {
                // 大器晩成・原石型：全体的に高め（1.05〜1.45）
                base += 0.18 + Math.random() * 0.18;
            }

            if (talentTier === 'prodigy') {
                base += 0.22;
            } else if (talentTier === 'elite') {
                base += 0.10;
            }

            if (isPlayer) {
                // 主将：安定・高水準（0.98〜1.50）
                base = Math.max(0.98, base + 0.08);
            }

            rates[st] = Math.round(Math.min(1.50, Math.max(0.50, base)) * 100) / 100;
        });

        return rates;
    }

    // 旧互換用（単一数値の平均値を取得）
    function generateGrowthRate(archetype, isPlayer = false) {
        const rates = generateGrowthRates(archetype, isPlayer, false);
        const vals = Object.values(rates);
        const avg = vals.reduce((sum, v) => sum + v, 0) / vals.length;
        return Math.round(avg * 100) / 100;
    }

    function createMember(name, grade, isPlayer = false, chosenArchetype = null) {
        const archetype = chosenArchetype || getRandomItem(MEMBER_ARCHETYPES);
        // 他校と同一確率（標準72%・秀才22%・天才6%）で素質区分を抽選
        const tierRoll = Math.random();
        const talentTier = tierRoll < 0.06 ? 'prodigy' : (tierRoll < 0.28 ? 'elite' : 'normal');

        const stance = archetype.stance || 'chudan';
        const sMod = archetype.statMod || {};
        const skMod = archetype.skillMod || {};

        let baseHp;
        if (grade === 1) {
            if (talentTier === 'prodigy') {
                baseHp = Math.min(4, Math.max(3, 3 + (sMod.hp || 0) + (Math.random() < 0.45 ? 1 : 0)));
            } else if (talentTier === 'elite') {
                baseHp = Math.min(3, Math.max(2, 2 + (sMod.hp || 0) + (Math.random() < 0.35 ? 1 : 0)));
            } else {
                baseHp = Math.min(3, Math.max(1, 1 + (sMod.hp || 0) + Math.floor(Math.random() * 2)));
            }
        } else {
            baseHp = Math.min(8, Math.max(3, 4 + (grade >= 2 ? 1 : 0) + (sMod.hp || 0) + (Math.random() < 0.3 ? 1 : 0)));
        }

        const tierStatBonus = talentTier === 'prodigy'
            ? () => 10 + Math.floor(Math.random() * 6)   // +10〜+15（即戦力・全国中学クラス）
            : (talentTier === 'elite'
                ? () => 5 + Math.floor(Math.random() * 5) // +5〜+9（中学県上位・有望株）
                : () => Math.floor(Math.random() * 5));   // +0〜+4（標準・従来より自然な幅）
        const tierSkillBonus = talentTier === 'prodigy'
            ? () => 9 + Math.floor(Math.random() * 6)     // +9〜+14
            : (talentTier === 'elite'
                ? () => 4 + Math.floor(Math.random() * 5) // +4〜+8
                : () => Math.floor(Math.random() * 4));   // +0〜+3

        const baseStr = Math.min(STAT_HARD_MAX, Math.max(4, 8 + grade * 2 + (sMod.str || 0) + tierStatBonus()));
        const baseAgi = Math.min(STAT_HARD_MAX, Math.max(4, 8 + grade * 2 + (sMod.agi || 0) + tierStatBonus()));
        const baseSpi = Math.min(STAT_HARD_MAX, Math.max(4, 8 + grade * 2 + (sMod.spi || 0) + tierStatBonus()));

        const skills = {
            men: Math.min(STAT_HARD_MAX, Math.max(3, 7 + grade * 2 + (skMod.men || 0) + tierSkillBonus())),
            kote: Math.min(STAT_HARD_MAX, Math.max(3, 7 + grade * 2 + (skMod.kote || 0) + tierSkillBonus())),
            do: Math.min(STAT_HARD_MAX, Math.max(3, 7 + grade * 2 + (skMod.do || 0) + tierSkillBonus())),
            tsuki: Math.min(STAT_HARD_MAX, Math.max(2, 6 + grade * 2 + (skMod.tsuki || 0) + tierSkillBonus())),
        };

        const tierFlavor = talentTier === 'prodigy'
            ? '【全国中学大会経験者の逸材】入学早々から主軸級の実力を秘める怪物ルーキー。'
            : (talentTier === 'elite'
                ? '【中学県大会上位の有望株】基礎が仕上がった即戦力候補。'
                : '');
        const desc = isPlayer
            ? `${grade}年生の頼れる主将（あなた）。部員を率いて日本一を目指す。${tierFlavor ? ' ' + tierFlavor : ''}`
            : `${grade}年生剣士【${archetype.typeName}】。${tierFlavor ? tierFlavor + ' ' : ''}${archetype.desc}`;

        const talentCaps = generateTalentCaps(archetype, isPlayer, false, talentTier);

        const growthRates = generateGrowthRates(archetype, isPlayer, false, null, talentTier);
        const gRateVals = Object.values(growthRates);
        const avgGrowthRate = Math.round((gRateVals.reduce((s, v) => s + v, 0) / gRateVals.length) * 100) / 100;

        const m = {
            id: `mem_${Date.now()}_${memberIdCounter++}`,
            name: name,
            grade: grade, // 1, 2, 3年
            isPlayer: isPlayer,
            archetypeId: archetype.id,
            archetypeName: archetype.typeName,
            talentTier: talentTier,
            talentCaps: talentCaps,
            isClubDual: false,
            originalClub: null,
            growthRates: growthRates, // パラメータ毎の隠し成長率（50%〜150%）
            growthRate: avgGrowthRate, // 旧互換用
            maxHealth: Math.min(8, baseHp),
            str: baseStr,
            agi: baseAgi,
            spi: baseSpi,
            skills: skills,
            specialTechnique: archetype.specialTechnique || 'hien_men',
            favStance: stance,
            condition: getRandomItem(['good', 'normal', 'normal', 'best']),
            fatigue: 0,
            assignedPractice: 'suburi', // 個別担当稽古（'suburi' | 'basics' | 'kakari' | 'zazen' | 'rest'）
            desc: desc,
            armorTheme: null,
        };

        const existingThemes = (ClubState.members || []).map(item => item.armorTheme && item.armorTheme.themeId).filter(Boolean);
        assignMemberArmorTheme(m, existingThemes);
        if (window.FaceGenerator) {
            m.face = window.FaceGenerator.generateFace({
                seed: m.id || m.name,
                name: m.name,
                isPlayer: isPlayer
            });
        }
        return m;
    }

    // 他部からの掛け持ち助っ人部員生成
    function createDualClubMember(template = null) {
        const tpl = template || getRandomItem(DUAL_CLUB_TEMPLATES);
        const name = generateRandomName();
        const grade = Math.random() < 0.6 ? 1 : 2; // 1年または2年
        const sMod = tpl.statMod || {};
        const skMod = tpl.skillMod || {};

        const baseHp = grade === 1
            ? Math.min(3, Math.max(1, 1 + (sMod.hp || 0) + Math.floor(Math.random() * 2)))
            : Math.min(8, Math.max(3, 4 + (grade >= 2 ? 1 : 0) + (sMod.hp || 0)));
        const baseStr = Math.max(4, 7 + grade * 2 + (sMod.str || 0) + Math.floor(Math.random() * 2));
        const baseAgi = Math.max(4, 7 + grade * 2 + (sMod.agi || 0) + Math.floor(Math.random() * 2));
        const baseSpi = Math.max(4, 7 + grade * 2 + (sMod.spi || 0) + Math.floor(Math.random() * 2));

        const skills = {
            men: Math.max(3, 6 + grade * 2 + (skMod.men || 0)),
            kote: Math.max(3, 6 + grade * 2 + (skMod.kote || 0)),
            do: Math.max(3, 6 + grade * 2 + (skMod.do || 0)),
            tsuki: Math.max(2, 5 + grade * 2 + (skMod.tsuki || 0)),
        };

        const talentCaps = generateTalentCaps(null, false, true, 'normal', tpl.club);
        const growthRates = generateGrowthRates(null, false, true, tpl);
        const gRateVals = Object.values(growthRates);
        const avgGrowthRate = Math.round((gRateVals.reduce((s, v) => s + v, 0) / gRateVals.length) * 100) / 100;

        const m = {
            id: `mem_dual_${Date.now()}_${memberIdCounter++}`,
            name: name,
            grade: grade,
            isPlayer: false,
            archetypeId: `dual_${tpl.club}`,
            archetypeName: `${tpl.club}助っ人`,
            talentCaps: talentCaps,
            isClubDual: true,
            originalClub: tpl.club,
            growthRates: growthRates, // パラメータ毎の隠し成長率（特化80〜125%、他50〜75%）
            growthRate: avgGrowthRate, // 旧互換用
            maxHealth: Math.min(8, baseHp),
            str: baseStr,
            agi: baseAgi,
            spi: baseSpi,
            skills: skills,
            specialTechnique: tpl.specialTechnique || 'hien_men',
            favStance: tpl.stance || 'chudan',
            condition: getRandomItem(['good', 'normal', 'normal']),
            fatigue: 0,
            assignedPractice: 'suburi', // 個別担当稽古
            desc: tpl.desc,
            armorTheme: null,
        };

        const existingThemes = (ClubState.members || []).map(item => item.armorTheme && item.armorTheme.themeId).filter(Boolean);
        assignMemberArmorTheme(m, existingThemes);
        if (window.FaceGenerator) {
            m.face = window.FaceGenerator.generateFace({
                seed: m.id || m.name,
                name: m.name,
                isPlayer: false,
                uniformType: 'shirt'
            });
        }
        return m;
    }

    // 必殺技・得意技データの安全な取得ヘルパー
    function getSpecialTechniqueData(techId) {
        const id = techId || 'hien_men';
        if (typeof window !== 'undefined' && window.SPECIAL_TECHNIQUES && window.SPECIAL_TECHNIQUES[id]) {
            return window.SPECIAL_TECHNIQUES[id];
        }
        if (typeof SPECIAL_TECHNIQUES !== 'undefined' && SPECIAL_TECHNIQUES[id]) {
            return SPECIAL_TECHNIQUES[id];
        }
        return null;
    }

    // 部員の得意技バッジHTML生成
    function getMemberSpecialTechBadgeHtml(m) {
        if (!m) return '';
        const techId = m.specialTechnique || 'hien_men';
        const tech = getSpecialTechniqueData(techId)
            || { name: '飛燕二段面', type: '面', reqStat: 'men', reqVal: 38, desc: '電光石火の二段面' };
        const currentVal = (m.skills && m.skills[tech.reqStat]) || 0;
        const isUnlocked = currentVal >= tech.reqVal;
        if (isUnlocked) {
            return `<span class="special-skill-badge unlocked" title="${escapeHtml(tech.desc || '')}（必要: ${tech.type}${tech.reqVal} 達成・覚醒済）">🌟 秘技: ${escapeHtml(tech.name)}</span>`;
        } else {
            return `<span class="special-skill-badge locked" title="${escapeHtml(tech.desc || '')}（${tech.type}${tech.reqVal}以上で覚醒 / 現在:${currentVal}）">🔒 秘技: ${escapeHtml(tech.name)}</span>`;
        }
    }

    // 初期チーム生成（廃部からの再建：主将＝1年生、他に新入1年生が1〜3名ランダム在籍し、2・3年生は0名）
    function createInitialTeam(schoolName, pref, captainName) {
        const members = [];
        // 主将（1年生プレイヤー・廃部を再建した創部主将：全7種からランダム選定）
        const captainArchetype = getRandomItem(MEMBER_ARCHETYPES);
        const captain = createMember(captainName, 1, true, captainArchetype);
        captain.str += 1;
        captain.agi += 1;
        captain.spi += 3; // ゼロから再建する強い信念
        members.push(captain);

        // 主将以外の1年生部員：1〜3名をランダム決定（主将と異なるアーキタイプを優先）
        const extraCount = 1 + Math.floor(Math.random() * 3); // 1, 2, 3 のいずれか
        const poolArchetypes = MEMBER_ARCHETYPES.filter(a => a.id !== captainArchetype.id);
        const shuffledArchs = [...poolArchetypes].sort(() => Math.random() - 0.5);

        for (let i = 0; i < extraCount; i++) {
            const arch = shuffledArchs[i] || poolArchetypes[i % poolArchetypes.length];
            members.push(createMember(generateRandomName(), 1, false, arch));
        }

        // 初期メンバー（2〜4名）全員に重複のない防具テーマを確実に割り当て
        members.forEach((m, idx) => {
            m.armorTheme = null;
            const used = members.slice(0, idx).map(other => other.armorTheme && other.armorTheme.themeId).filter(Boolean);
            assignMemberArmorTheme(m, used);
        });

        // 5人制固定オーダー [先鋒, 次鋒, 中堅, 副将, 大将]
        // 大将(4)に主将を配置し、残りの部員を戦力順に副将(3)→中堅(2)→次鋒(1)→先鋒(0)の順に割り当てる
        const nonCaptains = members.filter(m => !m.isPlayer).sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
        const order = [null, null, null, null, captain.id];
        const slotPriority = [3, 2, 1, 0]; // 副将, 中堅, 次鋒, 先鋒
        nonCaptains.forEach((m, idx) => {
            if (idx < slotPriority.length) {
                order[slotPriority[idx]] = m.id;
            }
        });

        return { members, order };
    }

    // ───────────────────────────────────────────
    // クラブ状態管理 (ClubState)
    // ───────────────────────────────────────────
    const ClubState = {
        isConfigured: false, // 初回初期設定済みか
        schoolName: '青雲高校',
        prefecture: '東京都',
        year: 1,      // 1年目〜
        month: 4,     // 4月〜
        week: 1,      // 1週〜4週
        members: [],
        order: [],    // 5人のメンバーID
        rivalSchools: [], // 固定・育成・進級する他校データ（自県7校＋他46都道府県各8校＝計375校）
        prefectureChampions: {}, // 各都道府県の現・地区大会優勝校ID { [pref]: schoolId | 'my_school' }
        lastOtherPrefDistrictSimYear: 0, // 他46都道府県の12月地区予選シミュレート済み年度
        prefectureIhChampions: {}, // 各都道府県の現・6月個人予選優勝選手ID { [pref]: memberId }
        lastOtherPrefIhSimYear: 0, // 他46都道府県の6月個人予選シミュレート済み年度
        rivalDirectoryTab: 'local', // 選手名鑑タブ ('local' | 'national' | 'ranking')
        rivalDirectoryFilter: { pref: 'all', grade: 'all', sort: 'power', query: '' },
        rivalDirectoryExpandedSchoolId: null,
        qualifiedForNational: false, // 12月3週地区優勝でtrueに
        qualifiedForInterhigh: false, // 6月1週地区準優勝以上でtrueに
        interhighQualifiedMemberIds: [], // 全国大会出場権を獲得した部員ID
        lastInterhighDistrictRivalQualifierId: null, // 6月県予選で決勝進出した他校ライバル選手ID（8月全国にも出場）
        individualEntryIds: [],      // 部内勝ち抜き決定戦で選出された個人戦代表ID（最大2名）
        kachinukiData: null,         // 進行中の部内勝ち抜き戦データ
        lastKachinukiRewardKey: null, // 同週の部内戦成長ボーナス重複防止キー ("year-month-week")
        lastDistrictRank: null,      // 直近の成績 ('win', 'runnerUp', 'best4', etc.)
        lastNationalRank: null,
        lastInterhighDistrictRank: null,
        lastInterhighNationalRank: null,
        activityLog: [],
        viewPhase: 'dashboard',      // 'setup' | 'dashboard' | 'order_edit' | 'match_sim' | 'match_result' | 'history' | 'captain_select' | 'tournament_opening' | 'tournament_ceremony' | 'freshman_welcome' | 'retire_ceremony' | 'new_team_ceremony' | 'event_scene'
        openingTournamentType: null, // 開会式表示中の大会種別
        ceremonyResultData: null,    // 閉会・表彰式表示用のデータ
        freshmanWelcomeData: null,   // 新1年生入部歓迎画面データ
        retireCeremonyData: null,    // 3年生引退セレモニー画面データ
        newTeamCeremonyData: null,   // 新主将就任・新体制始動画面データ
        lastRetiredSeniors: null,    // 当年度9月に引退した3年生先輩部員リスト { year: number, members: Array }
        currentEventData: null,      // 高校生部活ライフイベント画面データ
        pendingEventData: null,      // 保留中の高校生部活ライフイベント（大会直後等、ダッシュボード確認後に表示）
        pendingNewSchoolYear: false, // 全国大会（3月4週）直後等、ダッシュボード確認後に新年度進級・新入生入部セレモニーを実行する保留フラグ
        advanceWeekOnEventComplete: false, // 練習実行後に保留イベントを開いた場合、イベント完了時に週を進めるフラグ
        currentMatchData: null,      // 進行中の大会試合
        selectedSpecialTargetId: null, // 前回選択した特別指導対象部員ID
        selectedPracticeMenu: null,    // 現在選択中の練習メニュー (クリック後に 'basics' | 'suburi' | 'kakari' | 'zazen' | 'rest' | 'special')
        autoRestThreshold: 60,          // 疲労自動休養しきい値（0=OFF / 50 / 60 / 70）
        isPracticeExecuting: false,     // 稽古演出中フラグ
        executingPracticeMotion: null,  // 実行演出中の稽古モーション
        practiceExecutionStartTime: 0,  // 稽古クリック時の開始時刻（得意構えからの始動用）
        practiceCompleted1Cycle: false, // 座禅・休養の1回アニメーション完了フラグ
        memberGridScrollLeft: -1,       // 部員カード一覧の横スクロール位置保持（初期値-1: ゲーム開始時右端の大将を表示）
        dashboardScrollY: 0,            // 練習メニュー画面（道場ダッシュボード）の縦スクロール位置保持
        isRestPosture: false,           // 休養後に納刀状態で待機するフラグ
        specialPracticeAttacks: null,   // マンツーマン特別指導時の主将・指名部員のランダム攻撃情報
        isAutoSpectating: false,     // 主将の出番まで連続リアルタイム観戦中フラグ
        isKachinukiAutoSpectating: false, // 部内勝ち抜き戦：全試合自動連続観戦中フラグ
        captainAutoUnlocked: false,  // 全国制覇特典：主将の試合自動化解放フラグ（周回引き継ぎ対応）
        captainAutoMode: false,      // 全国制覇特典：主将の試合も自動化（オート観戦・即時判定）フラグ
        quickSpecialMode: 'manual',  // クイック特訓モード（'manual' | 'spectate' | 'instant'）
        eventHistoryByYear: {},      // 年度ごとのイベント発生履歴 { [year]: [eventId, ...] } （1年に同一イベントは最大1回）
        talentCapVersion: TALENT_CAP_SYSTEM_VERSION, // 才能限界値システムバージョン
        history: [],                 // 歴代年表 [{ year, captainName, districtResult, nationalResult, interhighDistrictResult, interhighNationalResult }]
        stats: {
            district: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            national: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            interhighDistrict: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            interhighNational: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
        },
    };

    // ───────────────────────────────────────────
    // 厳格オートセーブ＆ロード
    // ───────────────────────────────────────────
    function saveClubData() {
        try {
            if (Array.isArray(ClubState.activityLog) && ClubState.activityLog.length > 50) {
                ClubState.activityLog.length = 50;
            }
            const data = {
                isConfigured: ClubState.isConfigured,
                schoolName: ClubState.schoolName,
                prefecture: ClubState.prefecture,
                year: ClubState.year,
                month: ClubState.month,
                week: ClubState.week,
                members: ClubState.members,
                order: ClubState.order,
                rivalSchools: serializeRivalSchoolsForSave(ClubState.rivalSchools),
                prefectureChampions: ClubState.prefectureChampions || {},
                lastOtherPrefDistrictSimYear: ClubState.lastOtherPrefDistrictSimYear || 0,
                prefectureIhChampions: ClubState.prefectureIhChampions || {},
                lastOtherPrefIhSimYear: ClubState.lastOtherPrefIhSimYear || 0,
                qualifiedForNational: ClubState.qualifiedForNational,
                qualifiedForInterhigh: ClubState.qualifiedForInterhigh,
                interhighQualifiedMemberIds: ClubState.interhighQualifiedMemberIds,
                lastInterhighDistrictRivalQualifierId: ClubState.lastInterhighDistrictRivalQualifierId || null,
                individualEntryIds: ClubState.individualEntryIds || [],
                kachinukiData: ClubState.kachinukiData || null,
                lastKachinukiRewardKey: ClubState.lastKachinukiRewardKey || null,
                lastDistrictRank: ClubState.lastDistrictRank,
                lastNationalRank: ClubState.lastNationalRank,
                lastInterhighDistrictRank: ClubState.lastInterhighDistrictRank,
                lastInterhighNationalRank: ClubState.lastInterhighNationalRank,
                activityLog: ClubState.activityLog.slice(0, 30),
                viewPhase: ClubState.viewPhase,
                openingTournamentType: ClubState.openingTournamentType,
                ceremonyResultData: ClubState.ceremonyResultData,
                freshmanWelcomeData: ClubState.freshmanWelcomeData,
                retireCeremonyData: ClubState.retireCeremonyData,
                newTeamCeremonyData: ClubState.newTeamCeremonyData,
                currentEventData: ClubState.currentEventData,
                pendingEventData: ClubState.pendingEventData,
                pendingNewSchoolYear: !!ClubState.pendingNewSchoolYear,
                advanceWeekOnEventComplete: !!ClubState.advanceWeekOnEventComplete,
                currentMatchData: ClubState.currentMatchData,
                selectedSpecialTargetId: ClubState.selectedSpecialTargetId,
                selectedPracticeMenu: ClubState.selectedPracticeMenu,
                autoRestThreshold: Number(ClubState.autoRestThreshold) || 0,
                memberGridScrollLeft: ClubState.memberGridScrollLeft,
                dashboardScrollY: ClubState.dashboardScrollY || 0,
                isRestPosture: !!ClubState.isRestPosture,
                captainAutoUnlocked: !!ClubState.captainAutoUnlocked,
                captainAutoMode: !!ClubState.captainAutoMode,
                lastRetiredSeniors: ClubState.lastRetiredSeniors,
                eventHistoryByYear: ClubState.eventHistoryByYear || {},
                talentCapVersion: ClubState.talentCapVersion || TALENT_CAP_SYSTEM_VERSION,
                history: ClubState.history,
                stats: ClubState.stats,
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
            if (ClubState.captainAutoUnlocked || hasWonNationalChampionship()) {
                setPermanentPerk('captainAutoUnlocked', true);
            }
        } catch (e) {
            console.error('Failed to save club data', e);
        }
    }

    function loadClubData() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return false;
            const data = JSON.parse(raw);
            ClubState.isConfigured = !!data.isConfigured;
            ClubState.schoolName = data.schoolName || '青雲高校';
            ClubState.prefecture = data.prefecture || '東京都';
            ClubState.year = data.year || 1;
            ClubState.month = data.month || 4;
            ClubState.week = data.week || 1;
            if (Array.isArray(data.members)) {
                ClubState.members = data.members;
                ClubState.members.forEach((m) => {
                    if (!m.talentCaps) {
                        const arch = MEMBER_ARCHETYPES.find((a) => a.id === m.archetypeId);
                        m.talentCaps = generateTalentCaps(arch, m.isPlayer, m.isClubDual);
                    }
                    if (!m.armorTheme || !m.armorTheme.themeName) {
                        const existingThemes = ClubState.members.filter(other => other !== m && other.armorTheme && other.armorTheme.themeId).map(other => other.armorTheme.themeId);
                        assignMemberArmorTheme(m, existingThemes);
                    }
                    if (!m.growthRates || typeof m.growthRates !== 'object') {
                        if (m.isClubDual) {
                            const tpl = DUAL_CLUB_TEMPLATES.find(t => t.club === m.originalClub);
                            m.growthRates = generateGrowthRates(null, false, true, tpl);
                            m.growthRate = 0.50;
                        } else {
                            const arch = MEMBER_ARCHETYPES.find((a) => a.id === m.archetypeId);
                            m.growthRates = generateGrowthRates(arch, m.isPlayer, false);
                            m.growthRate = 1.0;
                        }
                    } else if (!m.growthRate) {
                        const vals = Object.values(m.growthRates);
                        m.growthRate = Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 100) / 100;
                    }
                    if (!m.assignedPractice) {
                        m.assignedPractice = 'suburi';
                    }
                    if (!Array.isArray(m.careerHighlights)) {
                        m.careerHighlights = [];
                    }
                    if (!m.face || !m.face.skin) {
                        if (window.FaceGenerator) {
                            m.face = window.FaceGenerator.generateFace({
                                seed: m.id || m.name,
                                name: m.name,
                                isPlayer: !!m.isPlayer,
                                uniformType: m.isClubDual ? 'shirt' : null
                            });
                        }
                    }
                });
            }
            if (Array.isArray(data.order)) ClubState.order = data.order;
            sanitizeOrder();
            ClubState.prefectureChampions = (data.prefectureChampions && typeof data.prefectureChampions === 'object') ? data.prefectureChampions : {};
            ClubState.lastOtherPrefDistrictSimYear = Number(data.lastOtherPrefDistrictSimYear) || 0;
            ClubState.prefectureIhChampions = (data.prefectureIhChampions && typeof data.prefectureIhChampions === 'object') ? data.prefectureIhChampions : {};
            ClubState.lastOtherPrefIhSimYear = Number(data.lastOtherPrefIhSimYear) || 0;
            if (Array.isArray(data.rivalSchools) && data.rivalSchools.length > 0) {
                ClubState.rivalSchools = data.rivalSchools;
                normalizeRivalSchoolsData();
                if (ClubState.isConfigured) {
                    ensureRivalSchoolsInitialized();
                }
            } else if (ClubState.isConfigured) {
                ClubState.rivalSchools = initializeRivalSchools(ClubState.prefecture, ClubState.schoolName, ClubState.month, ClubState.week);
            } else {
                ClubState.rivalSchools = [];
            }
            ClubState.qualifiedForNational = !!data.qualifiedForNational;
            ClubState.qualifiedForInterhigh = !!data.qualifiedForInterhigh;
            ClubState.interhighQualifiedMemberIds = Array.isArray(data.interhighQualifiedMemberIds) ? data.interhighQualifiedMemberIds : [];
            ClubState.lastInterhighDistrictRivalQualifierId = data.lastInterhighDistrictRivalQualifierId || null;
            ClubState.individualEntryIds = Array.isArray(data.individualEntryIds) ? data.individualEntryIds : [];
            ClubState.kachinukiData = data.kachinukiData || null;
            ClubState.lastKachinukiRewardKey = data.lastKachinukiRewardKey || null;
            cleanupIndividualEntryIds();
            ClubState.lastDistrictRank = data.lastDistrictRank || null;
            ClubState.lastNationalRank = data.lastNationalRank || null;
            ClubState.lastInterhighDistrictRank = data.lastInterhighDistrictRank || null;
            ClubState.lastInterhighNationalRank = data.lastInterhighNationalRank || null;
            if (Array.isArray(data.activityLog)) ClubState.activityLog = data.activityLog;
            ClubState.viewPhase = data.viewPhase || 'dashboard';
            ClubState.openingTournamentType = data.openingTournamentType || null;
            ClubState.ceremonyResultData = data.ceremonyResultData || null;
            ClubState.freshmanWelcomeData = data.freshmanWelcomeData || null;
            ClubState.retireCeremonyData = data.retireCeremonyData || null;
            ClubState.newTeamCeremonyData = data.newTeamCeremonyData || null;
            ClubState.currentEventData = data.currentEventData || null;
            ClubState.pendingEventData = data.pendingEventData || null;
            ClubState.pendingNewSchoolYear = !!data.pendingNewSchoolYear;
            ClubState.advanceWeekOnEventComplete = !!data.advanceWeekOnEventComplete;
            ClubState.currentMatchData = data.currentMatchData || null;
            if (ClubState.currentMatchData && ClubState.currentMatchData.bracket) {
                reconcileBracketData(ClubState.currentMatchData.bracket);
            }
            ClubState.selectedSpecialTargetId = data.selectedSpecialTargetId || null;
            if (data.selectedPracticeMenu) ClubState.selectedPracticeMenu = data.selectedPracticeMenu;
            ClubState.autoRestThreshold = (typeof data.autoRestThreshold === 'number' && [0, 50, 60, 70].includes(data.autoRestThreshold)) ? data.autoRestThreshold : 60;
            ClubState.memberGridScrollLeft = typeof data.memberGridScrollLeft === 'number' ? data.memberGridScrollLeft : -1;
            ClubState.dashboardScrollY = typeof data.dashboardScrollY === 'number' ? data.dashboardScrollY : 0;
            ClubState.isRestPosture = !!data.isRestPosture;
            ClubState.captainAutoMode = !!data.captainAutoMode;
            ClubState.lastRetiredSeniors = data.lastRetiredSeniors || null;
            ClubState.eventHistoryByYear = (data && data.eventHistoryByYear && typeof data.eventHistoryByYear === 'object') ? data.eventHistoryByYear : {};
            ClubState.talentCapVersion = Number(data.talentCapVersion) || 0;
            if (ClubState.talentCapVersion < TALENT_CAP_SYSTEM_VERSION) {
                migrateTalentCapsToV2();
                ClubState.talentCapVersion = TALENT_CAP_SYSTEM_VERSION;
            }
            if (Array.isArray(data.history)) ClubState.history = data.history;
            if (data.stats) {
                ClubState.stats = data.stats;
                if (!ClubState.stats.district) ClubState.stats.district = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
                if (!ClubState.stats.national) ClubState.stats.national = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
                if (!ClubState.stats.interhighDistrict) ClubState.stats.interhighDistrict = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
                if (!ClubState.stats.interhighNational) ClubState.stats.interhighNational = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
            }
            const permPerks = getPermanentPerks();
            const isUnlocked = !!(data.captainAutoUnlocked || (permPerks && permPerks.captainAutoUnlocked) || hasWonNationalChampionship());
            ClubState.captainAutoUnlocked = isUnlocked;
            ClubState.captainAutoMode = isUnlocked ? !!data.captainAutoMode : false;
            if (isUnlocked) {
                setPermanentPerk('captainAutoUnlocked', true);
            }
            return true;
        } catch (e) {
            console.error('Failed to load club data', e);
            return false;
        }
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // ───────────────────────────────────────────
    // 部員能力レーダーチャート (SVG) 生成関数
    // 最大目盛り＝99（50の位置にも基準目盛りを表示し、目盛りを超えない範囲で表現）
    // ───────────────────────────────────────────
    function generateRadarChartSvg(m, width = 220, height = 200) {
        if (!m) return '';
        const isPlayer = !!m.isPlayer;
        const cx = width / 2;
        const cy = height / 2;
        const scale = Math.min(width / 220, height / 200);
        // 最大目盛り（99）の半径（目盛り外にはみ出さないため視認性良く確保）
        const r = Math.round(62 * scale);

        const skills = m.skills || { men: 8, kote: 8, do: 8, tsuki: 6 };
        const statMaxScale = (typeof STAT_HARD_MAX === 'number' && STAT_HARD_MAX > 0) ? STAT_HARD_MAX : 99;

        // 8軸パラメーター定義（体力は最大目盛り=8、他は最大目盛り=99）
        const axes = [
            { key: 'hp', label: '体', fullLabel: '体力', val: m.maxHealth, maxScale: HEALTH_HARD_MAX },
            { key: 'str', label: '腕', fullLabel: '腕力', val: m.str, maxScale: statMaxScale },
            { key: 'agi', label: '敏', fullLabel: '敏捷', val: m.agi, maxScale: statMaxScale },
            { key: 'spi', label: '気', fullLabel: '気魄', val: m.spi, maxScale: statMaxScale },
            { key: 'tsuki', label: '突', fullLabel: '突き', val: skills.tsuki, maxScale: statMaxScale },
            { key: 'do', label: '胴', fullLabel: '胴', val: skills.do, maxScale: statMaxScale },
            { key: 'kote', label: '小', fullLabel: '小手', val: skills.kote, maxScale: statMaxScale },
            { key: 'men', label: '面', fullLabel: '面', val: skills.men, maxScale: statMaxScale },
        ];
        const count = axes.length;

        // グリッド線（目盛り: 25, 50[中間基準目盛り], 75, 99[最大目盛り]）
        const gridTicks = [
            { val: 25, ratio: 25 / statMaxScale, stroke: 'rgba(148, 163, 184, 0.16)', strokeWidth: Math.max(0.8, 1 * scale), dash: '' },
            { val: 50, ratio: 50 / statMaxScale, stroke: isPlayer ? 'rgba(250, 204, 21, 0.55)' : 'rgba(125, 211, 252, 0.55)', strokeWidth: Math.max(1.0, 1.4 * scale), dash: '3 2' },
            { val: 75, ratio: 75 / statMaxScale, stroke: 'rgba(148, 163, 184, 0.22)', strokeWidth: Math.max(0.8, 1 * scale), dash: '' },
            { val: statMaxScale, ratio: 1.0, stroke: isPlayer ? 'rgba(245, 158, 11, 0.72)' : 'rgba(56, 189, 248, 0.72)', strokeWidth: Math.max(1.1, 1.6 * scale), dash: '' },
        ];

        let gridSvg = '';
        gridTicks.forEach((tick) => {
            const points = [];
            for (let i = 0; i < count; i++) {
                const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
                const x = cx + Math.cos(angle) * r * tick.ratio;
                const y = cy + Math.sin(angle) * r * tick.ratio;
                points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
            }
            const dashAttr = tick.dash ? ` stroke-dasharray="${tick.dash}"` : '';
            gridSvg += `<polygon points="${points.join(' ')}" fill="none" stroke="${tick.stroke}" stroke-width="${tick.strokeWidth}"${dashAttr} />\n`;
        });

        // 目盛り「50」および最大目盛り「99」のガイド数値表示（右上軸付近）
        const guideAngle = -Math.PI / 2 + (1 * 2 * Math.PI) / count;
        const guideFontSize = Math.max(8, Math.round((7.5 + 2.5 * scale) * 10) / 10).toFixed(1);
        const guide50X = cx + Math.cos(guideAngle) * (r * (50 / statMaxScale)) + (3 * scale);
        const guide50Y = cy + Math.sin(guideAngle) * (r * (50 / statMaxScale)) - (2 * scale);
        gridSvg += `<text x="${guide50X.toFixed(1)}" y="${guide50Y.toFixed(1)}" font-size="${guideFontSize}" font-weight="900" fill="${isPlayer ? 'rgba(253, 224, 71, 0.85)' : 'rgba(125, 211, 252, 0.85)'}" text-anchor="start">50</text>\n`;

        const guideMaxX = cx + Math.cos(guideAngle) * r + (3 * scale);
        const guideMaxY = cy + Math.sin(guideAngle) * r - (2 * scale);
        gridSvg += `<text x="${guideMaxX.toFixed(1)}" y="${guideMaxY.toFixed(1)}" font-size="${guideFontSize}" font-weight="900" fill="rgba(148, 163, 184, 0.72)" text-anchor="start">${statMaxScale}</text>\n`;

        // 軸線（最大目盛り99の外周までピッタリ描画）
        const axisExtent = r;

        let axesSvg = '';
        for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
            const x = cx + Math.cos(angle) * axisExtent;
            const y = cy + Math.sin(angle) * axisExtent;
            axesSvg += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(148, 163, 184, 0.22)" stroke-width="${Math.max(0.8, 1.2 * scale).toFixed(1)}" />\n`;
        }

        // データポリゴン（最大目盛り99を超えないようクランプ）
        const dataPoints = [];
        let hasOverLimit = false;

        axes.forEach((axis, i) => {
            const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
            // 体力は8基準、他は99基準（最大1.0でクランプし目盛りを超えない）
            const maxScale = axis.maxScale || statMaxScale;
            const ratio = Math.min(1.0, Math.max(0.08, axis.val / maxScale));
            const isOver = axis.key !== 'hp' && axis.val > 50;
            if (isOver) hasOverLimit = true;

            const x = cx + Math.cos(angle) * r * ratio;
            const y = cy + Math.sin(angle) * r * ratio;
            dataPoints.push({ x, y, label: axis.label, val: axis.val, isOver: isOver, ratio: ratio });
        });

        const polyPointsStr = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        let fillColor = isPlayer ? 'rgba(245, 158, 11, 0.38)' : 'rgba(56, 189, 248, 0.35)';
        let strokeColor = isPlayer ? '#f59e0b' : '#38bdf8';
        if (hasOverLimit) {
            fillColor = isPlayer ? 'rgba(245, 158, 11, 0.48)' : 'rgba(56, 189, 248, 0.45)';
            strokeColor = isPlayer ? '#fbbf24' : '#00f0ff';
        }

        let dotsSvg = '';
        dataPoints.forEach((p) => {
            if (p.isOver) {
                // 50超えの強豪ドット（外輪オーラ付き）
                dotsSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(5.5 * scale).toFixed(1)}" fill="none" stroke="${isPlayer ? '#fde047' : '#38bdf8'}" stroke-width="1.5" stroke-dasharray="2 2" />\n`;
                dotsSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(3.2 * scale).toFixed(1)}" fill="${isPlayer ? '#fde047' : '#ffffff'}" />\n`;
            } else {
                dotsSvg += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${(2.6 * scale).toFixed(1)}" fill="${isPlayer ? '#fde047' : '#7dd3fc'}" />\n`;
            }
        });

        // ラベル（項目名＋数値）- 最大目盛り外周のすぐ外側に安定配置
        let labelsSvg = '';
        const mainFontSize = Math.max(13, Math.round((13.5 + 4 * scale) * 10) / 10).toFixed(1);
        const valFontSize = Math.max(12, Math.round((12.5 + 3 * scale) * 10) / 10).toFixed(1);

        axes.forEach((axis, i) => {
            const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
            const pt = dataPoints[i];
            const currentDist = r + (14 * scale);

            let lx = cx + Math.cos(angle) * currentDist;
            let ly = cy + Math.sin(angle) * currentDist;

            let anchor = 'middle';
            let baseline = 'central';

            if (i === 0) { // 上 (体力)
                anchor = 'middle';
                baseline = 'auto';
                ly += (4 * scale);
            } else if (i === 1) { // 右上 (腕力)
                anchor = 'start';
                baseline = 'auto';
                lx += (2 * scale);
                ly += (2 * scale);
            } else if (i === 2) { // 右 (敏捷)
                anchor = 'start';
                baseline = 'central';
                lx += (4 * scale);
            } else if (i === 3) { // 右下 (気魄)
                anchor = 'start';
                baseline = 'hanging';
                lx += (2 * scale);
                ly -= (2 * scale);
            } else if (i === 4) { // 下 (突き)
                anchor = 'middle';
                baseline = 'hanging';
                ly -= (2 * scale);
            } else if (i === 5) { // 左下 (胴)
                anchor = 'end';
                baseline = 'hanging';
                lx -= (2 * scale);
                ly -= (2 * scale);
            } else if (i === 6) { // 左 (小手)
                anchor = 'end';
                baseline = 'central';
                lx -= (4 * scale);
            } else if (i === 7) { // 左上 (面)
                anchor = 'end';
                baseline = 'auto';
                lx -= (2 * scale);
                ly += (2 * scale);
            }

            const labelColor = isPlayer ? '#fef08a' : '#cbd5e1';
            let valColor = isPlayer ? '#fde047' : '#38bdf8';
            let showFlame = false;
            if (axis.key === 'hp') {
                if (axis.val >= HEALTH_HARD_MAX) {
                    valColor = '#4ade80';
                }
            } else if (axis.val >= STAT_HARD_MAX) {
                valColor = '#fef08a';
                showFlame = true;
            } else if (pt.isOver) {
                valColor = '#ffedd5'; // 炎に重ねてもクッキリ読める高コントラスト暖色
                showFlame = true;
            }

            if (showFlame) {
                const mFs = parseFloat(mainFontSize);
                const vFs = parseFloat(valFontSize);
                const numW = String(axis.val).length * vFs * 0.58;
                const labelW = mFs * 0.95;
                let flameX = lx;
                if (anchor === 'start') {
                    flameX = lx + labelW + numW * 0.5;
                } else if (anchor === 'end') {
                    flameX = lx - numW * 0.5;
                } else {
                    flameX = lx + labelW * 0.5;
                }
                let flameY = ly;
                if (baseline === 'auto') {
                    flameY = ly - mFs * 0.42;
                } else if (baseline === 'hanging') {
                    flameY = ly + mFs * 0.48;
                }
                const flameSize = (vFs * 1.35).toFixed(1);
                labelsSvg += `<text x="${flameX.toFixed(1)}" y="${flameY.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="${flameSize}" opacity="0.78" pointer-events="none">🔥</text>\n`;
            }

            const numStrokeAttr = showFlame ? ' stroke="rgba(127, 29, 29, 0.92)" stroke-width="2.4" paint-order="stroke"' : '';
            labelsSvg += `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dominant-baseline="${baseline}" font-size="${mainFontSize}" font-weight="800" fill="${labelColor}">${axis.label}<tspan font-size="${valFontSize}" font-weight="900" fill="${valColor}"${numStrokeAttr}>${axis.val}</tspan></text>\n`;
        });

        return `
            <svg class="member-radar-chart ${isPlayer ? 'is-player-chart' : ''} ${hasOverLimit ? 'has-over-limit' : ''}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeHtml(m.name)}のパラメーターレーダーチャート">
                <g class="radar-grid">${gridSvg}</g>
                <g class="radar-axes">${axesSvg}</g>
                <polygon class="radar-polygon" points="${polyPointsStr}" fill="${fillColor}" stroke="${strokeColor}" stroke-width="${hasOverLimit ? 2.6 : 2.2}" stroke-linejoin="round" />
                <g class="radar-dots">${dotsSvg}</g>
                <g class="radar-labels">${labelsSvg}</g>
            </svg>
        `;
    }

    function getSaveSummary() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;
            const data = JSON.parse(raw);
            if (!data || !data.isConfigured) return null;
            const captain = Array.isArray(data.members) ? data.members.find((m) => m.isPlayer) : null;
            return {
                schoolName: data.schoolName || '青雲高校',
                prefecture: data.prefecture || '東京都',
                year: data.year || 1,
                month: data.month || 4,
                week: data.week || 1,
                captainName: captain ? captain.name : '主将',
                memberCount: Array.isArray(data.members) ? data.members.length : 0,
            };
        } catch (e) {
            return null;
        }
    }

    function updateModeCardUI() {
        const container = document.getElementById('clubCardActions');
        if (!container) return;

        const summary = getSaveSummary();
        if (summary) {
            container.innerHTML = `
                <div class="save-data-pill" title="主将: ${escapeHtml(summary.captainName)} / 部員数: ${summary.memberCount}名">
                    <span class="save-icon">💾</span>
                    <span class="save-info">【セーブ有】${escapeHtml(summary.schoolName)} (${escapeHtml(summary.prefecture)}) ${summary.year}年目 ${summary.month}月${summary.week}週</span>
                </div>
                <div class="mode-btn-group">
                    <button type="button" class="btn-mode-start btn-club-continue" onclick="event.stopPropagation(); window.KendoClub.continueGame();">
                        ▶️ 続きから始める
                    </button>
                    <button type="button" class="btn-mode-sub btn-club-restart" onclick="event.stopPropagation(); window.KendoClub.startNewGame();">
                        🔄 最初から始める
                    </button>
                </div>
            `;
        } else {
            container.innerHTML = `
                <div class="mode-btn-group">
                    <button type="button" class="btn-mode-start btn-club-start" onclick="event.stopPropagation(); window.KendoClub.startNewGame(true);">
                        ⚔️ 最初から始める
                    </button>
                </div>
            `;
        }
    }

    function resetClubData() {
        const wasUnlocked = isCaptainAutoUnlocked();
        try {
            localStorage.removeItem(SAVE_KEY);
        } catch (e) {
            console.warn('Failed to remove localStorage item', e);
        }
        ClubState.isConfigured = false;
        ClubState.schoolName = `${getRandomItem(SCHOOL_PREFIXES)}高校`;
        ClubState.prefecture = getRandomItem(PREFECTURES);
        ClubState.year = 1;
        ClubState.month = 4;
        ClubState.week = 1;
        ClubState.members = [];
        ClubState.order = [];
        ClubState.rivalSchools = [];
        ClubState.prefectureChampions = {};
        ClubState.lastOtherPrefDistrictSimYear = 0;
        ClubState.prefectureIhChampions = {};
        ClubState.lastOtherPrefIhSimYear = 0;
        ClubState.rivalDirectoryTab = 'local';
        ClubState.rivalDirectoryFilter = { pref: 'all', grade: 'all', sort: 'power', query: '' };
        ClubState.rivalDirectoryExpandedSchoolId = null;
        ClubState.qualifiedForNational = false;
        ClubState.qualifiedForInterhigh = false;
        ClubState.interhighQualifiedMemberIds = [];
        ClubState.lastInterhighDistrictRivalQualifierId = null;
        ClubState.individualEntryIds = [];
        ClubState.kachinukiData = null;
        ClubState.lastKachinukiRewardKey = null;
        ClubState.isKachinukiAutoSpectating = false;
        clearKachinukiAutoSpectateTimers();
        ClubState.lastDistrictRank = null;
        ClubState.lastNationalRank = null;
        ClubState.lastInterhighDistrictRank = null;
        ClubState.lastInterhighNationalRank = null;
        ClubState.activityLog = [];
        ClubState.viewPhase = 'setup';
        ClubState.currentEventData = null;
        ClubState.pendingEventData = null;
        ClubState.pendingNewSchoolYear = false;
        ClubState.lastRetiredSeniors = null;
        ClubState.currentMatchData = null;
        ClubState.selectedSpecialTargetId = null;
        ClubState.selectedPracticeMenu = null;
        ClubState.autoRestThreshold = 60;
        ClubState.isPracticeExecuting = false;
        ClubState.executingPracticeMotion = null;
        ClubState.practiceExecutionStartTime = 0;
        ClubState.practiceCompleted1Cycle = false;
        ClubState.memberGridScrollLeft = -1;
        ClubState.dashboardScrollY = 0;
        ClubState.isRestPosture = false;
        ClubState.specialPracticeAttacks = null;
        ClubState.eventHistoryByYear = {};
        ClubState.history = [];
        ClubState.stats = {
            district: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            national: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            interhighDistrict: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
            interhighNational: { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 },
        };
        ClubState.captainAutoUnlocked = wasUnlocked;
        ClubState.captainAutoMode = wasUnlocked;
        saveClubData();
    }

    // ───────────────────────────────────────────
    // カレンダー進行と強制大会トリガー
    // ───────────────────────────────────────────
    function getNextWeekInfo() {
        let nYear = ClubState.year;
        let nMonth = ClubState.month;
        let nWeek = ClubState.week + 1;

        if (nWeek > 4) {
            nWeek = 1;
            nMonth += 1;
            if (nMonth > 12) {
                nMonth = 1;
            }
            if (nMonth === 4) {
                nYear += 1; // 3月4週の次は4月1週（新年度進級）
            }
        }
        return { year: nYear, month: nMonth, week: nWeek };
    }

    function advanceCalendarWeek(deferEvent = false) {
        const next = getNextWeekInfo();
        ClubState.year = next.year;
        ClubState.month = next.month;
        ClubState.week = next.week;

        // 全53校の他校選手も毎週稽古で成長させる
        ensureRivalSchoolsInitialized();
        simulateRivalSchoolsWeeklyGrowth(1);

        // 1. 4月1週：進級 ＆ 新入生入部
        if (ClubState.month === 4 && ClubState.week === 1) {
            if (deferEvent) {
                // 大会終了直後など：即時遷移させず保留し、まず道場（練習メニュー画面）を表示
                ClubState.pendingNewSchoolYear = true;
                saveClubData();
                renderClubUI();
                return;
            }
            executeNewSchoolYear();
            return;
        }

        // 2. 6月1週：インターハイ（全国高校総体）都道府県個人予選！
        if (ClubState.month === 6 && ClubState.week === 1) {
            if (ClubState.members.length === 0) {
                ClubState.qualifiedForInterhigh = false;
                ClubState.lastInterhighDistrictRank = '部員不出場';
                ClubState.activityLog.unshift(`⚠️【${ClubState.year}年目 6月1週】部員不在のため、インターハイ都道府県個人予選への出場を見送りました。`);
                simulateOtherPrefecturesIhDistrict();
            } else {
                ClubState.activityLog.unshift(`🔥【${ClubState.year}年目 6月1週】いよいよインターハイ都道府県個人予選の開催週です！上部の【出陣ボタン】より大会へ挑みましょう！`);
            }
            saveClubData();
            renderClubUI();
            return;
        }

        // 3. 8月1週：インターハイ（全国高校総体）個人戦！
        if (ClubState.month === 8 && ClubState.week === 1) {
            if (ClubState.qualifiedForInterhigh && ClubState.interhighQualifiedMemberIds && ClubState.interhighQualifiedMemberIds.length > 0) {
                const activeQualified = ClubState.members.filter((m) => ClubState.interhighQualifiedMemberIds.includes(m.id));
                if (activeQualified.length > 0) {
                    ClubState.activityLog.unshift(`👑【${ClubState.year}年目 8月1週】全国高校総体（インターハイ）個人戦の開催週を迎えました！上部の【出陣ボタン】より全国の頂点へ挑みましょう！`);
                } else {
                    ClubState.activityLog.unshift(`⚠️【${ClubState.year}年目 8月1週】インターハイ出場権保持者の不在により、全国高校総体個人戦を辞退しました。`);
                    ClubState.qualifiedForInterhigh = false;
                    ClubState.interhighQualifiedMemberIds = [];
                    simulateBackgroundNationalTournament('interhigh_national');
                }
            } else {
                ClubState.activityLog.unshift(`【${ClubState.year}年目 8月1週】インターハイ（全国高校総体）個人戦が開催されていますが、本校は地区予選敗退のため不出場。秋の稽古に励みます。`);
                simulateBackgroundNationalTournament('interhigh_national');
            }
            saveClubData();
            renderClubUI();
            return;
        }

        // 4. 9月1週：3年生引退 ＆ 新主将指名
        if (ClubState.month === 9 && ClubState.week === 1) {
            triggerRetireAndCaptainSelection();
            return;
        }

        // 5. 12月3週：地区大会（都道府県予選・選抜団体）開催！
        if (ClubState.month === 12 && ClubState.week === 3) {
            if (ClubState.members.length < 5) {
                const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
                const capName = captain ? captain.name : '主将';
                ClubState.qualifiedForNational = false;
                ClubState.lastDistrictRank = '部員不足不出場';
                ClubState.activityLog.unshift(`⚠️【${ClubState.year}年目 12月3週】部員不足（現在${ClubState.members.length}名/必要5名）のため、${ClubState.prefecture}大会（地区予選）への出場を辞退しました。新入生の勧誘と稽古に励みます。`);
                const existingHist = ClubState.history.find((h) => h.year === ClubState.year);
                if (existingHist) {
                    existingHist.captainName = capName;
                    existingHist.districtResult = '部員不足不出場';
                    if (!existingHist.nationalResult) existingHist.nationalResult = '不出場';
                } else {
                    ClubState.history.unshift({
                        year: ClubState.year,
                        captainName: capName,
                        districtResult: '部員不足不出場',
                        nationalResult: '不出場',
                    });
                }
                // 自校不出場でも自県（7校）と他46都道府県（各8校）の地区予選を実施し代表校を更新
                simulateOtherPrefecturesDistrictTournaments(true);
            } else {
                ClubState.activityLog.unshift(`🔥【${ClubState.year}年目 12月3週】${ClubState.prefecture}大会（選抜地区予選）の決戦週です！上部の【出陣ボタン】より優勝を目指して出陣しましょう！`);
            }
            saveClubData();
            renderClubUI();
            return;
        }

        // 6. 3月4週：全国選抜大会（地区優勝時のみ開催）
        if (ClubState.month === 3 && ClubState.week === 4) {
            if (ClubState.qualifiedForNational) {
                if (ClubState.members.length < 5) {
                    const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
                    const capName = captain ? captain.name : '主将';
                    ClubState.lastNationalRank = '部員不足不出場';
                    ClubState.activityLog.unshift(`⚠️【${ClubState.year}年目 3月4週】全国大会出場権を獲得していましたが、部員不足（現在${ClubState.members.length}名/必要5名）のため出場を辞退しました。`);

                    const existingHist = ClubState.history.find((h) => h.year === ClubState.year);
                    if (existingHist) {
                        existingHist.nationalResult = '部員不足不出場';
                    } else {
                        ClubState.history.unshift({
                            year: ClubState.year,
                            captainName: capName,
                            districtResult: ClubState.lastDistrictRank || '優勝',
                            nationalResult: '部員不足不出場',
                        });
                    }
                    simulateBackgroundNationalTournament('national');
                } else {
                    ClubState.activityLog.unshift(`👑【${ClubState.year}年目 3月4週】全国高校剣道選抜大会の決戦週を迎えました！上部の【出陣ボタン】より全国制覇へ出陣しましょう！`);
                }
            } else {
                ClubState.activityLog.unshift(`【${ClubState.year}年目 3月4週】全国大会が開催されていますが、本校は地区予選敗退のため不出場。新年度へ向け稽古に励みます。`);
                simulateBackgroundNationalTournament('national');
            }
            saveClubData();
            renderClubUI();
            return;
        }

        // 7. 大会・セレモニー以外の通常週で、部活イベント判定
        const triggered = checkAndTriggerClubEvent(deferEvent);
        if (triggered) {
            saveClubData();
            renderClubUI();
            return;
        }

        saveClubData();
        renderClubUI();
    }

    // 個人戦または団体戦の全国大会で優勝したことがあるか（全国覇者実績）を判定
    function hasWonNationalChampionship() {
        if (ClubState.stats) {
            if ((ClubState.stats.national && ClubState.stats.national.win > 0) ||
                (ClubState.stats.interhighNational && ClubState.stats.interhighNational.win > 0)) {
                return true;
            }
        }
        if (Array.isArray(ClubState.history)) {
            return ClubState.history.some((h) =>
                h.nationalResult === '優勝' || h.nationalResult === 'win' ||
                h.interhighNationalResult === '優勝' || h.interhighNationalResult === 'win'
            );
        }
        return false;
    }

    // ───────────────────────────────────────────
    // 永続特典（周回・リセット引き継ぎメタ実績）
    // ───────────────────────────────────────────
    function getPermanentPerks() {
        try {
            const raw = localStorage.getItem(PERMANENT_PERKS_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) {
            console.warn('Failed to read permanent perks', e);
            return {};
        }
    }

    function setPermanentPerk(key, value) {
        try {
            const perks = getPermanentPerks();
            perks[key] = value;
            perks.updatedAt = Date.now();
            localStorage.setItem(PERMANENT_PERKS_KEY, JSON.stringify(perks));
        } catch (e) {
            console.warn('Failed to save permanent perk', e);
        }
    }

    // 主将試合自動化モード（オート観戦・即時判定）が解放されているかを判定
    // （今期の全国制覇、セーブ内解放フラグ、または周回メタ永続実績のいずれかで解放）
    function isCaptainAutoUnlocked() {
        if (ClubState.captainAutoUnlocked) return true;
        if (hasWonNationalChampionship()) {
            ClubState.captainAutoUnlocked = true;
            setPermanentPerk('captainAutoUnlocked', true);
            return true;
        }
        const perks = getPermanentPerks();
        if (perks && perks.captainAutoUnlocked) {
            ClubState.captainAutoUnlocked = true;
            return true;
        }
        return false;
    }

    // 直近の大会成績に応じた新1年生の入部数レンジ（下限・上限）を算出
    function getFreshmenRecruitRange(districtRank, nationalRank, ihDistrictRank, ihNationalRank) {
        const isWin = (r) => r === '優勝' || r === 'win';
        const isHigh = (r) => r === '準優勝' || r === 'runnerUp' || r === 'ベスト4' || r === 'best4';

        // 1. 全国大会の成績（選抜またはインターハイの全国制覇・上位）
        if (isWin(nationalRank) || isWin(ihNationalRank)) return { min: 3, max: 4 };
        if (isHigh(nationalRank) || isHigh(ihNationalRank)) return { min: 3, max: 4 };

        // 2. 地区予選の成績（選抜またはインターハイ予選優勝・上位）
        if (isWin(districtRank) || isWin(ihDistrictRank)) return { min: 2, max: 3 }; // 地区優勝：最低2名保証、最大3名
        if (isHigh(districtRank) || isHigh(ihDistrictRank)) return { min: 1, max: 2 }; // 地区準優勝・ベスト4

        // 3. その他（初戦〜2回戦敗退、不出場など）
        return { min: 1, max: 2 };
    }

    // 4月1週：新年度進級 ＆ 新1年生入部
    function executeNewSchoolYear() {
        // 他校（全53校）も一斉に進級＆新1年生入部
        advanceRivalSchoolsNewYear();

        // 進級
        ClubState.members.forEach((m) => {
            m.grade += 1;
        });

        // 成績に応じた新入生人数の決定（直近の成績が良いほど入部数増加、最低人数〜最大人数のランダム）
        const range = getFreshmenRecruitRange(
            ClubState.lastDistrictRank,
            ClubState.lastNationalRank,
            ClubState.lastInterhighDistrictRank,
            ClubState.lastInterhighNationalRank
        );
        let recruitCount = range.min + Math.floor(Math.random() * (range.max - range.min + 1));

        // 廃部防止セーフティ（団体戦出陣に必要な最低5名を可能な限り確保）
        const curCount = ClubState.members.length;
        if (curCount + recruitCount < 5) {
            recruitCount = Math.max(recruitCount, 5 - curCount);
        }

        const newRecruits = [];
        const recruitMembers = [];
        for (let i = 0; i < recruitCount; i++) {
            const recruit = createMember(generateRandomName(), 1, false);
            ClubState.members.push(recruit);
            recruitMembers.push(recruit);
            const tierTag = recruit.talentTier === 'prodigy' ? '🌟逸材/' : (recruit.talentTier === 'elite' ? '✨有望株/' : '');
            newRecruits.push(`${recruit.name}（${tierTag}${recruit.archetypeName || '一般'}）`);
        }

        // 権利リセット
        ClubState.qualifiedForNational = false;
        ClubState.qualifiedForInterhigh = false;
        ClubState.interhighQualifiedMemberIds = [];

        const logMsg = `🌸【${ClubState.year}年目 4月1週】新年度が始まりました！部員が進級し、新1年生が${recruitCount}名（${newRecruits.join('・')}）入部しました！`;
        ClubState.activityLog.unshift(logMsg);

        // 新1年生の初期値は全員控えにする（オーダーは上級生優先で維持・編成）
        sanitizeOrder();

        // 🌸 新1年生入部・歓迎セレモニー画面へ
        ClubState.freshmanWelcomeData = {
            year: ClubState.year,
            recruitCount: recruitCount,
            recruitMembers: recruitMembers,
        };
        ClubState.viewPhase = 'freshman_welcome';

        saveClubData();
        renderClubUI();
    }

    // 9月1週：3年生引退 ＆ 新主将指名
    function triggerRetireAndCaptainSelection() {
        // 他校（全53校）の3年生も夏の大会を終えて引退（1〜2年目で自校3年が0名でも他校3年は引退する）
        retireRivalSchoolsSeniors();

        const retiredMembers = ClubState.members.filter((m) => m.grade >= 3);
        if (retiredMembers.length === 0) {
            // 3年生が0名の場合（1年目・2年目など：廃部から立ち上げた創部初期）
            ClubState.lastRetiredSeniors = null;
            const logMsg = `🍁【${ClubState.year}年目 9月1週】先輩のいない新生${ClubState.schoolName}剣道部！引退する部員はおらず、創設メンバー全員で冬の全国選抜地区予選へ挑みます！`;
            ClubState.activityLog.unshift(logMsg);
            saveClubData();
            renderClubUI();
            return;
        }

        const captain = ClubState.members.find((m) => m.isPlayer);
        const isCaptainRetiring = retiredMembers.some((m) => m.isPlayer);
        const retiredNames = retiredMembers.map((m) => m.name);
        // 主将だった部員をマーク
        retiredMembers.forEach((m) => {
            if (m.isPlayer) {
                m.wasPlayer = true;
            }
        });

        // 3年生を名簿から削除
        ClubState.members = ClubState.members.filter((m) => m.grade < 3);

        // 前年9月に引退した3年生データとして永続保存（翌年3月2週の卒業式等で参照）
        ClubState.lastRetiredSeniors = {
            year: ClubState.year,
            members: JSON.parse(JSON.stringify(retiredMembers)),
        };

        const logMsg = isCaptainRetiring
            ? `🍂【${ClubState.year}年目 9月1週】3年生（${retiredNames.join('・')}）が夏の大会を終えて引退しました。新チーム始動のため、新主将を指名してください。`
            : `🍂【${ClubState.year}年目 9月1週】3年生の先輩（${retiredNames.join('・')}）が夏の大会を終えて引退しました。${captain ? `${captain.grade}年生主将【${captain.name}】` : '主将'}が志を引き継ぎ、秋の地区予選へ向けて稽古を牽引します！`;
        ClubState.activityLog.unshift(logMsg);

        // 3年生引退に伴う欠員発生：既存の部員を副将、中堅、次鋒、先鋒の順で戦力順に割り当て
        reassignOrderOnVacancy();

        // 🍂 3年生引退セレモニー画面へ
        ClubState.retireCeremonyData = {
            year: ClubState.year,
            retiredMembers: retiredMembers,
            retiredNames: retiredNames,
            isCaptainRetiring: isCaptainRetiring,
        };
        ClubState.viewPhase = 'retire_ceremony';
        saveClubData();
        renderClubUI();
    }

    // 欠員発生時：大将（主将）を保護し、主将以外の部員を副将(3)→中堅(2)→次鋒(1)→先鋒(0)の順に戦力順で割り当てる
    function reassignOrderOnVacancy() {
        const captain = ClubState.members.find((m) => m.isPlayer);
        const captainId = captain ? captain.id : null;
        const otherMembers = ClubState.members
            .filter((m) => !m.isPlayer)
            .sort((a, b) => {
                const diff = getMemberCombatPower(b) - getMemberCombatPower(a);
                if (Math.abs(diff) > 0.001) return diff;
                if (b.grade !== a.grade) return b.grade - a.grade;
                return (a.id || '').localeCompare(b.id || '');
            });

        const newOrder = [null, null, null, null, captainId];
        const slotPriority = [3, 2, 1, 0]; // 副将, 中堅, 次鋒, 先鋒
        otherMembers.forEach((m, idx) => {
            if (idx < slotPriority.length) {
                newOrder[slotPriority[idx]] = m.id;
            }
        });

        ClubState.order = newOrder;
        sanitizeOrder();
    }

    // 個人戦代表メンバーIDの在籍整合性チェック
    function cleanupIndividualEntryIds() {
        const validIds = new Set(ClubState.members.map((m) => m.id));
        if (!Array.isArray(ClubState.individualEntryIds)) {
            ClubState.individualEntryIds = [];
            return;
        }
        const seen = new Set();
        ClubState.individualEntryIds = ClubState.individualEntryIds
            .filter((id) => {
                if (!id || !validIds.has(id) || seen.has(id)) return false;
                seen.add(id);
                return true;
            })
            .slice(0, 2);
    }

    function isIndividualEntryMember(memberId) {
        return !!(memberId && Array.isArray(ClubState.individualEntryIds) && ClubState.individualEntryIds.includes(memberId));
    }

    // オーダー整合性チェック（5スロット固定 [先鋒, 次鋒, 中堅, 副将, 大将] を保護し、既存配置を尊重しつつ不足枠を補充）
    function sanitizeOrder() {
        const validIds = new Set(ClubState.members.map((m) => m.id));
        const captain = ClubState.members.find((m) => m.isPlayer);
        const captainId = captain ? captain.id : null;

        // 固定長5のオーダー枠を確保
        const curOrder = Array.isArray(ClubState.order) ? ClubState.order : [];
        const newOrder = [null, null, null, null, null];
        const usedIds = new Set();

        // 1. 既存のオーダーから有効かつ重複しないメンバーIDをスロットごとに引き継ぐ
        for (let i = 0; i < 5; i++) {
            const id = curOrder[i];
            if (id && validIds.has(id) && !usedIds.has(id)) {
                newOrder[i] = id;
                usedIds.add(id);
            }
        }

        // 2. 主将がオーダー未配置かつ大将(4)が空いている場合のみ大将へ配置（勝ち抜き戦等で副将以下・控えに配置された結果は尊重）
        if (captainId && !usedIds.has(captainId) && newOrder[4] === null) {
            newOrder[4] = captainId;
            usedIds.add(captainId);
        }

        // 3. 空きスロット（欠員枠）がある場合、未配置の部員を戦力順に副将(3)→中堅(2)→次鋒(1)→先鋒(0)の順で配置
        const slotPriority = [4, 3, 2, 1, 0]; // 大将, 副将, 中堅, 次鋒, 先鋒
        const unassignedMembers = ClubState.members
            .filter((m) => !usedIds.has(m.id))
            .sort((a, b) => {
                const diff = getMemberCombatPower(b) - getMemberCombatPower(a);
                if (Math.abs(diff) > 0.001) return diff;
                if (b.grade !== a.grade) return b.grade - a.grade;
                return (a.id || '').localeCompare(b.id || '');
            });

        slotPriority.forEach((slotIdx) => {
            if (newOrder[slotIdx] === null && unassignedMembers.length > 0) {
                const nextMember = unassignedMembers.shift();
                newOrder[slotIdx] = nextMember.id;
                usedIds.add(nextMember.id);
            }
        });

        // ※ 5名に満たない場合でも配列長は5を維持し、欠員枠は null のままとする
        ClubState.order = newOrder;
        cleanupIndividualEntryIds();
    }

    // 新1年生が入部したときは、先鋒、次鋒、中堅の順で割り当てる
    function assignFreshmenToOrder(recruitMembers) {
        if (!recruitMembers || !recruitMembers.length) {
            sanitizeOrder();
            return;
        }

        const captain = ClubState.members.find((m) => m.isPlayer);
        const captainId = captain ? captain.id : null;

        // 新1年生以外の既存部員（上級生）
        const seniorMembers = ClubState.members.filter((m) => !recruitMembers.some((r) => r.id === m.id) && m.id !== captainId);

        // 既存オーダー順を可能な限り維持した上級生IDリスト
        const remainingSeniorIds = [];
        ClubState.order.forEach((id) => {
            if (id !== captainId && seniorMembers.some((m) => m.id === id)) {
                remainingSeniorIds.push(id);
            }
        });
        seniorMembers.forEach((m) => {
            if (!remainingSeniorIds.includes(m.id)) {
                remainingSeniorIds.push(m.id);
            }
        });

        // 5人枠のオーダー [先鋒, 次鋒, 中堅, 副将, 大将]
        const newOrder = [null, null, null, null, null];

        // 1. 新1年生を先鋒(0)、次鋒(1)、中堅(2)の順で割り当てる
        const freshmanSlots = [0, 1, 2];
        recruitMembers.forEach((recruit, idx) => {
            if (idx < freshmanSlots.length) {
                newOrder[freshmanSlots[idx]] = recruit.id;
            }
        });

        // 2. 主将を大将(4)に割り当てる
        if (captainId) {
            newOrder[4] = captainId;
        }

        // 3. 空いているスロット（副将枠や新入生が3人未満の枠）を上級生で埋める
        for (let slot = 0; slot < 5; slot++) {
            if (!newOrder[slot] && remainingSeniorIds.length > 0) {
                newOrder[slot] = remainingSeniorIds.shift();
            }
        }

        // 4. それでも枠が空いていれば、4人目以降の新入生や未配置部員で埋める
        ClubState.members.forEach((m) => {
            const emptyIdx = newOrder.indexOf(null);
            if (emptyIdx !== -1 && !newOrder.includes(m.id)) {
                newOrder[emptyIdx] = m.id;
            }
        });

        ClubState.order = newOrder.filter(Boolean);
        sanitizeOrder();
    }

    // 部員の総合戦力を算出（カードの表示戦力と一致）
    function getMemberCombatPower(m) {
        if (!m) return 0;
        const skillSum = ((m.skills && m.skills.men) || 0) +
                         ((m.skills && m.skills.kote) || 0) +
                         ((m.skills && m.skills.do) || 0) +
                         ((m.skills && m.skills.tsuki) || 0);
        return (m.str || 0) + (m.agi || 0) + (m.spi || 0) + skillSum * 0.4;
    }

    // トーナメント勝ち上がり時（試合間インターバル）の選手ごとのランダム疲労回復量（8〜18%）
    function rollRoundIntervalRecovery() {
        return 8 + Math.floor(Math.random() * 11);
    }

    // 疲労度を考慮した試合中実効最大HP（四捨五入、最低1保証）
    // 例: 体力8で疲労度13%の場合 -> 8 * (1 - 0.13) = 6.96 -> 四捨五入で 7
    function getEffectiveMaxHealth(m) {
        if (!m) return 6;
        const baseHp = m.maxHealth || m.hp || 6;
        const fatigue = Math.min(100, Math.max(0, m.fatigue || 0));
        return Math.max(1, Math.round(baseHp * (1 - fatigue / 100)));
    }

    // インターハイ個人戦出場権を持つ部員か判定
    function isInterhighQualified(memberId) {
        if (!ClubState.qualifiedForInterhigh) return false;
        if (!Array.isArray(ClubState.interhighQualifiedMemberIds)) return false;
        return ClubState.interhighQualifiedMemberIds.includes(memberId);
    }

    // 控え部員一覧を戦力順（降順）で取得
    function getBenchMembers() {
        const orderIdSet = new Set(ClubState.order.filter(Boolean));
        return ClubState.members
            .filter((m) => !orderIdSet.has(m.id))
            .sort((a, b) => {
                const diff = getMemberCombatPower(b) - getMemberCombatPower(a);
                if (Math.abs(diff) > 0.001) return diff;
                if (b.grade !== a.grade) return b.grade - a.grade;
                return (a.id || '').localeCompare(b.id || '');
            });
    }

    // 主将交代時：大将〜先鋒の割り当てを戦力順で自動設定
    function assignOrderByCombatPower(captainId) {
        if (!ClubState.members || ClubState.members.length === 0) return;

        // 正規部員と助っ人部員
        const regularMembers = ClubState.members.filter((m) => !m.isClubDual);
        const dualMembers = ClubState.members.filter((m) => m.isClubDual);

        // 戦力降順ソート関数（同点時は学年、IDで安定化）
        const sortByPowerDesc = (list) => {
            return [...list].sort((a, b) => {
                const diff = getMemberCombatPower(b) - getMemberCombatPower(a);
                if (Math.abs(diff) > 0.001) return diff;
                if (b.grade !== a.grade) return b.grade - a.grade;
                return (a.id || '').localeCompare(b.id || '');
            });
        };

        const sortedRegulars = sortByPowerDesc(regularMembers);
        const sortedDuals = sortByPowerDesc(dualMembers);

        // 新主将
        const captain = ClubState.members.find((m) => m.id === captainId) || ClubState.members.find((m) => m.isPlayer);

        // オーダー候補（最大5名）の選出：正規部員優先、部員不足時は助っ人から補充
        let selected = [];
        if (sortedRegulars.length >= 5) {
            selected = sortedRegulars.slice(0, 5);
        } else {
            selected = [...sortedRegulars];
            const needed = 5 - selected.length;
            selected.push(...sortedDuals.slice(0, needed));
        }

        // 新主将は必ずオーダーに含める（プレイヤーとして試合出場を保証）
        if (captain && !selected.some((m) => m.id === captain.id)) {
            if (selected.length < 5) {
                selected.push(captain);
            } else {
                selected[selected.length - 1] = captain;
            }
        }

        // 選出メンバーを戦力順（降順：1位〜5位）にソート
        const sortedSelected = sortByPowerDesc(selected);

        // 大将〜先鋒の割り当て（大将に主将、残りを戦力順に副将、中堅、次鋒、先鋒へ配置）
        const newOrder = [null, null, null, null, captain ? captain.id : null];
        const nonCaptains = sortedSelected.filter(m => !captain || m.id !== captain.id);
        const slotPriority = [3, 2, 1, 0]; // 副将, 中堅, 次鋒, 先鋒
        nonCaptains.forEach((m, idx) => {
            if (idx < slotPriority.length) {
                newOrder[slotPriority[idx]] = m.id;
            }
        });

        ClubState.order = newOrder;
        sanitizeOrder();
    }

    // 互換性保持用エイリアス
    const assignCaptainToTaisho = assignOrderByCombatPower;

    // ───────────────────────────────────────────
    // パラメータUP効果音再生ヘルパー
    // ───────────────────────────────────────────
    function playStatUpSound() {
        if (typeof window !== 'undefined' && typeof window.playSound === 'function') {
            window.playSound('stat_up');
            return;
        }
        try {
            const AudioCtor = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtor) return;
            const sfxVol = (typeof window !== 'undefined' && window.KendoBGM && typeof window.KendoBGM.getSoundVolume === 'function')
                ? window.KendoBGM.getSoundVolume()
                : 0.65;
            if (sfxVol <= 0.001) return; // ミュート時は再生スキップ

            const ctx = window._kendoAudioCtx || (window._kendoAudioCtx = new AudioCtor());
            if (ctx.state === 'suspended') ctx.resume();
            const now = ctx.currentTime;
            const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51];
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator();
                const noteGain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(freq, now + idx * 0.05);
                noteGain.gain.setValueAtTime(0.0001, now + idx * 0.05);
                noteGain.gain.exponentialRampToValueAtTime(0.20 * sfxVol, now + idx * 0.05 + 0.015);
                noteGain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.05 + 0.28);
                osc.connect(noteGain);
                noteGain.connect(ctx.destination);
                osc.start(now + idx * 0.05);
                osc.stop(now + idx * 0.05 + 0.3);
            });
        } catch (e) {}
    }

    // ───────────────────────────────────────────
    // 特訓ペア設定 ('special:<memberId>') から相手IDを取得するヘルパー
    function getSpecialPartnerId(practiceId) {
        if (typeof practiceId === 'string' && practiceId.startsWith('special:')) {
            return practiceId.slice('special:'.length) || null;
        }
        return null;
    }

    // 引退や不整合で片方向になった特訓ペア設定を安全に修復
    function sanitizeSpecialPracticePairs() {
        const members = ClubState.members || [];
        const byId = new Map(members.map((m) => [m.id, m]));
        members.forEach((m) => {
            const partnerId = getSpecialPartnerId(m.assignedPractice);
            if (!partnerId) return;
            const partner = byId.get(partnerId);
            if (!partner || partner.id === m.id || getSpecialPartnerId(partner.assignedPractice) !== m.id) {
                m.assignedPractice = 'suburi';
            }
        });
    }

    // 疲労自動休養（オートレスト）＆ 手動休養後の自動復帰ヘルパー
    const AUTO_REST_RETURN_THRESHOLD = 20;

    function shouldAutoRest(member) {
        const th = Number(ClubState.autoRestThreshold) || 0;
        if (th <= 0 || !member) return false;
        return (member.fatigue || 0) >= th;
    }

    function isRestorablePracticeId(practiceId) {
        if (!practiceId || practiceId === 'rest' || getSpecialPartnerId(practiceId)) return false;
        return PRACTICE_MENUS.some((p) => p.id === practiceId);
    }

    function assignMemberRestWithReturn(member) {
        if (!member) return;
        if (isRestorablePracticeId(member.assignedPractice)) {
            member.restReturnPractice = member.assignedPractice;
        } else if (member.assignedPractice !== 'rest') {
            member.restReturnPractice = null;
        }
        member.assignedPractice = 'rest';
    }

    function getPracticeShortLabel(practiceId) {
        const menu = PRACTICE_MENUS.find((p) => p.id === practiceId);
        if (!menu) return '素振り・面打ち';
        return `${menu.icon} ${menu.name}`;
    }

    function buildMemberPracticeNoticeHtml(member) {
        if (!member) return '';
        const cur = member.assignedPractice || 'suburi';
        const th = Number(ClubState.autoRestThreshold) || 0;
        if (cur !== 'rest' && shouldAutoRest(member)) {
            return `<div class="auto-rest-notice-pill" title="疲労度が自動休養しきい値(${th}%)以上のため、担当稽古を保持したまま今週は自動で休養します">🍵 今週は自動休養（疲労${member.fatigue || 0}% ≥ ${th}%）</div>`;
        }
        if (cur === 'rest' && isRestorablePracticeId(member.restReturnPractice)) {
            const label = getPracticeShortLabel(member.restReturnPractice);
            return `<div class="rest-return-notice-pill" title="疲労度が${AUTO_REST_RETURN_THRESHOLD}%以下になると自動で元の稽古メニューへ復帰します">↩️ 疲労${AUTO_REST_RETURN_THRESHOLD}%以下で【${escapeHtml(label)}】へ復帰</div>`;
        }
        return '';
    }

    // 部員各自の個別設定練習を一斉適用（相互特訓ペア・自動休養・休養後自動復帰に対応）
    // ───────────────────────────────────────────
    function applyAssignedPracticesForMembers(membersList) {
        if (!membersList || membersList.length === 0) {
            return { hadExhaustedMember: false, specialPairLogs: [], autoRestNames: [], returnedLogs: [] };
        }
        let hadExhaustedMember = false;
        const specialPairLogs = [];
        const autoRestNames = [];
        const returnedLogs = [];
        const memberMap = new Map(membersList.map((m) => [m.id, m]));
        const processedIds = new Set();

        // 1. 有効な相互特訓ペア (A <-> B) を一斉に実行（どちらかが自動休養対象の場合は今週のみ特訓見送り）
        membersList.forEach((mA) => {
            if (processedIds.has(mA.id)) return;
            const partnerId = getSpecialPartnerId(mA.assignedPractice);
            if (!partnerId) return;
            const mB = memberMap.get(partnerId);
            if (!mB || mB.id === mA.id || processedIds.has(mB.id)) return;
            if (getSpecialPartnerId(mB.assignedPractice) !== mA.id) return;

            if (shouldAutoRest(mA) || shouldAutoRest(mB)) {
                return; // 通常稽古フェーズへ流す（疲労者は自動休養、相手は今週のみ通常稽古）
            }

            processedIds.add(mA.id);
            processedIds.add(mB.id);

            if ((mA.fatigue || 0) >= 100 || (mB.fatigue || 0) >= 100) {
                hadExhaustedMember = true;
            }

            const aPower = (typeof getMemberCombatPower === 'function') ? getMemberCombatPower(mA) : 100;
            const bPower = (typeof getMemberCombatPower === 'function') ? getMemberCombatPower(mB) : 100;
            const aFinal = aPower * Math.max(0.6, 1.0 - (((mA.fatigue || 0) / 100) * 0.35));
            const bFinal = bPower * Math.max(0.6, 1.0 - (((mB.fatigue || 0) / 100) * 0.35));
            const aWinRate = Math.min(0.92, Math.max(0.12, aFinal / Math.max(1, aFinal + bFinal)));
            const roll = Math.random();
            const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
            const aPool = ['面', '面', '小手', '胴'];
            if ((mA.skills?.tsuki || 0) >= 12) aPool.push('突き');
            const bPool = ['面', '小手', '小手', '胴'];
            if ((mB.skills?.tsuki || 0) >= 12) bPool.push('突き');

            const isAWin = roll < aWinRate;
            const isBWin = !isAWin && roll > aWinRate + 0.15;
            const winningMove = isAWin ? pick(aPool) : (isBWin ? pick(bPool) : '面');

            const aGrowth = applyBoutGrowth(mA, {
                hits: isAWin ? (Math.random() < 0.35 ? 2 : 1) : 0,
                blocks: Math.random() < 0.6 ? 2 : 1,
                rounds: 4,
                winningMove: isAWin ? winningMove : null,
                pushWins: Math.random() < 0.5 ? 1 : 0,
            });
            const bGrowth = applyBoutGrowth(mB, {
                hits: isBWin ? (Math.random() < 0.35 ? 2 : 1) : 0,
                blocks: Math.random() < 0.6 ? 2 : 1,
                rounds: 4,
                winningMove: isBWin ? winningMove : null,
                pushWins: 0,
            });

            const { gainsA, gainsB } = applyMutualSpecialTrainingBonus(mA, mB);
            const fmt = (g, mut) => {
                const base = (g && g.gainsText && g.gainsText !== '成長なし') ? [g.gainsText] : [];
                const all = [...base, ...mut];
                return all.length > 0 ? all.join(', ') : '維持';
            };
            specialPairLogs.push(`🤝【特訓:${mA.name}⚔️${mB.name}】${mA.name}(${fmt(aGrowth, gainsA)}) / ${mB.name}(${fmt(bGrowth, gainsB)})`);
        });

        // 2. 通常稽古メンバーへ各自のメニューを適用（自動休養＆手動休養後の自動復帰対応）
        membersList.forEach((m) => {
            if (processedIds.has(m.id)) return;
            const rawId = m.assignedPractice || 'suburi';
            const isAutoResting = (rawId !== 'rest') && shouldAutoRest(m);
            const pId = isAutoResting ? 'rest' : (getSpecialPartnerId(rawId) ? 'suburi' : rawId);
            const pMenu = PRACTICE_MENUS.find((p) => p.id === pId) || PRACTICE_MENUS[0];
            if ((m.fatigue || 0) >= 100 && pMenu.fatigueCost > 0) {
                hadExhaustedMember = true;
            }
            pMenu.apply(m);
            m.fatigue = Math.min(100, Math.max(0, (m.fatigue || 0) + pMenu.fatigueCost));
            if (m.fatigue >= 80 && Math.random() < 0.6) dropCondition(m);
            else if (m.fatigue === 0 && Math.random() < 0.3) improveCondition(m);

            if (isAutoResting) {
                autoRestNames.push(m.name);
            } else if (m.assignedPractice === 'rest' && isRestorablePracticeId(m.restReturnPractice) && m.fatigue <= AUTO_REST_RETURN_THRESHOLD) {
                const nextPractice = m.restReturnPractice;
                m.assignedPractice = nextPractice;
                m.restReturnPractice = null;
                const nextMenu = PRACTICE_MENUS.find((p) => p.id === nextPractice);
                returnedLogs.push(`${m.name}→${nextMenu ? nextMenu.name : nextPractice}`);
            }
        });
        return { hadExhaustedMember, specialPairLogs, autoRestNames, returnedLogs };
    }

    // ───────────────────────────────────────────
    // 練習実行
    // ───────────────────────────────────────────
    function applyPracticeLogic(menuId, targetMemberId) {
        const isSpecial = menuId === 'special';
        const isIndividual = menuId === 'individual';
        const menu = (isSpecial || isIndividual) ? null : PRACTICE_MENUS.find((m) => m.id === menuId);
        if (!menu && !isSpecial && !isIndividual) return;

        // 実行前の部員全体ステータス合計および得意技解放状況を計測
        const checkUnlocked = (m) => {
            const techId = m.specialTechnique || 'hien_men';
            const tech = getSpecialTechniqueData(techId) || { reqStat: 'men', reqVal: 38 };
            return ((m.skills && m.skills[tech.reqStat]) || 0) >= tech.reqVal;
        };
        const prevUnlockedMap = new Map();
        ClubState.members.forEach((m) => {
            prevUnlockedMap.set(m.id, checkUnlocked(m));
        });

        const getTeamStatSum = () => {
            let sum = 0;
            ClubState.members.forEach((m) => {
                sum += (m.str || 0) + (m.agi || 0) + (m.spi || 0) + (m.maxHealth || 0);
                if (m.skills) {
                    sum += (m.skills.men || 0) + (m.skills.kote || 0) + (m.skills.do || 0) + (m.skills.tsuki || 0);
                }
            });
            return sum;
        };
        const prevStatSum = getTeamStatSum();

        let logEntry = '';
        if (isSpecial) {
            const target = ClubState.members.find((m) => m.id === targetMemberId);
            const player = ClubState.members.find((m) => m.isPlayer);
            if (target && player) {
                ClubState.selectedSpecialTargetId = targetMemberId;
                const isTargetExhausted = (target.fatigue || 0) >= 100;
                const isPlayerExhausted = (player.fatigue || 0) >= 100;

                // 各部員の隠し成長率（通常: 80〜120%、助っ人: 50%）および才能限界値・疲労度に応じてgrowStatで計算
                const baseGain = 2;
                growStat(target, 'base', 'str', baseGain);
                growStat(target, 'base', 'agi', baseGain);
                growStat(target, 'base', 'spi', baseGain);
                growStat(target, 'skill', 'men', baseGain);
                growStat(target, 'skill', 'kote', baseGain);
                growStat(target, 'skill', 'do', baseGain);
                growStat(target, 'skill', 'tsuki', baseGain);
                target.fatigue = Math.min(100, Math.max(0, (target.fatigue || 0) + 18));
                improveCondition(target);

                growStat(player, 'base', 'str', 1);
                growStat(player, 'base', 'spi', 2);
                player.fatigue = Math.min(100, Math.max(0, (player.fatigue || 0) + 16));

                // 特別指導時も、指導対象と主将以外の他部員は各自の個別練習を実行！
                const otherMembers = ClubState.members.filter((m) => m.id !== target.id && m.id !== player.id);
                applyAssignedPracticesForMembers(otherMembers);

                const dualText = target.isClubDual ? `（${target.originalClub}掛け持ち）` : '';
                const exhaustWarn = (isTargetExhausted || isPlayerExhausted) ? ' ⚠️過度の疲労により能力が低下する過酷な稽古となりました！' : '';
                const othersText = otherMembers.length > 0 ? `（他部員${otherMembers.length}名も各自の稽古を実行）` : '';
                logEntry = `【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】主将が${target.name}へマンツーマン特別指導を実施！${target.name}の全能力を鍛え上げました！${dualText}${othersText}${exhaustWarn}`;
            }
        } else if (isIndividual) {
            const { hadExhaustedMember, specialPairLogs, autoRestNames, returnedLogs } = applyAssignedPracticesForMembers(ClubState.members);
            const exhaustWarn = hadExhaustedMember ? ' ⚠️過度の疲労（100%）を抱えた部員の能力が低下しました！' : '';
            const pairSummary = (specialPairLogs && specialPairLogs.length > 0) ? ` ${specialPairLogs.join(' ')}` : '';
            const autoRestSummary = (autoRestNames && autoRestNames.length > 0) ? ` 🍵自動休養: ${autoRestNames.join('・')}` : '';
            const returnSummary = (returnedLogs && returnedLogs.length > 0) ? ` ↩️休養復帰: ${returnedLogs.join(' / ')}` : '';
            logEntry = `【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】各自の個別稽古を一斉実施！それぞれの課題に取り組み心技体を鍛えました。${pairSummary}${autoRestSummary}${returnSummary}${exhaustWarn}`;
        } else {
            // 全体稽古メニューが選択された場合は、全員の個別稽古設定を同期した上で一斉適用
            ClubState.members.forEach((m) => {
                m.assignedPractice = menuId;
            });
            const { hadExhaustedMember } = applyAssignedPracticesForMembers(ClubState.members);
            const exhaustWarn = hadExhaustedMember ? ' ⚠️過度の疲労（100%）を抱えた部員の能力が低下しました！' : '';
            logEntry = `【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】全体稽古【${menu.name}】を実施！心技体を鍛えました。${exhaustWarn}`;
        }

        // 稽古による得意技の開眼・覚醒判定
        const newlyUnlocked = [];
        ClubState.members.forEach((m) => {
            if (!prevUnlockedMap.get(m.id) && checkUnlocked(m)) {
                const techId = m.specialTechnique || 'hien_men';
                const tech = getSpecialTechniqueData(techId) || { name: '飛燕二段面' };
                newlyUnlocked.push(`✨【${m.name}】が得意技【${tech.name}】を開眼・覚醒！`);
            }
        });
        if (newlyUnlocked.length > 0) {
            logEntry += ' ' + newlyUnlocked.join(' ');
        }

        // パラメータがUPしていれば、爽やかなステータスUP効果音を再生！
        const postStatSum = getTeamStatSum();
        if (postStatSum > prevStatSum) {
            playStatUpSound();
        }

        ClubState.activityLog.unshift(logEntry);

        // 大会直後などで保留されていた新年度進級＆新入部員歓迎セレモニーがあれば表示
        if (ClubState.pendingNewSchoolYear) {
            ClubState.pendingNewSchoolYear = false;
            executeNewSchoolYear();
            return;
        }

        // 大会直後などで保留されていた高校生イベントがあれば、練習メニュー終了後に表示
        if (ClubState.pendingEventData) {
            ClubState.currentEventData = ClubState.pendingEventData;
            ClubState.pendingEventData = null;
            ClubState.advanceWeekOnEventComplete = true; // 練習実行後に保留イベントを開いたため、イベント完了時に週を進める
            ClubState.viewPhase = 'event_scene';
            saveClubData();
            renderClubUI();
            return;
        }

        advanceCalendarWeek();
    }

    function executePractice(menuId, targetMemberId = null, instant = false) {
        if (ClubState.isPracticeExecuting) return;

        if (instant) {
            applyPracticeLogic(menuId, targetMemberId);
            ClubState.isPracticeExecuting = false;
            ClubState.executingPracticeMotion = null;
            ClubState.selectedPracticeMenu = null;
            ClubState.isRestPosture = (menuId === 'rest');
            ClubState.specialPracticeAttacks = null;
            updateAllMemberMotionBadges();
            return;
        }

        ClubState.isPracticeExecuting = true;
        ClubState.executingPracticeMotion = menuId;
        ClubState.practiceExecutionStartTime = (typeof window !== 'undefined' && window.performance && window.performance.now) ? window.performance.now() : Date.now();
        ClubState.practiceCompleted1Cycle = false;

        // 休養以外の練習が実行されたら納刀待機を解除して得意構えからの稽古へ
        if (menuId !== 'rest') {
            ClubState.isRestPosture = false;
        }

        // 主将マンツーマン特別指導時：主将と指名部員のみにランダムで試合中と同等の攻撃アニメーション（面・小手・胴・突き）を選定
        if (menuId === 'special') {
            const sel = document.getElementById('selSpecialTarget');
            const target = targetMemberId || (sel && sel.value) || ClubState.selectedSpecialTargetId;
            ClubState.selectedSpecialTargetId = target;

            const ATTACKS = ['men', 'kote', 'do', 'tsuki'];
            const getRandomAtk = () => ATTACKS[Math.floor(Math.random() * ATTACKS.length)];
            // 3秒間の間にダイナミックに打ち込む2段ランダム攻撃シーケンス（前半・後半）
            ClubState.specialPracticeAttacks = {
                captain: [getRandomAtk(), getRandomAtk()],
                target: [getRandomAtk(), getRandomAtk()],
            };
        } else {
            ClubState.specialPracticeAttacks = null;
        }

        // 部員カードのバッジを即座に更新
        updateAllMemberMotionBadges();

        // 実行中のボタン無効化・パルス演出
        const btnGroup = document.querySelectorAll('.btn-practice, .btn-special-practice, .btn-quick-practice, .btn-quick-tourney');
        btnGroup.forEach((b) => b.classList.add('is-executing'));

        // 3秒間（3000ms）、得意な構えから現在のアニメーションを動かし、その後各自の得意構え待機に戻す
        setTimeout(() => {
            ClubState.isPracticeExecuting = false;
            ClubState.executingPracticeMotion = null;
            ClubState.selectedPracticeMenu = null;
            ClubState.specialPracticeAttacks = null;
            ClubState.isRestPosture = false;

            applyPracticeLogic(menuId, targetMemberId);
            updateAllMemberMotionBadges();
        }, 3000);
    }

    // ───────────────────────────────────────────
    // トーナメント生成エンジン
    // ───────────────────────────────────────────
    function getRandomSpecialTechnique(stance = 'chudan') {
        const pool = stance === 'jodan'
            ? ['gouriki_men', 'hien_men', 'tenkou_men']
            : (stance === 'waki'
                ? ['hayate_do', 'gen_do', 'dengeki_kote']
                : ['hien_men', 'dengeki_kote', 'shiden_tsuki', 'hayate_do', 'tensho_tsuki']);
        return getRandomItem(pool);
    }

    // 敵選手の個性アーキタイプ（強み・弱みの凹凸と得意技）
    const OPPONENT_ARCHETYPES = [
        {
            id: 'power',
            typeName: '剛腕パワー型',
            prefStance: ['jodan', 'jodan', 'chudan'],
            hpBonus: 1,
            bias: { str: 14, agi: -10, spi: 2, men: 13, kote: -3, do: 0, tsuki: -8 },
            specialTech: 'gouriki_men',
            title: '剛腕の上段'
        },
        {
            id: 'speed',
            typeName: '韋駄天スピード型',
            prefStance: ['chudan', 'chudan'],
            hpBonus: 0,
            bias: { str: -9, agi: 16, spi: 1, men: 1, kote: 14, do: -3, tsuki: 3 },
            specialTech: 'dengeki_kote',
            title: '疾風の小手使い'
        },
        {
            id: 'spirit',
            typeName: '不動心気魄型',
            prefStance: ['chudan', 'waki'],
            hpBonus: 1,
            bias: { str: 2, agi: -8, spi: 16, men: 0, kote: 1, do: 13, tsuki: 0 },
            specialTech: 'shiden_tsuki',
            title: '不抜の守護神'
        },
        {
            id: 'tsuki',
            typeName: '電光石火・突き技巧型',
            prefStance: ['chudan', 'chudan'],
            hpBonus: 0,
            bias: { str: 1, agi: 8, spi: 3, men: -6, kote: 2, do: -6, tsuki: 16 },
            specialTech: 'tensho_tsuki',
            title: '閃光の連撃手'
        },
        {
            id: 'counter',
            typeName: '後の先カウンター型',
            prefStance: ['waki', 'waki', 'chudan'],
            hpBonus: 0,
            bias: { str: -2, agi: 4, spi: 8, men: -9, kote: 3, do: 15, tsuki: 1 },
            specialTech: 'hayate_do',
            title: '後の先を極めし者'
        },
        {
            id: 'allround',
            typeName: '万能バランス型',
            prefStance: ['chudan', 'chudan'],
            hpBonus: 0,
            bias: { str: 3, agi: 3, spi: 3, men: 3, kote: 3, do: 3, tsuki: 2 },
            specialTech: 'hien_men',
            title: '名門の切り札'
        }
    ];

    // ───────────────────────────────────────────
    // 他校（計53校：自県7校＋他46都道府県代表46校）永続管理・育成・世代交代エンジン
    // ───────────────────────────────────────────
    let rivalMemberSeq = 1;

    const RIVAL_REQ_STAT_MAP = {
        hien_men: 'men', gouriki_men: 'men', tenkou_men: 'men',
        dengeki_kote: 'kote', kasumi_kote: 'kote',
        hayate_do: 'do', gen_do: 'do',
        shiden_tsuki: 'tsuki', tensho_tsuki: 'tsuki'
    };

    // 年度内経過週数を算出（4月1週 = 0 ... 翌年3月4週 = 47）
    function getElapsedSchoolWeeks(month, week) {
        const m = typeof month === 'number' ? month : 4;
        const w = typeof week === 'number' ? week : 1;
        const schoolMonthOffset = (m >= 4) ? (m - 4) : (m + 8); // 4月=0 .. 3月=11
        return Math.max(0, Math.min(47, schoolMonthOffset * 4 + (w - 1)));
    }

    // 9月1週以降（3年生引退後）かどうかを判定
    function isAfterSeniorRetirement(month, week) {
        const m = typeof month === 'number' ? month : 4;
        const w = typeof week === 'number' ? week : 1;
        return (m >= 9 || m <= 3) && !(m === 4 && w === 1);
    }

    // 全校フラット確率で素質区分を決定（天才6%・秀才22%・標準72%）
    function rollRivalTalentTier() {
        const r = Math.random();
        if (r < 0.06) return 'prodigy';
        if (r < 0.28) return 'elite';
        return 'normal';
    }

    // 他校選手の生成（全校フラット条件：素質・アーキタイプはランダム、学年相応の週数分を育成）
    function createRivalMember(school, grade = 1, initialWeeksTrained = 0) {
        const arch = getRandomItem(OPPONENT_ARCHETYPES);
        const talentTier = rollRivalTalentTier();
        const stance = getRandomItem(arch.prefStance);
        const specialTech = arch.specialTech;
        const favTechStat = RIVAL_REQ_STAT_MAP[specialTech] || 'men';

        const surname = getRandomItem(SURNAMES);
        const firstname = getRandomItem(FIRSTNAMES);
        const fullName = `${surname} ${firstname}`;

        // 素質区分に応じた初期値・成長率・体力上限（才能限界はべき乗分布で50〜99を各項目独立抽選）
        let initStatBase, initSkillBase, rateMin, rateMax, hpInit, hpCap;
        if (talentTier === 'prodigy') {
            initStatBase = 21;
            initSkillBase = 19;
            rateMin = 1.22; rateMax = 1.52;
            hpInit = 3 + Math.floor(Math.random() * 2); // 3-4
            hpCap = 8 + (arch.hpBonus > 0 ? 1 : (Math.random() < 0.45 ? 1 : 0)); // 8-9
        } else if (talentTier === 'elite') {
            initStatBase = 16;
            initSkillBase = 14;
            rateMin = 0.98; rateMax = 1.26;
            hpInit = 2 + Math.floor(Math.random() * 2); // 2-3
            hpCap = 6 + (arch.hpBonus > 0 ? 2 : (Math.random() < 0.5 ? 2 : 1)); // 7-8
        } else {
            initStatBase = 12;
            initSkillBase = 10;
            rateMin = 0.74; rateMax = 1.06;
            hpInit = 2 + Math.floor(Math.random() * 2); // 2-3
            hpCap = 5 + (arch.hpBonus > 0 ? 2 : (Math.random() < 0.4 ? 2 : 1)); // 6-7
        }

        const randRange = (min, max) => min + Math.random() * (max - min);
        const b = arch.bias;
        const makeRate = (biasVal) => {
            const raw = randRange(rateMin, rateMax) + (biasVal * 0.015);
            return Math.round(Math.min(1.65, Math.max(0.50, raw)) * 100) / 100;
        };

        const flatCaps = buildPowerLawTalentCaps({
            archId: arch.id,
            favTechStat: favTechStat,
            talentTier: talentTier,
            isPlayer: false,
            isClubDual: false,
        });
        const talentCaps = {
            str: flatCaps.str,
            agi: flatCaps.agi,
            spi: flatCaps.spi,
            men: flatCaps.men,
            kote: flatCaps.kote,
            do: flatCaps.do,
            tsuki: flatCaps.tsuki,
            hp: Math.min(9, Math.max(5, hpCap)),
        };

        const growthRates = {
            str: makeRate(b.str),
            agi: makeRate(b.agi),
            spi: makeRate(b.spi),
            men: makeRate(b.men),
            kote: makeRate(b.kote),
            do: makeRate(b.do),
            tsuki: makeRate(b.tsuki),
        };
        growthRates[favTechStat] = Math.min(1.65, Math.round((growthRates[favTechStat] + 0.14) * 100) / 100);

        const clampInit = (v) => Math.min(40, Math.max(5, Math.round(v)));
        const member = {
            id: `rm_${Date.now().toString(36)}_${rivalMemberSeq++}_${Math.floor(Math.random() * 1000)}`,
            name: fullName,
            surname: surname,
            schoolId: school.id,
            schoolName: school.schoolName,
            pref: school.pref,
            grade: grade,
            archetypeId: arch.id,
            archetypeName: arch.typeName,
            talentTier: talentTier,
            talentCaps: talentCaps,
            growthRates: growthRates,
            maxHealth: Math.min(9, Math.max(2, hpInit)),
            str: clampInit(initStatBase + b.str * 0.35 + Math.random() * 4),
            agi: clampInit(initStatBase + b.agi * 0.35 + Math.random() * 4),
            spi: clampInit(initStatBase + b.spi * 0.35 + Math.random() * 4),
            skills: {
                men: clampInit(initSkillBase + b.men * 0.35 + Math.random() * 4),
                kote: clampInit(initSkillBase + b.kote * 0.35 + Math.random() * 4),
                do: clampInit(initSkillBase + b.do * 0.35 + Math.random() * 4),
                tsuki: clampInit(initSkillBase + b.tsuki * 0.35 + Math.random() * 4),
            },
            specialTechnique: specialTech,
            favStance: stance,
            condition: getRandomItem(['good', 'normal', 'normal', 'best']),
            fatigue: 0,
            title: arch.title || getRandomItem(FIGHTER_TITLES),
            careerHighlights: [],
        };

        if (initialWeeksTrained > 0) {
            growRivalMemberWeeks(member, initialWeeksTrained);
        }
        return member;
    }

    // 他校選手を指定週数分だけ軽量シミュレーション育成
    function growRivalMemberWeeks(member, weeks = 1) {
        if (!member || weeks <= 0) return;
        const caps = member.talentCaps || {};
        const rates = member.growthRates || {};
        const favTechStat = RIVAL_REQ_STAT_MAP[member.specialTechnique] || 'men';
        const hpCap = caps.hp || (member.talentTier === 'prodigy' ? 9 : (member.talentTier === 'elite' ? 8 : 7));

        const statKeys = ['str', 'agi', 'spi'];
        const skillKeys = ['men', 'kote', 'do', 'tsuki'];

        // 1週あたりの基礎成長量（全校フラット・素質の growthRates と talentCaps で差が出る）
        const baseGainPerWeek = 0.56;

        const applyGain = (curVal, capVal, rateVal, mult = 1.0) => {
            const capLimit = Math.min(STAT_HARD_MAX, Math.max(UNIVERSAL_STAT_FLOOR_CAP, Math.round(capVal || UNIVERSAL_STAT_FLOOR_CAP)));
            if (curVal >= capLimit) return curVal;
            const expected = baseGainPerWeek * (rateVal || 1.0) * mult * weeks;
            const whole = Math.floor(expected);
            const frac = expected - whole;
            const add = whole + (Math.random() < frac ? 1 : 0);
            return Math.min(capLimit, curVal + add);
        };

        statKeys.forEach((k) => {
            member[k] = applyGain(member[k] || 10, caps[k] || 70, rates[k] || 1.0, 1.0);
        });
        if (!member.skills) member.skills = { men: 10, kote: 10, do: 10, tsuki: 10 };
        skillKeys.forEach((k) => {
            const favMult = (k === favTechStat) ? 1.15 : 0.96;
            member.skills[k] = applyGain(member.skills[k] || 10, caps[k] || 70, rates[k] || 1.0, favMult);
        });

        // 体力（maxHealth）の成長（約14〜18週に+1程度のペース、hpCapまで）
        if ((member.maxHealth || 3) < hpCap) {
            const hpRate = member.talentTier === 'prodigy' ? 0.085 : (member.talentTier === 'elite' ? 0.068 : 0.055);
            const hpExpected = hpRate * weeks;
            const hpWhole = Math.floor(hpExpected);
            const hpAdd = hpWhole + (Math.random() < (hpExpected - hpWhole) ? 1 : 0);
            if (hpAdd > 0) {
                member.maxHealth = Math.min(hpCap, (member.maxHealth || 3) + hpAdd);
            }
        }

        // 調子の緩やかな変動 ＆ 通常週の疲労回復
        if (Math.random() < Math.min(0.35, 0.14 * weeks)) {
            const curIdx = CONDITION_KEYS.indexOf(member.condition || 'normal');
            const delta = Math.random() < 0.52 ? 1 : -1;
            const nextIdx = Math.max(0, Math.min(CONDITION_KEYS.length - 1, (curIdx >= 0 ? curIdx : 2) + delta));
            member.condition = CONDITION_KEYS[nextIdx];
        }
        member.fatigue = Math.max(0, (member.fatigue || 0) - 20 * weeks);
    }

    const SCHOOLS_PER_OTHER_PREF = 8;
    const SCHOOL_NAME_SUFFIXES = ['高校', '学園', '第一高校', '東高校', '西高校', '北高校', '南高校', '商業高校'];

    // 重複しない高校名ピッカー（65接頭辞×8接尾辞＝520通りの自然な高校名プール）
    function createUniqueSchoolNamePicker(existingNames = []) {
        const used = new Set(existingNames.filter(Boolean));
        const pool = [];
        SCHOOL_NAME_SUFFIXES.forEach((suf) => {
            const shuffledPrefixes = [...SCHOOL_PREFIXES];
            for (let i = shuffledPrefixes.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = shuffledPrefixes[i]; shuffledPrefixes[i] = shuffledPrefixes[j]; shuffledPrefixes[j] = tmp;
            }
            shuffledPrefixes.forEach((pre) => pool.push(`${pre}${suf}`));
        });
        let cursor = 0;
        return () => {
            while (cursor < pool.length) {
                const cand = pool[cursor++];
                if (!used.has(cand)) {
                    used.add(cand);
                    return cand;
                }
            }
            for (let n = 1; n < 500; n++) {
                const cand = `第${n}${getRandomItem(SCHOOL_PREFIXES)}高校`;
                if (!used.has(cand)) {
                    used.add(cand);
                    return cand;
                }
            }
            return `${getRandomItem(SCHOOL_PREFIXES)}総合高校`;
        };
    }

    function createSingleRivalSchool(id, schoolName, schoolPref, isLocal, elapsedThisYear, seniorsRetired) {
        const school = {
            id: id,
            schoolName: schoolName,
            pref: schoolPref,
            isLocal: isLocal,
            members: [],
            achievements: {
                districtWins: 0,
                nationalWins: 0,
                ihNationalWins: 0,
                bestNationalTeamRank: null,
                bestIhNationalRank: null,
            },
            history: [],
            headToHead: { teamWin: 0, teamLose: 0, teamDraw: 0, indivWin: 0, indivLose: 0 },
        };
        const cnt1 = 2 + (Math.random() < 0.5 ? 1 : 0);
        const cnt2 = 3;
        const cnt3 = seniorsRetired ? 0 : (2 + (Math.random() < 0.5 ? 1 : 0));
        for (let i = 0; i < cnt1; i++) school.members.push(createRivalMember(school, 1, elapsedThisYear));
        for (let i = 0; i < cnt2; i++) school.members.push(createRivalMember(school, 2, 48 + elapsedThisYear));
        for (let i = 0; i < cnt3; i++) school.members.push(createRivalMember(school, 3, 96 + elapsedThisYear));
        return school;
    }

    // 全375他校の初期生成（自県7校＋他46都道府県×各8校＝375他校、自校含め全47都道府県×8校＝376校）
    function initializeRivalSchools(myPref, mySchoolName, currentMonth = 4, currentWeek = 1) {
        const pref = myPref || ClubState.prefecture || '東京都';
        const pickUniqueSchoolName = createUniqueSchoolNamePicker([mySchoolName || ClubState.schoolName || '青雲高校']);
        const elapsedThisYear = getElapsedSchoolWeeks(currentMonth, currentWeek);
        const seniorsRetired = isAfterSeniorRetirement(currentMonth, currentWeek);

        const schools = [];
        // 1. 自都道府県のライバル校 7校
        for (let i = 0; i < 7; i++) {
            schools.push(createSingleRivalSchool(`rs_local_${i}`, pickUniqueSchoolName(), pref, true, elapsedThisYear, seniorsRetired));
        }
        // 2. 他46都道府県の学校 各8校（計368校）
        const otherPrefs = PREFECTURES.filter((p) => p !== pref);
        otherPrefs.forEach((otherPref, prefIdx) => {
            for (let slot = 0; slot < SCHOOLS_PER_OTHER_PREF; slot++) {
                const schoolId = slot === 0 ? `rs_nat_${prefIdx}` : `rs_nat_${prefIdx}_${slot}`;
                schools.push(createSingleRivalSchool(schoolId, pickUniqueSchoolName(), otherPref, false, elapsedThisYear, seniorsRetired));
            }
        });

        return schools;
    }

    // 未初期化なら自動生成、既存53校セーブなら既存校を維持しつつ各県8校（計375他校）へシームレス拡張
    function ensureRivalSchoolsInitialized() {
        const myPref = ClubState.prefecture || '東京都';
        if (!Array.isArray(ClubState.rivalSchools) || ClubState.rivalSchools.length === 0) {
            ClubState.rivalSchools = initializeRivalSchools(myPref, ClubState.schoolName, ClubState.month, ClubState.week);
            return;
        }
        const expectedTotal = 7 + 46 * SCHOOLS_PER_OTHER_PREF; // 375
        if (ClubState.rivalSchools.length >= expectedTotal) return;

        // 既存セーブデータの補完（既存校・選手・戦績はすべて保持し、不足校のみ追加）
        const existingNames = [ClubState.schoolName, ...ClubState.rivalSchools.map((s) => s.schoolName)];
        const existingIds = new Set(ClubState.rivalSchools.map((s) => s.id));
        const pickUniqueSchoolName = createUniqueSchoolNamePicker(existingNames);
        const elapsedThisYear = getElapsedSchoolWeeks(ClubState.month, ClubState.week);
        const seniorsRetired = isAfterSeniorRetirement(ClubState.month, ClubState.week);

        // 自県7校の補完
        let localCount = ClubState.rivalSchools.filter((s) => s.isLocal || s.pref === myPref).length;
        for (let i = 0; localCount < 7 && i < 20; i++) {
            const id = `rs_local_${i}`;
            if (!existingIds.has(id)) {
                existingIds.add(id);
                ClubState.rivalSchools.push(createSingleRivalSchool(id, pickUniqueSchoolName(), myPref, true, elapsedThisYear, seniorsRetired));
                localCount++;
            }
        }
        // 他46都道府県それぞれ8校まで補完
        const otherPrefs = PREFECTURES.filter((p) => p !== myPref);
        otherPrefs.forEach((otherPref, prefIdx) => {
            let count = ClubState.rivalSchools.filter((s) => !s.isLocal && s.pref === otherPref).length;
            for (let slot = 0; count < SCHOOLS_PER_OTHER_PREF && slot < 20; slot++) {
                const id = slot === 0 ? `rs_nat_${prefIdx}` : `rs_nat_${prefIdx}_${slot}`;
                if (!existingIds.has(id)) {
                    existingIds.add(id);
                    ClubState.rivalSchools.push(createSingleRivalSchool(id, pickUniqueSchoolName(), otherPref, false, elapsedThisYear, seniorsRetired));
                    count++;
                }
            }
        });
    }

    // ロード時の既存セーブ向けマイグレーション（才能限界値ハードキャップ＆個性化v2）
    // ・他校選手：新べき乗分布で talentCaps を再生成し、現在値が新上限を超えていればクランプしてオール99過多を解消
    // ・自校部員：新べき乗分布で talentCaps を再生成（既存育成済みの現在値は下げずに保護）
    function migrateTalentCapsToV2() {
        const baseKeys = ['str', 'agi', 'spi'];
        const skillKeys = ['men', 'kote', 'do', 'tsuki'];

        if (Array.isArray(ClubState.rivalSchools)) {
            ClubState.rivalSchools.forEach((school) => {
                (school.members || []).forEach((m) => {
                    const favTechStat = RIVAL_REQ_STAT_MAP[m.specialTechnique] || 'men';
                    const flatCaps = buildPowerLawTalentCaps({
                        archId: m.archetypeId || 'allround',
                        favTechStat: favTechStat,
                        talentTier: m.talentTier || 'normal',
                        isPlayer: false,
                        isClubDual: false,
                    });
                    const oldHpCap = (m.talentCaps && m.talentCaps.hp) || (m.talentTier === 'prodigy' ? 9 : (m.talentTier === 'elite' ? 8 : 7));
                    m.talentCaps = {
                        str: flatCaps.str,
                        agi: flatCaps.agi,
                        spi: flatCaps.spi,
                        men: flatCaps.men,
                        kote: flatCaps.kote,
                        do: flatCaps.do,
                        tsuki: flatCaps.tsuki,
                        hp: oldHpCap,
                    };
                    baseKeys.forEach((k) => {
                        if (typeof m[k] === 'number' && m[k] > m.talentCaps[k]) {
                            m[k] = m.talentCaps[k];
                        }
                    });
                    if (!m.skills) m.skills = { men: 20, kote: 20, do: 20, tsuki: 20 };
                    skillKeys.forEach((k) => {
                        if (typeof m.skills[k] === 'number' && m.skills[k] > m.talentCaps[k]) {
                            m.skills[k] = m.talentCaps[k];
                        }
                    });
                });
            });
        }

        if (Array.isArray(ClubState.members)) {
            ClubState.members.forEach((m) => {
                const arch = MEMBER_ARCHETYPES.find((a) => a.id === m.archetypeId) || null;
                const newCaps = generateTalentCaps(arch, !!m.isPlayer, !!m.isClubDual, m.talentTier || 'normal', m.originalClub || null);
                // 既存の自校部員は、プレイヤーが既に育てた現在値を下げないように保護
                baseKeys.forEach((k) => {
                    newCaps[k] = Math.min(STAT_HARD_MAX, Math.max(newCaps[k], m[k] || 0));
                });
                if (!m.skills) m.skills = { men: 10, kote: 10, do: 10, tsuki: 8 };
                skillKeys.forEach((k) => {
                    newCaps.skills[k] = Math.min(STAT_HARD_MAX, Math.max(newCaps.skills[k], m.skills[k] || 0));
                });
                m.talentCaps = newCaps;
            });
        }
    }

    // ロード時のデータ正規化（欠損プロパティの補完）
    function normalizeRivalSchoolsData() {
        if (!Array.isArray(ClubState.rivalSchools)) return;
        ClubState.rivalSchools.forEach((school) => {
            if (!school.achievements) {
                school.achievements = {
                    districtWins: 0,
                    nationalWins: 0,
                    ihNationalWins: 0,
                    bestNationalTeamRank: null,
                    bestIhNationalRank: null,
                };
            } else {
                if (school.achievements.bestNationalTeamRank === undefined) {
                    school.achievements.bestNationalTeamRank = school.achievements.nationalWins > 0 ? 'win' : null;
                }
                if (school.achievements.bestIhNationalRank === undefined) {
                    school.achievements.bestIhNationalRank = school.achievements.ihNationalWins > 0 ? 'win' : null;
                }
            }
            if (!Array.isArray(school.history)) school.history = [];
            if (!school.headToHead || typeof school.headToHead !== 'object') {
                school.headToHead = { teamWin: 0, teamLose: 0, teamDraw: 0, indivWin: 0, indivLose: 0 };
            } else {
                school.headToHead.teamWin = Number(school.headToHead.teamWin) || 0;
                school.headToHead.teamLose = Number(school.headToHead.teamLose) || 0;
                school.headToHead.teamDraw = Number(school.headToHead.teamDraw) || 0;
                school.headToHead.indivWin = Number(school.headToHead.indivWin) || 0;
                school.headToHead.indivLose = Number(school.headToHead.indivLose) || 0;
            }
            if (!Array.isArray(school.members)) school.members = [];
            school.members.forEach((m) => {
                m.schoolId = school.id;
                m.schoolName = school.schoolName;
                m.pref = school.pref;
                if (!m.surname && m.name) {
                    m.surname = String(m.name).split(' ')[0];
                }
                if (!Array.isArray(m.careerHighlights)) m.careerHighlights = [];
                if (!m.skills) m.skills = { men: 20, kote: 20, do: 20, tsuki: 20 };
            });
        });

        // 既存セーブ互換：prefectureIhChampions 登録済み（単一IDまたは[優勝ID, 準優勝ID]）の戦歴を補完
        if (ClubState.prefectureIhChampions && typeof ClubState.prefectureIhChampions === 'object') {
            Object.values(ClubState.prefectureIhChampions).forEach((entry) => {
                const ids = Array.isArray(entry) ? entry : (entry ? [entry] : []);
                ids.forEach((id, idx) => {
                    if (!id) return;
                    const rm = findRivalMemberById(id);
                    if (rm) {
                        if (!Array.isArray(rm.careerHighlights)) rm.careerHighlights = [];
                        const tag = idx === 0 ? '県個人優勝' : '県個人準優勝';
                        if (!rm.careerHighlights.some((h) => h.includes(tag))) {
                            rm.careerHighlights.unshift(`${rm.grade || 3}年 ${tag}`);
                            if (rm.careerHighlights.length > 4) rm.careerHighlights.length = 4;
                        }
                    }
                });
            });
        }
    }

    // セーブ用に軽量化（face オブジェクトは id から復元可能なため保存しない）
    function serializeRivalSchoolsForSave(schools) {
        if (!Array.isArray(schools)) return [];
        return schools.map((school) => ({
            id: school.id,
            schoolName: school.schoolName,
            pref: school.pref,
            isLocal: !!school.isLocal,
            achievements: school.achievements || { districtWins: 0, nationalWins: 0, ihNationalWins: 0 },
            history: Array.isArray(school.history) ? school.history.slice(0, 20) : [],
            headToHead: school.headToHead || { teamWin: 0, teamLose: 0, teamDraw: 0, indivWin: 0, indivLose: 0 },
            members: (school.members || []).map((m) => {
                const { face, schoolId, schoolName, pref, surname, ...rest } = m;
                return rest;
            }),
        }));
    }

    // 週次育成（全53校・全選手を1週分成長）
    function simulateRivalSchoolsWeeklyGrowth(weeks = 1) {
        if (!Array.isArray(ClubState.rivalSchools) || ClubState.rivalSchools.length === 0) return;
        ClubState.rivalSchools.forEach((school) => {
            (school.members || []).forEach((m) => {
                growRivalMemberWeeks(m, weeks);
            });
        });
    }

    // 4月1週：全53校の進級 ＆ 新1年生入部
    function advanceRivalSchoolsNewYear() {
        ensureRivalSchoolsInitialized();
        ClubState.rivalSchools.forEach((school) => {
            // 既存部員を進級（万一3年生が残っていれば卒業させる）
            school.members = (school.members || [])
                .map((m) => {
                    m.grade = (m.grade || 1) + 1;
                    m.fatigue = 0;
                    return m;
                })
                .filter((m) => m.grade <= 3);

            // 新1年生を2〜3名入部（在籍5名未満になる場合は最低5名を確保）
            let recruitCount = 2 + (Math.random() < 0.55 ? 1 : 0);
            const underClassCount = school.members.filter((m) => m.grade <= 2).length;
            if (underClassCount + recruitCount < 5) {
                recruitCount = Math.max(recruitCount, 5 - underClassCount);
            }
            for (let i = 0; i < recruitCount; i++) {
                school.members.push(createRivalMember(school, 1, 0));
            }
        });
    }

    // 9月1週：全53校の3年生引退
    function retireRivalSchoolsSeniors() {
        ensureRivalSchoolsInitialized();
        ClubState.rivalSchools.forEach((school) => {
            school.members = (school.members || []).filter((m) => (m.grade || 1) < 3);
            // 万一団体戦メンバーが5名未満なら1年生を追加して補完
            while (school.members.length < 5) {
                school.members.push(createRivalMember(school, 1, getElapsedSchoolWeeks(ClubState.month, ClubState.week)));
            }
        });
    }

    // 他校選手IDから検索
    function findRivalMemberById(id) {
        if (!id || !Array.isArray(ClubState.rivalSchools)) return null;
        for (let i = 0; i < ClubState.rivalSchools.length; i++) {
            const school = ClubState.rivalSchools[i];
            const found = (school.members || []).find((m) => m.id === id);
            if (found) return found;
        }
        return null;
    }

    // 他校選手の顔データを決定論的に取得・補完
    function ensureRivalMemberFace(member) {
        if (!member) return null;
        if (!member.face || !member.face.skin) {
            if (window.FaceGenerator) {
                member.face = window.FaceGenerator.generateFace({
                    seed: member.id || `${member.schoolName}_${member.name}`,
                    name: member.name || member.surname || ''
                });
            }
        }
        return member.face || null;
    }

    // 他校の団体戦力（上位5名の合計戦力）を算出
    function getRivalSchoolTeamPower(school, onlyUnderclassmen = false) {
        if (!school || !Array.isArray(school.members)) return 0;
        const pool = onlyUnderclassmen
            ? school.members.filter((m) => (m.grade || 1) <= 2)
            : school.members;
        const sorted = [...pool].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
        return sorted.slice(0, 5).reduce((sum, m) => sum + getMemberCombatPower(m), 0);
    }

    // 団体戦代表選手（大将〜先鋒5名）のみの合計戦力を算出（自校・他校共通）
    function getOrderTeamPowerForSchool(sc) {
        if (!sc) return 0;
        if (sc.isMyClub || sc.id === 'my_school') {
            const orderIds = Array.isArray(ClubState.order) ? ClubState.order : [];
            return orderIds
                .map((id) => (ClubState.members || []).find((m) => m.id === id))
                .filter(Boolean)
                .reduce((sum, m) => sum + getMemberCombatPower(m), 0);
        }
        const under = (sc.members || []).filter((m) => (m.grade || 1) <= 2);
        const pool = under.length >= 5 ? under : (sc.members || []);
        return [...pool]
            .sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a))
            .slice(0, 5)
            .reduce((sum, m) => sum + getMemberCombatPower(m), 0);
    }

    // 指定都道府県の現在の全国代表校を取得（地区優勝校が決まっていれば優勝校、未決定ならチーム戦力1位校）
    function getPrefectureRepresentativeSchool(pref, mySchoolEntry = null) {
        ensureRivalSchoolsInitialized();
        const isMyPref = (pref === ClubState.prefecture);
        const champId = ClubState.prefectureChampions && ClubState.prefectureChampions[pref];

        if (champId) {
            if (champId === 'my_school' && isMyPref) {
                return { school: mySchoolEntry || { id: 'my_school', schoolName: ClubState.schoolName, pref: ClubState.prefecture, isMyClub: true, members: ClubState.members || [] }, repReason: 'champion' };
            }
            const foundChamp = (ClubState.rivalSchools || []).find((s) => s.id === champId);
            if (foundChamp) {
                return { school: foundChamp, repReason: 'champion' };
            }
        }

        // まだ地区大会優勝校が決まっていない場合：その県の全校から最もチーム戦力が高い学校を暫定代表として選出
        const prefRivals = (ClubState.rivalSchools || []).filter((s) => s.pref === pref);
        const candidates = isMyPref && mySchoolEntry ? [mySchoolEntry, ...prefRivals] : prefRivals;
        if (candidates.length === 0) return { school: null, repReason: 'top_power' };
        const sorted = [...candidates].sort((a, b) => getOrderTeamPowerForSchool(b) - getOrderTeamPowerForSchool(a));
        return { school: sorted[0], repReason: 'top_power' };
    }

    // 1都道府県の8校（または7校）による地区予選トーナメントを裏シミュレーションし優勝校IDを返す
    function simulateSinglePrefDistrictTournament(pref, prefSchools) {
        if (!Array.isArray(prefSchools) || prefSchools.length === 0) return null;
        const teams = prefSchools
            .map((sc) => ({ school: sc, teamData: buildRivalTeamForTournament(sc, false) }))
            .filter((x) => x.teamData);
        if (teams.length === 0) return null;
        if (teams.length === 1) {
            recordRivalSchoolAchievement(teams[0].school.id, 'districtWins');
            recordRivalSchoolYearHistory(teams[0].school.id, 'districtResult', '優勝');
            return teams[0].school.id;
        }

        // シャッフルして8枠トーナメント（準々決勝→準決勝→決勝）を組む
        for (let i = teams.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = teams[i]; teams[i] = teams[j]; teams[j] = tmp;
        }
        teams.forEach((t) => recordRivalSchoolYearHistory(t.school.id, 'districtResult', '初戦敗退'));

        const playPair = (a, b) => {
            if (!b) return { winner: a, loser: null };
            const sim = simulateRivalTeamMatch(a.teamData, b.teamData);
            const winner = sim.winner === 'playerA' ? a : b;
            const loser = sim.winner === 'playerA' ? b : a;
            // 連戦疲労を少し反映
            winner.teamData = {
                ...winner.teamData,
                members: winner.teamData.members.map((m) => ({ ...m, fatigue: Math.min(60, (m.fatigue || 0) + 12) })),
            };
            return { winner, loser };
        };

        // 準々決勝（最大4試合 → 4校がベスト4）
        const semis = [];
        for (let i = 0; i < teams.length; i += 2) {
            const res = playPair(teams[i], teams[i + 1] || null);
            semis.push(res.winner);
        }
        semis.forEach((t) => recordRivalSchoolYearHistory(t.school.id, 'districtResult', 'ベスト4'));

        // 準決勝（2試合 → 2校が決勝）
        const finals = [];
        for (let i = 0; i < semis.length; i += 2) {
            const res = playPair(semis[i], semis[i + 1] || null);
            finals.push(res.winner);
        }

        // 決勝戦
        const finalRes = playPair(finals[0], finals[1] || null);
        const champ = finalRes.winner;
        const runnerUp = finalRes.loser;
        if (runnerUp) {
            recordRivalSchoolYearHistory(runnerUp.school.id, 'districtResult', '準優勝');
        }
        if (champ) {
            recordRivalSchoolAchievement(champ.school.id, 'districtWins');
            recordRivalSchoolYearHistory(champ.school.id, 'districtResult', '優勝');
            return champ.school.id;
        }
        return null;
    }

    // 他46都道府県（および必要時は自県）の12月地区大会（各県8校トーナメント）を一括シミュレーション
    function simulateOtherPrefecturesDistrictTournaments(includeMyPref = false) {
        ensureRivalSchoolsInitialized();
        if (!ClubState.prefectureChampions || typeof ClubState.prefectureChampions !== 'object') {
            ClubState.prefectureChampions = {};
        }
        const myPref = ClubState.prefecture;
        const alreadyRanThisYear = (ClubState.lastOtherPrefDistrictSimYear === ClubState.year);

        if (includeMyPref) {
            const localSchools = (ClubState.rivalSchools || []).filter((s) => s.pref === myPref);
            const localChampId = simulateSinglePrefDistrictTournament(myPref, localSchools);
            if (localChampId) {
                ClubState.prefectureChampions[myPref] = localChampId;
            }
        }

        if (alreadyRanThisYear) return;
        ClubState.lastOtherPrefDistrictSimYear = ClubState.year;

        const otherPrefs = PREFECTURES.filter((p) => p !== myPref);
        otherPrefs.forEach((pref) => {
            const prefSchools = (ClubState.rivalSchools || []).filter((s) => !s.isLocal && s.pref === pref);
            const champId = simulateSinglePrefDistrictTournament(pref, prefSchools);
            if (champId) {
                ClubState.prefectureChampions[pref] = champId;
            }
        });
    }

    // 他46都道府県の6月インターハイ個人予選（各県8校エースによる8名トーナメント）を一括シミュレーション
    function simulateOtherPrefecturesIhDistrict() {
        ensureRivalSchoolsInitialized();
        if (!ClubState.prefectureIhChampions || typeof ClubState.prefectureIhChampions !== 'object') {
            ClubState.prefectureIhChampions = {};
        }
        if (ClubState.lastOtherPrefIhSimYear === ClubState.year) return;
        ClubState.lastOtherPrefIhSimYear = ClubState.year;

        const otherPrefs = PREFECTURES.filter((p) => p !== ClubState.prefecture);
        otherPrefs.forEach((pref) => {
            const prefSchools = (ClubState.rivalSchools || []).filter((s) => !s.isLocal && s.pref === pref);
            const contenders = prefSchools
                .map((sc) => {
                    const sorted = [...(sc.members || [])].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
                    return sorted[0] ? { member: sorted[0], school: sc } : null;
                })
                .filter(Boolean);
            if (contenders.length === 0) return;

            for (let i = contenders.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = contenders[i]; contenders[i] = contenders[j]; contenders[j] = tmp;
            }
            const duelPair = (a, b) => {
                if (!b) return { winner: a, loser: null };
                const pA = getMemberCombatPower(a.member);
                const pB = getMemberCombatPower(b.member);
                const wA = pA * pA;
                const wB = pB * pB;
                const aWins = Math.random() < (wA / Math.max(1, wA + wB));
                return aWins ? { winner: a, loser: b } : { winner: b, loser: a };
            };

            // 8名トーナメント：準々決勝 → 準決勝 → 決勝
            let roundPool = contenders;
            let semiLosers = [];
            let runnerUp = null;
            while (roundPool.length > 1) {
                const nextPool = [];
                const isFinalRound = (roundPool.length === 2);
                const isSemiRound = (roundPool.length <= 4 && roundPool.length > 2);
                for (let i = 0; i < roundPool.length; i += 2) {
                    const res = duelPair(roundPool[i], roundPool[i + 1] || null);
                    nextPool.push(res.winner);
                    if (res.loser) {
                        if (isFinalRound) runnerUp = res.loser;
                        else if (isSemiRound) semiLosers.push(res.loser);
                    }
                }
                roundPool = nextPool;
            }
            const champ = roundPool[0] || null;
            const prefQualIds = [];
            if (champ) {
                prefQualIds.push(champ.member.id);
                recordRivalMemberHighlight(champ.member.id, `${champ.member.grade || 3}年 県個人優勝`);
                recordRivalSchoolYearHistory(champ.school.id, 'interhighDistrictResult', '優勝');
            }
            if (runnerUp) {
                prefQualIds.push(runnerUp.member.id);
                recordRivalMemberHighlight(runnerUp.member.id, `${runnerUp.member.grade || 3}年 県個人準優勝`);
                recordRivalSchoolYearHistory(runnerUp.school.id, 'interhighDistrictResult', '準優勝');
            }
            if (prefQualIds.length > 0) {
                ClubState.prefectureIhChampions[pref] = prefQualIds;
            }
            semiLosers.forEach((sl) => {
                recordRivalMemberHighlight(sl.member.id, `${sl.member.grade || 3}年 県個人ベスト4`);
                recordRivalSchoolYearHistory(sl.school.id, 'interhighDistrictResult', 'ベスト4');
            });
        });
    }

    // 他校選手の戦歴ハイライトを記録（重複防止・最大4件）
    function recordRivalMemberHighlight(memberId, text) {
        if (!memberId || !text) return;
        const m = findRivalMemberById(memberId);
        if (!m) return;
        if (!Array.isArray(m.careerHighlights)) m.careerHighlights = [];
        if (!m.careerHighlights.includes(text)) {
            m.careerHighlights.unshift(text);
            if (m.careerHighlights.length > 4) m.careerHighlights.length = 4;
        }
    }

    // 自校選手の戦歴ハイライトを記録（重複防止・最大6件）
    function recordMyClubMemberHighlight(memberId, text) {
        if (!memberId || !text) return;
        const m = (ClubState.members || []).find((item) => item.id === memberId);
        if (!m) return;
        if (!Array.isArray(m.careerHighlights)) m.careerHighlights = [];
        if (!m.careerHighlights.includes(text)) {
            m.careerHighlights.unshift(text);
            if (m.careerHighlights.length > 6) m.careerHighlights.length = 6;
        }
    }

    // 大会終了時に自校出場選手の大会成績を careerHighlights へ記録
    function recordTournamentMyClubHighlights(match, rankLabel) {
        if (!match) return;
        const isWin = rankLabel === '優勝';

        if (match.isIndividual) {
            const isNat = match.type === 'interhigh_national';
            const labelPrefix = isNat ? 'IH全国' : '県個人';
            const participants = Array.isArray(match.participants) ? match.participants : [];
            participants.forEach((p) => {
                const m = (ClubState.members || []).find((item) => item.id === p.memberId);
                if (!m) return;
                const pRank = (p.isAlive && isWin) ? '優勝' : (p.achievedRank || rankLabel || '出場');
                let suffix = '出場';
                if (pRank === '優勝' || pRank === '準優勝' || pRank === 'ベスト4' || pRank === 'ベスト8') {
                    suffix = pRank;
                } else if (!isNat && pRank === '2回戦敗退') {
                    suffix = 'ベスト8';
                }
                recordMyClubMemberHighlight(m.id, `${m.grade || 1}年 ${labelPrefix}${suffix}`);
            });
        } else {
            const isNat = match.type === 'national';
            const labelPrefix = isNat ? '全国選抜' : '地区団体';
            const suffix = (rankLabel === '優勝' || rankLabel === '準優勝' || rankLabel === 'ベスト4' || rankLabel === 'ベスト8')
                ? rankLabel
                : '出場';
            const orderIds = Array.isArray(ClubState.order) ? ClubState.order : [];
            orderIds.forEach((id) => {
                const m = (ClubState.members || []).find((item) => item.id === id);
                if (!m) return;
                recordMyClubMemberHighlight(m.id, `${m.grade || 1}年 ${labelPrefix}${suffix}`);
            });
        }
    }

    // 全国大会の最高順位比較テーブル
    const NATIONAL_RANK_PRIORITY = {
        participated: 1,
        best8: 2,
        best4: 3,
        runnerUp: 4,
        win: 5,
    };

    // 他校の実績を記録
    function recordRivalSchoolAchievement(schoolId, key) {
        if (!schoolId || !key || !Array.isArray(ClubState.rivalSchools)) return;
        const school = ClubState.rivalSchools.find((s) => s.id === schoolId);
        if (!school) return;
        if (!school.achievements) {
            school.achievements = { districtWins: 0, nationalWins: 0, ihNationalWins: 0, bestNationalTeamRank: null, bestIhNationalRank: null };
        }
        school.achievements[key] = (school.achievements[key] || 0) + 1;
    }

    // 他校の全国大会最高順位を更新（より上位の成績のみ上書き）
    function updateRivalSchoolBestRank(schoolId, field, rankKey) {
        if (!schoolId || !field || !rankKey || !Array.isArray(ClubState.rivalSchools)) return;
        const school = ClubState.rivalSchools.find((s) => s.id === schoolId);
        if (!school) return;
        if (!school.achievements) {
            school.achievements = { districtWins: 0, nationalWins: 0, ihNationalWins: 0, bestNationalTeamRank: null, bestIhNationalRank: null };
        }
        const curRank = school.achievements[field];
        const curPri = NATIONAL_RANK_PRIORITY[curRank] || 0;
        const newPri = NATIONAL_RANK_PRIORITY[rankKey] || 0;
        if (newPri > curPri) {
            school.achievements[field] = rankKey;
        }
    }

    const RIVAL_HISTORY_RANK_PRIORITY = {
        '不出場': 0,
        '出場': 1,
        '初戦敗退': 1,
        '2回戦敗退': 2,
        'ベスト8': 3,
        'ベスト4': 4,
        '準優勝': 5,
        '優勝': 6,
    };

    // 他校の年度別大会成績を記録（同年度・同大会ではより上位の成績を保持）
    function recordRivalSchoolYearHistory(schoolId, field, rankText) {
        if (!schoolId || !field || !rankText || !Array.isArray(ClubState.rivalSchools)) return;
        const school = ClubState.rivalSchools.find((s) => s.id === schoolId);
        if (!school) return;
        if (!Array.isArray(school.history)) school.history = [];
        let entry = school.history.find((h) => h.year === ClubState.year);
        if (!entry) {
            entry = {
                year: ClubState.year,
                interhighDistrictResult: '不出場',
                interhighNationalResult: '不出場',
                districtResult: '不出場',
                nationalResult: '不出場',
            };
            school.history.unshift(entry);
            if (school.history.length > 20) school.history.length = 20;
        }
        const curPri = RIVAL_HISTORY_RANK_PRIORITY[entry[field]] || 0;
        const newPri = RIVAL_HISTORY_RANK_PRIORITY[rankText] || 0;
        if (newPri > curPri) {
            entry[field] = rankText;
        }
    }

    // 自校との直接対戦成績を記録（outcome は自校から見た 'win' | 'lose' | 'draw'）
    function recordRivalSchoolHeadToHead(schoolId, category, outcome) {
        if (!schoolId || !Array.isArray(ClubState.rivalSchools)) return;
        const school = ClubState.rivalSchools.find((s) => s.id === schoolId);
        if (!school) return;
        if (!school.headToHead || typeof school.headToHead !== 'object') {
            school.headToHead = { teamWin: 0, teamLose: 0, teamDraw: 0, indivWin: 0, indivLose: 0 };
        }
        if (category === 'team') {
            if (outcome === 'win') school.headToHead.teamWin = (school.headToHead.teamWin || 0) + 1;
            else if (outcome === 'lose') school.headToHead.teamLose = (school.headToHead.teamLose || 0) + 1;
            else if (outcome === 'draw') school.headToHead.teamDraw = (school.headToHead.teamDraw || 0) + 1;
        } else if (category === 'indiv') {
            if (outcome === 'win') school.headToHead.indivWin = (school.headToHead.indivWin || 0) + 1;
            else if (outcome === 'lose') school.headToHead.indivLose = (school.headToHead.indivLose || 0) + 1;
        }
    }

    // schoolId または学校名・都道府県から他校オブジェクトを検索
    function findRivalSchool(schoolId, schoolName = '', pref = '') {
        if (!Array.isArray(ClubState.rivalSchools)) return null;
        if (schoolId) {
            const byId = ClubState.rivalSchools.find((s) => s.id === schoolId);
            if (byId) return byId;
        }
        if (schoolName) {
            return ClubState.rivalSchools.find((s) => s.schoolName === schoolName && (!pref || s.pref === pref)) || null;
        }
        return null;
    }

    // 相手校の主要実績＋自校との対戦成績バッジHTML生成
    function renderOpponentRecordBadgesHtml(school, compact = false) {
        if (!school) return '';
        const ach = school.achievements || {};
        const natTeamRank = ach.bestNationalTeamRank || (ach.nationalWins > 0 ? 'win' : null);
        const ihNatRank = ach.bestIhNationalRank || (ach.ihNationalWins > 0 ? 'win' : null);
        const badges = [];
        if (natTeamRank) badges.push(renderNationalBestRankBadgeHtml(natTeamRank, ach.nationalWins || 0, '全国選抜', false));
        if (ihNatRank) badges.push(renderNationalBestRankBadgeHtml(ihNatRank, ach.ihNationalWins || 0, 'IH全国', true));
        if (ach.districtWins > 0) {
            badges.push(`<span class="rd-trophy-badge" title="地区団体予選 優勝回数">🥇 地区V${ach.districtWins}</span>`);
        }
        const h2h = school.headToHead || {};
        const teamTotal = (h2h.teamWin || 0) + (h2h.teamLose || 0) + (h2h.teamDraw || 0);
        const indivTotal = (h2h.indivWin || 0) + (h2h.indivLose || 0);
        if (teamTotal > 0) {
            badges.push(`<span class="match-h2h-badge" title="自校との公式団体戦 通算成績（自校から見た勝敗）">⚔️ 対自校(団) ${h2h.teamWin || 0}勝${h2h.teamLose || 0}敗</span>`);
        }
        if (indivTotal > 0 && (!compact || teamTotal === 0)) {
            badges.push(`<span class="match-h2h-badge" title="自校との公式個人戦 通算成績（自校から見た勝敗）">🥋 対自校(個) ${h2h.indivWin || 0}勝${h2h.indivLose || 0}敗</span>`);
        }
        return badges.filter(Boolean).join('');
    }

    // 全国大会最高順位バッジHTML生成ヘルパー
    function renderNationalBestRankBadgeHtml(rankKey, winCount, prefixLabel, isIndividual = false) {
        if (!rankKey) return '';
        const winSuffix = (rankKey === 'win' && winCount > 1) ? `(${winCount}回)` : '';
        if (rankKey === 'win') {
            const icon = isIndividual ? '🏆' : '👑';
            return `<span class="rd-trophy-badge gold" title="過去の${prefixLabel}最高成績：優勝${winSuffix}">${icon} ${prefixLabel} 優勝${winSuffix}</span>`;
        }
        if (rankKey === 'runnerUp') {
            return `<span class="rd-trophy-badge silver" title="過去の${prefixLabel}最高成績：準優勝">🥈 ${prefixLabel} 準優勝</span>`;
        }
        if (rankKey === 'best4') {
            return `<span class="rd-trophy-badge bronze" title="過去の${prefixLabel}最高成績：ベスト4">🥉 ${prefixLabel} ベスト4</span>`;
        }
        if (rankKey === 'best8') {
            return `<span class="rd-trophy-badge blue" title="過去の${prefixLabel}最高成績：ベスト8">🏅 ${prefixLabel} ベスト8</span>`;
        }
        if (rankKey === 'participated') {
            return `<span class="rd-trophy-badge slate" title="過去の${prefixLabel}最高成績：全国出場">🎫 ${prefixLabel} 出場</span>`;
        }
        return '';
    }

    // 固定他校選手から個人戦ファイターオブジェクトを構築
    function buildRivalIndividualFighter(member, school, isNational = false) {
        const sc = school || (ClubState.rivalSchools || []).find((s) => s.id === member.schoolId) || {
            id: member.schoolId,
            schoolName: member.schoolName,
            pref: member.pref
        };
        const gradeLabel = `${member.grade || 3}年`;
        const roleLabel = `${gradeLabel}・${member.archetypeName || '剣士'}`;
        const face = ensureRivalMemberFace(member);
        return {
            id: member.id,
            rivalMemberId: member.id,
            schoolId: sc.id,
            name: member.name || member.surname || '',
            fullName: member.name || member.surname || '',
            schoolName: sc.schoolName,
            pref: sc.pref,
            grade: member.grade || 3,
            role: roleLabel,
            archetypeId: member.archetypeId,
            archetypeName: member.archetypeName,
            isMyClub: false,
            isPlayer: false,
            title: member.title || '実力者',
            shortDesc: isNational
                ? `${sc.pref}・${sc.schoolName}${gradeLabel}代表。「${member.title || '実力者'}」の異名をとる全国の猛者。`
                : `${sc.pref}・${sc.schoolName}${gradeLabel}。「${member.title || '実力者'}」の異名をとる強豪剣士。`,
            hp: member.maxHealth || 5,
            maxHealth: member.maxHealth || 5,
            fatigue: 0,
            str: member.str,
            agi: member.agi,
            spi: member.spi,
            skills: { ...(member.skills || { men: 30, kote: 30, do: 30, tsuki: 30 }) },
            specialTechnique: member.specialTechnique || 'hien_men',
            stance: member.favStance || 'chudan',
            favStance: member.favStance || 'chudan',
            condition: member.condition || 'normal',
            careerHighlights: Array.isArray(member.careerHighlights) ? [...member.careerHighlights] : [],
            armorTheme: null,
            face: face,
        };
    }

    // 固定他校から団体戦用5人チームオブジェクトを構築（戦力上位5名を選出しポジション適正順に配置）
    function buildRivalTeamForTournament(school, isNational = false) {
        if (!school) return null;
        // 団体戦は1・2年生が主力（万一5名未満の場合は全学年プールから補完）
        let pool = (school.members || []).filter((m) => (m.grade || 1) <= 2);
        if (pool.length < 5) {
            pool = [...(school.members || [])];
        }
        // 万一それでも5名未満なら一時補完
        while (pool.length < 5) {
            const added = createRivalMember(school, 1, getElapsedSchoolWeeks(ClubState.month, ClubState.week));
            school.members.push(added);
            pool.push(added);
        }

        // 戦力上位5名を選出（降順：[0]=最強エース .. [4]=5番手）
        const top5 = [...pool]
            .sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a))
            .slice(0, 5);

        // オーダー配置：大将=[0]最強、副将=[1]2番手、中堅=[2]3番手、先鋒=[3]4番手（敏捷高ければ先鋒）、次鋒=[4]5番手
        const captainAce = top5[0];
        const viceAce = top5[1];
        const midAce = top5[2];
        const pair = [top5[3], top5[4]].sort((a, b) => (b.agi || 0) - (a.agi || 0));
        const ordered = [pair[0], pair[1], midAce, viceAce, captainAce];

        const teamMembers = ordered.map((m, idx) => {
            const gradeLabel = `${m.grade || 2}年`;
            const face = ensureRivalMemberFace(m);
            return {
                id: m.id,
                rivalMemberId: m.id,
                schoolId: school.id,
                schoolName: school.schoolName,
                pref: school.pref,
                name: m.name || m.surname || '',
                fullName: m.name || m.surname || '',
                grade: m.grade || 2,
                role: `${gradeLabel}・${POS_NAMES[idx]} (${m.archetypeName || '剣士'})`,
                archetypeId: m.archetypeId,
                archetypeName: m.archetypeName,
                hp: m.maxHealth || 5,
                maxHealth: m.maxHealth || 5,
                fatigue: 0,
                str: m.str,
                agi: m.agi,
                spi: m.spi,
                skills: { ...(m.skills || { men: 30, kote: 30, do: 30, tsuki: 30 }) },
                specialTechnique: m.specialTechnique || 'hien_men',
                stance: m.favStance || 'chudan',
                favStance: m.favStance || 'chudan',
                condition: m.condition || 'normal',
                careerHighlights: Array.isArray(m.careerHighlights) ? [...m.careerHighlights] : [],
                face: face,
            };
        });

        const totalPower = Math.round(teamMembers.reduce((sum, m) => sum + getMemberCombatPower(m), 0));
        return {
            schoolId: school.id,
            schoolName: school.schoolName,
            pref: school.pref,
            totalPower: totalPower,
            shortDesc: isNational
                ? `${school.pref}代表。日頃の稽古で鍛え抜かれた実在の5人布陣（チーム戦力 ${totalPower}）。`
                : `${school.pref}のライバル校。実在の主力5名で挑む新チーム布陣（チーム戦力 ${totalPower}）。`,
            members: teamMembers,
        };
    }

    // 学校名から安定した実力ランク（Tier S/A: 名門, B: 標準, C: 新興）を判定
    function getSchoolPowerTier(schoolName, isNational = false, roundIdx = 0) {
        let randVal = Math.random();
        if (roundIdx >= 2) randVal += 0.25; // 準決勝・決勝は強豪率UP

        if (isNational) {
            if (randVal > 0.70) return { tier: 'S', label: '全国屈指の名門', statOffset: 6, hpOffset: 1 };
            if (randVal > 0.25) return { tier: 'A', label: '県大会優勝の強豪', statOffset: 0, hpOffset: 0 };
            return { tier: 'B', label: '全国初出場の新星', statOffset: -6, hpOffset: 0 };
        } else {
            if (randVal > 0.78) return { tier: 'A', label: '県下屈指の名門校', statOffset: 7, hpOffset: 1 };
            if (randVal > 0.32) return { tier: 'B', label: '実力ある中堅校', statOffset: 0, hpOffset: 0 };
            return { tier: 'C', label: '勢いのある新興校', statOffset: -8, hpOffset: 0 };
        }
    }

    // 個人戦用 対戦相手剣士の生成（高校3年間鍛え上げた3年生中心・強弱変化と個性凹凸を導入）
    const FIGHTER_TITLES = [
        '疾風の小手使い', '剛腕の上段', '冷静沈着な間合いの鬼', '名門の切り札',
        '電光石火の飛び込み面', '不抜の守護神', '変幻自在の技巧派', '無心の剣客',
        '熱血のポイントゲッター', '重厚なる中段', '後の先を極めし者', '名門校の主将',
        '歴戦の業師', '県下屈指の剛剣', '不動の絶対エース', '閃光の連撃手'
    ];

    function generateOpponentIndividual(schoolName, pref, isNationalOrGrade = false, seedTier = 0, matchIdx = 0) {
        // 後方互換：第3引数が数値の場合は powerGrade >= 3 を全国扱い
        const isNational = typeof isNationalOrGrade === 'boolean'
            ? isNationalOrGrade
            : (Number(isNationalOrGrade) >= 3);

        // 学年：高校3年間鍛え上げた3年生が中心（85%で3年、15%で天才2年）
        const grade = (Math.random() < 0.85) ? 3 : 2;
        const gradeLabel = grade === 3 ? '3年' : '2年';

        // 敵選手のアーキタイプ（個性）を選定
        const arch = getRandomItem(OPPONENT_ARCHETYPES);
        const stance = getRandomItem(arch.prefStance);
        const specialTech = arch.specialTech;
        const reqStatMap = {
            hien_men: 'men', gouriki_men: 'men', tenkou_men: 'men',
            dengeki_kote: 'kote', kasumi_kote: 'kote',
            hayate_do: 'do', gen_do: 'do',
            shiden_tsuki: 'tsuki', tensho_tsuki: 'tsuki'
        };
        const favTechStat = reqStatMap[specialTech] || 'men';

        // 学校の実力ランク（強弱の変化）
        const schoolTier = getSchoolPowerTier(schoolName, isNational, Math.min(2, seedTier));

        let baseHp = 5;
        let baseStatVal = 50;
        let baseSkillVal = 46;

        if (!isNational) {
            // ── 都道府県個人予選（高校3年間鍛え上げた3年生） ──
            const tierBonus = Math.min(2, Math.max(0, Number(seedTier) || 0));
            baseHp = 4 + (tierBonus >= 1 ? 1 : 0) + arch.hpBonus + schoolTier.hpOffset;
            baseStatVal = 34 + tierBonus * 6 + schoolTier.statOffset + Math.floor(Math.random() * 4);
            baseSkillVal = 32 + tierBonus * 6 + schoolTier.statOffset + Math.floor(Math.random() * 4);
        } else {
            // ── インターハイ全国総体（全国各県のトップ3年生・準決勝以上はプレイヤー限界超え） ──
            const natTier = Math.min(3, Math.max(0, Number(seedTier) || 0));
            if (natTier === 3) {
                // 👑 決勝本命（全国最強第1シード・高校最強絶対王者）
                baseHp = 8 + arch.hpBonus + schoolTier.hpOffset;
                baseStatVal = 82 + schoolTier.statOffset + Math.floor(Math.random() * 4);
                baseSkillVal = 78 + schoolTier.statOffset + Math.floor(Math.random() * 4);
            } else if (natTier === 2) {
                // ⚔️ 準決勝本命（全国第2シード・ベスト4・プレイヤー限界と同等〜少し上）
                baseHp = 7 + arch.hpBonus + schoolTier.hpOffset;
                baseStatVal = 70 + schoolTier.statOffset + Math.floor(Math.random() * 4);
                baseSkillVal = 66 + schoolTier.statOffset + Math.floor(Math.random() * 4);
            } else if (natTier === 1) {
                // 🛡️ 各ブロックシード強豪（ベスト8級）
                baseHp = 6 + arch.hpBonus + schoolTier.hpOffset;
                baseStatVal = 56 + schoolTier.statOffset + Math.floor(Math.random() * 4);
                baseSkillVal = 52 + schoolTier.statOffset + Math.floor(Math.random() * 4);
            } else {
                // 🥋 1回戦代表
                baseHp = 5 + arch.hpBonus + schoolTier.hpOffset;
                baseStatVal = 46 + schoolTier.statOffset + Math.floor(Math.random() * 4);
                baseSkillVal = 42 + schoolTier.statOffset + Math.floor(Math.random() * 4);
            }
        }

        // アーキタイプによる明確なパラメータの凹凸（得意+12〜16、苦手-8〜12）
        const b = arch.bias;
        const str = Math.min(99, Math.max(12, baseStatVal + b.str + Math.floor(Math.random() * 4) - 2));
        const agi = Math.min(99, Math.max(12, baseStatVal + b.agi + Math.floor(Math.random() * 4) - 2));
        const spi = Math.min(99, Math.max(12, baseStatVal + b.spi + Math.floor(Math.random() * 4) - 2));

        const skills = {
            men: Math.min(99, Math.max(10, baseSkillVal + b.men + Math.floor(Math.random() * 3))),
            kote: Math.min(99, Math.max(10, baseSkillVal + b.kote + Math.floor(Math.random() * 3))),
            do: Math.min(99, Math.max(10, baseSkillVal + b.do + Math.floor(Math.random() * 3))),
            tsuki: Math.min(99, Math.max(10, baseSkillVal + b.tsuki + Math.floor(Math.random() * 3))),
        };

        // 得意技には奥義解放基準を満たすようボーナスを付与（全国準決勝以上は92〜99の神域）
        const favBonus = (isNational && (Number(seedTier) || 0) >= 2)
            ? (12 + Math.floor(Math.random() * 5))
            : (8 + Math.floor(Math.random() * 6));
        skills[favTechStat] = Math.min(99, skills[favTechStat] + favBonus);

        const surname = getRandomItem(SURNAMES);
        const firstname = getRandomItem(FIRSTNAMES);
        const fullName = `${surname} ${firstname}`;
        const title = arch.title || getRandomItem(FIGHTER_TITLES);
        const roleLabel = `${gradeLabel}・${arch.typeName}`;

        return {
            name: fullName,
            fullName: fullName,
            schoolName: schoolName,
            pref: pref,
            grade: grade,
            role: roleLabel,
            title: title,
            shortDesc: isNational
                ? `${pref}・${schoolName}${gradeLabel}代表。「${title}」の異名をとる全国屈指の猛者。`
                : `${pref}・${schoolName}${gradeLabel}。「${title}」の異名をとる、高校3年間鍛え上げた強豪剣士。`,
            hp: Math.min(9, Math.max(3, baseHp)),
            str: str,
            agi: agi,
            spi: spi,
            skills: skills,
            specialTechnique: specialTech,
            stance: stance,
            face: window.FaceGenerator ? window.FaceGenerator.generateFace({
                seed: `${schoolName}_${pref}_${matchIdx}_${surname}`,
                name: surname
            }) : null,
        };
    }

    // ───────────────────────────────────────────
    // 個人戦トーナメント（ブラケット）エンジン
    // ───────────────────────────────────────────
    // 自校から個人戦へエントリーする代表選手を選定（最大2名：部内決定戦選出メンバー優先、未設定時は主将＋部内実力最上位者）
    function selectIndividualParticipants() {
        cleanupIndividualEntryIds();
        const selected = [];
        const usedIds = new Set();

        // 1. 部内勝ち抜き決定戦等で個人戦代表が選出されている場合は優先採用（最大2名）
        if (Array.isArray(ClubState.individualEntryIds) && ClubState.individualEntryIds.length > 0) {
            ClubState.individualEntryIds.forEach((id) => {
                if (selected.length >= 2 || usedIds.has(id)) return;
                const m = ClubState.members.find((item) => item.id === id);
                if (m) {
                    selected.push({
                        memberId: m.id,
                        name: m.name,
                        isPlayer: !!m.isPlayer,
                        isAlive: true,
                        achievedRank: null,
                    });
                    usedIds.add(m.id);
                }
            });
        }

        // 2. 2名に満たない場合は、未選出の主将 → 実力最上位者の順で補完
        const calcPower = (m) => (m.str * 1.2 + m.agi * 1.3 + m.spi * 1.1 + (m.skills.men + m.skills.kote + m.skills.do + m.skills.tsuki) * 0.4);
        if (selected.length < 2) {
            const captain = ClubState.members.find((m) => m.isPlayer);
            if (captain && !usedIds.has(captain.id)) {
                selected.push({
                    memberId: captain.id,
                    name: captain.name,
                    isPlayer: true,
                    isAlive: true,
                    achievedRank: null,
                });
                usedIds.add(captain.id);
            }
        }
        if (selected.length < 2) {
            const remaining = ClubState.members
                .filter((m) => !usedIds.has(m.id))
                .sort((a, b) => calcPower(b) - calcPower(a));
            while (selected.length < 2 && remaining.length > 0) {
                const nextAce = remaining.shift();
                selected.push({
                    memberId: nextAce.id,
                    name: nextAce.name,
                    isPlayer: !!nextAce.isPlayer,
                    isAlive: true,
                    achievedRank: null,
                });
                usedIds.add(nextAce.id);
            }
        }

        return selected;
    }

    // 部員オブジェクトから個人戦用ファイター情報を構築
    function createMyClubFighter(part) {
        const m = ClubState.members.find((item) => item.id === part.memberId);
        if (!m) return null;
        return {
            id: m.id,
            name: m.name,
            schoolName: ClubState.schoolName,
            pref: ClubState.prefecture,
            isMyClub: true,
            isPlayer: !!part.isPlayer,
            title: part.isPlayer ? '主将' : '自校代表',
            memberRef: m,
            participantRef: part,
            hp: m.maxHealth,
            str: m.str,
            agi: m.agi,
            spi: m.spi,
            skills: m.skills,
            specialTechnique: m.specialTechnique || 'hien_men',
            favStance: m.favStance || 'chudan',
            stance: m.favStance || 'chudan',
            condition: m.condition || 'normal',
            fatigue: m.fatigue || 0,
            armorTheme: m.armorTheme,
        };
    }

    // 64枠（6回戦制・32マッチ）用の均等分散シード（1回戦不戦勝）マッチ位置リスト（自校枠 m=0, m=16 を除外）
    const NATIONAL_BYE_MATCH_ORDER = [
        31, 15, 7, 23, 3, 19, 11, 27,
        1, 17, 9, 25, 5, 21, 13, 29,
        2, 18, 10, 26
    ];

    // 128枠（7回戦制・64マッチ・全国個人戦94名出場）用の均等分散シード（1回戦不戦勝）マッチ位置リスト（自校枠 m=0, m=32 を除外）
    // 奇数マッチ32枠を各ブロックへ均等配置したうえで、残りシード枠を偶数マッチ（0, 32以外）へ分散配置
    const NATIONAL_128_BYE_MATCH_ORDER = [
        63, 31, 15, 47, 7, 39, 23, 55,
        3, 35, 19, 51, 11, 43, 27, 59,
        1, 33, 17, 49, 9, 41, 25, 57,
        5, 37, 21, 53, 13, 45, 29, 61,
        62, 30, 14, 46, 6, 38, 22, 54,
        2, 34, 18, 50, 10, 42, 26, 58,
        4, 36, 20, 52, 12, 44, 28, 60
    ];

    // 16名（予選・4回戦）または全47都道府県×2名=94名出場128枠ベース（全国個人・7回戦・1回戦シードあり）のブラケットを生成
    function createIndividualTournamentBracket(type, pref, participants) {
        ensureRivalSchoolsInitialized();
        const isNational = type === 'interhigh_national';
        const totalRounds = isNational ? 7 : 4;
        const totalFighters = Math.pow(2, totalRounds); // 128枠（全国個人）または 16枠（予選）
        const firstRoundMatches = totalFighters / 2; // 64試合枠（全国個人）または 8試合枠（予選）

        const roundNames = isNational
            ? ['1回戦', '2回戦', '3回戦', '4回戦', '準々決勝', '準決勝', '決勝戦']
            : ['1回戦', '2回戦', '準決勝', '決勝戦'];

        // 空の全ラウンドマッチ構造を作成
        const rounds = [];
        for (let r = 0; r < totalRounds; r++) {
            const matchesCount = totalFighters / Math.pow(2, r + 1);
            const matches = [];
            for (let m = 0; m < matchesCount; m++) {
                matches.push({
                    matchId: `r${r}_m${m}`,
                    roundIdx: r,
                    roundName: roundNames[r],
                    matchIdx: m,
                    playerA: null,
                    playerB: null,
                    winner: null, // 'playerA' | 'playerB'
                    played: false,
                    scoreA: [],
                    scoreB: [],
                    log: [],
                });
            }
            rounds.push({
                roundIdx: r,
                roundName: roundNames[r],
                matches: matches,
            });
        }

        // 自校選手のシード配置位置
        // 選手1（主将）：Match 0 の playerA（左上/先頭ブロック）
        // 選手2（仲間部員）：Match (firstRoundMatches / 2) の playerA（右下/別ブロック）
        const myFighters = participants.map((p) => createMyClubFighter(p)).filter(Boolean);
        const p1 = myFighters[0];
        const p2 = myFighters[1];

        if (p1) {
            rounds[0].matches[0].playerA = p1;
        }
        if (p2) {
            const seed2MatchIdx = Math.floor(firstRoundMatches / 2);
            rounds[0].matches[seed2MatchIdx].playerA = p2;
        }

        // 固定他校から実在の出場選手を選出
        const selectedRivals = [];
        const usedRivalIds = new Set();

        const pushRival = (member, school, limit) => {
            if (!member || usedRivalIds.has(member.id) || selectedRivals.length >= limit) return;
            usedRivalIds.add(member.id);
            selectedRivals.push(buildRivalIndividualFighter(member, school, isNational));
        };

        if (!isNational) {
            // 県予選（16名）：自県7校から各校の実力上位2名ずつ（計14名）＋不足時は3番手最上位から補填
            const neededRivals = totalFighters - myFighters.length;
            const localSchools = (ClubState.rivalSchools || []).filter((s) => s.isLocal);
            const thirdCandidates = [];
            localSchools.forEach((sc) => {
                const sorted = [...(sc.members || [])].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
                if (sorted[0]) pushRival(sorted[0], sc, neededRivals);
                if (sorted[1]) pushRival(sorted[1], sc, neededRivals);
                if (sorted[2]) thirdCandidates.push({ member: sorted[2], school: sc });
            });
            thirdCandidates.sort((a, b) => getMemberCombatPower(b.member) - getMemberCombatPower(a.member));
            for (let i = 0; i < thirdCandidates.length && selectedRivals.length < neededRivals; i++) {
                pushRival(thirdCandidates[i].member, thirdCandidates[i].school, neededRivals);
            }
            while (selectedRivals.length < neededRivals) {
                const oppSchool = `${getRandomItem(SCHOOL_PREFIXES)}高校`;
                const f = generateOpponentIndividual(oppSchool, pref, false, 0, selectedRivals.length);
                selectedRivals.push({
                    id: `opp_${oppSchool}_${f.name}_${selectedRivals.length}`,
                    name: f.name, fullName: f.fullName, schoolName: f.schoolName, pref: f.pref,
                    grade: f.grade, role: f.role, isMyClub: false, isPlayer: false,
                    title: f.title, shortDesc: f.shortDesc, hp: f.hp, maxHealth: f.hp, fatigue: 0,
                    str: f.str, agi: f.agi, spi: f.spi, skills: f.skills,
                    specialTechnique: f.specialTechnique, stance: f.stance, favStance: f.stance,
                    armorTheme: null, face: f.face,
                });
            }

            // 戦力降順ソートしてシード枠へ配置
            selectedRivals.sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
            const seedSlotCoords = [
                { m: firstRoundMatches - 1, side: 'playerB' },
                { m: Math.floor(firstRoundMatches / 2) - 1, side: 'playerB' },
                { m: 2, side: 'playerB' },
                { m: 6, side: 'playerB' },
            ];
            let cursor = 0;
            seedSlotCoords.forEach((coord) => {
                const node = rounds[0].matches[coord.m];
                if (node && !node[coord.side] && selectedRivals[cursor]) {
                    node[coord.side] = selectedRivals[cursor++];
                }
            });
            const remaining = selectedRivals.slice(cursor);
            for (let i = remaining.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = remaining[i]; remaining[i] = remaining[j]; remaining[j] = tmp;
            }
            let remIdx = 0;
            for (let m = 0; m < firstRoundMatches; m++) {
                const node = rounds[0].matches[m];
                if (!node.playerA && remaining[remIdx]) node.playerA = remaining[remIdx++];
                if (!node.playerB && remaining[remIdx]) node.playerB = remaining[remIdx++];
            }
        } else {
            // 全国大会（全47都道府県×各県2名＝94名出場・128枠ベース・1回戦シードあり）
            const maxRivals = 94 - myFighters.length;
            // 1. 自県：自校が1名通過なら県予選他校ライバル通過者1名（不足時は自県最強ライバル）を追加して計2名にする
            let localAdded = 0;
            const localNeed = Math.max(0, 2 - myFighters.length);
            if (localNeed > 0) {
                const localSchools = (ClubState.rivalSchools || []).filter((s) => s.isLocal);
                const rawMyPrefReps = ClubState.prefectureIhChampions && ClubState.prefectureIhChampions[pref];
                const myPrefRepIds = Array.isArray(rawMyPrefReps) ? rawMyPrefReps : (rawMyPrefReps ? [rawMyPrefReps] : []);
                if (ClubState.lastInterhighDistrictRivalQualifierId && !myPrefRepIds.includes(ClubState.lastInterhighDistrictRivalQualifierId)) {
                    myPrefRepIds.push(ClubState.lastInterhighDistrictRivalQualifierId);
                }
                for (let i = 0; i < myPrefRepIds.length && localAdded < localNeed; i++) {
                    const localQual = findRivalMemberById(myPrefRepIds[i]);
                    if (localQual && !usedRivalIds.has(localQual.id)) {
                        const localSc = localSchools.find((s) => s.id === localQual.schoolId) || (ClubState.rivalSchools || []).find((s) => s.id === localQual.schoolId);
                        if (localSc) {
                            pushRival(localQual, localSc, maxRivals);
                            localAdded++;
                        }
                    }
                }
                if (localAdded < localNeed && localSchools.length > 0) {
                    const allLocal = localSchools.flatMap((sc) => (sc.members || []).map((m) => ({ m, sc })));
                    allLocal.sort((a, b) => getMemberCombatPower(b.m) - getMemberCombatPower(a.m));
                    for (let i = 0; i < allLocal.length && localAdded < localNeed; i++) {
                        if (!usedRivalIds.has(allLocal[i].m.id)) {
                            pushRival(allLocal[i].m, allLocal[i].sc, maxRivals);
                            localAdded++;
                        }
                    }
                }
            }
            // 2. 他46都道府県：各県2名（県予選優勝・準優勝。不足時は戦力上位から補完）＝計92名を選出
            const otherPrefs = PREFECTURES.filter((p) => p !== pref);
            otherPrefs.forEach((otherPref) => {
                const prefSchools = (ClubState.rivalSchools || []).filter((s) => !s.isLocal && s.pref === otherPref);
                let prefAdded = 0;
                const rawIhChamp = ClubState.prefectureIhChampions && ClubState.prefectureIhChampions[otherPref];
                const ihChampIds = Array.isArray(rawIhChamp) ? rawIhChamp : (rawIhChamp ? [rawIhChamp] : []);
                for (let k = 0; k < ihChampIds.length && prefAdded < 2; k++) {
                    const cid = ihChampIds[k];
                    if (!cid || usedRivalIds.has(cid)) continue;
                    for (let i = 0; i < prefSchools.length; i++) {
                        const fm = (prefSchools[i].members || []).find((m) => m.id === cid);
                        if (fm) {
                            pushRival(fm, prefSchools[i], maxRivals);
                            prefAdded++;
                            break;
                        }
                    }
                }
                if (prefAdded < 2) {
                    const allPrefMembers = prefSchools.flatMap((sc) => (sc.members || []).map((m) => ({ m, sc })));
                    allPrefMembers.sort((a, b) => getMemberCombatPower(b.m) - getMemberCombatPower(a.m));
                    for (let i = 0; i < allPrefMembers.length && prefAdded < 2; i++) {
                        if (!usedRivalIds.has(allPrefMembers[i].m.id)) {
                            pushRival(allPrefMembers[i].m, allPrefMembers[i].sc, maxRivals);
                            prefAdded++;
                        }
                    }
                }
            });

            // 戦力降順ソート：上位 byeCount 名を1回戦シード（不戦勝）として各ブロックへ均等配置
            selectedRivals.sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
            const totalEntries = myFighters.length + selectedRivals.length; // 通常 94名（47都道府県×2名）
            const byeCount = Math.max(0, totalFighters - totalEntries);     // 通常 34枠（128 - 94）
            const byeMatchIndices = NATIONAL_128_BYE_MATCH_ORDER.slice(0, byeCount);
            const byeMatchSet = new Set(byeMatchIndices);

            let cursor = 0;
            byeMatchIndices.forEach((mIdx) => {
                const node = rounds[0].matches[mIdx];
                const seedFighter = selectedRivals[cursor++];
                if (node && seedFighter) {
                    node.playerA = seedFighter;
                    node.playerB = null;
                    node.isBye = true;
                    node.played = true;
                    node.winner = 'playerA';
                    node.scoreA = ['不戦勝'];
                    node.scoreB = [];
                    // 2回戦の該当スロットへ疲労0%のまま事前進出
                    const nextNode = rounds[1].matches[Math.floor(mIdx / 2)];
                    if (nextNode) {
                        if (mIdx % 2 === 0) nextNode.playerA = seedFighter;
                        else nextNode.playerB = seedFighter;
                    }
                }
            });

            // 残りの選手をシャッフルして非BYEマッチの空きスロットへ配置（自校1回戦の相手も必ず埋まる）
            const remaining = selectedRivals.slice(cursor);
            for (let i = remaining.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                const tmp = remaining[i]; remaining[i] = remaining[j]; remaining[j] = tmp;
            }
            let remIdx = 0;
            for (let m = 0; m < firstRoundMatches; m++) {
                if (byeMatchSet.has(m)) continue;
                const node = rounds[0].matches[m];
                if (!node.playerA && remaining[remIdx]) node.playerA = remaining[remIdx++];
                if (!node.playerB && remaining[remIdx]) node.playerB = remaining[remIdx++];
            }
        }

        return {
            type: type,
            pref: pref,
            totalRounds: totalRounds,
            roundNames: roundNames,
            rounds: rounds,
            currentRoundIdx: 0,
        };
    }

    // ポジション名や回戦名から「（〇〇の試合）」などの冗長サフィックスを安全に除去
    function sanitizePosName(str) {
        if (!str) return '';
        return String(str).replace(/[（\(][^）\)]*の試合[）\)]/g, '').trim();
    }

    // ブラケットデータの整合性自動修復（過去のセーブデータや未完了マッチの自己修復）
    function reconcileBracketData(bracket) {
        if (!bracket || !bracket.rounds) return;

        if (Array.isArray(bracket.roundNames)) {
            bracket.roundNames = bracket.roundNames.map(sanitizePosName);
        }
        if (Array.isArray(bracket.rounds)) {
            bracket.rounds.forEach((r) => {
                if (r.roundName) r.roundName = sanitizePosName(r.roundName);
            });
        }
        if (ClubState.currentMatchData && ClubState.currentMatchData.activeBouts) {
            const ab = ClubState.currentMatchData.activeBouts;
            if (ab.roundName) ab.roundName = sanitizePosName(ab.roundName);
            if (Array.isArray(ab.bouts)) {
                ab.bouts.forEach((b) => {
                    if (b.posName) b.posName = sanitizePosName(b.posName);
                });
            }
        }

        for (let r = 0; r < bracket.rounds.length - 1; r++) {
            const curRound = bracket.rounds[r];
            const nextRound = bracket.rounds[r + 1];
            if (!curRound || !nextRound || !curRound.matches || !nextRound.matches) continue;

            curRound.matches.forEach((m, mIdx) => {
                if (m.isBye) return;
                const nextMatchIdx = Math.floor(mIdx / 2);
                const isSlotA = (mIdx % 2 === 0);
                const nextMatch = nextRound.matches[nextMatchIdx];
                if (!nextMatch) return;

                const advFighter = isSlotA ? nextMatch.playerA : nextMatch.playerB;
                // 次の回戦の該当枠にすでに進出している選手が存在する場合
                if (advFighter) {
                    const isWinnerA = (m.playerA && (m.playerA === advFighter || m.playerA.id === advFighter.id || m.playerA.name === advFighter.name));

                    if (!m.played || !m.winner) {
                        m.played = true;
                        m.winner = isWinnerA ? 'playerA' : 'playerB';
                    }

                    // スコアが空の場合、勝者に「勝」、敗者に「0」を補完
                    if (!m.scoreA || m.scoreA.length === 0) {
                        m.scoreA = isWinnerA ? ['勝'] : ['0'];
                    }
                    if (!m.scoreB || m.scoreB.length === 0) {
                        m.scoreB = isWinnerA ? ['0'] : ['勝'];
                    }
                }
            });
        }
    }

    // 他校同士のマッチをAI自動シミュレーションして次枠へ勝者を進出させる
    function autoSimulateOtherMatches(bracket, roundIdx) {
        if (!bracket || !bracket.rounds[roundIdx]) return;
        const currentRound = bracket.rounds[roundIdx];
        const nextRound = bracket.rounds[roundIdx + 1];

        currentRound.matches.forEach((m) => {
            if (m.played || m.isBye) return;
            // 自校選手が関わる試合はここではスキップ
            const hasMyClub = (m.playerA && m.playerA.isMyClub) || (m.playerB && m.playerB.isMyClub);
            if (hasMyClub) return;

            // 他校同士の自動シミュレーション
            const pA = m.playerA;
            const pB = m.playerB;
            if (!pA || !pB) return;

            const powerA = (pA.str * 1.2 + pA.agi * 1.3 + pA.spi * 1.1);
            const powerB = (pB.str * 1.2 + pB.agi * 1.3 + pB.spi * 1.1);
            const winRateA = powerA / (powerA + powerB);

            const roll = Math.random();
            const techList = ['メ', 'コ', 'ド'];
            const pick = () => techList[Math.floor(Math.random() * techList.length)];

            if (roll < winRateA) {
                m.winner = 'playerA';
                m.scoreA = [pick()];
                m.scoreB = [];
                m.played = true;
            } else {
                m.winner = 'playerB';
                m.scoreA = [];
                m.scoreB = [pick()];
                m.played = true;
            }

            // 勝者を次のラウンドへ進出（勝ち上がりによる疲労蓄積）
            if (nextRound) {
                const nextMatchIdx = Math.floor(m.matchIdx / 2);
                const isSlotA = (m.matchIdx % 2 === 0);
                const winnerFighter = (m.winner === 'playerA') ? pA : pB;
                const boutFatigue = 12 + Math.floor(Math.random() * 5); // 12〜16%
                const intervalHeal = rollRoundIntervalRecovery(); // 試合間インターバル回復 8〜18%
                const postBoutFatigue = Math.min(100, (winnerFighter.fatigue || 0) + boutFatigue);
                winnerFighter.fatigue = Math.max(0, postBoutFatigue - intervalHeal);
                if (isSlotA) {
                    nextRound.matches[nextMatchIdx].playerA = winnerFighter;
                } else {
                    nextRound.matches[nextMatchIdx].playerB = winnerFighter;
                }
            }
        });
    }

    // 6月1週：インターハイ（全国高校総体）都道府県個人予選
    function triggerInterhighDistrictTournament() {
        const pref = ClubState.prefecture;
        const participants = selectIndividualParticipants();
        if (participants.length === 0) return;

        const bracket = createIndividualTournamentBracket('interhigh_district', pref, participants);

        ClubState.currentMatchData = {
            type: 'interhigh_district',
            isIndividual: true,
            title: `第${ClubState.year}期 インターハイ ${pref}個人予選`,
            bracket: bracket,
            rounds: bracket.rounds,
            currentRoundIdx: 0,
            participants: participants,
            activeBouts: null,
            isTournamentOver: false,
            rankAchieved: null,
        };

        ClubState.viewPhase = 'match_sim';
        setupCurrentBouts();
        saveClubData();
        renderClubUI();
    }

    // 8月1週：インターハイ（全国高校総体）個人戦
    function triggerInterhighNationalTournament() {
        const pref = ClubState.prefecture;
        const qualifiedMembers = ClubState.members.filter((m) => (ClubState.interhighQualifiedMemberIds || []).includes(m.id));
        if (qualifiedMembers.length === 0) return;

        const participants = qualifiedMembers.map((m) => ({
            memberId: m.id,
            name: m.name,
            isPlayer: !!m.isPlayer,
            isAlive: true,
            achievedRank: null,
        }));

        const bracket = createIndividualTournamentBracket('interhigh_national', pref, participants);

        ClubState.currentMatchData = {
            type: 'interhigh_national',
            isIndividual: true,
            title: `第${ClubState.year}回 全国高等学校総合体育大会（インターハイ） 剣道個人戦`,
            bracket: bracket,
            rounds: bracket.rounds,
            currentRoundIdx: 0,
            participants: participants,
            activeBouts: null,
            isTournamentOver: false,
            rankAchieved: null,
        };

        ClubState.viewPhase = 'match_sim';
        setupCurrentBouts();
        saveClubData();
        renderClubUI();
    }

    // 団体戦用 対戦相手校チームの生成（高校2年間鍛え上げた2年生中心の新チーム・強弱変化とポジション特性を強化）
    function generateOpponentTeam(schoolName, pref, stageIdxOrGrade = 0, isNationalFlag = false) {
        // 後方互換：第4引数がブール値、または第3引数が4以上なら全国扱い
        const isNational = (typeof isNationalFlag === 'boolean')
            ? isNationalFlag
            : (Number(stageIdxOrGrade) >= 4);

        // ラウンド進行度（0: 1回戦/準々決勝, 1: 準決勝, 2: 決勝 など）
        const roundStep = (typeof isNationalFlag === 'boolean')
            ? Math.max(0, Number(stageIdxOrGrade) || 0)
            : Math.max(0, (Number(stageIdxOrGrade) || 1) - 1);

        const members = [];

        // 学校全体の実力ランク（強弱の変化）
        const schoolTier = getSchoolPowerTier(schoolName, isNational, roundStep);

        // ポジションごとの特性とアーキタイプ候補プール
        // 先鋒: 俊敏・スピード型中心、次鋒: 粘り・カウンター型中心、中堅: 技術・主力、副将: 剛腕パワー型、大将: 新主将絶対エース
        const posConfigs = [
            {
                posName: '先鋒',
                gradeChance2: 0.80,
                statOffset: -3,
                hpBase: 4,
                archPool: ['speed', 'speed', 'tsuki', 'allround']
            },
            {
                posName: '次鋒',
                gradeChance2: 0.85,
                statOffset: -2,
                hpBase: 5,
                archPool: ['spirit', 'spirit', 'counter', 'allround']
            },
            {
                posName: '中堅',
                gradeChance2: 1.00,
                statOffset: 2,
                hpBase: 4,
                archPool: ['allround', 'tsuki', 'speed', 'power']
            },
            {
                posName: '副将',
                gradeChance2: 1.00,
                statOffset: 5,
                hpBase: 5,
                archPool: ['power', 'power', 'spirit', 'allround']
            },
            {
                posName: '大将',
                gradeChance2: 1.00,
                statOffset: 9,
                hpBase: 5,
                archPool: ['allround', 'power', 'tsuki', 'spirit']
            },
        ];

        for (let i = 0; i < 5; i++) {
            const pConf = posConfigs[i] || posConfigs[0];
            const chosenArchId = getRandomItem(pConf.archPool);
            const arch = OPPONENT_ARCHETYPES.find(a => a.id === chosenArchId) || OPPONENT_ARCHETYPES[0];
            const stance = getRandomItem(arch.prefStance);

            // 学年：2年生中心（先鋒・次鋒は稀に有望な1年生）
            const isGrade2 = Math.random() < pConf.gradeChance2;
            const grade = isGrade2 ? 2 : 1;
            const gradeLabel = grade === 2 ? '2年' : '1年';

            const specialTech = arch.specialTech;
            const reqStatMap = {
                hien_men: 'men', gouriki_men: 'men', tenkou_men: 'men',
                dengeki_kote: 'kote', kasumi_kote: 'kote',
                hayate_do: 'do', gen_do: 'do',
                shiden_tsuki: 'tsuki', tensho_tsuki: 'tsuki'
            };
            const favTechStat = reqStatMap[specialTech] || 'men';

            let baseHp = pConf.hpBase + arch.hpBonus + schoolTier.hpOffset;
            let baseStat = 38;
            let baseSkill = 35;

            if (!isNational) {
                // ── 地区大会（12月新人戦・選抜地区予選） ──
                const stepBonus = Math.min(2, roundStep);
                baseStat = 28 + stepBonus * 5 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                baseSkill = 26 + stepBonus * 5 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
            } else {
                // ── 全国選抜大会（3月・全国の強豪2年生チーム・準決勝以上はプレイヤー限界超え） ──
                if (roundStep === 4) {
                    // 👑 全国選抜 決勝戦（全国頂点・絶対王者名門校）
                    baseHp = pConf.hpBase + 3 + arch.hpBonus + schoolTier.hpOffset;
                    baseStat = 72 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                    baseSkill = 68 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                } else if (roundStep === 3) {
                    // ⚔️ 全国選抜 準決勝（全国ベスト4・優勝候補）
                    baseHp = pConf.hpBase + 2 + arch.hpBonus + schoolTier.hpOffset;
                    baseStat = 62 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                    baseSkill = 58 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                } else {
                    // 1回戦〜準々決勝
                    const stepBonus = Math.min(2, roundStep);
                    baseHp = pConf.hpBase + (roundStep >= 2 ? 1 : 0) + arch.hpBonus + schoolTier.hpOffset;
                    baseStat = 42 + stepBonus * 6 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                    baseSkill = 40 + stepBonus * 6 + pConf.statOffset + schoolTier.statOffset + Math.floor(Math.random() * 4);
                }
            }

            // 学年補正（1年の場合は少し控えめ）
            const gradeMod = grade === 1 ? -3 : 0;

            // アーキタイプによるパラメータ凹凸（得意+12〜16、苦手-8〜12）
            const b = arch.bias;
            const str = Math.min(99, Math.max(10, baseStat + b.str + gradeMod + Math.floor(Math.random() * 3)));
            const agi = Math.min(99, Math.max(10, baseStat + b.agi + gradeMod + Math.floor(Math.random() * 3)));
            const spi = Math.min(99, Math.max(10, baseStat + b.spi + gradeMod + Math.floor(Math.random() * 3)));

            const skills = {
                men: Math.min(99, Math.max(10, baseSkill + b.men + gradeMod + Math.floor(Math.random() * 3))),
                kote: Math.min(99, Math.max(10, baseSkill + b.kote + gradeMod + Math.floor(Math.random() * 3))),
                do: Math.min(99, Math.max(10, baseSkill + b.do + gradeMod + Math.floor(Math.random() * 3))),
                tsuki: Math.min(99, Math.max(10, baseSkill + b.tsuki + gradeMod + Math.floor(Math.random() * 3))),
            };

            // 中堅・副将・大将、あるいは上位ラウンドでは得意技にボーナスを付与して必殺技を解放（全国決勝大将は96〜99神域）
            let favBonus = 7 + Math.floor(Math.random() * 5);
            if (isNational && roundStep >= 4 && i >= 3) {
                favBonus = 14 + Math.floor(Math.random() * 5);
            } else if (isNational && roundStep >= 3 && i >= 4) {
                favBonus = 11 + Math.floor(Math.random() * 4);
            } else if (i >= 2 || roundStep >= 1 || isNational) {
                favBonus = 7 + Math.floor(Math.random() * 5);
            }
            skills[favTechStat] = Math.min(99, skills[favTechStat] + favBonus);

            const memberName = `${getRandomItem(SURNAMES)} ${getRandomItem(FIRSTNAMES)}`;
            const memberRole = `${gradeLabel}・${POS_NAMES[i]} (${arch.typeName})`;

            // トーナメント勝ち上がり進行（roundStep）に応じた疲労度の初期付与（1勝につき約12〜15%）
            const memberFatigue = Math.min(65, Math.max(0, roundStep * 14 + (Math.floor(Math.random() * 5) - 2)));

            members.push({
                name: memberName,
                fullName: memberName,
                grade: grade,
                role: memberRole,
                hp: Math.min(9, Math.max(3, baseHp)),
                maxHealth: Math.min(9, Math.max(3, baseHp)),
                fatigue: memberFatigue,
                str: str,
                agi: agi,
                spi: spi,
                skills: skills,
                specialTechnique: specialTech,
                stance: stance,
                face: window.FaceGenerator ? window.FaceGenerator.generateFace({
                    seed: `${schoolName}_${pref}_${i}_${roundStep}_${memberName}`,
                    name: memberName
                }) : null,
            });
        }

        const tierDesc = schoolTier.label ? `【${schoolTier.label}】` : '';
        return {
            schoolName: schoolName,
            pref: pref,
            tier: schoolTier.tier,
            shortDesc: isNational
                ? `${pref}代表${tierDesc}。高校2年間鍛え抜かれた個性と実力ある新チーム布陣。`
                : `${pref}の強豪校${tierDesc}。2年間鍛え上げた2年生主力の多彩な布陣。`,
            members: members,
        };
    }

    // 固定他校リストから団体戦用の実在チーム配列を構築（全国選抜は他46都道府県の各県代表校＝計47校出場）
    function selectRivalTeamsForTeamTournament(isNational) {
        ensureRivalSchoolsInitialized();
        let candidates;
        if (!isNational) {
            candidates = (ClubState.rivalSchools || []).filter((s) => s.isLocal);
        } else {
            const otherPrefs = PREFECTURES.filter((p) => p !== ClubState.prefecture);
            candidates = otherPrefs
                .map((p) => getPrefectureRepresentativeSchool(p).school)
                .filter(Boolean);
        }
        return candidates
            .map((sc) => buildRivalTeamForTournament(sc, isNational))
            .filter(Boolean);
    }

    // 12月3週：地区大会（都道府県予選・8校実在トーナメント：準々決勝、準決勝、決勝）
    function triggerDistrictTournament() {
        const pref = ClubState.prefecture;
        const roundNames = ['地区予選 準々決勝', '地区予選 準決勝', '地区予選 決勝戦'];
        const rivalTeams = selectRivalTeamsForTeamTournament(false);
        const rounds = roundNames.map((rName, idx) => ({
            roundIndex: idx,
            roundName: rName,
            oppTeam: null, // ブラケットの勝ち上がり実在チームを自動同期
        }));

        ClubState.currentMatchData = {
            type: 'district',
            title: `第${ClubState.year}期 ${pref}大会（地区予選）`,
            rounds: rounds,
            initialRivalTeams: rivalTeams,
            currentRoundIdx: 0,
            activeBouts: null,
            isTournamentOver: false,
            rankAchieved: null,
        };
        ensureTeamTournamentBracket(ClubState.currentMatchData);

        ClubState.viewPhase = 'match_sim';
        setupCurrentBouts();
        saveClubData();
        renderClubUI();
    }

    // 全国大会用：指定県を除いた重複なしシャッフル済み都道府県リストを生成
    function createShuffledPrefPool(excludePrefs = []) {
        const excludeSet = new Set(excludePrefs.filter(Boolean));
        const pool = PREFECTURES.filter((p) => !excludeSet.has(p));
        for (let i = pool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = pool[i];
            pool[i] = pool[j];
            pool[j] = tmp;
        }
        return pool;
    }

    // 3月4週：全国選抜大会（全47都道府県代表・64枠ベース6回戦制・1回戦シードあり）
    function triggerNationalTournament() {
        const roundNames = ['全国選抜 1回戦', '全国選抜 2回戦', '全国選抜 3回戦', '全国選抜 準々決勝', '全国選抜 準決勝', '全国選抜 決勝戦'];
        const rivalTeams = selectRivalTeamsForTeamTournament(true);
        const rounds = roundNames.map((rName, idx) => ({
            roundIndex: idx,
            roundName: rName,
            oppTeam: null, // ブラケットの勝ち上がり実在チームを自動同期
        }));

        ClubState.currentMatchData = {
            type: 'national',
            title: `第${ClubState.year}回 全国高等学校剣道選抜大会`,
            rounds: rounds,
            initialRivalTeams: rivalTeams,
            currentRoundIdx: 0,
            activeBouts: null,
            isTournamentOver: false,
            rankAchieved: null,
        };
        ensureTeamTournamentBracket(ClubState.currentMatchData);

        ClubState.viewPhase = 'match_sim';
        setupCurrentBouts();
        saveClubData();
        renderClubUI();
    }

    // 実在チームデータ同士の団体戦をシミュレーション（勝者・勝数・連戦疲労反映）
    function simulateRivalTeamMatch(teamA, teamB) {
        const calcTeamEffPower = (td) => {
            if (!td || !Array.isArray(td.members)) return 1000;
            return td.members.reduce((sum, m) => {
                const f = Math.min(80, Math.max(0, m.fatigue || 0));
                const hpMod = Math.max(0.55, 1 - (f / 180));
                return sum + getMemberCombatPower(m) * hpMod;
            }, 0);
        };
        const pA = calcTeamEffPower(teamA);
        const pB = calcTeamEffPower(teamB);
        // 5人戦なので単発個人戦より戦力差が勝率に反映されやすい（2乗比）
        const wA = pA * pA;
        const wB = pB * pB;
        const winProbA = wA / Math.max(1, wA + wB);
        const winner = (Math.random() < winProbA) ? 'playerA' : 'playerB';
        const diffRatio = Math.abs(pA - pB) / Math.max(1, pA + pB);
        const winCnt = diffRatio > 0.12 ? (3 + (Math.random() < 0.6 ? 1 : 0)) : (2 + Math.floor(Math.random() * 2));
        const loseCnt = Math.min(winCnt - 1, Math.max(0, Math.floor(Math.random() * winCnt)));
        return { winner, winCnt, loseCnt };
    }

    // 団体戦勝ち上がりチームの全メンバーに連戦疲労を付与したクローンを返す
    function cloneTeamWithBoutFatigue(teamNode) {
        if (!teamNode) return null;
        if (!teamNode.teamData || !Array.isArray(teamNode.teamData.members)) return teamNode;
        const nextMembers = teamNode.teamData.members.map((m) => {
            const boutFatigue = 12 + Math.floor(Math.random() * 4); // 12〜15%
            const intervalHeal = rollRoundIntervalRecovery(); // 試合間インターバル回復 8〜18%
            const postBoutFatigue = Math.min(65, (m.fatigue || 0) + boutFatigue);
            return {
                ...m,
                fatigue: Math.max(0, postBoutFatigue - intervalHeal),
            };
        });
        return {
            ...teamNode,
            teamData: {
                ...teamNode.teamData,
                members: nextMembers,
            },
        };
    }

    // 団体戦用トーナメント表（ブラケット）の生成・進行同期（実在固定校＆既存セーブデータ両対応）
    function ensureTeamTournamentBracket(match) {
        if (!match || match.isIndividual || !match.rounds || !match.rounds.length) return null;
        const totalRounds = match.rounds.length; // district: 3 (8校), national: 5 (32校)
        const totalSlots = Math.pow(2, totalRounds);
        const isNational = match.type === 'national';
        const myPref = ClubState.prefecture;
        const otherPrefs = PREFECTURES.filter((p) => p !== myPref);

        const makeTeamFighter = (schoolName, pref, isMyClub = false, teamData = null) => ({
            id: isMyClub ? 'my_team' : ((teamData && teamData.schoolId) ? teamData.schoolId : `team_${schoolName}_${pref}_${Math.random().toString(36).slice(2, 7)}`),
            schoolId: (teamData && teamData.schoolId) || null,
            name: schoolName,
            schoolName: pref || '',
            pref: pref || '',
            isMyClub: !!isMyClub,
            isPlayer: !!isMyClub,
            teamData: teamData || null,
        });

        if (!match.bracket || !match.bracket.rounds || match.bracket.rounds.length !== totalRounds) {
            const bracketRounds = [];
            for (let rIdx = 0; rIdx < totalRounds; rIdx++) {
                const matchCount = Math.pow(2, totalRounds - 1 - rIdx);
                const rName = match.rounds[rIdx]?.roundName || `${rIdx + 1}回戦`;
                const matches = [];
                for (let mIdx = 0; mIdx < matchCount; mIdx++) {
                    matches.push({
                        matchId: `r${rIdx}_m${mIdx}`,
                        roundIdx: rIdx,
                        matchIdx: mIdx,
                        playerA: null,
                        playerB: null,
                        winner: null,
                        scoreA: [],
                        scoreB: [],
                        played: false,
                        log: [],
                    });
                }
                bracketRounds.push({ roundIdx: rIdx, roundName: rName, matches });
            }

            const r0Matches = bracketRounds[0].matches;
            r0Matches[0].playerA = makeTeamFighter(ClubState.schoolName, myPref, true, null);

            // 実在固定校チーム配列（initialRivalTeams）がある場合は全枠に実在校をシード配置
            const initialTeams = Array.isArray(match.initialRivalTeams) && match.initialRivalTeams.length > 0
                ? [...match.initialRivalTeams]
                : selectRivalTeamsForTeamTournament(isNational);

            // 戦力降順ソートして上位校をシード枠へ配置
            initialTeams.sort((a, b) => (b.totalPower || 0) - (a.totalPower || 0));
            const firstRoundMatchCount = r0Matches.length; // district: 4, national(6R): 32

            if (isNational && totalRounds >= 6 && totalSlots > (1 + initialTeams.length)) {
                // 全47校（64枠ベース）：上位17校を1回戦シード（不戦勝）として均等分散配置し、2回戦へ疲労0%で事前進出
                const byeCount = Math.max(0, totalSlots - (1 + initialTeams.length)); // 64 - 47 = 17
                const byeMatchIndices = NATIONAL_BYE_MATCH_ORDER.slice(0, byeCount);
                const byeMatchSet = new Set(byeMatchIndices);

                let tCursor = 0;
                byeMatchIndices.forEach((mIdx) => {
                    const node = r0Matches[mIdx];
                    const td = initialTeams[tCursor++];
                    if (node && td) {
                        const fighter = makeTeamFighter(td.schoolName, td.pref, false, td);
                        node.playerA = fighter;
                        node.playerB = null;
                        node.isBye = true;
                        node.played = true;
                        node.winner = 'playerA';
                        node.scoreA = ['不戦勝'];
                        node.scoreB = [];
                        const nextNode = bracketRounds[1].matches[Math.floor(mIdx / 2)];
                        if (nextNode) {
                            if (mIdx % 2 === 0) nextNode.playerA = fighter;
                            else nextNode.playerB = fighter;
                        }
                    }
                });

                // 残りの29校をシャッフルして非BYEマッチ15試合の空き枠へ配置
                const restTeams = initialTeams.slice(tCursor);
                for (let i = restTeams.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    const tmp = restTeams[i]; restTeams[i] = restTeams[j]; restTeams[j] = tmp;
                }
                let rCursor = 0;
                for (let mIdx = 0; mIdx < firstRoundMatchCount; mIdx++) {
                    if (byeMatchSet.has(mIdx)) continue;
                    const node = r0Matches[mIdx];
                    if (!node.playerA && restTeams[rCursor]) {
                        const td = restTeams[rCursor++];
                        node.playerA = makeTeamFighter(td.schoolName, td.pref, false, td);
                    }
                    if (!node.playerB && restTeams[rCursor]) {
                        const td = restTeams[rCursor++];
                        node.playerB = makeTeamFighter(td.schoolName, td.pref, false, td);
                    }
                }
            } else {
                // 地区予選（8校・3回戦）または旧5回戦制互換
                const seedCoords = isNational
                    ? [
                        { m: firstRoundMatchCount - 1, side: 'playerB' },
                        { m: Math.floor(firstRoundMatchCount / 2) - 1, side: 'playerB' },
                        { m: 3, side: 'playerB' },
                        { m: 11, side: 'playerB' },
                        { m: 1, side: 'playerB' },
                        { m: 5, side: 'playerB' },
                        { m: 9, side: 'playerB' },
                        { m: 13, side: 'playerB' },
                    ]
                    : [
                        { m: firstRoundMatchCount - 1, side: 'playerB' },
                        { m: 1, side: 'playerB' },
                    ];

                let tCursor = 0;
                seedCoords.forEach((coord) => {
                    const node = r0Matches[coord.m];
                    if (node && !node[coord.side] && initialTeams[tCursor]) {
                        const td = initialTeams[tCursor++];
                        node[coord.side] = makeTeamFighter(td.schoolName, td.pref, false, td);
                    }
                });

                const restTeams = initialTeams.slice(tCursor);
                for (let i = restTeams.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    const tmp = restTeams[i]; restTeams[i] = restTeams[j]; restTeams[j] = tmp;
                }
                let rCursor = 0;
                for (let mIdx = 0; mIdx < firstRoundMatchCount; mIdx++) {
                    const node = r0Matches[mIdx];
                    if (!node.playerA && restTeams[rCursor]) {
                        const td = restTeams[rCursor++];
                        node.playerA = makeTeamFighter(td.schoolName, td.pref, false, td);
                    }
                    if (!node.playerB && restTeams[rCursor]) {
                        const td = restTeams[rCursor++];
                        node.playerB = makeTeamFighter(td.schoolName, td.pref, false, td);
                    }
                }
            }

            // 1回戦の対戦相手を match.rounds[0].oppTeam に設定
            if (r0Matches[0].playerB && r0Matches[0].playerB.teamData) {
                match.rounds[0].oppTeam = r0Matches[0].playerB.teamData;
            }
            // initialRivalTeams はブラケットに格納済みのため軽量化のため削除
            delete match.initialRivalTeams;

            match.bracket = {
                type: match.type,
                isTeamBracket: true,
                isPersistentRivalBracket: true,
                totalSlots: totalSlots,
                totalRounds: totalRounds,
                currentRoundIdx: match.currentRoundIdx || 0,
                rounds: bracketRounds,
            };
        }

        const bracket = match.bracket;
        bracket.currentRoundIdx = match.currentRoundIdx || 0;
        const isPersistent = !!bracket.isPersistentRivalBracket;

        const simDummyScore = () => {
            const winCnt = 2 + Math.floor(Math.random() * 3);
            const loseCnt = Math.floor(Math.random() * winCnt);
            return [winCnt, loseCnt];
        };

        for (let rIdx = 0; rIdx < totalRounds; rIdx++) {
            const bRound = bracket.rounds[rIdx];
            if (!bRound) continue;

            if (rIdx < match.currentRoundIdx) {
                bRound.matches.forEach((node, mIdx) => {
                    if (!node.played && node.playerA && node.playerB) {
                        node.played = true;
                        if (mIdx === 0) {
                            // 自校は過去ラウンドを勝利突破済み
                            node.winner = 'playerA';
                            if (!node.scoreA || !node.scoreA.length) {
                                node.scoreA = ['勝'];
                                node.scoreB = ['敗'];
                            }
                        } else if (isPersistent && node.playerA.teamData && node.playerB.teamData) {
                            // 実在固定校同士の5人チーム戦力シミュレーション
                            const sim = simulateRivalTeamMatch(node.playerA.teamData, node.playerB.teamData);
                            node.winner = sim.winner;
                            node.scoreA = sim.winner === 'playerA' ? [`${sim.winCnt}勝`] : [`${sim.loseCnt}勝`];
                            node.scoreB = sim.winner === 'playerB' ? [`${sim.winCnt}勝`] : [`${sim.loseCnt}勝`];
                        } else {
                            // 旧セーブデータ互換フォールバック
                            const nextRoundOppName = match.rounds[rIdx + 1]?.oppTeam?.schoolName;
                            const futureOppNames = match.rounds.slice(rIdx + 1).map((r) => r?.oppTeam?.schoolName).filter(Boolean);
                            const isAFuture = (nextRoundOppName && node.playerA.name === nextRoundOppName) || futureOppNames.includes(node.playerA.name);
                            const isBFuture = (nextRoundOppName && node.playerB.name === nextRoundOppName) || futureOppNames.includes(node.playerB.name);
                            if (isAFuture && !isBFuture) node.winner = 'playerA';
                            else if (isBFuture && !isAFuture) node.winner = 'playerB';
                            else node.winner = Math.random() < 0.5 ? 'playerA' : 'playerB';
                            const [w, l] = simDummyScore();
                            node.scoreA = node.winner === 'playerA' ? [`${w}勝`] : [`${l}勝`];
                            node.scoreB = node.winner === 'playerB' ? [`${w}勝`] : [`${l}勝`];
                        }
                    }

                    // 勝者を次ラウンドへ進出（実在チームは連戦疲労を反映）
                    const nextRound = bracket.rounds[rIdx + 1];
                    if (nextRound && node.played && node.winner) {
                        const rawWinner = node.winner === 'playerA' ? node.playerA : node.playerB;
                        const nextMatchIdx = Math.floor(mIdx / 2);
                        const isNextA = (mIdx % 2 === 0);
                        const targetNextNode = nextRound.matches[nextMatchIdx];
                        if (targetNextNode) {
                            const existingTarget = isNextA ? targetNextNode.playerA : targetNextNode.playerB;
                            if (!existingTarget) {
                                const advancedTeam = (!rawWinner.isMyClub && isPersistent && !node.isBye)
                                    ? cloneTeamWithBoutFatigue(rawWinner)
                                    : rawWinner;
                                if (isNextA) targetNextNode.playerA = advancedTeam;
                                else targetNextNode.playerB = advancedTeam;
                            }
                        }
                    }
                });
            }

            // 自校マッチ（mIdx === 0）と match.rounds[rIdx].oppTeam を双方向同期
            if (rIdx <= match.currentRoundIdx) {
                const myMatch = bRound.matches[0];
                if (myMatch) {
                    if (!myMatch.playerA) {
                        myMatch.playerA = makeTeamFighter(ClubState.schoolName, myPref, true, null);
                    }
                    if (isPersistent && myMatch.playerB && myMatch.playerB.teamData) {
                        // 実在勝ち上がりチームを対戦相手として同期
                        match.rounds[rIdx].oppTeam = myMatch.playerB.teamData;
                    } else {
                        const oppTeam = match.rounds[rIdx]?.oppTeam;
                        if (oppTeam && (!myMatch.playerB || myMatch.playerB.name !== oppTeam.schoolName)) {
                            myMatch.playerB = makeTeamFighter(oppTeam.schoolName, oppTeam.pref, false, oppTeam);
                        }
                    }
                }
            }
        }

        // 現在ラウンドの団体戦が終了していれば結果をブラケットへ反映
        const curBouts = match.activeBouts;
        const curMyNode = bracket.rounds[match.currentRoundIdx]?.matches?.[0];
        if (curBouts && !curBouts.isIndividual && curBouts.isFinished && curMyNode) {
            curMyNode.played = true;
            curMyNode.winner = curBouts.finalResult === 'win' ? 'playerA' : 'playerB';
            curMyNode.scoreA = [`${curBouts.myWins || 0}勝`];
            curMyNode.scoreB = [`${curBouts.enemyWins || 0}勝`];
        }

        return bracket;
    }

    // 大会終了時に未消化ラウンドを最後までシミュレートし、他校選手・他校の戦歴および全国大会最高順位を記録
    function recordTournamentRivalHighlights(match) {
        if (!match) return;
        if (!match.isIndividual) {
            ensureTeamTournamentBracket(match);
        }
        if (!match.bracket || !Array.isArray(match.bracket.rounds)) return;
        const rounds = match.bracket.rounds;
        const totalRounds = rounds.length;
        if (totalRounds < 2) return;

        // 自校が途中敗退した場合でも、残りラウンドの勝敗を確定させて優勝・準優勝・ベスト4・ベスト8を決定する
        for (let r = 0; r < totalRounds; r++) {
            const curRound = rounds[r];
            const nextRound = rounds[r + 1];
            if (!curRound || !Array.isArray(curRound.matches)) continue;
            curRound.matches.forEach((node, mIdx) => {
                if (node.isBye) return;
                if (!node.played && node.playerA && node.playerB) {
                    node.played = true;
                    if (match.isIndividual) {
                        const pA = getMemberCombatPower(node.playerA);
                        const pB = getMemberCombatPower(node.playerB);
                        const winRateA = pA / Math.max(1, pA + pB);
                        node.winner = (Math.random() < winRateA) ? 'playerA' : 'playerB';
                    } else if (node.playerA.teamData && node.playerB.teamData) {
                        const sim = simulateRivalTeamMatch(node.playerA.teamData, node.playerB.teamData);
                        node.winner = sim.winner;
                    } else {
                        node.winner = Math.random() < 0.5 ? 'playerA' : 'playerB';
                    }
                }
                if (nextRound && node.played && node.winner) {
                    const winnerEntity = node.winner === 'playerA' ? node.playerA : node.playerB;
                    const nextMatchIdx = Math.floor(mIdx / 2);
                    const isNextA = (mIdx % 2 === 0);
                    const targetNode = nextRound.matches[nextMatchIdx];
                    if (targetNode) {
                        if (isNextA && !targetNode.playerA) targetNode.playerA = winnerEntity;
                        if (!isNextA && !targetNode.playerB) targetNode.playerB = winnerEntity;
                    }
                }
            });
        }

        if (match.isIndividual) {
            const isNat = match.type === 'interhigh_national';
            const labelPrefix = isNat ? 'IH全国' : '県個人';
            const histField = isNat ? 'interhighNationalResult' : 'interhighDistrictResult';
            const firstRound = rounds[0];
            const qfRound = totalRounds >= 3 ? rounds[totalRounds - 3] : null;
            const semiRound = rounds[totalRounds - 2];
            const finalRound = rounds[totalRounds - 1];
            const recordedMemberIds = new Set();

            const recordFighterOnce = (f, rankText) => {
                if (!f || f.isMyClub || !f.rivalMemberId || recordedMemberIds.has(f.rivalMemberId)) return;
                recordedMemberIds.add(f.rivalMemberId);
                recordRivalMemberHighlight(f.rivalMemberId, `${f.grade || 3}年 ${labelPrefix}${rankText}`);
            };

            // 1. 決勝進出（優勝・準優勝）
            if (finalRound && finalRound.matches && finalRound.matches[0]) {
                const fm = finalRound.matches[0];
                const finalists = [
                    { f: fm.playerA, side: 'playerA' },
                    { f: fm.playerB, side: 'playerB' },
                ];
                let rivalQualifierId = null;
                finalists.forEach(({ f, side }) => {
                    if (!f || f.isMyClub || !f.rivalMemberId) return;
                    const isChamp = fm.played && fm.winner === side;
                    const rankText = isChamp ? '優勝' : '準優勝';
                    recordFighterOnce(f, rankText);
                    if (f.schoolId) {
                        recordRivalSchoolYearHistory(f.schoolId, histField, rankText);
                        if (isNat) {
                            updateRivalSchoolBestRank(f.schoolId, 'bestIhNationalRank', isChamp ? 'win' : 'runnerUp');
                            if (isChamp) {
                                recordRivalSchoolAchievement(f.schoolId, 'ihNationalWins');
                            }
                        }
                    }
                    if (match.type === 'interhigh_district' && !rivalQualifierId) {
                        rivalQualifierId = f.rivalMemberId;
                    }
                });
                if (match.type === 'interhigh_district') {
                    ClubState.lastInterhighDistrictRivalQualifierId = rivalQualifierId;
                }
            }
            // 2. 準決勝進出（ベスト4）
            if (semiRound && Array.isArray(semiRound.matches)) {
                semiRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((f) => {
                        if (f && !f.isMyClub && f.rivalMemberId) {
                            recordFighterOnce(f, 'ベスト4');
                            if (f.schoolId) {
                                recordRivalSchoolYearHistory(f.schoolId, histField, 'ベスト4');
                                if (isNat) {
                                    updateRivalSchoolBestRank(f.schoolId, 'bestIhNationalRank', 'best4');
                                }
                            }
                        }
                    });
                });
            }
            // 3. 準々決勝進出（ベスト8）
            if (qfRound && Array.isArray(qfRound.matches)) {
                qfRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((f) => {
                        if (f && !f.isMyClub) {
                            recordFighterOnce(f, 'ベスト8');
                            if (f.schoolId) {
                                recordRivalSchoolYearHistory(f.schoolId, histField, 'ベスト8');
                                if (isNat) {
                                    updateRivalSchoolBestRank(f.schoolId, 'bestIhNationalRank', 'best8');
                                }
                            }
                        }
                    });
                });
            }
            // 4. 出場（1回戦・シード含む全員。全国大会は個人戦歴にも「出場」を記録）
            if (firstRound && Array.isArray(firstRound.matches)) {
                firstRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((f) => {
                        if (f && !f.isMyClub) {
                            if (isNat) recordFighterOnce(f, '出場');
                            if (f.schoolId) {
                                recordRivalSchoolYearHistory(f.schoolId, histField, '出場');
                                if (isNat) {
                                    updateRivalSchoolBestRank(f.schoolId, 'bestIhNationalRank', 'participated');
                                }
                            }
                        }
                    });
                });
            }
        } else {
            const isNat = match.type === 'national';
            const labelPrefix = isNat ? '全国選抜' : '地区団体';
            const histField = isNat ? 'nationalResult' : 'districtResult';
            const firstRound = rounds[0];
            const qfRound = totalRounds >= 4 ? rounds[totalRounds - 3] : null;
            const semiRound = rounds[totalRounds - 2];
            const finalRound = rounds[totalRounds - 1];
            const recordedMemberIds = new Set();

            const recordTeamHighlightOnce = (teamNode, rankText) => {
                if (!teamNode || teamNode.isMyClub || !teamNode.teamData || !Array.isArray(teamNode.teamData.members)) return;
                teamNode.teamData.members.forEach((m) => {
                    if (m && m.rivalMemberId && !recordedMemberIds.has(m.rivalMemberId)) {
                        recordedMemberIds.add(m.rivalMemberId);
                        recordRivalMemberHighlight(m.rivalMemberId, `${m.grade || 2}年 ${labelPrefix}${rankText}`);
                    }
                });
            };

            // 1. 決勝進出（優勝・準優勝）
            if (finalRound && finalRound.matches && finalRound.matches[0]) {
                const fm = finalRound.matches[0];
                [
                    { t: fm.playerA, side: 'playerA' },
                    { t: fm.playerB, side: 'playerB' },
                ].forEach(({ t, side }) => {
                    if (!t || t.isMyClub) return;
                    const isChamp = fm.played && fm.winner === side;
                    const rankText = isChamp ? '優勝' : '準優勝';
                    recordTeamHighlightOnce(t, rankText);
                    if (t.schoolId) {
                        recordRivalSchoolYearHistory(t.schoolId, histField, rankText);
                        if (isNat) {
                            updateRivalSchoolBestRank(t.schoolId, 'bestNationalTeamRank', isChamp ? 'win' : 'runnerUp');
                        }
                    }
                    if (isChamp && t.schoolId) {
                        recordRivalSchoolAchievement(t.schoolId, isNat ? 'nationalWins' : 'districtWins');
                    }
                });
            }
            // 2. 準決勝進出（ベスト4）
            if (semiRound && Array.isArray(semiRound.matches)) {
                semiRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((t) => {
                        recordTeamHighlightOnce(t, 'ベスト4');
                        if (t && !t.isMyClub && t.schoolId) {
                            recordRivalSchoolYearHistory(t.schoolId, histField, 'ベスト4');
                            if (isNat) {
                                updateRivalSchoolBestRank(t.schoolId, 'bestNationalTeamRank', 'best4');
                            }
                        }
                    });
                });
            }
            // 3. 準々決勝進出（ベスト8）
            if (qfRound && Array.isArray(qfRound.matches)) {
                qfRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((t) => {
                        if (isNat) recordTeamHighlightOnce(t, 'ベスト8');
                        if (t && !t.isMyClub && t.schoolId) {
                            recordRivalSchoolYearHistory(t.schoolId, histField, 'ベスト8');
                            if (isNat) {
                                updateRivalSchoolBestRank(t.schoolId, 'bestNationalTeamRank', 'best8');
                            }
                        }
                    });
                });
            }
            // 4. 出場（1回戦・シード含む全出場校。全国大会は個人戦歴にも「出場」を記録）
            if (firstRound && Array.isArray(firstRound.matches)) {
                firstRound.matches.forEach((m) => {
                    [m.playerA, m.playerB].forEach((t) => {
                        if (isNat) recordTeamHighlightOnce(t, '出場');
                        if (t && !t.isMyClub && t.schoolId) {
                            recordRivalSchoolYearHistory(t.schoolId, histField, isNat ? '出場' : '初戦敗退');
                            if (isNat) {
                                updateRivalSchoolBestRank(t.schoolId, 'bestNationalTeamRank', 'participated');
                            }
                        }
                    });
                });
            }
        }
    }

    // 自校が不出場だった年の全国大会（8月IH個人94名・3月全国選抜団体47校）を裏で全47都道府県シミュレーションし戦歴＆速報を記録
    function simulateBackgroundNationalTournament(type) {
        ensureRivalSchoolsInitialized();
        const isIndividual = (type === 'interhigh_national');
        const totalRounds = isIndividual ? 7 : 6;
        const totalSlots = isIndividual ? 128 : 64;
        const firstRoundMatches = totalSlots / 2;
        const roundNames = isIndividual
            ? ['1回戦', '2回戦', '3回戦', '4回戦', '準々決勝', '準決勝', '決勝戦']
            : ['1回戦', '2回戦', '3回戦', '準々決勝', '準決勝', '決勝戦'];

        const rounds = [];
        for (let r = 0; r < totalRounds; r++) {
            const matchCount = Math.pow(2, totalRounds - 1 - r);
            const matches = [];
            for (let m = 0; m < matchCount; m++) {
                matches.push({
                    matchId: `bg_r${r}_m${m}`,
                    roundIdx: r,
                    roundName: roundNames[r],
                    matchIdx: m,
                    playerA: null,
                    playerB: null,
                    winner: null,
                    scoreA: [],
                    scoreB: [],
                    played: false,
                    log: [],
                });
            }
            rounds.push({ roundIdx: r, roundName: roundNames[r], matches });
        }

        // 全47都道府県から各1代表を選出
        const localSchools = (ClubState.rivalSchools || []).filter((s) => s.isLocal);
        const otherPrefs = PREFECTURES.filter((p) => p !== ClubState.prefecture);

        const entries = [];
        if (isIndividual) {
            // 全47都道府県から各県2名（計94名）を選出
            const usedBgIds = new Set();
            const pushBgFighter = (m, sc) => {
                if (!m || !sc || usedBgIds.has(m.id)) return false;
                usedBgIds.add(m.id);
                entries.push(buildRivalIndividualFighter(m, sc, true));
                return true;
            };
            // 自県ライバルから県予選通過者2名（不足時は自県最強上位から補完）
            let localCount = 0;
            const rawMyPrefReps = ClubState.prefectureIhChampions && ClubState.prefectureIhChampions[ClubState.prefecture];
            const myPrefRepIds = Array.isArray(rawMyPrefReps) ? [...rawMyPrefReps] : (rawMyPrefReps ? [rawMyPrefReps] : []);
            if (ClubState.lastInterhighDistrictRivalQualifierId && !myPrefRepIds.includes(ClubState.lastInterhighDistrictRivalQualifierId)) {
                myPrefRepIds.push(ClubState.lastInterhighDistrictRivalQualifierId);
            }
            for (let i = 0; i < myPrefRepIds.length && localCount < 2; i++) {
                const qm = findRivalMemberById(myPrefRepIds[i]);
                if (qm) {
                    const sc = localSchools.find((s) => s.id === qm.schoolId);
                    if (sc && pushBgFighter(qm, sc)) localCount++;
                }
            }
            if (localCount < 2 && localSchools.length > 0) {
                const allLocal = localSchools.flatMap((sc) => (sc.members || []).map((m) => ({ m, sc })));
                allLocal.sort((a, b) => getMemberCombatPower(b.m) - getMemberCombatPower(a.m));
                for (let i = 0; i < allLocal.length && localCount < 2; i++) {
                    if (pushBgFighter(allLocal[i].m, allLocal[i].sc)) localCount++;
                }
            }
            // 他46都道府県から各県2名（県予選優勝・準優勝。不足時は戦力上位から補完）
            otherPrefs.forEach((otherPref) => {
                const prefSchools = (ClubState.rivalSchools || []).filter((s) => !s.isLocal && s.pref === otherPref);
                let prefCount = 0;
                const rawIhChamp = ClubState.prefectureIhChampions && ClubState.prefectureIhChampions[otherPref];
                const ihChampIds = Array.isArray(rawIhChamp) ? rawIhChamp : (rawIhChamp ? [rawIhChamp] : []);
                for (let k = 0; k < ihChampIds.length && prefCount < 2; k++) {
                    const cid = ihChampIds[k];
                    if (!cid || usedBgIds.has(cid)) continue;
                    for (let i = 0; i < prefSchools.length; i++) {
                        const fm = (prefSchools[i].members || []).find((m) => m.id === cid);
                        if (fm && pushBgFighter(fm, prefSchools[i])) {
                            prefCount++;
                            break;
                        }
                    }
                }
                if (prefCount < 2) {
                    const allM = prefSchools.flatMap((sc) => (sc.members || []).map((m) => ({ m, sc })));
                    allM.sort((a, b) => getMemberCombatPower(b.m) - getMemberCombatPower(a.m));
                    for (let i = 0; i < allM.length && prefCount < 2; i++) {
                        if (pushBgFighter(allM[i].m, allM[i].sc)) prefCount++;
                    }
                }
            });
            entries.sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
        } else {
            // 団体戦：自県（地区優勝他校または自県ライバル最強校）1校＋他46都道府県の各県代表校46校＝47校
            const myPrefRep = getPrefectureRepresentativeSchool(ClubState.prefecture).school;
            let localRepSchool = (myPrefRep && !myPrefRep.isMyClub && myPrefRep.id !== 'my_school') ? myPrefRep : null;
            if (!localRepSchool) {
                const sortedLocal = [...localSchools].sort((a, b) => getOrderTeamPowerForSchool(b) - getOrderTeamPowerForSchool(a));
                localRepSchool = sortedLocal[0] || null;
            }
            const otherRepSchools = otherPrefs.map((p) => getPrefectureRepresentativeSchool(p).school).filter(Boolean);
            const allTargetSchools = [...(localRepSchool ? [localRepSchool] : []), ...otherRepSchools];
            allTargetSchools.forEach((sc) => {
                const td = buildRivalTeamForTournament(sc, true);
                if (td) {
                    entries.push({
                        id: td.schoolId,
                        schoolId: td.schoolId,
                        name: td.schoolName,
                        schoolName: td.pref,
                        pref: td.pref,
                        isMyClub: false,
                        isPlayer: false,
                        teamData: td,
                    });
                }
            });
            entries.sort((a, b) => ((b.teamData && b.teamData.totalPower) || 0) - ((a.teamData && a.teamData.totalPower) || 0));
        }

        const byeCount = Math.max(0, totalSlots - entries.length);
        const byeOrder = isIndividual ? NATIONAL_128_BYE_MATCH_ORDER : NATIONAL_BYE_MATCH_ORDER;
        const byeMatchIndices = byeOrder.slice(0, byeCount);
        const byeMatchSet = new Set(byeMatchIndices);
        let cursor = 0;

        byeMatchIndices.forEach((mIdx) => {
            const node = rounds[0].matches[mIdx];
            const seed = entries[cursor++];
            if (node && seed) {
                node.playerA = seed;
                node.playerB = null;
                node.isBye = true;
                node.played = true;
                node.winner = 'playerA';
                node.scoreA = ['不戦勝'];
                const nextNode = rounds[1].matches[Math.floor(mIdx / 2)];
                if (nextNode) {
                    if (mIdx % 2 === 0) nextNode.playerA = seed;
                    else nextNode.playerB = seed;
                }
            }
        });

        const rest = entries.slice(cursor);
        for (let i = rest.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            const tmp = rest[i]; rest[i] = rest[j]; rest[j] = tmp;
        }
        let rCursor = 0;
        for (let mIdx = 0; mIdx < firstRoundMatches; mIdx++) {
            if (byeMatchSet.has(mIdx)) continue;
            const node = rounds[0].matches[mIdx];
            if (!node.playerA && rest[rCursor]) node.playerA = rest[rCursor++];
            if (!node.playerB && rest[rCursor]) node.playerB = rest[rCursor++];
        }

        const bgMatch = {
            type: type,
            isIndividual: isIndividual,
            rounds: rounds,
            bracket: {
                type: type,
                isTeamBracket: !isIndividual,
                isPersistentRivalBracket: true,
                totalSlots: totalSlots,
                totalRounds: totalRounds,
                currentRoundIdx: totalRounds - 1,
                rounds: rounds,
            },
        };

        // 全6回戦をシミュレート＆全47校・選手の戦歴＆年度成績を記録
        recordTournamentRivalHighlights(bgMatch);

        // 活動日誌に全国優勝・準優勝の速報を掲載
        const finalMatch = rounds[totalRounds - 1] && rounds[totalRounds - 1].matches[0];
        if (finalMatch && finalMatch.played && finalMatch.winner) {
            const champ = finalMatch.winner === 'playerA' ? finalMatch.playerA : finalMatch.playerB;
            const runnerUp = finalMatch.winner === 'playerA' ? finalMatch.playerB : finalMatch.playerA;
            if (champ) {
                if (isIndividual) {
                    ClubState.activityLog.unshift(
                        `📰【${ClubState.year}年目 8月1週・全国結果】インターハイ個人戦は【${champ.pref}・${champ.schoolName} ${champ.fullName || champ.name}（${champ.grade || 3}年）】が全国制覇！${runnerUp ? `（準優勝：${runnerUp.schoolName} ${runnerUp.fullName || runnerUp.name}）` : ''}`
                    );
                } else {
                    ClubState.activityLog.unshift(
                        `📰【${ClubState.year}年目 3月4週・全国結果】全国高校選抜大会は【${champ.pref}代表・${champ.name}】が日本一に輝きました！${runnerUp ? `（準優勝：${runnerUp.pref}・${runnerUp.name}）` : ''}`
                    );
                }
            }
        }
    }

    function setupCurrentBouts() {
        const match = ClubState.currentMatchData;
        if (!match) return;

        const round = match.rounds[match.currentRoundIdx];
        const bouts = [];

        // 個人戦トーナメント（ブラケット方式）のマッチング処理
        if (match.isIndividual && match.bracket) {
            // データの自己修復と他校同士の自動シミュレート
            reconcileBracketData(match.bracket);
            autoSimulateOtherMatches(match.bracket, match.currentRoundIdx);

            const rIdx = match.currentRoundIdx;
            const bracketRound = match.bracket.rounds[rIdx];
            if (!bracketRound) return;

            // 現在のラウンドで自校選手が出場するマッチを抽出
            const clubMatches = bracketRound.matches.filter((m) => {
                return (m.playerA && m.playerA.isMyClub) || (m.playerB && m.playerB.isMyClub);
            });

            clubMatches.forEach((m, idx) => {
                const isIntra = !!(m.playerA && m.playerA.isMyClub && m.playerB && m.playerB.isMyClub);
                let myFighter, enemyFighter;

                if (isIntra) {
                    // 同門対決：主将を myFighter、仲間を enemyFighter
                    if (m.playerA.isPlayer) {
                        myFighter = m.playerA;
                        enemyFighter = m.playerB;
                    } else {
                        myFighter = m.playerB;
                        enemyFighter = m.playerA;
                    }
                } else if (m.playerA && m.playerA.isMyClub) {
                    myFighter = m.playerA;
                    enemyFighter = m.playerB;
                } else {
                    myFighter = m.playerB;
                    enemyFighter = m.playerA;
                }

                const myMemberObj = getRealClubMember(myFighter) || ClubState.members.find((item) => item.id === myFighter.id) || ClubState.members[0];
                const enemyMemberObj = isIntra
                    ? (getRealClubMember(enemyFighter) || ClubState.members.find((item) => item.id === enemyFighter.id) || enemyFighter)
                    : (enemyFighter ? (enemyFighter.memberRef || enemyFighter) : { name: '不戦勝', schoolName: '', hp: 6, str: 10, agi: 10, spi: 10, stance: 'chudan' });

                bouts.push({
                    posIndex: idx,
                    posName: isIntra ? '決勝戦（同門対決）' : round.roundName,
                    matchNodeRef: m,
                    myFighter: myFighter,
                    enemyFighter: enemyFighter,
                    myMember: myMemberObj,
                    enemyMember: enemyMemberObj,
                    isPlayerBout: !!myFighter.isPlayer,
                    isIntraClub: isIntra,
                    played: !!m.played,
                    winner: m.winner ? (m.winner === (m.playerA === myFighter ? 'playerA' : 'playerB') ? 'my' : 'enemy') : null,
                    myScore: m.playerA === myFighter ? (m.scoreA || []) : (m.scoreB || []),
                    enemyScore: m.playerA === myFighter ? (m.scoreB || []) : (m.scoreA || []),
                    log: m.log || [],
                    schoolName: enemyFighter ? enemyFighter.schoolName : '',
                    pref: enemyFighter ? enemyFighter.pref : '',
                    participantRef: myFighter.participantRef,
                    enemyParticipantRef: enemyFighter ? enemyFighter.participantRef : null,
                });
            });

            const firstUnplayedIdx = bouts.findIndex((b) => !b.played);
            const curIdx = firstUnplayedIdx !== -1 ? firstUnplayedIdx : (bouts.length > 0 ? bouts.length - 1 : 0);

            match.activeBouts = {
                isIndividual: true,
                roundName: round.roundName,
                schoolId: bouts.length > 0 && bouts[0].enemyMember ? (bouts[0].enemyMember.schoolId || null) : null,
                schoolName: bouts.length > 0 ? bouts[0].schoolName : '',
                pref: bouts.length > 0 ? bouts[0].pref : '',
                shortDesc: bouts.length > 0 ? (bouts[0].enemyFighter?.title || '') : '',
                bouts: bouts,
                currentBoutIndex: curIdx,
                isFinished: bouts.length === 0 || bouts.every((b) => b.played),
                finalResult: null,
            };

            // 自校選手の試合が0件（全員以前に敗退）の場合
            if (bouts.length === 0) {
                match.activeBouts.isFinished = true;
                match.activeBouts.finalResult = 'lose';
            }

            saveClubData();
            return;
        }

        // 団体戦（5人制）
        for (let i = 0; i < 5; i++) {
            const memberId = ClubState.order[i];
            const myMember = ClubState.members.find((m) => m.id === memberId) || ClubState.members[0];
            const enemyMember = round.oppTeam.members[i];

            bouts.push({
                posIndex: i,
                posName: POS_NAMES[i],
                myMember: myMember,
                enemyMember: enemyMember,
                isPlayerBout: myMember.isPlayer,
                played: false,
                winner: null, // 'my' | 'enemy' | 'draw'
                myScore: [],
                enemyScore: [],
                log: [],
            });
        }

        match.activeBouts = {
            isIndividual: false,
            roundName: round.roundName,
            schoolId: round.oppTeam ? (round.oppTeam.schoolId || null) : null,
            schoolName: round.oppTeam.schoolName,
            pref: round.oppTeam.pref,
            shortDesc: round.oppTeam.shortDesc,
            bouts: bouts,
            currentBoutIndex: 0,
            isFinished: false,
            myWins: 0,
            enemyWins: 0,
            draws: 0,
            finalResult: null,
        };
        saveClubData();
    }

    // 個人戦マッチの勝敗確定・ブラケット反映処理
    function applyIndividualMatchOutcome(bout, winnerSide, myScoreArr, enemyScoreArr, logArr) {
        const match = ClubState.currentMatchData;
        if (!match) return;

        bout.played = true;
        bout.winner = winnerSide;
        bout.myScore = myScoreArr || [];
        bout.enemyScore = enemyScoreArr || [];
        bout.log = logArr || [];

        if (!bout.isIntraClub && !bout._h2hRecorded && (winnerSide === 'my' || winnerSide === 'enemy')) {
            const oppSchoolId = (bout.enemyMember && bout.enemyMember.schoolId) || (bout.enemyFighter && bout.enemyFighter.schoolId) || null;
            if (oppSchoolId) {
                recordRivalSchoolHeadToHead(oppSchoolId, 'indiv', winnerSide === 'my' ? 'win' : 'lose');
                bout._h2hRecorded = true;
            }
        }

        const m = bout.matchNodeRef;
        const curRoundMatches = match.bracket ? match.bracket.rounds[match.currentRoundIdx]?.matches : null;
        const actualNode = curRoundMatches ? (curRoundMatches.find((item) => item.matchId === m?.matchId) || curRoundMatches[m?.matchIdx] || m) : m;

        if (actualNode && match.bracket) {
            actualNode.played = true;
            if (m && m !== actualNode) m.played = true;

            const isMyPlayerA = (actualNode.playerA === bout.myFighter || (actualNode.playerA && bout.myFighter && actualNode.playerA.id === bout.myFighter.id));
            const mySlot = isMyPlayerA ? 'playerA' : 'playerB';
            const enemySlot = isMyPlayerA ? 'playerB' : 'playerA';

            actualNode.winner = (winnerSide === 'my') ? mySlot : enemySlot;
            if (m && m !== actualNode) m.winner = actualNode.winner;

            actualNode.scoreA = isMyPlayerA ? (myScoreArr || []) : (enemyScoreArr || []);
            actualNode.scoreB = isMyPlayerA ? (enemyScoreArr || []) : (myScoreArr || []);
            actualNode.log = logArr || [];

            const winnerFighter = (winnerSide === 'my') ? bout.myFighter : bout.enemyFighter;
            const loserFighter = (winnerSide === 'my') ? bout.enemyFighter : bout.myFighter;

            // 勝者を次のラウンド枠へ進出
            const nextRound = match.bracket.rounds[match.currentRoundIdx + 1];
            if (nextRound && winnerFighter) {
                const nextMatchIdx = Math.floor(actualNode.matchIdx / 2);
                const isNextSlotA = (actualNode.matchIdx % 2 === 0);
                if (isNextSlotA) {
                    nextRound.matches[nextMatchIdx].playerA = winnerFighter;
                } else {
                    nextRound.matches[nextMatchIdx].playerB = winnerFighter;
                }
            }

            // 敗者の敗退処理（自校選手の場合）
            if (loserFighter && loserFighter.isMyClub) {
                const loserId = loserFighter.id || (loserFighter.memberRef ? loserFighter.memberRef.id : null);
                const rankLabel = getIndividualRankLabel(match.currentRoundIdx, match.bracket.totalRounds);
                if (loserFighter.participantRef) {
                    loserFighter.participantRef.isAlive = false;
                    loserFighter.participantRef.achievedRank = rankLabel;
                }
                // match.participants内の対象も確実に更新
                if (match.participants) {
                    const target = match.participants.find((p) => p.memberId === loserId || p.name === loserFighter.name);
                    if (target) {
                        target.isAlive = false;
                        target.achievedRank = rankLabel;
                    }
                }
            }

            // 勝者の生存処理（自校選手の場合）
            if (winnerFighter && winnerFighter.isMyClub) {
                const winnerId = winnerFighter.id || (winnerFighter.memberRef ? winnerFighter.memberRef.id : null);
                if (winnerFighter.participantRef) {
                    winnerFighter.participantRef.isAlive = true;
                }
                if (match.participants) {
                    const target = match.participants.find((p) => p.memberId === winnerId || p.name === winnerFighter.name);
                    if (target) {
                        target.isAlive = true;
                    }
                }
            }

            // 自校の試合終了直後、同ラウンドの他校同士の試合も即時シミュレートしてラインと次戦相手を同期
            autoSimulateOtherMatches(match.bracket, match.currentRoundIdx);
        }
    }

    // トーナメント表（ブラケットUI）のHTML生成
    function renderTournamentBracketHtml(bracket, currentRoundIdx, activeMatchId) {
        if (!bracket || !bracket.rounds) return '';

        // 過去セーブデータや未完了ノードの整合性を自動修復
        reconcileBracketData(bracket);

        const elements = [];
        bracket.rounds.forEach((round, rIdx) => {
            const isCurrentRound = (rIdx === currentRoundIdx);
            const matchesHtml = round.matches.map((m) => {
                const isActiveMatch = (m.matchId === activeMatchId);
                const pA = m.playerA;
                const pB = m.playerB;

                const renderSlot = (fighter, isSlotA) => {
                    if (!fighter) {
                        if (m.isBye) {
                            return `<div class="bracket-slot bye-slot"><span class="fighter-name-text text-muted">（シード・1回戦免除）</span></div>`;
                        }
                        return `<div class="bracket-slot empty-slot"><span class="fighter-name-text text-muted">未定</span></div>`;
                    }
                    const isWinner = m.played && ((isSlotA && m.winner === 'playerA') || (!isSlotA && m.winner === 'playerB'));
                    const isLoser = m.played && !isWinner;
                    const isMy = fighter.isMyClub;
                    const isYou = fighter.isPlayer;

                    let badgeClass = '';
                    let badgeLabel = '';
                    if (bracket.isTeamBracket) {
                        if (isMy) {
                            badgeClass = 'tag-you';
                            badgeLabel = '自校';
                        }
                    } else if (isYou) {
                        badgeClass = 'tag-you';
                        badgeLabel = '主将';
                    } else if (isMy) {
                        badgeClass = 'tag-myclub';
                        badgeLabel = '仲間';
                    }

                    const score = isSlotA ? (m.scoreA || []) : (m.scoreB || []);
                    const scoreText = m.played ? (score.length ? score.join('') : '0') : '';

                    let nameClickAttr = '';
                    let nameTitle = `${fighter.schoolName || fighter.name || ''}${fighter.pref ? ` (${fighter.pref})` : ''}`;
                    if (bracket.isTeamBracket) {
                        const targetSchoolId = isMy
                            ? 'my_school'
                            : (fighter.schoolId || (findRivalSchool(null, fighter.schoolName || fighter.name, fighter.pref)?.id) || '');
                        if (targetSchoolId) {
                            nameClickAttr = `onclick="event.stopPropagation(); window.KendoClub.openRivalSchoolRecordModal('${escapeHtml(targetSchoolId)}')"`;
                            nameTitle = `${fighter.schoolName || fighter.name}の戦績レポートを見る`;
                        }
                    } else {
                        const targetMemberId = fighter.rivalMemberId || fighter.id || '';
                        if (targetMemberId) {
                            nameClickAttr = `onclick="event.stopPropagation(); window.KendoClub.showMemberHandbook('${escapeHtml(targetMemberId)}')"`;
                            nameTitle = `${fighter.fullName || fighter.name}の生徒手帳を見る`;
                        }
                    }

                    return `
                        <div class="bracket-slot ${isMy ? 'is-my-fighter' : ''} ${isWinner ? 'is-winner' : ''} ${isLoser ? 'is-loser' : ''}">
                            <div class="bracket-slot-fighter">
                                ${badgeLabel ? `<span class="bracket-tag ${badgeClass}">${badgeLabel}</span>` : ''}
                                <span class="fighter-name-text ${nameClickAttr ? 'bracket-clickable' : ''}" ${nameClickAttr} title="${escapeHtml(nameTitle)}">${escapeHtml((!bracket.isTeamBracket && fighter.fullName) ? fighter.fullName : fighter.name)}</span>
                                <span class="fighter-school-text">${escapeHtml(fighter.schoolName)}</span>
                            </div>
                            <div class="bracket-slot-score">${scoreText}</div>
                        </div>
                    `;
                };

                return `
                    <div class="bracket-match-node ${isActiveMatch ? 'active-match-node pulse-border' : ''} ${m.played ? 'played-match' : ''}">
                        ${renderSlot(pA, true)}
                        ${renderSlot(pB, false)}
                    </div>
                `;
            }).join('');

            // ラウンド列HTML
            elements.push(`
                <div class="bracket-round-column ${isCurrentRound ? 'active-round-column' : ''}">
                    <div class="bracket-round-header">
                        <span class="round-header-name">${round.roundName}</span>
                    </div>
                    <div class="bracket-matches-list">
                        ${matchesHtml}
                    </div>
                </div>
            `);

            // 次ラウンドへの接続線（コネクタ列）
            const nextRound = bracket.rounds[rIdx + 1];
            if (nextRound && nextRound.matches) {
                const connectorNodesHtml = nextRound.matches.map((nextM, mIdx) => {
                    const topMatch = round.matches[mIdx * 2];
                    const bottomMatch = round.matches[mIdx * 2 + 1];

                    // 勝者判定（どのような保存形式・タイミングでも確実に判定）
                    const getFighterWinner = (m) => {
                        if (!m || !m.played) return null;
                        if (m.winner === 'playerA') return m.playerA;
                        if (m.winner === 'playerB') return m.playerB;
                        if (m.winner === 'my') return (m.playerA && m.playerA.isMyClub) ? m.playerA : m.playerB;
                        if (m.winner === 'enemy') return (m.playerA && !m.playerA.isMyClub) ? m.playerA : m.playerB;
                        if (Array.isArray(m.scoreA) && m.scoreA.length > 0) return m.playerA;
                        if (Array.isArray(m.scoreB) && m.scoreB.length > 0) return m.playerB;
                        return m.playerA || m.playerB;
                    };

                    const topWinner = getFighterWinner(topMatch);
                    const bottomWinner = getFighterWinner(bottomMatch);

                    const isTopMy = topWinner && !!topWinner.isMyClub;
                    const isBottomMy = bottomWinner && !!bottomWinner.isMyClub;

                    const topWireClass = topMatch && topMatch.played
                        ? (isTopMy ? 'wire-my' : 'wire-win')
                        : 'wire-default';
                    const bottomWireClass = bottomMatch && bottomMatch.played
                        ? (isBottomMy ? 'wire-my' : 'wire-win')
                        : 'wire-default';

                    // 次ラウンドへの合流線判定
                    let exitWireClass = 'wire-default';
                    const nextSlotFighter = (mIdx % 2 === 0) ? nextM?.playerA : nextM?.playerB;
                    const activeAdvancingFighter = nextSlotFighter || topWinner || bottomWinner;
                    if (activeAdvancingFighter) {
                        exitWireClass = activeAdvancingFighter.isMyClub ? 'wire-my' : 'wire-win';
                    }

                    return `
                        <div class="bracket-connector-node">
                            <svg class="bracket-wire-svg" viewBox="0 0 28 100" preserveAspectRatio="none">
                                <path class="wire-path ${topWireClass}" d="M 0,25 L 14,25 L 14,50" vector-effect="non-scaling-stroke" />
                                <path class="wire-path ${bottomWireClass}" d="M 0,75 L 14,75 L 14,50" vector-effect="non-scaling-stroke" />
                                <path class="wire-path ${exitWireClass}" d="M 14,50 L 28,50" vector-effect="non-scaling-stroke" />
                            </svg>
                        </div>
                    `;
                }).join('');

                elements.push(`
                    <div class="bracket-connector-column">
                        <div class="bracket-connector-header-spacer"></div>
                        <div class="bracket-connectors-list">
                            ${connectorNodesHtml}
                        </div>
                    </div>
                `);
            }
        });

        const columnsHtml = elements.join('');

        return `
            <div class="tournament-bracket-card">
                <div class="bracket-card-top">
                    <div class="bracket-card-top-left">
                        <span class="bracket-icon">📜</span>
                        <h3>トーナメント表（ブラケット）</h3>
                        <span class="bracket-sub">※勝者のみ次戦へ進出</span>
                    </div>
                    <button type="button" class="btn-bracket-zoom" onclick="window.KendoClub.openBracketModal()" title="トーナメント表を全画面で大きく見る">
                        🔍 拡大
                    </button>
                </div>
                <div class="bracket-scroll-wrap">
                    <div class="tournament-bracket-grid">
                        ${columnsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // 仲間AI勝敗シミュレーション
    // ───────────────────────────────────────────
    function simulateAIBout(bout) {
        const my = bout.myMember;
        const opp = bout.enemyMember;

        const mySkills = (my && my.skills) || { men: 10, kote: 10, do: 10, tsuki: 8 };
        const oppSkills = (opp && opp.skills) || { men: 10, kote: 10, do: 10, tsuki: 8 };
        const myStr = (my && my.str) || 10;
        const myAgi = (my && my.agi) || 10;
        const mySpi = (my && my.spi) || 10;
        const oppStr = (opp && opp.str) || 10;
        const oppAgi = (opp && opp.agi) || 10;
        const oppSpi = (opp && opp.spi) || 10;

        const myCondMod = (my && my.condition && CONDITION_DATA[my.condition]?.statMod) || 1.0;
        const myPower = (myStr * 1.2 + myAgi * 1.3 + mySpi * 1.1 + ((mySkills.men || 10) + (mySkills.kote || 10) + (mySkills.do || 10)) * 0.4) * myCondMod;
        const oppPower = oppStr * 1.2 + oppAgi * 1.3 + oppSpi * 1.1 + ((oppSkills.men || 10) + (oppSkills.kote || 10) + (oppSkills.do || 10)) * 0.4;

        const fatiguePenalty = Math.max(0.6, 1.0 - (((my && my.fatigue) || 0) / 100) * 0.35);
        const myFinal = myPower * fatiguePenalty;
        const total = Math.max(1, myFinal + oppPower);
        const myWinRate = Math.min(0.95, Math.max(0.05, myFinal / total));

        bout.played = true;
        bout.log = [];
        bout.myScore = [];
        bout.enemyScore = [];

        const myTechs = ['メ', 'コ', 'ド'];
        if ((mySkills.tsuki || 0) >= 12) myTechs.push('ツ');
        const oppTechs = ['メ', 'コ', 'ド'];
        if ((oppSkills.tsuki || 0) >= 12) oppTechs.push('ツ');

        const pickTech = (arr) => arr[Math.floor(Math.random() * arr.length)];
        const techFullNames = { 'メ': '面', 'コ': '小手', 'ド': '胴', 'ツ': '突き' };

        const isIndividual = ClubState.currentMatchData && ClubState.currentMatchData.isIndividual;
        const roll = Math.random();
        let simStats = null;

        if (isIndividual) {
            // 個人戦：引き分けなし（延長一本勝負で必ず決着）
            let winKana = 'メ';
            let winnerSide = 'my';
            if (roll < myWinRate) {
                winKana = pickTech(myTechs);
                bout.myScore = [winKana];
                bout.enemyScore = [];
                bout.winner = 'my';
                winnerSide = 'my';
                bout.log.push(`【延長戦】息詰まる攻防の末、${my.name}が電光石火の【${techFullNames[winKana]}】を決めて勝負あり！`);
                simStats = {
                    winningMoves: [techFullNames[winKana]],
                    hits: 1,
                    blocks: 1,
                    rounds: 4,
                    pushWins: Math.random() < 0.5 ? 1 : 0,
                };
            } else {
                winKana = pickTech(oppTechs);
                bout.myScore = [];
                bout.enemyScore = [winKana];
                bout.winner = 'enemy';
                winnerSide = 'enemy';
                bout.log.push(`【延長戦】相手の起死回生の出ばな【${techFullNames[winKana]}】に屈し惜敗…！`);
                simStats = {
                    winningMoves: [],
                    hits: 0,
                    blocks: 1,
                    rounds: 4,
                    pushWins: 0,
                };
            }
            applyIndividualMatchOutcome(bout, winnerSide, bout.myScore, bout.enemyScore, bout.log);
        } else if (roll < myWinRate * 0.55) {
            const t1 = pickTech(myTechs);
            const t2 = pickTech(myTechs);
            bout.myScore = [t1, t2];
            bout.winner = 'my';
            bout.log.push(`${my.name}が鋭い踏み込みから鮮やかな【${techFullNames[t1]}】を決めて先取！`);
            bout.log.push(`相手の反撃をいなし、電光石火の【${techFullNames[t2]}】で勝負あり！二本勝ち！`);
            simStats = {
                winningMoves: [techFullNames[t1], techFullNames[t2]],
                hits: 2,
                blocks: 1,
                rounds: 3,
                pushWins: Math.random() < 0.4 ? 1 : 0,
            };
        } else if (roll < myWinRate) {
            const t1 = pickTech(myTechs);
            bout.myScore = [t1];
            bout.winner = 'my';
            bout.log.push(`白熱の鍔迫り合いから、${my.name}が渾身の【${techFullNames[t1]}】！一本勝ち！`);
            simStats = {
                winningMoves: [techFullNames[t1]],
                hits: 1,
                blocks: 1,
                rounds: 5,
                pushWins: Math.random() < 0.3 ? 1 : 0,
            };
        } else if (roll < myWinRate + (1 - myWinRate) * 0.25) {
            bout.winner = 'draw';
            bout.log.push(`互いに譲らぬ攻防の末、決定打なく【引き分け】！`);
            simStats = {
                winningMoves: [],
                hits: 0,
                blocks: 2,
                rounds: 8,
                pushWins: 0,
            };
        } else if (roll < myWinRate + (1 - myWinRate) * 0.65) {
            const t1 = pickTech(oppTechs);
            bout.enemyScore = [t1];
            bout.winner = 'enemy';
            bout.log.push(`相手の鋭い出ばな【${techFullNames[t1]}】を奪われ惜敗…`);
            simStats = {
                winningMoves: [],
                hits: 0,
                blocks: 1,
                rounds: 5,
                pushWins: 0,
            };
        } else {
            const t1 = pickTech(oppTechs);
            const t2 = pickTech(oppTechs);
            bout.enemyScore = [t1, t2];
            bout.winner = 'enemy';
            bout.log.push(`相手の猛攻を受け、【${techFullNames[t1]}】【${techFullNames[t2]}】を奪われ敗北…`);
            simStats = {
                winningMoves: [],
                hits: 0,
                blocks: 0,
                rounds: 4,
                pushWins: 0,
            };
        }

        const realMy = getRealClubMember(my) || my;
        if (simStats) {
            const growth = applyBoutGrowth(realMy, simStats);
            if (growth) {
                bout.log.push(growth.summary);
            }
        }

        // 同門対決の場合、相手（自校仲間部員）にもパラメータ成長を適用！
        if (bout.isIntraClub) {
            const realOpp = getRealClubMember(opp);
            if (realOpp) {
                const isOppWin = bout.winner === 'enemy';
                const oppWinMoves = isOppWin
                    ? (bout.enemyScore.length ? [techFullNames[bout.enemyScore[0]] || '面'] : ['面'])
                    : [];
                const oppStats = {
                    winningMoves: oppWinMoves,
                    hits: isOppWin ? 1 : 0,
                    blocks: 1,
                    rounds: simStats ? simStats.rounds : 4,
                    pushWins: 0,
                };
                const oppGrowth = applyBoutGrowth(realOpp, oppStats);
                if (oppGrowth) {
                    bout.log.push(`【${realOpp.name}】${oppGrowth.summary}`);
                }
            }
        }

        saveClubData();
    }

    function getIndividualRankLabel(roundIdx, totalRounds) {
        if (totalRounds <= 4) {
            // 4回戦制（都道県個人予選：16名制。1回戦→2回戦(準々決勝)→準決勝→決勝）
            if (roundIdx === 0) return '初戦敗退';
            if (roundIdx === 1) return 'ベスト8';
            if (roundIdx === 2) return 'ベスト4';
            return '準優勝';
        } else if (totalRounds === 5) {
            // 旧5回戦制互換（32名制）
            if (roundIdx === 0) return '初戦敗退';
            if (roundIdx === 1) return '2回戦敗退';
            if (roundIdx === 2) return 'ベスト8';
            if (roundIdx === 3) return 'ベスト4';
            return '準優勝';
        } else if (totalRounds === 6) {
            // 旧6回戦制互換（64枠ベース。1回戦→2回戦→3回戦→準々決勝→準決勝→決勝）
            if (roundIdx === 0) return '初戦敗退';
            if (roundIdx === 1) return '2回戦敗退';
            if (roundIdx === 2) return '3回戦敗退';
            if (roundIdx === 3) return 'ベスト8';
            if (roundIdx === 4) return 'ベスト4';
            return '準優勝';
        } else {
            // 7回戦制（全国個人大会：全47都道府県×2名＝94名出場・128枠ベース。1回戦→2回戦→3回戦→4回戦→準々決勝→準決勝→決勝）
            if (roundIdx === 0) return '初戦敗退';
            if (roundIdx === 1) return '2回戦敗退';
            if (roundIdx === 2) return '3回戦敗退';
            if (roundIdx === 3) return '4回戦敗退';
            if (roundIdx === 4) return 'ベスト8';
            if (roundIdx === 5) return 'ベスト4';
            return '準優勝';
        }
    }

    function evaluateIndividualRound(boutsData) {
        const match = ClubState.currentMatchData;
        if (!match) return;

        // ブラケットが存在する場合、他校同士の試合を自動判定して次枠へ勝者を進出させる
        if (match.bracket) {
            autoSimulateOtherMatches(match.bracket, match.currentRoundIdx);
        }

        // boutsData内の試合結果に基づき、自校選手の生存・敗退状態を確実に同期
        if (boutsData && boutsData.bouts) {
            boutsData.bouts.forEach((b) => {
                const fighterName = b.myMember ? b.myMember.name : (b.myFighter ? b.myFighter.name : null);
                const fighterId = b.myMember ? b.myMember.id : (b.myFighter ? b.myFighter.id : null);
                const p = (match.participants || []).find((item) => item.memberId === fighterId || item.name === fighterName);
                if (p) {
                    if (b.winner === 'my') {
                        p.isAlive = true;
                    } else if (b.winner === 'enemy') {
                        p.isAlive = false;
                        if (!p.achievedRank) {
                            p.achievedRank = getIndividualRankLabel(match.currentRoundIdx, match.bracket ? match.bracket.totalRounds : 4);
                        }
                    }
                }
            });
        }

        const alive = (match.participants || []).filter((p) => p.isAlive);
        if (alive.length > 0) {
            boutsData.finalResult = 'win';
        } else {
            boutsData.finalResult = 'lose';
        }
        saveClubData();
    }

    function evaluateTeamMatch(boutsData) {
        let myW = 0, oppW = 0, d = 0, myPts = 0, oppPts = 0;
        boutsData.bouts.forEach((b) => {
            if (b.winner === 'my') myW++;
            else if (b.winner === 'enemy') oppW++;
            else d++;
            myPts += (b.myScore && b.myScore.length) || 0;
            oppPts += (b.enemyScore && b.enemyScore.length) || 0;
        });

        boutsData.myWins = myW;
        boutsData.enemyWins = oppW;
        boutsData.draws = d;

        if (myW > oppW) boutsData.finalResult = 'win';
        else if (oppW > myW) boutsData.finalResult = 'lose';
        else {
            if (myPts > oppPts) boutsData.finalResult = 'win';
            else if (oppPts > myPts) boutsData.finalResult = 'lose';
            else boutsData.finalResult = myW >= oppW ? 'win' : 'lose';
        }

        const curMatch = ClubState.currentMatchData;
        if (curMatch && curMatch.type !== 'practice_match' && !boutsData._h2hRecorded) {
            const oppSchoolId = boutsData.schoolId || (boutsData.bouts && boutsData.bouts[0] && boutsData.bouts[0].enemyMember && boutsData.bouts[0].enemyMember.schoolId) || null;
            if (oppSchoolId) {
                recordRivalSchoolHeadToHead(oppSchoolId, 'team', boutsData.finalResult === 'win' ? 'win' : 'lose');
                boutsData._h2hRecorded = true;
            }
        }
        saveClubData();
    }

    // ───────────────────────────────────────────
    // UI レンダリング
    // ───────────────────────────────────────────
    function updateGlobalTournamentBackground(tourneyType) {
        if (!document.body) return;
        document.body.classList.remove('bg-national', 'bg-district', 'bg-dojo');
        if (tourneyType === 'national' || tourneyType === 'interhigh_national') {
            document.body.classList.add('bg-national');
        } else if (tourneyType === 'district' || tourneyType === 'interhigh_district') {
            document.body.classList.add('bg-district');
        } else if (tourneyType === 'dojo' || tourneyType === 'practice_match') {
            document.body.classList.add('bg-dojo');
        }
    }

    let clubAnimationFrameId = null;
    let clubAnimStartTime = 0;

    // 各部員の得意な攻撃技（面・小手・胴・突き）の判定
    function getMemberFavoriteAttack(member) {
        if (!member) return 'men';
        if (member.favStance === 'jodan') return 'men';
        const s = member.skills || {};
        const men = s.men || 0;
        const kote = s.kote || 0;
        const doSkill = s.do || 0;
        const tsuki = s.tsuki || 0;
        const maxVal = Math.max(men, kote, doSkill, tsuki);
        if (tsuki === maxVal && tsuki > 0) return 'tsuki';
        if (doSkill === maxVal && doSkill > 0) return 'do';
        if (kote === maxVal && kote > 0) return 'kote';
        return 'men';
    }

    function getAttackDisplayName(attackType) {
        switch (attackType) {
            case 'kote': return '小手打ち';
            case 'do': return '胴打ち';
            case 'tsuki': return '諸手突き';
            default: return '面打ち';
        }
    }

    // 各部員が現在実行すべきモーションの判定
    // 主将マンツーマン特訓時は、主将と指名部員のみがランダムで試合中と同等の攻撃を行い、他の選手は得意構えで待機
    // 座禅・休養は1回だけアニメーション（約2.0秒）し、その後は得意な構えを表示
    function getMemberActiveMotion(member, timeNow) {
        if (!member) return null;
        if (!ClubState.isPracticeExecuting || !ClubState.executingPracticeMotion) {
            // 通常待機時は null（各自の得意な構えで呼吸待機）
            return null;
        }

        const menuId = ClubState.executingPracticeMotion;
        if (menuId === 'special') {
            const isCaptain = !!member.isPlayer;
            const isSelectedTarget = member.id === ClubState.selectedSpecialTargetId;
            if (isCaptain || isSelectedTarget) {
                const attacksObj = ClubState.specialPracticeAttacks;
                const atkList = isCaptain ? (attacksObj && attacksObj.captain) : (attacksObj && attacksObj.target);
                if (atkList && atkList.length) {
                    const now = (typeof timeNow === 'number') ? timeNow : ((typeof window !== 'undefined' && window.performance && window.performance.now) ? window.performance.now() : Date.now());
                    const elapsed = Math.max(0, (now - (ClubState.practiceExecutionStartTime || now)) / 1000);
                    // 3秒間の間に前半（< 1.5s）と後半（>= 1.5s）でランダム技を連続して繰り出す
                    const atkIndex = elapsed < 1.5 ? 0 : 1;
                    const atk = atkList[atkIndex] || atkList[0];
                    return `attack_${atk}`;
                }
                const fallbackAtk = ['men', 'kote', 'do', 'tsuki'][Math.floor(Math.random() * 4)];
                return `attack_${fallbackAtk}`;
            }
            return null; // 他の選手は得意な構えで待機
        }

        // 個別稽古一斉実行時：各部員の assignedPractice（自動休養対象時は休養）に応じたモーションを再生
        if (menuId === 'individual') {
            const rawId = member.assignedPractice || 'suburi';
            let pId = rawId;
            if (rawId !== 'rest' && shouldAutoRest(member)) {
                pId = 'rest';
            } else {
                const partnerId = getSpecialPartnerId(rawId);
                if (partnerId) {
                    const partner = (ClubState.members || []).find((item) => item.id === partnerId);
                    if (partner && shouldAutoRest(partner)) {
                        pId = 'suburi';
                    }
                }
            }
            if (getSpecialPartnerId(pId)) {
                const now = (typeof timeNow === 'number') ? timeNow : ((typeof window !== 'undefined' && window.performance && window.performance.now) ? window.performance.now() : Date.now());
                const elapsed = Math.max(0, (now - (ClubState.practiceExecutionStartTime || now)) / 1000);
                const attacks = ['men', 'kote', 'do', 'tsuki'];
                const seed = (member.id || '').split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
                const atkIdx = (seed + (elapsed >= 1.5 ? 1 : 0)) % attacks.length;
                return `attack_${attacks[atkIdx]}`;
            }
            if (pId === 'zazen' || pId === 'rest') {
                const now = (typeof timeNow === 'number') ? timeNow : ((typeof window !== 'undefined' && window.performance && window.performance.now) ? window.performance.now() : Date.now());
                const elapsed = Math.max(0, (now - (ClubState.practiceExecutionStartTime || now)) / 1000);
                const cycleDuration = (pId === 'rest') ? 2.4 : 2.0;
                if (elapsed >= cycleDuration) {
                    return null;
                }
            }
            return pId;
        }

        // 座禅・休養：1回だけアニメーション（座禅約2.0秒、蹲踞納刀休養約2.4秒）し、その後は得意な構えを表示
        if (menuId === 'zazen' || menuId === 'rest') {
            const now = (typeof timeNow === 'number') ? timeNow : ((typeof window !== 'undefined' && window.performance && window.performance.now) ? window.performance.now() : Date.now());
            const elapsed = Math.max(0, (now - (ClubState.practiceExecutionStartTime || now)) / 1000);
            const cycleDuration = (menuId === 'rest') ? 2.4 : 2.0;
            if (elapsed >= cycleDuration) {
                return null; // 1回のアニメーション完了後は得意な構えを表示
            }
        }

        // 全体稽古（basics, suburi, kakari, zazen, rest）
        return menuId;
    }

    // 各部員カードに表示する状態バッジ文字列
    function getMemberMotionBadgeText(member) {
        if (!member) return '⚡ 構え待機';
        const motion = getMemberActiveMotion(member);
        if (motion === 'idle_rest') {
            return '🍵 納刀待機';
        }
        if (!motion) {
            const stanceLabel = member.favStance === 'jodan' ? '上段' : member.favStance === 'waki' ? '下段' : '中段';
            return `⚡ 構え待機 (${stanceLabel})`;
        }
        if (motion.startsWith('attack_')) {
            const atk = motion.replace('attack_', '');
            return `🥋 特訓打突 (${getAttackDisplayName(atk)})`;
        }
        switch (motion) {
            case 'basics': return '🏃 すり足稽古';
            case 'suburi': return '⚔️ 素振り・面打ち';
            case 'kote': return '⚡ 小手打ち稽古';
            case 'do': return '🌀 胴打ち稽古';
            case 'tsuki': return '🎯 突き稽古';
            case 'kakari': return '🔥 掛かり稽古';
            case 'zazen': return '🧘 蹲踞';
            case 'rest': return '🍵 蹲踞・納刀休養';
            default: return '⚡ 構え待機';
        }
    }

    function getActivePracticeMotion() {
        return ClubState.executingPracticeMotion || null;
    }

    function updateAllMemberMotionBadges() {
        const badges = document.querySelectorAll('.mini-chara-motion-badge');
        badges.forEach((b) => {
            const memId = b.getAttribute('data-member-id');
            const m = ClubState.members.find((item) => item.id === memId);
            if (!m) return;
            const textElem = b.querySelector('.motion-name');
            if (textElem) {
                textElem.textContent = getMemberMotionBadgeText(m);
            }
        });
    }

    function updateMotionBadges(_motionId) {
        updateAllMemberMotionBadges();
    }

    let miniCharaCanvasCache = [];
    let cachedMemberGridElem = null;
    let lastMiniCharaDrawTime = 0;

    function rebuildMiniCharaCache() {
        cachedMemberGridElem = document.querySelector('.club-members-grid');
        const canvases = document.querySelectorAll('.member-mini-canvas');
        miniCharaCanvasCache = [];
        canvases.forEach((canvas) => {
            const memId = canvas.getAttribute('data-member-id');
            const m = ClubState.members.find((item) => item.id === memId);
            if (m) {
                miniCharaCanvasCache.push({ canvas, member: m });
            }
        });
    }

    function renderMiniCharaFrame(timeNow, forceDraw = false) {
        if (!window.KendoGameEngine || !window.KendoGameEngine.renderMiniFighter) return;
        if (typeof document !== 'undefined' && document.hidden) return;
        const container = document.getElementById('clubModeView');
        const miniCharaPhases = ['dashboard', 'captain_select', 'order_editor'];
        if (!container || container.style.display === 'none' || !miniCharaPhases.includes(ClubState.viewPhase)) {
            return;
        }
        // スマホで「稽古・特訓」タブ表示中は部員カードが非表示なので描画スキップ
        if (ClubState.viewPhase === 'dashboard' && typeof window !== 'undefined' && window.innerWidth <= 768 && ClubState.dashboardMobileTab === 'training') {
            return;
        }

        const now = timeNow || (typeof performance !== 'undefined' ? performance.now() : Date.now());
        const isExecuting = ClubState.isPracticeExecuting && ClubState.executingPracticeMotion;
        const minIntervalMs = isExecuting ? 33 : 50; // 稽古実行中30fps / 通常待機20fps
        if (!forceDraw && (now - lastMiniCharaDrawTime) < minIntervalMs) {
            return;
        }
        lastMiniCharaDrawTime = now;

        if (!miniCharaCanvasCache.length) {
            rebuildMiniCharaCache();
            if (!miniCharaCanvasCache.length) return;
        }

        if (!clubAnimStartTime) clubAnimStartTime = now;
        const totalElapsedSec = (now - clubAnimStartTime) / 1000;

        const practiceElapsedSec = isExecuting
            ? Math.max(0, (now - (ClubState.practiceExecutionStartTime || now)) / 1000)
            : 0;

        // 座禅・休養：1回のアニメーション（座禅約2.0秒、休養約2.4秒）が完了した瞬間にバッジも得意構え待機へ更新
        if (isExecuting && (ClubState.executingPracticeMotion === 'zazen' || ClubState.executingPracticeMotion === 'rest')) {
            const cycleDuration = (ClubState.executingPracticeMotion === 'rest') ? 2.4 : 2.0;
            if (practiceElapsedSec >= cycleDuration && !ClubState.practiceCompleted1Cycle) {
                ClubState.practiceCompleted1Cycle = true;
                updateAllMemberMotionBadges();
            }
        }

        const gridRect = cachedMemberGridElem ? cachedMemberGridElem.getBoundingClientRect() : null;

        for (let index = 0; index < miniCharaCanvasCache.length; index++) {
            const entry = miniCharaCanvasCache[index];
            const canvas = entry.canvas;
            const m = entry.member;
            if (!canvas || !canvas.isConnected) continue;

            // 横スクロール領域の画面外にあるカードは描画をスキップ（forceDraw時は初回描画のため描画）
            if (!forceDraw && gridRect && gridRect.width > 0) {
                const rect = canvas.getBoundingClientRect();
                if (rect.right < gridRect.left - 40 || rect.left > gridRect.right + 40) {
                    continue;
                }
            }

            // 各部員のアクティブモーション（特別指導時は主将＆指名部員のみ攻撃、他は待機）
            const memberMotion = getMemberActiveMotion(m, now);

            let memberPhase;
            if (isExecuting && memberMotion) {
                if (memberMotion.startsWith('attack_')) {
                    const subSec = practiceElapsedSec % 1.5;
                    memberPhase = subSec * Math.PI * 2;
                } else {
                    memberPhase = practiceElapsedSec * Math.PI * 2;
                }
            } else {
                memberPhase = totalElapsedSec * 3.5 + index * 0.85;
            }

            window.KendoGameEngine.renderMiniFighter(canvas, {
                width: 91,
                height: 100,
                stance: m.favStance || 'chudan',
                armorTheme: m.armorTheme,
                practiceType: memberMotion,
                practiceElapsedSec: practiceElapsedSec,
                phase: memberPhase,
            });
        }
    }

    function startClubMiniCharaLoop() {
        if (clubAnimationFrameId) return;
        const loop = (timestamp) => {
            renderMiniCharaFrame(timestamp, false);
            clubAnimationFrameId = requestAnimationFrame(loop);
        };
        clubAnimationFrameId = requestAnimationFrame(loop);
    }

    function stopClubMiniCharaLoop() {
        if (clubAnimationFrameId) {
            cancelAnimationFrame(clubAnimationFrameId);
            clubAnimationFrameId = null;
        }
    }

    function drawAllMemberMiniCanvases() {
        rebuildMiniCharaCache();
        renderMiniCharaFrame(typeof window !== 'undefined' && window.performance && window.performance.now ? window.performance.now() : Date.now(), true);
    }

    function clearMobilePortal() {
        const portal = document.getElementById('clubMobilePortal');
        if (portal) portal.innerHTML = '';
    }

    // ───────────────────────────────────────────
    // 練習メニュー画面（道場ダッシュボード）の縦スクロール位置保持・復元
    // ───────────────────────────────────────────
    let isRestoringDashboardScroll = false;
    let lastRenderedClubPhase = null;

    function captureDashboardScroll() {
        if (isRestoringDashboardScroll) return;
        if (ClubState.viewPhase !== 'dashboard') return;
        const container = document.getElementById('clubModeView');
        if (!container || container.style.display === 'none') return;
        const curY = (typeof window !== 'undefined')
            ? (window.scrollY || document.documentElement.scrollTop || (document.body ? document.body.scrollTop : 0) || 0)
            : 0;
        ClubState.dashboardScrollY = curY;
    }

    function restoreDashboardScroll() {
        if (ClubState.viewPhase !== 'dashboard') return;
        const targetY = ClubState.dashboardScrollY || 0;
        if (targetY <= 0) return;

        isRestoringDashboardScroll = true;

        const applyScroll = () => {
            if (typeof window === 'undefined') return;
            const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
            const clampedY = Math.min(targetY, maxScroll > 0 ? maxScroll : targetY);
            window.scrollTo({ top: clampedY, behavior: 'instant' });
        };

        // 1. 同期的に即時適用
        applyScroll();

        // 2. DOMレイアウト・画像サイズ確定後に再適用（2重ガード）
        if (typeof requestAnimationFrame !== 'undefined') {
            requestAnimationFrame(() => {
                applyScroll();
                setTimeout(() => {
                    applyScroll();
                    isRestoringDashboardScroll = false;
                }, 60);
            });
        } else {
            setTimeout(() => {
                applyScroll();
                isRestoringDashboardScroll = false;
            }, 60);
        }
    }

    if (typeof window !== 'undefined' && !window._kendoDashboardScrollListenerAttached) {
        window.addEventListener('scroll', () => {
            captureDashboardScroll();
        }, { passive: true });
        window._kendoDashboardScrollListenerAttached = true;
    }

    let savedMemberGridScrollTop = 0;
    let savedMemberScrollWrapTop = 0;
    let savedDashboardInnerScrollTop = 0;
    let savedTrainingScrollTop = 0;

    function renderClubUI() {
        const container = document.getElementById('clubModeView');
        if (!container) return;

        if (ClubState.viewPhase !== 'dashboard') {
            clearMobilePortal();
        }

        // ダッシュボードから他の全画面シーン（イベント画面、大会、式典等）へ遷移する際、
        // 直前のダッシュボードスクロール位置を確実に保存し、新画面は最上部（Y=0）から閲覧できるようにする
        if (lastRenderedClubPhase === 'dashboard' && ClubState.viewPhase !== 'dashboard') {
            captureDashboardScroll();
            if (typeof window !== 'undefined') {
                window.scrollTo({ top: 0, behavior: 'instant' });
            }
        }

        // 既存の部員一覧およびダッシュボード内コンテナの縦・横スクロール位置を退避保存
        const existingScrollWrap = container.querySelector('.club-members-scroll-wrap');
        if (existingScrollWrap && container.style.display !== 'none' && existingScrollWrap.clientHeight > 0) {
            savedMemberScrollWrapTop = existingScrollWrap.scrollTop;
        }
        const existingGrid = container.querySelector('.club-members-grid');
        if (existingGrid && container.style.display !== 'none' && existingGrid.clientWidth > 0) {
            ClubState.memberGridScrollLeft = existingGrid.scrollLeft;
            savedMemberGridScrollTop = existingGrid.scrollTop;
        }
        const existingDash = container.querySelector('.club-dashboard');
        if (existingDash && container.style.display !== 'none' && existingDash.clientHeight > 0) {
            savedDashboardInnerScrollTop = existingDash.scrollTop;
        }
        const existingTrain = container.querySelector('.training-section-wrap');
        if (existingTrain && container.style.display !== 'none' && existingTrain.clientHeight > 0) {
            savedTrainingScrollTop = existingTrain.scrollTop;
        }

        // 大会中（開会式・スコアボード・結果画面・表彰式）は全体の背景（body）にも大会画像を反映
        let bgType = null;
        if (ClubState.viewPhase === 'tournament_opening') {
            bgType = ClubState.openingTournamentType;
        } else if (ClubState.viewPhase === 'tournament_ceremony') {
            bgType = (ClubState.ceremonyResultData && ClubState.ceremonyResultData.tourneyType) || null;
        } else if ((ClubState.viewPhase === 'match_sim' || ClubState.viewPhase === 'match_result') && ClubState.currentMatchData) {
            bgType = ClubState.currentMatchData.type;
        }
        updateGlobalTournamentBackground(bgType);

        if (!ClubState.isConfigured || ClubState.viewPhase === 'setup') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderSetupScreen(container);
        } else if (ClubState.viewPhase === 'captain_select') {
            // 3年生引退式から新主将交代までは一連のシーンとしてBGM（ceremony）を継続再生
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('ceremony');
            renderCaptainSelectScreen(container);
            startClubMiniCharaLoop();
        } else if (ClubState.viewPhase === 'order_edit') {
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderOrderEditor(container);
            startClubMiniCharaLoop();
        } else if (ClubState.viewPhase === 'intraclub_kachinuki') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderKachinukiScreen(container);
        } else if (ClubState.viewPhase === 'history') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderHistoryScreen(container);
        } else if (ClubState.viewPhase === 'rival_directory') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderRivalDirectoryScreen(container);
        } else if (ClubState.viewPhase === 'tournament_opening') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.stop) window.KendoBGM.stop();
            renderTournamentOpening(container);
        } else if (ClubState.viewPhase === 'match_sim') {
            stopClubMiniCharaLoop();
            // 勝敗表・試合進行画面ではBGMを停止
            if (window.KendoBGM && window.KendoBGM.stop) window.KendoBGM.stop();
            renderMatchSimulator(container);
        } else if (ClubState.viewPhase === 'match_result') {
            stopClubMiniCharaLoop();
            // 試合結果の表示画面ではBGMを再生しない
            if (window.KendoBGM && window.KendoBGM.stop) window.KendoBGM.stop();
            renderMatchResult(container);
        } else if (ClubState.viewPhase === 'tournament_ceremony') {
            stopClubMiniCharaLoop();
            // 大会終了・表彰状表示画面：優勝時は bgm/Gold_in_the_Dojo.mp3、それ以外は bgm/The_Sunlit_Dojo.mp3 を1回のみ再生（ループなし）
            const isWinner = ClubState.ceremonyResultData && (ClubState.ceremonyResultData.rankKey === 'win' || ClubState.ceremonyResultData.rankLabel === '優勝');
            const ceremonyScene = isWinner ? 'victory' : 'ceremony';
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play(ceremonyScene);
            renderTournamentCeremony(container);
        } else if (ClubState.viewPhase === 'prologue_video') {
            const animeEnabled = (window.KendoGameEngine && typeof window.KendoGameEngine.isOpeningAnimeEnabled === 'function')
                ? window.KendoGameEngine.isOpeningAnimeEnabled()
                : true;
            if (!animeEnabled) {
                proceedFromPrologueVideoToStory();
                return;
            }
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.stop) window.KendoBGM.stop();
            renderPrologueVideo(container);
        } else if (ClubState.viewPhase === 'prologue_story') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('ceremony');
            renderPrologueStory(container);
        } else if (ClubState.viewPhase === 'freshman_welcome') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('ceremony');
            renderFreshmanWelcome(container);
        } else if (ClubState.viewPhase === 'retire_ceremony') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('ceremony');
            renderRetireCeremony(container);
        } else if (ClubState.viewPhase === 'club_ending') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('victory');
            renderClubEndingScreen(container);
        } else if (ClubState.viewPhase === 'new_team_ceremony') {
            stopClubMiniCharaLoop();
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('victory');
            renderNewTeamCeremony(container);
        } else if (ClubState.viewPhase === 'event_scene') {
            stopClubMiniCharaLoop();
            // 高校生イベント画面：再生中のBGMは停止させずそのまま継続
            if (window.KendoBGM) {
                if (!window.KendoBGM.isPlaying || !window.KendoBGM.isPlaying()) {
                    if (window.KendoBGM.play) window.KendoBGM.play('club');
                }
            }
            renderEventScene(container);
        } else {
            if (window.KendoBGM && window.KendoBGM.play) window.KendoBGM.play('club');
            renderDashboard(container);
            startClubMiniCharaLoop();
        }

        // ミニキャラCanvasを直ちに1フレーム描画
        drawAllMemberMiniCanvases();

        lastRenderedClubPhase = ClubState.viewPhase;
    }

    // 初期設定画面
    function renderSetupScreen(container) {
        const defaultSchool = `${getRandomItem(SCHOOL_PREFIXES)}高校`;
        const defaultPref = getRandomItem(PREFECTURES);
        const defaultCaptain = generateRandomName();

        const prefOptions = PREFECTURES.map((p) => `<option value="${p}" ${p === defaultPref ? 'selected' : ''}>${p}</option>`).join('');

        container.innerHTML = `
            <div class="setup-modal-view">
                <div class="setup-card">
                    <div class="setup-header">
                        <span class="setup-icon">⚔️</span>
                        <h2>高校剣道部 復活・再始動</h2>
                        <p class="setup-sub">かつて強豪だったが廃部していた名門剣道部。高校に入学したあなたは1年生主将として部を再建。わずかな仲間と他部からの助っ人と共に、ゼロから全国制覇を目指します。</p>
                    </div>

                    <form class="setup-form" onsubmit="event.preventDefault(); window.KendoClub.submitSetup();">
                        <div class="form-group">
                            <label for="inpSchoolName">🏫 学校名</label>
                            <input type="text" id="inpSchoolName" value="${defaultSchool}" required maxlength="12" />
                        </div>

                        <div class="form-group">
                            <label for="selPrefecture">🗾 所在地（都道府県）</label>
                            <select id="selPrefecture">
                                ${prefOptions}
                            </select>
                        </div>

                        <div class="form-group">
                            <label for="inpCaptainName">🧑‍🎓 1年生 主将の名前（あなたの名前）</label>
                            <input type="text" id="inpCaptainName" value="${defaultCaptain}" required maxlength="10" />
                        </div>

                        <div class="setup-rules-info">
                            <h4>📜 大会ルールと部活の歩み</h4>
                            <ul>
                                <li><strong>6月1週</strong>：インターハイ都道府県個人予選！上位2名が全国大会へ！</li>
                                <li><strong>8月1週</strong>：インターハイ（全国高校総体）個人戦！全国の猛者と勝負！</li>
                                <li><strong>9月1週</strong>：3年生引退期。新主将を指名して次世代へ続けるか、引退してゲームを終了するか選択可能！</li>
                                <li><strong>12月3週</strong>：選抜地区予選（団体戦）。優勝校のみ全国選抜へ！</li>
                                <li><strong>3月4週</strong>：全国高校剣道選抜大会（47都道府県代表団体戦）！</li>
                                <li><strong>4月1週</strong>：進級＆大会実績に応じた新入部員が入部。</li>
                                <li><strong>オートセーブ完備</strong>：試合の勝敗状況も保存されやり直し不可。</li>
                            </ul>
                        </div>

                        <button type="submit" class="btn-setup-start">
                            🥋 廃部を復活させ、全国制覇へ出陣
                        </button>
                    </form>
                </div>
            </div>
        `;
    }

    // 新主将指名画面（9月1週）
    function renderCaptainSelectScreen(container) {
        const curCaptain = ClubState.members.find((m) => m.isPlayer);
        if (curCaptain && curCaptain.grade < 3) {
            // 主将が2年生以下の場合は主将選択を行わずダッシュボードへ復帰
            ClubState.viewPhase = 'dashboard';
            saveClubData();
            renderClubUI();
            return;
        }

        let candidates = ClubState.members.filter((m) => m.grade === 2);
        if (candidates.length === 0) {
            candidates = ClubState.members.filter((m) => m.grade === 1);
        }
        if (candidates.length === 0) {
            candidates = [...ClubState.members];
        }

        const candidateCards = candidates.length > 0 ? candidates.map((m) => {
            const gradeLabel = m.grade ? `新${m.grade}年生` : '部員';
            return `
                <div class="captain-candidate-card" onclick="window.KendoClub.selectNewCaptain('${m.id}')">
                    <div class="candidate-header">
                        <strong>${escapeHtml(m.name)}</strong>
                        <span class="cand-grade">${gradeLabel}</span>
                    </div>
                    <div class="member-radar-wrap">
                        ${generateRadarChartSvg(m, 220, 200)}
                    </div>
                    <div class="member-stats-summary-row">
                        <span class="stat-summary-tag">構え: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                        <span class="stat-summary-tag">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                    </div>
                    <div class="member-mini-chara-wrap">
                        <div class="mini-chara-canvas-box">
                            <canvas class="member-mini-canvas" data-member-id="${m.id}" width="91" height="100"></canvas>
                        </div>
                    </div>
                    <button type="button" class="btn-choose-captain">
                        👑 新主将に指名する
                    </button>
                </div>
            `;
        }).join('') : '<p class="empty-candidate-notice" style="color:#94a3b8; text-align:center; padding:2rem; width:100%;">在籍部員が不在のため、新主将を指名できません。</p>';

        container.innerHTML = `
            <div class="captain-select-view">
                <div class="captain-select-header">
                    <span class="cs-icon">👑</span>
                    <h2>新主将の指名（世代交代）</h2>
                    <p>3年生の引退に伴い、次期主将を指名してください。<br>指名された部員が新たなあなたの分身（プレイヤー）となります。</p>
                </div>
                <div class="candidate-grid">
                    ${candidateCards}
                </div>
                <div class="captain-select-footer-actions">
                    <button type="button" class="btn-ending-link" onclick="window.KendoClub.showClubEnding()">
                        🎓 次期主将を指名せず、ここでゲームを終了する（集大成の記録を見る）
                    </button>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // 一括指示ヘルプ案内情報 & ライブ表示コントローラー
    // ───────────────────────────────────────────
    const QUICK_ASSIGN_HELP = {
        basics: {
            title: '🏃 すり足・基礎体力',
            desc: '足さばきと持久力を強化。敏捷が大きく向上＋体力アップ。疲労【小】(+10%)'
        },
        suburi: {
            title: '⚔️ 素振り・面打ち',
            desc: '竹刀を振り込み、面のキレと腕力を鍛える。面が大幅向上＋腕力アップ。疲労【中】(+14%)'
        },
        kote: {
            title: '⚡ 小手打ち・出ばな',
            desc: '相手の起こりを捉える鋭い小手打ちを反復。小手が大幅向上＋敏捷アップ。疲労【中】(+14%)'
        },
        do: {
            title: '🌀 胴打ち・抜き胴',
            desc: '鋭い体さばきと冴えのある胴打ちを磨く。胴が大幅向上＋腕力・敏捷アップ。疲労【中】(+14%)'
        },
        tsuki: {
            title: '🎯 諸手突き・間合い',
            desc: '一瞬の踏み込みで喉元を貫く突きを鍛錬。突きが大幅向上＋敏捷アップ。疲労【中】(+15%)'
        },
        kakari: {
            title: '🔥 追い込み・掛かり稽古',
            desc: '息を極限まで切らして打ち込む猛稽古。全技（面・小手・胴・突き）と体力・敏捷・気魄を総合強化。疲労【大】(+25%)'
        },
        zazen: {
            title: '🧘 座禅・見取り稽古',
            desc: '精神を研ぎ澄まし気魄を大きく鍛える。見取り稽古で技の閃き（4技ランダム）＋調子アップ・疲労回復(-15%)'
        },
        fatigued_rest: {
            title: '🍵 疲労者(60%↑)休養',
            desc: '疲労度60%以上の部員を【休養】へ一括設定します（元の稽古を記憶し、疲労20%以下で自動復帰）。'
        },
        auto_rest: {
            title: '⚙️ 疲労自動休養（オートレスト）',
            desc: '設定しきい値以上の疲労がある部員は、担当稽古を変えずにその週だけ自動で休養（-45%）を実行します。'
        },
        rest: {
            title: '🍵 休養・道具手入れ',
            desc: '疲労を完全に抜き、竹刀と防具を手入れして英気を養う。疲労【大幅回復】(-45%)（元の稽古は疲労20%以下で自動復帰）'
        }
    };

    function showQuickAssignHelp(type) {
        const box = document.getElementById('quickAssignHelpBox');
        const titleEl = document.getElementById('quickAssignHelpTitle');
        const descEl = document.getElementById('quickAssignHelpDesc');
        if (!box || !descEl) return;

        if (!type || !QUICK_ASSIGN_HELP[type]) {
            box.classList.remove('is-active');
            if (titleEl) titleEl.textContent = '💡 稽古案内';
            descEl.textContent = '各ボタンにマウスを合わせると稽古内容・効果が表示されます（クリックで全員に一括設定）';
            return;
        }

        const item = QUICK_ASSIGN_HELP[type];
        box.classList.add('is-active');
        if (titleEl) titleEl.textContent = item.title;
        descEl.textContent = item.desc;
    }

    // ダッシュボード画面
    function renderDashboard(container) {
        const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];

        // 大会ステータスバナー
        let bannerHtml = '';
        const memberCount = ClubState.members.length;
        const isShortage = memberCount < 5;
        const isTournamentWeek = (
            (ClubState.month === 6 && ClubState.week === 1 && memberCount > 0) ||
            (ClubState.month === 8 && ClubState.week === 1 && ClubState.qualifiedForInterhigh && ClubState.interhighQualifiedMemberIds && ClubState.interhighQualifiedMemberIds.length > 0) ||
            (ClubState.month === 12 && ClubState.week === 3 && !isShortage) ||
            (ClubState.month === 3 && ClubState.week === 4 && ClubState.qualifiedForNational && !isShortage)
        );

        if (ClubState.month === 6 && ClubState.week === 1) {
            // 6月1週：インターハイ個人予選（部員1名以上で出場可能）
            if (memberCount === 0) {
                bannerHtml = `
                    <div class="tourney-alert shortage">
                        <span class="shortage-icon">⚠️</span>
                        <div class="alert-body">
                            <strong class="text-danger">【6月1週 インターハイ個人予選】部員不在のため不出場</strong>
                            <p>大会に出場できる部員が不在のため、今回は出場を見送ります。</p>
                        </div>
                    </div>
                `;
            } else {
                bannerHtml = `
                    <div class="tourney-alert ready ih-theme">
                        <span class="pulse-icon">🔥</span>
                        <div class="alert-body">
                            <strong>【6月1週 インターハイ都道府県個人予選】開幕！</strong>
                            <p>上位2名（準優勝以上）が8月のインターハイ（全国高校総体）への切符を掴みます！</p>
                        </div>
                        <button type="button" class="btn-battle-launch ih-btn" onclick="window.KendoClub.startTournamentMatch()">
                            ⚔️ 個人予選に出陣する！
                        </button>
                    </div>
                `;
            }
        } else if (ClubState.month === 8 && ClubState.week === 1) {
            // 8月1週：インターハイ全国個人戦
            if (ClubState.qualifiedForInterhigh && ClubState.interhighQualifiedMemberIds && ClubState.interhighQualifiedMemberIds.length > 0) {
                const ihNames = (ClubState.interhighQualifiedMemberIds || [])
                    .map((id) => ClubState.members.find((m) => m.id === id)?.name)
                    .filter(Boolean)
                    .join('・');
                bannerHtml = `
                    <div class="tourney-alert ready gold">
                        <span class="pulse-icon">👑</span>
                        <div class="alert-body">
                            <strong>【8月1週 全国高校総体（インターハイ）個人戦】開幕！</strong>
                            <p>${ihNames ? `本校代表：<strong class="highlight-count" style="color: #fef08a;">${escapeHtml(ihNames)}</strong><br>` : ''}全国の強豪剣士が集う夢の舞台！個人の頂点・日本一を目指せ！</p>
                        </div>
                        <button type="button" class="btn-battle-launch gold-btn" onclick="window.KendoClub.startTournamentMatch()">
                            🏆 インターハイに出陣する！
                        </button>
                    </div>
                `;
            } else {
                bannerHtml = `
                    <div class="tourney-alert pending">
                        <span class="calendar-icon">🥋</span>
                        <div class="alert-body">
                            <strong>【8月1週 全国高校総体（インターハイ）】開催中</strong>
                            <p>予選敗退のため不出場。秋の稽古に励み、来期の躍進を期します。</p>
                        </div>
                    </div>
                `;
            }
        } else if (ClubState.month === 12 && ClubState.week === 3) {
            if (isShortage) {
                bannerHtml = `
                    <div class="tourney-alert shortage">
                        <span class="shortage-icon">⚠️</span>
                        <div class="alert-body">
                            <strong class="text-danger">【12月3週 地区大会（都道府県予選）】部員不足のため不出場</strong>
                            <p>団体戦大会には最低5名の選手が必要です（現在部員数: <strong class="highlight-count">${memberCount} / 5名</strong>）。今回は出場を辞退し、稽古を進めます。</p>
                        </div>
                    </div>
                `;
            } else {
                bannerHtml = `
                    <div class="tourney-alert ready">
                        <span class="pulse-icon">🔥</span>
                        <div class="alert-body">
                            <strong>【12月3週 地区大会（都道府県予選）】決戦！</strong>
                            <p>優勝校のみが3月の全国選抜大会への切符を掴めます！</p>
                        </div>
                        <button type="button" class="btn-battle-launch" onclick="window.KendoClub.startTournamentMatch()">
                            ⚔️ 地区予選に出陣する！
                        </button>
                    </div>
                `;
            }
        } else if (ClubState.month === 3 && ClubState.week === 4 && ClubState.qualifiedForNational) {
            if (isShortage) {
                bannerHtml = `
                    <div class="tourney-alert shortage gold">
                        <span class="shortage-icon">⚠️</span>
                        <div class="alert-body">
                            <strong class="text-danger">【3月4週 全国高校剣道選抜大会】部員不足のため不出場</strong>
                            <p>全国大会の出場資格を獲得していましたが、部員不足（現在: <strong class="highlight-count">${memberCount} / 5名</strong>）のため出場を辞退しました。</p>
                        </div>
                    </div>
                `;
            } else {
                bannerHtml = `
                    <div class="tourney-alert ready gold">
                        <span class="pulse-icon">👑</span>
                        <div class="alert-body">
                            <strong>【3月4週 全国高校剣道選抜大会】開幕！</strong>
                            <p>47都道府県代表の頂点へ！日本一をかけた決戦の舞台！</p>
                        </div>
                        <button type="button" class="btn-battle-launch gold-btn" onclick="window.KendoClub.startTournamentMatch()">
                            🏆 全国大会に出陣する！
                        </button>
                    </div>
                `;
            }
        } else {
            let nextEventText = '';
            // 年度内（4月1週〜翌年3月4週）のタイムライン順序値 (4月1週=41 ... 12月4週=124, 1月1週=131 ... 3月4週=154)
            const schoolMonth = ClubState.month >= 4 ? ClubState.month : ClubState.month + 12;
            const currentTimeline = schoolMonth * 10 + ClubState.week;

            if (currentTimeline < 61) {
                nextEventText = '6月1週：インターハイ都道府県個人予選';
            } else if (currentTimeline < 81 && ClubState.qualifiedForInterhigh) {
                nextEventText = '8月1週：インターハイ（全国高校総体）個人戦';
            } else if (currentTimeline < 91) {
                nextEventText = '9月1週：3年生引退 ＆ 新主将指名';
            } else if (currentTimeline < 104) {
                nextEventText = '10月4週：合同練習試合（5人制団体戦）';
            } else if (currentTimeline < 123) {
                nextEventText = '12月3週：選抜地区予選（団体戦 8校トーナメント）';
            } else if (currentTimeline < 154) {
                nextEventText = ClubState.qualifiedForNational
                    ? '3月4週：全国高校選抜大会（団体戦 47代表）'
                    : '3月4週：全国高校選抜大会（※地区敗退のため不出場）';
            } else {
                nextEventText = '4月1週：新年度進級 ＆ 新入部員入部';
            }

            const ihNoticeNames = (ClubState.interhighQualifiedMemberIds || [])
                .map((id) => ClubState.members.find((m) => m.id === id)?.name)
                .filter(Boolean)
                .join('・');

            bannerHtml = `
                <div class="tourney-alert pending">
                    <span class="calendar-icon">📅</span>
                    <div class="alert-body">
                        <strong>次の重要日程：${nextEventText}</strong>
                        <p>${ClubState.qualifiedForInterhigh ? `🎖️ インターハイ個人戦出場権 獲得中！${ihNoticeNames ? `（代表：${escapeHtml(ihNoticeNames)}）` : ''}` : (ClubState.qualifiedForNational ? '🎖️ 全国選抜大会出場権 獲得中！' : '日々の稽古で心技体を練磨せよ！')}</p>
                    </div>
                </div>
            `;
        }

        sanitizeSpecialPracticePairs();

        // 選手カードと同じ並び順（大将→副将→中堅→次鋒→先鋒→控え(戦力降順)）を構築
        const cardOrderedIds = [];
        for (let idx = POS_NAMES.length - 1; idx >= 0; idx--) {
            if (ClubState.order[idx]) cardOrderedIds.push(ClubState.order[idx]);
        }
        const cardOrderedMembers = [
            ...cardOrderedIds.map((id) => (ClubState.members || []).find((m) => m.id === id)).filter(Boolean),
            ...getBenchMembers(),
        ];

        // 各部員の担当稽古セレクトボックスHTML生成ヘルパー（特訓：選手名 含む）
        const renderMemberPracticeSelectorHtml = (targetMember) => {
            if (!targetMember) return '';
            const cur = targetMember.assignedPractice || 'suburi';
            const otherMembers = cardOrderedMembers.filter((other) => other.id !== targetMember.id);
            const specialOptionsHtml = otherMembers.length > 0 ? `
                <optgroup label="── 🤝 相互特訓 ──">
                    ${otherMembers.map((other) => {
                        const val = `special:${other.id}`;
                        return `<option value="${val}" ${cur === val ? 'selected' : ''}>🤝 特訓：${escapeHtml(other.name)}</option>`;
                    }).join('')}
                </optgroup>
            ` : '';
            return `
                <div class="member-practice-assign-row">
                    <span class="assign-label">🥋 稽古:</span>
                    <select class="sel-member-practice" data-member-id="${targetMember.id}" onchange="window.KendoClub.setMemberPractice('${targetMember.id}', this.value)" title="${escapeHtml(targetMember.name)}の個別稽古メニューを変更">
                        <option value="basics" ${cur === 'basics' ? 'selected' : ''}>🏃 すり足 (敏捷・体力)</option>
                        <option value="suburi" ${cur === 'suburi' ? 'selected' : ''}>⚔️ 面打ち (面・腕力)</option>
                        <option value="kote" ${cur === 'kote' ? 'selected' : ''}>⚡ 小手打ち (小手・敏捷)</option>
                        <option value="do" ${cur === 'do' ? 'selected' : ''}>🌀 胴打ち (胴・腕力/敏捷)</option>
                        <option value="tsuki" ${cur === 'tsuki' ? 'selected' : ''}>🎯 突き (突き・敏捷)</option>
                        <option value="kakari" ${cur === 'kakari' ? 'selected' : ''}>🔥 掛かり (全技・体/気)</option>
                        <option value="zazen" ${cur === 'zazen' ? 'selected' : ''}>🧘 座禅 (気魄・閃き)</option>
                        <option value="rest" ${cur === 'rest' ? 'selected' : ''}>🍵 休養 (疲労回復)</option>
                        ${specialOptionsHtml}
                    </select>
                </div>
                <div class="member-practice-notice-slot" data-member-id="${targetMember.id}">${buildMemberPracticeNoticeHtml(targetMember)}</div>
            `;
        };

        // 部員カード一覧（5つのポジション枠に合わせて表示）
        const memberCardsHtml = POS_NAMES.map((pos, idx) => {
            const memberId = ClubState.order[idx];
            const m = memberId ? ClubState.members.find((item) => item.id === memberId) : null;
            if (!m) {
                return `
                    <div class="club-member-card empty-slot">
                        <div class="member-header">
                            <span class="member-pos-badge empty">${pos}</span>
                            <span class="member-name text-muted">【欠員】</span>
                        </div>
                        <div class="empty-slot-body">
                            <span class="empty-icon">⚠️</span>
                            <p>選手が不足しています<br><span class="empty-sub">（大会出場には5名必要）</span></p>
                            <button type="button" class="btn-slot-recruit" onclick="window.KendoClub.recruitDualClubMember(${idx})">
                                🏃 他部から助っ人を勧誘
                            </button>
                        </div>
                    </div>
                `;
            }
            const cond = CONDITION_DATA[m.condition] || CONDITION_DATA.normal;
            const isIHQual = isInterhighQualified(m.id);
            const isIndivEntry = isIndividualEntryMember(m.id);

            return `
                <div class="club-member-card ${m.isPlayer ? 'is-player' : ''} ${isIHQual ? 'is-ih-qualified' : ''} ${m.isClubDual ? 'is-dual-club' : ''}">
                    <div class="member-card-top">
                        <div class="member-header-top-row">
                            <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${m.id}');" title="クリックで生徒手帳（身分証明書）を開く">
                                ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 52, 69, { withFrame: true }) : ''}
                            </div>
                            <div class="member-header-info">
                                <div class="member-header-title-line">
                                    <span class="member-pos-badge">${pos}</span>
                                    <span class="member-name" title="${escapeHtml(m.name)}">${escapeHtml(m.name)}</span>
                                    <span class="member-grade-badge">${m.grade}年</span>
                                </div>
                                ${(m.isPlayer || isIndivEntry || isIHQual) ? `
                                <div style="display: flex; align-items: center; gap: 5px; margin-top: 3px; flex-wrap: wrap;">
                                    ${m.isPlayer ? '<span class="member-captain-badge" title="剣道部 主将（プレイヤー）">👑 主将</span>' : ''}
                                    ${isIndivEntry ? '<span class="member-indiv-entry-badge" title="部内決定戦で選出された個人戦代表">🎯 個人代表</span>' : ''}
                                    ${isIHQual ? '<span class="member-ih-badge" title="全国高校総体（インターハイ）個人戦 出場権獲得！">👑 IH個人出場</span>' : ''}
                                </div>` : ''}
                            </div>
                        </div>
                        ${m.isClubDual ? `
                            <div class="member-dual-row">
                                <span class="member-dual-badge" title="${escapeHtml(m.originalClub)}と掛け持ちの助っ人部員">${escapeHtml(m.originalClub)}（助っ人）</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="member-card-bottom">
                        <div class="member-visual-row">
                            <div class="member-radar-wrap">
                                ${generateRadarChartSvg(m, 124, 106)}
                            </div>
                            <div class="member-mini-chara-wrap">
                                <div class="mini-chara-canvas-box">
                                    <canvas class="member-mini-canvas" data-member-id="${m.id}" width="91" height="100"></canvas>
                                </div>
                            </div>
                        </div>
                        <div class="member-stats-summary-row">
                            <span class="stat-summary-tag">構え: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                            <span class="stat-summary-tag">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                        </div>
                        <div class="member-special-tech-row">
                            ${getMemberSpecialTechBadgeHtml(m)}
                        </div>
                        <div class="member-fatigue-row">
                            ${(() => {
                                const effHp = getEffectiveMaxHealth(m);
                                const hpNotice = (effHp < m.maxHealth) ? ` (HP ${effHp}/${m.maxHealth})` : '';
                                const fatigueTitle = (effHp < m.maxHealth)
                                    ? `疲労度: ${m.fatigue}% ｜ 疲労により試合中最大HPが${effHp}に低下中（基礎:${m.maxHealth}）`
                                    : `疲労度: ${m.fatigue}%（試合中最大HP:${effHp}）`;
                                return `<div class="fatigue-label-row"><span class="fatigue-label" title="${fatigueTitle}">疲労度: ${m.fatigue}%${hpNotice}</span><span class="member-cond fatigue-cond ${cond.textClass}" title="調子: ${cond.label}">${cond.icon}</span></div>`;
                            })()}
                            <div class="fatigue-bar-wrap">
                                <div class="fatigue-bar-fill ${m.fatigue > 60 ? 'high' : ''}" style="width: ${m.fatigue}%;"></div>
                            </div>
                        </div>
                        ${renderMemberPracticeSelectorHtml(m)}
                    </div>
                </div>
            `;
        }).reverse().join('');

        // 控え部員一覧（戦力降順）
        const benchMembers = getBenchMembers();

        // 控え部員カード（RTLグリッドで大将→副将→中堅→次鋒→先鋒に続き、右から左・上から下へ戦力順に並べる）
        const benchCardsHtml = benchMembers.map((m) => {
            const cond = CONDITION_DATA[m.condition] || CONDITION_DATA.normal;
            const isIHQual = isInterhighQualified(m.id);
            const isIndivEntry = isIndividualEntryMember(m.id);
            return `
                <div class="club-member-card is-bench ${m.isPlayer ? 'is-player' : ''} ${isIHQual ? 'is-ih-qualified' : ''} ${m.isClubDual ? 'is-dual-club' : ''}">
                    <div class="member-card-top">
                        <div class="member-header-top-row">
                            <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${m.id}');" title="クリックで生徒手帳（身分証明書）を開く">
                                ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 52, 69, { withFrame: true }) : ''}
                            </div>
                            <div class="member-header-info">
                                <div class="member-header-title-line">
                                    <span class="member-pos-badge bench">控え</span>
                                    <span class="member-name" title="${escapeHtml(m.name)}">${escapeHtml(m.name)}</span>
                                    <span class="member-grade-badge">${m.grade}年</span>
                                </div>
                                ${(m.isPlayer || isIndivEntry || isIHQual) ? `
                                <div style="display: flex; align-items: center; gap: 5px; margin-top: 3px; flex-wrap: wrap;">
                                    ${m.isPlayer ? '<span class="member-captain-badge" title="剣道部 主将（プレイヤー）">👑 主将</span>' : ''}
                                    ${isIndivEntry ? '<span class="member-indiv-entry-badge" title="部内決定戦で選出された個人戦代表">🎯 個人代表</span>' : ''}
                                    ${isIHQual ? '<span class="member-ih-badge" title="全国高校総体（インターハイ）個人戦 出場権獲得！">👑 IH個人出場</span>' : ''}
                                </div>` : ''}
                            </div>
                        </div>
                        ${m.isClubDual ? `
                            <div class="member-dual-row">
                                <span class="member-dual-badge" title="${escapeHtml(m.originalClub)}と掛け持ちの助っ人部員">${escapeHtml(m.originalClub)}（助っ人）</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="member-card-bottom">
                        <div class="member-visual-row">
                            <div class="member-radar-wrap">
                                ${generateRadarChartSvg(m, 124, 106)}
                            </div>
                            <div class="member-mini-chara-wrap">
                                <div class="mini-chara-canvas-box">
                                    <canvas class="member-mini-canvas" data-member-id="${m.id}" width="91" height="100"></canvas>
                                </div>
                            </div>
                        </div>
                        <div class="member-stats-summary-row">
                            <span class="stat-summary-tag">構え: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                            <span class="stat-summary-tag">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                        </div>
                        <div class="member-special-tech-row">
                            ${getMemberSpecialTechBadgeHtml(m)}
                        </div>
                        <div class="member-fatigue-row">
                            ${(() => {
                                const effHp = getEffectiveMaxHealth(m);
                                const hpNotice = (effHp < m.maxHealth) ? ` (HP ${effHp}/${m.maxHealth})` : '';
                                const fatigueTitle = (effHp < m.maxHealth)
                                    ? `疲労度: ${m.fatigue}% ｜ 疲労により試合中最大HPが${effHp}に低下中（基礎:${m.maxHealth}）`
                                    : `疲労度: ${m.fatigue}%（試合中最大HP:${effHp}）`;
                                return `<div class="fatigue-label-row"><span class="fatigue-label" title="${fatigueTitle}">疲労度: ${m.fatigue}%${hpNotice}</span><span class="member-cond fatigue-cond ${cond.textClass}" title="調子: ${cond.label}">${cond.icon}</span></div>`;
                            })()}
                            <div class="fatigue-bar-wrap">
                                <div class="fatigue-bar-fill ${m.fatigue > 60 ? 'high' : ''}" style="width: ${m.fatigue}%;"></div>
                            </div>
                        </div>
                        ${renderMemberPracticeSelectorHtml(m)}
                    </div>
                </div>
            `;
        }).join('');

        const emptyBenchCardHtml = `
            <div class="club-member-card is-bench empty-slot">
                <div class="member-card-top">
                    <div class="member-header">
                        <span class="member-pos-badge bench">控え</span>
                        <span class="member-name text-muted">控えなし</span>
                    </div>
                    <div class="member-desc text-muted">現在、控え部員はいません（全員がオーダー出場中）。</div>
                </div>
                <div class="empty-slot-body" style="padding: 24px 8px;">
                    <span class="empty-icon">👥</span>
                    <p>控え選手なし<br><span class="empty-sub">（全員がレギュラー）</span></p>
                </div>
            </div>
        `;

        // マンツーマン特訓ペア選択（選手A・選手Bの任意の2名・選手カードと同じ並び順）
        const allMembers = cardOrderedMembers;
        let partnerAId = ClubState.selectedSpecialPartnerAId;
        if (!partnerAId || !allMembers.some((m) => m.id === partnerAId)) {
            partnerAId = captain ? captain.id : (allMembers[0] ? allMembers[0].id : null);
            ClubState.selectedSpecialPartnerAId = partnerAId;
        }
        let targetId = ClubState.selectedSpecialTargetId;
        if (!targetId || targetId === partnerAId || !allMembers.some((m) => m.id === targetId)) {
            const firstOther = allMembers.find((m) => m.id !== partnerAId);
            targetId = firstOther ? firstOther.id : null;
            ClubState.selectedSpecialTargetId = targetId;
        }
        const partnerAMember = allMembers.find((m) => m.id === partnerAId) || null;
        const targetBMember = allMembers.find((m) => m.id === targetId) || null;
        const pairIncludesCaptain = !!((partnerAMember && partnerAMember.isPlayer) || (targetBMember && targetBMember.isPlayer));

        const buildSpecialOptions = (selectedId) => allMembers.map((m) => {
            const roleStr = m.isPlayer ? '・主将' : (m.isClubDual ? `・${m.originalClub}` : '');
            return `<option value="${m.id}" ${m.id === selectedId ? 'selected' : ''}>${escapeHtml(m.name)} (${m.grade}年${roleStr})</option>`;
        }).join('');
        const partnerAOptions = buildSpecialOptions(partnerAId);
        const partnerBOptions = buildSpecialOptions(targetId);
        const quickPartnerCandidates = allMembers.filter((m) => m.id !== partnerAId);

        // 活動日誌
        const logHtml = ClubState.activityLog.slice(0, 5).map((log) => `<li>${log}</li>`).join('');

        // 保留中の新年度進級＆新入生入部歓迎セレモニーバナー
        const pendingNewSchoolYearHtml = ClubState.pendingNewSchoolYear ? `
            <div class="event-pending-banner spring-welcome-banner">
                <div class="event-pending-info">
                    <span class="event-pending-badge">🌸 新年度始動（第${ClubState.year}期 4月1週）</span>
                    <strong class="event-pending-title">新年度進級 ＆ 新入生歓迎セレモニー</strong>
                    <p class="event-pending-desc">春の陽光が差す道場に、新たな仲間たちがやってきます！</p>
                </div>
                <button type="button" class="btn-event-pending-open pulse-gold" onclick="window.KendoClub.launchNewSchoolYear()">
                    🌸 新入部員を迎える
                </button>
            </div>
        ` : '';

        // 保留中の高校生部活イベントバナー
        const pendingEventHtml = ClubState.pendingEventData ? `
            <div class="event-pending-banner">
                <div class="event-pending-info">
                    <span class="event-pending-badge">✨ 高校生部活イベント発生中！</span>
                    <strong class="event-pending-title">${escapeHtml(ClubState.pendingEventData.title)}</strong>
                    <p class="event-pending-desc">${escapeHtml(ClubState.pendingEventData.tagline || '部員たちの青春ストーリーが発生しています')}</p>
                </div>
                <button type="button" class="btn-event-pending-open" onclick="window.KendoClub.launchPendingEvent()">
                    📖 イベントを見る
                </button>
            </div>
        ` : '';

        // 大会直前・部内勝ち抜き決定戦の案内バナー（5月4週・12月2週・3月3週 ※全国出場時）
        let kachinukiNoticeHtml = '';
        if (memberCount >= 2) {
            let preTourneyLabel = '';
            let preTourneyDesc = '';
            if (ClubState.month === 5 && ClubState.week === 4) {
                preTourneyLabel = '次週は【インターハイ都道府県個人予選】！';
                preTourneyDesc = '部内勝ち抜き戦で上位2名の個人戦代表や最新序列を決めましょう（週は進みません）。';
            } else if (ClubState.month === 12 && ClubState.week === 2) {
                preTourneyLabel = '次週は【選抜地区予選（団体戦）】！';
                preTourneyDesc = '部内勝ち抜き戦で大将・副将・中堅・次鋒・先鋒の出場オーダーを決定しましょう（週は進みません）。';
            } else if (ClubState.month === 3 && ClubState.week === 3 && ClubState.qualifiedForNational) {
                preTourneyLabel = '次週は【全国高校剣道選抜大会（団体戦）】！';
                preTourneyDesc = '全国制覇へ向け、部内勝ち抜き戦で最強の大将〜先鋒オーダーを最終決定しましょう（週は進みません）。';
            }
            if (preTourneyLabel) {
                const hasActiveRun = !!(ClubState.kachinukiData && ClubState.kachinukiData.phase === 'running');
                kachinukiNoticeHtml = `
                    <div class="tourney-alert kachinuki-notice">
                        <span class="pulse-icon">⚔️</span>
                        <div class="alert-body">
                            <strong>【大会直前・部内選考会】${preTourneyLabel}</strong>
                            <p>${preTourneyDesc}</p>
                        </div>
                        <button type="button" class="btn-kachinuki-banner" onclick="window.KendoClub.openKachinukiSelection()">
                            ${hasActiveRun ? '⚔️ 勝ち抜き戦を再開' : '⚔️ 部内勝ち抜き戦を開催'}
                        </button>
                    </div>
                `;
            }
        }

        const activeDashTab = ClubState.dashboardMobileTab || 'members';

        container.innerHTML = `
            <div class="club-dashboard" data-mobile-tab="${activeDashTab}">
                <div class="club-sticky-header">
                    <div class="club-top-bar">
                        <div class="club-title-group">
                            <h2>🥋 ${ClubState.schoolName} 剣道部</h2>
                            <span class="club-subtitle">${ClubState.prefecture}代表 / 主将：${captain ? captain.name : 'あなた'} (${captain ? captain.grade : 2}年)</span>
                        </div>
                        <div class="club-header-right">
                            <div class="club-week-badge">
                                <span class="week-num">${ClubState.year}年目 ${ClubState.month}月 ${ClubState.week}週</span>
                            </div>
                            <button type="button" class="btn-edit-order btn-header-compact" onclick="window.KendoClub.openOrderEditor()" title="出場オーダーと控え部員を編成">
                                🔄 オーダー
                            </button>
                            <button type="button" class="btn-view-history btn-header-compact" onclick="window.KendoClub.openHistoryScreen()" title="歴代戦績・トロフィーを見る">
                                🏆 戦績
                            </button>
                            <button type="button" class="btn-view-rivals btn-header-compact" onclick="window.KendoClub.openRivalDirectory()" title="自校・県内参加校・全国代表校・注目選手名鑑を見る">
                                📖 選手名鑑
                            </button>
                            <button type="button" class="btn-view-log btn-header-compact" onclick="window.KendoClub.openClubLogModal()" title="部活動日誌・データ管理を開く">
                                📜 日誌
                            </button>
                        </div>
                    </div>

                    ${bannerHtml}
                    ${kachinukiNoticeHtml}
                    ${pendingNewSchoolYearHtml}
                    ${pendingEventHtml}
                </div>

                ${isShortage ? `
                    <div class="shortage-notice-banner">
                        <span class="snb-icon">⚠️</span>
                        <div class="snb-body">
                            <strong>【部員不足警告】 現在の部員数は ${memberCount}名 です（あと ${5 - memberCount}名 不足）</strong>
                        </div>
                        <button type="button" class="btn-recruit-dual" onclick="window.KendoClub.recruitDualClubMember()">
                            🏃 助っ人を勧誘（${memberCount}/5名）
                        </button>
                    </div>
                ` : ''}

                <div class="club-mobile-tabs" role="tablist">
                    <button type="button" class="club-mobile-tab ${activeDashTab === 'members' ? 'active' : ''}" onclick="window.KendoClub.setDashboardMobileTab('members')">👥 部員一覧</button>
                    <button type="button" class="club-mobile-tab ${activeDashTab === 'training' ? 'active' : ''}" onclick="window.KendoClub.setDashboardMobileTab('training')">🎋 稽古・特訓</button>
                </div>

                <div class="club-members-section">
                    <div class="section-title-wrap">
                        <div class="section-title-left">
                            <h3>👥 出場オーダー ＆ 控え部員</h3>
                        </div>
                        <div class="section-title-actions">
                            <button type="button" class="btn-kachinuki-launch" onclick="window.KendoClub.openKachinukiSelection()" ${memberCount < 2 ? 'disabled title="部員が2名以上いると開催できます"' : 'title="部内の勝ち抜き連戦で大将・副将など出場選手と序列を決定（週消費なし）"'}>
                                ⚔️ 部内勝ち抜き戦
                            </button>
                            <button type="button" class="btn-edit-order btn-inline-order" onclick="window.KendoClub.openOrderEditor()">
                                🔄 オーダー編成
                            </button>
                        </div>
                    </div>

                    <div class="club-members-scroll-wrap">
                        <div class="club-members-grid">
                            ${memberCardsHtml}
                            ${benchMembers.length ? benchCardsHtml : ''}
                        </div>
                    </div>
                </div>

                ${isTournamentWeek ? `
                    <div class="training-section-wrap tourney-week-section">
                        <div class="tourney-week-guide-card">
                            <div class="guide-header">
                                <span class="guide-badge-icon">🔥</span>
                                <h3>今週は公式大会の決戦週です！</h3>
                            </div>
                            <p class="guide-desc">大会週は通常稽古を休止し、公式大会へ挑みます。下のボタンから出陣しましょう！</p>
                            <button type="button" class="btn-tourney-direct-launch pulse-gold" onclick="window.KendoClub.startTournamentMatch()">
                                ${ClubState.month === 6 ? '⚔️ 個人予選に出陣する！（開会式へ）' : ClubState.month === 8 ? '🏆 全国高校総体に出陣する！（開会式へ）' : ClubState.month === 12 ? '⚔️ 地区予選に出陣する！（開会式へ）' : '🏆 全国高校選抜に出陣する！（開会式へ）'}
                            </button>
                        </div>
                    </div>
                ` : `
                    <div class="training-section-wrap training-cockpit-grid">
                        <div class="practice-control-header">
                            <div class="practice-top-action-row">
                                <h3>🎋 今週の稽古</h3>
                                <button type="button" class="btn-execute-all-practice pulse-gold" onclick="window.KendoClub.onSelectPractice('individual')" title="部員カードで設定した各自の担当稽古を一斉に開始します">
                                    🥋 個別稽古を一斉開始！（1週進行）
                                </button>
                            </div>
                            <div class="quick-assign-bar">
                                <span class="quick-assign-label">⚡ 一括:</span>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('basics')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('basics')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【すり足】に一括設定">🏃 すり足</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('suburi')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('suburi')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【素振り・面打ち】に一括設定">⚔️ 面打ち</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('kote')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('kote')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【小手打ち・出ばな】に一括設定">⚡ 小手</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('do')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('do')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【胴打ち・抜き胴】に一括設定">🌀 胴</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('tsuki')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('tsuki')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【諸手突き・間合い】に一括設定">🎯 突き</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('kakari')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('kakari')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【掛かり】に一括設定">🔥 掛かり</button>
                                <button type="button" class="btn-quick-assign" 
                                        onclick="window.KendoClub.setAllMembersPractice('zazen')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('zazen')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【座禅】に一括設定">🧘 座禅</button>
                                <button type="button" class="btn-quick-assign is-rest" 
                                        onclick="window.KendoClub.setFatiguedMembersRest(60)" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('fatigued_rest')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="疲労度60%以上の部員を一括で【休養】に設定">🍵 疲労者休養</button>
                                <button type="button" class="btn-quick-assign is-rest" 
                                        onclick="window.KendoClub.setAllMembersPractice('rest')" 
                                        onmouseenter="window.KendoClub.showQuickAssignHelp('rest')" 
                                        onmouseleave="window.KendoClub.showQuickAssignHelp(null)"
                                        title="全部員の担当稽古を【休養】に一括設定">🍵 全員休養</button>
                                <div class="auto-rest-control-wrap ${(Number(ClubState.autoRestThreshold) || 0) > 0 ? 'is-enabled' : ''}"
                                     onmouseenter="window.KendoClub.showQuickAssignHelp('auto_rest')"
                                     onmouseleave="window.KendoClub.showQuickAssignHelp(null)">
                                    <span class="auto-rest-label">⚙️ 自動休養:</span>
                                    <select id="selAutoRestThreshold" class="sel-auto-rest" onchange="window.KendoClub.setAutoRestThreshold(this.value)" title="指定した疲労度以上の部員を自動で休養させます（担当稽古は保持）">
                                        <option value="0" ${(Number(ClubState.autoRestThreshold) || 0) === 0 ? 'selected' : ''}>OFF</option>
                                        <option value="50" ${Number(ClubState.autoRestThreshold) === 50 ? 'selected' : ''}>疲労50%↑</option>
                                        <option value="60" ${Number(ClubState.autoRestThreshold) === 60 ? 'selected' : ''}>疲労60%↑</option>
                                        <option value="70" ${Number(ClubState.autoRestThreshold) === 70 ? 'selected' : ''}>疲労70%↑</option>
                                    </select>
                                </div>
                            </div>
                            <div id="quickAssignHelpBox" class="quick-assign-help-box">
                                <span class="help-box-icon">💡</span>
                                <div class="help-box-body">
                                    <strong id="quickAssignHelpTitle" class="help-box-title">稽古案内</strong>
                                    <span id="quickAssignHelpDesc" class="help-box-desc">各ボタンにマウスを合わせると効果を表示（クリックで一括設定）</span>
                                </div>
                            </div>
                        </div>

                        <div class="special-training-box">
                            <div class="special-header">
                                <span class="special-icon">🤝</span>
                                <strong>マンツーマン特訓（相互鍛錬）</strong>
                                ${isCaptainAutoUnlocked() ? '<span class="champion-badge" style="margin-left: auto; font-size: 0.68rem; padding: 1px 6px;">👑 自動化可</span>' : ''}
                            </div>
                            <div class="special-actions">
                                <div class="special-pair-row">
                                    <select id="selSpecialPartnerA" class="sel-target-member" onchange="window.KendoClub.onChangeSpecialPartnerA(this.value)" title="特訓する選手1を選択">
                                        ${partnerAOptions || '<option value="">部員がいません</option>'}
                                    </select>
                                    <span class="special-pair-vs">⚔️</span>
                                    <select id="selSpecialTarget" class="sel-target-member" onchange="window.KendoClub.onChangeSpecialTarget(this.value)" title="特訓する選手2を選択">
                                        ${partnerBOptions || '<option value="">相手部員がいません</option>'}
                                    </select>
                                </div>
                                ${allMembers.length < 2 ? `
                                    <button type="button" class="btn-special-practice" disabled>部員が2名以上必要です</button>
                                ` : (pairIncludesCaptain ? (isCaptainAutoUnlocked() ? `
                                    <div class="special-btn-group">
                                        <button type="button" 
                                                class="btn-special-practice" 
                                                onclick="window.KendoClub.onSpecialPractice('manual')"
                                                title="主将を手動操作して実戦特訓を行います">
                                            ⚔️ 立ち合う
                                        </button>
                                        <button type="button" 
                                                class="btn-special-spectate pulse-btn" 
                                                onclick="window.KendoClub.onSpecialPractice('spectate')"
                                                title="リアルタイム試合画面で立ち合いを観戦します">
                                            👀 観戦
                                        </button>
                                        <button type="button" 
                                                class="btn-special-instant" 
                                                onclick="window.KendoClub.onSpecialPractice('instant')"
                                                title="試合画面をスキップし、即座にシミュレート判定して結果を反映します">
                                            ⚡ 即時
                                        </button>
                                    </div>
                                ` : `
                                    <button type="button" 
                                            class="btn-special-practice" 
                                            onclick="window.KendoClub.onSpecialPractice('manual')">
                                        🥋 立ち合って特訓！
                                    </button>
                                `) : `
                                    <div class="special-btn-group">
                                        <button type="button" 
                                                class="btn-special-spectate pulse-btn" 
                                                onclick="window.KendoClub.onSpecialPractice('spectate')"
                                                title="仲間同士の実戦特訓をリアルタイム観戦します">
                                            👀 自動観戦
                                        </button>
                                        <button type="button" 
                                                class="btn-special-instant" 
                                                onclick="window.KendoClub.onSpecialPractice('instant')"
                                                title="仲間同士の実戦特訓を即時判定して結果を反映します">
                                            ⚡ 即時判定
                                        </button>
                                    </div>
                                `)}
                            </div>
                        </div>
                    </div>
                `}

                <!-- スマートフォン・小型端末向け 常時固定クイック稽古ボトムバー -->
                <div id="quickSpecialOverlay" class="quick-special-overlay" style="display: none;" onclick="window.KendoClub.toggleQuickSpecialPopup(false)"></div>
                ${isTournamentWeek ? `
                    <div class="quick-practice-bottom-bar is-tournament">
                        <button type="button" class="btn-quick-tourney" onclick="window.KendoClub.startTournamentMatch()">
                            🏆 公式大会に出陣する！（開会式へ）
                        </button>
                    </div>
                ` : `
                    <div class="quick-practice-bottom-bar">
                        <div class="quick-bar-individual-row">
                            <button type="button" class="btn-quick-individual pulse-gold" onclick="window.KendoClub.onSelectPractice('individual')" title="部員カードで設定した各自の担当稽古を一斉に開始します">
                                🥋 個別稽古を一斉開始！（1週進行）
                            </button>
                        </div>
                        <div class="quick-bar-items">
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('basics')" title="全部員の個別稽古を【すり足】に一括設定">
                                <span class="q-icon">🏃</span>
                                <span class="q-text">すり足</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('suburi')" title="全部員の個別稽古を【素振り・面打ち】に一括設定">
                                <span class="q-icon">⚔️</span>
                                <span class="q-text">面打ち</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('kote')" title="全部員の個別稽古を【小手打ち・出ばな】に一括設定">
                                <span class="q-icon">⚡</span>
                                <span class="q-text">小手</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('do')" title="全部員の個別稽古を【胴打ち・抜き胴】に一括設定">
                                <span class="q-icon">🌀</span>
                                <span class="q-text">胴</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('tsuki')" title="全部員の個別稽古を【諸手突き・間合い】に一括設定">
                                <span class="q-icon">🎯</span>
                                <span class="q-text">突き</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('kakari')" title="全部員の個別稽古を【掛かり】に一括設定">
                                <span class="q-icon">🔥</span>
                                <span class="q-text">掛かり</span>
                            </button>
                            <button type="button" class="btn-quick-practice" onclick="window.KendoClub.setAllMembersPractice('zazen')" title="全部員の個別稽古を【座禅】に一括設定">
                                <span class="q-icon">🧘</span>
                                <span class="q-text">座禅</span>
                            </button>
                            <button type="button" class="btn-quick-practice is-rest" onclick="window.KendoClub.setAllMembersPractice('rest')" title="全部員の個別稽古を【休養】に一括設定">
                                <span class="q-icon">🍵</span>
                                <span class="q-text">休養</span>
                            </button>
                            <button type="button" class="btn-quick-practice is-special" onclick="window.KendoClub.toggleQuickSpecialPopup()" title="マンツーマン特訓：任意の2名を選んで相互鍛錬">
                                <span class="q-icon">🤝</span>
                                <span class="q-text">特訓</span>
                            </button>
                        </div>

                        <!-- 特訓部員選択ポップアップ（任意ペア対応） -->
                        <div id="quickSpecialPopup" class="quick-special-popup" style="display: none;">
                            <div class="q-popup-header">
                                <span class="q-popup-title">🤝 マンツーマン特訓（相互鍛錬）</span>
                                <button type="button" class="btn-q-popup-close" onclick="window.KendoClub.toggleQuickSpecialPopup(false)">✕</button>
                            </div>
                            <div class="q-popup-partner-row">
                                <span class="q-partner-label">選手1:</span>
                                <select id="selQuickSpecialPartnerA" class="sel-quick-partner" onchange="window.KendoClub.onChangeQuickSpecialPartnerA(this.value)">
                                    ${partnerAOptions || '<option value="">部員なし</option>'}
                                </select>
                            </div>
                            <div class="q-popup-mode-bar" id="qSpecialModeBar">
                                <button type="button" class="btn-q-mode-pill ${(!ClubState.quickSpecialMode || ClubState.quickSpecialMode === 'manual') ? 'active' : ''}" data-mode="manual" onclick="window.KendoClub.setQuickSpecialMode('manual')">⚔️ 立ち合う</button>
                                <button type="button" class="btn-q-mode-pill ${ClubState.quickSpecialMode === 'spectate' ? 'active' : ''}" data-mode="spectate" onclick="window.KendoClub.setQuickSpecialMode('spectate')">👀 自動観戦</button>
                                <button type="button" class="btn-q-mode-pill ${ClubState.quickSpecialMode === 'instant' ? 'active' : ''}" data-mode="instant" onclick="window.KendoClub.setQuickSpecialMode('instant')">⚡ 即時判定</button>
                            </div>
                            <p class="q-popup-desc">相手（選手2）を選んで特訓を開始（互いの高い能力を鍛え合います）：</p>
                            <div class="q-popup-members-list" id="quickSpecialMembersList">
                                ${quickPartnerCandidates.length > 0 ? quickPartnerCandidates.map((m) => {
                                    const roleStr = m.isPlayer ? ' [主将]' : (m.isClubDual ? ` [${m.originalClub}]` : '');
                                    const includesCap = !!((partnerAMember && partnerAMember.isPlayer) || m.isPlayer);
                                    const rawMode = ClubState.quickSpecialMode || (includesCap ? 'manual' : 'spectate');
                                    const effMode = (!includesCap && rawMode === 'manual') ? 'spectate' : ((includesCap && !isCaptainAutoUnlocked() && rawMode !== 'manual') ? 'manual' : rawMode);
                                    const btnLabel = effMode === 'spectate' ? '観戦 👀' : effMode === 'instant' ? '即時 ⚡' : '出陣 ⚔️';
                                    const effHp = getEffectiveMaxHealth(m);
                                    const hpNotice = (effHp < m.maxHealth) ? `HP:${effHp}/${m.maxHealth}` : `HP:${m.maxHealth}`;
                                    return `
                                        <button type="button" class="btn-q-member-select" data-is-player="${m.isPlayer ? '1' : '0'}" onclick="window.KendoClub.launchQuickSpecialPractice('${m.id}')">
                                            <div class="q-member-btn-photo">
                                                <span class="student-photo-frame">
                                                    ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 32, 42, { withFrame: false }) : ''}
                                                </span>
                                            </div>
                                            <div class="q-mem-info">
                                                <strong class="q-mem-name">${escapeHtml(m.name)}</strong>
                                                <span class="q-mem-meta">${m.grade}年${roleStr} / 構え:${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'} / 戦力:${Math.round(getMemberCombatPower(m))} / ${hpNotice}</span>
                                            </div>
                                            <span class="q-mem-btn-label">${btnLabel}</span>
                                        </button>
                                    `;
                                }).join('') : '<div class="q-empty-members">特訓可能な相手部員がいません</div>'}
                            </div>
                        </div>
                    </div>
                `}
            </div>
        `;

        // 部員一覧グリッドおよびダッシュボード内コンテナの縦・横スクロール位置を同期・非同期で確実に復元し、リスナー登録
        const memberScrollWrap = container.querySelector('.club-members-scroll-wrap');
        const memberGrid = container.querySelector('.club-members-grid');
        const dashEl = container.querySelector('.club-dashboard');
        const trainEl = container.querySelector('.training-section-wrap');
        {
            let isRestoringScroll = true;

            const applyScrollPos = () => {
                if (memberScrollWrap && savedMemberScrollWrapTop > 0) {
                    const maxWrapY = Math.max(0, memberScrollWrap.scrollHeight - memberScrollWrap.clientHeight);
                    memberScrollWrap.scrollTop = Math.min(savedMemberScrollWrapTop, maxWrapY > 0 ? maxWrapY : savedMemberScrollWrapTop);
                }
                if (memberGrid) {
                    const maxScrollX = Math.max(0, memberGrid.scrollWidth - memberGrid.clientWidth);
                    if (ClubState.memberGridScrollLeft === null || ClubState.memberGridScrollLeft === undefined || ClubState.memberGridScrollLeft < 0) {
                        // 初期状態（-1）は大将・出場オーダーが見える右端へスクロール
                        memberGrid.scrollLeft = memberGrid.scrollWidth;
                        ClubState.memberGridScrollLeft = memberGrid.scrollLeft;
                    } else {
                        const targetLeft = Math.min(ClubState.memberGridScrollLeft, maxScrollX > 0 ? maxScrollX : ClubState.memberGridScrollLeft);
                        memberGrid.scrollLeft = targetLeft;
                    }
                    const maxScrollY = Math.max(0, memberGrid.scrollHeight - memberGrid.clientHeight);
                    if (savedMemberGridScrollTop > 0) {
                        memberGrid.scrollTop = Math.min(savedMemberGridScrollTop, maxScrollY > 0 ? maxScrollY : savedMemberGridScrollTop);
                    }
                }
                if (dashEl && savedDashboardInnerScrollTop > 0) {
                    const maxDashY = Math.max(0, dashEl.scrollHeight - dashEl.clientHeight);
                    dashEl.scrollTop = Math.min(savedDashboardInnerScrollTop, maxDashY > 0 ? maxDashY : savedDashboardInnerScrollTop);
                }
                if (trainEl && savedTrainingScrollTop > 0) {
                    const maxTrainY = Math.max(0, trainEl.scrollHeight - trainEl.clientHeight);
                    trainEl.scrollTop = Math.min(savedTrainingScrollTop, maxTrainY > 0 ? maxTrainY : savedTrainingScrollTop);
                }
            };

            // 1. 同期的に復元
            applyScrollPos();

            // 2. ブラウザのレイアウト・画像・カード幅の解決確定後に再適用（2重ガード）
            if (typeof requestAnimationFrame !== 'undefined') {
                requestAnimationFrame(() => {
                    applyScrollPos();
                    setTimeout(() => {
                        applyScrollPos();
                        isRestoringScroll = false;
                    }, 60);
                });
            } else {
                setTimeout(() => {
                    applyScrollPos();
                    isRestoringScroll = false;
                }, 60);
            }

            if (memberScrollWrap) {
                memberScrollWrap.addEventListener('scroll', () => {
                    if (!isRestoringScroll && memberScrollWrap.clientHeight > 0) {
                        savedMemberScrollWrapTop = memberScrollWrap.scrollTop;
                    }
                }, { passive: true });
            }
            if (memberGrid) {
                memberGrid.addEventListener('scroll', () => {
                    if (!isRestoringScroll && memberGrid.clientWidth > 0) {
                        ClubState.memberGridScrollLeft = memberGrid.scrollLeft;
                        savedMemberGridScrollTop = memberGrid.scrollTop;
                    }
                }, { passive: true });
            }
            if (dashEl) {
                dashEl.addEventListener('scroll', () => {
                    if (!isRestoringScroll && dashEl.clientHeight > 0) {
                        savedDashboardInnerScrollTop = dashEl.scrollTop;
                    }
                }, { passive: true });
            }
            if (trainEl) {
                trainEl.addEventListener('scroll', () => {
                    if (!isRestoringScroll && trainEl.clientHeight > 0) {
                        savedTrainingScrollTop = trainEl.scrollTop;
                    }
                }, { passive: true });
            }
        }

        // モバイル固定ボトムバーを body 直下の #clubMobilePortal にポータル移動
        // （親要素の backdrop-filter や overflow: clip による Containing Block 化を完全に防ぎ、画面最下部に確実に固定）
        let mobilePortal = document.getElementById('clubMobilePortal');
        if (!mobilePortal) {
            mobilePortal = document.createElement('div');
            mobilePortal.id = 'clubMobilePortal';
            document.body.appendChild(mobilePortal);
        }
        mobilePortal.innerHTML = '';

        const bottomBar = container.querySelector('.quick-practice-bottom-bar');
        const overlay = container.querySelector('#quickSpecialOverlay');
        if (overlay) mobilePortal.appendChild(overlay);
        if (bottomBar) mobilePortal.appendChild(bottomBar);

        // 練習メニュー画面のスクロール位置を復元（非同期レイアウト確定と2重ガード）
        restoreDashboardScroll();
    }

    // オーダー編成画面
    function renderOrderEditor(container) {
        // 控え部員一覧（戦力順に降順ソート）
        const benchMembers = getBenchMembers();

        // 大将を一番上にする表示順 (大将: 4 -> 副将: 3 -> 中堅: 2 -> 次鋒: 1 -> 先鋒: 0)
        const orderDisplayIndices = [4, 3, 2, 1, 0];

        const orderHtml = orderDisplayIndices.map((idx) => {
            const pos = POS_NAMES[idx];
            const memberId = ClubState.order[idx];
            const m = memberId ? ClubState.members.find((item) => item.id === memberId) : null;

            // 選手選択メニュー（現在のオーダー選手＋控え部員から選べる）
            let selectOptionsHtml = '';
            if (!m) {
                selectOptionsHtml += `<option value="" selected disabled>-- 選手を選択して配置 --</option>`;
            }
            selectOptionsHtml += `<optgroup label="── 現在のオーダー ──">`;
            orderDisplayIndices.forEach((pIdx) => {
                const pName = POS_NAMES[pIdx];
                const oId = ClubState.order[pIdx];
                const oMem = oId ? ClubState.members.find((item) => item.id === oId) : null;
                if (oMem) {
                    const isSelected = m && m.id === oMem.id;
                    const ihTag = isInterhighQualified(oMem.id) ? '・👑IH出場' : '';
                    selectOptionsHtml += `<option value="${oMem.id}" ${isSelected ? 'selected' : ''}>${pName}: ${escapeHtml(oMem.name)} (${oMem.grade}年${oMem.isPlayer ? '・主将' : ''}${ihTag})</option>`;
                }
            });
            selectOptionsHtml += `</optgroup>`;

            if (benchMembers.length > 0) {
                selectOptionsHtml += `<optgroup label="── 控え部員から交代 ──">`;
                benchMembers.forEach((bMem) => {
                    const isSelected = m && m.id === bMem.id;
                    const dualStr = bMem.isClubDual ? `・${bMem.originalClub}助っ人` : '';
                    const ihTag = isInterhighQualified(bMem.id) ? '・👑IH出場' : '';
                    selectOptionsHtml += `<option value="${bMem.id}" ${isSelected ? 'selected' : ''}>控え: ${escapeHtml(bMem.name)} (${bMem.grade}年${dualStr}${ihTag})</option>`;
                });
                selectOptionsHtml += `</optgroup>`;
            }

            if (!m) {
                return `
                    <div class="order-slot-card empty-order-slot">
                        <span class="order-pos-name empty">${pos}</span>
                        <div class="order-member-info">
                            <strong class="text-muted">【欠員】選手不足</strong>
                            <span class="order-role-sub text-danger">※大会出場には選手が必要です</span>
                            ${benchMembers.length > 0 ? `
                                <div class="slot-select-wrap">
                                    <label class="slot-select-label">控えから選手を配置:</label>
                                    <select class="order-slot-select" onchange="window.KendoClub.setSlotMember(${idx}, this.value)">
                                        ${selectOptionsHtml}
                                    </select>
                                </div>
                            ` : ''}
                        </div>
                        <div class="order-empty-action">
                            <button type="button" class="btn-slot-recruit" onclick="window.KendoClub.recruitDualClubMember(${idx})">
                                🏃 他部から勧誘
                            </button>
                        </div>
                    </div>
                `;
            }

            const isSlotIH = isInterhighQualified(m.id);
            return `
                <div class="order-slot-card ${m.isPlayer ? 'is-player' : ''} ${isSlotIH ? 'is-ih-qualified' : ''} ${m.isClubDual ? 'is-dual-slot' : ''}">
                    <span class="order-pos-name">${pos}</span>
                    <div class="order-slot-photo-box">
                        <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${m.id}');" title="生徒手帳を見る">
                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 44, 58, { withFrame: true }) : ''}
                        </div>
                    </div>
                    <div class="order-member-info">
                        <div class="order-name-row">
                            <strong>${escapeHtml(m.name)} ${m.isPlayer ? '(主将・あなた)' : ''}</strong>
                            ${isSlotIH ? '<span class="member-ih-badge" style="margin-left: 6px;">👑 IH個人出場</span>' : ''}
                            <div class="order-role-sub">
                                <span>${m.grade}年生</span>
                                ${m.isClubDual ? `<span class="member-dual-badge">${escapeHtml(m.originalClub)}（助っ人）</span>` : `<span>【${m.archetypeName || '一般剣士'}】</span>`}
                                <span>構え: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                                ${(() => {
                                    const effHp = getEffectiveMaxHealth(m);
                                    const isFatigued = effHp < m.maxHealth;
                                    return `<span class="order-hp-pill ${isFatigued ? 'fatigued' : ''}" style="${isFatigued ? 'color: #f59e0b; font-weight: bold;' : ''}" title="${isFatigued ? `基礎体力:${m.maxHealth} 疲労:${m.fatigue}% により試合中HPが${effHp}に低下` : `基礎体力:${m.maxHealth}`}">❤️ 体力: ${effHp}${isFatigued ? `/${m.maxHealth}` : ''}</span>`;
                                })()}
                            </div>
                        </div>
                        <div class="slot-select-wrap">
                            <label class="slot-select-label">選手を変更:</label>
                            <select class="order-slot-select" onchange="window.KendoClub.setSlotMember(${idx}, this.value)">
                                ${selectOptionsHtml}
                            </select>
                        </div>
                    </div>
                    <div class="order-radar-wrap">
                        ${generateRadarChartSvg(m, 112, 98)}
                    </div>
                    <div class="order-mini-chara-wrap">
                        <canvas class="member-mini-canvas" data-member-id="${m.id}" width="91" height="100"></canvas>
                    </div>
                    <div class="order-swap-btns">
                        <button type="button" class="btn-swap" ${idx === 4 ? 'disabled' : ''} onclick="window.KendoClub.swapOrder(${idx}, ${idx + 1})" title="上のポジションと入れ替え">⬆️</button>
                        <button type="button" class="btn-swap" ${idx === 0 ? 'disabled' : ''} onclick="window.KendoClub.swapOrder(${idx}, ${idx - 1})" title="下のポジションと入れ替え">⬇️</button>
                    </div>
                </div>
            `;
        }).join('');

        const benchCardsHtml = benchMembers.length ? benchMembers.map((b) => {
            const isBenchIH = isInterhighQualified(b.id);
            return `
                <div class="order-bench-card ${b.isPlayer ? 'is-player' : ''} ${isBenchIH ? 'is-ih-qualified' : ''} ${b.isClubDual ? 'is-dual-slot' : ''}">
                    <div class="bench-card-left">
                        <span class="order-pos-name bench">控え</span>
                        <div class="order-slot-photo-box">
                            <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${b.id}');" title="生徒手帳を見る">
                                ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(b, 44, 58, { withFrame: true }) : ''}
                            </div>
                        </div>
                        <div class="bench-member-info">
                            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                                <strong>${escapeHtml(b.name)} ${b.isPlayer ? '(主将・あなた)' : ''}</strong>
                                ${isBenchIH ? '<span class="member-ih-badge">👑 IH個人出場</span>' : ''}
                            </div>
                            <div class="order-role-sub">
                                <span>${b.grade}年生</span>
                                ${b.isClubDual ? `<span class="member-dual-badge">${escapeHtml(b.originalClub)}（助っ人）</span>` : `<span>【${b.archetypeName || '一般剣士'}】</span>`}
                                <span>構え: ${b.favStance === 'jodan' ? '上段' : b.favStance === 'waki' ? '下段' : '中段'}</span>
                                ${(() => {
                                    const effHp = getEffectiveMaxHealth(b);
                                    const isFatigued = effHp < b.maxHealth;
                                    return `<span class="order-hp-pill ${isFatigued ? 'fatigued' : ''}" style="${isFatigued ? 'color: #f59e0b; font-weight: bold;' : ''}" title="${isFatigued ? `基礎体力:${b.maxHealth} 疲労:${b.fatigue}% により試合中HPが${effHp}に低下` : `基礎体力:${b.maxHealth}`}">❤️ 体力: ${effHp}${isFatigued ? `/${b.maxHealth}` : ''}</span>`;
                                })()}
                            </div>
                        </div>
                    </div>
                    <div class="order-radar-wrap">
                        ${generateRadarChartSvg(b, 108, 94)}
                    </div>
                    <div class="order-mini-chara-wrap">
                        <canvas class="member-mini-canvas" data-member-id="${b.id}" width="91" height="100"></canvas>
                    </div>
                    <div class="bench-assign-actions">
                        <span class="assign-label">オーダー配置:</span>
                        <div class="assign-btn-group">
                            <button type="button" class="btn-assign-slot" onclick="window.KendoClub.setSlotMember(4, '${b.id}')">大将</button>
                            <button type="button" class="btn-assign-slot" onclick="window.KendoClub.setSlotMember(3, '${b.id}')">副将</button>
                            <button type="button" class="btn-assign-slot" onclick="window.KendoClub.setSlotMember(2, '${b.id}')">中堅</button>
                            <button type="button" class="btn-assign-slot" onclick="window.KendoClub.setSlotMember(1, '${b.id}')">次鋒</button>
                            <button type="button" class="btn-assign-slot" onclick="window.KendoClub.setSlotMember(0, '${b.id}')">先鋒</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('') : `
            <div class="no-bench-notice">
                <p>現在、控え部員はいません。部員が増えるとここに表示され、オーダーと交代できます。</p>
            </div>
        `;

        const activeOrderTab = ClubState.orderMobileTab || 'order';

        container.innerHTML = `
            <div class="order-editor-view" data-mobile-tab="${activeOrderTab}">
                <div class="order-editor-header">
                    <div class="order-editor-title-col">
                        <h3>🔄 オーダー編成（打順変更・控え起用）</h3>
                        <p>矢印で順序入替、選択メニューや控えから交代できます。</p>
                    </div>
                    <div class="order-editor-header-actions">
                        <button type="button" class="btn-kachinuki-launch" onclick="window.KendoClub.openKachinukiSelection()" ${ClubState.members.length < 2 ? 'disabled title="部員が2名以上いると開催できます"' : 'title="部内勝ち抜き戦で大将〜先鋒の序列を決定する"'}>
                            ⚔️ 部内勝ち抜き戦で決める
                        </button>
                        <button type="button" class="btn-order-done" onclick="window.KendoClub.closeOrderEditor()">
                            ✅ オーダー決定（戻る）
                        </button>
                    </div>
                </div>

                <div class="order-mobile-tabs" role="tablist">
                    <button type="button" class="club-mobile-tab ${activeOrderTab === 'order' ? 'active' : ''}" onclick="window.KendoClub.setOrderMobileTab('order')">⚔️ 出場オーダー (5)</button>
                    <button type="button" class="club-mobile-tab ${activeOrderTab === 'bench' ? 'active' : ''}" onclick="window.KendoClub.setOrderMobileTab('bench')">👥 控え部員 (${benchMembers.length})</button>
                </div>

                <div class="order-editor-columns">
                    <div class="order-main-col">
                        <div class="order-section-title">
                            <h4>⚔️ 出場オーダー（先鋒〜大将）</h4>
                        </div>
                        <div class="order-list-wrap">
                            ${orderHtml}
                        </div>
                    </div>

                    <div class="order-bench-section">
                        <div class="order-bench-header">
                            <h4>👥 控え部員 (${benchMembers.length}名)</h4>
                        </div>
                        <div class="order-bench-grid">
                            ${benchCardsHtml}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // 選手名鑑・全国注目選手一覧画面（自校＋県内7校＋他46都道府県代表校）
    function renderRivalDirectoryScreen(container) {
        ensureRivalSchoolsInitialized();
        const tab = ClubState.rivalDirectoryTab || 'local';
        const filter = ClubState.rivalDirectoryFilter || { pref: 'all', grade: 'all', sort: 'power', query: '' };
        const expandedId = ClubState.rivalDirectoryExpandedSchoolId || null;

        // プレイヤーの学校（自校）を名鑑用フォーマットで構築
        const getBestRankFromStats = (st) => {
            if (!st) return null;
            if (st.win > 0) return 'win';
            if (st.runnerUp > 0) return 'runnerUp';
            if (st.best4 > 0) return 'best4';
            if (st.best8 > 0) return 'best8';
            if (st.total > 0) return 'participated';
            return null;
        };
        const myStats = ClubState.stats || {};
        const mySchoolEntry = {
            id: 'my_school',
            schoolName: ClubState.schoolName || '青雲高校',
            pref: ClubState.prefecture || '東京都',
            isLocal: true,
            isMyClub: true,
            achievements: {
                districtWins: (myStats.district && myStats.district.win) || 0,
                nationalWins: (myStats.national && myStats.national.win) || 0,
                ihNationalWins: (myStats.interhighNational && myStats.interhighNational.win) || 0,
                bestNationalTeamRank: getBestRankFromStats(myStats.national),
                bestIhNationalRank: getBestRankFromStats(myStats.interhighNational),
            },
            members: (ClubState.members || []).map((m) => ({
                ...m,
                schoolId: 'my_school',
                schoolName: ClubState.schoolName || '青雲高校',
                pref: ClubState.prefecture || '東京都',
                isMyClub: true,
            })),
        };

        // 各都道府県の個人戦代表選手マップ（各県2名＝全94名：予選通過代表がいればその2名、未開催・引退後は県内上位2名を暫定代表）
        const ihRepIdMap = new Map();
        PREFECTURES.forEach((p) => {
            const isMyPref = (p === ClubState.prefecture);
            const prefSchools = isMyPref
                ? [mySchoolEntry, ...(ClubState.rivalSchools || []).filter((s) => s.isLocal)]
                : (ClubState.rivalSchools || []).filter((s) => !s.isLocal && s.pref === p);
            const allPrefMembers = prefSchools.flatMap((sc) => sc.members || []);
            const memberById = new Map(allPrefMembers.map((m) => [m.id, m]));
            const addedIds = new Set();

            const tryAdd = (id, status) => {
                if (!id || addedIds.size >= 2 || addedIds.has(id) || !memberById.has(id)) return;
                addedIds.add(id);
                ihRepIdMap.set(id, status);
            };

            if (isMyPref) {
                const myQualIds = Array.isArray(ClubState.interhighQualifiedMemberIds) ? ClubState.interhighQualifiedMemberIds : [];
                myQualIds.forEach((id) => tryAdd(id, 'qualified'));
                if (ClubState.lastInterhighDistrictRivalQualifierId) {
                    tryAdd(ClubState.lastInterhighDistrictRivalQualifierId, 'qualified');
                }
            }
            const rawPrefEntry = ClubState.prefectureIhChampions && ClubState.prefectureIhChampions[p];
            const prefChampIds = Array.isArray(rawPrefEntry) ? rawPrefEntry : (rawPrefEntry ? [rawPrefEntry] : []);
            prefChampIds.forEach((id) => tryAdd(id, 'qualified'));

            // 2名に満たない場合（予選未開催・3年生引退後・旧セーブの1名のみ状態など）は県内戦力上位から補完
            if (addedIds.size < 2 && allPrefMembers.length > 0) {
                const sorted = [...allPrefMembers].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
                for (let i = 0; i < sorted.length && addedIds.size < 2; i++) {
                    tryAdd(sorted[i].id, 'provisional');
                }
            }
        });
        const localSchools = [mySchoolEntry, ...(ClubState.rivalSchools || []).filter((s) => s.isLocal)];
        // 全47都道府県それぞれの現在の代表校（地区優勝校が決まっていれば優勝校、未決定なら県内最高チーム戦力校）
        const natRepEntries = PREFECTURES.map((p) => getPrefectureRepresentativeSchool(p, mySchoolEntry)).filter((r) => r && r.school);
        const natRepReasonMap = new Map(natRepEntries.map((r) => [r.school.id, r.repReason]));
        const natSchools = natRepEntries.map((r) => r.school);

        const renderMemberRowHtml = (m, idx = null, showSchool = false) => {
            if (!m.isMyClub) {
                ensureRivalMemberFace(m);
            }
            const power = Math.round(getMemberCombatPower(m));
            const stanceText = m.favStance === 'jodan' ? '上段' : (m.favStance === 'waki' ? '下段' : '中段');
            const techData = getSpecialTechniqueData(m.specialTechnique);
            const techName = techData ? techData.name : '基本面';
            const highlightsHtml = (Array.isArray(m.careerHighlights) && m.careerHighlights.length > 0)
                ? `<div class="rd-highlights">${m.careerHighlights.slice(0, 3).map((h) => `<span class="rd-hl-badge">🏅 ${escapeHtml(h)}</span>`).join('')}</div>`
                : '';
            const myClubMemberBadge = m.isPlayer
                ? '<span class="rd-my-badge captain">👑 主将</span>'
                : (m.isMyClub ? '<span class="rd-my-badge">⭐ 自校</span>' : '');
            const ihRepStatus = ihRepIdMap.get(m.id) || null;
            const prefChampBadge = ihRepStatus === 'qualified'
                ? '<span class="rd-rep-badge champion" title="都道府県個人予選を通過した県代表選手">🏅 県代表</span>'
                : (ihRepStatus === 'provisional' && tab === 'ranking' && filter.prefChampOnly
                    ? '<span class="rd-rep-badge provisional" title="個人予選未開催・引退後の県内戦力1位（暫定代表）">⚔️ 暫定代表</span>'
                    : '');

            return `
                <div class="rd-member-row ${m.isMyClub ? 'is-my-club' : ''}" onclick="window.KendoClub.showMemberHandbook('${escapeHtml(m.id)}')" title="クリックで生徒手帳（詳細カルテ）を開く">
                    ${idx !== null ? `<div class="rd-rank-num ${idx < 3 ? 'top3' : ''}">${idx + 1}</div>` : ''}
                    <div class="rd-member-avatar">
                        <div class="student-photo-frame">
                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 40, 53, { withFrame: true, schoolName: m.schoolName || '' }) : ''}
                        </div>
                    </div>
                    <div class="rd-member-info">
                        <div class="rd-member-top">
                            <strong class="rd-member-name">${escapeHtml(m.name)}</strong>
                            ${myClubMemberBadge}
                            ${prefChampBadge}
                            <span class="rd-grade-pill g${m.grade}">${m.grade}年</span>
                            <span class="rd-arch-pill">${escapeHtml(m.isClubDual ? `${m.originalClub || '他部'}助っ人` : (m.archetypeName || '剣士'))}</span>
                            ${showSchool ? `<span class="rd-school-pill">${escapeHtml(m.schoolName)} (${escapeHtml(m.pref)})</span>` : ''}
                        </div>
                        <div class="rd-member-meta">
                            <span>構え: ${stanceText}</span>
                            <span>体力: ${m.maxHealth}</span>
                            <span>秘技: ${escapeHtml(techName)}</span>
                        </div>
                        ${highlightsHtml}
                    </div>
                    <div class="rd-member-power">
                        <span class="rd-power-lbl">戦力</span>
                        <strong class="rd-power-val ${power >= 360 ? 'elite' : ''}">${power}</strong>
                    </div>
                </div>
            `;
        };

        // 団体戦代表選手（大将〜先鋒の5名）のみの合計戦力を算出
        const getOrderTeamPower = (sc) => {
            if (!sc) return 0;
            if (sc.isMyClub) {
                const orderIds = Array.isArray(ClubState.order) ? ClubState.order : [];
                return orderIds
                    .map((id) => (ClubState.members || []).find((m) => m.id === id))
                    .filter(Boolean)
                    .reduce((sum, m) => sum + getMemberCombatPower(m), 0);
            }
            // 他校は団体戦オーダー（1・2年生の上位5名、5名未満なら全学年上位5名で補完）で算出
            const under = (sc.members || []).filter((m) => (m.grade || 1) <= 2);
            const pool = under.length >= 5 ? under : (sc.members || []);
            return [...pool]
                .sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a))
                .slice(0, 5)
                .reduce((sum, m) => sum + getMemberCombatPower(m), 0);
        };

        const renderSchoolCardHtml = (sc, defaultExpanded = false) => {
            const members = [...(sc.members || [])].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
            const ace = members[0];
            const teamPower = Math.round(getOrderTeamPower(sc));
            const orderCount = sc.isMyClub
                ? (Array.isArray(ClubState.order) ? ClubState.order.filter((id) => (ClubState.members || []).some((m) => m.id === id)).length : 0)
                : Math.min(5, members.length);
            const isExpanded = defaultExpanded || (expandedId === sc.id);
            const ach = sc.achievements || {};
            const natTeamRank = ach.bestNationalTeamRank || (ach.nationalWins > 0 ? 'win' : null);
            const ihNatRank = ach.bestIhNationalRank || (ach.ihNationalWins > 0 ? 'win' : null);
            const repReason = natRepReasonMap.get(sc.id) || null;
            const repBadgeHtml = repReason === 'champion'
                ? '<span class="rd-rep-badge champion" title="直近の地区大会優勝校（現・県代表）">👑 県代表</span>'
                : (repReason === 'top_power' && tab === 'national'
                    ? '<span class="rd-rep-badge provisional" title="地区大会未開催のため県内チーム戦力1位校を表示">⚔️ 暫定代表</span>'
                    : '');
            const trophyBadges = [
                sc.isMyClub ? '<span class="rd-my-badge">⭐ 自校</span>' : '',
                repBadgeHtml,
                renderNationalBestRankBadgeHtml(natTeamRank, ach.nationalWins || 0, '全国選抜', false),
                renderNationalBestRankBadgeHtml(ihNatRank, ach.ihNationalWins || 0, 'IH全国', true),
                ach.districtWins ? `<span class="rd-trophy-badge">🥇 地区V${ach.districtWins}</span>` : '',
            ].filter(Boolean).join('');

            return `
                <div class="rd-school-card ${sc.isMyClub ? 'is-my-club' : ''} ${isExpanded ? 'is-expanded' : ''}">
                    <div class="rd-school-header" onclick="window.KendoClub.toggleRivalSchoolExpand('${escapeHtml(sc.id)}')">
                        <div class="rd-school-title-col">
                            <div class="rd-school-name-row">
                                <span class="rd-pref-tag">${escapeHtml(sc.pref)}</span>
                                <strong class="rd-school-name">${escapeHtml(sc.schoolName)}</strong>
                                ${trophyBadges}
                            </div>
                            <div class="rd-school-sub">
                                在籍 ${members.length}名（3年:${members.filter(m => m.grade === 3).length} / 2年:${members.filter(m => m.grade === 2).length} / 1年:${members.filter(m => m.grade === 1).length}）
                                ${ace ? `｜ エース: <strong>${escapeHtml(ace.name)}</strong> (${ace.grade}年・戦力${Math.round(getMemberCombatPower(ace))})` : ''}
                            </div>
                        </div>
                        <div class="rd-school-power-col">
                            <button type="button" class="btn-opp-record btn-rd-record" onclick="event.stopPropagation(); window.KendoClub.openRivalSchoolRecordModal('${escapeHtml(sc.id)}')" title="${escapeHtml(sc.schoolName)}の戦績を見る">📊 戦績</button>
                            <div class="rd-team-power-box" title="大将〜先鋒の団体戦代表選手（${orderCount}名）の合計戦力">
                                <span class="rd-tp-lbl">チーム戦力</span>
                                <strong class="rd-tp-val">${teamPower}</strong>
                                <span class="rd-tp-sub">代表 ${orderCount}名</span>
                            </div>
                            <span class="rd-expand-arrow">${isExpanded ? '▲' : '▼'}</span>
                        </div>
                    </div>
                    ${isExpanded ? `
                        <div class="rd-school-members">
                            ${members.map((m) => renderMemberRowHtml(m, null, false)).join('')}
                        </div>
                    ` : ''}
                </div>
            `;
        };

        let bodyHtml = '';
        if (tab === 'local') {
            const sortedLocal = [...localSchools].sort((a, b) => getOrderTeamPower(b) - getOrderTeamPower(a));
            bodyHtml = `
                <div class="rd-section-note">
                    📍 <strong>${escapeHtml(ClubState.prefecture)}</strong> の参加校（自校＋ライバル7校＝全8校）。毎年6月の県個人予選・12月の地区団体予選で激突する選手たちです。選手をクリックすると生徒手帳を確認できます。
                </div>
                <div class="rd-schools-list">
                    ${sortedLocal.map((sc) => renderSchoolCardHtml(sc, false)).join('')}
                </div>
            `;
        } else if (tab === 'national') {
            const q = (filter.query || '').trim().toLowerCase();
            let list = [...natSchools];
            if (q) {
                list = list.filter((sc) =>
                    sc.schoolName.toLowerCase().includes(q) ||
                    sc.pref.toLowerCase().includes(q) ||
                    (sc.members || []).some((m) => (m.name || '').toLowerCase().includes(q))
                );
            }
            if (filter.sort === 'pref') {
                list.sort((a, b) => PREFECTURES.indexOf(a.pref) - PREFECTURES.indexOf(b.pref));
            } else {
                list.sort((a, b) => getOrderTeamPower(b) - getOrderTeamPower(a));
            }

            bodyHtml = `
                <div class="rd-filter-bar">
                    <input type="text" class="rd-search-input" value="${escapeHtml(filter.query || '')}" placeholder="🔍 学校名・都道府県・選手名で検索..." onchange="window.KendoClub.setRivalDirectoryFilter('query', this.value)" />
                    <select class="rd-filter-select" onchange="window.KendoClub.setRivalDirectoryFilter('sort', this.value)">
                        <option value="power" ${filter.sort !== 'pref' ? 'selected' : ''}>⚔️ チーム戦力順</option>
                        <option value="pref" ${filter.sort === 'pref' ? 'selected' : ''}>🗾 都道府県順（北→南）</option>
                    </select>
                </div>
                <div class="rd-section-note">
                    🗾 全国47都道府県の代表校（各県8校・全376校が毎週フラットに稽古・進級・引退）。地区大会前は各県のチーム戦力1位校を暫定表示し、12月の地区大会後は優勝校が県代表として表示されます。（該当: ${list.length}校）
                </div>
                <div class="rd-schools-list">
                    ${list.length > 0 ? list.map((sc) => renderSchoolCardHtml(sc, false)).join('') : '<div class="rd-empty">条件に一致する学校が見つかりませんでした。</div>'}
                </div>
            `;
        } else {
            // 全国全選手ランキング（自校＋全375他校・ページネーション＆検索対応）
            const gradeFilter = filter.grade || 'all';
            const rankQuery = (filter.rankQuery || '').trim().toLowerCase();
            const myOnly = !!filter.myOnly;
            const prefChampOnly = !!filter.prefChampOnly;
            const PAGE_SIZE = 50;

            const allPlayers = [];
            [mySchoolEntry, ...(ClubState.rivalSchools || [])].forEach((sc) => {
                (sc.members || []).forEach((m) => {
                    if (gradeFilter !== 'all' && String(m.grade) !== String(gradeFilter)) return;
                    allPlayers.push(m);
                });
            });
            allPlayers.sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));

            // 絞り込み前の全国順位（0-indexed）を保持したエントリを作成
            let filteredEntries = allPlayers.map((m, idx) => ({ m, globalIdx: idx }));
            if (myOnly) {
                filteredEntries = filteredEntries.filter(({ m }) => !!m.isMyClub);
            }
            if (prefChampOnly) {
                filteredEntries = filteredEntries.filter(({ m }) => ihRepIdMap.has(m.id));
            }
            if (rankQuery) {
                filteredEntries = filteredEntries.filter(({ m }) =>
                    (m.name || '').toLowerCase().includes(rankQuery) ||
                    (m.schoolName || '').toLowerCase().includes(rankQuery) ||
                    (m.pref || '').toLowerCase().includes(rankQuery)
                );
            }

            const totalFiltered = filteredEntries.length;
            const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
            const curPage = Math.min(totalPages, Math.max(1, Number(filter.page) || 1));
            const startIdx = (curPage - 1) * PAGE_SIZE;
            const pageEntries = filteredEntries.slice(startIdx, startIdx + PAGE_SIZE);
            const rangeStart = totalFiltered > 0 ? startIdx + 1 : 0;
            const rangeEnd = Math.min(totalFiltered, startIdx + PAGE_SIZE);

            const renderPagerHtml = () => totalPages > 1 ? `
                <div class="rd-pager">
                    <button type="button" class="rd-pager-btn" ${curPage <= 1 ? 'disabled' : ''} onclick="window.KendoClub.setRivalDirectoryPage(1)">⏮ 最初</button>
                    <button type="button" class="rd-pager-btn" ${curPage <= 1 ? 'disabled' : ''} onclick="window.KendoClub.setRivalDirectoryPage(${curPage - 1})">◀ 前へ</button>
                    <span class="rd-pager-info">${curPage} / ${totalPages} ページ（${rangeStart}〜${rangeEnd}件 / 全${totalFiltered}名）</span>
                    <button type="button" class="rd-pager-btn" ${curPage >= totalPages ? 'disabled' : ''} onclick="window.KendoClub.setRivalDirectoryPage(${curPage + 1})">次へ ▶</button>
                    <button type="button" class="rd-pager-btn" ${curPage >= totalPages ? 'disabled' : ''} onclick="window.KendoClub.setRivalDirectoryPage(${totalPages})">最後 ⏭</button>
                </div>
            ` : '';

            bodyHtml = `
                <div class="rd-filter-bar">
                    <div class="rd-grade-pills">
                        <button type="button" class="rd-pill-btn ${gradeFilter === 'all' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('grade', 'all')">全学年</button>
                        <button type="button" class="rd-pill-btn ${gradeFilter === '3' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('grade', '3')">3年生</button>
                        <button type="button" class="rd-pill-btn ${gradeFilter === '2' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('grade', '2')">2年生</button>
                        <button type="button" class="rd-pill-btn ${gradeFilter === '1' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('grade', '1')">1年生</button>
                        <button type="button" class="rd-pill-btn my-only ${myOnly ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('myOnly', ${!myOnly})">⭐ 自校のみ</button>
                        <button type="button" class="rd-pill-btn my-only ${prefChampOnly ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryFilter('prefChampOnly', ${!prefChampOnly})" title="各都道府県の個人戦代表選手（予選未開催時は県内戦力1位）に絞り込む">🏅 各県代表</button>
                    </div>
                    <input type="text" class="rd-search-input" value="${escapeHtml(filter.rankQuery || '')}" placeholder="🔍 選手名・学校名・都道府県で検索..." onchange="window.KendoClub.setRivalDirectoryFilter('rankQuery', this.value)" />
                </div>
                <div class="rd-section-note">
                    🔥 自校を含む全47都道府県・全376校の全在籍選手（対象: <strong>${allPlayers.length}名</strong> ／ 表示該当: <strong>${totalFiltered}名</strong>）を総合戦力順で表示しています。検索・自校フィルタ時も全国順位を維持して表示します。
                </div>
                ${renderPagerHtml()}
                <div class="rd-ranking-list">
                    ${pageEntries.length > 0 ? pageEntries.map(({ m, globalIdx }) => renderMemberRowHtml(m, globalIdx, true)).join('') : '<div class="rd-empty">条件に一致する選手は現在いません（9月〜3月は3年生引退済み）。</div>'}
                </div>
                ${renderPagerHtml()}
            `;
        }

        const existingDirView = container.querySelector('.club-rival-directory-view');
        const preservedScrollTop = (typeof ClubState.rivalDirectoryScrollTop === 'number' && ClubState.rivalDirectoryScrollTop >= 0)
            ? ClubState.rivalDirectoryScrollTop
            : (existingDirView ? existingDirView.scrollTop : 0);

        container.innerHTML = `
            <div class="club-rival-directory-view">
                <div class="club-sub-header">
                    <h2>📖 選手名鑑・全国選手ランキング</h2>
                    <button type="button" class="btn-back-dash" onclick="window.KendoClub.closeRivalDirectory()">← 道場へ戻る</button>
                </div>

                <div class="rd-tabs-bar">
                    <button type="button" class="rd-tab-btn ${tab === 'local' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryTab('local')">
                        📍 県内参加校 (8校)
                    </button>
                    <button type="button" class="rd-tab-btn ${tab === 'national' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryTab('national')">
                        🗾 全国代表校 (47校)
                    </button>
                    <button type="button" class="rd-tab-btn ${tab === 'ranking' ? 'active' : ''}" onclick="window.KendoClub.setRivalDirectoryTab('ranking')">
                        🔥 全国選手一覧（全選手）
                    </button>
                </div>

                <div class="rd-body-container">
                    ${bodyHtml}
                </div>
            </div>
        `;

        const newDirView = container.querySelector('.club-rival-directory-view');
        if (newDirView && preservedScrollTop > 0) {
            newDirView.scrollTop = preservedScrollTop;
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => {
                    if (newDirView) newDirView.scrollTop = preservedScrollTop;
                });
            }
        }
    }

    // 戦績アーカイブ用の軽量な部員スナップショットを生成（生徒手帳モーダル表示用）
    function createHistoryMemberSnapshot(member, extra = {}) {
        if (!member) return null;
        return {
            id: member.id,
            name: member.name,
            fullName: member.fullName || null,
            grade: member.grade || 1,
            isPlayer: !!member.isPlayer,
            isClubDual: !!member.isClubDual,
            originalClub: member.originalClub || null,
            archetypeName: member.archetypeName || null,
            schoolName: ClubState.schoolName,
            pref: ClubState.prefecture,
            maxHealth: member.maxHealth || member.hp || 5,
            fatigue: 0,
            str: member.str || 10,
            agi: member.agi || 10,
            spi: member.spi || 10,
            skills: {
                men: (member.skills && member.skills.men) || 10,
                kote: (member.skills && member.skills.kote) || 10,
                do: (member.skills && member.skills.do) || 10,
                tsuki: (member.skills && member.skills.tsuki) || 10,
            },
            specialTechnique: member.specialTechnique || null,
            favStance: member.favStance || 'chudan',
            desc: member.desc || member.shortDesc || '',
            careerHighlights: Array.isArray(member.careerHighlights) ? member.careerHighlights.slice() : [],
            face: member.face ? JSON.parse(JSON.stringify(member.face)) : null,
            _isHistorySnapshot: true,
            _historyLabel: extra.historyLabel || '',
        };
    }

    // 歴代戦績画面（トロフィールーム）
    function renderHistoryScreen(container) {
        const dStats = ClubState.stats.district || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const nStats = ClubState.stats.national || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const ihDStats = ClubState.stats.interhighDistrict || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const ihNStats = ClubState.stats.interhighNational || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };

        const INDIV_RANK_ORDER = {
            '優勝': 100,
            '準優勝': 80,
            'ベスト4': 60,
            'ベスト8': 40,
            '2回戦敗退': 20,
            '初戦敗退': 10,
            '1回戦敗退': 10,
        };

        const renderIndivRosterHtml = (year, rosterKey, roster) => {
            if (!Array.isArray(roster) || roster.length === 0) return '';
            const sortedItems = roster
                .map((entry, idx) => ({ entry, idx }))
                .sort((a, b) => (INDIV_RANK_ORDER[b.entry.rank] || 0) - (INDIV_RANK_ORDER[a.entry.rank] || 0));

            const items = sortedItems.map(({ entry, idx }) => {
                const isWinner = entry.rank === '優勝';
                const rankBadge = entry.rank
                    ? `<span class="history-indiv-rank ${isWinner ? 'is-win' : ''}">${isWinner ? '🏆 ' : ''}${escapeHtml(entry.rank)}</span>`
                    : '';
                const chipClass = `history-member-chip${isWinner ? ' is-winner' : ''}`;
                const canOpen = !!(entry.snapshot || entry.memberId);
                if (!canOpen) {
                    return `<div class="${chipClass} is-static"><span class="history-member-name">${escapeHtml(entry.name)}</span>${rankBadge}</div>`;
                }
                return `
                    <button type="button" class="${chipClass}" title="${escapeHtml(entry.name)}の生徒手帳を見る" onclick="window.KendoClub.showHistoryMemberHandbook(${year}, '${rosterKey}', ${idx})">
                        <span class="history-member-name">${escapeHtml(entry.name)}</span>${rankBadge}<span class="history-hb-icon">🪪</span>
                    </button>
                `;
            }).join('');
            return `<div class="history-roster-list">${items}</div>`;
        };

        const renderTeamRosterHtml = (year, rosterKey, roster) => {
            if (!Array.isArray(roster) || roster.length === 0) return '';
            const items = roster.map((entry, idx) => {
                const posLabel = entry.positionLabel || POS_NAMES[entry.positionIdx] || '';
                const posTag = posLabel ? `<span class="history-pos-tag">${escapeHtml(posLabel)}</span>` : '';
                const canOpen = !!(entry.snapshot || entry.memberId);
                if (!canOpen) {
                    return `<div class="history-member-chip is-static">${posTag}<span class="history-member-name">${escapeHtml(entry.name)}</span></div>`;
                }
                return `
                    <button type="button" class="history-member-chip ${entry.isPlayer ? 'is-captain' : ''}" title="${escapeHtml(posLabel ? posLabel + ' ' : '')}${escapeHtml(entry.name)}の生徒手帳を見る" onclick="window.KendoClub.showHistoryMemberHandbook(${year}, '${rosterKey}', ${idx})">
                        ${posTag}<span class="history-member-name">${escapeHtml(entry.name)}</span><span class="history-hb-icon">🪪</span>
                    </button>
                `;
            }).join('');
            return `<div class="history-roster-list">${items}</div>`;
        };

        const historyRows = ClubState.history.map((h) => {
            const ihDist = h.interhighDistrictResult || '不出場';
            const ihNat = h.interhighNationalResult || '不出場';
            const dist = h.districtResult || '不出場';
            const nat = h.nationalResult || '不出場';

            const captainCellHtml = h.captainSnapshot
                ? `<button type="button" class="history-member-chip is-captain" title="${escapeHtml(h.captainName)}の生徒手帳を見る" onclick="window.KendoClub.showHistoryMemberHandbook(${h.year}, 'captain', 0)"><span class="history-member-name">${escapeHtml(h.captainName)}</span><span class="history-hb-icon">🪪</span></button>`
                : escapeHtml(h.captainName);

            return `
                <tr>
                    <td class="history-year-cell">${h.year}年目</td>
                    <td class="history-captain-cell">${captainCellHtml}</td>
                    <td>
                        <div class="history-result-label ${ihDist === '優勝' ? 'text-gold' : (ihDist === '準優勝' ? 'text-blue' : '')}">${escapeHtml(ihDist)}</div>
                        ${renderIndivRosterHtml(h.year, 'interhighDistrictRoster', h.interhighDistrictRoster)}
                    </td>
                    <td>
                        <div class="history-result-label ${ihNat === '優勝' ? 'text-crown' : (ihNat === '準優勝' ? 'text-gold' : '')}">${escapeHtml(ihNat)}</div>
                        ${renderIndivRosterHtml(h.year, 'interhighNationalRoster', h.interhighNationalRoster)}
                    </td>
                    <td>
                        <div class="history-result-label ${dist === '優勝' ? 'text-gold' : ''}">${escapeHtml(dist)}</div>
                        ${renderTeamRosterHtml(h.year, 'districtRoster', h.districtRoster)}
                    </td>
                    <td>
                        <div class="history-result-label ${nat === '優勝' ? 'text-crown' : ''}">${escapeHtml(nat)}</div>
                        ${renderTeamRosterHtml(h.year, 'nationalRoster', h.nationalRoster)}
                    </td>
                </tr>
            `;
        }).join('');

        container.innerHTML = `
            <div class="history-view">
                <div class="history-header">
                    <h2>🏆 ${ClubState.schoolName} 歴代戦績表</h2>
                    <p>${ClubState.prefecture}代表 高校剣道部の栄光の軌跡</p>
                    ${hasWonNationalChampionship() ? `
                        <div class="champion-history-badge">
                            👑 全国覇者校（🏆 特典: 主将の試合自動化 解放中）
                        </div>
                    ` : ''}
                </div>

                <div class="stats-summary-grid">
                    <div class="stat-card ih-theme">
                        <h3>🥋 総体予選(個人) 通算</h3>
                        <div class="stat-values">
                            <div><span>優勝:</span> <strong class="text-gold">${ihDStats.win}回</strong></div>
                            <div><span>準優勝:</span> <strong>${ihDStats.runnerUp}回</strong></div>
                            <div><span>ベスト4:</span> <strong>${ihDStats.best4}回</strong></div>
                            <div><span>出場回数:</span> <strong>${ihDStats.total}回</strong></div>
                        </div>
                    </div>
                    <div class="stat-card gold-border">
                        <h3>👑 総体全国(個人) 通算</h3>
                        <div class="stat-values">
                            <div><span>全国制覇:</span> <strong class="text-crown">${ihNStats.win}回</strong></div>
                            <div><span>準優勝:</span> <strong>${ihNStats.runnerUp}回</strong></div>
                            <div><span>ベスト4:</span> <strong>${ihNStats.best4}回</strong></div>
                            <div><span>全国出場:</span> <strong>${ihNStats.total}回</strong></div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <h3>🗾 選抜予選(団体) 通算</h3>
                        <div class="stat-values">
                            <div><span>優勝:</span> <strong>${dStats.win}回</strong></div>
                            <div><span>準優勝:</span> <strong>${dStats.runnerUp}回</strong></div>
                            <div><span>ベスト4:</span> <strong>${dStats.best4}回</strong></div>
                            <div><span>出場回数:</span> <strong>${dStats.total}回</strong></div>
                        </div>
                    </div>
                    <div class="stat-card gold-border">
                        <h3>🏆 全国選抜(団体) 通算</h3>
                        <div class="stat-values">
                            <div><span>全国制覇:</span> <strong class="text-crown">${nStats.win}回</strong></div>
                            <div><span>準優勝:</span> <strong>${nStats.runnerUp}回</strong></div>
                            <div><span>ベスト4:</span> <strong>${nStats.best4}回</strong></div>
                            <div><span>全国出場:</span> <strong>${nStats.total}回</strong></div>
                        </div>
                    </div>
                </div>

                <div class="history-table-wrap">
                    <h3>📜 年度別 大会成績年表</h3>
                    <table class="history-table">
                        <thead>
                            <tr>
                                <th>年度</th>
                                <th>主将</th>
                                <th>総体予選(個)</th>
                                <th>総体全国(個)</th>
                                <th>選抜予選(団)</th>
                                <th>全国選抜(団)</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${historyRows.length ? historyRows : '<tr><td colspan="6">まだ公式大会の記録はありません。6月の個人予選、12月の選抜予選を目指しましょう！</td></tr>'}
                        </tbody>
                    </table>
                </div>

                <div class="history-actions">
                    <button type="button" class="btn-res-back" onclick="window.KendoClub.closeHistoryScreen()">
                        🏠 ダッシュボードへ戻る
                    </button>
                </div>
            </div>
        `;
    }

    let autoSpectateTimer = null;
    let autoSpectateInterval = null;

    function clearAutoSpectateTimers() {
        if (autoSpectateTimer) {
            clearTimeout(autoSpectateTimer);
            autoSpectateTimer = null;
        }
        if (autoSpectateInterval) {
            clearInterval(autoSpectateInterval);
            autoSpectateInterval = null;
        }
    }

    function startAutoSpectateCountdown() {
        clearAutoSpectateTimers();
        const match = ClubState.currentMatchData;
        if (!match || !match.activeBouts) return;
        const boutsData = match.activeBouts;
        const curBout = boutsData.bouts[boutsData.currentBoutIndex];

        const canAutoCaptain = isCaptainAutoUnlocked() && ClubState.captainAutoMode;
        if (!ClubState.isAutoSpectating || !curBout || curBout.played || (curBout.isPlayerBout && !canAutoCaptain)) {
            ClubState.isAutoSpectating = false;
            return;
        }

        let remainingSec = 3;
        const updateCountdownText = () => {
            const el = document.getElementById('autoSpectateCountdown');
            if (el) el.textContent = `${Math.max(1, remainingSec)}秒後`;
        };

        autoSpectateInterval = setInterval(() => {
            remainingSec--;
            updateCountdownText();
            if (remainingSec <= 0) {
                if (autoSpectateInterval) {
                    clearInterval(autoSpectateInterval);
                    autoSpectateInterval = null;
                }
            }
        }, 1000);

        autoSpectateTimer = setTimeout(() => {
            clearAutoSpectateTimers();
            if (ClubState.isAutoSpectating) {
                window.KendoClub.launchMatchBout(true);
            }
        }, 3000);
    }

    // 試合シミュレーター画面
    function renderMatchSimulator(container) {
        const match = ClubState.currentMatchData;
        if (!match || !match.activeBouts) return;

        const boutsData = match.activeBouts;
        const isIndividual = !!match.isIndividual;
        const curBout = boutsData.bouts[boutsData.currentBoutIndex];

        // トーナメント表ブラケットHTML（個人戦・団体戦の両方に対応）
        let bracketHtml = '';
        if (isIndividual && match.bracket) {
            bracketHtml = renderTournamentBracketHtml(match.bracket, match.currentRoundIdx, curBout?.matchNodeRef?.matchId);
        } else if (!isIndividual && match.type !== 'practice_match') {
            const teamBracket = ensureTeamTournamentBracket(match);
            if (teamBracket) {
                bracketHtml = renderTournamentBracketHtml(teamBracket, match.currentRoundIdx, `r${match.currentRoundIdx}_m0`);
            }
        }

        // コントロールボタン・プロンプト生成
        let actionControlHtml = '';
        const captainPart = isIndividual ? (match.participants || []).find((p) => p.isPlayer) : null;
        const isCaptainEliminated = isIndividual && captainPart && !captainPart.isAlive;

        if (!boutsData.isFinished && curBout) {
            if (curBout.isPlayerBout && !curBout.played) {
                const isChampion = isCaptainAutoUnlocked();
                if (isChampion) {
                    if (ClubState.isAutoSpectating && ClubState.captainAutoMode) {
                        actionControlHtml = `
                            <div class="bout-control-box auto-spectate-box champion-box">
                                <span class="bout-prompt">👑【${curBout.posName}】主将の出番（自動観戦中） — <strong id="autoSpectateCountdown">3秒後</strong>に立ち合い開始…</span>
                                <div class="sim-btn-group">
                                    <button type="button" class="btn-enter-player-bout" onclick="window.KendoClub.launchPlayerBout()">
                                        ⚔️ 自分で立ち合う
                                    </button>
                                    <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.launchSpectateBoutImmediate()">
                                        ▶️ 今すぐ自動観戦
                                    </button>
                                    <button type="button" class="btn-sim-pause" onclick="window.KendoClub.pauseAutoSpectating()">
                                        ⏸️ 観戦を一時停止
                                    </button>
                                    <button type="button" class="btn-sim-skip" onclick="window.KendoClub.simulatePlayerBoutInstant()">
                                        ⚡ 結果を即時判定
                                    </button>
                                </div>
                            </div>
                        `;
                    } else {
                        const badgeLabel = hasWonNationalChampionship() ? '🏆 全国制覇特典' : '🏆 全国制覇特典（引継）';
                        actionControlHtml = `
                            <div class="bout-control-box highlight champion-box">
                                <div class="champion-badge-row">
                                    <span class="champion-badge">${badgeLabel}</span>
                                    <span class="bout-prompt">【${curBout.posName}】主将の出番です！立ち合い方法を選択してください</span>
                                    <button type="button" class="btn-toggle-auto ${ClubState.captainAutoMode ? 'active' : ''}" onclick="window.KendoClub.toggleCaptainAutoMode()">
                                        ${ClubState.captainAutoMode ? '⚙️ 主将自動化: ON' : '⚙️ 主将自動化: OFF'}
                                    </button>
                                </div>
                                <div class="sim-btn-group">
                                    <button type="button" class="btn-enter-player-bout highlight-gold" onclick="window.KendoClub.launchPlayerBout()">
                                        ⚔️ 自分で立ち合う
                                    </button>
                                    <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.launchSpectateBoutImmediate()">
                                        👀 主将を自動観戦
                                    </button>
                                    <button type="button" class="btn-sim-next" onclick="window.KendoClub.simulatePlayerBoutInstant()">
                                        ⚡ 結果を即時判定
                                    </button>
                                </div>
                            </div>
                        `;
                    }
                } else {
                    actionControlHtml = `
                        <div class="bout-control-box highlight">
                            <span class="bout-prompt">【${curBout.posName}】あなたの出番です！気迫を込めて立ち合え！</span>
                            <div class="sim-btn-group">
                                <button type="button" class="btn-enter-player-bout" onclick="window.KendoClub.launchPlayerBout()">
                                    ⚔️ 立ち合い開始
                                </button>
                                <button type="button" class="btn-sim-next" onclick="window.KendoClub.stepSimBout()">
                                    ⚡ 結果を即時判定
                                </button>
                            </div>
                        </div>
                    `;
                }
            } else if (!curBout.played) {
                // 仲間部員の試合：自動操作（観戦有無を選択可能）
                let promptMsg = `【${curBout.posName}】仲間部員【${curBout.myMember.name}】の立ち合い（自動操作）`;
                if (isCaptainEliminated) {
                    promptMsg = `⚠️ あなた（主将）は敗退しましたが、仲間部員【${curBout.myMember.name}】が勝ち残っています！立ち合いを見守りましょう。`;
                }

                if (ClubState.isAutoSpectating) {
                    actionControlHtml = `
                        <div class="bout-control-box auto-spectate-box">
                            <span class="bout-prompt">👀【${curBout.posName}】${curBout.myMember.name} vs ${curBout.enemyMember.fullName || curBout.enemyMember.name} — <strong id="autoSpectateCountdown">3秒後</strong>に自動で観戦を開始します…</span>
                            <div class="sim-btn-group">
                                <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.launchSpectateBoutImmediate()">
                                    ▶️ 今すぐ観戦開始
                                </button>
                                <button type="button" class="btn-sim-pause" onclick="window.KendoClub.pauseAutoSpectating()">
                                    ⏸️ 観戦を一時停止
                                </button>
                                <button type="button" class="btn-sim-skip" onclick="window.KendoClub.stepSimBout()">
                                    ⚡ 結果を即時判定
                                </button>
                            </div>
                        </div>
                    `;
                } else {
                    actionControlHtml = `
                        <div class="bout-control-box ${isCaptainEliminated ? 'cheer-mate-box' : ''}">
                            <span class="bout-prompt">${promptMsg}</span>
                            <div class="sim-btn-group">
                                <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.launchSpectateBout()">
                                    👀 仲間を観戦する
                                </button>
                                <button type="button" class="btn-sim-next" onclick="window.KendoClub.stepSimBout()">
                                    ⚡ 結果を即時判定
                                </button>
                            </div>
                        </div>
                    `;
                }
            }
        } else {
            actionControlHtml = `
                <div class="bout-control-box finish">
                    <span class="bout-prompt">${isIndividual ? '本回戦の全対戦が終了しました！' : '全5試合終了！試合結果を確認します。'}</span>
                    <button type="button" class="btn-finish-match" onclick="window.KendoClub.showRoundResult()">
                        🏆 勝敗結果を見る
                    </button>
                </div>
            `;
        }

        let mainContentHtml = '';
        if (isIndividual) {
            // 個人戦：現在進行中の1試合の迫力あるVS対決カード
            if (curBout) {
                const myPts = curBout.myScore.length ? curBout.myScore.join('・') : '-';
                const oppPts = curBout.enemyScore.length ? curBout.enemyScore.join('・') : '-';
                const isMyWin = curBout.winner === 'my';
                const isEnemyWin = curBout.winner === 'enemy';

                const myEffHp = getEffectiveMaxHealth(curBout.myMember);
                const myBaseHp = curBout.myMember.maxHealth || 6;
                const myFatigue = curBout.myMember.fatigue || 0;

                const enemyEffHp = getEffectiveMaxHealth(curBout.enemyMember);
                const enemyBaseHp = curBout.enemyMember.maxHealth || curBout.enemyMember.hp || 6;
                const enemyFatigue = curBout.enemyMember.fatigue || 0;

                const oppSchoolObj = !curBout.isIntraClub
                    ? findRivalSchool(curBout.enemyMember.schoolId || boutsData.schoolId, curBout.enemyMember.schoolName || curBout.schoolName, curBout.enemyMember.pref || curBout.pref)
                    : null;
                const oppSchoolRecordIconHtml = oppSchoolObj
                    ? `<button type="button" class="btn-opp-record-icon" onclick="window.KendoClub.openRivalSchoolRecordModal('${escapeHtml(oppSchoolObj.id)}')" title="${escapeHtml(oppSchoolObj.schoolName)}の戦績を見る">📊</button>`
                    : '';

                let statusBadge = '<span class="status-fighting pulse">⚔️ 立ち合い前</span>';
                if (curBout.played) {
                    if (isMyWin) statusBadge = '<span class="badge-win">○ 勝者: ' + curBout.myMember.name + '</span>';
                    else if (isEnemyWin) statusBadge = '<span class="badge-lose">× 勝者: ' + (curBout.enemyMember.fullName || curBout.enemyMember.name) + '</span>';
                    else statusBadge = '<span class="badge-draw">▲ 延長</span>';
                }

                mainContentHtml = `
                    <div class="individual-current-match-card">
                        <div class="indiv-match-header">
                            <span class="indiv-round-tag">${curBout.posName}</span>
                        </div>
                        <div class="indiv-fighters-vs-row">
                            <div class="indiv-fighter-box red">
                                <span class="corner-ribbon red">赤</span>
                                <div class="indiv-fighter-horizontal">
                                    <div class="indiv-fighter-photo-wrap">
                                        <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${curBout.myMember.id}');" title="生徒手帳を見る">
                                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(curBout.myMember, 68, 90, { withFrame: true }) : ''}
                                        </div>
                                    </div>
                                    <div class="indiv-fighter-details">
                                        <div class="fighter-school">${ClubState.schoolName} (${ClubState.prefecture})</div>
                                        <div class="fighter-main-name">${escapeHtml(curBout.myMember.name)}</div>
                                        <div class="indiv-meta-inline">
                                            <span class="fighter-role-tag">${curBout.isPlayerBout ? '主将' : '自校代表'}</span>
                                            <span class="fighter-score-display">${myPts}</span>
                                        </div>
                                        <div class="fighter-fatigue-meta">
                                            <span class="fighter-stat-hp">体力 ${myEffHp}/${myBaseHp}</span>
                                            <span class="fighter-fatigue-pill ${myFatigue >= 60 ? 'high' : (Math.round(myFatigue) === 0 ? 'zero' : '')}">疲労 ${Math.round(myFatigue)}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="indiv-vs-center">
                                <span class="indiv-vs-badge">VS</span>
                                <div class="indiv-status-badge">${statusBadge}</div>
                            </div>
                            <div class="indiv-fighter-box white">
                                <span class="corner-ribbon white">白</span>
                                <div class="indiv-fighter-horizontal">
                                    <div class="indiv-fighter-photo-wrap">
                                        <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${escapeHtml(curBout.enemyMember.rivalMemberId || curBout.enemyMember.id || '')}');" title="${escapeHtml(curBout.enemyMember.fullName || curBout.enemyMember.name)}の生徒手帳を見る" style="cursor: pointer;">
                                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(curBout.enemyMember, 68, 90, { withFrame: true, schoolName: curBout.enemyMember.schoolName || '' }) : ''}
                                        </div>
                                    </div>
                                    <div class="indiv-fighter-details">
                                        <div class="fighter-school-row">
                                            <div class="fighter-school">${escapeHtml(curBout.enemyMember.schoolName || curBout.schoolName || '')} (${escapeHtml(curBout.enemyMember.pref || curBout.pref || '')})</div>
                                            ${oppSchoolRecordIconHtml}
                                        </div>
                                        <div class="fighter-main-name">${escapeHtml(curBout.enemyMember.fullName || curBout.enemyMember.name)}</div>
                                        <div class="indiv-meta-inline">
                                            <span class="fighter-role-tag">${escapeHtml(curBout.enemyMember.title || '個人代表')}</span>
                                            <span class="fighter-score-display">${oppPts}</span>
                                        </div>
                                        <div class="fighter-fatigue-meta">
                                            <span class="fighter-stat-hp">体力 ${enemyEffHp}/${enemyBaseHp}</span>
                                            <span class="fighter-fatigue-pill ${enemyFatigue >= 60 ? 'high' : (Math.round(enemyFatigue) === 0 ? 'zero' : '')}">疲労 ${Math.round(enemyFatigue)}%</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }
        } else {
            // 団体戦：従来の5枠スコアボード
            const rowsHtml = boutsData.bouts.map((bout, idx) => {
                const isCurrent = idx === boutsData.currentBoutIndex && !boutsData.isFinished;
                const isMyWin = bout.winner === 'my';
                const isEnemyWin = bout.winner === 'enemy';

                const myEffHp = getEffectiveMaxHealth(bout.myMember);
                const myBaseHp = bout.myMember.maxHealth || 6;
                const myFatigue = bout.myMember.fatigue || 0;

                const enemyEffHp = getEffectiveMaxHealth(bout.enemyMember);
                const enemyBaseHp = bout.enemyMember.maxHealth || bout.enemyMember.hp || 6;
                const enemyFatigue = bout.enemyMember.fatigue || 0;

                let statusBadge = '<span class="status-pending">対戦前</span>';
                if (bout.played) {
                    if (isMyWin) statusBadge = '<span class="badge-win">○ 勝</span>';
                    else if (isEnemyWin) statusBadge = '<span class="badge-lose">× 敗</span>';
                    else statusBadge = '<span class="badge-draw">▲ 引分</span>';
                } else if (isCurrent) {
                    statusBadge = '<span class="status-fighting pulse">⚔️ 試合中</span>';
                }

                const myPts = (bout.myScore && bout.myScore.length) ? bout.myScore.join('・') : '-';
                const oppPts = (bout.enemyScore && bout.enemyScore.length) ? bout.enemyScore.join('・') : '-';

                return `
                    <div class="match-row ${isCurrent ? 'current-bout' : ''} ${bout.played ? 'played' : ''}">
                        <span class="col-pos">${bout.posName}</span>
                        <div class="col-fighter red">
                            <span class="fighter-tag red-tag">赤</span>
                            <span class="match-row-photo">
                                <span class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${bout.myMember.id}');" title="生徒手帳を見る">
                                    ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(bout.myMember, 28, 37, { withFrame: false }) : ''}
                                </span>
                            </span>
                            <div class="col-fighter-info">
                                <span class="col-fighter-name"><strong>${bout.myMember.name}</strong>${bout.isPlayerBout ? ' <span class="tag-you">主将</span>' : ''}</span>
                                <span class="col-fighter-hp-fatigue">体力 ${myEffHp}/${myBaseHp} <span class="fatigue-inline ${myFatigue >= 60 ? 'high' : (Math.round(myFatigue) === 0 ? 'zero' : '')}">(疲労${Math.round(myFatigue)}%)</span></span>
                            </div>
                        </div>
                        <div class="col-pts red-pts">${myPts}</div>
                        <div class="col-vs">${statusBadge}</div>
                        <div class="col-pts white-pts">${oppPts}</div>
                        <div class="col-fighter white">
                            <div class="col-fighter-info align-right">
                                <span class="col-fighter-name"><strong>${bout.enemyMember.fullName || bout.enemyMember.name}</strong></span>
                                <span class="col-fighter-hp-fatigue">体力 ${enemyEffHp}/${enemyBaseHp} <span class="fatigue-inline ${enemyFatigue >= 60 ? 'high' : (Math.round(enemyFatigue) === 0 ? 'zero' : '')}">(疲労${Math.round(enemyFatigue)}%)</span></span>
                            </div>
                            <span class="match-row-photo">
                                <span class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${escapeHtml(bout.enemyMember.rivalMemberId || bout.enemyMember.id || '')}');" title="${escapeHtml(bout.enemyMember.fullName || bout.enemyMember.name)}の生徒手帳を見る" style="cursor: pointer;">
                                    ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(bout.enemyMember, 28, 37, { withFrame: false }) : ''}
                                </span>
                            </span>
                            <span class="fighter-tag white-tag">白</span>
                        </div>
                    </div>
                `;
            }).join('');

            mainContentHtml = `
                <div class="scoreboard-table">
                    ${rowsHtml}
                </div>
            `;
        }

        const boutLogs = boutsData.bouts
            .filter((b) => b.played && b.log.length)
            .map((b) => `<div class="bout-log-item"><strong>【${b.posName}: ${b.myMember.name} vs ${b.enemyMember.fullName || b.enemyMember.name}】</strong><br>${b.log.join('<br>')}</div>`)
            .join('');

        const hasAnyPlayedInRound = boutsData.bouts.some((b) => b.played);
        const recoveryBannerHtml = (!hasAnyPlayedInRound && Array.isArray(match.lastRoundRecovery) && match.lastRoundRecovery.length > 0)
            ? `<div class="round-recovery-banner">
                    <span class="round-recovery-title">💧 試合間インターバル回復</span>
                    <div class="round-recovery-items">
                        ${match.lastRoundRecovery.map((r) => `<span class="round-recovery-pill">${escapeHtml(r.name)} <strong>-${r.healed}%</strong> <small>(${r.before}%→${r.after}%)</small></span>`).join('')}
                    </div>
               </div>`
            : '';

        let tourneyClass = 'bg-district';
        if (match.type === 'national' || match.type === 'interhigh_national') {
            tourneyClass = 'bg-national';
        }

        const hasBracket = !!bracketHtml;
        const activeSimTab = (ClubState.matchSimMobileTab === 'bracket' && !hasBracket)
            ? 'board'
            : (ClubState.matchSimMobileTab || 'board');

        const teamOppSchool = !isIndividual
            ? findRivalSchool(
                boutsData.schoolId || (boutsData.bouts && boutsData.bouts[0] && boutsData.bouts[0].enemyMember && boutsData.bouts[0].enemyMember.schoolId),
                boutsData.schoolName,
                boutsData.pref
            )
            : null;
        const teamOppRecordIconHtml = teamOppSchool
            ? `<button type="button" class="btn-opp-record-icon" onclick="window.KendoClub.openRivalSchoolRecordModal('${escapeHtml(teamOppSchool.id)}')" title="${escapeHtml(teamOppSchool.schoolName)}の戦績を見る">📊</button>`
            : '';

        container.innerHTML = `
            <div class="match-simulator-view ${tourneyClass} ${isIndividual ? 'individual-mode-sim' : ''} ${hasBracket ? 'has-bracket' : ''}" data-mobile-tab="${activeSimTab}">
                <div class="match-sim-header">
                    <div class="match-round-title">${match.title} — ${boutsData.roundName}</div>
                    ${!isIndividual ? `
                        <div class="match-teams-title">
                            <span class="team-red">${ClubState.schoolName} (${ClubState.prefecture})</span>
                            <span class="vs-label">VS</span>
                            <span class="team-white">${boutsData.schoolName ? `${boutsData.schoolName} (${boutsData.pref})` : 'ライバル選手'}${teamOppRecordIconHtml}</span>
                        </div>
                    ` : ''}
                </div>

                <div class="match-sim-mobile-tabs" role="tablist">
                    <button type="button" class="club-mobile-tab ${activeSimTab === 'board' ? 'active' : ''}" data-tab="board" onclick="window.KendoClub.setMatchSimTab('board')">⚔️ 対戦状況</button>
                    ${hasBracket ? `<button type="button" class="club-mobile-tab ${activeSimTab === 'bracket' ? 'active' : ''}" data-tab="bracket" onclick="window.KendoClub.setMatchSimTab('bracket')">📜 トーナメント表</button>` : ''}
                    <button type="button" class="club-mobile-tab ${activeSimTab === 'log' ? 'active' : ''}" data-tab="log" onclick="window.KendoClub.setMatchSimTab('log')">🎙️ 実況ログ</button>
                </div>

                ${bracketHtml}

                <div class="match-sim-body-grid">
                    <div class="match-sim-board-col">
                        ${recoveryBannerHtml}
                        ${mainContentHtml}
                    </div>
                    <div class="live-commentary-box">
                        <h4>🎙️ 立ち合い実況ログ</h4>
                        <div class="commentary-scroll">
                            ${boutLogs || '<p class="commentary-empty">立ち合いの開始を待っています…</p>'}
                        </div>
                    </div>
                </div>

                <div class="match-sim-footer-actions">
                    ${actionControlHtml}
                </div>
            </div>
        `;

        // 立ち合い実況ログを最新（末尾）へ自動スクロール
        const commentaryEl = container.querySelector('.commentary-scroll');
        if (commentaryEl) {
            commentaryEl.scrollTop = commentaryEl.scrollHeight;
            if (typeof requestAnimationFrame === 'function') {
                requestAnimationFrame(() => {
                    if (commentaryEl) commentaryEl.scrollTop = commentaryEl.scrollHeight;
                });
            }
        }
    }

    // 試合結果発表画面
    function renderMatchResult(container) {
        const match = ClubState.currentMatchData;
        if (!match || !match.activeBouts) return;

        const boutsData = match.activeBouts;
        const isIndividual = !!match.isIndividual;
        const isWin = boutsData.finalResult === 'win';
        const isLastRound = match.currentRoundIdx >= match.rounds.length - 1;

        let titleText = '';
        let descText = '';
        let nextBtnHtml = '';

        if (isIndividual) {
            // 個人戦の結果処理
            const wonInRound = (boutsData.bouts || []).filter((b) => b.winner === 'my').map((b) => b.myMember?.name || b.myFighter?.name).filter(Boolean);
            const lostInRound = (boutsData.bouts || []).filter((b) => b.winner === 'enemy').map((b) => b.myMember?.name || b.myFighter?.name).filter(Boolean);

            const aliveParts = (match.participants || []).filter((p) => p.isAlive);
            const aliveNames = (aliveParts.length > 0 ? aliveParts.map((p) => p.name) : wonInRound).join('・');
            const lostNote = lostInRound.length > 0 ? `<br><span style="font-size:0.85rem; color:#94a3b8;">（※【${lostInRound.join('・')}】は惜しくも敗退となりました）</span>` : '';

            if (isWin) {
                if (isLastRound) {
                    // 個人戦 優勝！
                    if (match.type === 'interhigh_district') {
                        titleText = `🏆 インターハイ都道県予選 完全制覇！`;
                        descText = `自校代表【${aliveNames}】が見事に予選優勝！8月1週の【全国高等学校総合体育大会（インターハイ）】個人戦への切符を掴み取りました！！${lostNote}`;
                        nextBtnHtml = `
                            <button type="button" class="btn-res-next" onclick="window.KendoClub.finishTournament('win')">
                                🎖️ 優勝を刻んで次へ進む
                            </button>
                        `;
                    } else {
                        titleText = `👑 全国制覇！！ インターハイ個人 日本一！`;
                        descText = `全国の頂点に君臨！高校剣道界の最高峰【インターハイ個人戦】において【${aliveNames}】が全国制覇の偉業を達成しました！${lostNote}`;
                        nextBtnHtml = `
                            <button type="button" class="btn-res-ending" onclick="window.KendoClub.finishTournament('win')">
                                👑 栄光を刻んで歴史を紡ぐ
                            </button>
                        `;
                    }
                } else {
                    // ラウンド突破
                    const nextRoundObj = match.rounds ? match.rounds[match.currentRoundIdx + 1] : null;
                    const nextRoundName = nextRoundObj ? nextRoundObj.roundName : '次の回戦';
                    const isSemiWin = match.type === 'interhigh_district' && match.currentRoundIdx === 2; // 準決勝勝利時（上位2名確定）

                    if (isSemiWin) {
                        titleText = `🎉 決勝進出！ 全国インターハイ切符獲得！`;
                        descText = `【${aliveNames}】が準決勝を突破し見事決勝進出！上位2名以上が確定し、8月の【インターハイ全国大会】への出場権を獲得しました！頂点を目指して決勝へ挑みます！${lostNote}`;
                    } else {
                        titleText = `${boutsData.roundName} 突破！`;
                        descText = `【${aliveNames}】が激戦を制して勝ち上がりました！次の対戦へ進出します！${lostNote}`;
                    }

                    nextBtnHtml = `
                        <button type="button" class="btn-res-next" onclick="window.KendoClub.advanceTournamentRound()">
                            ⏭️ 次の対戦へ進む（${nextRoundName}）
                        </button>
                    `;
                }
            } else {
                // 自校選手全員敗退
                const highestRank = (match.participants || []).reduce((best, p) => {
                    const r = p.achievedRank || '初戦敗退';
                    const rankOrder = { '初戦敗退': 1, '2回戦敗退': 2, '3回戦敗退': 3, '4回戦敗退': 4, 'ベスト8': 5, 'ベスト4': 6, '準優勝': 7 };
                    const normR = (match.type === 'interhigh_district' && r === '2回戦敗退') ? 'ベスト8' : r;
                    return (rankOrder[normR] || 0) > (rankOrder[best] || 0) ? normR : best;
                }, '初戦敗退');

                titleText = `惜敗…（${boutsData.roundName}）`;
                descText = `健闘むなしく敗退となりました（最高成績：${highestRank}）。この悔しさを糧に稽古に励みましょう！`;
                nextBtnHtml = `
                    <button type="button" class="btn-res-back" onclick="window.KendoClub.finishTournament('${highestRank}')">
                        🏠 結果を受け止めて道場へ戻る
                    </button>
                `;
            }
        } else if (match.type === 'practice_match') {
            // 合同練習試合（5人制団体戦）の結果処理
            const scoreStr = `${boutsData.myWins || 0}勝 ${boutsData.enemyWins || 0}敗${boutsData.draws ? ` ${boutsData.draws}分` : ''}`;
            const oppLabel = `${boutsData.pref ? `${boutsData.pref}代表・` : ''}${boutsData.schoolName || '隣県の強豪校'}`;
            if (isWin) {
                titleText = `🎉 合同練習試合 勝利！！（${scoreStr}）`;
                descText = `隣県の強豪【${oppLabel}】との5人制団体戦で見事勝利を収めました！<br>✨ 報酬：全員の面・小手・胴・突き +1 ／ 気魄 +3（勝利ボーナス込み） ／ 調子UP！`;
            } else {
                titleText = `⚔️ 合同練習試合 終了（${scoreStr}）`;
                descText = `隣県の強豪【${oppLabel}】の剣風を肌で体感し、冬の選抜予選へ向けた大きな糧を得ました！<br>✨ 報酬：全員の面・小手・胴・突き +1 ／ 気魄 +2！`;
            }
            nextBtnHtml = `
                <button type="button" class="btn-res-next" onclick="window.KendoClub.finishPracticeMatch()">
                    🥋 練習試合を終えて道場へ戻る（効果を反映）
                </button>
            `;
        } else {
            // 団体戦の結果処理
            if (isWin) {
                if (isLastRound) {
                    // 大会優勝！
                    if (match.type === 'district') {
                        titleText = `🏆 ${ClubState.prefecture}大会 優勝！！`;
                        descText = `見事に地区予選を制覇！3月4週の【全国高校剣道選抜大会】への出場権を獲得しました！！`;
                        nextBtnHtml = `
                            <button type="button" class="btn-res-next" onclick="window.KendoClub.finishTournament('win')">
                                🎖️ 優勝を刻んで次へ進む
                            </button>
                        `;
                    } else {
                        titleText = `👑 全国制覇達成！！ 日本一の栄冠！`;
                        descText = `全国47都道府県の頂点に君臨！高校剣道界の頂点「全国選抜大会」完全制覇を成し遂げました！`;
                        nextBtnHtml = `
                            <button type="button" class="btn-res-ending" onclick="window.KendoClub.finishTournament('win')">
                                👑 栄光を刻んで歴史を紡ぐ
                            </button>
                        `;
                    }
                } else {
                    titleText = `${boutsData.roundName} 勝利！`;
                    descText = `部員全員の団結で見事に勝利！次の試合へ進出します！`;
                    nextBtnHtml = `
                        <button type="button" class="btn-res-next" onclick="window.KendoClub.advanceTournamentRound()">
                            ⏭️ 次の対戦へ進む（${match.rounds[match.currentRoundIdx + 1].roundName}）
                        </button>
                    `;
                }
            } else {
                // 敗退
                let rankName = '初戦敗退';
                if (match.type === 'district') {
                    // 8校トーナメント（準々決勝・準決勝・決勝）：初戦敗退はベスト8ではなく「初戦敗退」
                    if (match.currentRoundIdx === 0) rankName = '初戦敗退';
                    else if (match.currentRoundIdx === 1) rankName = 'ベスト4';
                    else if (match.currentRoundIdx === 2) rankName = '準優勝';
                } else if (match.rounds && match.rounds.length >= 6) {
                    // 全国選抜（全47都道府県出場・64枠6回戦制）
                    if (match.currentRoundIdx === 1) rankName = '2回戦敗退';
                    else if (match.currentRoundIdx === 2) rankName = '3回戦敗退';
                    else if (match.currentRoundIdx === 3) rankName = 'ベスト8';
                    else if (match.currentRoundIdx === 4) rankName = 'ベスト4';
                    else if (match.currentRoundIdx === 5) rankName = '準優勝';
                } else {
                    // 旧5回戦制互換
                    if (match.currentRoundIdx === 1) rankName = '2回戦敗退';
                    else if (match.currentRoundIdx === 2) rankName = 'ベスト8';
                    else if (match.currentRoundIdx === 3) rankName = 'ベスト4';
                    else if (match.currentRoundIdx === 4) rankName = '準優勝';
                }

                titleText = `惜敗…（${boutsData.roundName}）`;
                descText = `健闘むなしく敗退となりました（成績：${rankName}）。悔しさを胸に、次の目標へ向けて稽古を続けましょう！`;
                nextBtnHtml = `
                    <button type="button" class="btn-res-back" onclick="window.KendoClub.finishTournament('${rankName}')">
                        🏠 結果を受け止めて道場へ戻る
                    </button>
                `;
            }
        }

        let resultClass = 'bg-district';
        if (match.type === 'national' || match.type === 'interhigh_national') {
            resultClass = 'bg-national';
        }

        const scoreSummaryHtml = isIndividual
            ? `<div class="result-score">${isWin ? '勝利・勝ち進み' : '敗退'}</div>`
            : `<div class="result-score">${boutsData.myWins} 勝 ${boutsData.enemyWins} 敗 (${boutsData.draws}分)</div>`;

        container.innerHTML = `
            <div class="match-result-view ${resultClass} ${isWin ? 'victory-view' : 'defeat-view'}">
                <div class="result-banner">
                    <span class="result-trophy">${isWin ? (isLastRound ? '👑' : '🏆') : '🍂'}</span>
                    <h2>${titleText}</h2>
                    ${scoreSummaryHtml}
                    <p class="result-submsg">${descText}</p>
                </div>
                <div class="result-actions">
                    ${nextBtnHtml}
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // 大会開会式・表彰式セレモニー設定
    // ───────────────────────────────────────────
    const CEREMONY_OPENING_DATA = {
        interhigh_district: {
            tourneyType: 'interhigh_district',
            categoryName: '個人戦',
            title: '全国高校総体（インターハイ） 都道県個人予選',
            shortTitle: 'インターハイ個人予選',
            venue: '県立武道館 メインアリーナ',
            dateText: '6月1週（夏季予選）',
            image: 'img/ceremony/opening_ih_district.png',
            tagline: '〜全国インターハイへの狭き門、一本にすべてを懸けろ！〜',
            greeting: '県内各地区の激戦を勝ち抜いた精鋭剣士16名が集結。全国高校総体への切符を掴むのは、決勝に駒を進めた僅か2名のみ。日頃の修練と己の剣信を胸に、いざ尋常に勝負！',
            pledge: '【選手宣誓】我々選手一同は、武士道精神に則り、互いの剣技を敬い、最後の一振りに至るまで正々堂々と戦い抜くことを誓います！',
            rulesNote: '16名によるトーナメント戦（1対1勝ち抜き・延長一本勝負）。上位2名が全国大会へ進出。',
        },
        interhigh_national: {
            tourneyType: 'interhigh_national',
            categoryName: '個人戦',
            title: '全国高等学校総合体育大会（インターハイ） 剣道競技',
            shortTitle: 'インターハイ全国個人選手権',
            venue: '全国総合アリーナ 特設武道場',
            dateText: '8月1週（全国本戦）',
            image: 'img/ceremony/opening_ih_national.png',
            tagline: '〜47都道府県の覇者が集う、高校剣道界の頂上決戦！〜',
            greeting: '全国47都道府県の予選を勝ち抜いた各県代表2名・計94名の精鋭剣士が栄光のメインアリーナに堂々入場。高校生日本一の称号を手にするのは、この過酷な7回戦制の勝ち抜き戦を制した唯一人のみ。全国の頂点へ、気迫を研ぎ澄ませ！',
            pledge: '【選手宣誓】我々は各都道府県の誇りと仲間の想いを胸に、高校剣道の頂を目指し、真剣勝負を繰り広げることをここに誓います！',
            rulesNote: '全国47都道府県代表94名（各県2名）による128枠トーナメント戦（1回戦シードあり）。勝者のみが次の回戦へ進出し、全国制覇（日本一）を競います。',
        },
        district: {
            tourneyType: 'district',
            categoryName: '団体戦',
            title: '全国高校選抜剣道大会 都道県予選（団体戦）',
            shortTitle: '選抜地区予選 団体戦',
            venue: '県民体育館 第一武道場',
            dateText: '12月3週（冬季予選）',
            image: 'img/ceremony/opening_team_district.png',
            tagline: '〜紡いできた絆を力に変え、部員全員で全国の切符を掴み取れ！〜',
            greeting: '新チームとなって挑む初の公式タイトル。先鋒から大将まで5人の心が一つになって初めて勝利の扉が開く。春の全国選抜大会に出場できるのは、本大会を制した優勝校のみ！',
            pledge: '【選手宣誓】我々一同は、日頃支えてくれた指導者・仲間への感謝を胸に、一戦一戦を全力で戦い、母校の名を掲げて正々堂々挑むことを誓います！',
            rulesNote: '5人制団体戦トーナメント（先鋒・次鋒・中堅・副将・大将）。優勝校のみが春の全国選抜大会へ進出。',
        },
        national: {
            tourneyType: 'national',
            categoryName: '団体戦',
            title: '全国高等学校剣道選抜大会（団体戦・春の全国大会）',
            shortTitle: '全国高校選抜大会',
            venue: '日本武道館（特設アリーナ）',
            dateText: '3月4週（春の全国選抜）',
            image: 'img/ceremony/opening_team_national.png',
            tagline: '〜聖地・日本武道館に集いし全国47校、世代の頂点を懸けた総力戦！〜',
            greeting: '全国47都道府県の予選を制した各校の代表チームが武道館の大舞台に集結。前回優勝旗の返還、厳かな君が代斉唱を経て、今、高校日本一を懸けた運命の戦いが幕を開ける！',
            pledge: '【選手宣誓】日本武道館の神聖なる道場に立ち、全国の剣友と競い合える栄誉に感謝し、一意専心の心で全力を尽くすことを誓います！',
            rulesNote: '全国各都道府県代表によるトーナメント戦。5人の総力戦で全国制覇の頂点を目指します。',
        },
    };

    function prepareCeremonyResultData(match, rankLabel, growthResults = []) {
        const type = match.type;
        const isWin = rankLabel === '優勝' || rankLabel === 'win';
        const isRunnerUp = rankLabel === '準優勝';
        const isBest4 = rankLabel === 'ベスト4';
        const isBest8 = rankLabel === 'ベスト8' || (type === 'interhigh_district' && rankLabel === '2回戦敗退');

        let rankKey = 'loss';
        if (isWin) rankKey = 'win';
        else if (isRunnerUp) rankKey = 'runnerup';
        else if (isBest4) rankKey = 'best4';
        else if (isBest8) rankKey = 'best8';

        const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
        const capName = captain ? captain.name : '主将';
        const schoolName = ClubState.schoolName;

        const RANK_ORDER = {
            '優勝': 100,
            'win': 100,
            '準優勝': 80,
            'ベスト4': 60,
            'ベスト8': 40,
            '4回戦敗退': 30,
            '3回戦敗退': 25,
            '2回戦敗退': 20,
            '初戦敗退': 10,
        };

        let recipientName = '剣道部 殿';
        let topFighterName = capName;

        if (match.isIndividual) {
            // 個人戦：出場した自校選手の中で最も上位の成績を収めた選手を特定
            const participants = match.participants || [];
            let bestScore = -1;
            let topPart = null;

            participants.forEach((p) => {
                let pRank = p.achievedRank || rankLabel;
                if (isWin && p.isAlive) {
                    pRank = '優勝';
                }
                const score = RANK_ORDER[pRank] || 0;
                // より上位の選手を優先。同順位の場合は主将を優先
                if (score > bestScore || (score === bestScore && p.isPlayer)) {
                    bestScore = score;
                    topPart = p;
                }
            });

            if (topPart) {
                topFighterName = topPart.name;
                recipientName = topPart.isPlayer ? `主将 ${topPart.name} 殿` : `${topPart.name} 殿`;
            } else {
                recipientName = `主将 ${capName} 殿`;
            }
        } else {
            recipientName = '剣道部 殿';
        }

        let tourneyName = '高校剣道選手権';
        let categoryName = match.isIndividual ? '個人戦' : '団体戦';
        let imageName = '';
        let badgeText = '';
        let badgeClass = '';
        let diplomaRank = rankLabel;
        let diplomaText = '';
        let honorTitle = '';
        let qualBannerHtml = '';

        if (type === 'interhigh_district') {
            tourneyName = '全国高校総体（インターハイ） 都道県個人予選';
            if (isWin) {
                imageName = 'img/ceremony/ih_district_win.png';
                badgeText = '🏆 予選優勝（金メダル・全国出場決定）';
                badgeClass = 'badge-gold';
                diplomaRank = '第一位（優勝）';
                honorTitle = `【${ClubState.prefecture} 個人王者】`;
                diplomaText = `貴殿は頭書の大会において、終始気魄に満ちた鋭き打突を重ね、並み居る強豪を悉く制して見事優勝の栄冠を勝ち取りました。よってその至高の剣技と敢闘の精神を讃え、ここに賞します。`;
                qualBannerHtml = `<div class="ceremony-qual-pill gold">✈️ 8月1週【全国高等学校総合体育大会（インターハイ）個人戦】出場権獲得！</div>`;
            } else if (isRunnerUp) {
                imageName = 'img/ceremony/ih_district_runnerup.png';
                badgeText = '🥈 準優勝（銀メダル・全国出場決定）';
                badgeClass = 'badge-silver';
                diplomaRank = '第二位（準優勝）';
                honorTitle = `【${ClubState.prefecture} 準優勝】`;
                diplomaText = `貴殿は頭書の大会において、日頃の精進の成果を遺憾なく発揮し、決勝戦まで堂々と勝ち上がり頭書の優秀な成績を収めました。よってその栄誉を讃え、これを賞します。`;
                qualBannerHtml = `<div class="ceremony-qual-pill silver">✈️ 8月1週【全国高等学校総合体育大会（インターハイ）個人戦】出場権獲得！</div>`;
            } else if (isBest4) {
                imageName = 'img/ceremony/ih_district_best4.png';
                badgeText = '🥉 第三位（銅メダル・県4強）';
                badgeClass = 'badge-bronze';
                diplomaRank = '第三位';
                honorTitle = `【${ClubState.prefecture} ベスト4】`;
                diplomaText = `貴殿は頭書の大会において、正々堂々たる気迫で激闘を制し、県勢屈指の優秀なる成績を収めました。よってその健闘を讃え、これを賞します。`;
            } else if (isBest8) {
                imageName = 'img/ceremony/ih_district_best8.png';
                badgeText = '🎖️ 敢闘賞（県ベスト8入賞）';
                badgeClass = 'badge-emerald';
                diplomaRank = '第五位（ベスト8）';
                honorTitle = `【${ClubState.prefecture} ベスト8】`;
                diplomaText = `貴殿は頭書の大会において、熱戦を繰り広げ頭書の優秀な成績を収めました。よってこれを賞します。`;
            } else {
                imageName = 'img/ceremony/ceremony_loss.png';
                badgeText = '⚔️ 敢闘（予選敗退）';
                badgeClass = 'badge-slate';
                diplomaRank = '敢闘賞';
                honorTitle = `【予選敢闘】`;
                diplomaText = `頭書の大会における真摯な挑戦と、最後まで諦めず戦い抜いた健闘の精神を讃えます。次なる飛躍を期待します。`;
            }

        } else if (type === 'interhigh_national') {
            tourneyName = '全国高等学校総合体育大会（インターハイ） 個人戦';
            if (isWin) {
                imageName = 'img/ceremony/ih_national_win.png';
                badgeText = '👑 高校日本一（金メダル・文部科学大臣杯）';
                badgeClass = 'badge-champion';
                diplomaRank = '全国制覇 第一位（日本一）';
                honorTitle = '【高校総体 個人全国制覇・日本一】';
                diplomaText = `貴殿は全国47都道府県の覇者が集う頂上決戦において、極限の集中と神妙なる太刀筋で全国の強豪を圧倒し、栄えある全国制覇の偉業を達成いたしました。高校剣道界の頂点に立ったその功績を永久に讃え、ここに証します。`;
            } else if (isRunnerUp) {
                imageName = 'img/ceremony/ih_national_runnerup.png';
                badgeText = '🥈 全国準優勝（銀メダル・全国2位）';
                badgeClass = 'badge-silver';
                diplomaRank = '全国 第二位（準優勝）';
                honorTitle = '【全国高校総体 個人準優勝】';
                diplomaText = `貴殿は全国高等学校総合体育大会において、全国屈指の強豪を次々と撃破し、決勝の檜舞台において死力を尽くし堂々たる成績を収めました。その不屈の武徳を讃え、ここに賞します。`;
            } else if (isBest4) {
                imageName = 'img/ceremony/ih_national_best4.png';
                badgeText = '🥉 全国第三位（銅メダル・全国4強）';
                badgeClass = 'badge-bronze';
                diplomaRank = '全国 第三位';
                honorTitle = '【全国インターハイ 個人ベスト4】';
                diplomaText = `貴殿は全国の代表が集う最高峰の舞台において、卓越した剣技と精神力を発揮し頭書の優秀な成績を収めました。よってその栄誉を讃えます。`;
            } else if (isBest8) {
                imageName = 'img/ceremony/ih_national_best8.png';
                badgeText = '🎖️ 全国ベスト8（全国8強入賞盾）';
                badgeClass = 'badge-emerald';
                diplomaRank = '全国 第五位（ベスト8）';
                honorTitle = '【全国インターハイ 個人ベスト8】';
                diplomaText = `貴殿は全国高校総体において、全国の強豪を制し見事全国ベスト8の栄冠に輝きました。よってこれを讃えます。`;
            } else {
                imageName = 'img/ceremony/ceremony_loss.png';
                badgeText = '⚔️ 全国出場記念（全国大会奮戦）';
                badgeClass = 'badge-slate';
                diplomaRank = '全国大会出場';
                honorTitle = '【全国インターハイ 出場】';
                diplomaText = `全国の強豪が集うインターハイの大舞台に挑み、誇り高き戦いを演じたことを讃えます。`;
            }

        } else if (type === 'district') {
            tourneyName = '全国高校選抜剣道大会 都道県予選（団体戦）';
            if (isWin) {
                imageName = 'img/ceremony/team_district_win.png';
                badgeText = '🏆 予選優勝（優勝旗・全国選抜出場決定）';
                badgeClass = 'badge-gold';
                diplomaRank = '団体 第一位（優勝）';
                honorTitle = `【${ClubState.prefecture} 団体王者】`;
                diplomaText = `貴校剣道部は頭書の大会において、部員一同心を一つにして戦い、全勝の快進撃をもって見事地区予選優勝の栄冠を掴み取りました。よってここに表彰し、その栄光を讃えます。`;
                qualBannerHtml = `<div class="ceremony-qual-pill gold">🌸 3月4週【全国高等学校剣道選抜大会（日本武道館）】出場権獲得！</div>`;
            } else if (isRunnerUp) {
                imageName = 'img/ceremony/team_district_runnerup.png';
                badgeText = '🥈 団体準優勝（準優勝盾・県2位）';
                badgeClass = 'badge-silver';
                diplomaRank = '団体 第二位（準優勝）';
                honorTitle = `【${ClubState.prefecture} 団体準優勝】`;
                diplomaText = `貴校剣道部は頭書の大会において、固い結束と磨き抜かれたチームワークを発揮し、決勝戦まで進出する優秀な成績を収めました。よってこれを賞します。`;
            } else if (isBest4) {
                imageName = 'img/ceremony/team_district_best4.png';
                badgeText = '🥉 団体第三位（県ベスト4）';
                badgeClass = 'badge-bronze';
                diplomaRank = '団体 第三位';
                honorTitle = `【${ClubState.prefecture} 団体ベスト4】`;
                diplomaText = `貴校剣道部は頭書の大会において、互いに助け合い熱戦を制して頭書の成績を収めました。よってこれを賞します。`;
            } else if (isBest8) {
                imageName = 'img/ceremony/team_district_best8.png';
                badgeText = '🎖️ 団体ベスト8（県8強入賞）';
                badgeClass = 'badge-emerald';
                diplomaRank = '団体 第五位（ベスト8）';
                honorTitle = `【${ClubState.prefecture} 団体ベスト8】`;
                diplomaText = `貴校剣道部は頭書の大会において、一致団結して健闘し頭書の成績を収めました。よってこれを賞します。`;
            } else {
                imageName = 'img/ceremony/ceremony_loss.png';
                badgeText = '⚔️ 団体敢闘（予選敗退）';
                badgeClass = 'badge-slate';
                diplomaRank = '団体敢闘賞';
                honorTitle = `【団体予選 敢闘】`;
                diplomaText = `仲間と共に戦い抜いた絆と汗は、必ず次の勝利への糧となる。さらなる精進を期待します。`;
            }

        } else {
            tourneyName = '全国高等学校剣道選抜大会（団体戦）';
            if (isWin) {
                imageName = 'img/ceremony/team_national_win.png';
                badgeText = '👑 全国制覇 日本一（大優勝旗・金メダル）';
                badgeClass = 'badge-champion';
                diplomaRank = '全国制覇 第一位（団体日本一）';
                honorTitle = '【全国選抜大会 完全制覇 日本一】';
                diplomaText = `貴校剣道部は日本武道館において開催された全国大会において、強固な団結力と至高の気迫をもって47都道府県の頂点に立ち、全国制覇の金字塔を打ち立てました。高校剣道界の最高峰に輝いたその偉業を永久に讃え、ここに表彰します。`;
            } else if (isRunnerUp) {
                imageName = 'img/ceremony/team_national_runnerup.png';
                badgeText = '🥈 全国準優勝（銀メダル・全国2位）';
                badgeClass = 'badge-silver';
                diplomaRank = '全国 第二位（団体準優勝）';
                honorTitle = '【全国高校選抜 団体準優勝】';
                diplomaText = `貴校剣道部は日本武道館の決勝戦において、全力を出し尽くした激闘を演じ、堂々たる全国準優勝の栄誉を勝ち取りました。その不滅の闘志と団結を称え、これを賞します。`;
            } else if (isBest4) {
                imageName = 'img/ceremony/team_national_best4.png';
                badgeText = '🥉 全国第三位（銅メダル・全国4強）';
                badgeClass = 'badge-bronze';
                diplomaRank = '全国 第三位';
                honorTitle = '【全国選抜 団体ベスト4】';
                diplomaText = `貴校剣道部は全国の精鋭が集う武道館の大舞台において、卓越した技量と絆で勝ち上がり、頭書の輝かしい成績を収めました。よってこれを賞します。`;
            } else if (isBest8) {
                imageName = 'img/ceremony/team_national_best8.png';
                badgeText = '🎖️ 全国ベスト8（全国8強入賞）';
                badgeClass = 'badge-emerald';
                diplomaRank = '全国 第五位（ベスト8）';
                honorTitle = '【全国選抜 団体ベスト8】';
                diplomaText = `貴校剣道部は全国大会において、全国の強豪と渡り合い堂々たる8強入りを果たしました。よってこれを讃えます。`;
            } else {
                imageName = 'img/ceremony/ceremony_loss.png';
                badgeText = '⚔️ 全国大会出場記念（全国奮戦）';
                badgeClass = 'badge-slate';
                diplomaRank = '全国選抜出場';
                honorTitle = '【全国選抜大会 出場】';
                diplomaText = `全国の舞台で戦い抜いた誇りを胸に、次なる世代へと絆を紡げ！`;
            }
        }

        const growthListHtml = (growthResults && growthResults.length > 0) ? `
            <div class="ceremony-growth-box">
                <div class="growth-box-title">🎖️【大会戦績による心技体の成長】</div>
                <div class="growth-list">
                    ${growthResults.map((r) => `
                        <div class="growth-item">
                            <div class="growth-item-header">
                                <span class="growth-member-name">${escapeHtml(r.name)}</span>
                                <span class="growth-rank-pill">${escapeHtml(r.rankLabel)}</span>
                            </div>
                            <div class="growth-gains-text">${escapeHtml(r.gains.length ? r.gains.join(' / ') : '現状維持')}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';

        return {
            tourneyType: type,
            tourneyName: tourneyName,
            categoryName: categoryName,
            rankLabel: rankLabel,
            rankKey: rankKey,
            schoolName: schoolName,
            capName: capName,
            year: ClubState.year,
            image: imageName,
            badgeText: badgeText,
            badgeClass: badgeClass,
            diplomaRank: diplomaRank,
            diplomaText: diplomaText,
            honorTitle: honorTitle,
            qualBannerHtml: qualBannerHtml,
            recipientName: recipientName,
            topFighterName: topFighterName,
            growthResults: growthResults,
            growthListHtml: growthListHtml,
        };
    }

    // 開会式セレモニーHTML描画
    function renderTournamentOpening(container) {
        const type = ClubState.openingTournamentType || 'district';
        const data = CEREMONY_OPENING_DATA[type] || CEREMONY_OPENING_DATA.district;

        container.innerHTML = `
            <div class="ceremony-container ceremony-opening-view">
                <div class="ceremony-opening-banner">
                    <span class="ceremony-season-pill">第${ClubState.year}期 ${data.dateText}</span>
                    <h1 class="ceremony-main-title">${escapeHtml(data.title)}</h1>
                    <div class="ceremony-venue-tag">📍 会場：${escapeHtml(data.venue)} ｜ ${data.categoryName}</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('${escapeHtml(data.image)}', '${escapeHtml(data.title)}');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="${data.image}" alt="${escapeHtml(data.title)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">🥋</span>
                            <span class="art-fallback-title">${escapeHtml(data.title)} 開会式</span>
                        </div>
                        <div class="ceremony-tagline-overlay">${escapeHtml(data.tagline)}</div>
                    </div>

                    <div class="ceremony-scroll-body">
                        <div class="ceremony-speech-box">
                            <div class="speech-header">📜 【開会の辞・式典の言葉】</div>
                            <p class="speech-content">${escapeHtml(data.greeting)}</p>
                        </div>

                        <div class="ceremony-pledge-box">
                            <div class="pledge-quote">${escapeHtml(data.pledge)}</div>
                        </div>

                        <div class="ceremony-info-grid">
                            <div class="info-item">
                                <span class="info-label">出場校</span>
                                <span class="info-val">${escapeHtml(ClubState.schoolName)} (${ClubState.prefecture})</span>
                            </div>
                            <div class="info-item">
                                <span class="info-label">試合形式</span>
                                <span class="info-val">${escapeHtml(data.rulesNote)}</span>
                            </div>
                        </div>
                    </div>

                    <div class="ceremony-actions">
                        <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromOpeningToMatch()">
                            ⚔️ いざ、出陣！（大会へ進む）
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // 表彰式・閉会式セレモニーHTML描画
    function renderTournamentCeremony(container) {
        const data = ClubState.ceremonyResultData;
        if (!data) {
            ClubState.viewPhase = 'dashboard';
            renderClubUI();
            return;
        }

        container.innerHTML = `
            <div class="ceremony-container ceremony-closing-view ceremony-${data.rankKey}">
                <div class="ceremony-closing-banner">
                    <span class="ceremony-season-pill">第${data.year}期 大会閉幕・表彰式</span>
                    <h1 class="ceremony-main-title">${escapeHtml(data.tourneyName)}</h1>
                    <div class="ceremony-rank-badge ${data.badgeClass}">${data.badgeText}</div>
                </div>

                ${data.qualBannerHtml ? `<div class="ceremony-qual-wrap">${data.qualBannerHtml}</div>` : ''}

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('${escapeHtml(data.image)}', '${escapeHtml(data.honorTitle)}');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="${data.image}" alt="${escapeHtml(data.honorTitle)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">${data.rankKey === 'win' ? '👑' : '🏆'}</span>
                            <span class="art-fallback-title">${escapeHtml(data.honorTitle)}</span>
                        </div>
                        <div class="ceremony-rank-title-overlay">${escapeHtml(data.honorTitle)}</div>
                    </div>

                    <div class="ceremony-diploma-card">
                        <div class="diploma-border">
                            <div class="diploma-header">
                                <span class="diploma-seal">💮</span>
                                <h2 class="diploma-heading">表　彰　状</h2>
                                <div class="diploma-rank">${escapeHtml(data.diplomaRank)}</div>
                            </div>
                            <div class="diploma-recipient">
                                <span class="recipient-school">${escapeHtml(data.schoolName)}</span>
                                <span class="recipient-name">${escapeHtml(data.recipientName || (data.categoryName === '個人戦' ? `主将 ${data.capName} 殿` : '剣道部 殿'))}</span>
                            </div>
                            <div class="diploma-body">
                                <p>${escapeHtml(data.diplomaText)}</p>
                            </div>
                            <div class="diploma-footer">
                                <span class="diploma-date">第${data.year}期 高校剣道連盟</span>
                                <span class="diploma-stamp">大会会長之印</span>
                            </div>
                        </div>
                    </div>

                    ${data.growthListHtml || ''}

                    <div class="ceremony-actions">
                        <button type="button" class="btn-ceremony-return" onclick="window.KendoClub.proceedFromCeremonyToDashboard()">
                            🏠 栄誉を胸に道場へ戻る
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // 4月1週：新1年生入部・歓迎セレモニー画面
    // ───────────────────────────────────────────
    function renderFreshmanWelcome(container) {
        const data = ClubState.freshmanWelcomeData;
        const recruitMembers = (data && data.recruitMembers) || [];
        const count = recruitMembers.length;
        const year = (data && data.year) || ClubState.year;

        const cardsHtml = recruitMembers.map((m) => {
            const tierClass = m.talentTier === 'prodigy' ? 'is-prodigy' : (m.talentTier === 'elite' ? 'is-elite' : '');
            const tierBadgeHtml = m.talentTier === 'prodigy'
                ? '<span class="freshman-tier-badge prodigy">🌟 天才・即戦力</span>'
                : (m.talentTier === 'elite' ? '<span class="freshman-tier-badge elite">✨ 秀才・有望株</span>' : '');
            return `
                <div class="freshman-recruit-card ${tierClass}">
                    <div class="freshman-card-header">
                        <span class="freshman-name">${escapeHtml(m.name)}</span>
                        <span class="freshman-grade-badge">新1年</span>
                        ${tierBadgeHtml}
                        <span class="freshman-archetype-badge">【${escapeHtml(m.archetypeName || '一般')}】</span>
                    </div>
                    <div class="freshman-card-desc">${escapeHtml(m.desc || '')}</div>
                    <div class="freshman-stats-row">
                        <span class="stat-pill">構え: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                        <span class="stat-pill">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                        <span class="stat-pill">体力: ${m.maxHealth}</span>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="ceremony-container ceremony-welcome-view">
                <div class="ceremony-opening-banner ceremony-spring-banner">
                    <span class="ceremony-season-pill">🌸 第${year}期 4月1週（新年度始動）</span>
                    <h1 class="ceremony-main-title">🌸 新1年生入部・歓迎セレモニー</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 剣道場 ｜ 新たな仲間 ${count}名 入部</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('img/ceremony/freshman_welcome.png', '新1年生入部・初めての稽古');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="img/ceremony/freshman_welcome.png" alt="新1年生入部・初めての稽古" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">🌸</span>
                            <span class="art-fallback-title">新1年生入部・初めての稽古</span>
                        </div>
                        <div class="ceremony-tagline-overlay">〜春の光射す道場、竹刀の音とともに新たな歴史が幕を開ける〜</div>
                    </div>

                    <div class="ceremony-scroll-body">
                        <div class="ceremony-speech-box">
                            <div class="speech-header">📜 【主将・部員一同より歓迎の辞】</div>
                            <p class="speech-content">
                                新入生の皆さん、${escapeHtml(ClubState.schoolName)}剣道部へようこそ！<br>
                                今日から皆さんは苦楽を共にするかけがえのない仲間です。<br>
                                礼節を重んじ、日々の厳しい稽古を共に乗り越え、目指すは悲願の全国制覇！全員で頂点を掴み取りましょう！
                            </p>
                        </div>

                        <div class="freshman-list-section">
                            <div class="freshman-list-title">🥋 【入部した新1年生（計${count}名）】</div>
                            <div class="freshman-cards-grid">
                                ${cardsHtml}
                            </div>
                        </div>

                        <div class="ceremony-actions">
                            <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromFreshmanWelcomeToDashboard()">
                                🥋 稽古を開始する（道場へ進む）
                            </button>
                        </div>
            </div>
        `;
    }

    function proceedFromFreshmanWelcomeToDashboard() {
        ClubState.freshmanWelcomeData = null;
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 9月1週：3年生引退式セレモニー画面
    // ───────────────────────────────────────────
    function renderRetireCeremony(container) {
        const data = ClubState.retireCeremonyData;
        const retiredMembers = (data && data.retiredMembers) || [];
        const year = (data && data.year) || ClubState.year;
        const isCaptainRetiring = data && data.isCaptainRetiring !== undefined
            ? data.isCaptainRetiring
            : (retiredMembers.some((m) => m.isPlayer || m.wasPlayer) || !ClubState.members.some((m) => m.isPlayer && m.grade < 3));

        const seasonPillText = isCaptainRetiring
            ? `🍂 第${year}期 9月1週（世代交代）`
            : `🍂 第${year}期 9月1週（3年生勇退・主将続投）`;

        const cardsHtml = retiredMembers.map((m) => {
            return `
                <div class="retired-senior-card">
                    <div class="retired-card-header">
                        <span class="retired-name">${escapeHtml(m.name)}</span>
                        <span class="retired-grade-badge">3年・勇退</span>
                        <span class="retired-pos-badge">${m.isPlayer ? '前主将' : '先輩'}</span>
                    </div>
                    <div class="retired-card-desc">${escapeHtml(m.desc || '')}</div>
                    <div class="retired-stats-row">
                        <span class="stat-pill">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                        <span class="stat-pill">得意: ${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</span>
                    </div>
                </div>
            `;
        }).join('');

        let actionsHtml = '';
        if (isCaptainRetiring) {
            actionsHtml = `
                <div class="ceremony-actions retire-actions-split">
                    <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromRetireCeremonyToCaptainSelect()">
                        👑 次期主将を指名してゲームを続ける（次世代へ）
                    </button>
                    <button type="button" class="btn-ceremony-end" onclick="window.KendoClub.showClubEnding()">
                        🎓 主将引退・ゲーム終了（集大成の記録を見る）
                    </button>
                </div>
            `;
        } else {
            const captain = ClubState.members.find((m) => m.isPlayer);
            const capGrade = captain ? `${captain.grade}年` : '2年';
            actionsHtml = `
                <div class="ceremony-actions">
                    <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromRetireCeremonyToDashboard()">
                        🥋 先輩の想いを受け継ぎ、稽古を再開する（主将続投・${capGrade}）
                    </button>
                </div>
            `;
        }

        container.innerHTML = `
            <div class="ceremony-container ceremony-retire-view">
                <div class="ceremony-closing-banner ceremony-autumn-banner">
                    <span class="ceremony-season-pill">${seasonPillText}</span>
                    <h1 class="ceremony-main-title">🍂 3年生引退式・感謝の集い</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 剣道場 ｜ 3年生 ${retiredMembers.length}名 勇退</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('img/ceremony/senior_retire.png', '3年生引退式');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="img/ceremony/senior_retire.png" alt="3年生引退式" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">🍂</span>
                            <span class="art-fallback-title">3年生引退式</span>
                        </div>
                        <div class="ceremony-tagline-overlay">〜激闘を終えし先輩たちの汗と涙、その志を次の世代へ〜</div>
                    </div>

                    <div class="ceremony-scroll-body">
                        <div class="ceremony-speech-box">
                            <div class="speech-header">📜 【3年生 先輩たちより引退の言葉】</div>
                            <p class="speech-content">
                                これまで厳しい稽古を共に耐え抜いてくれて、本当にありがとう。<br>
                                夏の大会を全力で戦い終え、悔いなく竹刀を置くことができます。<br>
                                私たちの悲願であった全国制覇の夢は、頼もしい後輩である君たちに託します。胸を張って前へ進んでください！
                            </p>
                        </div>

                        <div class="retired-list-section">
                            <div class="retired-list-title">🎖️ 【勇退する3年生先輩たち】</div>
                            <div class="retired-cards-grid">
                                ${cardsHtml}
                            </div>
                        </div>

                        ${actionsHtml}
                    </div>
                </div>
            </div>
        `;
    }

    function proceedFromRetireCeremonyToDashboard() {
        ClubState.retireCeremonyData = null;
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    function proceedFromRetireCeremonyToCaptainSelect() {
        const captain = ClubState.members.find((m) => m.isPlayer);
        if (captain && captain.grade < 3) {
            // 主将が2年生以下の場合は主将選択・新体制セレモニーをスキップして直接ダッシュボードへ復帰
            proceedFromRetireCeremonyToDashboard();
            return;
        }
        ClubState.retireCeremonyData = null;
        ClubState.viewPhase = 'captain_select';
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 9月1週：新主将就任・新体制始動セレモニー画面
    // ───────────────────────────────────────────
    function renderNewTeamCeremony(container) {
        const data = ClubState.newTeamCeremonyData;
        const newCap = (data && data.newCaptain) || ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
        const activeMembers = (data && data.activeMembers) || ClubState.members;
        const year = (data && data.year) || ClubState.year;

        const countGrade2 = activeMembers.filter((m) => m.grade === 2).length;
        const countGrade1 = activeMembers.filter((m) => m.grade === 1).length;

        container.innerHTML = `
            <div class="ceremony-container ceremony-newteam-view">
                <div class="ceremony-opening-banner ceremony-gold-banner">
                    <span class="ceremony-season-pill">👑 第${year}期 9月1週（新体制発足）</span>
                    <h1 class="ceremony-main-title">👑 新体制始動！新チーム結団式</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 剣道場 ｜ 新主将：${escapeHtml(newCap ? newCap.name : 'あなた')}（新2年）</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('img/ceremony/new_team_start.png', '新体制始動！新チーム結団式');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="img/ceremony/new_team_start.png" alt="新体制始動" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">👑</span>
                            <span class="art-fallback-title">新体制始動</span>
                        </div>
                        <div class="ceremony-tagline-overlay">〜新主将を筆頭に結集せし剣心、悲願の全国制覇へいざ出陣！〜</div>
                    </div>

                    <div class="ceremony-scroll-body">
                        <div class="ceremony-speech-box">
                            <div class="speech-header">📜 【新主将 就任宣言】</div>
                            <p class="speech-content">
                                「この度、${escapeHtml(ClubState.schoolName)}剣道部の新主将を拝命した【${escapeHtml(newCap ? newCap.name : 'あなた')}】です。<br>
                                引退された先輩方の想いを受け継ぎ、全員で支え合い、必ずや秋・冬の地区予選、そして春の全国選抜を勝ち抜いて全国の頂点を掴み取ります！全員、気合を入れていくぞ！」
                            </p>
                        </div>

                        <div class="newteam-meta-box">
                            <div class="newteam-meta-title">⚔️ 【新体制 チーム編成】</div>
                            <div class="newteam-meta-grid">
                                <div class="meta-item">
                                    <span class="meta-label">新主将</span>
                                    <span class="meta-val">👑 ${escapeHtml(newCap ? newCap.name : 'あなた')} (2年)</span>
                                </div>
                                <div class="meta-item">
                                    <span class="meta-label">部員数</span>
                                    <span class="meta-val">全${activeMembers.length}名（2年生: ${countGrade2}名 / 1年生: ${countGrade1}名）</span>
                                </div>
                                <div class="meta-item">
                                    <span class="meta-label">チーム目標</span>
                                    <span class="meta-val">🏆 地区予選突破・全国選抜制覇！</span>
                                </div>
                            </div>
                        </div>

                        <div class="ceremony-actions">
                            <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromNewTeamCeremonyToDashboard()">
                                🏠 新チームで稽古を始める（道場へ）
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function proceedFromNewTeamCeremonyToDashboard() {
        ClubState.newTeamCeremonyData = null;
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 🎓 ゲーム終了・エピローグ画面描画
    // ───────────────────────────────────────────
    function showClubEnding() {
        ClubState.viewPhase = 'club_ending';
        saveClubData();
        renderClubUI();
    }

    function renderClubEndingScreen(container) {
        const dStats = ClubState.stats.district || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const nStats = ClubState.stats.national || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const ihDStats = ClubState.stats.interhighDistrict || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
        const ihNStats = ClubState.stats.interhighNational || { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };

        const isIhChampion = (ihNStats.win || 0) > 0;
        const isTeamChampion = (nStats.win || 0) > 0;
        const isSupreme = isIhChampion && isTeamChampion;

        // 引退した3年生または現メンバー
        const retiredData = ClubState.retireCeremonyData;
        const finalMembers = (retiredData && retiredData.retiredMembers && retiredData.retiredMembers.length > 0)
            ? retiredData.retiredMembers
            : ClubState.members;
        const captain = finalMembers.find((m) => m.isPlayer) || finalMembers[0];
        const captainName = captain ? captain.name : '主将';

        // 歴代年表行
        const historyRows = (ClubState.history || []).map((h) => {
            const ihDist = h.interhighDistrictResult || '不出場';
            const ihNat = h.interhighNationalResult || '不出場';
            const dist = h.districtResult || '不出場';
            const nat = h.nationalResult || '不出場';
            return `
                <tr>
                    <td class="td-year">第${h.year}期</td>
                    <td class="td-cap">${escapeHtml(h.captainName || '')}</td>
                    <td class="${ihDist === '優勝' ? 'text-gold font-bold' : ''}">${escapeHtml(ihDist)}</td>
                    <td class="${ihNat === '優勝' ? 'text-crown font-bold' : (ihNat === '準優勝' ? 'text-gold' : '')}">${escapeHtml(ihNat)}</td>
                    <td class="${dist === '優勝' ? 'text-gold font-bold' : ''}">${escapeHtml(dist)}</td>
                    <td class="${nat === '優勝' ? 'text-crown font-bold' : ''}">${escapeHtml(nat)}</td>
                </tr>
            `;
        }).join('');

        // メンバーカード
        const memberCardsHtml = finalMembers.map((m) => {
            const stanceLabel = m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段';
            return `
                <div class="ending-member-card">
                    <div class="ending-member-photo-wrap">
                        <div class="student-photo-frame" onclick="if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${m.id}');" title="生徒手帳を見る">
                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 56, 74, { withFrame: true }) : ''}
                        </div>
                    </div>
                    <div class="ending-member-header">
                        <span class="em-name">${escapeHtml(m.name)}</span>
                        <span class="em-role">${m.isPlayer ? '👑 主将' : (m.isClubDual ? `助っ人(${m.originalClub})` : '部員')}</span>
                    </div>
                    <div class="ending-member-stats">
                        <span class="em-stat-badge">構え: ${stanceLabel}</span>
                        <span class="em-stat-badge">戦力: ${Math.round(getMemberCombatPower(m))}</span>
                    </div>
                    <div class="ending-member-skills">
                        <span>面:${m.skills.men}</span>
                        <span>小手:${m.skills.kote}</span>
                        <span>胴:${m.skills.do}</span>
                        <span>突:${m.skills.tsuki}</span>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            <div class="ceremony-container ceremony-ending-view">
                <div class="ceremony-closing-banner ceremony-ending-banner">
                    <span class="ceremony-season-pill">🎓 第${ClubState.year}期 集大成 ｜ 栄光の軌跡</span>
                    <h1 class="ceremony-main-title">🎓 部活動完結・旅立ちの時</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)}（${escapeHtml(ClubState.prefecture)}） ｜ 創設主将：${escapeHtml(captainName)}</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('img/ceremony/club_ending.png', '部活動完結・旅立ちの時');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="img/ceremony/club_ending.png" alt="部活動完結" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">🎓</span>
                            <span class="art-fallback-title">部活動完結</span>
                        </div>
                        <div class="ceremony-tagline-overlay">〜竹刀に刻んだ汗と涙、仲間と共に駆け抜けた青春の集大成〜</div>
                    </div>

                    <div class="ceremony-scroll-body">
                        <!-- エピローグメッセージ -->
                        <div class="ceremony-speech-box ending-speech-box">
                            <div class="speech-header">📜 【初代主将・引退の辞】</div>
                            <p class="speech-content">
                                高校に入学した春、南京錠の外された埃だらけの道場から始まった私たちの剣道。<br>
                                部員も足りず、他部の助っ人に助けられながら、一本の竹刀に青春のすべてを注ぎ込んできました。<br>
                                仲間と共に流した涙も、共に笑い合った日々も、すべてが一生の宝物です。<br>
                                ここに私たちの高校剣道部は一つの大きな節目を迎えます。共に駆け抜けてくれた仲間、そして応援してくださった全ての方に――心からの礼を！
                            </p>
                        </div>

                        <!-- 栄光の実績バッジ -->
                        <div class="ending-honors-wrap">
                            <div class="ending-honors-title">🏆 【獲得した栄冠・覇者の証】</div>
                            <div class="ending-honors-grid">
                                ${isSupreme ? `
                                <div class="honor-badge-item badge-supreme">
                                    <span class="h-icon">👑</span>
                                    <span class="h-title">完全全国制覇</span>
                                    <span class="h-desc">個人・団体ともに日本の頂点を極めた伝説の代</span>
                                </div>` : ''}
                                ${isIhChampion ? `
                                <div class="honor-badge-item badge-ih">
                                    <span class="h-icon">🥇</span>
                                    <span class="h-title">インターハイ個人日本一</span>
                                    <span class="h-desc">夏の全国高校総体で個人優勝を達成</span>
                                </div>` : ''}
                                ${isTeamChampion ? `
                                <div class="honor-badge-item badge-team">
                                    <span class="h-icon">🏆</span>
                                    <span class="h-title">全国選抜団体日本一</span>
                                    <span class="h-desc">春日井の舞台で47代表の頂点に君臨</span>
                                </div>` : ''}
                                ${(!isIhChampion && !isTeamChampion) ? `
                                <div class="honor-badge-item badge-pride">
                                    <span class="h-icon">🥋</span>
                                    <span class="h-title">不屈の挑戦者</span>
                                    <span class="h-desc">廃部の道場を蘇らせ、全国へ挑み続けた不滅の闘志</span>
                                </div>` : ''}
                            </div>
                        </div>

                        <!-- 総合成績統計 -->
                        <div class="ending-stats-summary-box">
                            <div class="ending-stats-title">📊 【通算公式大会 成績サマリー】</div>
                            <div class="ending-stats-grid">
                                <div class="e-stat-card">
                                    <span class="es-label">活動期間</span>
                                    <span class="es-val">${ClubState.year} 年間</span>
                                </div>
                                <div class="e-stat-card">
                                    <span class="es-label">IH都道県予選</span>
                                    <span class="es-val">優勝 ${ihDStats.win}回 / 準優 ${ihDStats.runnerUp}回</span>
                                </div>
                                <div class="e-stat-card">
                                    <span class="es-label">全国高校総体(IH)</span>
                                    <span class="es-val">優勝 ${ihNStats.win}回 / 準優 ${ihNStats.runnerUp}回</span>
                                </div>
                                <div class="e-stat-card">
                                    <span class="es-label">選抜地区予選(団体)</span>
                                    <span class="es-val">優勝 ${dStats.win}回 / 準優 ${dStats.runnerUp}回</span>
                                </div>
                                <div class="e-stat-card">
                                    <span class="es-label">全国選抜大会(団体)</span>
                                    <span class="es-val">優勝 ${nStats.win}回 / 準優 ${nStats.runnerUp}回</span>
                                </div>
                            </div>
                        </div>

                        <!-- 歴代年表 -->
                        <div class="ending-history-box">
                            <div class="ending-history-title">📜 【年度別 公式大会戦績年表】</div>
                            <div class="history-table-wrap">
                                <table class="history-table">
                                    <thead>
                                        <tr>
                                            <th>年度</th>
                                            <th>主将</th>
                                            <th>IH個人予選</th>
                                            <th>全国総体個人</th>
                                            <th>選抜団体予選</th>
                                            <th>全国高校選抜</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${historyRows || '<tr><td colspan="6" class="text-muted">戦績データなし</td></tr>'}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- 最終代のメンバー一覧 -->
                        <div class="ending-members-box">
                            <div class="ending-members-title">👥 【共に戦い抜いた最終メンバー】</div>
                            <div class="ending-members-grid">
                                ${memberCardsHtml}
                            </div>
                        </div>

                        <!-- アクションボタン -->
                        <div class="ceremony-actions ending-actions-wrap">
                            <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoGameEngine.showModeSelect()">
                                🏠 タイトル（モード選択）へ戻る
                            </button>
                            <button type="button" class="btn-ceremony-restart" onclick="window.KendoClub.startNewGame(false)">
                                🔄 新たな学校で新チームを創部する
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // 🎬 創部プロローグ・アニメーション動画画面描画
    // ───────────────────────────────────────────
    function renderPrologueVideo(container) {
        const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];

        container.innerHTML = `
            <div class="ceremony-container ceremony-prologue-video-view">
                <div class="ceremony-opening-banner ceremony-gold-banner">
                    <div class="ceremony-banner-top-row">
                        <span class="ceremony-season-pill">🎬 創部プロローグ・ショートアニメ</span>
                        <button type="button" class="btn-video-skip" onclick="window.KendoClub.skipPrologueVideo()">
                            ⏩ スキップして物語へ
                        </button>
                    </div>
                    <h1 class="ceremony-main-title">🌸 埃を払った道場 — 甦る名門剣道部</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 武道場 ｜ 創設主将：${escapeHtml(captain ? captain.name : 'あなた')}（1年）</div>
                </div>

                <div class="ceremony-card ceremony-video-card">
                    <div class="ceremony-video-wrap">
                        <video id="prologueVideoPlayer" class="ceremony-video-player" src="img/story/prologue_revival_anime.mp4" playsinline controls preload="auto"></video>
                    </div>
                    <div class="ceremony-video-footer">
                        <div class="video-footer-tip">
                            <span>💡 再生が終了すると自動的に創部イベント画面へ進みます</span>
                        </div>
                        <button type="button" class="btn-video-skip-inline" onclick="window.KendoClub.skipPrologueVideo()">
                            ⏩ スキップして物語を読む
                        </button>
                    </div>
                </div>
            </div>
        `;

        const video = document.getElementById('prologueVideoPlayer');
        if (video) {
            syncPrologueVideoAudio(video);

            // 再生終了時に自動で物語画面へ遷移
            video.addEventListener('ended', () => {
                proceedFromPrologueVideoToStory();
            });

            // 自動再生の試行（ブラウザのautoplayポリシー対応）
            const playPromise = video.play();
            if (playPromise !== undefined) {
                playPromise.catch((err) => {
                    console.log('[PrologueVideo] Autoplay blocked, waiting for user play:', err.message);
                });
            }
        }
    }

    function syncPrologueVideoAudio(video) {
        const target = video || document.getElementById('prologueVideoPlayer');
        if (!target) return;
        if (window.KendoBGM) {
            target.volume = typeof window.KendoBGM.getSoundVolume === 'function' ? window.KendoBGM.getSoundVolume() : 0.65;
            target.muted = typeof window.KendoBGM.isMuted === 'function' ? window.KendoBGM.isMuted() : false;
        }
    }

    function proceedFromPrologueVideoToStory() {
        const video = document.getElementById('prologueVideoPlayer');
        if (video) {
            try { video.pause(); } catch (e) {}
        }
        ClubState.viewPhase = 'prologue_story';
        saveClubData();
        renderClubUI();
    }

    function skipPrologueVideo() {
        proceedFromPrologueVideoToStory();
    }

    function replayPrologueVideo() {
        ClubState.viewPhase = 'prologue_video';
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 🌸 創部プロローグ・廃部復活ストーリー画面描画
    // ───────────────────────────────────────────
    function renderPrologueStory(container) {
        const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
        const otherMembers = ClubState.members.filter((m) => !m.isPlayer);
        const firstMate = otherMembers[0];
        const secondMate = otherMembers[1];

        const totalCount = ClubState.members.length;
        const needHelpers = Math.max(0, 5 - totalCount);

        const captainPhoto = (captain && window.FaceGenerator) ? `
            <span class="student-photo-frame" title="${escapeHtml(captain.name)}の生徒手帳を開く" onclick="event.stopPropagation(); if (window.FaceGenerator) window.FaceGenerator.showHandbookModal(window.ClubState.members.find(m => m.id === '${captain.id}'));">
                ${window.FaceGenerator.getMemberFaceSvg(captain, 44, 58, { withFrame: true, schoolName: ClubState.schoolName, stampText: '主将証' })}
            </span>
        ` : '<div class="event-fallback-avatar"><span class="fallback-icon">🥋</span></div>';

        const firstMatePhoto = (firstMate && window.FaceGenerator) ? `
            <span class="student-photo-frame" title="${escapeHtml(firstMate.name)}の生徒手帳を開く" onclick="event.stopPropagation(); if (window.FaceGenerator) window.FaceGenerator.showHandbookModal(window.ClubState.members.find(m => m.id === '${firstMate.id}'));">
                ${window.FaceGenerator.getMemberFaceSvg(firstMate, 44, 58, { withFrame: true, schoolName: ClubState.schoolName, stampText: '手帳' })}
            </span>
        ` : '<div class="event-fallback-avatar"><span class="fallback-icon">⚔️</span></div>';

        const secondMatePhoto = (secondMate && window.FaceGenerator) ? `
            <span class="student-photo-frame" title="${escapeHtml(secondMate.name)}の生徒手帳を開く" onclick="event.stopPropagation(); if (window.FaceGenerator) window.FaceGenerator.showHandbookModal(window.ClubState.members.find(m => m.id === '${secondMate.id}'));">
                ${window.FaceGenerator.getMemberFaceSvg(secondMate, 44, 58, { withFrame: true, schoolName: ClubState.schoolName, stampText: '手帳' })}
            </span>
        ` : '<div class="event-fallback-avatar"><span class="fallback-icon">🌱</span></div>';

        container.innerHTML = `
            <div class="ceremony-container ceremony-prologue-view">
                <div class="ceremony-opening-banner ceremony-gold-banner">
                    <span class="ceremony-season-pill">🌸 創部第1期 4月1週（1年生だけの挑戦）</span>
                    <h1 class="ceremony-main-title">🌸 甦る名門！1年生主将と、埃を払った道場</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 武道場 ｜ 創設主将：${escapeHtml(captain ? captain.name : 'あなた')}（1年）</div>
                </div>

                <div class="ceremony-card">
                    <div class="ceremony-art-wrap is-zoomable-art" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('img/story/prologue_revival.png', '廃部道場の復活');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="img/story/prologue_revival.png" alt="廃部道場の復活" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">🥋</span>
                            <span class="art-fallback-title">廃部からの再興</span>
                        </div>
                        <div class="ceremony-tagline-overlay">〜閉ざされていた扉が今、開かれる。先輩なき道場から始まる、俺たちの全国制覇〜</div>
                        <button type="button" class="btn-replay-prologue-anime" onclick="event.stopPropagation(); window.KendoClub.replayPrologueVideo()" title="創部オープニングアニメをもう一度再生する">
                            🎬 アニメをもう一度観る
                        </button>
                    </div>

                    <div class="ceremony-scroll-body">
                        <div class="ceremony-speech-box">
                            <div class="speech-header">📜 【情景：錆びた鍵と、舞い上がる埃】</div>
                            <p class="speech-content">
                                高校に入学したばかりの春、校舎の片隅で重い南京錠が掛けられていた武道場。<br>
                                ギィと錆びた音を立てて扉を開けると、そこには舞い上がる埃の粒子と、差し込む春の柔らかな日差し。<br>
                                奥の壁には、かつて全国を制覇した黄金期の歴代木札と、色褪せつつも威厳を放つ優勝旗が静かに眠っていた。<br><br>
                                「先輩たちは一人もいない。部員もまだ俺たち${totalCount}人だけだ。<br>
                                だけど……ここから俺たちの全国制覇を始めよう！<br>
                                まずは他部から助っ人を集めて、5人のチームを作るんだ！」
                            </p>
                        </div>

                        <div class="prologue-dialogues-box event-dialogues-list">
                            <div class="event-dialogue-item is-captain has-member-photo">
                                <div class="event-dialogue-avatar-col">
                                    ${captainPhoto}
                                </div>
                                <div class="event-dialogue-content-col">
                                    <div class="event-speaker-badge">
                                        <span class="speaker-role-tag">👑 主将</span>
                                        <span class="speaker-name">${escapeHtml(captain ? captain.name : 'あなた')}</span>
                                        <span class="speaker-grade">(1年)</span>
                                    </div>
                                    <div class="event-dialogue-bubble">
                                        「今日からここが俺たちの道場だ！先輩がいないなら、俺たち1年だけで新しい歴史を作ればいい！」
                                    </div>
                                </div>
                            </div>
                            <div class="event-dialogue-item has-member-photo">
                                <div class="event-dialogue-avatar-col">
                                    ${firstMatePhoto}
                                </div>
                                <div class="event-dialogue-content-col">
                                    <div class="event-speaker-badge">
                                        <span class="speaker-role-tag">⚔️ 同期</span>
                                        <span class="speaker-name">${escapeHtml(firstMate ? firstMate.name : '仲間')}</span>
                                        <span class="speaker-grade">(1年)</span>
                                    </div>
                                    <div class="event-dialogue-bubble">
                                        「ああ！でも団体戦には5人必要だ。陸上部や柔道部に声をかけて、助っ人を頼んでみよう！」
                                    </div>
                                </div>
                            </div>
                            ${secondMate ? `
                            <div class="event-dialogue-item has-member-photo">
                                <div class="event-dialogue-avatar-col">
                                    ${secondMatePhoto}
                                </div>
                                <div class="event-dialogue-content-col">
                                    <div class="event-speaker-badge">
                                        <span class="speaker-role-tag">🌱 同期</span>
                                        <span class="speaker-name">${escapeHtml(secondMate.name)}</span>
                                        <span class="speaker-grade">(1年)</span>
                                    </div>
                                    <div class="event-dialogue-bubble">
                                        「掛け持ちでも一緒に竹刀を振ってくれる仲間を集めましょう！俺たちの手で全国へ行くんだ！」
                                    </div>
                                </div>
                            </div>` : ''}
                        </div>

                        <div class="newteam-meta-box">
                            <div class="newteam-meta-title">⚔️ 【新生剣道部 創設メンバー】</div>
                            <div class="newteam-meta-grid">
                                <div class="meta-item">
                                    <span class="meta-label">創設主将</span>
                                    <span class="meta-val">👑 ${escapeHtml(captain ? captain.name : 'あなた')} (1年)</span>
                                </div>
                                <div class="meta-item">
                                    <span class="meta-label">初期部員</span>
                                    <span class="meta-val">全${totalCount}名（1年生のみ / 上級生: 0名）</span>
                                </div>
                                <div class="meta-item">
                                    <span class="meta-label">団体戦枠</span>
                                    <span class="meta-val">${needHelpers > 0 ? `⚠️ あと${needHelpers}名不足（他部から助っ人勧誘可能）` : '✅ 5名揃いました！'}</span>
                                </div>
                            </div>
                        </div>

                        <div class="ceremony-actions">
                            <button type="button" class="btn-ceremony-launch pulse-gold" onclick="window.KendoClub.proceedFromPrologueToDashboard()">
                                🏠 道場の埃を払い、稽古を始める（道場へ）
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function proceedFromPrologueToDashboard() {
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 高校生らしい部活イベント画面描画
    // ───────────────────────────────────────────
    function renderEventScene(container) {
        const data = ClubState.currentEventData;
        if (!data) {
            ClubState.viewPhase = 'dashboard';
            renderClubUI();
            return;
        }

        const dialoguesHtml = (data.dialogues || []).map((d) => {
            // memberId または名前から対象部員を取得
            let member = null;
            const isSenior = !!(d.isSenior || d.retiredMember);
            if (d.retiredMember) {
                member = d.retiredMember;
            } else if (d.memberId) {
                member = ClubState.members.find((m) => m.id === d.memberId);
            }
            if (!member) {
                if (d.speakerRole === '主将' || (d.speaker && d.speaker.includes('主将'))) {
                    member = ClubState.members.find((m) => m.isPlayer);
                } else {
                    member = ClubState.members.find((m) => m.name === d.speaker);
                }
            }

            const isCaptain = !isSenior && (!!(member && member.isPlayer) || (d.speaker && d.speaker.includes('主将')));
            const roleLabel = isSenior ? '🎓 卒業生' : (isCaptain ? '👑 主将' : (member ? '⚔️ 部員' : (d.speaker.includes('OB') ? '🥋 招待' : '👤')));

            let avatarHtml = '';
            if (member && window.FaceGenerator) {
                const faceSvg = window.FaceGenerator.getMemberFaceSvg(member, 30, 40, {
                    withFrame: true,
                    schoolName: ClubState.schoolName || '青雲高校',
                    stampText: isSenior ? '卒業生' : (member.isPlayer ? '主将証' : '手帳')
                });
                avatarHtml = `
                    <span class="student-photo-frame ${isSenior ? 'is-senior' : ''}" title="${escapeHtml(member.name)}の生徒手帳を開く" onclick="event.stopPropagation(); if (window.KendoClub && window.KendoClub.showMemberHandbook) { window.KendoClub.showMemberHandbook('${member.id}'); } else if (window.FaceGenerator) { window.FaceGenerator.showHandbookModal(window.ClubState.members.find(m => m.id === '${member.id}')); }">
                        ${faceSvg}
                    </span>
                `;
            } else {
                const icon = isSenior ? '🎓' : (d.speaker.includes('OB') ? '🥋' : '👤');
                avatarHtml = `
                    <div class="event-fallback-avatar ${isSenior ? 'is-senior' : ''}" title="${escapeHtml(d.speaker)}">
                        <span class="fallback-icon">${icon}</span>
                    </div>
                `;
            }

            return `
                <div class="event-dialogue-item ${isCaptain ? 'is-captain' : ''} ${isSenior ? 'is-senior' : ''} ${member ? 'has-member-photo' : ''}">
                    <div class="event-dialogue-avatar-col">
                        ${avatarHtml}
                    </div>
                    <div class="event-dialogue-content-col">
                        <div class="event-speaker-badge">
                            <span class="speaker-role-tag">${roleLabel}</span>
                            <span class="speaker-name">${escapeHtml(d.speaker)}</span>
                            ${isSenior ? '<span class="speaker-grade">(3年生・卒業生)</span>' : (member && member.grade ? `<span class="speaker-grade">(${member.grade}年)</span>` : '')}
                        </div>
                        <div class="event-dialogue-bubble">
                            ${escapeHtml(d.text)}
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const retiredSeniorsHtml = (data.retiredSeniors && data.retiredSeniors.length > 0) ? `
            <div class="graduating-seniors-box">
                <div class="seniors-box-header">
                    <span class="seniors-header-icon">🎓</span>
                    <span class="seniors-header-title">卒業を迎える先輩たち</span>
                    <span class="seniors-header-sub">（前年9月に引退した3年生元部員）</span>
                </div>
                <div class="graduating-seniors-grid">
                    ${data.retiredSeniors.map((senior) => {
                        const faceSvg = window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(senior, 50, 66, {
                            withFrame: true,
                            schoolName: ClubState.schoolName || '青雲高校',
                            stampText: '卒業生'
                        }) : '<span style="font-size:28px;">🎓</span>';
                        const stanceLabel = senior.favStance === 'jodan' ? '上段' : (senior.favStance === 'waki' ? '下段' : '中段');
                        const roleBadge = senior.wasPlayer ? '👑 元主将' : '⚔️ 先輩';
                        const combatPower = (typeof getMemberCombatPower === 'function')
                            ? Math.round(getMemberCombatPower(senior))
                            : Math.round(((senior.str || 10) + (senior.agi || 10) + (senior.spi || 10)) * 3);
                        return `
                            <div class="graduating-senior-card" onclick="event.stopPropagation(); if (window.KendoClub && window.KendoClub.showMemberHandbook) window.KendoClub.showMemberHandbook('${senior.id}');" title="${escapeHtml(senior.name)}の生徒手帳を開く">
                                <div class="senior-card-avatar">
                                    ${faceSvg}
                                </div>
                                <div class="senior-card-info">
                                    <div class="senior-card-role-row">
                                        <span class="senior-badge ${senior.wasPlayer ? 'is-captain' : ''}">${roleBadge}</span>
                                        <span class="senior-stance-badge">構え: ${stanceLabel}</span>
                                    </div>
                                    <div class="senior-card-name">${escapeHtml(senior.name)}</div>
                                    <div class="senior-card-stats">
                                        <span class="senior-stat-item">戦力: <strong>${combatPower}</strong></span>
                                        ${senior.favSpecialTech ? `<span class="senior-tech-item">秘技: ${escapeHtml(senior.favSpecialTech)}</span>` : ''}
                                    </div>
                                </div>
                                <div class="senior-card-graduate-seal">🎓 卒業</div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        ` : '';

        container.innerHTML = `
            <div class="ceremony-container event-scene-container">
                <div class="ceremony-opening-banner event-scene-banner">
                    <span class="ceremony-season-pill">${escapeHtml(data.seasonTag || '高校生イベント')}</span>
                    <h1 class="ceremony-main-title">${escapeHtml(data.title)}</h1>
                    <div class="ceremony-venue-tag">📍 ${escapeHtml(ClubState.schoolName)} 剣道部 ｜ ${ClubState.year}年目 ${ClubState.month}月 ${ClubState.week}週</div>
                </div>

                <div class="ceremony-card event-scene-card event-cinematic-card">
                    <!-- 【上部】画面幅いっぱいの超ワイドイラスト -->
                    <div class="ceremony-art-wrap event-art-wrap event-art-fullwidth" title="クリックしてイラストを拡大表示" onclick="window.KendoClub.showEventArtModal('${escapeHtml(data.image)}', '${escapeHtml(data.fallbackTitle || data.title)}');">
                        <div class="event-art-zoom-badge">🔍 拡大</div>
                        <img class="ceremony-art-img" src="${escapeHtml(data.image)}" alt="${escapeHtml(data.fallbackTitle || data.title)}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                        <div class="ceremony-art-fallback event-art-fallback" style="display:none;">
                            <span class="art-fallback-icon">${data.fallbackIcon || '🥋'}</span>
                            <span class="art-fallback-title">${escapeHtml(data.fallbackTitle || data.title)}</span>
                        </div>
                        <div class="ceremony-tagline-overlay">${escapeHtml(data.tagline || '')}</div>
                    </div>

                    <!-- 【下部】イラストの真下に配置される情景・部員たちの声・効果・ボタン -->
                    <div class="event-bottom-area">
                        <div class="event-bottom-grid">
                            <!-- 下部・左: 情景ナレーション ＆ イベント効果 ＆ (3月のみ)卒業生一覧 -->
                            <div class="event-bottom-left">
                                <div class="event-narration-box">
                                    <div class="narration-header">📖 【情景】</div>
                                    <p class="narration-content">${data.narration || ''}</p>
                                </div>

                                <div class="event-bonus-card">
                                    <div class="event-bonus-header">✨ 【イベント効果】</div>
                                    <div class="event-bonus-desc">${escapeHtml(data.effectsDesc || '')}</div>
                                </div>

                                ${retiredSeniorsHtml}
                            </div>

                            <!-- 下部・右: 部員たちの声（枠内スクロール） -->
                            <div class="event-bottom-right">
                                ${dialoguesHtml ? `
                                    <div class="event-dialogues-box">
                                        <div class="dialogues-header">💬 【部員たちの声】</div>
                                        <div class="event-dialogues-list">
                                            ${dialoguesHtml}
                                        </div>
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <div class="ceremony-actions event-actions">
                            ${(data.id === 'autumn_practice_match' && (ClubState.members || []).length >= 5) ? `
                                <button type="button" class="btn-ceremony-launch pulse-gold btn-event-complete" onclick="window.KendoClub.startPracticeMatchFromEvent();">
                                    ⚔️ 合同練習試合（団体戦）へ出陣する！
                                </button>
                                <button type="button" class="btn-event-skip" onclick="window.KendoClub.completeEvent();" title="試合を行わず合同稽古の効果のみ受け取って道場へ戻ります">
                                    ⏭️ 試合をスキップ（稽古効果のみ）
                                </button>
                            ` : `
                                <button type="button" class="btn-ceremony-launch pulse-gold btn-event-complete" onclick="window.KendoClub.completeEvent();">
                                    🥋 稽古へ戻る（効果を反映）
                                </button>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // マンツーマン特訓：双方向パラメータ鍛錬ヘルパー
    // お互いに「相手のほうが高いパラメータ」を +1〜+2 強化し、双方の調子を改善
    // ───────────────────────────────────────────
    function applyMutualSpecialTrainingBonus(memberA, memberB) {
        const STAT_COMPARE_LIST = [
            { category: 'base', key: 'str', label: '腕力' },
            { category: 'base', key: 'agi', label: '敏捷' },
            { category: 'base', key: 'spi', label: '気魄' },
            { category: 'skill', key: 'men', label: '面' },
            { category: 'skill', key: 'kote', label: '小手' },
            { category: 'skill', key: 'do', label: '胴' },
            { category: 'skill', key: 'tsuki', label: '突き' },
        ];

        const getVal = (m, item) => item.category === 'base'
            ? (m[item.key] || 0)
            : (m.skills ? (m.skills[item.key] || 0) : 0);

        const addVal = (m, item, amount) => {
            return applyCappedStatDelta(m, item.category, item.key, amount);
        };

        // 公平比較のため比較前スナップショットを取得
        const snapA = {};
        const snapB = {};
        STAT_COMPARE_LIST.forEach((item) => {
            snapA[item.key] = getVal(memberA, item);
            snapB[item.key] = getVal(memberB, item);
        });

        const gainsA = [];
        const gainsB = [];

        STAT_COMPARE_LIST.forEach((item) => {
            const aVal = snapA[item.key];
            const bVal = snapB[item.key];
            if (aVal > bVal) {
                // Aのほうが高い項目 → Bを鍛える
                const actual = addVal(memberB, item, Math.random() < 0.4 ? 2 : 1);
                if (actual > 0) gainsB.push(`${item.label}+${actual}`);
            } else if (bVal > aVal) {
                // Bのほうが高い項目 → Aを鍛える
                const actual = addVal(memberA, item, Math.random() < 0.4 ? 2 : 1);
                if (actual > 0) gainsA.push(`${item.label}+${actual}`);
            }
        });

        improveCondition(memberA);
        improveCondition(memberB);

        return { gainsA, gainsB };
    }

    // ───────────────────────────────────────────
    // 試合開始前 吹き出しセリフ生成（モード・大会・ポジション・学年・個性・助っ人対応）
    // ───────────────────────────────────────────
    const lastClubPreMatchSpeech = { player: null, enemy: null };

    const CLUB_ARCHETYPE_QUOTES = {
        power: [
            '「力強い一撃で押し切る！覚悟して受けろ！」',
            '「渾身の振り下ろし、受け止められるか！？」',
            '「小細工なし！真っ向から力で叩き割る！」',
            '「気迫と剛剣で一本を奪いにいく！」',
        ],
        speed: [
            '「一瞬の起こり、電光石火で捉えてみせる！」',
            '「速さの勝負なら負けない！隙は見逃さないぞ！」',
            '「踏み込みの鋭さで先手を取る！お願いします！」',
            '「まばたきする間に小手を決めてやる！」',
        ],
        spirit: [
            '「心を乱さず、不動心で立ち合います！」',
            '「どれだけ競り合っても、最後の一本は譲らない！」',
            '「気魄では一歩も引かない！全力でいきます！」',
            '「粘り強く間合いを詰めて、好機を逃さない！」',
        ],
        tsuki: [
            '「針の穴を通すような一突き、見せてやる！」',
            '「喉元のわずかな隙……見逃すものか！」',
            '「精密な剣先で一気に勝負を決める！」',
            '「鋭い突きの一閃、受けてみろ！」',
        ],
        counter: [
            '「打ってくる瞬間こそ好機……後の先で制す！」',
            '「焦って飛び込めば、返し胴の餌食ですよ。」',
            '「低く構えて静かに待つ。さあ、どう来る？」',
            '「相手の力を利用して一本を取るまでだ！」',
        ],
        allround: [
            '「基本に忠実に、真っ直ぐ一本を狙います！」',
            '「心技体、すべてのバランスで上回ってみせる！」',
            '「どんな構えにも柔軟に対応する！お願いします！」',
            '「正々堂々、磨き上げた正統の剣で勝負だ！」',
        ],
        talent: [
            '「まだまだ伸び盛り！今の全力でぶつかります！」',
            '「この一戦で、また一段強くなってみせる！」',
            '「経験の差は勢いで覆す！お願いします！」',
            '「自分の可能性を信じて、思い切り打ち込みます！」',
        ],
    };

    const CLUB_DUAL_QUOTES = {
        '陸上部': [
            '「陸上で鍛えた踏み込みの速さ、見せてやる！」',
            '「瞬発力なら誰にも負けない！一気に間合いを詰める！」',
            '「スプリント仕込みの飛び込み面、受けてみろ！」',
        ],
        '柔道部': [
            '「柔道仕込みの体幹と当たり、なめるなよ！」',
            '「鍔迫り合いでも力負けはしない！真っ向勝負だ！」',
            '「ぶつかり合いの強さなら負けない！いきます！」',
        ],
        '野球部': [
            '「バット並みのフルスイングで面を打ち抜く！」',
            '「狙い球を絞るように、一本だけを狙い撃つぜ！」',
            '「野球で鍛えた振り抜きの速さ、見せてやる！」',
        ],
        '吹奏楽部': [
            '「気合の声量と呼吸の深さなら負けません！」',
            '「いいリズムで攻める！肺活量全開でいきます！」',
            '「道場に響く気合の一撃、受けてください！」',
        ],
        '卓球部': [
            '「卓球で鍛えた反射速度で、手元を射抜きます！」',
            '「動体視力には自信あり！出ばなを見切ってみせる！」',
            '「相手の動き出し、コンマ一秒で反応してやる！」',
        ],
        '将棋部': [
            '「三手先まで読ませてもらった……詰みにいく！」',
            '「盤面を読むように、次の打突を見抜きますよ。」',
            '「焦りは悪手。静かに王手を懸けにいきます。」',
        ],
    };

    const CLUB_TEAM_POS_QUOTES = {
        '先鋒': [
            '「先鋒の役目は勢いをつけること！初戦、獲るぞ！」',
            '「チームに最高の流れを持ってくる！お願いします！」',
            '「先陣は任せてくれ！真っ先に一本を奪う！」',
        ],
        '次鋒': [
            '「先鋒の想いを繋ぐ！次鋒戦、全力でいきます！」',
            '「流れをさらに引き寄せてみせる！お願いします！」',
            '「ここから一気に主導権を握るぞ！」',
        ],
        '中堅': [
            '「勝負の分かれ目となる中堅戦、確実に獲る！」',
            '「ここが正念場だ！チームのために一本奪う！」',
            '「中堅の意地、真っ向勝負で見せてやる！」',
        ],
        '副将': [
            '「大将へ最高の形で繋ぐ！一歩も引かないぞ！」',
            '「副将として背負うものは重い……全力で決める！」',
            '「ここで勝負を決める気概でいく！お願いします！」',
        ],
        '大将': [
            '「仲間が繋いだ想い、大将の俺が必ず決め切る！」',
            '「すべてを背負って立つのが大将だ！いざ勝負！」',
            '「最後の一本、全力で掴み取ってみせる！」',
        ],
    };

    function pickClubQuoteCandidate(pool, avoidList = []) {
        const items = (pool || []).filter(Boolean);
        if (items.length === 0) return '';
        const avoidSet = new Set(avoidList.filter(Boolean));
        const filtered = items.filter((q) => !avoidSet.has(q));
        const candidates = filtered.length > 0 ? filtered : items;
        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    function buildPreMatchQuote(speaker, opponent, ctx = {}) {
        const side = ctx.side === 'enemy' ? 'enemy' : 'player';
        const mode = ctx.mode || 'team';
        const avoid = [lastClubPreMatchSpeech[side], ctx.excludeQuote].filter(Boolean);

        const sName = (speaker && (speaker.shortName || speaker.name)) || '選手';
        const oName = (opponent && (opponent.shortName || opponent.name)) || '相手';
        const sGrade = Number(speaker && speaker.grade) || 0;
        const oGrade = Number(opponent && opponent.grade) || 0;
        const fatigue = Number(ctx.fatigue !== undefined ? ctx.fatigue : (speaker && speaker.fatigue)) || 0;
        const isCaptain = !!(speaker && speaker.isPlayer);
        const oppIsCaptain = !!(opponent && opponent.isPlayer);
        const rName = ctx.roundName || '';
        const isFinal = rName.includes('決勝') && !rName.includes('準決勝') && !rName.includes('準々決勝');
        const isSemi = rName.includes('準決勝');
        const isNational = ctx.tournamentType === 'national';

        const modePool = [];
        const traitPool = [];

        // 1. モード・状況別の文脈セリフ
        if (mode === 'specialPractice') {
            if (oppIsCaptain) {
                modePool.push(
                    '「主将、胸を貸してください！全力で一本を狙います！」',
                    '「主将相手でも容赦しません！今日こそ一本取ります！」',
                    '「主将の剣、間近で盗ませてもらいます！お願いします！」',
                    '「日々の稽古の成果、主将にぶつけます！」',
                    '「主将に一泡吹かせてみせます！よろしくお願いします！」'
                );
            } else if (isCaptain) {
                modePool.push(
                    `「${oName}、遠慮はいらない！全力で打ち込んでこい！」`,
                    '「主将として受けて立つ！お互い限界まで高め合おう！」',
                    '「いい目をしてるな。手加減なしでいくぞ！」',
                    `「${oName}の成長、この竹刀で確かめさせてもらう！」`,
                    '「一本に懸ける気迫、見せてくれ！お願いします！」'
                );
            } else if (sGrade && oGrade && sGrade > oGrade) {
                modePool.push(
                    `「${oName}、先輩の壁は厚いぞ！全力でかかってこい！」`,
                    '「稽古に上下はなし！先輩として本気で受けて立つ！」',
                    '「いい打ち込みを期待してるぞ！よろしくお願いします！」'
                );
            } else if (sGrade && oGrade && sGrade < oGrade) {
                modePool.push(
                    `「${oName}先輩、胸を貸してください！全力でいきます！」`,
                    '「先輩に食らいついて、一本奪ってみせます！」',
                    '「遠慮なく打ち込みます！よろしくお願いします！」'
                );
            } else {
                modePool.push(
                    `「${oName}、お互いに高め合おう！全力で一本を狙うぞ！」`,
                    '「同門だからこそ本気勝負だ！よろしくお願いします！」',
                    `「${oName}にだけは負けたくない！全力でいくぞ！」`,
                    '「今日の稽古で一番熱い立ち合いにしよう！」',
                    '「手の内は知ってるつもりだ。さあ、勝負だ！」'
                );
            }
        } else if (mode === 'kachinuki') {
            if (ctx.isChampion) {
                if ((ctx.wins || 0) >= 2) {
                    modePool.push(
                        `「ここまで${ctx.wins}連勝！この勢いのまま頂点まで駆け抜ける！」`,
                        `「${ctx.wins}連勝の意地がある！まだ誰にも座は渡さない！」`
                    );
                }
                modePool.push(
                    '「この座は誰にも譲らない！次の挑戦者も退けてみせる！」',
                    '「連戦でも気合は落ちない！真っ向から受けて立つ！」',
                    '「勝ち抜いて大将の座を掴む！全力で来い！」',
                    '「レギュラーの座は譲らない！全力で一本を奪いにいく！」'
                );
            } else {
                modePool.push(
                    '「レギュラーの座は譲らない！全力で一本を奪いにいく！」',
                    '「ここで勝って番付を塗り替えてみせる！お願いします！」',
                    '「挑戦者らしく、恐れず一気に踏み込むだけだ！」',
                    '「下剋上を果たして、正選手の切符を掴み取る！」',
                    `「${oName}の連勝、ここで止めてみせる！」`
                );
            }
        } else if (mode === 'intraClub') {
            modePool.push(
                '「同じ道場で鍛えた仲間だからこそ、全力で打ち合う！」',
                '「普段の稽古とは違う本気の一本、見せてやる！」',
                '「手の内は知り尽くしている……最後は気迫の勝負だ！」',
                '「同門対決でも一歩も譲らない！よろしくお願いします！」',
                oppIsCaptain
                    ? '「主将、公式戦の舞台で全力勝負をお願いします！」'
                    : '「仲間同士、最高の試合にしよう！お願いします！」'
            );
        } else if (mode === 'individual') {
            if (isFinal) {
                modePool.push(
                    isNational
                        ? '「ついに全国決勝……日本一の栄冠、この手で掴む！」'
                        : '「決勝戦！地区最強の称号を懸けて、全力でいく！」',
                    '「最後の大一番！悔いのない一撃を叩き込む！」',
                    '「頂点まであと一歩……すべてを懸けて立ち合います！」'
                );
            } else if (isSemi) {
                modePool.push(
                    '「決勝の舞台は目前！ここで絶対に負けるわけにはいかない！」',
                    '「準決勝、強豪相手でも臆せず踏み込むのみ！」',
                    '「ここまで来たんだ、頂点を目指して全力で勝負だ！」'
                );
            } else if (isNational) {
                modePool.push(
                    '「全国インターハイの舞台……代表の誇りを懸けて戦う！」',
                    '「全国の猛者相手でも、己の剣を貫き通す！」',
                    '「全国の頂へ向け、まずはこの一戦を勝ち抜く！」'
                );
            }
            if (sGrade === 3) {
                modePool.push(
                    '「高校3年間、この日のために鍛えてきた！簡単には通さんぞ！」',
                    '「最後の夏、一片の悔いも残さない！全力でいきます！」',
                    '「3年間の集大成……すべてをこの一本に込める！」'
                );
            } else if (sGrade === 2) {
                modePool.push(
                    '「上級生相手でも怯まない！2年の意地を見せてやる！」',
                    '「積み重ねてきた稽古を信じて、一本取りにいく！」'
                );
            } else if (sGrade === 1) {
                modePool.push(
                    '「1年生らしく、失うものはない！思い切りぶつかります！」',
                    '「学年なんて関係ない！全力の一本を狙いにいく！」'
                );
            }
            modePool.push(
                '「個人戦は己との戦い……迷わず真っ直ぐ勝負だ！」',
                '「一戦必勝！磨き上げた技で一本を奪いにいく！」',
                '「お願いします！悔いのない全力勝負をしよう！」'
            );
        } else {
            // 団体戦（team）
            const posKey = (ctx.posName || '').replace(/[^先次中副大鋒堅将]/g, '');
            if (CLUB_TEAM_POS_QUOTES[posKey]) {
                modePool.push(...CLUB_TEAM_POS_QUOTES[posKey]);
            }
            if (isFinal) {
                modePool.push(
                    isNational
                        ? '「全国制覇まであと一勝！チームの誇りを懸けて戦う！」'
                        : '「優勝旗は俺たちが掴む！決勝戦、全力でいくぞ！」',
                    '「全員の想いを竹刀に乗せて、頂点を勝ち取る！」'
                );
            } else if (isSemi) {
                modePool.push(
                    '「決勝進出を懸けた大一番！一歩も引かないぞ！」',
                    '「ここまで来たチームの底力、見せてやる！」'
                );
            } else if (isNational) {
                modePool.push(
                    '「全国大会の舞台……県代表の名に懸けて負けられない！」',
                    '「全国の強豪相手でも、我らの剣道で真っ向勝負だ！」'
                );
            }
            modePool.push(
                '「仲間と積み上げてきた我らの剣道、受けてみろ！」',
                '「チーム一丸で掴む勝利！まずはこの一戦を獲る！」',
                '「仲間の声援を背に、真っ直ぐ一本を狙いにいく！」',
                '「お願いします！悔いのない立ち合いをしよう！」'
            );
        }

        // 2. キャラクター個性（助っ人部活 / アーキタイプ / 主将・疲労フレーバー）
        if (speaker && speaker.isClubDual && speaker.originalClub && CLUB_DUAL_QUOTES[speaker.originalClub]) {
            traitPool.push(...CLUB_DUAL_QUOTES[speaker.originalClub]);
        }
        const archId = speaker && speaker.archetypeId;
        if (archId && CLUB_ARCHETYPE_QUOTES[archId]) {
            traitPool.push(...CLUB_ARCHETYPE_QUOTES[archId]);
        }
        if (isCaptain && (mode === 'team' || mode === 'individual')) {
            traitPool.push(
                '「主将として、背中でチームを引っ張ってみせる！」',
                '「みんなに勝利を持ち帰る！お願いします！」'
            );
        }
        if (fatigue >= 60) {
            traitPool.push(
                '「息は上がっても、気迫は折れない！まだ戦える！」',
                '「疲れを言い訳にはしない……気力で一本取る！」'
            );
        }

        // 文脈プールと個性プールをバランス良く選択（決勝・特訓・勝ち抜きは文脈寄り 65% / 個性 35%、通常戦は 55% / 45%）
        const preferModeRatio = (isFinal || isSemi || mode === 'specialPractice' || mode === 'kachinuki') ? 0.65 : 0.55;
        let chosen = '';
        if (traitPool.length > 0 && modePool.length > 0) {
            const primary = Math.random() < preferModeRatio ? modePool : traitPool;
            const secondary = primary === modePool ? traitPool : modePool;
            chosen = pickClubQuoteCandidate(primary, avoid) || pickClubQuoteCandidate(secondary, avoid);
        } else {
            chosen = pickClubQuoteCandidate(modePool.length > 0 ? modePool : traitPool, avoid);
        }

        if (!chosen) {
            chosen = '「お願いします！全力で勝負します！」';
        }
        lastClubPreMatchSpeech[side] = chosen;
        return chosen;
    }

    // ───────────────────────────────────────────
    // マンツーマン指名特訓：実戦稽古（試合・自動観戦・即時判定・任意ペア対応）
    // ───────────────────────────────────────────
    function startSpecialPracticeBout(partnerAIdOrTargetId, partnerBIdOrMode, maybeMode) {
        // 後方互換：2引数 (targetId, mode) または 3引数 (partnerAId, partnerBId, mode) に対応
        let partnerAId, partnerBId, mode;
        if (maybeMode !== undefined || (partnerBIdOrMode && !['manual', 'spectate', 'instant'].includes(partnerBIdOrMode))) {
            partnerAId = partnerAIdOrTargetId;
            partnerBId = partnerBIdOrMode;
            mode = maybeMode || 'manual';
        } else {
            const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
            partnerAId = captain ? captain.id : null;
            partnerBId = partnerAIdOrTargetId;
            mode = partnerBIdOrMode || 'manual';
        }

        let fighterA = ClubState.members.find((m) => m.id === partnerAId);
        let fighterB = ClubState.members.find((m) => m.id === partnerBId);
        if (!fighterA || !fighterB) return;
        if (fighterA.id === fighterB.id) return;

        ClubState.selectedSpecialPartnerAId = fighterA.id;
        ClubState.selectedSpecialTargetId = fighterB.id;

        // ペアに主将が含まれていて主将がB側にいる場合は、常に主将を赤側（fighterA）に配置して操作・表示を統一
        if (!fighterA.isPlayer && fighterB.isPlayer) {
            const tmp = fighterA;
            fighterA = fighterB;
            fighterB = tmp;
        }

        const hasCaptain = !!(fighterA.isPlayer || fighterB.isPlayer);
        // 主将が含まれない仲間同士ペアで manual が指定された場合は安全に spectate へフォールバック
        if (!hasCaptain && mode === 'manual') {
            mode = 'spectate';
        }

        // 即時判定モードの場合は試合画面へ遷移せず、その場でシミュレートして完了
        if (mode === 'instant') {
            executeSpecialPracticeInstant(fighterA.id, fighterB.id);
            return;
        }

        // 試合画面へ遷移する直前に、現在の部員一覧の横スクロール位置および練習メニュー画面の縦スクロール位置を確実に記録
        captureDashboardScroll();
        const curGrid = document.querySelector('.club-members-grid');
        if (curGrid && curGrid.clientWidth > 0) {
            ClubState.memberGridScrollLeft = curGrid.scrollLeft;
        }

        // 特訓相手部員の得意構えに応じたAIパターン
        const stance = fighterB.favStance || fighterB.stance || 'chudan';
        let enemyPatterns = [];
        if (stance === 'jodan') {
            enemyPatterns = [
                { stance: 'jodan', hint: `🔥【上段の構え】${fighterB.name}は頭上に構え「上段面」を狙っている！`, isDanger: true, weights: { 面: 60, 小手: 25, 胴: 15, 防御: 0, 崩し: 0, 突き: 0 } },
                { stance: 'chudan', hint: `⚖️【中段の構え】${fighterB.name}は中段に戻りつつ「面」か「小手」を狙っている…`, isDanger: false, weights: { 面: 45, 小手: 35, 胴: 15, 防御: 5, 崩し: 0, 突き: 0 } },
            ];
        } else if (stance === 'waki') {
            enemyPatterns = [
                { stance: 'waki', hint: `🌊【下段の構え】${fighterB.name}は竹刀を低く構え「後の先防御」か「抜き胴」を狙っている！`, isDanger: false, weights: { 防御: 50, 胴: 30, 小手: 15, 面: 5, 崩し: 0, 突き: 0 } },
                { stance: 'chudan', hint: `⚖️【中段の構え】${fighterB.name}は間合いを測りながら鋭い「小手」を狙う！`, isDanger: false, weights: { 小手: 50, 防御: 25, 面: 15, 胴: 10, 崩し: 0, 突き: 0 } },
            ];
        } else {
            enemyPatterns = [
                { stance: 'chudan', hint: `⚖️【中段の構え】${fighterB.name}は真っ直ぐ「面」か「小手」を狙っている！`, isDanger: false, weights: { 面: 45, 小手: 30, 胴: 15, 防御: 10, 崩し: 0, 突き: 0 } },
                { stance: 'chudan', hint: `🛡️【中段の構え】${fighterB.name}は守りを固めつつ隙を伺っている…`, isDanger: false, weights: { 防御: 40, 面: 30, 小手: 20, 胴: 10, 崩し: 0, 突き: 0 } },
            ];
        }

        const enemyArmorTheme = fighterB.armorTheme || {
            doStops: ['#1e293b', '#334155', '#475569', '#1e293b', '#0f172a'],
            muneFill: '#0f172a',
            muneStitch: 'rgba(56, 189, 248, 0.85)',
            tareLine: 'rgba(56, 189, 248, 0.65)',
        };

        const playerQuote = buildPreMatchQuote(fighterA, fighterB, {
            side: 'player',
            mode: 'specialPractice',
            tournamentType: 'dojo',
        });
        const enemyQuote = buildPreMatchQuote(fighterB, fighterA, {
            side: 'enemy',
            mode: 'specialPractice',
            tournamentType: 'dojo',
            excludeQuote: playerQuote,
        });

        if (window.KendoGameEngine && window.KendoGameEngine.startCustomMatch) {
            window.KendoGameEngine.startCustomMatch({
                isIndividual: false,
                isIntraClub: true,
                isSpecialPractice: true,
                isSpectating: (mode === 'spectate'),
                roundName: (mode === 'spectate' ? 'マンツーマン特訓（自動観戦）' : 'マンツーマン特訓'),
                boutPosName: (mode === 'spectate' ? '相互特訓（観戦）' : '相互特訓'),
                tournamentType: 'dojo',
                playerData: {
                    id: fighterA.id,
                    face: fighterA.face,
                    name: fighterA.name,
                    grade: fighterA.grade || 1,
                    schoolName: ClubState.schoolName,
                    prefecture: ClubState.prefecture,
                    roleTitle: [fighterA.isPlayer ? '主将' : '', fighterA.isClubDual ? `${fighterA.originalClub || '他部'}助っ人` : (fighterA.archetypeName || '')].filter(Boolean).join('・') || `${fighterA.grade || 1}年`,
                    styleTag: `${(fighterA.favStance || fighterA.stance) === 'jodan' ? '上段' : (fighterA.favStance || fighterA.stance) === 'waki' ? '下段の構え' : '中段'}の気迫`,
                    baseMaxHealth: fighterA.maxHealth || 6,
                    maxHealth: getEffectiveMaxHealth(fighterA),
                    fatigue: fighterA.fatigue || 0,
                    initialKiai: 0,
                    favStance: fighterA.favStance || 'chudan',
                    skills: fighterA.skills,
                    specialTechnique: fighterA.specialTechnique,
                    introQuote: playerQuote,
                    str: fighterA.str,
                    agi: fighterA.agi,
                    spi: fighterA.spi,
                    armorTheme: fighterA.armorTheme,
                },
                enemyData: {
                    id: fighterB.id,
                    face: fighterB.face,
                    originalMember: fighterB,
                    name: `${ClubState.schoolName}・${fighterB.name}`,
                    schoolName: ClubState.schoolName,
                    prefecture: ClubState.prefecture,
                    shortName: fighterB.name,
                    grade: fighterB.grade || 1,
                    role: [fighterB.isPlayer ? '主将' : '', fighterB.isClubDual ? `${fighterB.originalClub || '他部'}助っ人` : (fighterB.archetypeName || '')].filter(Boolean).join('・') || (fighterB.grade ? `${fighterB.grade}年` : '部員'),
                    rank: '',
                    styleTag: `${stance === 'jodan' ? '上段' : stance === 'waki' ? '下段の構え' : '中段'}の気迫`,
                    baseMaxHealth: fighterB.maxHealth || 6,
                    maxHealth: getEffectiveMaxHealth(fighterB),
                    fatigue: fighterB.fatigue || 0,
                    initialKiai: 0,
                    str: fighterB.str,
                    agi: fighterB.agi,
                    spi: fighterB.spi,
                    skills: fighterB.skills,
                    specialTechnique: fighterB.specialTechnique,
                    introQuote: enemyQuote,
                    armorTheme: enemyArmorTheme,
                    patterns: enemyPatterns,
                },
                onMatchEnd: function (result) {
                    const isAWin = result.winner === 'player';
                    const isBWin = result.winner === 'enemy';

                    const aStats = {
                        hits: (result.boutStats && result.boutStats.playerHits !== undefined) ? result.boutStats.playerHits : (isAWin ? 1 : 0),
                        blocks: (result.boutStats && result.boutStats.playerBlocks !== undefined) ? result.boutStats.playerBlocks : 0,
                        rounds: result.rounds || (result.boutStats && result.boutStats.rounds) || 3,
                        winningMove: isAWin ? (result.winningMove || '面') : null,
                        pushWins: (result.boutStats && result.boutStats.pushWins) || 0,
                        playerHpLost: (result.boutStats && result.boutStats.playerHpLost) || 0,
                        playerFatigueAdded: (result.boutStats && result.boutStats.playerFatigueAdded),
                    };

                    const bStats = {
                        hits: (result.boutStats && result.boutStats.enemyHits !== undefined) ? result.boutStats.enemyHits : (isBWin ? 1 : 0),
                        blocks: (result.boutStats && result.boutStats.enemyBlocks !== undefined) ? result.boutStats.enemyBlocks : 0,
                        rounds: result.rounds || (result.boutStats && result.boutStats.rounds) || 3,
                        winningMove: isBWin ? (result.winningMove || '面') : null,
                        pushWins: 0,
                        playerHpLost: (result.boutStats && result.boutStats.enemyHpLost) || 0,
                        playerFatigueAdded: (result.boutStats && result.boutStats.enemyFatigueAdded),
                    };

                    const realA = getRealClubMember(fighterA) || fighterA;
                    const realB = getRealClubMember(fighterB) || fighterB;

                    const aGrowth = applyBoutGrowth(realA, aStats);
                    const bGrowth = applyBoutGrowth(realB, bStats);

                    // 双方向 相互鍛錬ボーナス（お互いに相手の方が高いパラメータを +1〜+2 強化）
                    const { gainsA, gainsB } = applyMutualSpecialTrainingBonus(realA, realB);

                    const outcomeText = isAWin
                        ? `${realA.name}の一本勝ち（決まり手: ${result.winningMove || '面'}）`
                        : (isBWin ? `${realB.name}の一本勝ち（決まり手: ${result.winningMove || '面'}）` : '互角の引き分け');

                    const formatPairSummary = (growth, mutualGains) => {
                        const baseGains = (growth && growth.gainsText && growth.gainsText !== '成長なし') ? [growth.gainsText] : [];
                        const allGains = [...baseGains, ...mutualGains];
                        const fatigueAdded = (growth && growth.fatigueAdded) || 8;
                        return `【成長】${allGains.length > 0 ? allGains.join(', ') : '維持'} (疲労+${fatigueAdded}%)`;
                    };

                    const aSummary = formatPairSummary(aGrowth, gainsA);
                    const bSummary = formatPairSummary(bGrowth, gainsB);

                    // ペア以外の他部員も各自の個別稽古を実行
                    const otherMembers = ClubState.members.filter((m) => m.id !== realA.id && m.id !== realB.id);
                    applyAssignedPracticesForMembers(otherMembers);

                    const modeTag = mode === 'spectate' ? '👀【自動観戦】' : '';
                    const othersText = otherMembers.length > 0 ? `（他部員${otherMembers.length}名も各自の稽古を実行）` : '';
                    const logEntry = `【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】${modeTag}${realA.name}と${realB.name}がマンツーマン相互特訓を実施！実戦稽古（結果: ${outcomeText}）を通じて互いに高い能力を鍛え合いました！${othersText}【${realA.name}】${aSummary} 【${realB.name}】${bSummary}`;

                    ClubState.activityLog.unshift(logEntry);
                    playStatUpSound();

                    if (ClubState.pendingEventData) {
                        ClubState.currentEventData = ClubState.pendingEventData;
                        ClubState.pendingEventData = null;
                        ClubState.advanceWeekOnEventComplete = true;
                        ClubState.viewPhase = 'event_scene';
                    } else {
                        advanceCalendarWeek();
                    }
                    saveClubData();

                    if (window.KendoBGM && window.KendoBGM.stop) {
                        window.KendoBGM.stop();
                    }

                    if (window.KendoGameEngine && window.KendoGameEngine.showClubScreen) {
                        window.KendoGameEngine.showClubScreen();
                    }
                    renderClubUI();
                }
            });
        }
    }

    // ───────────────────────────────────────────
    // マンツーマン指名特訓：即時判定シミュレータ（任意ペア・双方向成長対応）
    // ───────────────────────────────────────────
    function executeSpecialPracticeInstant(partnerAIdOrTargetId, partnerBId) {
        let fighterA, fighterB;
        if (partnerBId !== undefined) {
            fighterA = ClubState.members.find((m) => m.id === partnerAIdOrTargetId);
            fighterB = ClubState.members.find((m) => m.id === partnerBId);
        } else {
            fighterA = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
            fighterB = ClubState.members.find((m) => m.id === partnerAIdOrTargetId);
        }
        if (!fighterA || !fighterB) return;
        if (fighterA.id === fighterB.id) return;

        ClubState.selectedSpecialPartnerAId = fighterA.id;
        ClubState.selectedSpecialTargetId = fighterB.id;

        const realA = getRealClubMember(fighterA) || fighterA;
        const realB = getRealClubMember(fighterB) || fighterB;

        const aPower = (typeof getMemberCombatPower === 'function') ? getMemberCombatPower(realA) : 100;
        const bPower = (typeof getMemberCombatPower === 'function') ? getMemberCombatPower(realB) : 100;

        const aFatiguePenalty = Math.max(0.6, 1.0 - (((realA.fatigue || 0) / 100) * 0.35));
        const bFatiguePenalty = Math.max(0.6, 1.0 - (((realB.fatigue || 0) / 100) * 0.35));
        const aFinal = aPower * aFatiguePenalty;
        const bFinal = bPower * bFatiguePenalty;
        const total = Math.max(1, aFinal + bFinal);
        const aWinRate = Math.min(0.92, Math.max(0.12, aFinal / total));

        const roll = Math.random();
        const aTechPool = ['面', '面', '小手', '胴'];
        if ((realA.skills?.tsuki || 0) >= 12) aTechPool.push('突き');
        const bTechPool = ['面', '小手', '小手', '胴'];
        if ((realB.skills?.tsuki || 0) >= 12) bTechPool.push('突き');

        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

        let isAWin = false;
        let isBWin = false;
        let winningMove = '面';

        if (roll < aWinRate) {
            isAWin = true;
            winningMove = pick(aTechPool);
        } else if (roll > aWinRate + 0.15) {
            isBWin = true;
            winningMove = pick(bTechPool);
        }

        const aStats = {
            hits: isAWin ? (Math.random() < 0.35 ? 2 : 1) : 0,
            blocks: Math.random() < 0.6 ? 2 : 1,
            rounds: 4,
            winningMove: isAWin ? winningMove : null,
            pushWins: Math.random() < 0.5 ? 1 : 0,
        };

        const bStats = {
            hits: isBWin ? (Math.random() < 0.35 ? 2 : 1) : 0,
            blocks: Math.random() < 0.6 ? 2 : 1,
            rounds: 4,
            winningMove: isBWin ? winningMove : null,
            pushWins: 0,
        };

        const aGrowth = applyBoutGrowth(realA, aStats);
        const bGrowth = applyBoutGrowth(realB, bStats);

        // 双方向 相互鍛錬ボーナス（お互いに相手の方が高いパラメータを +1〜+2 強化）
        const { gainsA, gainsB } = applyMutualSpecialTrainingBonus(realA, realB);

        const outcomeText = isAWin
            ? `${realA.name}の一本勝ち（決まり手: ${winningMove}）`
            : (isBWin ? `${realB.name}の一本勝ち（決まり手: ${winningMove}）` : '互角の引き分け');

        const formatPairSummary = (growth, mutualGains) => {
            const baseGains = (growth && growth.gainsText && growth.gainsText !== '成長なし') ? [growth.gainsText] : [];
            const allGains = [...baseGains, ...mutualGains];
            const fatigueAdded = (growth && growth.fatigueAdded) || 8;
            return `【成長】${allGains.length > 0 ? allGains.join(', ') : '維持'} (疲労+${fatigueAdded}%)`;
        };

        const aSummary = formatPairSummary(aGrowth, gainsA);
        const bSummary = formatPairSummary(bGrowth, gainsB);

        // ペア以外の他部員も各自の個別稽古を実行
        const otherMembers = ClubState.members.filter((m) => m.id !== realA.id && m.id !== realB.id);
        applyAssignedPracticesForMembers(otherMembers);

        const othersText = otherMembers.length > 0 ? `（他部員${otherMembers.length}名も各自の稽古を実行）` : '';
        const logEntry = `【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】⚡【即時判定】${realA.name}と${realB.name}がマンツーマン相互特訓を実施！実戦稽古（結果: ${outcomeText}）を通じて互いに高い能力を鍛え合いました！${othersText}【${realA.name}】${aSummary} 【${realB.name}】${bSummary}`;

        ClubState.activityLog.unshift(logEntry);
        playStatUpSound();

        if (ClubState.pendingEventData) {
            ClubState.currentEventData = ClubState.pendingEventData;
            ClubState.pendingEventData = null;
            ClubState.advanceWeekOnEventComplete = true;
            ClubState.viewPhase = 'event_scene';
        } else {
            advanceCalendarWeek();
        }
        saveClubData();
        renderClubUI();
    }

    // ───────────────────────────────────────────
    // 部内勝ち抜き戦（出場選手・序列決定戦：サバイバル連戦形式）
    // ───────────────────────────────────────────
    let kachinukiAutoSpectateTimer = null;
    let kachinukiAutoSpectateInterval = null;

    function clearKachinukiAutoSpectateTimers() {
        if (kachinukiAutoSpectateTimer) {
            clearTimeout(kachinukiAutoSpectateTimer);
            kachinukiAutoSpectateTimer = null;
        }
        if (kachinukiAutoSpectateInterval) {
            clearInterval(kachinukiAutoSpectateInterval);
            kachinukiAutoSpectateInterval = null;
        }
    }

    function startKachinukiAutoSpectateCountdown() {
        clearKachinukiAutoSpectateTimers();
        const kd = ClubState.kachinukiData;
        if (!ClubState.isKachinukiAutoSpectating || !kd || kd.phase !== 'running' || !kd.championId || !kd.challengerId) {
            ClubState.isKachinukiAutoSpectating = false;
            return;
        }

        let remainingSec = 3;
        const updateCountdownText = () => {
            const el = document.getElementById('kachinukiAutoSpectateCountdown');
            if (el) el.textContent = `${Math.max(1, remainingSec)}秒後`;
        };

        kachinukiAutoSpectateInterval = setInterval(() => {
            remainingSec--;
            updateCountdownText();
            if (remainingSec <= 0 && kachinukiAutoSpectateInterval) {
                clearInterval(kachinukiAutoSpectateInterval);
                kachinukiAutoSpectateInterval = null;
            }
        }, 1000);

        kachinukiAutoSpectateTimer = setTimeout(() => {
            clearKachinukiAutoSpectateTimers();
            const latestKd = ClubState.kachinukiData;
            if (ClubState.isKachinukiAutoSpectating && latestKd && latestKd.phase === 'running' && ClubState.viewPhase === 'intraclub_kachinuki') {
                launchKachinukiBout('spectate');
            }
        }, 3000);
    }

    function startKachinukiAutoSpectateRun() {
        clearKachinukiAutoSpectateTimers();
        startKachinukiRun();
        const kd = ClubState.kachinukiData;
        if (kd && kd.phase === 'running') {
            ClubState.isKachinukiAutoSpectating = true;
            launchKachinukiBout('spectate');
        }
    }

    function startKachinukiAutoSpectate() {
        clearKachinukiAutoSpectateTimers();
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running') return;
        ClubState.isKachinukiAutoSpectating = true;
        launchKachinukiBout('spectate');
    }

    function pauseKachinukiAutoSpectate() {
        clearKachinukiAutoSpectateTimers();
        ClubState.isKachinukiAutoSpectating = false;
        renderClubUI();
    }

    function launchKachinukiSpectateImmediate() {
        clearKachinukiAutoSpectateTimers();
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running') return;
        launchKachinukiBout('spectate');
    }

    function stopKachinukiAutoSpectateAndSkipToCaptain() {
        clearKachinukiAutoSpectateTimers();
        ClubState.isKachinukiAutoSpectating = false;
        if (window.KendoBGM && window.KendoBGM.stop) {
            window.KendoBGM.stop();
        }
        if (window.KendoGameEngine && window.KendoGameEngine.showClubScreen) {
            window.KendoGameEngine.showClubScreen();
        }
        skipKachinukiToCaptain();
    }

    function getKachinukiEffectiveMaxHealth(member, extraFatigue = 0) {
        if (!member) return 1;
        const base = member.maxHealth || 5;
        const totalFatigue = Math.min(100, Math.max(0, (member.fatigue || 0) + (extraFatigue || 0)));
        return Math.max(1, Math.round(base * (1 - totalFatigue / 100)));
    }

    function getMemberCurrentPositionLabel(memberId) {
        const idx = Array.isArray(ClubState.order) ? ClubState.order.indexOf(memberId) : -1;
        return idx >= 0 ? POS_NAMES[idx] : '控え';
    }

    function getKachinukiPositionByRank(rank) {
        const posLabelsByRank = ['大将', '副将', '中堅', '次鋒', '先鋒'];
        return (rank >= 1 && rank <= 5) ? posLabelsByRank[rank - 1] : '控え';
    }

    function buildKachinukiPatterns(member) {
        const stance = (member && (member.favStance || member.stance)) || 'chudan';
        const name = (member && member.name) || '部員';
        if (stance === 'jodan') {
            return [
                { stance: 'jodan', hint: `🔥【上段の構え】${name}は頭上に構え「上段面」を狙っている！`, isDanger: true, weights: { 面: 60, 小手: 25, 胴: 15, 防御: 0, 崩し: 0, 突き: 0 } },
                { stance: 'chudan', hint: `⚖️【中段の構え】${name}は中段に戻りつつ「面」か「小手」を狙っている…`, isDanger: false, weights: { 面: 45, 小手: 35, 胴: 15, 防御: 5, 崩し: 0, 突き: 0 } },
            ];
        }
        if (stance === 'waki') {
            return [
                { stance: 'waki', hint: `🌊【下段の構え】${name}は竹刀を低く構え「後の先防御」か「抜き胴」を狙っている！`, isDanger: false, weights: { 防御: 50, 胴: 30, 小手: 15, 面: 5, 崩し: 0, 突き: 0 } },
                { stance: 'chudan', hint: `⚖️【中段の構え】${name}は間合いを測りながら鋭い「小手」を狙う！`, isDanger: false, weights: { 小手: 50, 防御: 25, 面: 15, 胴: 10, 崩し: 0, 突き: 0 } },
            ];
        }
        return [
            { stance: 'chudan', hint: `⚖️【中段の構え】${name}は真っ直ぐ「面」か「小手」を狙っている！`, isDanger: false, weights: { 面: 45, 小手: 30, 胴: 15, 防御: 10, 崩し: 0, 突き: 0 } },
            { stance: 'chudan', hint: `🛡️【中段の構え】${name}は守りを固めつつ隙を伺っている…`, isDanger: false, weights: { 防御: 40, 面: 30, 小手: 20, 胴: 10, 崩し: 0, 突き: 0 } },
        ];
    }

    function buildKachinukiQueue(orderMode = 'ladder') {
        const members = Array.isArray(ClubState.members) ? [...ClubState.members] : [];
        if (members.length < 2) return members.map((m) => m.id);

        if (orderMode === 'power_asc') {
            return members
                .sort((a, b) => getMemberCombatPower(a) - getMemberCombatPower(b))
                .map((m) => m.id);
        }
        if (orderMode === 'random') {
            const shuffled = [...members];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }
            return shuffled.map((m) => m.id);
        }

        // 'ladder'（下剋上順）：控え（戦力昇順）→ 先鋒(0) → 次鋒(1) → 中堅(2) → 副将(3) → 大将(4)
        const orderIds = Array.isArray(ClubState.order) ? ClubState.order : [];
        const inOrderSet = new Set(orderIds.filter(Boolean));
        const benchAsc = members
            .filter((m) => !inOrderSet.has(m.id))
            .sort((a, b) => getMemberCombatPower(a) - getMemberCombatPower(b))
            .map((m) => m.id);
        const regularAsc = [0, 1, 2, 3, 4]
            .map((idx) => orderIds[idx])
            .filter((id) => id && members.some((m) => m.id === id));

        const combined = [...benchAsc, ...regularAsc];
        members.forEach((m) => {
            if (!combined.includes(m.id)) combined.unshift(m.id);
        });
        return combined;
    }

    function createFreshKachinukiData(orderMode = 'ladder') {
        const queue = buildKachinukiQueue(orderMode);
        return {
            phase: 'setup', // 'setup' | 'running' | 'finished'
            orderMode: orderMode,
            initialQueue: [...queue],
            remainingQueue: [],
            championId: null,
            challengerId: null,
            matchNumber: 0,
            records: {},
            logs: [],
            rankings: [],
            rewardGranted: false,
        };
    }

    function isValidKachinukiData(kd) {
        if (!kd || typeof kd !== 'object') return false;
        const validIds = new Set(ClubState.members.map((m) => m.id));
        if (kd.phase === 'running') {
            if (!kd.championId || !kd.challengerId) return false;
            if (!validIds.has(kd.championId) || !validIds.has(kd.challengerId)) return false;
            if (Array.isArray(kd.remainingQueue) && kd.remainingQueue.some((id) => !validIds.has(id))) return false;
        }
        if (kd.phase === 'finished') {
            if (!Array.isArray(kd.rankings) || kd.rankings.length === 0) return false;
            if (kd.rankings.some((r) => !validIds.has(r.memberId))) return false;
        }
        return true;
    }

    function openKachinukiSelection() {
        if (ClubState.members.length < 2) {
            alert('部内勝ち抜き戦を開催するには、部員が2名以上必要です。');
            return;
        }
        if (!ClubState.kachinukiData || !isValidKachinukiData(ClubState.kachinukiData) || ClubState.kachinukiData.phase !== 'running') {
            ClubState.kachinukiData = createFreshKachinukiData('ladder');
        }
        ClubState.viewPhase = 'intraclub_kachinuki';
        saveClubData();
        renderClubUI();
    }

    function setKachinukiOrderMode(mode) {
        if (!['ladder', 'power_asc', 'random'].includes(mode)) return;
        ClubState.kachinukiData = createFreshKachinukiData(mode);
        saveClubData();
        renderClubUI();
    }

    function startKachinukiRun() {
        const kd = ClubState.kachinukiData;
        if (!kd || !Array.isArray(kd.initialQueue) || kd.initialQueue.length < 2) return;

        const records = {};
        kd.initialQueue.forEach((id) => {
            records[id] = {
                wins: 0,
                eliminatedAt: null,
                extraFatigue: 0,
                growthText: '',
            };
        });

        kd.phase = 'running';
        kd.records = records;
        kd.championId = kd.initialQueue[0];
        kd.challengerId = kd.initialQueue[1];
        kd.remainingQueue = kd.initialQueue.slice(2);
        kd.matchNumber = 1;
        kd.logs = [];
        kd.rankings = [];
        kd.rewardGranted = false;

        saveClubData();
        renderClubUI();
    }

    function simulateKachinukiSingleBout(deferRender = false) {
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running' || !kd.championId || !kd.challengerId) return;

        const champ = ClubState.members.find((m) => m.id === kd.championId);
        const chall = ClubState.members.find((m) => m.id === kd.challengerId);
        if (!champ || !chall) return;

        const champRec = kd.records[champ.id] || { wins: 0, eliminatedAt: null, extraFatigue: 0 };
        const challRec = kd.records[chall.id] || { wins: 0, eliminatedAt: null, extraFatigue: 0 };

        const calcBoutPower = (m, extraFatigue) => {
            const sk = m.skills || { men: 10, kote: 10, do: 10, tsuki: 8 };
            const condMod = (CONDITION_DATA[m.condition] && CONDITION_DATA[m.condition].statMod) || 1.0;
            const raw = ((m.str || 10) * 1.2 + (m.agi || 10) * 1.3 + (m.spi || 10) * 1.1 + ((sk.men || 10) + (sk.kote || 10) + (sk.do || 10)) * 0.4) * condMod;
            const totalFatigue = Math.min(100, (m.fatigue || 0) + (extraFatigue || 0));
            const fatiguePenalty = Math.max(0.55, 1.0 - (totalFatigue / 100) * 0.38);
            return raw * fatiguePenalty;
        };

        const pA = calcBoutPower(champ, champRec.extraFatigue);
        const pB = calcBoutPower(chall, challRec.extraFatigue);
        const winRateA = Math.min(0.92, Math.max(0.08, pA / Math.max(1, pA + pB)));

        const pickMove = (m) => {
            const sk = m.skills || {};
            const pool = ['面', '面', '小手', '胴'];
            if ((sk.tsuki || 0) >= 12) pool.push('突き');
            return pool[Math.floor(Math.random() * pool.length)];
        };

        const champWins = Math.random() < winRateA;
        const winner = champWins ? champ : chall;
        const loser = champWins ? chall : champ;
        const winningMove = pickMove(winner);

        recordKachinukiOutcome(winner.id, loser.id, winningMove, false, deferRender);
    }

    function recordKachinukiOutcome(winnerId, loserId, winningMove, wasDraw = false, deferRender = false) {
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running') return;

        const champ = ClubState.members.find((m) => m.id === kd.championId);
        const chall = ClubState.members.find((m) => m.id === kd.challengerId);

        if (wasDraw) {
            kd.logs.unshift({
                matchNumber: kd.matchNumber,
                text: `第${kd.matchNumber}試合：${champ ? champ.name : '王者'} vs ${chall ? chall.name : '挑戦者'} は相打ち！延長再試合へ！`,
                isDraw: true,
            });
            if (!deferRender) {
                saveClubData();
                renderClubUI();
            }
            return;
        }

        const winner = ClubState.members.find((m) => m.id === winnerId);
        const loser = ClubState.members.find((m) => m.id === loserId);
        if (!winner || !loser) return;

        if (!kd.records[winnerId]) kd.records[winnerId] = { wins: 0, eliminatedAt: null, extraFatigue: 0, growthText: '' };
        if (!kd.records[loserId]) kd.records[loserId] = { wins: 0, eliminatedAt: null, extraFatigue: 0, growthText: '' };

        const isDefense = (winnerId === kd.championId);
        kd.records[winnerId].wins += 1;
        kd.records[winnerId].extraFatigue = Math.min(50, (kd.records[winnerId].extraFatigue || 0) + 10);
        kd.records[loserId].eliminatedAt = kd.matchNumber;

        const streak = kd.records[winnerId].wins;
        const streakTag = streak >= 2 ? `（🔥 ${streak}人抜き！）` : (isDefense ? '（防衛！）' : '（王座奪取！）');
        const totalParticipants = (kd.initialQueue && kd.initialQueue.length) || ClubState.members.length;
        const loserRank = Math.max(2, totalParticipants - kd.matchNumber + 1);
        const loserPos = getKachinukiPositionByRank(loserRank);

        kd.logs.unshift({
            matchNumber: kd.matchNumber,
            winnerId: winnerId,
            loserId: loserId,
            winningMove: winningMove || '面',
            streak: streak,
            loserRank: loserRank,
            loserPos: loserPos,
            text: `第${kd.matchNumber}試合：${winner.name} が ${loser.name} に【${winningMove || '面'}】で一本勝ち！${streakTag}（${loser.name}：${loserRank}位・${loserPos}確定）`,
            isDraw: false,
        });

        // 次の挑戦者がいれば連戦継続、いなければ終了＆順位確定
        if (Array.isArray(kd.remainingQueue) && kd.remainingQueue.length > 0) {
            kd.championId = winnerId;
            kd.challengerId = kd.remainingQueue.shift();
            kd.matchNumber += 1;
        } else {
            kd.championId = winnerId;
            kd.challengerId = null;
            finalizeKachinukiRankings();
        }

        if (!deferRender) {
            saveClubData();
            renderClubUI();
        }
    }

    function finalizeKachinukiRankings() {
        const kd = ClubState.kachinukiData;
        if (!kd) return;

        const finalWinnerId = kd.championId;
        const allIds = (kd.initialQueue || []).filter((id) => ClubState.members.some((m) => m.id === id));

        // 下剋上ラダー方式：最終勝者を1位（大将）とし、2位以下は「敗退した試合が遅い順（到達段位） → 勝ち抜き数降順 → 戦力降順」で確定
        // （大将が最終戦で副将に1敗しても2位＝副将に1段下がるだけで、1敗で控えに転落しない）
        const sortedIds = [...allIds].sort((a, b) => {
            if (a === finalWinnerId) return -1;
            if (b === finalWinnerId) return 1;
            const recA = kd.records[a] || { wins: 0, eliminatedAt: 0 };
            const recB = kd.records[b] || { wins: 0, eliminatedAt: 0 };
            const elimA = recA.eliminatedAt || 0;
            const elimB = recB.eliminatedAt || 0;
            if (elimB !== elimA) return elimB - elimA;
            if (recB.wins !== recA.wins) return recB.wins - recA.wins;
            const memA = ClubState.members.find((m) => m.id === a);
            const memB = ClubState.members.find((m) => m.id === b);
            return getMemberCombatPower(memB) - getMemberCombatPower(memA);
        });

        // 同週初回のみ実戦経験ボーナスを付与（本編疲労度は増やさない）
        const weekKey = `${ClubState.year}-${ClubState.month}-${ClubState.week}`;
        const canGrantReward = (ClubState.lastKachinukiRewardKey !== weekKey);
        if (canGrantReward) {
            ClubState.lastKachinukiRewardKey = weekKey;
            kd.rewardGranted = true;
            playStatUpSound();
        } else {
            kd.rewardGranted = false;
        }

        const posLabelsByRank = ['大将', '副将', '中堅', '次鋒', '先鋒'];
        kd.rankings = sortedIds.map((id, idx) => {
            const m = ClubState.members.find((item) => item.id === id);
            const rec = kd.records[id] || { wins: 0, eliminatedAt: null, extraFatigue: 0 };
            const gains = [];

            if (canGrantReward && m) {
                const spiGain = growStat(m, 'base', 'spi', 1);
                if (spiGain > 0) gains.push(`気魄+${spiGain}`);
                if (idx === 0 || rec.wins >= 1) {
                    const fav = getMemberFavoriteAttack(m);
                    const skillGain = growStat(m, 'skill', fav, 1);
                    if (skillGain > 0) gains.push(`${getMoveDisplayName(fav)}+${skillGain}`);
                }
                if (idx === 0) {
                    improveCondition(m);
                }
            }

            const growthText = gains.length > 0 ? gains.join(', ') : (canGrantReward ? '維持' : '今週付与済');
            if (kd.records[id]) kd.records[id].growthText = growthText;

            return {
                rank: idx + 1,
                memberId: id,
                assignedPos: idx < 5 ? posLabelsByRank[idx] : '控え',
                wins: rec.wins || 0,
                eliminatedAt: rec.eliminatedAt,
                isFinalWinner: id === finalWinnerId,
                growthText: growthText,
            };
        });

        kd.phase = 'finished';

        const winnerMem = ClubState.members.find((m) => m.id === finalWinnerId);
        const runnerUpMem = kd.rankings[1] ? ClubState.members.find((m) => m.id === kd.rankings[1].memberId) : null;
        ClubState.activityLog.unshift(
            `⚔️【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】部内勝ち抜き決定戦を実施！1位（大将）：${winnerMem ? winnerMem.name : '---'}${runnerUpMem ? `、2位（副将）：${runnerUpMem.name}` : ''} が頂点に立ちました！`
        );
    }

    function launchKachinukiBout(mode = 'manual') {
        clearKachinukiAutoSpectateTimers();
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running' || !kd.championId || !kd.challengerId) return;

        if (mode === 'manual') {
            ClubState.isKachinukiAutoSpectating = false;
        }

        const champ = ClubState.members.find((m) => m.id === kd.championId);
        const chall = ClubState.members.find((m) => m.id === kd.challengerId);
        if (!champ || !chall) return;

        const isManual = (mode === 'manual');
        const isCaptainChallenger = isManual && !!chall.isPlayer && !champ.isPlayer;
        const leftMember = isCaptainChallenger ? chall : champ;
        const rightMember = isCaptainChallenger ? champ : chall;

        const leftRec = kd.records[leftMember.id] || { wins: 0, extraFatigue: 0 };
        const rightRec = kd.records[rightMember.id] || { wins: 0, extraFatigue: 0 };

        const leftTotalFatigue = Math.min(100, (leftMember.fatigue || 0) + (leftRec.extraFatigue || 0));
        const rightTotalFatigue = Math.min(100, (rightMember.fatigue || 0) + (rightRec.extraFatigue || 0));

        const defaultArmor = {
            doStops: ['#1e293b', '#334155', '#475569', '#1e293b', '#0f172a'],
            muneFill: '#0f172a',
            muneStitch: 'rgba(56, 189, 248, 0.85)',
            tareLine: 'rgba(56, 189, 248, 0.65)',
        };

        const rightStance = rightMember.favStance || rightMember.stance || 'chudan';
        const leftRoleLabel = leftMember.id === kd.championId
            ? (leftRec.wins > 0 ? `勝ち抜き中 (${leftRec.wins}勝)` : '先攻')
            : '挑戦者';
        const rightRoleLabel = rightMember.id === kd.championId
            ? (rightRec.wins > 0 ? `勝ち抜き中 (${rightRec.wins}勝)` : '暫定王者')
            : '挑戦者';

        const leftIsChamp = (leftMember.id === kd.championId);
        const rightIsChamp = (rightMember.id === kd.championId);
        const kachinukiLeftQuote = buildPreMatchQuote(leftMember, rightMember, {
            side: 'player',
            mode: 'kachinuki',
            isChampion: leftIsChamp,
            wins: leftRec.wins || 0,
            fatigue: leftTotalFatigue,
            tournamentType: 'dojo',
        });
        const kachinukiRightQuote = buildPreMatchQuote(rightMember, leftMember, {
            side: 'enemy',
            mode: 'kachinuki',
            isChampion: rightIsChamp,
            wins: rightRec.wins || 0,
            fatigue: rightTotalFatigue,
            tournamentType: 'dojo',
            excludeQuote: kachinukiLeftQuote,
        });

        if (window.KendoGameEngine && window.KendoGameEngine.startCustomMatch) {
            window.KendoGameEngine.startCustomMatch({
                isIndividual: true,
                isIntraClub: true,
                isKachinuki: true,
                isSpecialPractice: false,
                isSpectating: (mode === 'spectate'),
                roundName: '部内勝ち抜き決定戦',
                boutPosName: `第${kd.matchNumber}試合`,
                tournamentType: 'dojo',
                playerData: {
                    id: leftMember.id,
                    face: leftMember.face,
                    name: leftMember.name,
                    grade: leftMember.grade || 1,
                    schoolName: ClubState.schoolName,
                    prefecture: ClubState.prefecture,
                    roleTitle: [leftMember.isPlayer ? '主将' : '', leftRoleLabel, leftMember.isClubDual ? `${leftMember.originalClub || '他部'}助っ人` : (leftMember.archetypeName || '')].filter(Boolean).join('・'),
                    styleTag: `${(leftMember.favStance || leftMember.stance) === 'jodan' ? '上段' : (leftMember.favStance || leftMember.stance) === 'waki' ? '下段の構え' : '中段'}の気迫`,
                    baseMaxHealth: leftMember.maxHealth || 6,
                    maxHealth: getKachinukiEffectiveMaxHealth(leftMember, leftRec.extraFatigue),
                    fatigue: leftTotalFatigue,
                    initialKiai: 0,
                    favStance: leftMember.favStance || 'chudan',
                    skills: leftMember.skills,
                    specialTechnique: leftMember.specialTechnique,
                    introQuote: kachinukiLeftQuote,
                    str: leftMember.str,
                    agi: leftMember.agi,
                    spi: leftMember.spi,
                    armorTheme: leftMember.armorTheme || defaultArmor,
                },
                enemyData: {
                    id: rightMember.id,
                    face: rightMember.face,
                    originalMember: rightMember,
                    name: `${ClubState.schoolName}・${rightMember.name}`,
                    schoolName: ClubState.schoolName,
                    prefecture: ClubState.prefecture,
                    shortName: rightMember.name,
                    grade: rightMember.grade || 1,
                    role: [rightMember.isPlayer ? '主将' : '', rightRoleLabel, rightMember.isClubDual ? `${rightMember.originalClub || '他部'}助っ人` : (rightMember.archetypeName || '')].filter(Boolean).join('・'),
                    rank: '',
                    styleTag: `${rightStance === 'jodan' ? '上段' : rightStance === 'waki' ? '下段の構え' : '中段'}の気迫`,
                    baseMaxHealth: rightMember.maxHealth || 6,
                    maxHealth: getKachinukiEffectiveMaxHealth(rightMember, rightRec.extraFatigue),
                    fatigue: rightTotalFatigue,
                    initialKiai: 0,
                    str: rightMember.str,
                    agi: rightMember.agi,
                    spi: rightMember.spi,
                    skills: rightMember.skills,
                    specialTechnique: rightMember.specialTechnique,
                    introQuote: kachinukiRightQuote,
                    armorTheme: rightMember.armorTheme || defaultArmor,
                    patterns: buildKachinukiPatterns(rightMember),
                },
                onMatchEnd: function (result) {
                    const isDraw = result.winner === 'draw';
                    if (isDraw) {
                        recordKachinukiOutcome(null, null, '相打ち', true, false);
                    } else {
                        const leftWon = (result.winner === 'player');
                        const winnerId = leftWon ? leftMember.id : rightMember.id;
                        const loserId = leftWon ? rightMember.id : leftMember.id;
                        recordKachinukiOutcome(winnerId, loserId, result.winningMove || '面', false, false);
                    }

                    if (window.KendoBGM && window.KendoBGM.stop) {
                        window.KendoBGM.stop();
                    }
                    if (window.KendoGameEngine && window.KendoGameEngine.showClubScreen) {
                        window.KendoGameEngine.showClubScreen();
                    }
                    const curKd = ClubState.kachinukiData;
                    if (!curKd || curKd.phase !== 'running') {
                        ClubState.isKachinukiAutoSpectating = false;
                        clearKachinukiAutoSpectateTimers();
                    }
                    renderClubUI();
                    if (ClubState.isKachinukiAutoSpectating && curKd && curKd.phase === 'running') {
                        startKachinukiAutoSpectateCountdown();
                    }
                },
            });
        }
    }

    function skipKachinukiToCaptain() {
        clearKachinukiAutoSpectateTimers();
        ClubState.isKachinukiAutoSpectating = false;
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running') return;
        const captain = ClubState.members.find((m) => m.isPlayer);
        const captainId = captain ? captain.id : null;

        let guard = 0;
        while (kd.phase === 'running' && guard < 100) {
            if (captainId && (kd.championId === captainId || kd.challengerId === captainId)) {
                break;
            }
            simulateKachinukiSingleBout(true);
            guard++;
        }
        saveClubData();
        renderClubUI();
    }

    function skipKachinukiAll() {
        clearKachinukiAutoSpectateTimers();
        ClubState.isKachinukiAutoSpectating = false;
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'running') return;

        let guard = 0;
        while (kd.phase === 'running' && guard < 100) {
            simulateKachinukiSingleBout(true);
            guard++;
        }
        saveClubData();
        renderClubUI();
    }

    function applyKachinukiResult(applyType = 'both') {
        clearKachinukiAutoSpectateTimers();
        ClubState.isKachinukiAutoSpectating = false;
        const kd = ClubState.kachinukiData;
        if (!kd || kd.phase !== 'finished' || !Array.isArray(kd.rankings)) {
            ClubState.viewPhase = 'dashboard';
            saveClubData();
            renderClubUI();
            return;
        }

        const rankedIds = kd.rankings.map((r) => r.memberId).filter((id) => ClubState.members.some((m) => m.id === id));

        if (applyType === 'both' || applyType === 'team') {
            const newOrder = [null, null, null, null, null];
            const slotMapping = [4, 3, 2, 1, 0];
            slotMapping.forEach((slotIdx, rankIdx) => {
                if (rankedIds[rankIdx]) {
                    newOrder[slotIdx] = rankedIds[rankIdx];
                }
            });
            ClubState.order = newOrder;
            sanitizeOrder();
        }

        if (applyType === 'both' || applyType === 'individual') {
            ClubState.individualEntryIds = rankedIds.slice(0, 2);
            cleanupIndividualEntryIds();
        }

        if (applyType === 'both') {
            ClubState.activityLog.unshift(`🏆【部内決定戦 反映】団体戦オーダー（大将〜先鋒）および個人戦代表（上位2名）を更新しました！`);
        } else if (applyType === 'team') {
            ClubState.activityLog.unshift(`⚔️【部内決定戦 反映】団体戦オーダー（大将〜先鋒）を決定戦の順位に更新しました！`);
        } else if (applyType === 'individual') {
            const names = ClubState.individualEntryIds
                .map((id) => ClubState.members.find((m) => m.id === id)?.name)
                .filter(Boolean)
                .join('・');
            ClubState.activityLog.unshift(`🎯【部内決定戦 反映】個人戦代表を【${names}】に決定しました！`);
        }

        ClubState.kachinukiData = null;
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    function cancelKachinukiSelection() {
        clearKachinukiAutoSpectateTimers();
        const kd = ClubState.kachinukiData;
        if (kd && kd.phase === 'running') {
            if (!confirm('進行中の部内勝ち抜き戦を中断して道場へ戻りますか？（現在の途中経過は破棄されます）')) {
                if (ClubState.isKachinukiAutoSpectating) {
                    startKachinukiAutoSpectateCountdown();
                }
                return;
            }
        }
        ClubState.isKachinukiAutoSpectating = false;
        ClubState.kachinukiData = null;
        ClubState.viewPhase = 'dashboard';
        saveClubData();
        renderClubUI();
    }

    function renderKachinukiScreen(container) {
        if (!ClubState.kachinukiData || !isValidKachinukiData(ClubState.kachinukiData)) {
            ClubState.kachinukiData = createFreshKachinukiData('ladder');
        }
        const kd = ClubState.kachinukiData;
        const memberCount = ClubState.members.length;
        const totalScheduledBouts = Math.max(1, (kd.initialQueue ? kd.initialQueue.length : memberCount) - 1);

        // ── 1. 準備画面 (setup) ──
        if (kd.phase === 'setup') {
            const queueHtml = (kd.initialQueue || []).map((id, idx) => {
                const m = ClubState.members.find((item) => item.id === id);
                if (!m) return '';
                const curPos = getMemberCurrentPositionLabel(m.id);
                const cond = CONDITION_DATA[m.condition] || CONDITION_DATA.normal;
                return `
                    <div class="kachinuki-setup-card ${m.isPlayer ? 'is-player' : ''}">
                        <span class="k-order-num">${idx + 1}番手</span>
                        <div class="student-photo-frame" onclick="window.KendoClub.showMemberHandbook('${m.id}')" title="生徒手帳を見る">
                            ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 40, 53, { withFrame: true }) : ''}
                        </div>
                        <div class="k-setup-info">
                            <div class="k-setup-name-row">
                                <strong>${escapeHtml(m.name)}</strong>
                                ${m.isPlayer ? '<span class="k-cap-pill">主将</span>' : ''}
                            </div>
                            <div class="k-setup-meta">
                                <span>${m.grade}年 / 現:${curPos}</span>
                                <span>戦力:${Math.round(getMemberCombatPower(m))}</span>
                                <span class="${cond.textClass}">${cond.icon}${cond.label}</span>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            container.innerHTML = `
                <div class="kachinuki-view">
                    <div class="kachinuki-header">
                        <div class="kachinuki-title-col">
                            <span class="kachinuki-eyebrow">🥋 週消費なし・本編疲労なし</span>
                            <h3>⚔️ 部内勝ち抜き戦（出場選手・序列決定戦）</h3>
                            <p>下位から順に上の席を懸けて戦う<strong>下剋上ラダー方式</strong>！最後まで勝ち残った者が<strong>【大将】</strong>、最終決戦の敗者が<strong>【副将】</strong>、以下「敗退が遅い順（到達した段位）」で序列が確定します（大将が副将に負けても2位＝副将に1段下がるだけで、1敗で控えには落ちません）。</p>
                        </div>
                        <button type="button" class="btn-kachinuki-back" onclick="window.KendoClub.cancelKachinukiSelection()">
                            ⬅️ 道場へ戻る
                        </button>
                    </div>

                    <div class="kachinuki-setup-panel">
                        <div class="kachinuki-mode-row">
                            <span class="k-mode-label">📋 出場順の並び替え:</span>
                            <div class="k-mode-btn-group">
                                <button type="button" class="btn-k-mode ${kd.orderMode === 'ladder' ? 'active' : ''}" onclick="window.KendoClub.setKachinukiOrderMode('ladder')">
                                    🔥 下剋上順（控え・先鋒→大将）
                                </button>
                                <button type="button" class="btn-k-mode ${kd.orderMode === 'power_asc' ? 'active' : ''}" onclick="window.KendoClub.setKachinukiOrderMode('power_asc')">
                                    📈 戦力昇順
                                </button>
                                <button type="button" class="btn-k-mode ${kd.orderMode === 'random' ? 'active' : ''}" onclick="window.KendoClub.setKachinukiOrderMode('random')">
                                    🎲 ランダム抽選
                                </button>
                            </div>
                        </div>

                        <div class="kachinuki-rule-chips">
                            <span>👥 参加部員: <strong>${kd.initialQueue.length}名</strong>（全${totalScheduledBouts}試合）</span>
                            <span>🔥 連戦ルール: 勝者は部内戦内のみ1勝ごとに疲労+10%</span>
                            <span>✨ 成長ボーナス: 同週1回まで実戦経験UP</span>
                        </div>

                        <div class="kachinuki-setup-grid">
                            ${queueHtml}
                        </div>

                        <div class="kachinuki-setup-footer">
                            <button type="button" class="btn-kachinuki-start pulse-gold" onclick="window.KendoClub.startKachinukiRun()">
                                ⚔️ 部内勝ち抜き戦を開始する！
                            </button>
                            <button type="button" class="btn-kachinuki-auto-start" onclick="window.KendoClub.startKachinukiAutoSpectateRun()">
                                👀 全試合を自動で連続観戦する！
                            </button>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        // ── 2. 進行画面 (running) ──
        if (kd.phase === 'running') {
            const champ = ClubState.members.find((m) => m.id === kd.championId);
            const chall = ClubState.members.find((m) => m.id === kd.challengerId);
            const champRec = (champ && kd.records[champ.id]) || { wins: 0, extraFatigue: 0 };
            const challRec = (chall && kd.records[chall.id]) || { wins: 0, extraFatigue: 0 };

            const isCaptainBout = !!(champ && champ.isPlayer) || !!(chall && chall.isPlayer);
            const isChampionUnlocked = isCaptainAutoUnlocked();
            const captain = ClubState.members.find((m) => m.isPlayer);
            const captainStillWaiting = !!(captain && Array.isArray(kd.remainingQueue) && kd.remainingQueue.includes(captain.id));

            const renderFighterCard = (m, rec, sideLabel, isChampSide) => {
                if (!m) return '';
                const cond = CONDITION_DATA[m.condition] || CONDITION_DATA.normal;
                const effHp = getKachinukiEffectiveMaxHealth(m, rec.extraFatigue);
                const totalFat = Math.min(100, (m.fatigue || 0) + (rec.extraFatigue || 0));
                return `
                    <div class="kachinuki-fighter-box ${isChampSide ? 'is-champ' : 'is-challenger'} ${m.isPlayer ? 'is-player' : ''}">
                        <div class="k-fighter-role-row">
                            <span class="k-side-badge ${isChampSide ? 'red' : 'white'}">${sideLabel}</span>
                            ${rec.wins > 0 ? `<span class="kachinuki-streak-badge">🔥 ${rec.wins}人抜き中</span>` : ''}
                            ${m.isPlayer ? '<span class="k-cap-pill">主将</span>' : ''}
                        </div>
                        <div class="k-fighter-main">
                            <div class="student-photo-frame" onclick="window.KendoClub.showMemberHandbook('${m.id}')" title="生徒手帳を見る">
                                ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 64, 85, { withFrame: true }) : ''}
                            </div>
                            <div class="k-fighter-details">
                                <strong class="k-fighter-name">${escapeHtml(m.name)}</strong>
                                <div class="k-fighter-sub">${m.grade}年 / 現:${getMemberCurrentPositionLabel(m.id)} / 構え:${m.favStance === 'jodan' ? '上段' : m.favStance === 'waki' ? '下段' : '中段'}</div>
                                <div class="k-fighter-stats">
                                    <span>⚔️ 戦力: <strong>${Math.round(getMemberCombatPower(m))}</strong></span>
                                    <span class="${cond.textClass}">${cond.icon} ${cond.label}</span>
                                </div>
                                <div class="k-fighter-hp">
                                    <span>❤️ HP: <strong>${effHp}/${m.maxHealth}</strong></span>
                                    <span class="k-fatigue-note">(疲労 ${totalFat}%${rec.extraFatigue > 0 ? ` / 連戦+${rec.extraFatigue}%` : ''})</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            };

            let controlsHtml = '';
            if (ClubState.isKachinukiAutoSpectating) {
                controlsHtml = `
                    <div class="kachinuki-control-box is-auto-spectating ${isCaptainBout ? 'is-captain' : ''}">
                        <div class="k-control-prompt">
                            👀 【第${kd.matchNumber}試合】全試合自動連続観戦中（${escapeHtml(champ ? champ.name : '')} vs ${escapeHtml(chall ? chall.name : '')}） — <strong id="kachinukiAutoSpectateCountdown">3秒後</strong>に立ち合い開始…
                        </div>
                        <div class="k-control-btns">
                            <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.launchKachinukiSpectateImmediate()">
                                ▶️ 今すぐ観戦開始
                            </button>
                            <button type="button" class="btn-sim-pause" onclick="window.KendoClub.pauseKachinukiAutoSpectate()">
                                ⏸️ 自動観戦を一時停止
                            </button>
                            ${isCaptainBout ? `
                                <button type="button" class="btn-enter-player-bout highlight-gold" onclick="window.KendoClub.launchKachinukiBout('manual')">
                                    ⚔️ 自分で立ち合う
                                </button>
                            ` : ''}
                            <button type="button" class="btn-sim-next" onclick="window.KendoClub.stepKachinukiInstant()">
                                ⚡ 結果を即時判定
                            </button>
                            <button type="button" class="btn-k-skip-all" onclick="window.KendoClub.skipKachinukiAll()">
                                ⏩ 残り全試合を一括判定
                            </button>
                        </div>
                    </div>
                `;
            } else if (isCaptainBout) {
                controlsHtml = `
                    <div class="kachinuki-control-box is-captain">
                        <div class="k-control-prompt">🔥 【第${kd.matchNumber}試合】主将の出番です！自ら一本を奪い、上位の座を掴み取れ！</div>
                        <div class="k-control-btns">
                            <button type="button" class="btn-enter-player-bout highlight-gold" onclick="window.KendoClub.launchKachinukiBout('manual')">
                                ⚔️ 自分で立ち合う
                            </button>
                            <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.startKachinukiAutoSpectate()">
                                👀 全試合を自動観戦
                            </button>
                            ${isChampionUnlocked ? `
                                <button type="button" class="btn-k-skip-cap" onclick="window.KendoClub.launchKachinukiBout('spectate')">
                                    👀 この1試合のみ観戦
                                </button>
                            ` : ''}
                            <button type="button" class="btn-sim-next" onclick="window.KendoClub.stepKachinukiInstant()">
                                ⚡ 結果を即時判定
                            </button>
                            <button type="button" class="btn-k-skip-all" onclick="window.KendoClub.skipKachinukiAll()">
                                ⏩ 残り全試合を一括判定
                            </button>
                        </div>
                    </div>
                `;
            } else {
                controlsHtml = `
                    <div class="kachinuki-control-box">
                        <div class="k-control-prompt">⚔️ 【第${kd.matchNumber}試合】${escapeHtml(champ ? champ.name : '')} vs ${escapeHtml(chall ? chall.name : '')} — 進行方法を選択</div>
                        <div class="k-control-btns">
                            <button type="button" class="btn-sim-spectate pulse-btn" onclick="window.KendoClub.startKachinukiAutoSpectate()">
                                👀 全試合を自動観戦
                            </button>
                            <button type="button" class="btn-k-skip-cap" onclick="window.KendoClub.launchKachinukiBout('spectate')">
                                👀 この1試合のみ観戦
                            </button>
                            <button type="button" class="btn-sim-next" onclick="window.KendoClub.stepKachinukiInstant()">
                                ⚡ 結果を即時判定
                            </button>
                            ${captainStillWaiting ? `
                                <button type="button" class="btn-k-skip-cap" onclick="window.KendoClub.skipKachinukiToCaptain()">
                                    ⏭️ 主将の出番まで一括判定
                                </button>
                            ` : ''}
                            <button type="button" class="btn-k-skip-all" onclick="window.KendoClub.skipKachinukiAll()">
                                ⏩ 残り全試合を一括判定
                            </button>
                        </div>
                    </div>
                `;
            }

            const waitingChipsHtml = (kd.remainingQueue || []).length > 0
                ? kd.remainingQueue.map((id, idx) => {
                    const m = ClubState.members.find((item) => item.id === id);
                    if (!m) return '';
                    return `
                        <div class="kachinuki-queue-chip ${m.isPlayer ? 'is-player' : ''}">
                            <span class="k-chip-idx">次${idx + 1}</span>
                            <strong>${escapeHtml(m.name)}</strong>
                            <span class="k-chip-meta">${m.grade}年 / 戦力${Math.round(getMemberCombatPower(m))}</span>
                        </div>
                    `;
                }).join('')
                : '<span class="k-queue-empty">🏆 これが最終決戦です！（この試合の勝者が1位・大将となります）</span>';

            const totalParticipants = (kd.initialQueue && kd.initialQueue.length) || memberCount;
            const isFinalBout = (kd.remainingQueue || []).length === 0;
            const currentLoserRank = Math.max(2, totalParticipants - kd.matchNumber + 1);
            const currentLoserPos = getKachinukiPositionByRank(currentLoserRank);
            const stakesText = isFinalBout
                ? '🏆 最終決戦！勝者＝1位（大将）／ 敗者＝2位（副将）確定！'
                : `⚔️ この試合の敗者は「${currentLoserRank}位（${currentLoserPos}）」確定！勝者はさらに上位の席へ挑戦！`;

            const eliminatedList = Object.keys(kd.records || {})
                .filter((id) => kd.records[id] && kd.records[id].eliminatedAt !== null)
                .sort((a, b) => (kd.records[b].eliminatedAt - kd.records[a].eliminatedAt) || (kd.records[b].wins - kd.records[a].wins));

            const eliminatedHtml = eliminatedList.length > 0
                ? eliminatedList.map((id) => {
                    const m = ClubState.members.find((item) => item.id === id);
                    const r = kd.records[id];
                    if (!m) return '';
                    const fixedRank = Math.max(2, totalParticipants - r.eliminatedAt + 1);
                    const fixedPos = getKachinukiPositionByRank(fixedRank);
                    return `
                        <div class="kachinuki-elim-chip">
                            <span class="k-elim-pos">${fixedRank}位・${fixedPos}</span>
                            <strong>${escapeHtml(m.name)}</strong>
                            <span class="k-elim-wins">${r.wins}勝（第${r.eliminatedAt}試合敗退）</span>
                        </div>
                    `;
                }).join('')
                : '<span class="k-queue-empty">まだ敗退者はいません</span>';

            const logsHtml = (kd.logs || []).length > 0
                ? kd.logs.map((entry) => `<li class="${entry.isDraw ? 'is-draw' : ''}">${escapeHtml(entry.text)}</li>`).join('')
                : '<li class="k-log-empty">第1試合の開始を待っています…</li>';

            container.innerHTML = `
                <div class="kachinuki-view">
                    <div class="kachinuki-header">
                        <div class="kachinuki-title-col">
                            <span class="kachinuki-eyebrow">⚔️ 第${kd.matchNumber}試合 / 全${totalScheduledBouts}試合</span>
                            <h3>🥋 部内勝ち抜き戦 — 下剋上ラダー進行中</h3>
                            <div class="kachinuki-stakes-pill ${isFinalBout ? 'is-final' : ''}">${stakesText}</div>
                        </div>
                        <button type="button" class="btn-kachinuki-back" onclick="window.KendoClub.cancelKachinukiSelection()">
                            ✕ 中断して道場へ
                        </button>
                    </div>

                    <div class="kachinuki-arena-card">
                        ${renderFighterCard(champ, champRec, champRec.wins > 0 ? '赤・勝ち抜き王者' : '赤・先攻', true)}
                        <div class="kachinuki-vs-badge">VS</div>
                        ${renderFighterCard(chall, challRec, '白・挑戦者', false)}
                    </div>

                    ${controlsHtml}

                    <div class="kachinuki-status-panels">
                        <div class="kachinuki-sub-panel">
                            <h4>⏳ 待機中の挑戦者（残り ${(kd.remainingQueue || []).length}名）</h4>
                            <div class="kachinuki-queue-strip">${waitingChipsHtml}</div>
                        </div>
                        <div class="kachinuki-sub-panel">
                            <h4>📋 敗退済み・勝ち抜き記録</h4>
                            <div class="kachinuki-queue-strip">${eliminatedHtml}</div>
                        </div>
                    </div>

                    <div class="kachinuki-log-panel">
                        <h4>📜 部内勝ち抜き戦 対戦記録</h4>
                        <ul class="kachinuki-log-list">${logsHtml}</ul>
                    </div>
                </div>
            `;
            return;
        }

        // ── 3. 最終結果・序列確定画面 (finished) ──
        const rankings = kd.rankings || [];
        const topWinner = rankings[0] ? ClubState.members.find((m) => m.id === rankings[0].memberId) : null;
        let maxWinsEntry = null;
        rankings.forEach((r) => {
            if (!maxWinsEntry || r.wins > maxWinsEntry.wins) maxWinsEntry = r;
        });
        const mvpMember = maxWinsEntry ? ClubState.members.find((m) => m.id === maxWinsEntry.memberId) : null;

        const rankingRowsHtml = rankings.map((r) => {
            const m = ClubState.members.find((item) => item.id === r.memberId);
            if (!m) return '';
            const isIndivCandidate = r.rank <= 2;
            const posBadgeClass = r.rank === 1 ? 'pos-gold' : (r.rank <= 5 ? 'pos-reg' : 'pos-bench');
            return `
                <tr class="${m.isPlayer ? 'is-player-row' : ''} ${r.rank === 1 ? 'is-winner-row' : ''}">
                    <td class="k-col-rank"><strong>${r.rank}位</strong></td>
                    <td class="k-col-pos">
                        <span class="k-pos-pill ${posBadgeClass}">${r.assignedPos}</span>
                        ${isIndivCandidate ? '<span class="member-indiv-entry-badge">🎯 個人代表候補</span>' : ''}
                    </td>
                    <td class="k-col-member">
                        <div class="k-table-member-cell">
                            <div class="student-photo-frame" onclick="window.KendoClub.showMemberHandbook('${m.id}')" title="生徒手帳を見る">
                                ${window.FaceGenerator ? window.FaceGenerator.getMemberFaceSvg(m, 34, 45, { withFrame: true }) : ''}
                            </div>
                            <div>
                                <strong>${escapeHtml(m.name)}</strong> ${m.isPlayer ? '<span class="k-cap-pill">主将</span>' : ''}
                                <div class="k-table-sub">${m.grade}年 / 戦力:${Math.round(getMemberCombatPower(m))}</div>
                            </div>
                        </div>
                    </td>
                    <td class="k-col-wins">
                        <strong>${r.wins}勝</strong>
                        <span class="k-table-sub">${r.isFinalWinner ? '👑 最終勝者' : `第${r.eliminatedAt || '-'}試合敗退`}</span>
                    </td>
                    <td class="k-col-growth"><span class="k-growth-pill">${escapeHtml(r.growthText || '維持')}</span></td>
                </tr>
            `;
        }).join('');

        const logsHtml = (kd.logs || []).map((entry) => `<li>${escapeHtml(entry.text)}</li>`).join('');

        container.innerHTML = `
            <div class="kachinuki-view">
                <div class="kachinuki-header is-finished">
                    <div class="kachinuki-title-col">
                        <span class="kachinuki-eyebrow">🏆 部内勝ち抜き戦 決着！</span>
                        <h3>👑 新序列・大会出場選手 決定結果</h3>
                    </div>
                </div>

                <div class="kachinuki-result-hero">
                    <div class="k-hero-card gold">
                        <span class="k-hero-label">👑 最終勝者（大将内定）</span>
                        <strong>${topWinner ? escapeHtml(topWinner.name) : '---'}</strong>
                        <span>${rankings[0] ? `${rankings[0].wins}勝 / 最後まで勝ち残り！` : ''}</span>
                    </div>
                    <div class="k-hero-card mvp">
                        <span class="k-hero-label">🔥 最多勝ち抜き賞</span>
                        <strong>${mvpMember ? escapeHtml(mvpMember.name) : '---'}</strong>
                        <span>${maxWinsEntry ? `通算 ${maxWinsEntry.wins}人抜き` : ''}</span>
                    </div>
                </div>

                <div class="kachinuki-ranking-wrap">
                    <table class="kachinuki-ranking-table">
                        <thead>
                            <tr>
                                <th>順位</th>
                                <th>決定ポジション</th>
                                <th>部員</th>
                                <th>戦績</th>
                                <th>実戦成長</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rankingRowsHtml}
                        </tbody>
                    </table>
                </div>

                <div class="kachinuki-apply-actions">
                    <div class="k-apply-note">
                        💡 決定戦の結果を大会の出場登録に反映できます（カレンダーの週は進まず、本編疲労も増えません）。
                    </div>
                    <div class="k-apply-btn-grid">
                        <button type="button" class="btn-k-apply-primary pulse-gold" onclick="window.KendoClub.applyKachinukiResult('both')">
                            🏆 団体戦オーダー ＆ 個人戦代表（上位2名）に反映
                        </button>
                        <button type="button" class="btn-k-apply-sub" onclick="window.KendoClub.applyKachinukiResult('team')">
                            ⚔️ 団体戦オーダー（大将〜先鋒）のみ反映
                        </button>
                        <button type="button" class="btn-k-apply-sub" onclick="window.KendoClub.applyKachinukiResult('individual')">
                            🎯 個人戦代表（上位2名）のみ反映
                        </button>
                        <button type="button" class="btn-k-apply-cancel" onclick="window.KendoClub.applyKachinukiResult('none')">
                            📋 変更せず道場へ戻る
                        </button>
                    </div>
                </div>

                <div class="kachinuki-log-panel">
                    <h4>📜 全試合ログ</h4>
                    <ul class="kachinuki-log-list">${logsHtml}</ul>
                </div>
            </div>
        `;
    }

    // ───────────────────────────────────────────
    // グローバル公開インターフェース (window.KendoClub)
    // ───────────────────────────────────────────
    window.ClubState = ClubState;

    window.KendoClub = {
        getMemberById: function (id) {
            return (ClubState.members || []).find((m) => m.id === id);
        },

        showMemberHandbook: function (id) {
            if (!id) return;
            let member = (ClubState.members || []).find((m) => m.id === id);
            if (!member && ClubState.lastRetiredSeniors && Array.isArray(ClubState.lastRetiredSeniors.members)) {
                member = ClubState.lastRetiredSeniors.members.find((m) => m.id === id);
            }
            if (!member && ClubState.retireCeremonyData && Array.isArray(ClubState.retireCeremonyData.retiredMembers)) {
                member = ClubState.retireCeremonyData.retiredMembers.find((m) => m.id === id);
            }
            if (!member) {
                member = findRivalMemberById(id);
                if (member) ensureRivalMemberFace(member);
            }
            if (!member && ClubState.currentMatchData && ClubState.currentMatchData.activeBouts && Array.isArray(ClubState.currentMatchData.activeBouts.bouts)) {
                const bout = ClubState.currentMatchData.activeBouts.bouts.find((b) =>
                    b.enemyMember && (b.enemyMember.id === id || b.enemyMember.rivalMemberId === id)
                );
                if (bout && bout.enemyMember) {
                    member = bout.enemyMember;
                    ensureRivalMemberFace(member);
                }
            }
            if (!member && ClubState.currentMatchData && ClubState.currentMatchData.bracket && Array.isArray(ClubState.currentMatchData.bracket.rounds)) {
                outerLoop:
                for (let r = 0; r < ClubState.currentMatchData.bracket.rounds.length; r++) {
                    const matches = ClubState.currentMatchData.bracket.rounds[r].matches || [];
                    for (let j = 0; j < matches.length; j++) {
                        const candidates = [matches[j].playerA, matches[j].playerB];
                        for (let k = 0; k < candidates.length; k++) {
                            const f = candidates[k];
                            if (f && (f.id === id || f.rivalMemberId === id)) {
                                member = f.memberRef || f;
                                if (!f.isMyClub) ensureRivalMemberFace(member);
                                break outerLoop;
                            }
                        }
                    }
                }
            }
            if (member && window.FaceGenerator && typeof window.FaceGenerator.showHandbookModal === 'function') {
                window.FaceGenerator.showHandbookModal(member);
            }
        },

        showHistoryMemberHandbook: function (year, rosterKey, index) {
            if (!Array.isArray(ClubState.history)) return;
            const entry = ClubState.history.find((h) => h.year === year);
            if (!entry) return;

            let snapshot = null;
            let fallbackMemberId = null;

            if (rosterKey === 'captain') {
                snapshot = entry.captainSnapshot || null;
            } else {
                const roster = entry[rosterKey];
                if (Array.isArray(roster) && roster[index]) {
                    snapshot = roster[index].snapshot || null;
                    fallbackMemberId = roster[index].memberId || null;
                }
            }

            if (snapshot && window.FaceGenerator && typeof window.FaceGenerator.showHandbookModal === 'function') {
                window.FaceGenerator.showHandbookModal(snapshot);
            } else if (fallbackMemberId) {
                window.KendoClub.showMemberHandbook(fallbackMemberId);
            }
        },

        getMemberCombatPower: getMemberCombatPower,
        getEffectiveMaxHealth: getEffectiveMaxHealth,

        init: function () {
            const hasData = loadClubData();
            if (!hasData || !ClubState.isConfigured) {
                ClubState.viewPhase = 'setup';
            }
            renderClubUI();
            updateModeCardUI();
        },

        hasSaveData: function () {
            return !!getSaveSummary();
        },

        getSaveSummary: function () {
            return getSaveSummary();
        },

        updateModeCardUI: function () {
            updateModeCardUI();
        },

        onCardClick: function () {
            if (getSaveSummary()) {
                window.KendoClub.continueGame();
            } else {
                window.KendoClub.startNewGame(true);
            }
        },

        continueGame: function () {
            window.KendoGameEngine.switchMode('club');
        },

        startNewGame: function (skipConfirm = false) {
            const summary = getSaveSummary();
            if (summary && !skipConfirm) {
                const perkNotice = isCaptainAutoUnlocked() ? '\n※獲得済みの「主将試合オート機能」は引き継がれます。' : '';
                const ok = confirm(`【確認】保存されているデータ（${summary.schoolName} ${summary.year}年目 ${summary.month}月${summary.week}週）を消去して、最初から始めますか？\n※現在のセーブデータは失われます。${perkNotice}`);
                if (!ok) return false;
            }
            resetClubData();
            window.KendoGameEngine.switchMode('club');
            updateModeCardUI();
            return true;
        },

        submitSetup: function () {
            const inpSchool = document.getElementById('inpSchoolName');
            const selPref = document.getElementById('selPrefecture');
            const inpCaptain = document.getElementById('inpCaptainName');

            const sName = (inpSchool && inpSchool.value.trim()) || '青雲高校';
            const pref = (selPref && selPref.value) || '東京都';
            const cName = (inpCaptain && inpCaptain.value.trim()) || 'あなた';

            ClubState.schoolName = sName;
            ClubState.prefecture = pref;
            ClubState.isConfigured = true;
            ClubState.year = 1;
            ClubState.month = 4;
            ClubState.week = 1;

            const initTeam = createInitialTeam(sName, pref, cName);
            ClubState.members = initTeam.members;
            ClubState.order = initTeam.order;
            ClubState.rivalSchools = initializeRivalSchools(pref, sName, 4, 1);
            ClubState.activityLog = [`${ClubState.schoolName}剣道部（${ClubState.prefecture}）再建！1年生主将【${cName}】が埃をかぶった道場を復活させ、全国制覇への第一歩を踏み出しました！`];
            if (ClubState.captainAutoUnlocked) {
                ClubState.activityLog.unshift('🏆【周回特典】歴代制覇の栄誉により、主将の試合自動化（オート観戦・即時判定）が最初から解放されています！');
            }
            ClubState.memberGridScrollLeft = -1; // 開始時の初期位置は右端（大将側表示）
            ClubState.dashboardScrollY = 0;
            const animeEnabled = (window.KendoGameEngine && typeof window.KendoGameEngine.isOpeningAnimeEnabled === 'function')
                ? window.KendoGameEngine.isOpeningAnimeEnabled()
                : true;
            ClubState.viewPhase = animeEnabled ? 'prologue_video' : 'prologue_story';

            saveClubData();
            renderClubUI();
        },

        selectNewCaptain: function (memberId) {
            ClubState.members.forEach((m) => {
                m.isPlayer = (m.id === memberId);
            });
            const newCap = ClubState.members.find((m) => m.id === memberId);
            if (newCap) {
                ClubState.activityLog.unshift(`👑 新主将に【${newCap.name}】が就任！戦力順に基づき、大将～先鋒のオーダーを自動設定しました！`);
            }
            // 主将変更時：大将〜先鋒の割り当てを戦力順で自動設定
            assignOrderByCombatPower(memberId);

            // 👑 新体制始動セレモニー画面へ
            ClubState.newTeamCeremonyData = {
                year: ClubState.year,
                newCaptain: newCap,
                activeMembers: [...ClubState.members],
            };
            ClubState.viewPhase = 'new_team_ceremony';

            saveClubData();
            renderClubUI();
        },

        autoAssignOrderByCombatPower: function () {
            assignOrderByCombatPower();
            saveClubData();
            renderClubUI();
        },

        previewPracticeMotion: function (_menuId) {
            // マウスオーバーでのアニメーション切り替えは行わず、メニュークリック後に実行する
        },

        getActivePracticeMotion: function () {
            return getActivePracticeMotion();
        },

        getMemberActiveMotion: function (member, timeNow) {
            return getMemberActiveMotion(member, timeNow);
        },

        getMemberMotionBadgeText: function (member) {
            return getMemberMotionBadgeText(member);
        },

        startClubMiniCharaLoop: function () {
            startClubMiniCharaLoop();
        },

        stopClubMiniCharaLoop: function () {
            stopClubMiniCharaLoop();
        },

        executePracticeImmediate: function (menuId, targetMemberId = null) {
            executePractice(menuId, targetMemberId, true);
        },

        onSelectPractice: function (menuId, instant = false) {
            executePractice(menuId, null, instant);
        },

        setMemberPractice: function (memberId, practiceId) {
            const members = ClubState.members || [];
            const m = members.find((item) => item.id === memberId);
            if (!m) return;

            const oldPartnerId = getSpecialPartnerId(m.assignedPractice);
            const newPartnerId = getSpecialPartnerId(practiceId);

            // 1. もともと誰かと特訓ペアを組んでいた場合の連動処理
            if (oldPartnerId && oldPartnerId !== newPartnerId) {
                const oldPartner = members.find((item) => item.id === oldPartnerId);
                if (oldPartner && getSpecialPartnerId(oldPartner.assignedPractice) === m.id) {
                    if (!newPartnerId) {
                        // 特訓から他の通常稽古へ変更したとき：相手も同じメニューへ自動選択
                        oldPartner.assignedPractice = practiceId;
                    } else {
                        // 別の相手との特訓へ切り替えたとき：旧相手は通常稽古へ戻す
                        oldPartner.assignedPractice = 'suburi';
                    }
                }
            }

            // 2. 新たに特訓ペア ('special:<newPartnerId>') を選択した場合の相互リンク
            if (newPartnerId && newPartnerId !== m.id) {
                const newPartner = members.find((item) => item.id === newPartnerId);
                if (newPartner) {
                    // 新相手がすでに別の選手とペアを組んでいた場合は旧ペアを解除
                    const newPartnerOldId = getSpecialPartnerId(newPartner.assignedPractice);
                    if (newPartnerOldId && newPartnerOldId !== m.id) {
                        const displaced = members.find((item) => item.id === newPartnerOldId);
                        if (displaced && getSpecialPartnerId(displaced.assignedPractice) === newPartner.id) {
                            displaced.assignedPractice = 'suburi';
                        }
                    }
                    m.assignedPractice = `special:${newPartner.id}`;
                    m.restReturnPractice = null;
                    newPartner.assignedPractice = `special:${m.id}`;
                    newPartner.restReturnPractice = null;

                    // 特訓パネルのペア選択とも自動同期
                    ClubState.selectedSpecialPartnerAId = m.id;
                    ClubState.selectedSpecialTargetId = newPartner.id;
                } else {
                    m.assignedPractice = 'suburi';
                    m.restReturnPractice = null;
                }
            } else if (practiceId === 'rest') {
                assignMemberRestWithReturn(m);
            } else {
                m.assignedPractice = practiceId;
                m.restReturnPractice = null;
            }

            saveClubData();
            if (!this.syncMemberPracticeSelectsInPlace()) {
                renderClubUI();
            }
        },

        syncMemberPracticeSelectsInPlace: function () {
            const selects = document.querySelectorAll('.sel-member-practice[data-member-id]');
            if (!selects || selects.length === 0) return false;
            const byId = new Map((ClubState.members || []).map((item) => [item.id, item]));
            selects.forEach((sel) => {
                const memId = sel.getAttribute('data-member-id');
                const mem = byId.get(memId);
                if (mem) {
                    const nextVal = mem.assignedPractice || 'suburi';
                    if (sel.value !== nextVal) {
                        sel.value = nextVal;
                    }
                }
            });
            const noticeSlots = document.querySelectorAll('.member-practice-notice-slot[data-member-id]');
            noticeSlots.forEach((slot) => {
                const memId = slot.getAttribute('data-member-id');
                const mem = byId.get(memId);
                if (mem) {
                    slot.innerHTML = buildMemberPracticeNoticeHtml(mem);
                }
            });
            const autoRestWrap = document.querySelector('.auto-rest-control-wrap');
            if (autoRestWrap) {
                autoRestWrap.classList.toggle('is-enabled', (Number(ClubState.autoRestThreshold) || 0) > 0);
            }
            const selAutoRest = document.getElementById('selAutoRestThreshold');
            if (selAutoRest && String(selAutoRest.value) !== String(Number(ClubState.autoRestThreshold) || 0)) {
                selAutoRest.value = String(Number(ClubState.autoRestThreshold) || 0);
            }
            const selA = document.getElementById('selSpecialPartnerA');
            if (selA && ClubState.selectedSpecialPartnerAId && selA.value !== ClubState.selectedSpecialPartnerAId) {
                selA.value = ClubState.selectedSpecialPartnerAId;
            }
            const selB = document.getElementById('selSpecialTarget');
            if (selB && ClubState.selectedSpecialTargetId && selB.value !== ClubState.selectedSpecialTargetId) {
                selB.value = ClubState.selectedSpecialTargetId;
            }
            const selQA = document.getElementById('selQuickSpecialPartnerA');
            if (selQA && ClubState.selectedSpecialPartnerAId && selQA.value !== ClubState.selectedSpecialPartnerAId) {
                selQA.value = ClubState.selectedSpecialPartnerAId;
            }
            return true;
        },

        setAutoRestThreshold: function (val) {
            const num = Number(val);
            ClubState.autoRestThreshold = [0, 50, 60, 70].includes(num) ? num : 0;
            saveClubData();
            if (!this.syncMemberPracticeSelectsInPlace()) {
                renderClubUI();
            }
        },

        setAllMembersPractice: function (practiceId) {
            ClubState.members.forEach((m) => {
                if (practiceId === 'rest') {
                    assignMemberRestWithReturn(m);
                } else {
                    m.assignedPractice = practiceId;
                    m.restReturnPractice = null;
                }
            });
            saveClubData();
            if (!this.syncMemberPracticeSelectsInPlace()) {
                renderClubUI();
            }
        },

        setFatiguedMembersRest: function (threshold = 60) {
            const members = ClubState.members || [];
            members.forEach((m) => {
                if ((m.fatigue || 0) >= threshold) {
                    const oldPartnerId = getSpecialPartnerId(m.assignedPractice);
                    assignMemberRestWithReturn(m);
                    if (oldPartnerId) {
                        const oldPartner = members.find((item) => item.id === oldPartnerId);
                        if (oldPartner && getSpecialPartnerId(oldPartner.assignedPractice) === m.id) {
                            assignMemberRestWithReturn(oldPartner);
                        }
                    }
                }
            });
            saveClubData();
            if (!this.syncMemberPracticeSelectsInPlace()) {
                renderClubUI();
            }
        },

        showQuickAssignHelp: function (type) {
            showQuickAssignHelp(type);
        },

        onChangeSpecialPartnerA: function (partnerAId) {
            const prevA = ClubState.selectedSpecialPartnerAId;
            ClubState.selectedSpecialPartnerAId = partnerAId;
            if (ClubState.selectedSpecialTargetId === partnerAId) {
                if (prevA && prevA !== partnerAId && ClubState.members.some((m) => m.id === prevA)) {
                    ClubState.selectedSpecialTargetId = prevA;
                } else {
                    const alt = ClubState.members.find((m) => m.id !== partnerAId);
                    ClubState.selectedSpecialTargetId = alt ? alt.id : null;
                }
            }
            saveClubData();
            renderClubUI();
        },

        onChangeSpecialTarget: function (targetId) {
            const prevB = ClubState.selectedSpecialTargetId;
            ClubState.selectedSpecialTargetId = targetId;
            if (ClubState.selectedSpecialPartnerAId === targetId) {
                if (prevB && prevB !== targetId && ClubState.members.some((m) => m.id === prevB)) {
                    ClubState.selectedSpecialPartnerAId = prevB;
                } else {
                    const alt = ClubState.members.find((m) => m.id !== targetId);
                    ClubState.selectedSpecialPartnerAId = alt ? alt.id : null;
                }
            }
            saveClubData();
            renderClubUI();
        },

        onChangeQuickSpecialPartnerA: function (partnerAId) {
            this.onChangeSpecialPartnerA(partnerAId);
            // ポップアップを開いたまま維持
            this.toggleQuickSpecialPopup(true);
        },

        onSpecialPractice: function (mode = 'manual') {
            const selA = document.getElementById('selSpecialPartnerA');
            const selB = document.getElementById('selSpecialTarget');
            const partnerAId = (selA && selA.value) ? selA.value : ClubState.selectedSpecialPartnerAId;
            const targetId = (selB && selB.value) ? selB.value : ClubState.selectedSpecialTargetId;
            if (partnerAId && targetId && partnerAId !== targetId) {
                ClubState.selectedSpecialPartnerAId = partnerAId;
                ClubState.selectedSpecialTargetId = targetId;
                startSpecialPracticeBout(partnerAId, targetId, mode);
            }
        },

        startSpecialPracticeBout: function (partnerAId, partnerBId, mode = 'manual') {
            startSpecialPracticeBout(partnerAId, partnerBId, mode);
        },

        setQuickSpecialMode: function (mode) {
            ClubState.quickSpecialMode = mode;
            const bar = document.getElementById('qSpecialModeBar');
            if (bar) {
                const pills = bar.querySelectorAll('.btn-q-mode-pill');
                pills.forEach((p) => {
                    p.classList.toggle('active', p.getAttribute('data-mode') === mode);
                });
            }
            const popup = document.getElementById('quickSpecialPopup');
            const partnerA = ClubState.members.find((m) => m.id === ClubState.selectedSpecialPartnerAId);
            if (popup) {
                const rows = popup.querySelectorAll('.btn-q-member-select');
                rows.forEach((row) => {
                    const isRowPlayer = row.getAttribute('data-is-player') === '1';
                    const includesCap = !!((partnerA && partnerA.isPlayer) || isRowPlayer);
                    const effMode = (!includesCap && mode === 'manual') ? 'spectate' : ((includesCap && !isCaptainAutoUnlocked() && mode !== 'manual') ? 'manual' : mode);
                    const labelEl = row.querySelector('.q-mem-btn-label');
                    if (labelEl) {
                        labelEl.textContent = effMode === 'spectate' ? '観戦 👀' : effMode === 'instant' ? '即時 ⚡' : '出陣 ⚔️';
                    }
                });
            }
        },

        toggleQuickSpecialPopup: function (forceState) {
            const popup = document.getElementById('quickSpecialPopup');
            const overlay = document.getElementById('quickSpecialOverlay');
            if (!popup) return;
            const willShow = (forceState !== undefined) ? !!forceState : (popup.style.display === 'none');
            popup.style.display = willShow ? 'block' : 'none';
            if (overlay) overlay.style.display = willShow ? 'block' : 'none';
        },

        launchQuickSpecialPractice: function (memberBId) {
            this.toggleQuickSpecialPopup(false);
            if (!memberBId) return;
            const selA = document.getElementById('selQuickSpecialPartnerA');
            const partnerAId = (selA && selA.value) ? selA.value : ClubState.selectedSpecialPartnerAId;
            if (!partnerAId || partnerAId === memberBId) return;

            ClubState.selectedSpecialPartnerAId = partnerAId;
            ClubState.selectedSpecialTargetId = memberBId;

            const mA = ClubState.members.find((m) => m.id === partnerAId);
            const mB = ClubState.members.find((m) => m.id === memberBId);
            const includesCap = !!((mA && mA.isPlayer) || (mB && mB.isPlayer));
            const rawMode = ClubState.quickSpecialMode || (includesCap ? 'manual' : 'spectate');
            const effMode = (!includesCap && rawMode === 'manual') ? 'spectate' : ((includesCap && !isCaptainAutoUnlocked() && rawMode !== 'manual') ? 'manual' : rawMode);
            startSpecialPracticeBout(partnerAId, memberBId, effMode);
        },

        recruitDualClubMember: function (targetSlot = null) {
            if (ClubState.members.length >= 5) {
                alert('すでに5名以上の部員が在籍しているため、助っ人の勧誘はできません。');
                return;
            }
            const recruit = createDualClubMember();
            ClubState.members.push(recruit);

            let slotName = '控え';
            if (typeof targetSlot === 'number' && targetSlot >= 0 && targetSlot < 5) {
                // ボタンを押した枠に助っ人を設定
                ClubState.order[targetSlot] = recruit.id;
                slotName = POS_NAMES[targetSlot];
            } else {
                // スロット未指定の場合：欠員枠があれば副将(3)→中堅(2)→次鋒(1)→先鋒(0)の空き枠に配置
                const slotPriority = [3, 2, 1, 0];
                const emptySlot = slotPriority.find((s) => !ClubState.order[s]);
                if (emptySlot !== undefined) {
                    ClubState.order[emptySlot] = recruit.id;
                    slotName = POS_NAMES[emptySlot];
                }
            }

            sanitizeOrder();
            ClubState.activityLog.unshift(`🤝【${ClubState.year}年目 ${ClubState.month}月${ClubState.week}週】部員不足を補うため、${recruit.originalClub}から【${recruit.name}】を掛け持ちの助っ人として勧誘・入部させました！（配置：${slotName}）`);
            saveClubData();
            renderClubUI();
        },

        executeNewSchoolYear: function () {
            executeNewSchoolYear();
        },

        getFreshmenRecruitRange: function (districtRank, nationalRank) {
            return getFreshmenRecruitRange(districtRank, nationalRank);
        },

        renderClubUI: function () {
            renderClubUI();
        },

        saveClubData: function () {
            saveClubData();
        },

        openOrderEditor: function () {
            ClubState.viewPhase = 'order_edit';
            renderClubUI();
        },

        openKachinukiSelection: function () {
            openKachinukiSelection();
        },

        setKachinukiOrderMode: function (mode) {
            setKachinukiOrderMode(mode);
        },

        startKachinukiRun: function () {
            startKachinukiRun();
        },

        startKachinukiAutoSpectateRun: function () {
            startKachinukiAutoSpectateRun();
        },

        startKachinukiAutoSpectate: function () {
            startKachinukiAutoSpectate();
        },

        pauseKachinukiAutoSpectate: function () {
            pauseKachinukiAutoSpectate();
        },

        launchKachinukiSpectateImmediate: function () {
            launchKachinukiSpectateImmediate();
        },

        stopKachinukiAutoSpectateAndSkipToCaptain: function () {
            stopKachinukiAutoSpectateAndSkipToCaptain();
        },

        launchKachinukiBout: function (mode) {
            launchKachinukiBout(mode);
        },

        stepKachinukiInstant: function () {
            clearKachinukiAutoSpectateTimers();
            ClubState.isKachinukiAutoSpectating = false;
            simulateKachinukiSingleBout(false);
        },

        skipKachinukiToCaptain: function () {
            skipKachinukiToCaptain();
        },

        skipKachinukiAll: function () {
            skipKachinukiAll();
        },

        applyKachinukiResult: function (applyType) {
            applyKachinukiResult(applyType);
        },

        cancelKachinukiSelection: function () {
            cancelKachinukiSelection();
        },

        closeOrderEditor: function () {
            ClubState.viewPhase = 'dashboard';
            saveClubData();
            renderClubUI();
        },

        swapOrder: function (idxA, idxB) {
            if (idxA < 0 || idxA >= 5 || idxB < 0 || idxB >= 5) return;
            const tmp = ClubState.order[idxA];
            ClubState.order[idxA] = ClubState.order[idxB];
            ClubState.order[idxB] = tmp;
            saveClubData();
            renderClubUI();
        },

        setSlotMember: function (slotIdx, newMemberId) {
            if (slotIdx < 0 || slotIdx >= 5 || !newMemberId) return;

            while (ClubState.order.length < 5) {
                ClubState.order.push(null);
            }

            const oldMemberId = ClubState.order[slotIdx];
            if (oldMemberId === newMemberId) return;

            const existingSlotIdx = ClubState.order.indexOf(newMemberId);
            if (existingSlotIdx !== -1) {
                // スロット同士の入れ替え
                ClubState.order[existingSlotIdx] = oldMemberId || null;
                ClubState.order[slotIdx] = newMemberId;
            } else {
                // 控えからの配置（元いた選手は自動的に控えへ移行）
                ClubState.order[slotIdx] = newMemberId;
            }

            saveClubData();
            renderClubUI();
        },

        scrollOrderList: function (delta) {
            const el = document.querySelector('.club-members-grid');
            if (el) {
                el.scrollBy({ left: delta, behavior: 'smooth' });
                const maxS = Math.max(0, el.scrollWidth - el.clientWidth);
                const target = Math.max(0, Math.min(maxS, el.scrollLeft + delta));
                ClubState.memberGridScrollLeft = target;
                setTimeout(() => {
                    if (el) ClubState.memberGridScrollLeft = el.scrollLeft;
                }, 350);
            }
        },

        openHistoryScreen: function () {
            ClubState.viewPhase = 'history';
            renderClubUI();
        },

        closeHistoryScreen: function () {
            ClubState.viewPhase = 'dashboard';
            renderClubUI();
        },

        openRivalDirectory: function () {
            ensureRivalSchoolsInitialized();
            ClubState.rivalDirectoryScrollTop = 0;
            ClubState.viewPhase = 'rival_directory';
            renderClubUI();
        },

        closeRivalDirectory: function () {
            ClubState.rivalDirectoryScrollTop = 0;
            ClubState.viewPhase = 'dashboard';
            renderClubUI();
        },

        setRivalDirectoryTab: function (tab) {
            ClubState.rivalDirectoryTab = tab || 'local';
            ClubState.rivalDirectoryScrollTop = 0;
            renderClubUI();
        },

        setRivalDirectoryFilter: function (key, value) {
            if (!ClubState.rivalDirectoryFilter) {
                ClubState.rivalDirectoryFilter = { pref: 'all', grade: 'all', sort: 'power', query: '', rankQuery: '', myOnly: false, page: 1 };
            }
            ClubState.rivalDirectoryFilter[key] = value;
            if (key !== 'page') {
                ClubState.rivalDirectoryFilter.page = 1;
            }
            ClubState.rivalDirectoryScrollTop = 0;
            renderClubUI();
        },

        setRivalDirectoryPage: function (page) {
            if (!ClubState.rivalDirectoryFilter) {
                ClubState.rivalDirectoryFilter = { pref: 'all', grade: 'all', sort: 'power', query: '', rankQuery: '', myOnly: false, page: 1 };
            }
            ClubState.rivalDirectoryFilter.page = Math.max(1, Number(page) || 1);
            ClubState.rivalDirectoryScrollTop = 0;
            renderClubUI();
        },

        toggleRivalSchoolExpand: function (schoolId) {
            const curView = document.querySelector('.club-rival-directory-view');
            ClubState.rivalDirectoryScrollTop = curView ? curView.scrollTop : 0;
            ClubState.rivalDirectoryExpandedSchoolId = (ClubState.rivalDirectoryExpandedSchoolId === schoolId) ? null : schoolId;
            renderClubUI();
        },

        startTournamentMatch: function () {
            // 6月1週：インターハイ個人予選
            if (ClubState.month === 6 && ClubState.week === 1) {
                if (ClubState.members.length === 0) {
                    alert('部員が不在のため、個人予選に出場できません。');
                    return;
                }
                ClubState.openingTournamentType = 'interhigh_district';
                ClubState.viewPhase = 'tournament_opening';
                saveClubData();
                renderClubUI();
                return;
            }

            // 8月1週：インターハイ全国個人戦
            if (ClubState.month === 8 && ClubState.week === 1) {
                if (ClubState.qualifiedForInterhigh && ClubState.interhighQualifiedMemberIds && ClubState.interhighQualifiedMemberIds.length > 0) {
                    ClubState.openingTournamentType = 'interhigh_national';
                    ClubState.viewPhase = 'tournament_opening';
                    saveClubData();
                    renderClubUI();
                    return;
                }
            }

            // 12月3週・3月4週：団体戦大会（最低5名必要）
            if (ClubState.members.length < 5) {
                alert(`団体戦大会には最低5名の部員が必要です（現在: ${ClubState.members.length}名）。部員が不足しているため出陣できません。`);
                return;
            }
            if (ClubState.month === 12 && ClubState.week === 3) {
                ClubState.openingTournamentType = 'district';
                ClubState.viewPhase = 'tournament_opening';
                saveClubData();
                renderClubUI();
            } else if (ClubState.month === 3 && ClubState.week === 4 && ClubState.qualifiedForNational) {
                ClubState.openingTournamentType = 'national';
                ClubState.viewPhase = 'tournament_opening';
                saveClubData();
                renderClubUI();
            }
        },

        proceedFromOpeningToMatch: function () {
            const type = ClubState.openingTournamentType;
            if (type === 'interhigh_district') {
                triggerInterhighDistrictTournament();
            } else if (type === 'interhigh_national') {
                triggerInterhighNationalTournament();
            } else if (type === 'district') {
                triggerDistrictTournament();
            } else if (type === 'national') {
                triggerNationalTournament();
            }
            ClubState.viewPhase = 'match_sim';
            saveClubData();
            renderClubUI();
        },

        debugTriggerDistrictTournament: function () {
            if (ClubState.members.length < 5) {
                alert(`団体戦大会には最低5名の部員が必要です（現在: ${ClubState.members.length}名）。部員が不足しているため大会を開始できません。`);
                return;
            }
            triggerDistrictTournament();
        },

        debugTriggerInterhighDistrictTournament: function () {
            if (ClubState.members.length === 0) {
                alert('部員が不在のため大会を開始できません。');
                return;
            }
            triggerInterhighDistrictTournament();
        },

        debugTriggerInterhighNationalTournament: function () {
            if (ClubState.members.length === 0) {
                alert('部員が不在のため大会を開始できません。');
                return;
            }
            triggerInterhighNationalTournament();
        },

        getState: function () {
            return ClubState;
        },

        stepSimBout: function () {
            clearAutoSpectateTimers();
            const match = ClubState.currentMatchData;
            if (!match || !match.activeBouts || match.activeBouts.isFinished) return;

            const boutsData = match.activeBouts;
            const curBout = boutsData.bouts[boutsData.currentBoutIndex];
            if (curBout && !curBout.played) {
                if (curBout.isPlayerBout) {
                    if (isCaptainAutoUnlocked() && ClubState.captainAutoMode) {
                        simulateAIBout(curBout);
                        boutsData.currentBoutIndex++;
                        if (boutsData.currentBoutIndex >= boutsData.bouts.length) {
                            boutsData.isFinished = true;
                            if (match.isIndividual) {
                                evaluateIndividualRound(boutsData);
                            } else {
                                evaluateTeamMatch(boutsData);
                            }
                        }
                        saveClubData();
                        renderClubUI();
                    } else {
                        window.KendoClub.launchPlayerBout();
                    }
                } else {
                    simulateAIBout(curBout);
                    boutsData.currentBoutIndex++;
                    if (boutsData.currentBoutIndex >= boutsData.bouts.length) {
                        boutsData.isFinished = true;
                        if (match.isIndividual) {
                            evaluateIndividualRound(boutsData);
                        } else {
                            evaluateTeamMatch(boutsData);
                        }
                    }
                    saveClubData();
                    renderClubUI();
                }
            }
        },

        simulatePlayerBoutInstant: function () {
            clearAutoSpectateTimers();
            const match = ClubState.currentMatchData;
            if (!match || !match.activeBouts || match.activeBouts.isFinished) return;

            const boutsData = match.activeBouts;
            const curBout = boutsData.bouts[boutsData.currentBoutIndex];
            if (curBout && !curBout.played) {
                simulateAIBout(curBout);
                boutsData.currentBoutIndex++;
                if (boutsData.currentBoutIndex >= boutsData.bouts.length) {
                    boutsData.isFinished = true;
                    if (match.isIndividual) {
                        evaluateIndividualRound(boutsData);
                    } else {
                        evaluateTeamMatch(boutsData);
                    }
                }
                saveClubData();
                renderClubUI();
            }
        },

        toggleCaptainAutoMode: function () {
            if (!isCaptainAutoUnlocked()) return;
            ClubState.captainAutoMode = !ClubState.captainAutoMode;
            saveClubData();
            renderClubUI();
        },

        skipToPlayerOrEnd: function () {
            clearAutoSpectateTimers();
            const match = ClubState.currentMatchData;
            if (!match || !match.activeBouts || match.activeBouts.isFinished) return;

            const boutsData = match.activeBouts;
            const totalBouts = boutsData.bouts.length;
            const canAutoCaptain = isCaptainAutoUnlocked() && ClubState.captainAutoMode;

            while (boutsData.currentBoutIndex < totalBouts) {
                const curBout = boutsData.bouts[boutsData.currentBoutIndex];
                if (curBout.isPlayerBout && !curBout.played && !canAutoCaptain) {
                    saveClubData();
                    renderClubUI();
                    return;
                }
                if (!curBout.played) simulateAIBout(curBout);
                boutsData.currentBoutIndex++;
            }

            boutsData.isFinished = true;
            if (match.isIndividual) {
                evaluateIndividualRound(boutsData);
            } else {
                evaluateTeamMatch(boutsData);
            }
            saveClubData();
            renderClubUI();
        },

        launchSpectateBout: function () {
            clearAutoSpectateTimers();
            ClubState.isAutoSpectating = true;
            window.KendoClub.launchMatchBout(true);
        },

        launchSpectateBoutImmediate: function () {
            clearAutoSpectateTimers();
            ClubState.isAutoSpectating = true;
            window.KendoClub.launchMatchBout(true);
        },

        pauseAutoSpectating: function () {
            clearAutoSpectateTimers();
            ClubState.isAutoSpectating = false;
            renderClubUI();
        },

        launchPlayerBout: function () {
            clearAutoSpectateTimers();
            ClubState.isAutoSpectating = false;
            window.KendoClub.launchMatchBout(false);
        },

        stopAutoSpectateAndSkipToPlayer: function () {
            clearAutoSpectateTimers();
            ClubState.isAutoSpectating = false;
            const match = ClubState.currentMatchData;
            if (match && match.activeBouts) {
                const boutsData = match.activeBouts;
                const totalBouts = boutsData.bouts.length;
                while (boutsData.currentBoutIndex < totalBouts) {
                    const curBout = boutsData.bouts[boutsData.currentBoutIndex];
                    if (curBout.isPlayerBout && !curBout.played) break;
                    if (!curBout.played) {
                        simulateAIBout(curBout);
                        boutsData.currentBoutIndex++;
                        if (boutsData.currentBoutIndex >= totalBouts) {
                            boutsData.isFinished = true;
                            if (match.isIndividual) {
                                evaluateIndividualRound(boutsData);
                            } else {
                                evaluateTeamMatch(boutsData);
                            }
                        }
                    } else {
                        break;
                    }
                }
                saveClubData();
            }
            if (window.KendoGameEngine && window.KendoGameEngine.showClubScreen) {
                window.KendoGameEngine.showClubScreen();
            }
            renderClubUI();
        },

        launchMatchBout: function (isSpectating = false) {
            const match = ClubState.currentMatchData;
            if (!match || !match.activeBouts) return;
            const boutsData = match.activeBouts;
            const curBout = boutsData.bouts[boutsData.currentBoutIndex];
            if (!curBout) return;

            const playerMember = curBout.myMember;
            const enemyMember = curBout.enemyMember;
            const isIndividual = !!match.isIndividual;
            const isIntraClub = !!curBout.isIntraClub;

            // ── インターハイ全国総体：準決勝・決勝の対戦相手パラメータ保証（プレイヤー限界超えの頂点） ──
            if (isIndividual && match.type === 'interhigh_national' && !isIntraClub && enemyMember) {
                const rIdx = match.currentRoundIdx;
                const rName = boutsData.roundName || '';
                const isFinal = (rIdx === 4 || rName.includes('決勝'));
                const isSemi = (rIdx === 3 || rName.includes('準決勝'));

                const techReqMap = {
                    hien_men: 'men', gouriki_men: 'men', tenkou_men: 'men',
                    dengeki_kote: 'kote', kasumi_kote: 'kote',
                    hayate_do: 'do', gen_do: 'do',
                    shiden_tsuki: 'tsuki', tensho_tsuki: 'tsuki'
                };
                const favTech = enemyMember.specialTechnique ? (techReqMap[enemyMember.specialTechnique] || 'men') : 'men';

                if (isFinal) {
                    // 👑 全国決勝相手：プレイヤー限界を超える絶対王者
                    enemyMember.hp = Math.max(enemyMember.hp || 6, 8);
                    enemyMember.maxHealth = Math.max(enemyMember.maxHealth || 6, 8);
                    enemyMember.str = Math.min(99, Math.max(enemyMember.str || 50, 80));
                    enemyMember.agi = Math.min(99, Math.max(enemyMember.agi || 50, 76));
                    enemyMember.spi = Math.min(99, Math.max(enemyMember.spi || 50, 82));
                    const maxStat = Math.max(enemyMember.str, enemyMember.agi, enemyMember.spi);
                    if (enemyMember.str === maxStat) enemyMember.str = Math.min(99, Math.max(enemyMember.str, 96));
                    else if (enemyMember.agi === maxStat) enemyMember.agi = Math.min(99, Math.max(enemyMember.agi, 96));
                    else enemyMember.spi = Math.min(99, Math.max(enemyMember.spi, 96));

                    if (enemyMember.skills) {
                        for (const k of ['men', 'kote', 'do', 'tsuki']) {
                            enemyMember.skills[k] = Math.min(99, Math.max(enemyMember.skills[k] || 40, 70));
                        }
                        enemyMember.skills[favTech] = Math.min(99, Math.max(enemyMember.skills[favTech], 96));
                    }
                } else if (isSemi) {
                    // ⚔️ 全国準決勝相手：プレイヤー限界と同等〜少し上
                    enemyMember.hp = Math.max(enemyMember.hp || 6, 7);
                    enemyMember.maxHealth = Math.max(enemyMember.maxHealth || 6, 7);
                    enemyMember.str = Math.min(99, Math.max(enemyMember.str || 40, 70));
                    enemyMember.agi = Math.min(99, Math.max(enemyMember.agi || 40, 66));
                    enemyMember.spi = Math.min(99, Math.max(enemyMember.spi || 40, 72));
                    const maxStat = Math.max(enemyMember.str, enemyMember.agi, enemyMember.spi);
                    if (enemyMember.str === maxStat) enemyMember.str = Math.min(99, Math.max(enemyMember.str, 88));
                    else if (enemyMember.agi === maxStat) enemyMember.agi = Math.min(99, Math.max(enemyMember.agi, 88));
                    else enemyMember.spi = Math.min(99, Math.max(enemyMember.spi, 88));

                    if (enemyMember.skills) {
                        for (const k of ['men', 'kote', 'do', 'tsuki']) {
                            enemyMember.skills[k] = Math.min(99, Math.max(enemyMember.skills[k] || 35, 60));
                        }
                        enemyMember.skills[favTech] = Math.min(99, Math.max(enemyMember.skills[favTech], 90));
                    }
                }
            }

            const enemyDisplayName = enemyMember.fullName || enemyMember.name;
            let enemyPatterns = [];
            if (enemyMember.stance === 'jodan' || enemyMember.favStance === 'jodan') {
                enemyPatterns = [
                    { stance: 'jodan', hint: `🔥【上段の構え】${enemyDisplayName}は頭上に構え「上段面」を狙っている！`, isDanger: true, weights: { 面: 60, 小手: 25, 胴: 15, 防御: 0, 崩し: 0, 突き: 0 } },
                    { stance: 'chudan', hint: `⚖️【中段の構え】${enemyDisplayName}は中段に戻りつつ「面」か「小手」を狙っている…`, isDanger: false, weights: { 面: 45, 小手: 35, 胴: 15, 防御: 5, 崩し: 0, 突き: 0 } },
                ];
            } else if (enemyMember.stance === 'waki' || enemyMember.favStance === 'waki') {
                enemyPatterns = [
                    { stance: 'waki', hint: `🌊【下段の構え】${enemyDisplayName}は竹刀を低く構え「後の先防御」か「抜き胴」を狙っている！`, isDanger: false, weights: { 防御: 50, 胴: 30, 小手: 15, 面: 5, 崩し: 0, 突き: 0 } },
                    { stance: 'chudan', hint: `⚖️【中段の構え】${enemyDisplayName}は間合いを測りながら鋭い「小手」を狙う！`, isDanger: false, weights: { 小手: 50, 防御: 25, 面: 15, 胴: 10, 崩し: 0, 突き: 0 } },
                ];
            } else {
                enemyPatterns = [
                    { stance: 'chudan', hint: `⚖️【中段の構え】${enemyDisplayName}は真っ直ぐ「面」か「小手」を狙っている！`, isDanger: false, weights: { 面: 45, 小手: 30, 胴: 15, 防御: 10, 崩し: 0, 突き: 0 } },
                    { stance: 'chudan', hint: `🛡️【中段の構え】${enemyDisplayName}は守りを固めつつ隙を伺っている…`, isDanger: false, weights: { 防御: 40, 面: 30, 小手: 20, 胴: 10, 崩し: 0, 突き: 0 } },
                ];
            }

            const enemySchool = isIntraClub
                ? ClubState.schoolName
                : (curBout.schoolName || boutsData.schoolName || (enemyMember && enemyMember.schoolName) || '');
            let enemyNameLabel = enemySchool ? `${enemySchool}・${enemyDisplayName}` : enemyDisplayName;
            let tourneyTypeTheme = 'district';
            if (match.type === 'national' || match.type === 'interhigh_national') {
                tourneyTypeTheme = 'national';
            }

            const quoteMode = isIntraClub ? 'intraClub' : (isIndividual ? 'individual' : 'team');
            const playerIntroQuote = buildPreMatchQuote(playerMember, enemyMember, {
                side: 'player',
                mode: quoteMode,
                roundName: boutsData.roundName || '',
                posName: curBout.posName || '',
                tournamentType: tourneyTypeTheme,
            });
            const enemyIntroQuote = buildPreMatchQuote(enemyMember, playerMember, {
                side: 'enemy',
                mode: quoteMode,
                roundName: boutsData.roundName || '',
                posName: sanitizePosName(enemyMember.role || curBout.posName || ''),
                tournamentType: tourneyTypeTheme,
                excludeQuote: playerIntroQuote,
            });

            const enemyArmorTheme = enemyMember.armorTheme || {
                doStops: ['#3b0764', '#581c87', '#7e22ce', '#3b0764', '#1e1b4b'],
                muneFill: '#1e1b4b',
                muneStitch: 'rgba(232, 121, 249, 0.85)',
                tareLine: 'rgba(232, 121, 249, 0.65)',
            };

            const enemyPref = isIntraClub
                ? ClubState.prefecture
                : (curBout.pref || boutsData.pref || (enemyMember && enemyMember.pref) || (curBout.enemyFighter && curBout.enemyFighter.pref) || (match.type === 'district' || match.type === 'interhigh_district' ? ClubState.prefecture : ''));

            if (window.KendoGameEngine && window.KendoGameEngine.startCustomMatch) {
                window.KendoGameEngine.startCustomMatch({
                    isIndividual: isIndividual,
                    isIntraClub: isIntraClub,
                    roundName: boutsData.roundName || '',
                    boutPosName: curBout.posName || '',
                    isSpectating: isSpectating,
                    tournamentType: tourneyTypeTheme,
                    playerData: {
                        id: playerMember.id,
                        face: playerMember.face,
                        name: playerMember.name,
                        grade: playerMember.grade || (playerMember.isPlayer && ClubState.captain ? ClubState.captain.grade : (ClubState.year || 1)),
                        schoolName: ClubState.schoolName,
                        prefecture: ClubState.prefecture,
                        roleTitle: (() => {
                            const baseRole = isIndividual
                                ? (playerMember.isPlayer ? '主将' : '')
                                : (playerMember.isPlayer && curBout.posName === '大将' ? '大将・主将' : curBout.posName);
                            const archLabel = playerMember.isClubDual
                                ? `${playerMember.originalClub || '他部'}助っ人`
                                : (playerMember.archetypeName || '');
                            return [baseRole, archLabel].filter(Boolean).join('・') || (playerMember.grade ? `${playerMember.grade}年` : '');
                        })(),
                        styleTag: `${(playerMember.favStance || playerMember.stance) === 'jodan' ? '上段' : (playerMember.favStance || playerMember.stance) === 'waki' ? '下段の構え' : '中段'}の気迫`,
                        maxHealth: getEffectiveMaxHealth(playerMember),
                        baseMaxHealth: playerMember.maxHealth || 6,
                        fatigue: playerMember.fatigue || 0,
                        initialKiai: 0,
                        favStance: playerMember.favStance || 'chudan',
                        skills: playerMember.skills,
                        specialTechnique: playerMember.specialTechnique,
                        introQuote: playerIntroQuote,
                        str: playerMember.str,
                        agi: playerMember.agi,
                        spi: playerMember.spi,
                        armorTheme: playerMember.armorTheme,
                    },
                    enemyData: {
                        id: enemyMember.id || `opp_${enemyMember.name}`,
                        face: enemyMember.face,
                        originalMember: enemyMember,
                        name: enemyNameLabel,
                        schoolName: enemySchool,
                        prefecture: enemyPref,
                        shortName: enemyDisplayName,
                        grade: enemyMember.grade || (enemyMember.role && enemyMember.role.match(/([1-3])年/)?.[1]) || (isIndividual ? 3 : 2),
                        role: isIndividual
                            ? (isIntraClub ? (enemyMember.isPlayer ? '主将' : (enemyMember.grade ? `${enemyMember.grade}年` : '')) : (enemyMember.role || (enemyMember.grade ? `${enemyMember.grade}年 個人代表` : '3年 個人代表')))
                            : sanitizePosName(enemyMember.role || curBout.posName),
                        rank: isIndividual
                            ? (enemyMember.title && !['代表剣士', '高校剣士', '代表選手'].includes(enemyMember.title) ? enemyMember.title : '')
                            : '',
                        styleTag: `${(enemyMember.stance || enemyMember.favStance) === 'jodan' ? '上段' : (enemyMember.stance || enemyMember.favStance) === 'waki' ? '下段の構え' : '中段'}の気迫`,
                        maxHealth: getEffectiveMaxHealth(enemyMember),
                        baseMaxHealth: enemyMember.maxHealth || enemyMember.hp || 6,
                        fatigue: enemyMember.fatigue || 0,
                        initialKiai: 0,
                        str: enemyMember.str,
                        agi: enemyMember.agi,
                        spi: enemyMember.spi,
                        skills: enemyMember.skills || { men: 10, kote: 10, do: 10, tsuki: 8 },
                        specialTechnique: enemyMember.specialTechnique || 'hien_men',
                        introQuote: enemyIntroQuote,
                        armorTheme: enemyArmorTheme,
                        patterns: enemyPatterns,
                    },
                    onMatchEnd: function (result) {
                        curBout.played = true;
                        const techFullNames = { 'メ': '面', 'コ': '小手', 'ド': '胴', 'ツ': '突き', '反': '反則' };
                        let winnerSide = 'draw';

                        if (result.winner === 'player') {
                            curBout.winner = 'my';
                            winnerSide = 'my';
                            const winKana = (result.myScore && result.myScore.length > 0)
                                ? result.myScore[result.myScore.length - 1]
                                : (result.winningKana || 'メ');
                            curBout.myScore = [winKana];
                            curBout.enemyScore = [];
                            const moveName = techFullNames[winKana] || result.winningMove || '面';
                            curBout.log.push(isSpectating
                                ? `【観戦】${playerMember.name}が勝負を決める鮮やかな【${moveName}】を放ち、見事に勝利を収めました！`
                                : `【実戦】あなたが勝負を決める鮮やかな【${moveName}】を一閃！勝利を掴み取りました！`);
                        } else if (result.winner === 'enemy') {
                            curBout.winner = 'enemy';
                            winnerSide = 'enemy';
                            const winKana = (result.enemyScore && result.enemyScore.length > 0)
                                ? result.enemyScore[result.enemyScore.length - 1]
                                : (result.winningKana || 'メ');
                            curBout.myScore = [];
                            curBout.enemyScore = [winKana];
                            const moveName = techFullNames[winKana] || result.winningMove || '面';
                            curBout.log.push(isSpectating
                                ? `【観戦】${playerMember.name}は相手の勝負を決める鋭い【${moveName}】に屈し惜敗…`
                                : `【実戦】相手の勝負を決める鋭い【${moveName}】に屈し惜敗…！`);
                        } else {
                            // 個人戦での引き分け防止（延長一本勝負判定）
                            if (isIndividual) {
                                curBout.winner = 'my';
                                winnerSide = 'my';
                                curBout.myScore = ['メ'];
                                curBout.enemyScore = [];
                                curBout.log.push(`【延長戦】息詰まる攻防の末、${playerMember.name}が意地の【面】を決めて激闘を制しました！`);
                            } else {
                                curBout.winner = 'draw';
                                winnerSide = 'draw';
                                curBout.myScore = [];
                                curBout.enemyScore = [];
                                const isMutual = result.winningMove === '相打ち' || (result.playerHp <= 0 && result.enemyHp <= 0);
                                const drawReason = isMutual ? '相打ちにより引き分け！' : '決定打なく引き分け！';
                                curBout.log.push(isSpectating
                                    ? `【観戦】互いに譲らぬ攻防の末、${drawReason}`
                                    : `【主将実戦】互いに譲らぬ攻防の末、${drawReason}`);
                            }
                        }

                        // 個人戦トーナメントブラケットへの結果反映
                        if (isIndividual) {
                            applyIndividualMatchOutcome(curBout, winnerSide, curBout.myScore, curBout.enemyScore, curBout.log);
                        }

                        // 試合結果に基づくパラメータ成長＆疲労度蓄積
                        const realPlayerMember = getRealClubMember(playerMember) || playerMember;
                        const stats = result.boutStats || {
                            hits: result.winner === 'player' ? 1 : 0,
                            blocks: 0,
                            rounds: result.rounds || 3,
                            winningMove: result.winner === 'player' ? (result.winningMove || '面') : null,
                            pushWins: 0,
                            playerHpLost: result.playerHpLost || 0,
                            playerFatigueAdded: result.playerFatigueAdded,
                        };
                        if (result.winner === 'player' && !stats.winningMove && result.winningMove) {
                            stats.winningMove = result.winningMove;
                        }
                        const growth = applyBoutGrowth(realPlayerMember, stats);
                        if (growth) {
                            curBout.log.push(growth.summary);
                        }

                        // 対戦相手（敵選手）にも試合による疲労度を蓄積
                        if (curBout.enemyMember) {
                            const eHpLost = (result.boutStats && result.boutStats.enemyHpLost !== undefined)
                                ? result.boutStats.enemyHpLost
                                : (result.enemyHpLost || 0);
                            const eRounds = result.rounds || (result.boutStats && result.boutStats.rounds) || 3;
                            const eFatigueInc = (result.boutStats && result.boutStats.enemyFatigueAdded !== undefined)
                                ? result.boutStats.enemyFatigueAdded
                                : Math.round(eRounds * 1.2 + eHpLost * 4.5);
                            curBout.enemyMember.fatigue = Math.min(100, (curBout.enemyMember.fatigue || 0) + Math.max(5, eFatigueInc));
                        }

                        // 同門対決の場合、敵側（仲間部員）にもパラメータ成長を適用！
                        if (isIntraClub) {
                            const realEnemyMember = getRealClubMember(enemyMember);
                            if (realEnemyMember) {
                                const isEnemyWin = result.winner === 'enemy';
                                const enemyStats = {
                                    hits: isEnemyWin ? 1 : 0,
                                    blocks: 1,
                                    playerHpLost: (result.boutStats && result.boutStats.enemyHpLost !== undefined) ? result.boutStats.enemyHpLost : 0,
                                    playerFatigueAdded: (result.boutStats && result.boutStats.enemyFatigueAdded),
                                };
                                const enemyGrowth = applyBoutGrowth(realEnemyMember, enemyStats);
                                if (enemyGrowth) {
                                    curBout.log.push(`【${realEnemyMember.name}】${enemyGrowth.summary}`);
                                }
                            }
                        }

                        boutsData.currentBoutIndex++;
                        if (boutsData.currentBoutIndex >= boutsData.bouts.length) {
                            boutsData.isFinished = true;
                            if (match.isIndividual) {
                                evaluateIndividualRound(boutsData);
                            } else {
                                evaluateTeamMatch(boutsData);
                            }
                        }

                        saveClubData();

                        // 試合終了・結果反映時はBGMを停止
                        if (window.KendoBGM && window.KendoBGM.stop) {
                            window.KendoBGM.stop();
                        }

                        // 1試合終了後はスコアボード画面を表示
                        if (window.KendoGameEngine && window.KendoGameEngine.showClubScreen) {
                            window.KendoGameEngine.showClubScreen();
                        }

                        // リアルタイム観戦が有効で、次の試合が存在し、かつ次の試合が手動操作を要求しない場合（主将自動化有効を含む）
                        const nextBout = boutsData.bouts[boutsData.currentBoutIndex];
                        const canAutoCaptain = isCaptainAutoUnlocked() && ClubState.captainAutoMode;
                        const isNextAllowed = nextBout && !nextBout.played && (!nextBout.isPlayerBout || canAutoCaptain);
                        const shouldContinueSpectating = ClubState.isAutoSpectating && isNextAllowed;

                        if (shouldContinueSpectating) {
                            renderClubUI();
                            startAutoSpectateCountdown();
                        } else {
                            ClubState.isAutoSpectating = false;
                            clearAutoSpectateTimers();
                            renderClubUI();
                        }
                    },
                });
            }
        },

        showRoundResult: function () {
            ClubState.viewPhase = 'match_result';
            if (window.KendoBGM && window.KendoBGM.stop) {
                window.KendoBGM.stop();
            }
            renderClubUI();
        },

        advanceTournamentRound: function () {
            const match = ClubState.currentMatchData;
            if (!match) return;

            // 勝ち上がり時：次戦までの試合間インターバルで選手ごとにランダム疲労回復（8〜18%）
            const recoveryLogs = [];
            const seenMemberIds = new Set();
            const targetMembers = match.isIndividual
                ? (match.participants || [])
                    .filter((p) => p && p.isAlive)
                    .map((p) => getRealClubMember(p))
                    .filter(Boolean)
                : (ClubState.order || [])
                    .map((id) => ClubState.members.find((m) => m.id === id))
                    .filter(Boolean);

            targetMembers.forEach((m) => {
                if (!m || seenMemberIds.has(m.id)) return;
                seenMemberIds.add(m.id);
                const before = Math.round(m.fatigue || 0);
                if (before <= 0) return;
                const healRoll = rollRoundIntervalRecovery();
                const after = Math.max(0, before - healRoll);
                const healed = before - after;
                m.fatigue = after;
                if (healed > 0) {
                    recoveryLogs.push({
                        memberId: m.id,
                        name: m.name,
                        healed: healed,
                        before: before,
                        after: after,
                    });
                }
            });
            match.lastRoundRecovery = recoveryLogs;

            match.currentRoundIdx++;
            if (match.bracket) {
                match.bracket.currentRoundIdx = match.currentRoundIdx;
            }
            if (!match.isIndividual) {
                ensureTeamTournamentBracket(match);
            }
            setupCurrentBouts();
            ClubState.viewPhase = 'match_sim';
            saveClubData();
            renderClubUI();
        },

        finishTournament: function (rank) {
            const match = ClubState.currentMatchData;
            if (!match) return;

            const isWin = rank === 'win';
            const rankLabel = isWin ? '優勝' : rank;

            // 大会上位に進出した他校選手・学校および自校出場選手の戦歴を記録
            recordTournamentRivalHighlights(match);
            recordTournamentMyClubHighlights(match, rankLabel);
            const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
            const capName = captain ? captain.name : '主将';

            if (match.type === 'interhigh_district') {
                // インターハイ予選（個人戦）
                ClubState.lastInterhighDistrictRank = rankLabel;
                if (!ClubState.stats.interhighDistrict) {
                    ClubState.stats.interhighDistrict = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
                }
                ClubState.stats.interhighDistrict.total++;
                if (isWin) {
                    ClubState.stats.interhighDistrict.win++;
                    ClubState.qualifiedForInterhigh = true;
                } else if (rankLabel === '準優勝') {
                    ClubState.stats.interhighDistrict.runnerUp++;
                    ClubState.qualifiedForInterhigh = true;
                } else if (rankLabel === 'ベスト4') {
                    ClubState.stats.interhighDistrict.best4++;
                } else if (rankLabel === 'ベスト8' || rankLabel === '2回戦敗退') {
                    ClubState.stats.interhighDistrict.best8++;
                }

                // 決勝進出者（優勝または準優勝の部員）をインターハイ全国出場権保持者として登録
                if (ClubState.qualifiedForInterhigh) {
                    const qualifiedMembers = (match.participants || []).filter((p) => p.isAlive || p.achievedRank === '準優勝').map((p) => p.memberId);
                    ClubState.interhighQualifiedMemberIds = qualifiedMembers.length > 0 ? qualifiedMembers : [captain.id];
                }

                // 自県の個人予選優勝選手を prefectureIhChampions に登録
                if (!ClubState.prefectureIhChampions || typeof ClubState.prefectureIhChampions !== 'object') {
                    ClubState.prefectureIhChampions = {};
                }
                if (match.bracket && Array.isArray(match.bracket.rounds)) {
                    const fRound = match.bracket.rounds[match.bracket.rounds.length - 1];
                    const fm = fRound && fRound.matches && fRound.matches[0];
                    if (fm && fm.played && fm.winner) {
                        const champF = fm.winner === 'playerA' ? fm.playerA : fm.playerB;
                        const runnerUpF = fm.winner === 'playerA' ? fm.playerB : fm.playerA;
                        const champId = champF ? (champF.rivalMemberId || champF.id || (champF.memberRef && champF.memberRef.id)) : null;
                        const runnerUpId = runnerUpF ? (runnerUpF.rivalMemberId || runnerUpF.id || (runnerUpF.memberRef && runnerUpF.memberRef.id)) : null;
                        const myPrefReps = [champId, runnerUpId].filter(Boolean);
                        if (myPrefReps.length > 0) {
                            ClubState.prefectureIhChampions[ClubState.prefecture] = myPrefReps;
                        }
                    }
                }
                simulateOtherPrefecturesIhDistrict();
                const isQual = ClubState.qualifiedForInterhigh;
                ClubState.activityLog.unshift(`🏆【${ClubState.year}年目 6月1週】インターハイ都道県個人予選 終了。最高成績：${rankLabel}！${isQual ? '8月のインターハイ（全国高校総体）への出場が決定！' : ''}`);

            } else if (match.type === 'interhigh_national') {
                // インターハイ全国（個人戦）
                ClubState.lastInterhighNationalRank = rankLabel;
                if (!ClubState.stats.interhighNational) {
                    ClubState.stats.interhighNational = { win: 0, runnerUp: 0, best4: 0, best8: 0, total: 0 };
                }
                ClubState.stats.interhighNational.total++;
                if (isWin) ClubState.stats.interhighNational.win++;
                else if (rankLabel === '準優勝') ClubState.stats.interhighNational.runnerUp++;
                else if (rankLabel === 'ベスト4') ClubState.stats.interhighNational.best4++;
                else if (rankLabel === 'ベスト8') ClubState.stats.interhighNational.best8++;

                ClubState.activityLog.unshift(`👑【${ClubState.year}年目 8月1週】全国高校総体（インターハイ）個人戦 終了。最高成績：${rankLabel}！`);

                // 全国大会終了に伴い、個人戦出場権をリセット（バッジを消去）
                ClubState.qualifiedForInterhigh = false;
                ClubState.interhighQualifiedMemberIds = [];

                if (isWin && (ClubState.stats.interhighNational.win + ClubState.stats.national.win) <= 1) {
                    ClubState.activityLog.unshift(`🏆【全国制覇・覇者特典】主将の試合自動化（オート観戦・即時判定）が解放されました！`);
                    ClubState.captainAutoUnlocked = true;
                    ClubState.captainAutoMode = true;
                    setPermanentPerk('captainAutoUnlocked', true);
                }

            } else if (match.type === 'district') {
                // 選抜地区大会（団体戦）
                ClubState.lastDistrictRank = rankLabel;
                ClubState.stats.district.total++;
                if (isWin) {
                    ClubState.stats.district.win++;
                    ClubState.qualifiedForNational = true;
                } else if (rankLabel === '準優勝') ClubState.stats.district.runnerUp++;
                else if (rankLabel === 'ベスト4') ClubState.stats.district.best4++;
                else if (rankLabel === 'ベスト8') ClubState.stats.district.best8++;

                // 自県の地区優勝校を prefectureChampions に登録し、他46都道府県の地区予選も一括実施
                if (!ClubState.prefectureChampions || typeof ClubState.prefectureChampions !== 'object') {
                    ClubState.prefectureChampions = {};
                }
                if (isWin) {
                    ClubState.prefectureChampions[ClubState.prefecture] = 'my_school';
                } else if (match.bracket && Array.isArray(match.bracket.rounds)) {
                    const fRound = match.bracket.rounds[match.bracket.rounds.length - 1];
                    const fm = fRound && fRound.matches && fRound.matches[0];
                    if (fm && fm.played && fm.winner) {
                        const champTeam = fm.winner === 'playerA' ? fm.playerA : fm.playerB;
                        if (champTeam && champTeam.schoolId) {
                            ClubState.prefectureChampions[ClubState.prefecture] = champTeam.schoolId;
                        }
                    }
                }
                simulateOtherPrefecturesDistrictTournaments(false);

                ClubState.activityLog.unshift(`🏆【${ClubState.year}年目 12月3週】${ClubState.prefecture}大会（選抜予選） 終了。成績：${rankLabel}！${isWin ? '全国選抜大会への出場が決定！' : ''}`);

            } else {
                // 全国選抜大会（団体戦）
                ClubState.lastNationalRank = rankLabel;
                ClubState.stats.national.total++;
                if (isWin) ClubState.stats.national.win++;
                else if (rankLabel === '準優勝') ClubState.stats.national.runnerUp++;
                else if (rankLabel === 'ベスト4') ClubState.stats.national.best4++;
                else if (rankLabel === 'ベスト8') ClubState.stats.national.best8++;

                ClubState.activityLog.unshift(`👑【${ClubState.year}年目 3月4週】全国高校選抜大会 終了。成績：${rankLabel}！`);
                if (isWin && (ClubState.stats.interhighNational.win + ClubState.stats.national.win) <= 1) {
                    ClubState.activityLog.unshift(`🏆【全国制覇・覇者特典】主将の試合自動化（オート観戦・即時判定）が解放されました！`);
                    ClubState.captainAutoUnlocked = true;
                    ClubState.captainAutoMode = true;
                    setPermanentPerk('captainAutoUnlocked', true);
                }
            }

            // 年度レコード（ClubState.history）の同期・更新
            let curHistory = ClubState.history.find((h) => h.year === ClubState.year);
            if (!curHistory) {
                curHistory = {
                    year: ClubState.year,
                    captainName: capName,
                    districtResult: ClubState.lastDistrictRank || '未開催',
                    nationalResult: ClubState.lastNationalRank || '未開催',
                    interhighDistrictResult: ClubState.lastInterhighDistrictRank || '不出場',
                    interhighNationalResult: ClubState.lastInterhighNationalRank || '不出場',
                };
                ClubState.history.unshift(curHistory);
            } else {
                curHistory.captainName = capName;
                if (ClubState.lastDistrictRank) curHistory.districtResult = ClubState.lastDistrictRank;
                if (ClubState.lastNationalRank) curHistory.nationalResult = ClubState.lastNationalRank;
                if (ClubState.lastInterhighDistrictRank) curHistory.interhighDistrictResult = ClubState.lastInterhighDistrictRank;
                if (ClubState.lastInterhighNationalRank) curHistory.interhighNationalResult = ClubState.lastInterhighNationalRank;
            }

            // 出場部員の大会戦績ボーナス（心技体のパラメータ成長）の適用
            const isNational = match.type === 'interhigh_national' || match.type === 'national';
            const growthResults = [];

            if (match.isIndividual) {
                // 個人戦：出場した各自校部員の戦績に応じた成長ボーナス
                const participants = match.participants || [];
                participants.forEach((p) => {
                    const realM = getRealClubMember(p);
                    if (!realM) return;
                    let mRank = p.achievedRank || rankLabel;
                    if (isWin && p.isAlive) {
                        mRank = '優勝';
                    }
                    const res = applyTournamentRankBonus(realM, mRank, isNational, true);
                    if (res) growthResults.push(res);
                });
            } else {
                // 団体戦：オーダー表の出場部員5名にチーム戦績に応じた成長ボーナス
                for (let i = 0; i < 5; i++) {
                    const memberId = ClubState.order[i];
                    const realM = ClubState.members.find((m) => m.id === memberId);
                    if (!realM) continue;
                    const res = applyTournamentRankBonus(realM, rankLabel, isNational, false);
                    if (res) growthResults.push(res);
                }
            }

            // 活動ログへの記録
            growthResults.forEach((res) => {
                ClubState.activityLog.unshift(`📈【大会戦績成長】${res.summary}`);
            });

            // 戦績アーカイブへ出場選手スナップショットを保存（大会戦績バッジ・成長反映後の状態）
            if (captain) {
                curHistory.captainSnapshot = createHistoryMemberSnapshot(captain, {
                    historyLabel: `${ClubState.year}年目 主将`,
                });
            }
            if (match.isIndividual) {
                const tourneyShort = match.type === 'interhigh_national' ? '総体全国(個人)' : '総体予選(個人)';
                const rosterKey = match.type === 'interhigh_national' ? 'interhighNationalRoster' : 'interhighDistrictRoster';
                const participants = Array.isArray(match.participants) ? match.participants : [];
                curHistory[rosterKey] = participants.map((p) => {
                    const realM = getRealClubMember(p);
                    let mRank = p.achievedRank || rankLabel;
                    if (isWin && p.isAlive) {
                        mRank = '優勝';
                    }
                    return {
                        memberId: p.memberId,
                        name: realM ? realM.name : p.name,
                        grade: realM ? realM.grade : 1,
                        isPlayer: !!(realM ? realM.isPlayer : p.isPlayer),
                        rank: mRank,
                        snapshot: realM ? createHistoryMemberSnapshot(realM, {
                            historyLabel: `${ClubState.year}年目 ${tourneyShort} ${mRank}`,
                        }) : null,
                    };
                });
            } else {
                const tourneyShort = match.type === 'national' ? '全国選抜(団体)' : '選抜予選(団体)';
                const rosterKey = match.type === 'national' ? 'nationalRoster' : 'districtRoster';
                const teamRoster = [];
                for (let i = 0; i < 5; i++) {
                    const memberId = ClubState.order[i];
                    const realM = ClubState.members.find((m) => m.id === memberId);
                    if (!realM) continue;
                    const posLabel = POS_NAMES[i] || '';
                    teamRoster.push({
                        positionIdx: i,
                        positionLabel: posLabel,
                        memberId: realM.id,
                        name: realM.name,
                        grade: realM.grade || 1,
                        isPlayer: !!realM.isPlayer,
                        snapshot: createHistoryMemberSnapshot(realM, {
                            historyLabel: `${ClubState.year}年目 ${tourneyShort} ${posLabel}`,
                        }),
                    });
                }
                curHistory[rosterKey] = teamRoster;
            }

            // 表彰式・閉会式セレモニーデータを準備して画面遷移
            const ceremonyData = prepareCeremonyResultData(match, rankLabel, growthResults);
            ClubState.ceremonyResultData = ceremonyData;
            ClubState.viewPhase = 'tournament_ceremony';
            saveClubData();
            renderClubUI();
        },

        proceedFromCeremonyToDashboard: function () {
            // 🏆 表彰状画面のBGMを確実に停止
            if (window.KendoBGM && window.KendoBGM.stop) {
                window.KendoBGM.stop();
            }

            ClubState.ceremonyResultData = null;
            ClubState.currentMatchData = null;
            ClubState.viewPhase = 'dashboard';

            // 大会終了後はまず必ず練習メニューの画面に戻すため、イベントの即時遷移は保留(deferEvent: true)
            advanceCalendarWeek(true);
            saveClubData();
            renderClubUI();
        },

        proceedFromFreshmanWelcomeToDashboard: function () {
            proceedFromFreshmanWelcomeToDashboard();
        },

        proceedFromRetireCeremonyToCaptainSelect: function () {
            proceedFromRetireCeremonyToCaptainSelect();
        },

        proceedFromRetireCeremonyToDashboard: function () {
            proceedFromRetireCeremonyToDashboard();
        },

        proceedFromNewTeamCeremonyToDashboard: function () {
            proceedFromNewTeamCeremonyToDashboard();
        },

        proceedFromPrologueToDashboard: function () {
            proceedFromPrologueToDashboard();
        },

        skipPrologueVideo: function () {
            skipPrologueVideo();
        },

        proceedFromPrologueVideoToStory: function () {
            proceedFromPrologueVideoToStory();
        },

        replayPrologueVideo: function () {
            replayPrologueVideo();
        },

        syncPrologueVideoAudio: function () {
            syncPrologueVideoAudio();
        },

        showClubEnding: function () {
            showClubEnding();
        },

        previewOpening: function (type = 'interhigh_district') {
            ClubState.openingTournamentType = type;
            ClubState.viewPhase = 'tournament_opening';
            renderClubUI();
        },

        previewCeremony: function (type = 'interhigh_district', rank = '優勝') {
            const mockMatch = {
                type: type,
                isIndividual: type.startsWith('interhigh'),
            };
            const captain = ClubState.members.find((m) => m.isPlayer) || ClubState.members[0];
            const capName = captain ? captain.name : '主将';
            const mockGrowth = [
                {
                    name: capName,
                    rankLabel: rank,
                    gains: ['気魄+3', '腕力+2', '敏捷+2', '面+3', '体力+1'],
                }
            ];
            ClubState.ceremonyResultData = prepareCeremonyResultData(mockMatch, rank, mockGrowth);
            ClubState.viewPhase = 'tournament_ceremony';
            renderClubUI();
        },

        confirmReset: function () {
            if (confirm('剣道部のデータを初期化し、高校名・主将の入力からやり直しますか？')) {
                resetClubData();
                renderClubUI();
                updateModeCardUI();
            }
        },

        getClubState: function () {
            return ClubState;
        },

        isCaptainAutoUnlocked: function () {
            return isCaptainAutoUnlocked();
        },

        reconcileBracketData: function (bracket) {
            reconcileBracketData(bracket);
        },

        simulateAIBout: function (bout) {
            return simulateAIBout(bout);
        },

        applyBoutGrowth: function (member, stats) {
            return applyBoutGrowth(member, stats);
        },

        getFatigueGrowthMultiplier: function (fatigue) {
            return getFatigueGrowthMultiplier(fatigue);
        },

        applyTournamentRankBonus: function (member, rankLabel, isNational, isIndividual) {
            return applyTournamentRankBonus(member, rankLabel, isNational, isIndividual);
        },

        prepareCeremonyResultData: function (match, rankLabel, growthResults = []) {
            return prepareCeremonyResultData(match, rankLabel, growthResults);
        },

        getIndividualRankLabel: function (roundIdx, totalRounds) {
            return getIndividualRankLabel(roundIdx, totalRounds);
        },

        getRealClubMember: function (target) {
            return getRealClubMember(target);
        },

        growStat: function (m, category, key, baseGain) {
            return growStat(m, category, key, baseGain);
        },

        completeEvent: function () {
            completeClubEvent();
        },

        startPracticeMatchFromEvent: function () {
            const oppSchoolId = ClubState.currentEventData ? ClubState.currentEventData.practiceOpponentSchoolId : null;
            triggerPracticeMatch(oppSchoolId);
        },

        finishPracticeMatch: function () {
            finishPracticeMatch();
        },

        showEventArtModal: function (imgSrc, title) {
            const existing = document.getElementById('event-art-modal-overlay');
            if (existing) existing.remove();

            if (!imgSrc) return;

            const overlay = document.createElement('div');
            overlay.id = 'event-art-modal-overlay';
            overlay.className = 'event-art-modal-overlay';
            overlay.innerHTML = `
                <div class="event-art-modal-dialog" onclick="event.stopPropagation();">
                    <button type="button" class="event-art-modal-close" title="閉じる" onclick="document.getElementById('event-art-modal-overlay')?.remove();">✕</button>
                    <img class="event-art-modal-img" src="${imgSrc}" alt="${escapeHtml(title || 'イベントイラスト')}">
                    ${title ? `<div class="event-art-modal-caption">${escapeHtml(title)}</div>` : ''}
                </div>
            `;

            overlay.addEventListener('click', () => {
                overlay.remove();
            });

            const onKeyDown = (e) => {
                if (e.key === 'Escape') {
                    overlay.remove();
                    document.removeEventListener('keydown', onKeyDown);
                }
            };
            document.addEventListener('keydown', onKeyDown);

            document.body.appendChild(overlay);
        },

        launchPendingEvent: function () {
            if (!ClubState.pendingEventData) return;
            ClubState.currentEventData = ClubState.pendingEventData;
            ClubState.pendingEventData = null;
            ClubState.viewPhase = 'event_scene';
            saveClubData();
            renderClubUI();
        },

        launchNewSchoolYear: function () {
            if (!ClubState.pendingNewSchoolYear) return;
            ClubState.pendingNewSchoolYear = false;
            executeNewSchoolYear();
        },

        triggerEventById: function (eventId) {
            const ev = CLUB_EVENTS.find(e => e.id === eventId);
            if (ev) {
                if (ev.category === 'seasonal') {
                    markEventTriggeredThisYear(ev.id);
                }
                triggerClubEvent(ev);
                saveClubData();
                renderClubUI();
                return true;
            }
            return false;
        },

        getEvents: function () {
            return CLUB_EVENTS;
        },

        clearMobilePortal: function () {
            clearMobilePortal();
        },

        getEffectiveMaxHealth: function (m) {
            return getEffectiveMaxHealth(m);
        },

        // 📜 部活動日誌・データ管理モーダル
        openClubLogModal: function () {
            const modal = document.getElementById('clubLogModal');
            const body = document.getElementById('clubLogModalBody');
            if (!modal || !body) return;
            const logItems = (ClubState.activityLog || []).slice(0, 15).map((log) => `<li>${log}</li>`).join('');
            body.innerHTML = `
                <div class="club-log-modal-section">
                    <h4>📜 最近の部活動日誌</h4>
                    <ul class="club-log-list modal-log-list">
                        ${logItems || '<li>まだ記録がありません。</li>'}
                    </ul>
                </div>
                <div class="club-log-modal-footer">
                    <button type="button" class="btn-club-reset" onclick="window.KendoClub.closeClubLogModal(); window.KendoClub.confirmReset();">
                        🗑️ データをリセットして最初から
                    </button>
                </div>
            `;
            modal.style.display = 'flex';
        },

        closeClubLogModal: function () {
            const modal = document.getElementById('clubLogModal');
            if (modal) modal.style.display = 'none';
        },

        // 📱 スマホ向けタブ切替（ダッシュボード / オーダー編成 / 大会進行）
        setDashboardMobileTab: function (tab) {
            ClubState.dashboardMobileTab = tab;
            const el = document.querySelector('.club-dashboard');
            if (el) el.setAttribute('data-mobile-tab', tab);
            document.querySelectorAll('.club-mobile-tabs .club-mobile-tab').forEach((btn, idx) => {
                btn.classList.toggle('active', (idx === 0 && tab === 'members') || (idx === 1 && tab === 'training'));
            });
        },

        setOrderMobileTab: function (tab) {
            ClubState.orderMobileTab = tab;
            const el = document.querySelector('.order-editor-view');
            if (el) el.setAttribute('data-mobile-tab', tab);
            document.querySelectorAll('.order-mobile-tabs .club-mobile-tab').forEach((btn, idx) => {
                btn.classList.toggle('active', (idx === 0 && tab === 'order') || (idx === 1 && tab === 'bench'));
            });
        },

        setMatchSimTab: function (tab) {
            ClubState.matchSimMobileTab = tab;
            const el = document.querySelector('.match-simulator-view');
            if (el) el.setAttribute('data-mobile-tab', tab);
            document.querySelectorAll('.match-sim-mobile-tabs .club-mobile-tab').forEach((btn) => {
                btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
            });
            if (tab === 'log') {
                const commentaryEl = document.querySelector('.commentary-scroll');
                if (commentaryEl) {
                    commentaryEl.scrollTop = commentaryEl.scrollHeight;
                    if (typeof requestAnimationFrame === 'function') {
                        requestAnimationFrame(() => {
                            if (commentaryEl) commentaryEl.scrollTop = commentaryEl.scrollHeight;
                        });
                    }
                }
            }
        },

        // 🔍 トーナメント表を全画面モーダルで拡大表示
        openBracketModal: function () {
            const existing = document.getElementById('bracketZoomModal');
            if (existing) existing.remove();
            const srcGrid = document.querySelector('.tournament-bracket-card .tournament-bracket-grid');
            if (!srcGrid) return;

            const modal = document.createElement('div');
            modal.id = 'bracketZoomModal';
            modal.className = 'info-modal-backdrop bracket-zoom-modal';
            modal.innerHTML = `
                <div class="info-modal-card bracket-zoom-card" onclick="event.stopPropagation()">
                    <div class="info-modal-header">
                        <h3>📜 トーナメント表（拡大表示）</h3>
                        <button type="button" class="btn-info-modal-close" onclick="window.KendoClub.closeBracketModal()">✕</button>
                    </div>
                    <div class="bracket-zoom-body"></div>
                </div>
            `;
            modal.querySelector('.bracket-zoom-body').appendChild(srcGrid.cloneNode(true));
            modal.addEventListener('click', () => window.KendoClub.closeBracketModal());
            document.body.appendChild(modal);
        },

        closeBracketModal: function () {
            const modal = document.getElementById('bracketZoomModal');
            if (modal) modal.remove();
        },

        // 📊 相手校（または自校）の戦績詳細モーダルを表示
        openRivalSchoolRecordModal: function (schoolId) {
            const isMySchool = schoolId === 'my_school';
            const school = isMySchool
                ? {
                    id: 'my_school',
                    schoolName: ClubState.schoolName || '青雲高校',
                    pref: ClubState.prefecture || '東京都',
                    isMyClub: true,
                    achievements: {
                        districtWins: (ClubState.stats && ClubState.stats.district && ClubState.stats.district.win) || 0,
                        nationalWins: (ClubState.stats && ClubState.stats.national && ClubState.stats.national.win) || 0,
                        ihNationalWins: (ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.win) || 0,
                        bestNationalTeamRank: (ClubState.stats && ClubState.stats.national && ClubState.stats.national.win > 0) ? 'win'
                            : ((ClubState.stats && ClubState.stats.national && ClubState.stats.national.runnerUp > 0) ? 'runnerUp'
                            : ((ClubState.stats && ClubState.stats.national && ClubState.stats.national.best4 > 0) ? 'best4'
                            : ((ClubState.stats && ClubState.stats.national && ClubState.stats.national.best8 > 0) ? 'best8'
                            : ((ClubState.stats && ClubState.stats.national && ClubState.stats.national.total > 0) ? 'participated' : null)))),
                        bestIhNationalRank: (ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.win > 0) ? 'win'
                            : ((ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.runnerUp > 0) ? 'runnerUp'
                            : ((ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.best4 > 0) ? 'best4'
                            : ((ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.best8 > 0) ? 'best8'
                            : ((ClubState.stats && ClubState.stats.interhighNational && ClubState.stats.interhighNational.total > 0) ? 'participated' : null)))),
                    },
                    history: Array.isArray(ClubState.history) ? ClubState.history : [],
                    members: Array.isArray(ClubState.members) ? ClubState.members : [],
                }
                : findRivalSchool(schoolId);
            if (!school) return;

            const existing = document.getElementById('rivalSchoolRecordModal');
            if (existing) existing.remove();

            const ach = school.achievements || {};
            const h2h = school.headToHead || { teamWin: 0, teamLose: 0, teamDraw: 0, indivWin: 0, indivLose: 0 };
            const natTeamRank = ach.bestNationalTeamRank || (ach.nationalWins > 0 ? 'win' : null);
            const ihNatRank = ach.bestIhNationalRank || (ach.ihNationalWins > 0 ? 'win' : null);
            const trophyBadges = [
                renderNationalBestRankBadgeHtml(natTeamRank, ach.nationalWins || 0, '全国選抜', false),
                renderNationalBestRankBadgeHtml(ihNatRank, ach.ihNationalWins || 0, 'IH全国', true),
                ach.districtWins > 0 ? `<span class="rd-trophy-badge">🥇 地区団体優勝 ${ach.districtWins}回</span>` : '',
            ].filter(Boolean).join('');

            const teamPower = Math.round(getRivalSchoolTeamPower(school, false));
            const members = [...(school.members || [])].sort((a, b) => getMemberCombatPower(b) - getMemberCombatPower(a));
            const historyList = Array.isArray(school.history) ? school.history : [];

            const historyRowsHtml = historyList.length > 0
                ? historyList.map((h) => {
                    const ihD = h.interhighDistrictResult || '不出場';
                    const ihN = h.interhighNationalResult || '不出場';
                    const d = h.districtResult || '不出場';
                    const n = h.nationalResult || '不出場';
                    return `
                        <tr>
                            <td class="history-year-cell">${h.year}年目</td>
                            <td class="${ihD === '優勝' ? 'text-gold' : (ihD === '準優勝' ? 'text-blue' : '')}">${escapeHtml(ihD)}</td>
                            <td class="${ihN === '優勝' ? 'text-crown' : (ihN === '準優勝' ? 'text-gold' : '')}">${escapeHtml(ihN)}</td>
                            <td class="${d === '優勝' ? 'text-gold' : ''}">${escapeHtml(d)}</td>
                            <td class="${n === '優勝' ? 'text-crown' : ''}">${escapeHtml(n)}</td>
                        </tr>
                    `;
                }).join('')
                : '<tr><td colspan="5" class="rival-record-empty">年度別の公式大会記録はまだありません（今後の公式大会終了時に自動記録されます）。</td></tr>';

            const membersHtml = members.slice(0, 8).map((m) => {
                const power = Math.round(getMemberCombatPower(m));
                const hlHtml = (Array.isArray(m.careerHighlights) && m.careerHighlights.length > 0)
                    ? `<div class="match-hl-list">${m.careerHighlights.slice(0, 3).map((hl) => `<span class="match-hl-badge">🏅 ${escapeHtml(hl)}</span>`).join('')}</div>`
                    : '';
                return `
                    <button type="button" class="rival-record-member-row" onclick="window.KendoClub.showMemberHandbook('${escapeHtml(m.id)}')" title="${escapeHtml(m.name)}の生徒手帳を見る">
                        <div class="rival-record-member-main">
                            <span class="rd-grade-pill g${m.grade}">${m.grade}年</span>
                            <strong>${escapeHtml(m.name)}</strong>
                            <span class="rival-record-member-arch">${escapeHtml(m.archetypeName || '剣士')}</span>
                            <span class="rival-record-member-pwr">戦力 ${power}</span>
                            <span class="history-hb-icon">🪪</span>
                        </div>
                        ${hlHtml}
                    </button>
                `;
            }).join('');

            const teamH2hTotal = (h2h.teamWin || 0) + (h2h.teamLose || 0) + (h2h.teamDraw || 0);
            const indivH2hTotal = (h2h.indivWin || 0) + (h2h.indivLose || 0);

            const modal = document.createElement('div');
            modal.id = 'rivalSchoolRecordModal';
            modal.className = 'info-modal-backdrop rival-record-modal';
            modal.innerHTML = `
                <div class="info-modal-card rival-record-card" onclick="event.stopPropagation()">
                    <div class="info-modal-header">
                        <h3>📊 ${escapeHtml(school.schoolName)}（${escapeHtml(school.pref)}） 戦績レポート</h3>
                        <button type="button" class="btn-info-modal-close" onclick="window.KendoClub.closeRivalSchoolRecordModal()">✕</button>
                    </div>
                    <div class="rival-record-body">
                        <div class="rival-record-summary">
                            <div class="rival-record-meta">
                                <span>チーム戦力: <strong>${teamPower}</strong></span>
                                <span>在籍部員: <strong>${members.length}名</strong></span>
                            </div>
                            <div class="rival-record-trophies">
                                ${trophyBadges || '<span class="match-opp-no-record">全国・地区優勝実績はまだありません</span>'}
                            </div>
                            ${!isMySchool ? `
                            <div class="rival-h2h-box">
                                <span class="rival-h2h-title">⚔️ ${escapeHtml(ClubState.schoolName)}との公式戦 直接対決（自校から見た成績）</span>
                                <div class="rival-h2h-values">
                                    <span>団体戦: <strong>${teamH2hTotal > 0 ? `${h2h.teamWin || 0}勝 ${h2h.teamLose || 0}敗${h2h.teamDraw ? ` ${h2h.teamDraw}分` : ''}` : '対戦なし'}</strong></span>
                                    <span>個人戦: <strong>${indivH2hTotal > 0 ? `${h2h.indivWin || 0}勝 ${h2h.indivLose || 0}敗` : '対戦なし'}</strong></span>
                                </div>
                            </div>
                            ` : ''}
                        </div>

                        <div class="rival-record-section">
                            <h4>📜 年度別 公式大会成績</h4>
                            <div class="history-table-wrap">
                                <table class="history-table rival-history-table">
                                    <thead>
                                        <tr>
                                            <th>年度</th>
                                            <th>総体予選(個)</th>
                                            <th>総体全国(個)</th>
                                            <th>選抜予選(団)</th>
                                            <th>全国選抜(団)</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${historyRowsHtml}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div class="rival-record-section">
                            <h4>🥋 在籍主力選手・主な戦歴（クリックで生徒手帳）</h4>
                            <div class="rival-record-members">
                                ${membersHtml || '<div class="rival-record-empty">在籍選手データがありません。</div>'}
                            </div>
                        </div>
                    </div>
                </div>
            `;
            modal.addEventListener('click', () => window.KendoClub.closeRivalSchoolRecordModal());
            document.body.appendChild(modal);
        },

        closeRivalSchoolRecordModal: function () {
            const modal = document.getElementById('rivalSchoolRecordModal');
            if (modal) modal.remove();
        },
    };

    // DOMロード時にモードカードUIを最新セーブデータ状態に合わせて描画
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', updateModeCardUI);
    } else {
        updateModeCardUI();
    }
})();
