const ALLOWED_VALUES = {
  frequency: new Set(["daily", "weekly", "monthly"]),
  minutes: new Set(["under10", "10to30", "30to60", "over60"]),
  reversibility: new Set(["easy", "careful", "impossible"]),
  confidentiality: new Set(["low", "medium", "high"]),
};

function validateInput(input) {
  for (const [key, allowed] of Object.entries(ALLOWED_VALUES)) {
    if (!allowed.has(input?.[key])) {
      throw new TypeError(`${key} is invalid`);
    }
  }
}

const HUMAN_ONLY_PLAN = [
  "1日目: AIを使わず、業務の目的と最終責任者を確認する",
  "2日目: 機密情報と取り消せない操作を書き出す",
  "3日目: 手作業の手順と二重確認を整える",
  "4日目: 匿名化した架空データで、AIを参考利用できるか検討する",
  "5日目: 所属組織のルールと情報管理責任者を確認する",
  "6日目: AIに渡さない情報と、任せない判断を明文化する",
  "7日目: 人間専用を継続するか、安全な前工程だけ切り出すか決める",
];

const MANUAL_PLAN = [
  "1日目: 現在の手作業時間を計る",
  "2日目: つまずきや転記ミスがあるか記録する",
  "3日目: 手順を3ステップ以内に整理する",
  "4日目: そのまま手作業で1回実施する",
  "5日目: AI利用の準備時間を見積もる",
  "6日目: 削減できる時間が準備時間を上回るか比較する",
  "7日目: 今は手作業を継続し、頻度や所要時間が増えたら再診断する",
];

const EXPERIMENT_PLAN = [
  "1日目: 対象を1種類の入力と出力に限定し、成功条件を決める",
  "2日目: 個人情報・顧客情報・機密情報を除いたテストデータを作る",
  "3日目: AIに下書きを1件作らせ、人間が全件確認する",
  "4日目: 同じ条件で3件試し、修正回数と所要時間を記録する",
  "5日目: 誤りの傾向を確認し、任せる範囲を1段階狭める",
  "6日目: 狭めた範囲で再実行し、手作業と時間・品質を比較する",
  "7日目: 停止条件に照らし、継続・範囲縮小・中止のどれかを決める",
];

export function diagnose(input) {
  validateInput(input);

  if (input.confidentiality === "high" || input.reversibility === "impossible") {
    const cause =
      input.confidentiality === "high"
        ? "機密情報を扱う"
        : "失敗したときに元に戻せない";
    return {
      label: "人間専用",
      reason: `${cause}業務は、AIに実行や最終判断を任せません。`,
      humanDecision: "実行、承認、機密情報の取り扱いは人間が担います。",
      stopConditions: [
        "実データをAIに入力する必要が出たら停止",
        "AIの出力が外部への送信・公開・書き込みに直結するなら停止",
        "人間が結果に責任を持てないと判断したら停止",
      ],
      plan: HUMAN_ONLY_PLAN,
    };
  }

  if (input.frequency === "monthly" || input.minutes === "under10") {
    return {
      label: "今は手作業",
      reason: "頻度または1回の所要時間が小さく、AI利用の準備に見合う効果がまだ見込みにくい状態です。",
      humanDecision: "手作業を続け、頻度・時間・ミスが増えたときに再評価します。",
      stopConditions: [
        "AI用の準備が元の作業時間を超えたら中止",
        "手作業より確認工数が増えたら中止",
      ],
      plan: MANUAL_PLAN,
    };
  }

  return {
    label: "7日実験",
    reason: "繰り返しがあり、失敗しても戻しやすいため、範囲を限定して小さく試せます。",
    humanDecision: "入力する情報、合格基準、最終確認、継続・中止の判断は人間が持ちます。",
    stopConditions: [
      "機密情報や個人情報の入力が必要になったら停止",
      "重大な誤りが1件、または同種の修正が2回続いたら停止",
      "人間の確認を含めた合計時間が手作業を超えたら停止",
      "出力の根拠を人間が説明できないなら停止",
    ],
    plan: EXPERIMENT_PLAN,
  };
}
