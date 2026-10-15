import type { Word } from '../types';
import { createWord } from './words';

type Sample = Pick<
  Word,
  'text' | 'reading' | 'meaning' | 'kanji' | 'example' | 'note' | 'meaningDistractors' | 'readingDistractors' | 'fillDistractors' | 'wrongExamples'
>;

/** Bộ từ mẫu để dùng thử khi chưa nhập từ. Cấp độ JLPT để "chưa xác minh". */
const SAMPLES: Sample[] = [
  {
    text: '染みる',
    reading: 'しみる',
    meaning: 'thấm vào, ngấm; xót, cay (do bị kích thích)',
    kanji: [{ char: '染', hanViet: 'NHIỄM', meaning: 'nhuộm, thấm' }],
    example: { ja: '目に煙が染みて、涙が出た。', vi: 'Khói làm cay mắt nên tôi chảy nước mắt.', form: '染みて' },
    note: 'Hay đi với 目・傷・寒さ… (bị kích thích, cay, xót). Đừng nhầm với 染める (nhuộm).',
    meaningDistractors: ['nhuộm màu cho vải', 'quen dần với môi trường mới', 'bị lạnh cóng'],
    readingDistractors: ['しめる', 'そめる', 'ぬみる'],
    fillDistractors: ['滲んで', '触れて', '覆って'],
    wrongExamples: ['彼は新しい環境にすぐ染みた。', '毎朝、公園を染みるのが日課だ。'],
  },
  {
    text: '見かける',
    reading: 'みかける',
    meaning: 'tình cờ trông thấy, bắt gặp',
    kanji: [{ char: '見', hanViet: 'KIẾN', meaning: 'nhìn, thấy' }],
    example: { ja: '駅前で、昔の同級生を見かけた。', vi: 'Tôi tình cờ thấy bạn học cũ ở trước ga.', form: '見かけた' },
    note: 'Chỉ việc tình cờ nhìn thấy, không chủ ý. Không dùng cho việc xem có chủ đích (見る).',
    meaningDistractors: ['nhìn chằm chằm không rời mắt', 'xem lại thật kỹ lần nữa', 'nhìn theo tiễn đưa'],
    readingDistractors: ['みさげる', 'けんかける', 'みがける'],
    fillDistractors: ['見逃した', '見送った', '見直した'],
    wrongExamples: ['先生は毎日、生徒の宿題を丁寧に見かけている。', 'テレビで野球の試合を見かけるのが好きだ。'],
  },
  {
    text: '振り向く',
    reading: 'ふりむく',
    meaning: 'quay đầu lại, ngoái nhìn',
    kanji: [
      { char: '振', hanViet: 'CHẤN', meaning: 'rung, vẫy' },
      { char: '向', hanViet: 'HƯỚNG', meaning: 'hướng về' },
    ],
    example: { ja: '名前を呼ばれて振り向くと、友達が手を振っていた。', vi: 'Nghe gọi tên thì quay lại, thấy bạn đang vẫy tay.' },
    note: 'Quay mặt/người về phía sau hoặc phía có tiếng gọi. Gần nghĩa với 振り返る nhưng 振り返る còn có nghĩa nhìn lại quá khứ.',
    meaningDistractors: ['quay lưng bỏ đi', 'vẫy tay chào tạm biệt', 'rẽ sang hướng khác khi đi đường'],
    readingDistractors: ['ふりかえる', 'ふりくむ', 'ぶりむく'],
    fillDistractors: ['見送る', '見直す', '振り込む'],
    wrongExamples: ['ここで右に振り向くと、駅に着きます。', '彼は新しい仕事に振り向いて、毎日忙しい。'],
  },
  {
    text: '控える',
    reading: 'ひかえる',
    meaning: 'kiềm chế, hạn chế; chờ sẵn; ghi chép lại',
    kanji: [{ char: '控', hanViet: 'KHỐNG', meaning: 'kiềm, giữ lại' }],
    example: { ja: '医者に言われて、塩分の多い食事を控えている。', vi: 'Theo lời bác sĩ, tôi đang hạn chế các bữa ăn nhiều muối.', form: '控えて' },
    note: 'Hay gặp: 食事・外出・発言を控える. Trong văn viết trang trọng thường thấy 〜をお控えください.',
    meaningDistractors: ['tăng cường làm nhiều hơn', 'từ chối thẳng thừng', 'lên kế hoạch chi tiết'],
    readingDistractors: ['こらえる', 'ひがえる', 'ささえる'],
    fillDistractors: ['増やして', '試して', '比べて'],
    wrongExamples: ['明日の会議の資料を、今日中に控えてください。', '彼は何でも控えて挑戦する人だ。'],
  },
  {
    text: '見逃す',
    reading: 'みのがす',
    meaning: 'bỏ lỡ (không kịp xem); bỏ qua, làm ngơ',
    kanji: [{ char: '逃', hanViet: 'ĐÀO', meaning: 'chạy trốn, thoát' }],
    example: {
      ja: '忙しくて、楽しみにしていたドラマを見逃してしまった。',
      vi: 'Bận quá nên tôi lỡ mất bộ phim truyền hình đang mong chờ.',
      form: '見逃して',
    },
    note: 'Có hai nghĩa chính: lỡ không xem được và bỏ qua lỗi lầm (ミスを見逃す). Khác 見落とす (không để ý nên sót).',
    meaningDistractors: ['nhìn theo để tiễn đưa', 'xem lại kỹ lần nữa', 'tình cờ trông thấy'],
    readingDistractors: ['みおとす', 'みにげす', 'けんのがす'],
    fillDistractors: ['見送って', '見直して', '見かけて'],
    wrongExamples: ['駅で友達が帰るのを見逃して、手を振った。', '彼は私の目をまっすぐに見逃して話した。'],
  },
  {
    text: '無駄',
    reading: 'むだ',
    meaning: 'lãng phí, vô ích',
    kanji: [{ char: '無', hanViet: 'VÔ', meaning: 'không có' }],
    example: { ja: '無駄な時間を減らして、勉強に集中したい。', vi: 'Tôi muốn giảm thời gian lãng phí để tập trung vào việc học.' },
    note: 'Hay đi với 無駄になる・無駄遣い・無駄だ. Mang sắc thái tiêu cực: không đem lại kết quả.',
    meaningDistractors: ['tiện lợi, hữu ích', 'đặc biệt quan trọng', 'bình thường, phổ biến'],
    readingDistractors: ['むた', 'ぶだ', 'なだ'],
    fillDistractors: ['大切', '自由', '十分'],
    wrongExamples: ['この店は安くて無駄だから、よく利用している。', '無駄な勉強のおかげで試験に合格した。'],
  },
  {
    text: '手配',
    reading: 'てはい',
    meaning: 'sắp xếp, chuẩn bị, đặt trước (vé, xe, nhân sự…)',
    kanji: [
      { char: '手', hanViet: 'THỦ', meaning: 'tay' },
      { char: '配', hanViet: 'PHỐI', meaning: 'phân phối, bố trí' },
    ],
    example: { ja: '出張のホテルは、会社が手配してくれた。', vi: 'Khách sạn cho chuyến công tác do công ty sắp xếp giúp.', form: '手配して' },
    note: 'Dùng như danh từ + する: ホテルを手配する・車の手配. Thường dùng trong công việc.',
    meaningDistractors: ['phát tờ rơi cho mọi người', 'lo lắng bất an', 'kiểm tra lại hàng hóa'],
    readingDistractors: ['てくばり', 'しゅはい', 'てばい'],
    fillDistractors: ['解決して', '拒否して', '注意して'],
    wrongExamples: ['彼は毎日、手配を飲んで健康に気をつけている。', '手配な説明のおかげで、よく分かった。'],
  },
  {
    text: '延期',
    reading: 'えんき',
    meaning: 'hoãn lại (sang thời điểm sau)',
    kanji: [
      { char: '延', hanViet: 'DIÊN', meaning: 'kéo dài' },
      { char: '期', hanViet: 'KỲ', meaning: 'kỳ hạn' },
    ],
    example: { ja: '台風のため、試合は来週に延期された。', vi: 'Vì bão nên trận đấu bị hoãn sang tuần sau.' },
    note: '延期 là dời sang ngày sau, khác 中止 (hủy hẳn). Hay gặp: 無期延期・延期になる.',
    meaningDistractors: ['hủy bỏ hoàn toàn', 'rút ngắn thời gian', 'bắt đầu sớm hơn dự định'],
    readingDistractors: ['のべき', 'えんぎ', 'えんごく'],
    fillDistractors: ['中止', '参加', '解散'],
    wrongExamples: ['雨が降ったので、試合の日を三日前に延期した。', '宿題を延期して、すぐに終わらせた。'],
  },
];

export function createSampleWords(existingTexts: Set<string>, now: Date = new Date()): Word[] {
  return SAMPLES.filter((s) => !existingTexts.has(s.text)).map((s) =>
    createWord(s.text, now, { ...s, level: 'unverified', source: 'sample', generationStatus: 'manual' }),
  );
}
