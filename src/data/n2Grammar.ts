// Tự sinh bởi scripts/build-n2-grammar.mjs từ docs/N2_nguphap_anki.txt + scripts/n2-grammar/*.json. Đừng sửa tay.
import type { GrammarData, JlptLevel } from '../types';

export interface N2GrammarSeed {
  id: string;
  lesson: string;
  text: string;
  /** Tên cũ (kèm ghi chú nghĩa) của bản nạp trước, dùng để đổi tên mẫu đã nạp. */
  legacyText?: string;
  meaning: string;
  note: string;
  level: JlptLevel;
  grammar: GrammarData;
}

export const N2_GRAMMAR: N2GrammarSeed[] = [
 {
  "id": "G001",
  "lesson": "Bài 01",
  "text": "〜一方だ",
  "meaning": "Ngày càng… (biến đổi theo một chiều hướng nhất định)",
  "note": "Diễn tả tình trạng biến đổi theo một chiều hướng (tích cực hoặc tiêu cực). Văn phong cứng hơn 〜ばかりだ.",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ 一方だ",
   "examples": [
    {
     "ja": "給料は前からずっと下がっていて、今も下がる一方だ。",
     "vi": "Lương giảm liên tục từ trước đến nay, bây giờ vẫn cứ giảm mãi.",
     "blank": "一方だ",
     "wrongBlanks": [
      "に限る",
      "ことはない",
      "わけがない"
     ]
    },
    {
     "ja": "日本では高齢者の数が増える一方だ。",
     "vi": "Ở Nhật số người cao tuổi cứ tăng mãi.",
     "blank": "一方だ",
     "wrongBlanks": [
      "ばかりに",
      "ところだった",
      "に違いない"
     ]
    }
   ],
   "meaningWrongs": [
    "Ngay sau khi… thì…",
    "Chỉ có… (không hơn)",
    "Không thể không… (bắt buộc)"
   ],
   "connectionPractice": {
    "base": "増える",
    "correct": "増える一方だ",
    "wrongs": [
     "増えた一方だ",
     "増えない一方だ",
     "増えて一方だ"
    ]
   },
   "usageWrongs": [
    "体の調子は良くなった一方だ。",
    "来週の会議は中止になる一方だ。",
    "昨日、友達に会う一方だった。"
   ],
   "comparison": {
    "other": "〜ばかりだ",
    "correct": "Cả hai đều chỉ diễn biến cứ tiếp diễn theo một chiều; 〜一方だ cứng hơn, 〜ばかりだ hay dùng cho chiều xấu.",
    "wrongs": [
     "〜一方だ chỉ hành động vừa mới hoàn thành, còn 〜ばかりだ chỉ sự thay đổi liên tục.",
     "Hai mẫu hoàn toàn trái nghĩa nhau.",
     "〜ばかりだ chỉ dùng với danh từ, 〜一方だ chỉ dùng với tính từ."
    ]
   },
   "similar": [
    "〜ばかりだ",
    "〜つつある"
   ],
   "showcase": {
    "ja": "最近、通勤電車の混雑は激しくなる一方だ。",
    "vi": "Dạo này tàu điện giờ đi làm ngày càng đông hơn.",
    "form": "一方だ"
   }
  }
 },
 {
  "id": "G002",
  "lesson": "Bài 01",
  "text": "〜た上で",
  "legacyText": "〜た上で（sau khi làm V1）",
  "meaning": "Sau khi làm V1 thì mới làm V2",
  "note": "V1 là điều kiện, hoàn thành V1 rồi mới làm V2. Dùng nhiều trong văn phong trang trọng.",
  "level": "N2",
  "grammar": {
   "connection": "V た ＋ 上で",
   "examples": [
    {
     "ja": "この薬は食事が終わった上で、お飲みください。",
     "vi": "Thuốc này xin hãy uống sau khi đã ăn xong.",
     "blank": "上で",
     "wrongBlanks": [
      "うちに",
      "ついでに",
      "くせに"
     ]
    },
    {
     "ja": "内容をよく確認した上で、サインしてください。",
     "vi": "Xin hãy ký tên sau khi đã xác nhận kỹ nội dung.",
     "blank": "上で",
     "wrongBlanks": [
      "くせに",
      "おかげで",
      "せいで"
     ]
    }
   ],
   "meaningWrongs": [
    "Khi/ Trong quá trình làm V (lưu ý)",
    "Vừa làm V xong là lập tức…",
    "Chỉ vì làm V mà…"
   ],
   "connectionPractice": {
    "base": "確認する",
    "correct": "確認した上で",
    "wrongs": [
     "確認しない上で",
     "確認して上で",
     "確認し上で"
    ]
   },
   "usageWrongs": [
    "昨日は雨が降った上で、家にいました。",
    "友達と食事をした上で、とても楽しかったです。",
    "彼は日本に来た上で、日本語が上手だ。"
   ],
   "comparison": {
    "other": "〜る上で",
    "correct": "〜た上で: làm V1 xong rồi mới làm V2; 〜る上で: khi làm V thì (cần lưu ý điều gì).",
    "wrongs": [
     "〜た上で nói về điều cần chú ý, 〜る上で nói về thứ tự hành động.",
     "Hai mẫu đều có nghĩa là 「chỉ vì…」.",
     "Hai mẫu chỉ khác nhau ở độ lịch sự, nghĩa hoàn toàn giống nhau."
    ]
   },
   "similar": [
    "〜る上で",
    "〜てから"
   ],
   "showcase": {
    "ja": "この書類は、内容を確認した上で提出してください。",
    "vi": "Hãy nộp tài liệu này sau khi đã xác nhận nội dung.",
    "form": "た上で"
   }
  }
 },
 {
  "id": "G003",
  "lesson": "Bài 01",
  "text": "〜る上で",
  "legacyText": "〜る上で（khi làm V）",
  "meaning": "Khi/ Trong quá trình… (đưa ra lưu ý, lời khuyên)",
  "note": "Dùng khi nói về những điều cần lưu ý trong quá trình làm gì đó. Văn phong trang trọng.",
  "level": "N2",
  "grammar": {
   "connection": "V る／N の ＋ 上で",
   "examples": [
    {
     "ja": "パソコンを買う上で注意しなければならないことは何ですか。",
     "vi": "Khi mua máy tính thì cần chú ý những điều gì?",
     "blank": "上で",
     "wrongBlanks": [
      "ついでに",
      "くせに",
      "せいで"
     ]
    },
    {
     "ja": "海外で生活する上で、一番大切なのは健康だ。",
     "vi": "Khi sống ở nước ngoài, điều quan trọng nhất là sức khỏe.",
     "blank": "上で",
     "wrongBlanks": [
      "おかげで",
      "うちに",
      "たびに"
     ]
    }
   ],
   "meaningWrongs": [
    "Sau khi làm V1 thì mới làm V2",
    "Càng ngày càng… theo một chiều",
    "Làm… mà không bỏ sót"
   ],
   "connectionPractice": {
    "base": "買う",
    "correct": "買う上で",
    "wrongs": [
     "買った上でに",
     "買って上で",
     "買わない上で"
    ]
   },
   "usageWrongs": [
    "昨日、本を買う上で、とてもよかった。",
    "彼は日本語を勉強する上で、先生になった。",
    "雨が降る上で、傘を持っていった。"
   ],
   "comparison": {
    "other": "〜た上で",
    "correct": "〜る上で: 「khi làm V」, nêu lưu ý/ điều quan trọng trong quá trình; 〜た上で: 「sau khi đã làm V」.",
    "wrongs": [
     "〜る上で chỉ việc đã hoàn thành, 〜た上で chỉ quá trình đang diễn ra.",
     "Hai mẫu đều dùng để cảm ơn ai đó.",
     "〜る上で chỉ dùng với danh từ chỉ người."
    ]
   },
   "similar": [
    "〜た上で",
    "〜に際して",
    "〜にあたって"
   ],
   "showcase": {
    "ja": "外国で働く上で、その国の習慣を知っておくことは大切だ。",
    "vi": "Khi làm việc ở nước ngoài, việc biết phong tục của nước đó là rất quan trọng.",
    "form": "上で"
   }
  }
 },
 {
  "id": "G004",
  "lesson": "Bài 01",
  "text": "〜ようとする",
  "meaning": "Định làm…/ Cố gắng làm…",
  "note": "「〜ようとする」→ định làm gì đó. 「〜ようとした」→ vừa mới bắt đầu làm nhưng không thành.",
  "level": "N2",
  "grammar": {
   "connection": "V よう ＋ とする・とした",
   "examples": [
    {
     "ja": "バスに乗ろうとしたが、人が多くて結局乗れなかった。",
     "vi": "Tôi định lên xe buýt nhưng đông người quá nên cuối cùng không lên được.",
     "blank": "とした",
     "wrongBlanks": [
      "ことにした",
      "ばかりだった",
      "ところだった"
     ]
    },
    {
     "ja": "電話をかけようとしたとき、ちょうど友達から電話がかかってきた。",
     "vi": "Đúng lúc tôi định gọi điện thì bạn gọi tới.",
     "blank": "ようとした",
     "wrongBlanks": [
      "ことはない",
      "ばかりだ",
      "わけがない"
     ]
    }
   ],
   "meaningWrongs": [
    "Đã làm xong V rồi",
    "Không cần phải làm V",
    "Cứ thế mãi mà không làm gì khác"
   ],
   "connectionPractice": {
    "base": "食べる",
    "correct": "食べようとする",
    "wrongs": [
     "食べるようとする",
     "食べないようとする",
     "食べてようとする"
    ]
   },
   "usageWrongs": [
    "彼は毎日、野菜を食べようとした好きだ。",
    "昨日は一日中、家で寝ようとしている。",
    "もう宿題は終わったので、遊ぼうとした。"
   ],
   "comparison": {
    "other": "〜つもりだ",
    "correct": "〜ようとする: đang cố gắng/ sắp làm ngay lúc đó; 〜つもりだ: ý định đã có từ trước.",
    "wrongs": [
     "Cả hai chỉ hành động đã hoàn thành.",
     "〜ようとする chỉ kế hoạch tương lai xa, 〜つもりだ chỉ hành động ngay trước mắt.",
     "〜ようとする chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜つもりだ",
    "〜ところだった"
   ],
   "showcase": {
    "ja": "電話に出ようとした瞬間、切れてしまった。",
    "vi": "Đúng lúc tôi định nghe điện thoại thì máy bị ngắt.",
    "form": "ようとした"
   }
  }
 },
 {
  "id": "G005",
  "lesson": "Bài 01",
  "text": "〜欠かさず",
  "meaning": "Làm… không bỏ sót (không thiếu lần nào)",
  "note": "Làm việc gì đó đều đặn, không thiếu (+ lượng từ). 欠かす → 欠かさないで＝欠かさず.",
  "level": "N2",
  "grammar": {
   "connection": "N（lượng từ: 1日も…）＋ 欠かさず ＋ V",
   "examples": [
    {
     "ja": "1日も欠かさず日記を書く。",
     "vi": "Tôi viết nhật ký không bỏ ngày nào.",
     "blank": "欠かさず",
     "wrongBlanks": [
      "かかわらず",
      "問わず",
      "限らず"
     ]
    },
    {
     "ja": "彼女は毎朝、一日も欠かさずジョギングをしている。",
     "vi": "Cô ấy chạy bộ mỗi sáng không bỏ ngày nào.",
     "blank": "欠かさず",
     "wrongBlanks": [
      "ずに済まず",
      "かかわらず",
      "さえず"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể thiếu được",
    "Bất kể điều kiện nào",
    "Tuyệt đối không làm"
   ],
   "connectionPractice": {
    "base": "欠かす",
    "correct": "欠かさず",
    "wrongs": [
     "欠かずに",
     "欠かせず",
     "欠かないで"
    ]
   },
   "usageWrongs": [
    "私は昨日、欠かさず友達に会わなかった。",
    "彼は欠かさず病気で学校を休んだ。",
    "ときどき欠かさず運動している。"
   ],
   "comparison": {
    "other": "〜に欠かせない",
    "correct": "〜欠かさず: làm đều đặn không bỏ sót (động từ); 〜に欠かせない: thứ không thể thiếu (danh từ).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa và thay thế cho nhau.",
     "〜欠かさず chỉ vật quan trọng, 〜に欠かせない chỉ thói quen.",
     "Cả hai đều mang nghĩa phủ định mạnh 「tuyệt đối không」."
    ]
   },
   "similar": [
    "〜に欠かせない"
   ],
   "showcase": {
    "ja": "祖父は毎朝、一日も欠かさず散歩に出かけている。",
    "vi": "Ông tôi sáng nào cũng đi dạo, không bỏ ngày nào.",
    "form": "欠かさず"
   }
  }
 },
 {
  "id": "G006",
  "lesson": "Bài 01",
  "text": "〜に欠かせない",
  "meaning": "Không thể thiếu…",
  "note": "Điều gì đó rất quan trọng, không thể thiếu.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に欠かせない",
   "examples": [
    {
     "ja": "みそは日本食を作るのに欠かせない調味料です。",
     "vi": "Miso là gia vị không thể thiếu khi nấu món Nhật.",
     "blank": "欠かせない",
     "wrongBlanks": [
      "限らない",
      "問わない",
      "しかない"
     ]
    },
    {
     "ja": "健康な生活には、十分な睡眠が欠かせない。",
     "vi": "Giấc ngủ đầy đủ là điều không thể thiếu cho cuộc sống khỏe mạnh.",
     "blank": "欠かせない",
     "wrongBlanks": [
      "かまわない",
      "たまらない",
      "かねない"
     ]
    }
   ],
   "meaningWrongs": [
    "Làm… không bỏ sót ngày nào",
    "Chỉ có N mới được",
    "Không cần có N cũng được"
   ],
   "connectionPractice": {
    "base": "睡眠",
    "correct": "睡眠に欠かせない",
    "wrongs": [
     "睡眠を欠かせない",
     "睡眠で欠かせない",
     "睡眠が欠かせない"
    ]
   },
   "usageWrongs": [
    "この仕事に、彼の経験は欠かせないでもよい。",
    "あの人は欠かせない学校へ行く。",
    "傘は雨の日に欠かせないの人だ。"
   ],
   "comparison": {
    "other": "〜欠かさず",
    "correct": "〜に欠かせない: N là thứ không thể thiếu; 〜欠かさず: làm đều đặn không bỏ.",
    "wrongs": [
     "〜に欠かせない chỉ hành động diễn ra mỗi ngày, 〜欠かさず chỉ vật quan trọng.",
     "Hai mẫu đều chỉ 「không cần thiết」.",
     "Hai mẫu đều đi với N và có nghĩa giống hệt nhau."
    ]
   },
   "similar": [
    "〜欠かさず"
   ],
   "showcase": {
    "ja": "チームワークは、プロジェクトの成功に欠かせない。",
    "vi": "Tinh thần làm việc nhóm là điều không thể thiếu cho sự thành công của dự án.",
    "form": "に欠かせない"
   }
  }
 },
 {
  "id": "G007",
  "lesson": "Bài 01",
  "text": "〜ことはない・〜こともない",
  "meaning": "Không cần phải làm…",
  "note": "Trợ từ 「も」 dùng để nhấn mạnh.",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ ことはない／こともない",
   "examples": [
    {
     "ja": "ここは無料駐車場だから、お金を払うことはない。",
     "vi": "Đây là bãi đỗ xe miễn phí nên không cần phải trả tiền.",
     "blank": "ことはない",
     "wrongBlanks": [
      "わけがない",
      "ざるを得ない",
      "に違いない"
     ]
    },
    {
     "ja": "まだ時間があるから、そんなに急ぐことはないよ。",
     "vi": "Vẫn còn thời gian nên không cần phải vội đến thế đâu.",
     "blank": "ことはない",
     "wrongBlanks": [
      "ことになる",
      "ばかりだ",
      "つつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc chắn không thể nào xảy ra",
    "Đành phải làm V",
    "Chỉ còn cách làm V"
   ],
   "connectionPractice": {
    "base": "謝る",
    "correct": "謝ることはない",
    "wrongs": [
     "謝りことはない",
     "謝ってことはない",
     "謝ますことはない"
    ]
   },
   "usageWrongs": [
    "昨日、友達に会うことはないでした。",
    "これは大切な書類だから、読むことはない。",
    "お金がないので、買うことはない。"
   ],
   "comparison": {
    "other": "〜わけがない",
    "correct": "〜ことはない: 「không cần phải làm V」 (khuyên, an ủi); 〜わけがない: 「không thể nào」 (phủ nhận khả năng).",
    "wrongs": [
     "Hai mẫu đều chỉ 「không thể nào」, chỉ khác độ lịch sự.",
     "〜ことはない chỉ khả năng không thể, 〜わけがない chỉ điều không cần thiết.",
     "〜ことはない dùng cho quá khứ, 〜わけがない chỉ dùng cho tương lai."
    ]
   },
   "similar": [
    "〜ことだ",
    "〜わけがない"
   ],
   "showcase": {
    "ja": "少しぐらい失敗しても、そんなに落ち込むことはないよ。",
    "vi": "Chỉ thất bại một chút thôi, không cần phải chán nản đến thế đâu.",
    "form": "ことはない"
   }
  }
 },
 {
  "id": "G008",
  "lesson": "Bài 01",
  "text": "〜さえ・〜すら",
  "meaning": "Đến cả…, thậm chí, ngay cả…",
  "note": "Ý 「〜も！」＋（〜のに）. 「すら」 dùng nhiều trong văn viết; 「さえ」 dùng nhiều trong văn nói.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ さえ／すら",
   "examples": [
    {
     "ja": "この悩みは母にすら言えない。",
     "vi": "Nỗi phiền muộn này đến cả mẹ tôi cũng không thể nói.",
     "blank": "すら",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "だけ"
     ]
    },
    {
     "ja": "忙しくて、食事をする時間さえない。",
     "vi": "Bận đến mức thời gian ăn cơm cũng không có.",
     "blank": "さえ",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "おき"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ riêng N thôi",
    "Cho dù là N thì cũng…",
    "Ngoài N ra thì không có gì khác"
   ],
   "connectionPractice": {
    "base": "子ども",
    "correct": "子どもさえ",
    "wrongs": [
     "子どもだけさえ",
     "子どもさえで",
     "子どもすらさえ"
    ]
   },
   "usageWrongs": [
    "私は魚さえ好きだから、毎日食べる。",
    "彼はお金さえあるので、車を買った。",
    "天気さえ良いのに、散歩に行った。"
   ],
   "comparison": {
    "other": "〜だって",
    "correct": "〜さえ・〜すら: văn viết, nhấn mạnh 「đến cả」; 〜だって: văn nói, cũng nghĩa 「ngay cả」.",
    "wrongs": [
     "〜さえ chỉ dùng cho người, 〜だって chỉ dùng cho vật.",
     "〜だって trang trọng hơn 〜さえ.",
     "〜さえ nghĩa là 「chỉ」, còn 〜だって nghĩa là 「nghe nói」."
    ]
   },
   "similar": [
    "〜だって",
    "〜どころか"
   ],
   "showcase": {
    "ja": "疲れすぎて、立ち上がる力さえ残っていなかった。",
    "vi": "Mệt đến mức không còn cả sức để đứng dậy.",
    "form": "さえ"
   }
  }
 },
 {
  "id": "G009",
  "lesson": "Bài 01",
  "text": "〜次第①",
  "legacyText": "〜次第（Bài 1）",
  "meaning": "Ngay sau khi…",
  "note": "Ngay sau khi… thì… Văn phong cứng, thường dùng trong công việc.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ 次第",
   "examples": [
    {
     "ja": "場所は決まり次第、お知らせします。",
     "vi": "Địa điểm vừa quyết định xong tôi sẽ thông báo ngay.",
     "blank": "次第",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "おき"
     ]
    },
    {
     "ja": "結果がわかり次第、すぐにご連絡いたします。",
     "vi": "Ngay khi biết kết quả, tôi sẽ liên lạc ngay.",
     "blank": "次第",
     "wrongBlanks": [
      "ばかり",
      "どころか",
      "ついでに"
     ]
    }
   ],
   "meaningWrongs": [
    "Tùy thuộc vào N mà quyết định",
    "Cứ mỗi lần…",
    "Càng… càng…"
   ],
   "connectionPractice": {
    "base": "決まる",
    "correct": "決まり次第",
    "wrongs": [
     "決まる次第",
     "決まった次第で",
     "決まらない次第"
    ]
   },
   "usageWrongs": [
    "明日の天気が良かった次第、ピクニックに行きます。",
    "彼は食べる次第、寝てしまった。",
    "昨日、駅に着いた次第、友達に会った。"
   ],
   "comparison": {
    "other": "〜次第で",
    "correct": "V ます+次第: 「ngay sau khi」 (làm xong rồi làm tiếp); N+次第で: 「tùy vào N」.",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「ngay sau khi」.",
     "V ます+次第 chỉ điều kiện quyết định, N+次第で chỉ thứ tự hành động.",
     "N+次第で chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜次第で",
    "〜てから"
   ],
   "showcase": {
    "ja": "会場が決まり次第、参加者全員にメールでお知らせします。",
    "vi": "Ngay khi địa điểm được quyết định, chúng tôi sẽ thông báo qua email cho toàn bộ người tham dự.",
    "form": "次第"
   }
  }
 },
 {
  "id": "G010",
  "lesson": "Bài 02",
  "text": "〜末に",
  "meaning": "Sau một hồi/ Sau một thời gian… thì…",
  "note": "N: cuối một khoảng thời gian (今月の末に). Sau khi trải qua một quá trình, cuối cùng đã… Trước 末に thể hiện sự trăn trở, cân nhắc (考えた末に).",
  "level": "N2",
  "grammar": {
   "connection": "N の／V た ＋ 末（に）",
   "examples": [
    {
     "ja": "長時間にわたる会議の末、結論を出した。",
     "vi": "Sau cuộc họp kéo dài nhiều giờ, cuối cùng họ đã đưa ra kết luận.",
     "blank": "末",
     "wrongBlanks": [
      "以来",
      "間",
      "際"
     ]
    },
    {
     "ja": "長い間考えた末に、会社を辞めることにした。",
     "vi": "Sau một thời gian dài suy nghĩ, tôi quyết định nghỉ việc.",
     "blank": "末に",
     "wrongBlanks": [
      "以来",
      "ばかりに",
      "あまりに"
     ]
    }
   ],
   "meaningWrongs": [
    "Từ khi… đến nay luôn…",
    "Chỉ vì… nên…",
    "Vì quá… nên…"
   ],
   "connectionPractice": {
    "base": "悩む",
    "correct": "悩んだ末に",
    "wrongs": [
     "悩む末に",
     "悩んで末に",
     "悩まない末に"
    ]
   },
   "usageWrongs": [
    "毎日、勉強する末に、遊びに行った。",
    "昨日、買い物をした末に、雨が降っていた。",
    "朝ご飯を食べる末に、会社に行った。"
   ],
   "comparison": {
    "other": "〜て以来",
    "correct": "〜末に: sau một quá trình dài/ vất vả thì cuối cùng đạt kết quả; 〜て以来: từ sau lần đó, trạng thái tiếp diễn đến nay.",
    "wrongs": [
     "Hai mẫu hoàn toàn có thể thay thế nhau.",
     "〜末に chỉ tình trạng kéo dài đến nay, 〜て以来 chỉ kết quả cuối cùng.",
     "〜て以来 luôn đi với quá trình vất vả, 〜末に không."
    ]
   },
   "similar": [
    "〜て以来",
    "〜あげく"
   ],
   "showcase": {
    "ja": "何度も話し合った末に、二人は別れることにした。",
    "vi": "Sau nhiều lần bàn bạc, hai người cuối cùng quyết định chia tay.",
    "form": "末に"
   }
  }
 },
 {
  "id": "G011",
  "lesson": "Bài 02",
  "text": "〜だけ・〜だけ〜",
  "meaning": "Làm… hết mức có thể",
  "note": "Đến mức tối đa có thể, được chừng nào hay chừng ấy. Cho thỏa thích, muốn bao nhiêu thì bấy nhiêu.",
  "level": "N2",
  "grammar": {
   "connection": "V る／V たい／A い／A な ＋ だけ",
   "examples": [
    {
     "ja": "どうぞ、好きなだけ食べてください。",
     "vi": "Xin mời cứ ăn bao nhiêu tùy thích.",
     "blank": "だけ",
     "wrongBlanks": [
      "きり",
      "ばかり",
      "おき"
     ]
    },
    {
     "ja": "飲みたいだけ飲んでもいいよ。",
     "vi": "Muốn uống bao nhiêu cũng được.",
     "blank": "だけ",
     "wrongBlanks": [
      "きり",
      "おき",
      "つつ"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ có một lần thôi",
    "Cứ cách một khoảng thì…",
    "Không thể không làm V"
   ],
   "connectionPractice": {
    "base": "食べる",
    "correct": "食べるだけ",
    "wrongs": [
     "食べますだけ",
     "食べったいだけ",
     "食べぬだけ"
    ]
   },
   "usageWrongs": [
    "彼は食べるだけ、全然お腹がすいていない。",
    "私はやるだけ、何もしたくない。",
    "好きなだけを、食べたいだけです。"
   ],
   "comparison": {
    "other": "〜だけに",
    "correct": "〜だけ: 「hết mức/ tùy thích」; 〜だけに: 「chính vì… nên (đúng như kỳ vọng)」.",
    "wrongs": [
     "Hai mẫu đều chỉ lý do dẫn tới kết quả xấu.",
     "〜だけ chỉ lý do, 〜だけに chỉ giới hạn mức độ.",
     "〜だけに chỉ dùng với số lượng."
    ]
   },
   "similar": [
    "〜だけに",
    "〜だけあって"
   ],
   "showcase": {
    "ja": "時間はたっぷりあるから、気が済むまで話せるだけ話そう。",
    "vi": "Thời gian còn nhiều nên cứ nói chuyện thỏa thích cho đến khi hài lòng.",
    "form": "だけ"
   }
  }
 },
 {
  "id": "G012",
  "lesson": "Bài 02",
  "text": "〜だけに・〜だけあって",
  "meaning": "Quả đúng là…/ Chính vì… cho nên…",
  "note": "Vì một nguyên nhân nên kết quả đúng như dự đoán của người nói; nhấn mạnh lý do. 「だけあって」 dùng khi khen người khác.",
  "level": "N2",
  "grammar": {
   "connection": "V る／A い／A な（である）／N（な・である）＋ だけに・だけあって",
   "examples": [
    {
     "ja": "休日だけに、いつも以上道が混んでいる。",
     "vi": "Vì là ngày nghỉ nên đường đông hơn mọi khi.",
     "blank": "だけに",
     "wrongBlanks": [
      "ばかりに",
      "ものの",
      "どころか"
     ]
    },
    {
     "ja": "ベテランの教師だけあって、授業がとてもわかりやすい。",
     "vi": "Đúng là giáo viên kỳ cựu, bài giảng rất dễ hiểu.",
     "blank": "だけあって",
     "wrongBlanks": [
      "ばかりに",
      "おかげで",
      "せいで"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ riêng việc đó là đủ",
    "Hết mức có thể",
    "Chỉ vì… mà gặp chuyện xấu"
   ],
   "connectionPractice": {
    "base": "有名",
    "correct": "有名なだけに",
    "wrongs": [
     "有名だだけに",
     "有名ながらだけに",
     "有名のだけに"
    ]
   },
   "usageWrongs": [
    "雨が降らなかっただけに、運動会は中止になった。",
    "一人で行っただけに、友達と楽しく話した。",
    "彼はまだ新人だけに、仕事がとても上手だ。"
   ],
   "comparison": {
    "other": "〜ばかりに",
    "correct": "〜だけに: kết quả đúng như kỳ vọng/ nhấn mạnh lý do; 〜ばかりに: chỉ vì một lý do mà dẫn tới kết quả xấu.",
    "wrongs": [
     "Hai mẫu đều chỉ kết quả tốt.",
     "〜だけに luôn chỉ kết quả xấu, 〜ばかりに chỉ kết quả đúng kỳ vọng.",
     "Hai mẫu chỉ khác nhau về thời gian: quá khứ và tương lai."
    ]
   },
   "similar": [
    "〜ばかりに",
    "〜だけあって"
   ],
   "showcase": {
    "ja": "長年この町に住んでいるだけに、道にはとても詳しい。",
    "vi": "Đúng là sống ở thị trấn này nhiều năm nên anh ấy rất rành đường.",
    "form": "だけに"
   }
  }
 },
 {
  "id": "G013",
  "lesson": "Bài 02",
  "text": "〜だって①",
  "legacyText": "〜だって（ngay cả）",
  "meaning": "Ngay cả…/ Cho dù… (＝ も、でも)",
  "note": "Tương đương も、でも. Còn dùng để nhấn mạnh nguyên nhân kiểu 「Ấy là tại vì…」. Dùng rất nhiều trong văn nói.",
  "level": "N2",
  "grammar": {
   "connection": "N／A な ＋ だって",
   "examples": [
    {
     "ja": "この漢字、小学生だって読めるよ。",
     "vi": "Chữ Hán này đến học sinh tiểu học cũng đọc được đấy.",
     "blank": "だって",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "しか"
     ]
    },
    {
     "ja": "子どもだって、そのくらいのことはわかるよ。",
     "vi": "Đến trẻ con cũng hiểu được chuyện đó mà.",
     "blank": "だって",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "のみ"
     ]
    }
   ],
   "meaningWrongs": [
    "Nghe nói là…",
    "Chỉ riêng N",
    "Không thể nào là N"
   ],
   "connectionPractice": {
    "base": "先生",
    "correct": "先生だって",
    "wrongs": [
     "先生なだって",
     "先生のだって",
     "先生ではだって"
    ]
   },
   "usageWrongs": [
    "私は毎日、コーヒーだって好きだ、飲んでいる。",
    "彼は先生だって、昨日学校を休んだ。",
    "今日は日曜日だって、会社に行く。"
   ],
   "comparison": {
    "other": "〜でも",
    "correct": "〜だって: văn nói, nhấn mạnh 「ngay cả/ cả」; 〜でも: cũng dùng, trang trọng hơn một chút.",
    "wrongs": [
     "〜だって chỉ dùng trong văn viết.",
     "〜だって luôn đi với động từ phủ định.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜さえ",
    "〜でも"
   ],
   "showcase": {
    "ja": "忙しい社長だって、たまには休みたいと思うはずだ。",
    "vi": "Ngay cả giám đốc bận rộn thì thỉnh thoảng cũng muốn nghỉ ngơi.",
    "form": "だって"
   }
  }
 },
 {
  "id": "G014",
  "lesson": "Bài 02",
  "text": "〜だって②",
  "legacyText": "〜だって（nghe nói）",
  "meaning": "Nghe nói…",
  "note": "Truyền đạt lại thông tin (＝みたい). Độ chắc chắn: だって＝みたい＜らしい＜そうだ. Dùng trong văn nói.",
  "level": "N2",
  "grammar": {
   "connection": "A い・V（普）＋ んだって／A な・N（なん）＋ だって",
   "examples": [
    {
     "ja": "明美さん、結婚してるんだって。",
     "vi": "Nghe nói Akemi kết hôn rồi đấy.",
     "blank": "んだって",
     "wrongBlanks": [
      "んだけど",
      "んだから",
      "んだもん"
     ]
    },
    {
     "ja": "来週のパーティー、田中さんも来るんだって。",
     "vi": "Nghe nói buổi tiệc tuần sau anh Tanaka cũng đến.",
     "blank": "んだって",
     "wrongBlanks": [
      "んだから",
      "んだけど",
      "ことだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Ngay cả N cũng…",
    "Chính vì thế nên…",
    "Chắc chắn là như vậy"
   ],
   "connectionPractice": {
    "base": "結婚している",
    "correct": "結婚してるんだって",
    "wrongs": [
     "結婚しているだってん",
     "結婚してるのだってで",
     "結婚するんだってない"
    ]
   },
   "usageWrongs": [
    "私は昨日の映画を見たんだって、とても面白かった。",
    "明日の天気は雨なんだって、傘を買った。",
    "彼は毎日走るんだって、本を読んだ。"
   ],
   "comparison": {
    "other": "〜そうだ",
    "correct": "〜んだって: truyền đạt tin nghe được, văn nói thân mật; 〜そうだ: truyền đạt, dùng được cả văn viết.",
    "wrongs": [
     "〜んだって chỉ dùng trong văn viết trang trọng.",
     "〜んだって là suy đoán của người nói, 〜そうだ là chắc chắn.",
     "Hai mẫu đều chỉ vẻ ngoài nhìn thấy."
    ]
   },
   "similar": [
    "〜そうだ",
    "〜らしい",
    "〜とか"
   ],
   "showcase": {
    "ja": "来週の出張、田中さんが代わりに行くんだって。",
    "vi": "Nghe nói chuyến công tác tuần sau anh Tanaka sẽ đi thay.",
    "form": "んだって"
   }
  }
 },
 {
  "id": "G015",
  "lesson": "Bài 02",
  "text": "〜て以来",
  "meaning": "Kể từ sau khi… thì suốt…",
  "note": "Từ khi làm hành động A thì luôn như vậy, không có sự thay đổi nào.",
  "level": "N2",
  "grammar": {
   "connection": "V て／N ＋ 以来",
   "examples": [
    {
     "ja": "このかばんは就職した時に買って以来、ずっと使っています。",
     "vi": "Cái cặp này từ khi mua lúc đi làm tôi dùng suốt đến giờ.",
     "blank": "以来",
     "wrongBlanks": [
      "おきに",
      "がたい",
      "つつ"
     ]
    },
    {
     "ja": "日本に来て以来、一度も国に帰っていない。",
     "vi": "Từ khi đến Nhật, tôi chưa về nước lần nào.",
     "blank": "以来",
     "wrongBlanks": [
      "おきに",
      "きり",
      "ばかり"
     ]
    }
   ],
   "meaningWrongs": [
    "Sau một hồi vất vả thì cuối cùng…",
    "Ngay sau khi… thì…",
    "Vì quá… nên…"
   ],
   "connectionPractice": {
    "base": "卒業する",
    "correct": "卒業して以来",
    "wrongs": [
     "卒業する以来",
     "卒業した以来で",
     "卒業しない以来"
    ]
   },
   "usageWrongs": [
    "明日、旅行に行って以来、連絡します。",
    "彼は来月結婚して以来、とても幸せそうだ。",
    "今朝起きて以来、今から出かける。"
   ],
   "comparison": {
    "other": "〜末に",
    "correct": "〜て以来: từ sau thời điểm đó, trạng thái cứ tiếp diễn; 〜末に: sau khi trải qua quá trình dài, cuối cùng thì…",
    "wrongs": [
     "Hai mẫu đều chỉ 「ngay sau khi」.",
     "〜て以来 chỉ kết quả cuối cùng, 〜末に chỉ trạng thái kéo dài.",
     "〜て以来 chỉ dùng với tương lai."
    ]
   },
   "similar": [
    "〜末に",
    "〜てから"
   ],
   "showcase": {
    "ja": "大学を卒業して以来、彼とは一度も会っていない。",
    "vi": "Từ khi tốt nghiệp đại học đến nay, tôi chưa gặp anh ấy lần nào.",
    "form": "以来"
   }
  }
 },
 {
  "id": "G016",
  "lesson": "Bài 02",
  "text": "〜ではないか・〜のではないかと",
  "meaning": "Chẳng phải là… hay sao? (＝ tôi nghĩ là…)",
  "note": "Nhấn mạnh ý kiến, phán đoán của người nói (＝と思う). Văn nói thân mật có thể thay bằng 「んじゃない」＝「多分〜だよ」.",
  "level": "N2",
  "grammar": {
   "connection": "N な／A な・A い／V（普）＋ のではないか（と思う）",
   "examples": [
    {
     "ja": "彼の言うことは、信じられないのではないかと思います。",
     "vi": "Tôi nghĩ có lẽ lời anh ta nói không đáng tin.",
     "blank": "のではないか",
     "wrongBlanks": [
      "わけがない",
      "ことはない",
      "に違いない"
     ]
    },
    {
     "ja": "この問題は、思ったより難しいのではないかと思う。",
     "vi": "Tôi nghĩ vấn đề này có lẽ khó hơn dự đoán.",
     "blank": "のではないか",
     "wrongBlanks": [
      "ことはない",
      "わけではない",
      "どころではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc chắn không phải là…",
    "Không cần phải…",
    "Không thể nào…"
   ],
   "connectionPractice": {
    "base": "難しい",
    "correct": "難しいのではないか",
    "wrongs": [
     "難しいかのではないか",
     "難しいだのではないか",
     "難しいのではないない"
    ]
   },
   "usageWrongs": [
    "あの店は、おいしいのではないかが、行ったことがない。",
    "彼は来ないのではないかを知っている。",
    "昨日は雨だったのではないかです。"
   ],
   "comparison": {
    "other": "〜に違いない",
    "correct": "〜のではないか: phỏng đoán nhẹ, không quá chắc; 〜に違いない: phỏng đoán rất chắc chắn.",
    "wrongs": [
     "Hai mẫu đều chắc chắn 100%.",
     "〜のではないか chắc chắn hơn 〜に違いない.",
     "〜のではないか chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜に違いない",
    "〜かもしれない",
    "〜ではないか"
   ],
   "showcase": {
    "ja": "この計画は、少し無理があるのではないかと思います。",
    "vi": "Tôi nghĩ kế hoạch này có lẽ hơi quá sức.",
    "form": "のではないか"
   }
  }
 },
 {
  "id": "G017",
  "lesson": "Bài 03",
  "text": "〜というと・〜といえば",
  "meaning": "Nhắc tới… thì (liên tưởng đến)…",
  "note": "Nói đến, nhắc tới N thì liên tưởng đến đại diện, nét đặc trưng.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ というと／といえば",
   "examples": [
    {
     "ja": "日本の食べ物といえば、お寿司が一番有名だと思います。",
     "vi": "Nhắc đến món ăn Nhật thì tôi nghĩ sushi là nổi tiếng nhất.",
     "blank": "といえば",
     "wrongBlanks": [
      "にしては",
      "としたら",
      "にかけては"
     ]
    },
    {
     "ja": "京都といえば、お寺と庭園を思い浮かべる。",
     "vi": "Nhắc đến Kyoto là tôi nghĩ ngay đến chùa và vườn.",
     "blank": "といえば",
     "wrongBlanks": [
      "にかけては",
      "としては",
      "にしては"
     ]
    }
   ],
   "meaningWrongs": [
    "Với tư cách là N",
    "Tùy theo N",
    "Chỉ là N thôi"
   ],
   "connectionPractice": {
    "base": "夏",
    "correct": "夏といえば",
    "wrongs": [
     "夏のといえば",
     "夏にといえば",
     "夏ではといえば"
    ]
   },
   "usageWrongs": [
    "昨日、日本といえば、友達に会った。",
    "私は寿司といえば、毎日食べた。",
    "彼が来るといえば、料理を作りました。"
   ],
   "comparison": {
    "other": "〜としたら",
    "correct": "〜というと/といえば: nhắc đến N thì liên tưởng đến…; 〜としたら: giả định 「nếu như…」.",
    "wrongs": [
     "Hai mẫu đều là giả định về điều không thể.",
     "〜といえば chỉ giả định, 〜としたら chỉ liên tưởng.",
     "〜といえば luôn đi với tính từ."
    ]
   },
   "similar": [
    "〜としたら",
    "〜といった"
   ],
   "showcase": {
    "ja": "北海道といえば、やはり新鮮な海産物が思い浮かぶ。",
    "vi": "Nhắc đến Hokkaido thì tôi lại nghĩ ngay đến hải sản tươi.",
    "form": "といえば"
   }
  }
 },
 {
  "id": "G018",
  "lesson": "Bài 03",
  "text": "〜といえば〜が",
  "legacyText": "〜といえば〜が（cũng… nhưng）",
  "meaning": "Gọi là… thì cũng có/ cũng đúng, nhưng… (không hoàn toàn)",
  "note": "Vế sau mang ý phủ định không hoàn toàn: có thật đấy nhưng…",
  "level": "N2",
  "grammar": {
   "connection": "A い・V（普）／A な・N（だ）＋ といえば ＋ 〜が",
   "examples": [
    {
     "ja": "今日は寒いといえば寒いけど、コートを着るほどじゃないね。",
     "vi": "Hôm nay nói lạnh thì cũng lạnh, nhưng chưa đến mức phải mặc áo khoác nhỉ.",
     "blank": "といえば",
     "wrongBlanks": [
      "にしては",
      "わけでは",
      "ものの"
     ]
    },
    {
     "ja": "この部屋は広いといえば広いが、日当たりが悪い。",
     "vi": "Căn phòng này nói rộng thì cũng rộng nhưng ít nắng.",
     "blank": "といえば",
     "wrongBlanks": [
      "ものの",
      "にしては",
      "どころか"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhắc tới N thì nghĩ tới…",
    "Chắc chắn là như vậy",
    "Giả sử như vậy thì…"
   ],
   "connectionPractice": {
    "base": "高い",
    "correct": "高いといえば高い",
    "wrongs": [
     "高いだといえば高い",
     "高いのといえば高い",
     "高くといえば高い"
    ]
   },
   "usageWrongs": [
    "彼は好きといえば好きがきらいだ。",
    "あの本は面白いといえば面白いから、全部読んだ。",
    "今日は暑いといえば暑いので、窓を閉めた。"
   ],
   "comparison": {
    "other": "〜わけではない",
    "correct": "〜といえば〜が: 「nói là… thì cũng đúng nhưng…」 (có điều kiện); 〜わけではない: phủ định một phần.",
    "wrongs": [
     "Hai mẫu đều khẳng định hoàn toàn.",
     "〜といえば〜が chỉ lý do, 〜わけではない chỉ giả định.",
     "Hai mẫu chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜というと",
    "〜かといえば"
   ],
   "showcase": {
    "ja": "この靴は、歩きやすいといえば歩きやすいが、デザインが少し地味だ。",
    "vi": "Đôi giày này nói dễ đi thì cũng dễ đi, nhưng thiết kế hơi giản dị.",
    "form": "といえば"
   }
  }
 },
 {
  "id": "G019",
  "lesson": "Bài 03",
  "text": "〜といった",
  "meaning": "Ví dụ như/ Những thứ như…",
  "note": "＝〜のような. Đưa ra một vài ví dụ tiêu biểu cho danh từ đứng sau. N1, N2 thuộc phạm vi của N. Nối các danh từ bằng 「や・とか」.",
  "level": "N2",
  "grammar": {
   "connection": "N1 や N2 や… ＋ といった ＋ N",
   "examples": [
    {
     "ja": "この公園には、桜や梅といった花がたくさん咲いています。",
     "vi": "Trong công viên này có nhiều loài hoa như hoa anh đào, hoa mơ đang nở.",
     "blank": "といった",
     "wrongBlanks": [
      "にかけた",
      "としての",
      "に対する"
     ]
    },
    {
     "ja": "東京や大阪といった大都市は、人口が多い。",
     "vi": "Các đô thị lớn như Tokyo, Osaka có dân số đông.",
     "blank": "といった",
     "wrongBlanks": [
      "による",
      "にとって",
      "にわたる"
     ]
    }
   ],
   "meaningWrongs": [
    "Gọi là… nhưng thực tế…",
    "Cứ đến… thì…",
    "Không chỉ… mà còn…"
   ],
   "connectionPractice": {
    "base": "桜や梅",
    "correct": "桜や梅といった花",
    "wrongs": [
     "桜や梅といって花",
     "桜や梅という花は",
     "桜や梅の花といった"
    ]
   },
   "usageWrongs": [
    "私は毎日、運動といった食べている。",
    "東京といった、友達に会いました。",
    "犬や猫といった行きました。"
   ],
   "comparison": {
    "other": "〜をはじめ",
    "correct": "〜といった: nêu vài ví dụ tiêu biểu (liệt kê); 〜をはじめ: lấy N làm đại diện, đầu tiên là…",
    "wrongs": [
     "〜といった chỉ một vật duy nhất.",
     "〜をはじめ chỉ ví dụ không đại diện.",
     "Hai mẫu đều chỉ nghĩa 「ngoại trừ」."
    ]
   },
   "similar": [
    "〜をはじめ",
    "〜など"
   ],
   "showcase": {
    "ja": "このカフェでは、コーヒーや紅茶といった飲み物のほか、ケーキも楽しめる。",
    "vi": "Ở quán cà phê này, ngoài các loại đồ uống như cà phê, trà, bạn còn có thể thưởng thức bánh ngọt.",
    "form": "といった"
   }
  }
 },
 {
  "id": "G020",
  "lesson": "Bài 03",
  "text": "〜としたら",
  "meaning": "Nếu như… (giả định)",
  "note": "Dùng để giả định về những điều không có thật.",
  "level": "N2",
  "grammar": {
   "connection": "N・A・V（普）＋ としたら",
   "examples": [
    {
     "ja": "もし明日死ぬとしたら、どうしますか。",
     "vi": "Nếu ngày mai chết thì bạn sẽ làm gì?",
     "blank": "としたら",
     "wrongBlanks": [
      "にしては",
      "わけには",
      "ことには"
     ]
    },
    {
     "ja": "宝くじが当たったとしたら、何を買いますか。",
     "vi": "Nếu trúng xổ số thì bạn sẽ mua gì?",
     "blank": "としたら",
     "wrongBlanks": [
      "ばかりに",
      "ものの",
      "どころか"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhắc tới N thì liên tưởng tới…",
    "Với tư cách là N",
    "Chỉ là N mà thôi"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行くとしたら",
    "wrongs": [
     "行くとしたらは",
     "行きとしたら",
     "行くのとしたら"
    ]
   },
   "usageWrongs": [
    "昨日、雨が降ったとしたら、私は家にいました。",
    "もし彼に会うとしたら、昨日も会った。",
    "私は毎日運動するとしたら、とても健康です。"
   ],
   "comparison": {
    "other": "〜とすれば",
    "correct": "〜としたら・〜とすれば: giả định tương tự; 〜としたら thường dùng hơn trong văn nói.",
    "wrongs": [
     "〜としたら chỉ sự thật đã xảy ra.",
     "〜とすれば chỉ dùng cho quá khứ.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜とすれば",
    "〜たら"
   ],
   "showcase": {
    "ja": "もし一年間自由に使えるとしたら、世界中を旅してみたい。",
    "vi": "Nếu có thể được tự do sử dụng một năm thì tôi muốn thử đi du lịch khắp thế giới.",
    "form": "としたら"
   }
  }
 },
 {
  "id": "G021",
  "lesson": "Bài 03",
  "text": "〜として",
  "meaning": "Với tư cách là…",
  "note": "Với tư cách, cương vị là N.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ として",
   "examples": [
    {
     "ja": "子供を応援するのは親として当然だ。",
     "vi": "Là cha mẹ thì việc ủng hộ con cái là điều đương nhiên.",
     "blank": "として",
     "wrongBlanks": [
      "にとって",
      "にかけて",
      "に対して"
     ]
    },
    {
     "ja": "彼は医者として、多くの患者を助けてきた。",
     "vi": "Anh ấy với tư cách là bác sĩ đã giúp đỡ nhiều bệnh nhân.",
     "blank": "として",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "について"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhắc tới N thì…",
    "Nếu như là N",
    "Dành cho N"
   ],
   "connectionPractice": {
    "base": "学生",
    "correct": "学生として",
    "wrongs": [
     "学生のとして",
     "学生ではとして",
     "学生にとして"
    ]
   },
   "usageWrongs": [
    "彼は雨として、会社に行った。",
    "私は日曜日として、友達に会った。",
    "食べるとして、レストランへ行った。"
   ],
   "comparison": {
    "other": "〜にとって",
    "correct": "〜として: 「với tư cách là」; 〜にとって: 「đối với (quan điểm của) N」.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜として chỉ quan điểm, 〜にとって chỉ tư cách.",
     "〜として chỉ dùng cho vật."
    ]
   },
   "similar": [
    "〜にとって",
    "〜に対して"
   ],
   "showcase": {
    "ja": "彼は留学生として、日本の大学で学んでいる。",
    "vi": "Anh ấy đang học ở một trường đại học Nhật với tư cách là du học sinh.",
    "form": "として"
   }
  }
 },
 {
  "id": "G022",
  "lesson": "Bài 03",
  "text": "〜にかけては",
  "meaning": "Xét về mặt… thì…/ Trong lĩnh vực… thì…",
  "note": "Nhằm đánh giá cao năng lực của một người, một sự việc. Vế sau chỉ ra trong lĩnh vực đó N là nhất.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ にかけては",
   "examples": [
    {
     "ja": "料理にかけては、彼は名人だ。",
     "vi": "Về nấu ăn thì anh ấy là bậc thầy.",
     "blank": "にかけては",
     "wrongBlanks": [
      "にとっては",
      "に対しては",
      "については"
     ]
    },
    {
     "ja": "走ることにかけては、彼に勝てる人はいない。",
     "vi": "Về khoản chạy thì không ai thắng được anh ấy.",
     "blank": "にかけては",
     "wrongBlanks": [
      "にとっては",
      "に対しては",
      "につれては"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Về N thì (bàn luận, nói về)",
    "Cùng với N thì…"
   ],
   "connectionPractice": {
    "base": "歌",
    "correct": "歌にかけては",
    "wrongs": [
     "歌をにかけては",
     "歌でにかけては",
     "歌のにかけては"
    ]
   },
   "usageWrongs": [
    "彼は走るにかけては、とても疲れた。",
    "私は料理にかけては、嫌いだ。",
    "彼女は英語にかけては、まだ上手ではない。"
   ],
   "comparison": {
    "other": "〜について",
    "correct": "〜にかけては: đánh giá cao năng lực/ tài năng về lĩnh vực N; 〜について: nói về, liên quan đến N (trung tính).",
    "wrongs": [
     "Hai mẫu đều mang ý đánh giá xấu.",
     "〜について chỉ năng lực, 〜にかけては chỉ chủ đề.",
     "Hai mẫu hoàn toàn đồng nghĩa."
    ]
   },
   "similar": [
    "〜については",
    "〜にとって"
   ],
   "showcase": {
    "ja": "パソコンの修理にかけては、田中さんの右に出る者はいない。",
    "vi": "Về khoản sửa máy tính thì không ai qua được anh Tanaka.",
    "form": "にかけては"
   }
  }
 },
 {
  "id": "G023",
  "lesson": "Bài 03",
  "text": "〜にすぎない",
  "meaning": "Chỉ là…",
  "note": "Sự vật, sự việc ở mức độ đó, không hơn được.",
  "level": "N2",
  "grammar": {
   "connection": "N／A な（である）／A い（普）／V（普・ている・た）＋ にすぎない",
   "examples": [
    {
     "ja": "私は貧しい農民にすぎない。",
     "vi": "Tôi chỉ là một nông dân nghèo mà thôi.",
     "blank": "にすぎない",
     "wrongBlanks": [
      "に違いない",
      "に限る",
      "に欠かせない"
     ]
    },
    {
     "ja": "それは、ただの噂にすぎない。",
     "vi": "Đó chỉ là tin đồn mà thôi.",
     "blank": "にすぎない",
     "wrongBlanks": [
      "にほかならない",
      "に違いない",
      "にかけては"
     ]
    }
   ],
   "meaningWrongs": [
    "Chính là N",
    "Chắc chắn là N",
    "Không thể thiếu N"
   ],
   "connectionPractice": {
    "base": "学生",
    "correct": "学生にすぎない",
    "wrongs": [
     "学生なにすぎない",
     "学生のにすぎない",
     "学生だにすぎない"
    ]
   },
   "usageWrongs": [
    "彼は日本人にすぎない、日本語が上手だ。",
    "これは山田さんの意見にすぎない、すばらしい。",
    "昨日は雨が降ったにすぎない、とてもうれしかった。"
   ],
   "comparison": {
    "other": "〜にほかならない",
    "correct": "〜にすぎない: 「chỉ là… thôi」 (hạ thấp); 〜にほかならない: 「chính là… không gì khác」 (khẳng định).",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「chỉ là」.",
     "〜にすぎない khẳng định mạnh, 〜にほかならない hạ thấp.",
     "Hai mẫu đều chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜にほかならない",
    "〜でしかない"
   ],
   "showcase": {
    "ja": "私はただの手伝いにすぎないので、決定権はありません。",
    "vi": "Tôi chỉ là người giúp việc nên không có quyền quyết định.",
    "form": "にすぎない"
   }
  }
 },
 {
  "id": "G024",
  "lesson": "Bài 03",
  "text": "〜によって①",
  "legacyText": "〜によって（nguyên nhân）",
  "meaning": "Vì… nên… (nguyên nhân – kết quả, thường là xấu)",
  "note": "Chữ Hán: よる → 因る.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ によって（は）・により／N1 ＋ による ＋ N2",
   "examples": [
    {
     "ja": "地震によって、ビルが壊れました。",
     "vi": "Do động đất, tòa nhà đã bị hư hại.",
     "blank": "によって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "として"
     ]
    },
    {
     "ja": "台風によって、多くの家が被害を受けた。",
     "vi": "Do bão, nhiều ngôi nhà bị thiệt hại.",
     "blank": "によって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "について"
     ]
    }
   ],
   "meaningWrongs": [
    "Tùy theo N mà khác nhau",
    "Bởi N (người làm)",
    "Bằng cách N (phương tiện)"
   ],
   "connectionPractice": {
    "base": "事故",
    "correct": "事故によって",
    "wrongs": [
     "事故にしてよって",
     "事故をによって",
     "事故がによって"
    ]
   },
   "usageWrongs": [
    "明日、友達によって会います。",
    "私は毎日、朝ご飯によって食べている。",
    "彼によって、とても好きだ。"
   ],
   "comparison": {
    "other": "〜せいで",
    "correct": "〜によって: nguyên nhân, văn viết/ cứng; 〜せいで: nguyên nhân xấu, nói thân mật hơn.",
    "wrongs": [
     "〜によって chỉ kết quả tốt, 〜せいで chỉ kết quả xấu.",
     "Hai mẫu đều chỉ phương tiện.",
     "〜によって chỉ dùng với người."
    ]
   },
   "similar": [
    "〜せいで",
    "〜ため"
   ],
   "showcase": {
    "ja": "大雨によって、川の水があふれた。",
    "vi": "Do mưa lớn nên nước sông đã tràn bờ.",
    "form": "によって"
   }
  }
 },
 {
  "id": "G025",
  "lesson": "Bài 03",
  "text": "〜によって②",
  "legacyText": "〜によって（tùy theo）",
  "meaning": "Tùy vào… mà khác nhau",
  "note": "Sau 「によって」 thường là từ chỉ sự khác nhau như 様々、ちがう. Sau 「によっては」 phải là một trường hợp cụ thể.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ によって（は）・により",
   "examples": [
    {
     "ja": "経験により、給料が違います。",
     "vi": "Lương khác nhau tùy theo kinh nghiệm.",
     "blank": "により",
     "wrongBlanks": [
      "にとって",
      "について",
      "として"
     ]
    },
    {
     "ja": "人によって、考え方はさまざまだ。",
     "vi": "Cách suy nghĩ khác nhau tùy từng người.",
     "blank": "によって",
     "wrongBlanks": [
      "にとって",
      "として",
      "について"
     ]
    }
   ],
   "meaningWrongs": [
    "Do N mà dẫn đến thiệt hại",
    "Bởi N (tác giả)",
    "Bằng cách làm N"
   ],
   "connectionPractice": {
    "base": "国",
    "correct": "国によって",
    "wrongs": [
     "国によってが",
     "国をによって",
     "国にによって"
    ]
   },
   "usageWrongs": [
    "私によって、昨日はとても眠かった。",
    "彼女は毎日、国によって、友達を待っている。",
    "雨によって、傘を持った。"
   ],
   "comparison": {
    "other": "〜に応じて",
    "correct": "〜によって: khác nhau tùy từng trường hợp/ đối tượng; 〜に応じて: thay đổi cho phù hợp với N.",
    "wrongs": [
     "Hai mẫu đều chỉ nguyên nhân gây hại.",
     "〜によって chỉ người làm, 〜に応じて chỉ phương tiện.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜に応じて",
    "〜次第で"
   ],
   "showcase": {
    "ja": "国によって、マナーや習慣は大きく異なる。",
    "vi": "Cách cư xử và phong tục khác nhau nhiều tùy theo từng quốc gia.",
    "form": "によって"
   }
  }
 },
 {
  "id": "G026",
  "lesson": "Bài 03",
  "text": "〜によって③",
  "legacyText": "〜によって（bị động）",
  "meaning": "Bởi ai đó… (bị động)",
  "note": "Dùng với động từ bị động để chỉ tác giả/ người thực hiện (thiết kế, phát minh, viết…).",
  "level": "N2",
  "grammar": {
   "connection": "N（người）＋ によって ＋ V（bị động）",
   "examples": [
    {
     "ja": "この建物は有名な建築家によって設計された。",
     "vi": "Tòa nhà này được thiết kế bởi một kiến trúc sư nổi tiếng.",
     "blank": "によって",
     "wrongBlanks": [
      "として",
      "にとって",
      "に対して"
     ]
    },
    {
     "ja": "この小説は、有名な作家によって書かれた。",
     "vi": "Cuốn tiểu thuyết này do một nhà văn nổi tiếng viết.",
     "blank": "によって",
     "wrongBlanks": [
      "にとって",
      "にしては",
      "にかけて"
     ]
    }
   ],
   "meaningWrongs": [
    "Do N mà khác nhau",
    "Vì N nên dẫn tới kết quả xấu",
    "Bằng cách N"
   ],
   "connectionPractice": {
    "base": "画家",
    "correct": "画家によって描かれた",
    "wrongs": [
     "画家によって描いた",
     "画家によって描く",
     "画家によって描かせた"
    ]
   },
   "usageWrongs": [
    "この本は私によって、大好きだ。",
    "電話はベルによって、食べた。",
    "この絵は彼に書くによって有名になった。"
   ],
   "comparison": {
    "other": "〜に",
    "correct": "Bị động với 〜によって: chủ thể sáng tạo (thiết kế, phát minh, viết…) làm nên một tác phẩm/ sự vật; 〜に: người tác động trực tiếp (bị động thông thường).",
    "wrongs": [
     "〜によって chỉ người tác động trực tiếp tới người khác.",
     "Hai mẫu hoàn toàn thay thế được cho nhau mọi lúc.",
     "〜に chỉ dùng cho tác phẩm nghệ thuật."
    ]
   },
   "similar": [
    "〜に",
    "〜から"
   ],
   "showcase": {
    "ja": "この橋は、有名な技術者によって建設された。",
    "vi": "Cây cầu này do một kỹ sư nổi tiếng xây dựng.",
    "form": "によって"
   }
  }
 },
 {
  "id": "G027",
  "lesson": "Bài 03",
  "text": "〜によって④",
  "legacyText": "〜によって（phương tiện）",
  "meaning": "Thông qua, bằng cách…",
  "note": "Chỉ phương tiện, cách thức để đạt được kết quả.",
  "level": "N2",
  "grammar": {
   "connection": "N／V る こと ＋ によって",
   "examples": [
    {
     "ja": "毎日、復習することによって、日本語が上達します。",
     "vi": "Bằng cách ôn tập mỗi ngày, tiếng Nhật sẽ tiến bộ.",
     "blank": "によって",
     "wrongBlanks": [
      "について",
      "にとって",
      "に対して"
     ]
    },
    {
     "ja": "話し合うことによって、問題を解決できた。",
     "vi": "Nhờ bàn bạc mà chúng tôi giải quyết được vấn đề.",
     "blank": "によって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "について"
     ]
    }
   ],
   "meaningWrongs": [
    "Tùy theo mỗi người mà khác nhau",
    "Bởi ai đó (người làm)",
    "Chỉ vì… mà gặp chuyện xấu"
   ],
   "connectionPractice": {
    "base": "練習する",
    "correct": "練習することによって",
    "wrongs": [
     "練習したことによってが",
     "練習ことによって",
     "練習することがによって"
    ]
   },
   "usageWrongs": [
    "毎日、昨日によって、運動している。",
    "彼は昨日、泣くことによって、うれしかった。",
    "私は寝るによって、会社に行く。"
   ],
   "comparison": {
    "other": "〜ことで",
    "correct": "〜ことによって: phương pháp để đạt kết quả (cứng hơn); 〜ことで: tương tự nhưng thường nhẹ hơn, văn nói hơn.",
    "wrongs": [
     "〜ことによって chỉ lý do xấu, 〜ことで chỉ phương pháp.",
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ことで chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ことで",
    "〜によって"
   ],
   "showcase": {
    "ja": "毎日新聞を読むことによって、語彙力が少しずつ増えてきた。",
    "vi": "Nhờ đọc báo mỗi ngày mà vốn từ vựng của tôi tăng dần.",
    "form": "によって"
   }
  }
 },
 {
  "id": "G028",
  "lesson": "Bài 04",
  "text": "〜にわたって・〜にわたる",
  "meaning": "Suốt/ Khắp… (khoảng thời gian, không gian)",
  "note": "Suốt một khoảng thời gian hoặc khắp một phạm vi không gian.",
  "level": "N2",
  "grammar": {
   "connection": "N（期間・空間）＋ にわたって／にわたる",
   "examples": [
    {
     "ja": "雪の影響により、２時間にわたって電車がストップしました。",
     "vi": "Do ảnh hưởng của tuyết, tàu điện đã dừng chạy suốt 2 tiếng.",
     "blank": "にわたって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に限って"
     ]
    },
    {
     "ja": "この調査は全国にわたって行われた。",
     "vi": "Cuộc khảo sát này được tiến hành trên toàn quốc.",
     "blank": "にわたって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に限って"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ vào đúng lúc… thì…",
    "Đối với N thì…",
    "Cùng với… thì…"
   ],
   "connectionPractice": {
    "base": "三日間",
    "correct": "三日間にわたって",
    "wrongs": [
     "三日間にわたるて",
     "三日間をわたって",
     "三日間がわたって"
    ]
   },
   "usageWrongs": [
    "彼は一杯のコーヒーにわたって、ゆっくり飲んだ。",
    "昨日は一回にわたって、友達に会った。",
    "私は明日にわたって、彼女に電話した。"
   ],
   "comparison": {
    "other": "〜を通じて",
    "correct": "〜にわたって: kéo dài suốt/ trải rộng khắp một phạm vi (thời gian, không gian); 〜を通じて: suốt cả… hoặc thông qua phương tiện.",
    "wrongs": [
     "Hai mẫu đều chỉ nguyên nhân gây ra thiệt hại.",
     "〜にわたって chỉ phương tiện, 〜を通じて chỉ phạm vi rộng.",
     "〜にわたって chỉ dùng với người."
    ]
   },
   "similar": [
    "〜を通じて",
    "〜にかけて"
   ],
   "showcase": {
    "ja": "その映画祭は、一週間にわたって開催される。",
    "vi": "Liên hoan phim đó được tổ chức trong suốt một tuần.",
    "form": "にわたって"
   }
  }
 },
 {
  "id": "G029",
  "lesson": "Bài 04",
  "text": "〜ばかりで・〜ばかりだ",
  "meaning": "Càng ngày càng… (thường theo hướng xấu)",
  "note": "Ôn: N＋ばかり (chỉ toàn N); V てばかりいる (suốt ngày làm gì); V たばかり (vừa mới). Nghĩa 'càng ngày càng', thường là thay đổi theo chiều hướng xấu.",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ ばかりで／ばかりだ",
   "examples": [
    {
     "ja": "物価は上がるばかりで、生活は楽にならない。",
     "vi": "Vật giá cứ tăng mãi nên cuộc sống không hề dễ dàng hơn.",
     "blank": "ばかりで",
     "wrongBlanks": [
      "だけに",
      "ものの",
      "ながら"
     ]
    },
    {
     "ja": "彼の病気は悪くなるばかりだ。",
     "vi": "Bệnh của anh ấy cứ xấu đi mãi.",
     "blank": "ばかりだ",
     "wrongBlanks": [
      "ことだ",
      "一方に",
      "ところだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ vì… nên…",
    "Không những… mà còn…",
    "Vừa mới làm xong…"
   ],
   "connectionPractice": {
    "base": "悪くなる",
    "correct": "悪くなるばかりだ",
    "wrongs": [
     "悪くなりばかりだ",
     "悪くなってばかりだ",
     "悪くなるのばかりだ"
    ]
   },
   "usageWrongs": [
    "彼は毎日、食べるばかりだ、とても痩せた。",
    "来週から仕事が始まるばかりで、楽しみだ。",
    "試験に合格するばかりだ、うれしい。"
   ],
   "comparison": {
    "other": "〜つつある",
    "correct": "〜るばかりだ: thay đổi theo chiều xấu cứ tiếp diễn, không có dấu hiệu cải thiện; 〜つつある: đang dần thay đổi (trung tính, có thể tốt).",
    "wrongs": [
     "Hai mẫu đều chỉ hành động vừa kết thúc.",
     "〜るばかりだ chỉ chiều tích cực, 〜つつある chỉ chiều xấu.",
     "〜つつある luôn đi với phủ định."
    ]
   },
   "similar": [
    "〜一方だ",
    "〜つつある"
   ],
   "showcase": {
    "ja": "景気が悪くなるばかりで、明るい話題が見つからない。",
    "vi": "Kinh tế cứ xấu đi mãi nên không tìm được tin tức nào tươi sáng.",
    "form": "ばかりで"
   }
  }
 },
 {
  "id": "G030",
  "lesson": "Bài 04",
  "text": "〜ものだ①",
  "legacyText": "〜ものだ（đương nhiên）",
  "meaning": "(Bản chất) là thứ mà… (đương nhiên, thường thức)",
  "note": "Diễn tả những điều được cho là đương nhiên, tự nhiên (当然・常識).",
  "level": "N2",
  "grammar": {
   "connection": "普通形 ＋ ものだ／ものではない",
   "examples": [
    {
     "ja": "年末は誰でも忙しいものだ。",
     "vi": "Cuối năm thì ai cũng bận rộn cả.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ところだ",
      "わけだ",
      "ことだ"
     ]
    },
    {
     "ja": "人間は、誰でも間違いをするものだ。",
     "vi": "Con người ai cũng mắc sai lầm cả.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ところだ",
      "わけだ",
      "ばかりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Đã từng… (hồi tưởng)",
    "Thật là… biết bao (cảm thán)",
    "Chắc chắn không… (phủ định mạnh)"
   ],
   "connectionPractice": {
    "base": "忙しい",
    "correct": "忙しいものだ",
    "wrongs": [
     "忙しいなものだ",
     "忙しいのものだ",
     "忙しいくものだ"
    ]
   },
   "usageWrongs": [
    "昨日、雨が降るものだ、傘を買った。",
    "彼は来月、アメリカへ行くものだ、準備している。",
    "今日は朝から何も食べていないものだ、お腹がすいた。"
   ],
   "comparison": {
    "other": "〜ことだ",
    "correct": "〜ものだ: nêu điều đương nhiên/ lẽ thường (tổng quát); 〜ことだ: lời khuyên cụ thể.",
    "wrongs": [
     "Hai mẫu đều là lời khuyên, chỉ khác độ lịch sự.",
     "〜ものだ chỉ lời khuyên, 〜ことだ chỉ lẽ thường.",
     "〜ものだ chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ことだ",
    "〜ものではない"
   ],
   "showcase": {
    "ja": "新しい環境では、誰でも不安になるものだ。",
    "vi": "Trong môi trường mới thì ai cũng thấy bất an cả.",
    "form": "ものだ"
   }
  }
 },
 {
  "id": "G031",
  "lesson": "Bài 04",
  "text": "〜ものだ②",
  "legacyText": "〜ものだ（cảm thán）",
  "meaning": "Đúng là…/ Thật là…/ Rất…",
  "note": "Cách nói thể hiện sự cảm thán, cảm xúc sâu sắc. Thường gặp 「V たい＋ものだ」 → nhấn mạnh cảm xúc rất muốn.",
  "level": "N2",
  "grammar": {
   "connection": "普通形 ＋ ものだ（V たい ＋ ものだ）",
   "examples": [
    {
     "ja": "人の心は、なかなか分からないものだ。",
     "vi": "Lòng người quả thật khó mà hiểu được.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ところだ",
      "わけだ",
      "ことだ"
     ]
    },
    {
     "ja": "一度でいいから、富士山に登ってみたいものだ。",
     "vi": "Chỉ một lần thôi, tôi thật sự muốn leo núi Phú Sĩ.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ことだ",
      "ところだ",
      "わけだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Hồi đó hay… (hồi tưởng)",
    "Ai cũng… cả (lẽ thường)",
    "Sắp sửa… ngay"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行きたいものだ",
    "wrongs": [
     "行くたいものだ",
     "行きたいなものだ",
     "行きたいことものだ"
    ]
   },
   "usageWrongs": [
    "明日は雨が降るものだ、傘を持って行く。",
    "今、ご飯を食べているものだ。",
    "昨日、買い物に行ったものだ、疲れていた。"
   ],
   "comparison": {
    "other": "〜ものがある",
    "correct": "〜ものだ (cảm thán): nhấn cảm xúc sâu sắc 「thật là…」; 〜ものがある: có cái gì đó đáng nói/ cảm nhận được (đánh giá).",
    "wrongs": [
     "Hai mẫu đều chỉ hồi tưởng.",
     "〜ものだ chỉ sự đánh giá khách quan, 〜ものがある chỉ cảm xúc của người nói.",
     "Hai mẫu đều chỉ lẽ thường."
    ]
   },
   "similar": [
    "〜ものがある",
    "〜ことか"
   ],
   "showcase": {
    "ja": "一度でいいから、オーロラを自分の目で見てみたいものだ。",
    "vi": "Chỉ một lần thôi, tôi thật sự muốn tận mắt xem cực quang.",
    "form": "ものだ"
   }
  }
 },
 {
  "id": "G032",
  "lesson": "Bài 04",
  "text": "〜ものだ③",
  "legacyText": "〜ものだ（hồi tưởng）",
  "meaning": "Đã từng… (hồi tưởng chuyện thường xảy ra trong quá khứ)",
  "note": "Cách nói hồi tưởng những sự việc, trạng thái hay xảy ra trong quá khứ (昔よく〜していた). Động từ thường chia quá khứ.",
  "level": "N2",
  "grammar": {
   "connection": "V た ＋ ものだ（・ものではない）",
   "examples": [
    {
     "ja": "中学の時、毎晩よく、ビッグバンの歌を聞いたものだ。",
     "vi": "Hồi cấp hai, tối nào tôi cũng hay nghe nhạc của Big Bang.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ところだ",
      "わけだ",
      "ことだ"
     ]
    },
    {
     "ja": "子どものころ、よく近くの川で泳いだものだ。",
     "vi": "Hồi nhỏ tôi thường hay bơi ở con sông gần nhà.",
     "blank": "ものだ",
     "wrongBlanks": [
      "ことだ",
      "ばかりだ",
      "つもりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Điều đương nhiên/ lẽ thường",
    "Thật là… (cảm thán)",
    "Không thể… (không thể thực hiện)"
   ],
   "connectionPractice": {
    "base": "聞く",
    "correct": "聞いたものだ",
    "wrongs": [
     "聞くたものだ",
     "聞きたいたものだ",
     "聞いてなものだ"
    ]
   },
   "usageWrongs": [
    "明日、友達と会ったものだ。",
    "来年は日本に行ったものだ。",
    "今、テレビを見たものだ。"
   ],
   "comparison": {
    "other": "〜たものだ",
    "correct": "V たものだ (hồi tưởng chuyện từng xảy ra thường xuyên); V るものだ (lẽ thường).",
    "wrongs": [
     "V たものだ chỉ tương lai, V るものだ chỉ quá khứ.",
     "Hai dạng đều chỉ lẽ thường.",
     "V たものだ chỉ sự đánh giá khách quan."
    ]
   },
   "similar": [
    "〜ていた",
    "〜ことがある"
   ],
   "showcase": {
    "ja": "学生時代は、徹夜でゲームをしたものだ。",
    "vi": "Hồi còn đi học, tôi đã có lúc thức trắng đêm chơi game.",
    "form": "ものだ"
   }
  }
 },
 {
  "id": "G033",
  "lesson": "Bài 04",
  "text": "〜ものなら",
  "meaning": "Nếu có thể… thì… (việc khó thực hiện)",
  "note": "Trong trường hợp nếu thực hiện được thì… Thường dùng cho việc khó thực hiện. Hội thoại có thể dùng 「もんなら」. Động từ trước và sau thường lặp lại: trước là thể khả năng, sau là thể thường.",
  "level": "N2",
  "grammar": {
   "connection": "V（可能形）／V る ＋ ものなら",
   "examples": [
    {
     "ja": "寝れるものなら、一生寝ていたい。",
     "vi": "Nếu mà ngủ được thì tôi muốn ngủ cả đời.",
     "blank": "ものなら",
     "wrongBlanks": [
      "ばかりなら",
      "わけなら",
      "ことなら"
     ]
    },
    {
     "ja": "できるものなら、もう一度あの頃に戻りたい。",
     "vi": "Nếu có thể thì tôi muốn quay lại thời đó một lần nữa.",
     "blank": "ものなら",
     "wrongBlanks": [
      "ばかりなら",
      "どころなら",
      "ことなら"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù có làm thì cũng…",
    "Nếu làm… thì sẽ xảy ra điều xấu",
    "Vì làm… nên mới…"
   ],
   "connectionPractice": {
    "base": "行ける",
    "correct": "行けるものなら",
    "wrongs": [
     "行けるのものなら",
     "行けるなものなら",
     "行けったものなら"
    ]
   },
   "usageWrongs": [
    "毎日、勉強するものなら、友達と遊びます。",
    "昨日は雨が降ったものなら、家にいた。",
    "簡単なものなら、でも難しかった。"
   ],
   "comparison": {
    "other": "〜たら",
    "correct": "〜ものなら: giả định việc khó/ gần như không thể xảy ra; 〜たら: giả định thông thường.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa trong mọi trường hợp.",
     "〜ものなら chỉ dùng cho việc dễ, 〜たら chỉ dùng cho việc khó.",
     "〜たら chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜たら",
    "〜としたら"
   ],
   "showcase": {
    "ja": "行けるものなら、今すぐ南の島へ飛んで行きたい。",
    "vi": "Nếu có thể đi được thì tôi muốn bay ngay đến một hòn đảo phía nam.",
    "form": "ものなら"
   }
  }
 },
 {
  "id": "G034",
  "lesson": "Bài 04",
  "text": "〜わけだ",
  "meaning": "Thảo nào…/ Chính vì thế nên…",
  "note": "Khẳng định điều vừa nói có căn cứ logic nên chắc chắn là như vậy; cuối cùng cũng đã lý giải, hiểu được. Thường đi với どうりで・だから・なるほど.",
  "level": "N2",
  "grammar": {
   "connection": "N（の・である）／A な（な・である）／V（普）／A い ＋ わけだ",
   "examples": [
    {
     "ja": "彼は日本に10年住んでいるから、日本語が上手なわけだ。",
     "vi": "Anh ấy sống ở Nhật 10 năm rồi, thảo nào tiếng Nhật giỏi.",
     "blank": "わけだ",
     "wrongBlanks": [
      "ものだ",
      "ことだ",
      "ところだ"
     ]
    },
    {
     "ja": "今日は祝日か。道理で、道が空いているわけだ。",
     "vi": "Hôm nay là ngày lễ à. Thảo nào đường vắng.",
     "blank": "わけだ",
     "wrongBlanks": [
      "ものだ",
      "ことだ",
      "ばかりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể nào… được",
    "Không hẳn là…",
    "Không thể không làm"
   ],
   "connectionPractice": {
    "base": "ケチ",
    "correct": "ケチなわけだ",
    "wrongs": [
     "ケチだわけだ",
     "ケチのなわけだ",
     "ケチわけだ"
    ]
   },
   "usageWrongs": [
    "明日は雨が降るわけだ、傘を持っていこう。",
    "私は今から宿題をするわけだ。",
    "彼は日本人なので、英語が話せないわけだ。"
   ],
   "comparison": {
    "other": "〜はずだ",
    "correct": "〜わけだ: kết luận có căn cứ (thảo nào), hiểu ra lý do; 〜はずだ: suy đoán/ kỳ vọng hợp lý.",
    "wrongs": [
     "Hai mẫu đều chỉ ý phủ định hoàn toàn.",
     "〜わけだ chỉ phỏng đoán tương lai, 〜はずだ chỉ ý giải thích sau khi biết.",
     "〜はずだ chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜はずだ",
    "〜というわけだ"
   ],
   "showcase": {
    "ja": "毎日十時間も練習しているのか。上手なわけだ。",
    "vi": "Ngày nào cũng luyện tập tới mười tiếng à. Thảo nào giỏi như vậy.",
    "form": "わけだ"
   }
  }
 },
 {
  "id": "G035",
  "lesson": "Bài 04",
  "text": "〜わけがない",
  "meaning": "Chắc chắn không…/ Không thể nào…",
  "note": "Biểu thị sự quả quyết cho rằng không thể nào như thế, không có lý do gì cả.",
  "level": "N2",
  "grammar": {
   "connection": "N（の・である）／A な（な・である）／V（普）／A い ＋ わけがない",
   "examples": [
    {
     "ja": "こんな難しいこと、私にできるわけがない。",
     "vi": "Việc khó thế này, tôi không thể nào làm được.",
     "blank": "わけがない",
     "wrongBlanks": [
      "わけではない",
      "ことはない",
      "ものではない"
     ]
    },
    {
     "ja": "毎日遊んでいる人が、試験に合格できるわけがない。",
     "vi": "Người ngày nào cũng chơi thì không thể nào đỗ kỳ thi được.",
     "blank": "わけがない",
     "wrongBlanks": [
      "わけではない",
      "ことはない",
      "ものではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Không hẳn là…",
    "Không cần phải…",
    "Thảo nào… (hiểu ra lý do)"
   ],
   "connectionPractice": {
    "base": "簡単",
    "correct": "簡単なわけがない",
    "wrongs": [
     "簡単だわけがない",
     "簡単にわけがない",
     "簡単くわけがない"
    ]
   },
   "usageWrongs": [
    "昨日は雨が降ったわけがないので、傘を使った。",
    "彼は毎日、勉強しているわけがないから、成績がいい。",
    "私は大好きなわけがない、毎日食べる。"
   ],
   "comparison": {
    "other": "〜わけではない",
    "correct": "〜わけがない: 「không thể nào」 (phủ định hoàn toàn); 〜わけではない: 「không hẳn là」 (phủ định một phần).",
    "wrongs": [
     "Hai mẫu đều là phủ định hoàn toàn.",
     "〜わけがない chỉ phủ định một phần, 〜わけではない chỉ phủ định hoàn toàn.",
     "Hai mẫu đều dùng để giải thích lý do."
    ]
   },
   "similar": [
    "〜わけではない",
    "〜はずがない",
    "〜っこない"
   ],
   "showcase": {
    "ja": "一度も練習していないのに、勝てるわけがない。",
    "vi": "Chưa luyện tập lần nào thì không thể nào thắng được.",
    "form": "わけがない"
   }
  }
 },
 {
  "id": "G036",
  "lesson": "Bài 04",
  "text": "〜わけではない",
  "meaning": "Không hẳn là…",
  "note": "部分否定 (phủ định một phần): 全部が〜とはいえない. 「必ずしも」 và 「わけではない」 thường đi thành một cặp.",
  "level": "N2",
  "grammar": {
   "connection": "N（の・である）／A な（な・である）／V（普）／A い ＋ わけではない",
   "examples": [
    {
     "ja": "高い料理がすべて美味しいわけではない。",
     "vi": "Không phải món đắt nào cũng ngon.",
     "blank": "わけではない",
     "wrongBlanks": [
      "わけがない",
      "ものではない",
      "ことはない"
     ]
    },
    {
     "ja": "お金があるからといって、幸せなわけではない。",
     "vi": "Dù có tiền không có nghĩa là hạnh phúc.",
     "blank": "わけではない",
     "wrongBlanks": [
      "わけがない",
      "ものではない",
      "ことはない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc chắn không thể…",
    "Thảo nào… (hiểu ra)",
    "Không cần phải…"
   ],
   "connectionPractice": {
    "base": "安い",
    "correct": "安いわけではない",
    "wrongs": [
     "安いなわけではない",
     "安いだわけではない",
     "安くわけではない"
    ]
   },
   "usageWrongs": [
    "彼は全然日本語ができないわけではないが、話せない。",
    "私は毎日運動しているわけではないので、毎日走っている。",
    "雨が降るわけではないが、傘を買った。"
   ],
   "comparison": {
    "other": "〜わけがない",
    "correct": "〜わけではない: phủ định một phần; 〜わけがない: phủ định tuyệt đối, không có chuyện đó.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜わけではない chỉ khả năng không thể, 〜わけがない chỉ phủ định một phần.",
     "〜わけがない chỉ dùng với quá khứ."
    ]
   },
   "similar": [
    "〜とは限らない",
    "〜わけがない"
   ],
   "showcase": {
    "ja": "人気があるからといって、必ずしも品質が高いわけではない。",
    "vi": "Dù được ưa chuộng cũng không nhất thiết là chất lượng cao.",
    "form": "わけではない"
   }
  }
 },
 {
  "id": "G037",
  "lesson": "Bài 05",
  "text": "〜あまり（に）",
  "meaning": "Vì quá… nên…",
  "note": "Diễn tả mức độ hơi quá so với thông thường dẫn đến kết quả ngoài mong muốn. Phía trước thường là từ chỉ cảm xúc, thái độ như 心配、緊張、悲しみ…",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ の／A な／V る／A い（→ A さ ＋ の）＋ あまり（に）",
   "examples": [
    {
     "ja": "入社試験の面接で緊張のあまり、声が震えてしまった。",
     "vi": "Vì quá căng thẳng trong buổi phỏng vấn thi vào công ty nên giọng tôi run lên.",
     "blank": "あまり",
     "wrongBlanks": [
      "おかげ",
      "せい",
      "ところ"
     ]
    },
    {
     "ja": "うれしさのあまり、思わず涙が出てしまった。",
     "vi": "Vì quá vui mừng, tôi bất giác bật khóc.",
     "blank": "あまり",
     "wrongBlanks": [
      "おかげ",
      "せい",
      "ばかり"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhờ có N nên…",
    "Chỉ vì… mà gặp điều xấu",
    "Cứ cách… một lần"
   ],
   "connectionPractice": {
    "base": "心配",
    "correct": "心配のあまり",
    "wrongs": [
     "心配なのあまり",
     "心配するのあまり",
     "心配とあまり"
    ]
   },
   "usageWrongs": [
    "おいしいあまり、毎日料理を作った。",
    "昨日は暑いあまり、冷たいジュースを飲んだ。",
    "疲れたあまり、少し休憩しました。"
   ],
   "comparison": {
    "other": "〜すぎて",
    "correct": "〜あまり(に): vì cảm xúc/ trạng thái quá mức nên dẫn đến kết quả ngoài ý muốn; 〜すぎて: quá mức (dùng rộng hơn).",
    "wrongs": [
     "Hai mẫu đều chỉ kết quả tốt.",
     "〜あまり dùng cho hành động hằng ngày, 〜すぎて chỉ dùng khi cảm xúc.",
     "Hai mẫu đều là câu hỏi lịch sự."
    ]
   },
   "similar": [
    "〜すぎて",
    "〜ばかりに"
   ],
   "showcase": {
    "ja": "うれしさのあまり、彼女は大声で叫んでしまった。",
    "vi": "Vì quá vui mừng, cô ấy đã hét lên thật to.",
    "form": "あまり"
   }
  }
 },
 {
  "id": "G038",
  "lesson": "Bài 05",
  "text": "〜以上（は）",
  "meaning": "Một khi đã… thì…",
  "note": "Một khi đã ở trong tình huống đó thì phải làm điều gì đó. Vế sau thường đi với 〜はずだ、〜べきだ、〜したい. Thể hiện quyết tâm, khuyến cáo, nghĩa vụ phải làm.",
  "level": "N2",
  "grammar": {
   "connection": "N（である）／V る／A い／A な ＋ 以上（は）",
   "examples": [
    {
     "ja": "給料をもらっている以上は、一生懸命やるべきだと思う。",
     "vi": "Một khi đã nhận lương thì tôi nghĩ phải làm việc hết mình.",
     "blank": "以上は",
     "wrongBlanks": [
      "どころか",
      "ものの",
      "ながら"
     ]
    },
    {
     "ja": "約束した以上は、必ず守らなければならない。",
     "vi": "Một khi đã hứa thì nhất định phải giữ.",
     "blank": "以上は",
     "wrongBlanks": [
      "ものの",
      "ながら",
      "どころか"
     ]
    }
   ],
   "meaningWrongs": [
    "Hơn nữa, thêm vào đó…",
    "Chỉ vì… mà…",
    "Mặc dù… nhưng…"
   ],
   "connectionPractice": {
    "base": "決めた",
    "correct": "決めた以上",
    "wrongs": [
     "決めたな以上",
     "決めたの以上",
     "決めて以上"
    ]
   },
   "usageWrongs": [
    "雨が降る以上は、傘を持たなくてもいい。",
    "私は学生である以上は、遊んでばかりいる。",
    "子どもである以上は、大人と同じように働くべきだ。"
   ],
   "comparison": {
    "other": "〜からには",
    "correct": "〜以上(は): một khi đã… thì phải…; 〜からには: gần nghĩa nhưng nhấn quyết tâm/ nghĩa vụ hơn.",
    "wrongs": [
     "Hai mẫu đều chỉ nguyên nhân gây thiệt hại.",
     "〜以上は chỉ sự đối lập, 〜からには chỉ quyết tâm.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜からには",
    "〜うえは"
   ],
   "showcase": {
    "ja": "リーダーを引き受けた以上は、責任を持ってやり遂げます。",
    "vi": "Một khi đã nhận làm trưởng nhóm thì tôi sẽ làm đến cùng một cách có trách nhiệm.",
    "form": "以上は"
   }
  }
 },
 {
  "id": "G039",
  "lesson": "Bài 05",
  "text": "〜上（に）",
  "meaning": "Hơn nữa…",
  "note": "Hơn nữa, thêm vào đó (＝に加えて・さらに). Vế trước và vế sau cùng tốt hoặc cùng xấu. 「それに」 đứng đầu mệnh đề, 「〜上に」 đứng cuối mệnh đề.",
  "level": "N2",
  "grammar": {
   "connection": "V る／A い／A な（な・である）／N（の・である）＋ 上（に）",
   "examples": [
    {
     "ja": "この寿司は安い上に新鮮だ。",
     "vi": "Sushi này vừa rẻ lại vừa tươi.",
     "blank": "上に",
     "wrongBlanks": [
      "くせに",
      "ものの",
      "うちに"
     ]
    },
    {
     "ja": "彼は頭がいい上に、性格も優しい。",
     "vi": "Anh ấy vừa thông minh, tính cách lại còn hiền.",
     "blank": "上に",
     "wrongBlanks": [
      "くせに",
      "せいで",
      "ものの"
     ]
    }
   ],
   "meaningWrongs": [
    "Mặc dù… nhưng…",
    "Vì… nên mới…",
    "Trong lúc… thì…"
   ],
   "connectionPractice": {
    "base": "安い",
    "correct": "安い上に",
    "wrongs": [
     "安いな上に",
     "安いの上に",
     "安くの上に"
    ]
   },
   "usageWrongs": [
    "この店は料理がおいしい上に、高すぎて行きたくない。",
    "彼は親切な上に、冷たくて嫌いだ。",
    "今日は暑い上に、涼しいので気持ちがいい。"
   ],
   "comparison": {
    "other": "〜ばかりか",
    "correct": "〜上に: thêm vào đó cùng chiều (tốt hoặc xấu); 〜ばかりか: không chỉ… mà còn, nhấn mạnh phạm vi vượt dự đoán.",
    "wrongs": [
     "〜上に chỉ ý đối lập, 〜ばかりか chỉ ý bổ sung.",
     "Hai mẫu đều chỉ nguyên nhân dẫn đến kết quả xấu.",
     "Hai mẫu hoàn toàn đồng nghĩa trong mọi ngữ cảnh."
    ]
   },
   "similar": [
    "〜ばかりか",
    "〜だけでなく"
   ],
   "showcase": {
    "ja": "この部屋は広い上に、駅からも近くて便利だ。",
    "vi": "Căn phòng này vừa rộng lại vừa gần ga nên rất tiện.",
    "form": "上に"
   }
  }
 },
 {
  "id": "G040",
  "lesson": "Bài 05",
  "text": "〜おきに",
  "meaning": "Cứ cách… (một lần)",
  "note": "Bằng với 「〜の間に」.",
  "level": "N2",
  "grammar": {
   "connection": "N（時間・数量）＋ おきに",
   "examples": [
    {
     "ja": "この薬は６時間おきに飲んでください。",
     "vi": "Thuốc này xin hãy uống cách 6 tiếng một lần.",
     "blank": "おきに",
     "wrongBlanks": [
      "きりに",
      "ばかりに",
      "つつに"
     ]
    },
    {
     "ja": "このバスは15分おきに出ています。",
     "vi": "Chuyến xe buýt này cứ 15 phút lại chạy một chuyến.",
     "blank": "おきに",
     "wrongBlanks": [
      "ごとに",
      "きりに",
      "ばかりに"
     ]
    }
   ],
   "meaningWrongs": [
    "Cứ mỗi lần… (ngay lập tức)",
    "Chỉ có… thôi",
    "Càng ngày càng…"
   ],
   "connectionPractice": {
    "base": "二日",
    "correct": "二日おきに",
    "wrongs": [
     "二日をおきに",
     "二日がおきに",
     "二日でおきに"
    ]
   },
   "usageWrongs": [
    "彼は毎日おきに、運動している。",
    "私は旅行におきに、写真を撮った。",
    "彼は友達におきに、手紙を書いた。"
   ],
   "comparison": {
    "other": "〜ごとに",
    "correct": "〜おきに: 「cách một khoảng」 (bỏ qua); 〜ごとに: 「mỗi/ cứ mỗi」 (không bỏ).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜おきに chỉ mỗi lần, 〜ごとに chỉ cách một lần.",
     "〜ごとに chỉ dùng với thời gian."
    ]
   },
   "similar": [
    "〜ごとに"
   ],
   "showcase": {
    "ja": "このバスは、十分おきに運行している。",
    "vi": "Xe buýt này chạy cách nhau mười phút một chuyến.",
    "form": "おきに"
   }
  }
 },
 {
  "id": "G041",
  "lesson": "Bài 05",
  "text": "〜がたい",
  "meaning": "Khó làm… (khó về mặt tâm lý)",
  "note": "Khó khăn về mặt tinh thần, cảm xúc như 信じがたい、想像しがたい、理解しがたい.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ がたい",
   "examples": [
    {
     "ja": "人を殺すなんて、本当に許しがたい行為です。",
     "vi": "Giết người thật là hành vi không thể tha thứ.",
     "blank": "がたい",
     "wrongBlanks": [
      "かねる",
      "やすい",
      "にくい"
     ]
    },
    {
     "ja": "彼が犯人だとは、信じがたい。",
     "vi": "Thật khó tin anh ta là thủ phạm.",
     "blank": "がたい",
     "wrongBlanks": [
      "やすい",
      "かねない",
      "がちだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Dễ làm… (dễ dàng)",
    "Hay… (xu hướng)",
    "Chỉ còn cách làm…"
   ],
   "connectionPractice": {
    "base": "理解する",
    "correct": "理解しがたい",
    "wrongs": [
     "理解するがたい",
     "理解しにがたい",
     "理解しないがたい"
    ]
   },
   "usageWrongs": [
    "この本はおもしろくて読みがたい。",
    "毎日、簡単に歩きがたい。",
    "この問題は答えがたい、とても簡単だ。"
   ],
   "comparison": {
    "other": "〜にくい",
    "correct": "〜がたい: khó về mặt tâm lý, tình cảm (信じがたい、許しがたい); 〜にくい: khó về mặt vật lý/ kỹ thuật (読みにくい).",
    "wrongs": [
     "〜がたい chỉ khó về vật lý, 〜にくい chỉ khó tâm lý.",
     "Hai mẫu đều chỉ 「dễ」.",
     "〜にくい chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜にくい",
    "〜かねる"
   ],
   "showcase": {
    "ja": "あの人の態度は、どうしても受け入れがたい。",
    "vi": "Thái độ của người đó thật khó mà chấp nhận được.",
    "form": "がたい"
   }
  }
 },
 {
  "id": "G042",
  "lesson": "Bài 05",
  "text": "〜がちだ・〜がちの",
  "meaning": "Thường, hay… (xu hướng, thường là tiêu cực)",
  "note": "Thường nói về chuyện khá tiêu cực. Xu hướng hay như thế, hành động không cố ý nhưng dễ xảy ra.",
  "level": "N2",
  "grammar": {
   "connection": "V ます／N ＋ がちだ／がちの",
   "examples": [
    {
     "ja": "彼女はここ数年病気がちで心配だ。",
     "vi": "Mấy năm nay cô ấy hay ốm nên tôi lo.",
     "blank": "がち",
     "wrongBlanks": [
      "きり",
      "まじ",
      "ぎみ"
     ]
    },
    {
     "ja": "冬は体を動かさなくなって、太りがちだ。",
     "vi": "Mùa đông ít vận động nên hay tăng cân.",
     "blank": "がち",
     "wrongBlanks": [
      "きり",
      "つつ",
      "がたい"
     ]
    }
   ],
   "meaningWrongs": [
    "Khó mà làm được",
    "Cứ như là…",
    "Đang dần dần… (thay đổi)"
   ],
   "connectionPractice": {
    "base": "忘れる",
    "correct": "忘れがちだ",
    "wrongs": [
     "忘れるがちだ",
     "忘れたがちだ",
     "忘れてがちだ"
    ]
   },
   "usageWrongs": [
    "彼は健康がちで、毎日元気だ。",
    "今日は成績がちで、うれしい。",
    "うれしがちで、笑った。"
   ],
   "comparison": {
    "other": "〜ぎみ",
    "correct": "〜がち: xu hướng hay xảy ra (thường lặp lại); 〜ぎみ: có chút dấu hiệu/ cảm giác nhẹ trong lúc này.",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「hoàn toàn không」.",
     "〜がち chỉ cảm giác tạm thời, 〜ぎみ chỉ xu hướng lặp đi lặp lại.",
     "〜ぎみ chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ぎみ",
    "〜っぽい"
   ],
   "showcase": {
    "ja": "最近、仕事が忙しくて、遅刻しがちだ。",
    "vi": "Dạo này công việc bận nên tôi hay đi trễ.",
    "form": "がち"
   }
  }
 },
 {
  "id": "G043",
  "lesson": "Bài 06",
  "text": "〜かというと・〜かといえば",
  "meaning": "Nếu nói là… (thì thật ra không hẳn)",
  "note": "Nếu nói như vậy thì thật ra không hẳn. Vế sau thường phủ định, nêu ý kiến bản thân và phủ định ý trước. 「どちらかというと」: nếu phải chọn một trong hai thì…",
  "level": "N2",
  "grammar": {
   "connection": "V る（の）／A い（の）／N・A な（なの）＋ かというと・かといえば",
   "examples": [
    {
     "ja": "彼女はケーキ作りがとても上手なのだが、甘いものが好きなのかといえば、そうでもない。",
     "vi": "Cô ấy làm bánh rất giỏi, nhưng nếu hỏi có thích đồ ngọt không thì cũng không hẳn.",
     "blank": "かといえば",
     "wrongBlanks": [
      "ばかりか",
      "どころか",
      "わけだ"
     ]
    },
    {
     "ja": "この町は便利かといえば、そうでもない。",
     "vi": "Nếu hỏi thị trấn này có tiện lợi không thì cũng không hẳn.",
     "blank": "かといえば",
     "wrongBlanks": [
      "どころか",
      "ばかりか",
      "わけだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Thật là… biết bao",
    "Cứ như là…",
    "Đúng vào lúc… thì…"
   ],
   "connectionPractice": {
    "base": "きれい",
    "correct": "きれいかといえば",
    "wrongs": [
     "きれいだかといえば",
     "きれいなかといえば",
     "きれいくかといえば"
    ]
   },
   "usageWrongs": [
    "彼は優しいだかといえば、そうでもない。",
    "この店は安いかといえばですが、そうでもない。",
    "日本語は難しいかといえばない、そうでもない。"
   ],
   "comparison": {
    "other": "〜どちらかというと",
    "correct": "〜かといえば: 「nếu hỏi là… thì thực ra không hẳn」; 〜どちらかというと: 「nếu phải chọn thì…」.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜かといえば chỉ sự lựa chọn, 〜どちらかというと chỉ sự phủ định.",
     "〜どちらかというと chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜どちらかというと",
    "〜といえば〜が"
   ],
   "showcase": {
    "ja": "この仕事が好きかといえば、正直なところそうでもない。",
    "vi": "Nếu hỏi có thích công việc này không thì thật lòng là cũng không hẳn.",
    "form": "かといえば"
   }
  }
 },
 {
  "id": "G044",
  "lesson": "Bài 06",
  "text": "〜かのように・〜かのようだ",
  "meaning": "Cứ như là… (nhưng thực tế không phải vậy)",
  "note": "Thường đi với まるで; phía sau hay có かのようだ・ようだ・みたい.",
  "level": "N2",
  "grammar": {
   "connection": "V る／N（である）／A な（である）／A い ＋ かのように・かのようだ",
   "examples": [
    {
     "ja": "4月になって雪が降るなんて、まるで冬が戻ってきたかのようです。",
     "vi": "Sang tháng 4 mà tuyết còn rơi, cứ như mùa đông quay trở lại vậy.",
     "blank": "かのよう",
     "wrongBlanks": [
      "ようにし",
      "ことにし",
      "ばかりに"
     ]
    },
    {
     "ja": "彼は何も知らないかのように、平然としていた。",
     "vi": "Anh ấy bình thản như thể chẳng biết gì cả.",
     "blank": "かのように",
     "wrongBlanks": [
      "ばかりに",
      "ものの",
      "どころか"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ vì… nên mới…",
    "Bất kể là…",
    "Nếu nói là… thì không hẳn"
   ],
   "connectionPractice": {
    "base": "知っている",
    "correct": "知っているかのように",
    "wrongs": [
     "知っているかのでように",
     "知っているかのなように",
     "知っているかのとように"
    ]
   },
   "usageWrongs": [
    "明日は雨が降るかのように、予報が出ている。",
    "彼は本当に寝ているかのように、いびきをかいた。",
    "私は医者であるかのように、毎日仕事をしている。"
   ],
   "comparison": {
    "other": "〜ようだ",
    "correct": "〜かのように: 「cứ như thể」, thực tế không phải vậy; 〜ようだ: giống như/ có vẻ (có thể thật).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜かのように chỉ điều có thật, 〜ようだ chỉ điều không có thật.",
     "〜ようだ luôn chỉ điều không có thật."
    ]
   },
   "similar": [
    "〜ようだ",
    "〜みたいだ",
    "〜まるで"
   ],
   "showcase": {
    "ja": "彼は何事もなかったかのように、仕事を続けた。",
    "vi": "Anh ấy tiếp tục làm việc như thể chẳng có chuyện gì xảy ra.",
    "form": "かのように"
   }
  }
 },
 {
  "id": "G045",
  "lesson": "Bài 06",
  "text": "〜からすると・〜からすれば",
  "meaning": "Xét từ… (căn cứ để phán đoán)",
  "note": "Nhìn từ lập trường, quan điểm hoặc căn cứ để đưa ra phán đoán.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ からすると・からすれば",
   "examples": [
    {
     "ja": "あの話し方からすると、彼は東京の人ではないようだ。",
     "vi": "Xét từ cách nói chuyện đó, có vẻ anh ấy không phải người Tokyo.",
     "blank": "からすると",
     "wrongBlanks": [
      "にとって",
      "としては",
      "にかけては"
     ]
    },
    {
     "ja": "彼の態度からすると、あまり乗り気ではないようだ。",
     "vi": "Xét từ thái độ của anh ấy thì có vẻ không mấy hứng thú.",
     "blank": "からすると",
     "wrongBlanks": [
      "にとって",
      "にかけては",
      "としては"
     ]
    }
   ],
   "meaningWrongs": [
    "Về N thì giỏi nhất",
    "Với tư cách là N",
    "Nếu giả sử là N thì"
   ],
   "connectionPractice": {
    "base": "服装",
    "correct": "服装からすると",
    "wrongs": [
     "服装のからすると",
     "服装でからすると",
     "服装がからすると"
    ]
   },
   "usageWrongs": [
    "私は雨からすると、傘を持った。",
    "彼は毎日からすると、日本語が上手だ。",
    "昨日は友達に会うからすると、楽しかった。"
   ],
   "comparison": {
    "other": "〜からして",
    "correct": "〜からすると: dựa vào lập trường/ căn cứ để phán đoán; 〜からして: 「ngay từ điểm… đã…」 (nhìn một điểm đánh giá tổng thể, thường tiêu cực).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜からすると chỉ đánh giá tiêu cực, 〜からして chỉ đánh giá trung tính.",
     "〜からして chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜からして",
    "〜から見ると"
   ],
   "showcase": {
    "ja": "彼女の話し方からすると、まだ怒っているようだ。",
    "vi": "Xét từ cách nói chuyện của cô ấy thì có vẻ vẫn còn giận.",
    "form": "からすると"
   }
  }
 },
 {
  "id": "G046",
  "lesson": "Bài 06",
  "text": "〜がる・〜がらずに",
  "meaning": "Cảm thấy… (cảm giác, mong muốn của người khác – ngôi thứ 3)",
  "note": "「いつも〜がる」: thói quen, người đó hay có cảm giác, mong muốn như thế. 「いま〜がっている」: cảm xúc của người đó lúc đấy. 「がらずに」＝「がらないで」.",
  "level": "N2",
  "grammar": {
   "connection": "A い（bỏ い）／V たい（bỏ い）＋ がる／がっている",
   "examples": [
    {
     "ja": "彼女は毎朝甘いものを欲しがる。",
     "vi": "Sáng nào cô ấy cũng thèm đồ ngọt.",
     "blank": "がる",
     "wrongBlanks": [
      "かねる",
      "がたい",
      "ものか"
     ]
    },
    {
     "ja": "弟は新しいゲームを買ってもらって、うれしがっている。",
     "vi": "Em trai được mua cho trò chơi mới nên rất vui.",
     "blank": "がっている",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "つつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Khó mà… (khó về tâm lý)",
    "Hay… (thường như vậy)",
    "Dần dần… (thay đổi)"
   ],
   "connectionPractice": {
    "base": "寒い",
    "correct": "寒がる",
    "wrongs": [
     "寒いがる",
     "寒くがる",
     "寒かがる"
    ]
   },
   "usageWrongs": [
    "私は寒がっています、風邪を引いた。",
    "私は毎朝、眠がります。",
    "彼女は今、とても楽がたい。"
   ],
   "comparison": {
    "other": "〜たい",
    "correct": "〜がる: cảm giác/ mong muốn của ngôi thứ ba (nhìn từ bên ngoài); 〜たい: mong muốn của chính người nói.",
    "wrongs": [
     "〜がる chỉ mong muốn của người nói, 〜たい chỉ của người khác.",
     "Hai mẫu đều chỉ mong muốn của người nói.",
     "Hai mẫu đều chỉ dùng cho vật."
    ]
   },
   "similar": [
    "〜たがる",
    "〜そうだ"
   ],
   "showcase": {
    "ja": "弟は新しいスマホを手に入れて、とても嬉しがっている。",
    "vi": "Em trai tôi có được chiếc điện thoại mới nên rất vui.",
    "form": "がっている"
   }
  }
 },
 {
  "id": "G047",
  "lesson": "Bài 06",
  "text": "〜きり①",
  "legacyText": "〜きり（V たきり）",
  "meaning": "Kể từ sau khi… (rồi không còn xảy ra gì tiếp)",
  "note": "Kể từ sau khi làm V, cứ tưởng sẽ có hành động khác diễn ra nhưng thực tế là không.",
  "level": "N2",
  "grammar": {
   "connection": "V た ＋ きり（だ）",
   "examples": [
    {
     "ja": "ご飯は昨日のお昼に食べたきり、何も食べていません。",
     "vi": "Từ bữa trưa hôm qua ăn xong tôi chưa ăn gì nữa.",
     "blank": "きり",
     "wrongBlanks": [
      "ばかり",
      "だけ",
      "しか"
     ]
    },
    {
     "ja": "彼とは卒業式で会ったきり、一度も会っていない。",
     "vi": "Từ buổi lễ tốt nghiệp gặp anh ấy rồi tôi chưa gặp lại lần nào.",
     "blank": "きり",
     "wrongBlanks": [
      "ばかり",
      "おき",
      "つつ"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ có một N thôi (＝だけ)",
    "Cứ cách một lần…",
    "Vừa mới… thì đã…"
   ],
   "connectionPractice": {
    "base": "出かける",
    "correct": "出かけたきり",
    "wrongs": [
     "出かけるきり",
     "出かけてきり",
     "出かけないきり"
    ]
   },
   "usageWrongs": [
    "昨日、彼に会うきり、楽しかった。",
    "毎日、勉強したきり、成績が上がった。",
    "私は魚を食べたきり、おいしかった。"
   ],
   "comparison": {
    "other": "〜っきり",
    "correct": "V たきり: sau khi làm V thì không còn diễn ra điều đáng lẽ phải xảy ra tiếp; N きり: chỉ có N.",
    "wrongs": [
     "Hai nghĩa đều là 「chỉ có」.",
     "V たきり chỉ số lượng, N きり chỉ thời điểm.",
     "V たきり chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜っきり",
    "〜たまま"
   ],
   "showcase": {
    "ja": "彼は朝家を出たきり、まだ戻ってこない。",
    "vi": "Anh ấy ra khỏi nhà từ sáng rồi vẫn chưa quay về.",
    "form": "きり"
   }
  }
 },
 {
  "id": "G048",
  "lesson": "Bài 06",
  "text": "〜きり②",
  "legacyText": "〜きり（N きり）",
  "meaning": "Chỉ có… (＝ だけ)",
  "note": "Chỉ có N thôi (＝だけ).",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ きり（だ）",
   "examples": [
    {
     "ja": "人生は一度きりですから、やりたいことをやりましょう！",
     "vi": "Đời người chỉ có một lần, hãy làm những điều mình muốn!",
     "blank": "きり",
     "wrongBlanks": [
      "ばかり",
      "おき",
      "しか"
     ]
    },
    {
     "ja": "二人きりで話がしたい。",
     "vi": "Tôi muốn nói chuyện chỉ có hai người.",
     "blank": "きり",
     "wrongBlanks": [
      "ばかり",
      "おき",
      "しか"
     ]
    }
   ],
   "meaningWrongs": [
    "Từ sau khi… thì không còn…",
    "Cứ cách… một lần",
    "Hơn nữa…"
   ],
   "connectionPractice": {
    "base": "一度",
    "correct": "一度きり",
    "wrongs": [
     "一度のきり",
     "一度でのきり",
     "一度をきり"
    ]
   },
   "usageWrongs": [
    "私は昨日きり、映画を見に行った。",
    "彼は毎日きり、運動している。",
    "三日きりに、勉強した。"
   ],
   "comparison": {
    "other": "〜だけ",
    "correct": "N きり: 「chỉ có N」 (nhấn không còn gì khác); 〜だけ: 「chỉ」 (nghĩa chung).",
    "wrongs": [
     "Hai mẫu đều chỉ 「hết mức có thể」.",
     "N きり chỉ phạm vi rộng, 〜だけ chỉ phạm vi hẹp.",
     "N きり chỉ dùng với động từ."
    ]
   },
   "similar": [
    "〜だけ",
    "〜しか〜ない"
   ],
   "showcase": {
    "ja": "今日は家族三人きりで、静かに過ごした。",
    "vi": "Hôm nay cả nhà ba người chúng tôi sống yên tĩnh bên nhau.",
    "form": "きり"
   }
  }
 },
 {
  "id": "G049",
  "lesson": "Bài 06",
  "text": "〜こと",
  "legacyText": "〜こと（mệnh lệnh）",
  "meaning": "Phải…/ Không được… (quy định, mệnh lệnh)",
  "note": "Mệnh lệnh hoặc ý muốn của người khác về việc phải làm hoặc không được làm, mang tính luật lệ. Thường đứng cuối câu.",
  "level": "N2",
  "grammar": {
   "connection": "命令（V る／V ない）＋ こと",
   "examples": [
    {
     "ja": "メールはすぐ返すこと。",
     "vi": "Email phải trả lời ngay.",
     "blank": "こと",
     "wrongBlanks": [
      "もの",
      "ところ",
      "わけ"
     ]
    },
    {
     "ja": "ここでは、大きな声で話さないこと。",
     "vi": "Ở đây không được nói chuyện lớn tiếng.",
     "blank": "こと",
     "wrongBlanks": [
      "もの",
      "ところ",
      "ばかり"
     ]
    }
   ],
   "meaningWrongs": [
    "Khuyên: nên làm V",
    "Cảm thán: thật là… biết bao",
    "Giả định: nếu như V"
   ],
   "connectionPractice": {
    "base": "提出する",
    "correct": "提出すること",
    "wrongs": [
     "提出するのこと",
     "提出しますこと",
     "提出してこと"
    ]
   },
   "usageWrongs": [
    "昨日、遅刻したこと、先生に怒られた。",
    "私は毎日運動することです、好きだ。",
    "明日までに宿題をやったことは、ありません。"
   ],
   "comparison": {
    "other": "〜ことだ",
    "correct": "〜こと: mệnh lệnh/ quy định (văn bản, thông báo); 〜ことだ: lời khuyên (nên làm).",
    "wrongs": [
     "〜こと là lời khuyên, 〜ことだ là mệnh lệnh.",
     "Hai mẫu đều chỉ cảm thán.",
     "〜ことだ chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ことだ",
    "〜べきだ"
   ],
   "showcase": {
    "ja": "図書館では、携帯電話の電源を切ること。",
    "vi": "Trong thư viện phải tắt nguồn điện thoại di động.",
    "form": "こと"
   }
  }
 },
 {
  "id": "G050",
  "lesson": "Bài 06",
  "text": "〜ことだ①",
  "legacyText": "〜ことだ（Bài 6）",
  "meaning": "Nên…/ Không nên… (lời khuyên)",
  "note": "Trước 「〜ことだ」 là mệnh đề chỉ lời khuyên: như thế là thích hợp nhất, tốt nhất trong tình huống đó.",
  "level": "N2",
  "grammar": {
   "connection": "アドバイス（V る／V ない）＋ ことだ",
   "examples": [
    {
     "ja": "風邪を早く治したいんだったら、暖かくしてゆっくり寝ることだ。",
     "vi": "Nếu muốn nhanh khỏi cảm thì nên giữ ấm và ngủ thật nhiều.",
     "blank": "ことだ",
     "wrongBlanks": [
      "ものだ",
      "ところだ",
      "わけだ"
     ]
    },
    {
     "ja": "上手になりたいなら、毎日練習することだ。",
     "vi": "Nếu muốn giỏi lên thì nên luyện tập mỗi ngày.",
     "blank": "ことだ",
     "wrongBlanks": [
      "ものだ",
      "わけだ",
      "ところだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Lệnh: phải làm V (quy định)",
    "Thật là… biết bao",
    "Không cần phải làm V"
   ],
   "connectionPractice": {
    "base": "休む",
    "correct": "休むことだ",
    "wrongs": [
     "休むのことだ",
     "休みことだ",
     "休んでことだ"
    ]
   },
   "usageWrongs": [
    "昨日、早く寝ることだ、元気になった。",
    "私は毎日、食べることだ、おいしい。",
    "彼は明日、来ることだと言った。"
   ],
   "comparison": {
    "other": "〜ものだ",
    "correct": "〜ことだ: khuyên bảo cụ thể (nên làm gì); 〜ものだ: lẽ thường/ nhận xét chung.",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「không cần phải」.",
     "〜ことだ chỉ lẽ thường, 〜ものだ chỉ lời khuyên cụ thể.",
     "Hai mẫu đều chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ものだ",
    "〜ことはない"
   ],
   "showcase": {
    "ja": "将来のためには、今のうちにしっかり貯金しておくことだ。",
    "vi": "Vì tương lai thì nên tiết kiệm đàng hoàng ngay từ bây giờ.",
    "form": "ことだ"
   }
  }
 },
 {
  "id": "G051",
  "lesson": "Bài 06",
  "text": "〜ことか",
  "meaning": "Thật là…/ …biết bao (cảm thán)",
  "note": "Trước 「〜ことか」 là mệnh đề chỉ cảm xúc, thường đi với 喜ぶ、心配する、嬉しい、悲しい、幸せ…",
  "level": "N2",
  "grammar": {
   "connection": "感情（V・A）＋ ことか",
   "examples": [
    {
     "ja": "初めての息子が生まれたとき、彼女はどんなに喜んだことか。",
     "vi": "Khi đứa con trai đầu lòng ra đời, cô ấy đã vui mừng biết bao.",
     "blank": "ことか",
     "wrongBlanks": [
      "ものか",
      "ところか",
      "わけか"
     ]
    },
    {
     "ja": "この日をどれだけ待ち望んでいたことか。",
     "vi": "Tôi đã mong chờ ngày này biết bao nhiêu.",
     "blank": "ことか",
     "wrongBlanks": [
      "ものか",
      "わけか",
      "ところか"
     ]
    }
   ],
   "meaningWrongs": [
    "Làm gì có chuyện… (phủ định mạnh)",
    "Nếu hỏi là… thì không hẳn",
    "Nhắc tới N thì…"
   ],
   "connectionPractice": {
    "base": "嬉しい",
    "correct": "嬉しいことか",
    "wrongs": [
     "嬉しいなことか",
     "嬉しいのことか",
     "嬉しくことか"
    ]
   },
   "usageWrongs": [
    "彼は明日来るかどうか、どんなに知ることか。",
    "昨日、どれだけ寝ることか、起きた。",
    "どんなに行ったことか、楽しくなかった。"
   ],
   "comparison": {
    "other": "〜ものか",
    "correct": "〜ことか: cảm thán 「biết bao」 (cảm xúc mạnh); 〜ものか: phủ định mạnh 「làm gì có chuyện」.",
    "wrongs": [
     "Hai mẫu đều chỉ cảm thán.",
     "〜ことか chỉ phủ định mạnh, 〜ものか chỉ cảm thán.",
     "Hai mẫu đều chỉ 「nghe nói」."
    ]
   },
   "similar": [
    "〜ものか",
    "〜どんなに〜ことか"
   ],
   "showcase": {
    "ja": "合格の知らせを聞いて、両親はどれほど喜んだことか。",
    "vi": "Nghe tin đỗ, bố mẹ đã vui mừng biết bao.",
    "form": "ことか"
   }
  }
 },
 {
  "id": "G052",
  "lesson": "Bài 06",
  "text": "〜ことで",
  "meaning": "Bằng việc…",
  "note": "Chỉ cách thức/ nguyên nhân dẫn đến kết quả ở vế sau.",
  "level": "N2",
  "grammar": {
   "connection": "V る・V た ＋ ことで",
   "examples": [
    {
     "ja": "注射を打つことで、病気を予防する。",
     "vi": "Bằng việc tiêm phòng, có thể phòng bệnh.",
     "blank": "ことで",
     "wrongBlanks": [
      "ことは",
      "ことに",
      "ことが"
     ]
    },
    {
     "ja": "毎日運動することで、体力がつく。",
     "vi": "Nhờ vận động mỗi ngày mà có thể lực.",
     "blank": "ことで",
     "wrongBlanks": [
      "ことは",
      "ことが",
      "ことも"
     ]
    }
   ],
   "meaningWrongs": [
    "Hãy làm V (mệnh lệnh)",
    "Không cần phải V",
    "Càng… càng…"
   ],
   "connectionPractice": {
    "base": "練習する",
    "correct": "練習することで",
    "wrongs": [
     "練習するのことで",
     "練習することのでで",
     "練習したことでが"
    ]
   },
   "usageWrongs": [
    "毎日運動したことで、明日は雨だ。",
    "私は食べることで、友達に会った。",
    "昨日、雨が降ることで、傘を買った。"
   ],
   "comparison": {
    "other": "〜ことによって",
    "correct": "〜ことで: bằng cách/ do đó (nhẹ, văn nói); 〜ことによって: tương tự nhưng văn viết, trang trọng.",
    "wrongs": [
     "Hai mẫu đều chỉ lời khuyên.",
     "〜ことで chỉ lý do xấu, 〜ことによって chỉ kết quả tốt.",
     "Hai mẫu đều chỉ phủ định."
    ]
   },
   "similar": [
    "〜ことによって",
    "〜ことから"
   ],
   "showcase": {
    "ja": "毎日少しずつ運動することで、体力がついてきた。",
    "vi": "Nhờ vận động mỗi ngày một chút mà thể lực đã dần tăng lên.",
    "form": "ことで"
   }
  }
 },
 {
  "id": "G053",
  "lesson": "Bài 07",
  "text": "〜ところだった",
  "meaning": "Suýt chút nữa thì…",
  "note": "Ôn: V るところ (sắp), V ているところ (đang), V たところ (vừa mới). Thường đi kèm もう少しで、危うく. Chỉ còn một chút nữa là dẫn đến kết quả đó.",
  "level": "N2",
  "grammar": {
   "connection": "V る・V ない ＋ ところだった",
   "examples": [
    {
     "ja": "もう少しで新幹線の発車に間に合わなくなるところだった。",
     "vi": "Suýt nữa thì không kịp chuyến Shinkansen khởi hành.",
     "blank": "ところだった",
     "wrongBlanks": [
      "ばかりだった",
      "ことだった",
      "ものだった"
     ]
    },
    {
     "ja": "危うく電車に乗り遅れるところだった。",
     "vi": "Suýt chút nữa thì lỡ tàu.",
     "blank": "ところだった",
     "wrongBlanks": [
      "ばかりだった",
      "ものだった",
      "ことだった"
     ]
    }
   ],
   "meaningWrongs": [
    "Đã làm xong rồi",
    "Đang làm giữa chừng",
    "Không cần phải làm"
   ],
   "connectionPractice": {
    "base": "落ちる",
    "correct": "落ちるところだった",
    "wrongs": [
     "落ちたところだった",
     "落ちてところだった",
     "落ちるのところだった"
    ]
   },
   "usageWrongs": [
    "昨日、友達に会うところだった、うれしかった。",
    "明日の試験は、合格するところだった。",
    "おいしくて、全部食べるところだった。"
   ],
   "comparison": {
    "other": "〜そうだった",
    "correct": "〜ところだった: suýt xảy ra (tính từ tình huống, suýt gặp nguy hiểm); 〜そうだった: có vẻ sắp xảy ra (nhìn bề ngoài).",
    "wrongs": [
     "Hai mẫu đều chỉ điều đã thực sự xảy ra.",
     "〜ところだった chỉ dự đoán, 〜そうだった chỉ sự thật.",
     "〜そうだった chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜そうになる",
    "〜かけた"
   ],
   "showcase": {
    "ja": "信号を見落として、もう少しで事故になるところだった。",
    "vi": "Tôi bỏ sót đèn tín hiệu, suýt chút nữa thì xảy ra tai nạn.",
    "form": "ところだった"
   }
  }
 },
 {
  "id": "G054",
  "lesson": "Bài 07",
  "text": "〜どころではない",
  "meaning": "Không phải lúc để…",
  "note": "Không có thời gian, tâm trí cho việc gì; trong điều kiện này thì không thể làm gì.",
  "level": "N2",
  "grammar": {
   "connection": "V る／V ている／N ＋ どころではない",
   "examples": [
    {
     "ja": "仕事が残っていて、遊ぶどころではないんです。",
     "vi": "Công việc còn tồn đọng nên không phải lúc để đi chơi.",
     "blank": "どころではない",
     "wrongBlanks": [
      "わけではない",
      "ものではない",
      "ことではない"
     ]
    },
    {
     "ja": "試験前で、遊ぶどころではない。",
     "vi": "Sắp thi nên không phải lúc để chơi.",
     "blank": "どころではない",
     "wrongBlanks": [
      "わけではない",
      "ものではない",
      "ことではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc chắn không… (phủ định)",
    "Không hẳn là… (phủ định một phần)",
    "Bất kể là… thì cũng…"
   ],
   "connectionPractice": {
    "base": "遊ぶ",
    "correct": "遊ぶどころではない",
    "wrongs": [
     "遊んだどころではない",
     "遊ぶのどころではない",
     "遊びどころではない"
    ]
   },
   "usageWrongs": [
    "彼は今、とても暇で、遊ぶどころではない。",
    "暇なので、勉強するどころではない。",
    "明日は休みなので、寝るどころではない。"
   ],
   "comparison": {
    "other": "〜どころか",
    "correct": "〜どころではない: 「không phải lúc/ không có tâm trí」; 〜どころか: 「không những không… mà ngược lại」.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜どころではない chỉ sự đối lập, 〜どころか chỉ sự bận rộn.",
     "〜どころか chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜どころか",
    "〜わけにはいかない"
   ],
   "showcase": {
    "ja": "引っ越しの準備で、旅行どころではない。",
    "vi": "Đang chuẩn bị chuyển nhà nên không phải lúc để đi du lịch.",
    "form": "どころではない"
   }
  }
 },
 {
  "id": "G055",
  "lesson": "Bài 07",
  "text": "〜どころか",
  "legacyText": "〜どころか（ngược lại）",
  "meaning": "Không những… mà ngược lại…/ Ngay cả… (cũng không…)",
  "note": "Không những không phải là A mà ngược lại B (B còn tồi tệ hơn): 〜の程度ではなく、実際はそれとは大違い.",
  "level": "N2",
  "grammar": {
   "connection": "V る／A い／A な・である／N ＋ どころか",
   "examples": [
    {
     "ja": "夏なのに、やせるどころか、逆に太ってしまいました。",
     "vi": "Mùa hè mà đừng nói là gầy đi, tôi còn tăng cân nữa.",
     "blank": "どころか",
     "wrongBlanks": [
      "ばかりか",
      "わけか",
      "ものか"
     ]
    },
    {
     "ja": "彼は忙しいどころか、毎日暇そうにしている。",
     "vi": "Anh ấy chẳng những không bận mà còn ngày nào cũng có vẻ rảnh.",
     "blank": "どころか",
     "wrongBlanks": [
      "ばかりか",
      "ものか",
      "わけか"
     ]
    }
   ],
   "meaningWrongs": [
    "Không phải lúc để…",
    "Chưa chắc là…",
    "Chắc chắn không thể…"
   ],
   "connectionPractice": {
    "base": "お金",
    "correct": "お金どころか",
    "wrongs": [
     "お金だどころか",
     "お金なのどころか",
     "お金をどころか"
    ]
   },
   "usageWrongs": [
    "彼は日本語が上手などころか、とても上手に話す。",
    "暑いどころか、とても暑くて困っている。",
    "昨日はうれしいどころか、とてもうれしかった。"
   ],
   "comparison": {
    "other": "〜ばかりか",
    "correct": "〜どころか: ngược hẳn với điều nói trước (phủ nhận A, B mới đúng); 〜ばかりか: không chỉ A mà còn B (cùng chiều).",
    "wrongs": [
     "Hai mẫu đều chỉ ý bổ sung cùng chiều.",
     "〜どころか chỉ ý bổ sung, 〜ばかりか chỉ ý đối lập.",
     "Hai mẫu đều chỉ nguyên nhân."
    ]
   },
   "similar": [
    "〜ばかりか",
    "〜どころではない"
   ],
   "showcase": {
    "ja": "彼は反省するどころか、さらに文句を言い始めた。",
    "vi": "Anh ta chẳng những không hối lỗi mà còn bắt đầu phàn nàn thêm.",
    "form": "どころか"
   }
  }
 },
 {
  "id": "G056",
  "lesson": "Bài 07",
  "text": "〜ざるを得ない",
  "meaning": "Đành phải…",
  "note": "（〜したくないけど）〜しなければならない. Cách nói cứng.",
  "level": "N2",
  "grammar": {
   "connection": "V ない ＋ ざるを得ない（する→せざるを得ない）",
   "examples": [
    {
     "ja": "メンバーが集まらないため、試合は中止せざるを得ないだろう。",
     "vi": "Vì không đủ thành viên nên trận đấu đành phải hủy.",
     "blank": "ざるを得ない",
     "wrongBlanks": [
      "ずにはいられない",
      "わけにはいかない",
      "ことはない"
     ]
    },
    {
     "ja": "上司の命令なら、従わざるを得ない。",
     "vi": "Là mệnh lệnh của cấp trên thì đành phải tuân theo.",
     "blank": "ざるを得ない",
     "wrongBlanks": [
      "ことはない",
      "ものではない",
      "わけがない"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể không làm (không kìm được)",
    "Không thể làm vì lẽ thường",
    "Không cần phải làm"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行かざるを得ない",
    "wrongs": [
     "行くざるを得ない",
     "行きざるを得ない",
     "行ってざるを得ない"
    ]
   },
   "usageWrongs": [
    "私は楽しいので、毎日勉強せざるを得ない。",
    "天気が良いので、散歩せざるを得ない。",
    "彼はお金持ちなので、買い物をせざるを得ない。"
   ],
   "comparison": {
    "other": "〜しかない",
    "correct": "〜ざるを得ない: 「đành phải」 (ép buộc, văn cứng); 〜しかない: 「chỉ còn cách」 (thông thường, văn nói).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ざるを得ない chỉ lựa chọn tích cực, 〜しかない chỉ lựa chọn tiêu cực.",
     "〜しかない chỉ dùng trong văn viết trang trọng."
    ]
   },
   "similar": [
    "〜しかない",
    "〜ずにはいられない"
   ],
   "showcase": {
    "ja": "台風が近づいているので、出発を延期せざるを得ない。",
    "vi": "Bão đang đến gần nên đành phải hoãn việc khởi hành.",
    "form": "ざるを得ない"
   }
  }
 },
 {
  "id": "G057",
  "lesson": "Bài 07",
  "text": "〜しかない",
  "meaning": "Chỉ còn cách…",
  "note": "Không còn cách nào khác, không còn lựa chọn nào khác.",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ しかない",
   "examples": [
    {
     "ja": "バスも電車も止まってしまったから、歩くしかない。",
     "vi": "Xe buýt lẫn tàu điện đều dừng hết rồi nên chỉ còn cách đi bộ.",
     "blank": "しかない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "てならない"
     ]
    },
    {
     "ja": "もうここまで来たら、やるしかない。",
     "vi": "Đã đến mức này rồi thì chỉ còn cách làm thôi.",
     "blank": "しかない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "てしょうがない"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho phép làm V",
    "Không thể không làm (kìm không được)",
    "Có thể xảy ra điều xấu"
   ],
   "connectionPractice": {
    "base": "我慢する",
    "correct": "我慢するしかない",
    "wrongs": [
     "我慢したしかない",
     "我慢してしかない",
     "我慢しないしかない"
    ]
   },
   "usageWrongs": [
    "彼は行ったしかない。",
    "この問題は簡単だしかない。",
    "雨が降るしかない、傘を持った。"
   ],
   "comparison": {
    "other": "〜ほかない",
    "correct": "〜しかない・〜ほかない: 「chỉ còn cách」; 〜ほかない trang trọng hơn.",
    "wrongs": [
     "〜しかない trang trọng hơn 〜ほかない.",
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ほかない chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ほかない",
    "〜ざるを得ない"
   ],
   "showcase": {
    "ja": "終電を逃したから、タクシーで帰るしかない。",
    "vi": "Lỡ chuyến tàu cuối rồi nên chỉ còn cách về bằng taxi.",
    "form": "しかない"
   }
  }
 },
 {
  "id": "G058",
  "lesson": "Bài 07",
  "text": "〜っこない",
  "meaning": "Tuyệt đối không… (phủ định mạnh)",
  "note": "Bằng với 「はずがない」「わけがない」. 強い否定. Câu hội thoại diễn đạt phán đoán chủ quan của người nói.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ っこない",
   "examples": [
    {
     "ja": "今の実力では、試験に受かりっこない。",
     "vi": "Với thực lực hiện tại thì tuyệt đối không thể đỗ kỳ thi.",
     "blank": "っこない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "つつある"
     ]
    },
    {
     "ja": "あんな難しい問題、私に解けっこない。",
     "vi": "Bài khó như thế, tôi tuyệt đối không giải được.",
     "blank": "っこない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "つつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Cứ như là… nhưng thực tế không phải",
    "Có khả năng xảy ra điều xấu",
    "Đang dần… (thay đổi)"
   ],
   "connectionPractice": {
    "base": "できる",
    "correct": "できっこない",
    "wrongs": [
     "できるっこない",
     "できたっこない",
     "できてっこない"
    ]
   },
   "usageWrongs": [
    "あの人が来るっこない。",
    "この仕事は私にできるっこない。",
    "彼が日本語を話すっこない。"
   ],
   "comparison": {
    "other": "〜わけがない",
    "correct": "〜っこない: văn nói, ý 「tuyệt đối không」, đi với V ます; 〜わけがない: dùng được cả văn viết, đi với nhiều loại từ.",
    "wrongs": [
     "〜っこない dùng được với tính từ, 〜わけがない chỉ dùng với động từ.",
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜わけがない chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜わけがない",
    "〜はずがない"
   ],
   "showcase": {
    "ja": "こんな難しい試験、私に受かりっこないよ。",
    "vi": "Kỳ thi khó thế này, tôi đời nào đỗ được.",
    "form": "っこない"
   }
  }
 },
 {
  "id": "G059",
  "lesson": "Bài 07",
  "text": "〜つつある",
  "meaning": "Dần dần… (sự thay đổi đang diễn ra)",
  "note": "Diễn tả sự thay đổi đang diễn ra (〜という変化が今、起きている). Mẫu thường xuất hiện trong tin tức, báo chí.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ つつある",
   "examples": [
    {
     "ja": "車ではなく電車を利用する人が増えつつある。",
     "vi": "Số người dùng tàu điện thay vì ô tô đang dần tăng lên.",
     "blank": "つつある",
     "wrongBlanks": [
      "がちだ",
      "ばかりだ",
      "一方だ"
     ]
    },
    {
     "ja": "景気は回復しつつある。",
     "vi": "Kinh tế đang dần hồi phục.",
     "blank": "つつある",
     "wrongBlanks": [
      "ところだ",
      "一方だ",
      "ばかりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Cứ tiếp diễn theo chiều xấu",
    "Hay… (thường như vậy)",
    "Suýt nữa thì…"
   ],
   "connectionPractice": {
    "base": "増える",
    "correct": "増えつつある",
    "wrongs": [
     "増えるつつある",
     "増えたつつある",
     "増えてつつある"
    ]
   },
   "usageWrongs": [
    "私は毎日、友達に会いつつあるから、楽しい。",
    "彼は今、ご飯を食べつつあるように、食べた。",
    "昨日は雨が降りつつあった、止んだ。"
   ],
   "comparison": {
    "other": "〜ている",
    "correct": "〜つつある: sự thay đổi đang tiến triển dần (tin tức, văn viết); 〜ている: đang diễn ra (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜つつある chỉ hành động thường lệ, 〜ている chỉ sự thay đổi.",
     "〜ている chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜一方だ",
    "〜ている"
   ],
   "showcase": {
    "ja": "インターネットで買い物をする人が増えつつある。",
    "vi": "Số người mua sắm qua internet đang dần tăng lên.",
    "form": "つつある"
   }
  }
 },
 {
  "id": "G060",
  "lesson": "Bài 07",
  "text": "〜ものか",
  "meaning": "Nhất định không…/ Làm gì có chuyện…",
  "note": "Nói với chính mình 'nhất định không làm…', hoặc phủ định điều đối phương nói 'tuyệt đối không phải' (bằng với 「っこない」 nhưng ít dùng).",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ ものか",
   "examples": [
    {
     "ja": "こんなサービスの悪い店には二度と来るものか。",
     "vi": "Cửa hàng dịch vụ tệ thế này, tôi nhất định không bao giờ quay lại.",
     "blank": "ものか",
     "wrongBlanks": [
      "ことか",
      "ところか",
      "わけか"
     ]
    },
    {
     "ja": "あんな人の言うことなんか、信じるものか。",
     "vi": "Lời của người như thế, đời nào tôi tin.",
     "blank": "ものか",
     "wrongBlanks": [
      "ことか",
      "ところか",
      "わけか"
     ]
    }
   ],
   "meaningWrongs": [
    "…biết bao (cảm thán)",
    "Đúng như dự đoán",
    "Cho dù… thì cũng…"
   ],
   "connectionPractice": {
    "base": "負ける",
    "correct": "負けるものか",
    "wrongs": [
     "負けたものか",
     "負けてものか",
     "負けますものか"
    ]
   },
   "usageWrongs": [
    "今日は暑いものか、飲み物を買いました。",
    "彼女は優しいものか、みんなに好かれている。",
    "おいしいものか、全部食べた。"
   ],
   "comparison": {
    "other": "〜っこない",
    "correct": "〜ものか: quyết tâm/ phủ định mạnh về cảm xúc của người nói; 〜っこない: phủ định khả năng, 「không thể nào」.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜ものか chỉ khả năng, 〜っこない chỉ quyết tâm.",
     "〜っこない chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜っこない",
    "〜ことか"
   ],
   "showcase": {
    "ja": "あんな失礼な人に頭を下げるものか。",
    "vi": "Đời nào tôi cúi đầu trước kẻ thất lễ như thế.",
    "form": "ものか"
   }
  }
 },
 {
  "id": "G061",
  "lesson": "Bài 08",
  "text": "〜てからでないと",
  "meaning": "Nếu không… thì không…",
  "note": "Ôn: V1 てから V2 (sau khi V1 mới V2). Nếu không làm A sẽ dẫn đến B, vì vậy cần làm A trước. Vế sau là việc không hay, không mong muốn.",
  "level": "N2",
  "grammar": {
   "connection": "V て ＋ からでないと・からでなければ",
   "examples": [
    {
     "ja": "確認してからでないとお答えできません。",
     "vi": "Nếu chưa xác nhận thì tôi chưa thể trả lời.",
     "blank": "てからでないと",
     "wrongBlanks": [
      "たからでないと",
      "てばかりいないと",
      "てからにならないと"
     ]
    },
    {
     "ja": "両親に相談してからでないと、決められません。",
     "vi": "Nếu chưa bàn với bố mẹ thì tôi không quyết định được.",
     "blank": "てからでないと",
     "wrongBlanks": [
      "たまでないと",
      "てもでないと",
      "てからだと"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù có làm… thì cũng…",
    "Khỏi phải làm… cũng xong",
    "Không phải lúc để làm…"
   ],
   "connectionPractice": {
    "base": "食べる",
    "correct": "食べてからでないと",
    "wrongs": [
     "食べるからでないと",
     "食べたからでないと",
     "食べからでないと"
    ]
   },
   "usageWrongs": [
    "宿題をしてからでないと、遊べるよ。",
    "朝ご飯を食べてからでないと、元気になった。",
    "彼に会ってからでないと、とてもうれしい。"
   ],
   "comparison": {
    "other": "〜ないことには",
    "correct": "〜てからでないと: nếu chưa làm A thì không làm được B (trình tự); 〜ないことには: nếu không có A thì B không thành.",
    "wrongs": [
     "Hai mẫu đều chỉ 「không cần phải làm」.",
     "〜てからでないと chỉ điều kiện phủ định, 〜ないことには chỉ trình tự tích cực.",
     "Hai mẫu chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ないことには",
    "〜てからでなければ"
   ],
   "showcase": {
    "ja": "医者に診てもらってからでないと、薬は飲めない。",
    "vi": "Nếu chưa được bác sĩ khám thì tôi không thể uống thuốc.",
    "form": "てからでないと"
   }
  }
 },
 {
  "id": "G062",
  "lesson": "Bài 08",
  "text": "〜てしょうがない",
  "meaning": "Rất… (đến mức không chịu nổi)",
  "note": "Tình cảm, cảm xúc hoặc cơ thể rất… đến mức không chịu nổi (＝とても). しょうがない: hội thoại; 仕方ない・たまらない: thường; ならない: cứng.",
  "level": "N2",
  "grammar": {
   "connection": "A い（→くて）／A な（→で）／V て ＋ しょうがない・しかたがない",
   "examples": [
    {
     "ja": "今日は寒くてしょうがない。",
     "vi": "Hôm nay lạnh không chịu nổi.",
     "blank": "てしょうがない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "わけがない"
     ]
    },
    {
     "ja": "昨日の夜から、頭が痛くてしょうがない。",
     "vi": "Từ tối qua đến giờ tôi đau đầu không chịu nổi.",
     "blank": "てしょうがない",
     "wrongBlanks": [
      "かねない",
      "がたい",
      "つつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ vì… nên…",
    "Không thể nào…",
    "Khó mà… (khó về tâm lý)"
   ],
   "connectionPractice": {
    "base": "うれしい",
    "correct": "うれしくてしょうがない",
    "wrongs": [
     "うれしいてしょうがない",
     "うれしだしょうがない",
     "うれしくでしょうがない"
    ]
   },
   "usageWrongs": [
    "彼は日本語が上手でしょうがない。",
    "来週、旅行するのでしょうがない。",
    "宿題を終えてしょうがない。"
   ],
   "comparison": {
    "other": "〜てたまらない",
    "correct": "〜てしょうがない: văn nói, thân mật; 〜てたまらない: nghĩa tương tự nhưng thường dùng cho cảm giác cơ thể/ cảm xúc mạnh.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜てしょうがない chỉ dùng cho quá khứ.",
     "〜てたまらない chỉ dùng cho ý phủ định."
    ]
   },
   "similar": [
    "〜てたまらない",
    "〜てならない"
   ],
   "showcase": {
    "ja": "試合の結果が気になってしょうがない。",
    "vi": "Tôi cứ lo lắng không chịu nổi về kết quả trận đấu.",
    "form": "てしょうがない"
   }
  }
 },
 {
  "id": "G063",
  "lesson": "Bài 08",
  "text": "〜ては・〜ていては",
  "meaning": "Nếu… thì… (dẫn đến kết quả không tốt)",
  "note": "Đưa ra một giả định dẫn đến kết quả không tốt hoặc tiêu cực theo phán đoán của người nói.",
  "level": "N2",
  "grammar": {
   "connection": "A い（→くては）／A な（→では）／V て（→ては・ていては）",
   "examples": [
    {
     "ja": "そんな毎日遊んでばかりいては、試験に絶対合格できない。",
     "vi": "Ngày nào cũng chỉ chơi như thế thì chắc chắn không thể đỗ kỳ thi.",
     "blank": "ては",
     "wrongBlanks": [
      "ても",
      "ながら",
      "ので"
     ]
    },
    {
     "ja": "そんなに甘いものばかり食べていては、体に悪いよ。",
     "vi": "Cứ ăn toàn đồ ngọt như thế thì có hại cho cơ thể đấy.",
     "blank": "ていては",
     "wrongBlanks": [
      "ていても",
      "ていながら",
      "ているので"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù có… thì cũng…",
    "Khỏi phải… cũng xong",
    "Không hẳn là…"
   ],
   "connectionPractice": {
    "base": "寝る",
    "correct": "寝てばかりいては",
    "wrongs": [
     "寝るばかりいては",
     "寝たばかりいては",
     "寝てばかりいても"
    ]
   },
   "usageWrongs": [
    "毎日、運動しては、体にいいよ。",
    "一生懸命勉強しては、合格できた。",
    "早く起きては、元気になりました。"
   ],
   "comparison": {
    "other": "〜ても",
    "correct": "〜ては: nếu cứ… thì dẫn đến kết quả xấu (cảnh báo); 〜ても: dù có… thì (nhượng bộ).",
    "wrongs": [
     "Hai mẫu đều chỉ 「nếu… thì tốt」.",
     "〜ては chỉ nhượng bộ, 〜ても chỉ cảnh báo.",
     "Hai mẫu đều chỉ quá khứ."
    ]
   },
   "similar": [
    "〜ても",
    "〜たら"
   ],
   "showcase": {
    "ja": "そんなに夜更かししていては、体を壊してしまうよ。",
    "vi": "Cứ thức khuya như thế thì sẽ hỏng cả sức khỏe đấy.",
    "form": "ていては"
   }
  }
 },
 {
  "id": "G064",
  "lesson": "Bài 08",
  "text": "〜ということだ・〜とのことだ",
  "legacyText": "〜ということだ・〜とのことだ（nghe nói）",
  "meaning": "Nghe nói…",
  "note": "Diễn tả sự nghe nói lại (伝聞・伝言). Ôn: 〜そうだ、〜らしい cũng là 'nghe nói'.",
  "level": "N2",
  "grammar": {
   "connection": "A い・A な・N・V（普）＋ ということだ・とのことだ",
   "examples": [
    {
     "ja": "彼によると、景気が回復しつつあるとのことです。",
     "vi": "Theo anh ấy, nghe nói kinh tế đang dần hồi phục.",
     "blank": "とのこと",
     "wrongBlanks": [
      "ということ",
      "ばかりのこと",
      "ことのこと"
     ]
    },
    {
     "ja": "天気予報によると、明日は大雪になるとのことです。",
     "vi": "Theo dự báo thời tiết, nghe nói ngày mai sẽ có tuyết lớn.",
     "blank": "とのこと",
     "wrongBlanks": [
      "というわけ",
      "ばかりのこと",
      "ほどのこと"
     ]
    }
   ],
   "meaningWrongs": [
    "Có nghĩa là… (tóm lược)",
    "Không thể không…",
    "Cứ như là…"
   ],
   "connectionPractice": {
    "base": "来る",
    "correct": "来るとのことです",
    "wrongs": [
     "来るかのことです",
     "来るのことです",
     "来るのとのです"
    ]
   },
   "usageWrongs": [
    "私が昨日、食べたということだ。",
    "毎日、勉強したのとのことです。",
    "私は日本人だとのことだ。"
   ],
   "comparison": {
    "other": "〜ということだ",
    "correct": "〜とのことだ: truyền đạt lại lời người khác (thường cấp trên/ khách), cứng; 〜ということだ: nghe nói/ có nghĩa là.",
    "wrongs": [
     "Hai mẫu đều chỉ ý kiến cá nhân.",
     "〜とのことだ chỉ tóm lược, 〜ということだ chỉ nghe nói.",
     "〜とのことだ chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ということだ",
    "〜そうだ"
   ],
   "showcase": {
    "ja": "部長は、会議が来週に延期されるとのことです。",
    "vi": "Trưởng phòng nói rằng cuộc họp sẽ bị hoãn sang tuần sau.",
    "form": "とのこと"
   }
  }
 },
 {
  "id": "G065",
  "lesson": "Bài 08",
  "text": "〜ということだ",
  "legacyText": "〜ということだ（tóm lược）",
  "meaning": "Có nghĩa là… (tóm lược, giải thích lại)",
  "note": "Dùng khi tóm tắt, tóm lược, giải thích, định nghĩa lại những gì đã nói trước đó.",
  "level": "N2",
  "grammar": {
   "connection": "A い・A な・N・V（普）＋ ということだ",
   "examples": [
    {
     "ja": "来週から値上げするということは、今のうちに買ったほうがいいということだ。",
     "vi": "Từ tuần sau sẽ tăng giá, nghĩa là nên mua ngay bây giờ.",
     "blank": "ということだ",
     "wrongBlanks": [
      "のことだ",
      "ばかりだ",
      "わけだ"
     ]
    },
    {
     "ja": "彼が来ないということは、この話を断るということだ。",
     "vi": "Việc anh ấy không đến nghĩa là từ chối chuyện này.",
     "blank": "ということだ",
     "wrongBlanks": [
      "ばかりだ",
      "のことだ",
      "ものだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Nghe nói là…",
    "Chắc chắn không…",
    "Chỉ có… thôi"
   ],
   "connectionPractice": {
    "base": "断る",
    "correct": "断るということだ",
    "wrongs": [
     "断るというのだ",
     "断るということでだ",
     "断ったということのだ"
    ]
   },
   "usageWrongs": [
    "私は日本語を勉強するということだ、毎日遊ぶ。",
    "彼が来ないということだ、うれしい。",
    "昨日は雨だったということだ。"
   ],
   "comparison": {
    "other": "〜というわけだ",
    "correct": "〜ということだ (tóm lược): diễn đạt lại ý đã nói; 〜というわけだ: kết luận hợp lý (thảo nào/ nghĩa là).",
    "wrongs": [
     "Hai mẫu đều chỉ nghe nói lại.",
     "〜ということだ chỉ kết luận suy ra, 〜というわけだ chỉ nghe nói.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜というわけだ",
    "〜ことになる"
   ],
   "showcase": {
    "ja": "連絡がないということは、まだ決まっていないということだ。",
    "vi": "Việc chưa có liên lạc nghĩa là vẫn chưa được quyết định.",
    "form": "ということだ"
   }
  }
 },
 {
  "id": "G066",
  "lesson": "Bài 08",
  "text": "〜といっても",
  "meaning": "Mặc dù nói là… nhưng…",
  "note": "Mặc dù nói là… nhưng thực tế khác với mong đợi.",
  "level": "N2",
  "grammar": {
   "connection": "普通形／N だ ＋ といっても",
   "examples": [
    {
     "ja": "料理の勉強を始めたといっても、まだ３ヶ月にすぎない。",
     "vi": "Nói là đã bắt đầu học nấu ăn nhưng mới chỉ có 3 tháng thôi.",
     "blank": "といっても",
     "wrongBlanks": [
      "とはいえば",
      "というと",
      "としたら"
     ]
    },
    {
     "ja": "日本語が話せるといっても、挨拶ができる程度です。",
     "vi": "Nói là nói được tiếng Nhật nhưng chỉ ở mức chào hỏi.",
     "blank": "といっても",
     "wrongBlanks": [
      "としたら",
      "というと",
      "とはいえば"
     ]
    }
   ],
   "meaningWrongs": [
    "Nếu như… thì…",
    "Nhắc tới N thì…",
    "Chính vì… nên…"
   ],
   "connectionPractice": {
    "base": "上手",
    "correct": "上手だといっても",
    "wrongs": [
     "上手といってもだ",
     "上手でといっても",
     "上手のといっても"
    ]
   },
   "usageWrongs": [
    "彼は日本人だといっても、日本語が上手だ。",
    "お金持ちだといっても、お金がたくさんある。",
    "勉強したといっても、毎日たくさん勉強した。"
   ],
   "comparison": {
    "other": "〜とはいえ",
    "correct": "〜といっても: nói là… nhưng thực tế chỉ ở mức…; 〜とはいえ: dù… nhưng (cứng, văn viết).",
    "wrongs": [
     "Hai mẫu đều chỉ giả định.",
     "〜といっても chỉ văn viết, 〜とはいえ chỉ văn nói.",
     "Hai mẫu chỉ dùng cho tương lai."
    ]
   },
   "similar": [
    "〜とはいえ",
    "〜けれども"
   ],
   "showcase": {
    "ja": "日本に住んでいたといっても、ほんの半年だけです。",
    "vi": "Nói là đã sống ở Nhật nhưng chỉ có nửa năm thôi.",
    "form": "といっても"
   }
  }
 },
 {
  "id": "G067",
  "lesson": "Bài 08",
  "text": "〜とか・〜とかで",
  "meaning": "Nghe đâu…/ Hình như là…",
  "note": "Giống 〜みたい nhưng mơ hồ hơn 「そうだ・らしい」, muốn che nguồn thông tin. Dùng trong văn nói.",
  "level": "N2",
  "grammar": {
   "connection": "V（普）／A い／A な（だ）／N（だ）＋ とか・とかで",
   "examples": [
    {
     "ja": "今夜の花火大会は、雨で中止だとか。",
     "vi": "Nghe đâu pháo hoa tối nay bị hủy vì mưa.",
     "blank": "とか",
     "wrongBlanks": [
      "かも",
      "とも",
      "ばかり"
     ]
    },
    {
     "ja": "田中さんは来月、転勤するとか。",
     "vi": "Nghe đâu anh Tanaka tháng sau chuyển công tác.",
     "blank": "とか",
     "wrongBlanks": [
      "かも",
      "ばかり",
      "きり"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù… thì cũng…",
    "Một khi đã… thì…",
    "Hơn nữa…"
   ],
   "connectionPractice": {
    "base": "休み",
    "correct": "休みだとか",
    "wrongs": [
     "休みだのとか",
     "休みのとか",
     "休みなとか"
    ]
   },
   "usageWrongs": [
    "私は昨日、映画を見たとか。",
    "彼は毎日走っているとか、昨日見た。",
    "明日は日曜日だとか、私は知っている。"
   ],
   "comparison": {
    "other": "〜そうだ",
    "correct": "〜とか: nghe nói nhưng không chắc, mơ hồ, văn nói; 〜そうだ: truyền đạt tin nghe được, rõ ràng hơn.",
    "wrongs": [
     "Hai mẫu đều chắc chắn 100%.",
     "〜とか chỉ tin tức chắc chắn, 〜そうだ chỉ thông tin mơ hồ.",
     "〜そうだ chỉ dùng cho người nói."
    ]
   },
   "similar": [
    "〜そうだ",
    "〜らしい"
   ],
   "showcase": {
    "ja": "駅前に新しいスーパーができるとか。",
    "vi": "Nghe đâu trước ga sắp mở một siêu thị mới.",
    "form": "とか"
   }
  }
 },
 {
  "id": "G068",
  "lesson": "Bài 08",
  "text": "〜とは",
  "meaning": "Thì thật là… (ngạc nhiên)",
  "note": "Diễn tả cảm xúc ngạc nhiên khi nghe/ thấy điều gì đó. Vế trước: điều vừa biết; vế sau: cảm xúc bất ngờ. Ngoài ra 「とは」 còn dùng khi định nghĩa một từ.",
  "level": "N2",
  "grammar": {
   "connection": "普通形 ＋ とは",
   "examples": [
    {
     "ja": "まさか彼が犯人だったとは…夢にも思わなかった。",
     "vi": "Không ngờ anh ta lại là thủ phạm… tôi nằm mơ cũng không nghĩ tới.",
     "blank": "とは",
     "wrongBlanks": [
      "ことは",
      "ものは",
      "ことが"
     ]
    },
    {
     "ja": "こんなに早く完成するとは、思わなかった。",
     "vi": "Tôi không ngờ nó hoàn thành nhanh đến vậy.",
     "blank": "とは",
     "wrongBlanks": [
      "ことは",
      "ものは",
      "ことが"
     ]
    }
   ],
   "meaningWrongs": [
    "Nghe nói là…",
    "Nếu như… thì…",
    "Không cần phải…"
   ],
   "connectionPractice": {
    "base": "来た",
    "correct": "来たとは",
    "wrongs": [
     "来たのとは",
     "来たことをとは",
     "来たとはは"
    ]
   },
   "usageWrongs": [
    "私は日本人とは、毎日走っている。",
    "明日は雨とは、傘を持ったほうがいい。",
    "昨日、友達に会ったとは、遊びに行った。"
   ],
   "comparison": {
    "other": "〜なんて",
    "correct": "〜とは: bất ngờ trước sự thật (cứng hơn); 〜なんて: bất ngờ, thân mật, văn nói.",
    "wrongs": [
     "Hai mẫu đều chỉ 「nghe nói」.",
     "〜とは chỉ văn nói, 〜なんて chỉ văn viết.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜なんて",
    "〜とは思わなかった"
   ],
   "showcase": {
    "ja": "あの優しい彼が、そんなことを言うとは。",
    "vi": "Không ngờ người hiền lành như anh ấy lại nói điều như thế.",
    "form": "とは"
   }
  }
 },
 {
  "id": "G069",
  "lesson": "Bài 09",
  "text": "〜とはいえ",
  "meaning": "Mặc dù nói là… nhưng… (cứng hơn 〜といっても)",
  "note": "「しかし、だとしても」. Thừa nhận A nhưng phản bác bằng B. Ôn: 〜といえば、〜かといえば、〜と言っても.",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な（だ）／N（だ）＋ とはいえ",
   "examples": [
    {
     "ja": "12月に入ったとはいえ、まだ年末という気がしない。",
     "vi": "Dù đã bước sang tháng 12 nhưng vẫn chưa có cảm giác là cuối năm.",
     "blank": "とはいえ",
     "wrongBlanks": [
      "といえば",
      "というと",
      "としたら"
     ]
    },
    {
     "ja": "春とはいえ、まだ朝晩は寒い。",
     "vi": "Tuy là mùa xuân nhưng sáng tối vẫn lạnh.",
     "blank": "とはいえ",
     "wrongBlanks": [
      "といえば",
      "としたら",
      "というと"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhắc tới N thì…",
    "Giả sử như…",
    "Không chỉ… mà còn…"
   ],
   "connectionPractice": {
    "base": "休日",
    "correct": "休日とはいえ",
    "wrongs": [
     "休日なとはいえ",
     "休日のとはいえ",
     "休日でとはいえ"
    ]
   },
   "usageWrongs": [
    "彼は子どもとはいえ、大人だ。",
    "昨日は雨とはいえ、とても良い天気だった。",
    "彼は毎日走るとはいえ、運動が大好きだ。"
   ],
   "comparison": {
    "other": "〜といっても",
    "correct": "〜とはいえ: văn viết, cứng, thừa nhận A nhưng B ngược lại; 〜といっても: nói là… nhưng (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜とはいえ chỉ văn nói, 〜といっても chỉ văn viết.",
     "Hai mẫu chỉ khác nhau ở thì."
    ]
   },
   "similar": [
    "〜といっても",
    "〜ものの"
   ],
   "showcase": {
    "ja": "春とはいえ、夜はまだ上着が必要だ。",
    "vi": "Tuy đã là mùa xuân nhưng buổi tối vẫn cần mặc áo khoác.",
    "form": "とはいえ"
   }
  }
 },
 {
  "id": "G070",
  "lesson": "Bài 09",
  "text": "〜ないことには",
  "meaning": "Nếu không… thì không thể…/ Nếu chưa… thì…",
  "note": "Nếu không đạt được điều kiện A thì không thể thực hiện được B (cách nói tiêu cực). ＝V てからでないと nhưng nhẹ nhàng hơn (V てからでないと nghiêm túc, trang trọng hơn).",
  "level": "N2",
  "grammar": {
   "connection": "V ない／A くない／N・A な ではない ＋ ことには",
   "examples": [
    {
     "ja": "詳しい調査をしないことには、対策を立てられない。",
     "vi": "Nếu không điều tra kỹ thì không thể lập đối sách.",
     "blank": "ないことには",
     "wrongBlanks": [
      "たことには",
      "ばかりには",
      "いるだけには"
     ]
    },
    {
     "ja": "実際に試してみないことには、効果はわからない。",
     "vi": "Nếu không thử thực tế thì không biết hiệu quả.",
     "blank": "ないことには",
     "wrongBlanks": [
      "たことには",
      "ばかりには",
      "ずには"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ vì… nên mới…",
    "Cho dù… thì cũng…",
    "Khỏi phải làm… cũng xong"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行かないことには",
    "wrongs": [
     "行くないことには",
     "行かなくことには",
     "行かんことには"
    ]
   },
   "usageWrongs": [
    "彼が来ないことには、パーティーは始められた。",
    "勉強しないことには、試験に合格できる。",
    "練習しないことには、上手になる。"
   ],
   "comparison": {
    "other": "〜てからでないと",
    "correct": "〜ないことには: nếu không có A thì B không thể (tiêu cực, nhẹ); 〜てからでないと: chưa làm A thì không làm được B (trình tự, trang trọng).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ないことには chỉ quá khứ, 〜てからでないと chỉ tương lai.",
     "Hai mẫu đều chỉ nghĩa 「cho dù」."
    ]
   },
   "similar": [
    "〜てからでないと",
    "〜なければ"
   ],
   "showcase": {
    "ja": "実際に現場を見ないことには、判断のしようがない。",
    "vi": "Nếu không tận mắt xem hiện trường thì không có cách nào để phán đoán.",
    "form": "ないことには"
   }
  }
 },
 {
  "id": "G071",
  "lesson": "Bài 09",
  "text": "〜ないですむ・〜ずにすむ",
  "meaning": "Khỏi phải làm…/ Không cần… cũng xong",
  "note": "しなくてもいい／なくても問題ない. Giống 「しなくてもいいです」 nhưng thể hiện cảm xúc an tâm của người nói.",
  "level": "N2",
  "grammar": {
   "connection": "V ない ＋ で済む／V ない（ず）＋ に済む",
   "examples": [
    {
     "ja": "今年の夏は涼しかったので、エアコンをあまり使わずに済んだ。",
     "vi": "Mùa hè năm nay mát nên tôi không phải dùng điều hòa nhiều.",
     "blank": "ずに済んだ",
     "wrongBlanks": [
      "ずにはいられなかった",
      "ざるを得なかった",
      "ないわけだ"
     ]
    },
    {
     "ja": "友達に借りることができたので、新しい本を買わずに済んだ。",
     "vi": "Vì mượn được của bạn nên tôi không phải mua sách mới.",
     "blank": "ずに済んだ",
     "wrongBlanks": [
      "ずにはいられなかった",
      "ざるを得なかった",
      "ないことはなかった"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể không làm…",
    "Chỉ cần làm… là xong",
    "Chưa chắc là…"
   ],
   "connectionPractice": {
    "base": "使う",
    "correct": "使わずに済む",
    "wrongs": [
     "使うずに済む",
     "使いずに済む",
     "使ってずに済む"
    ]
   },
   "usageWrongs": [
    "彼は毎日、勉強せずに済んだ、合格した。",
    "私は昨日、早く寝ずに済んだ、疲れた。",
    "宿題をしないで済んだ、先生に怒られた。"
   ],
   "comparison": {
    "other": "〜なくてもいい",
    "correct": "〜ずに済む: khỏi phải làm (nhẹ nhõm vì tránh được); 〜なくてもいい: không cần làm (thông thường).",
    "wrongs": [
     "〜ずに済む chỉ nghĩa vụ, 〜なくてもいい chỉ sự nhẹ nhõm.",
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜なくてもいい chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜なくてもいい",
    "〜ないで済む"
   ],
   "showcase": {
    "ja": "早めに家を出たので、満員電車に乗らずに済んだ。",
    "vi": "Vì ra khỏi nhà sớm nên tôi không phải đi tàu điện đông nghẹt.",
    "form": "ずに済んだ"
   }
  }
 },
 {
  "id": "G072",
  "lesson": "Bài 09",
  "text": "〜ないでもない・〜なくもない",
  "meaning": "Không phải là không…",
  "note": "Không hẳn là không thực hiện được, đôi khi cũng làm. Dùng trong nhận xét cá nhân, văn nói; giữa câu thường có が、けど.",
  "level": "N2",
  "grammar": {
   "connection": "V ない ＋ でもない／V ない（→なくもない）／N がない ＋ でもない",
   "examples": [
    {
     "ja": "解決法がないでもない。",
     "vi": "Cũng không phải là không có cách giải quyết.",
     "blank": "でもない",
     "wrongBlanks": [
      "わけがない",
      "ことはない",
      "ものではない"
     ]
    },
    {
     "ja": "彼の気持ちがわからなくもない。",
     "vi": "Không phải là tôi không hiểu cảm giác của anh ấy.",
     "blank": "なくもない",
     "wrongBlanks": [
      "わけがない",
      "ことはない",
      "ものではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc chắn không…",
    "Không cần phải…",
    "Tuyệt đối không…"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行かないでもない",
    "wrongs": [
     "行くないでもない",
     "行かなくでもない",
     "行ったないでもない"
    ]
   },
   "usageWrongs": [
    "私は魚を食べないでもないので、毎日食べている。",
    "彼は彼女が好きでもない、愛している。",
    "明日は雨が降らないでもない、傘は要らない。"
   ],
   "comparison": {
    "other": "〜ことはない",
    "correct": "〜ないでもない: 「không phải là không」 (khẳng định nhẹ); 〜ことはない: 「không cần phải」.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜ないでもない chỉ nghĩa vụ, 〜ことはない chỉ phủ định.",
     "Hai mẫu đều chỉ khẳng định mạnh."
    ]
   },
   "similar": [
    "〜わけではない",
    "〜こともない"
   ],
   "showcase": {
    "ja": "その提案に賛成できなくもないが、少し不安だ。",
    "vi": "Không phải là tôi không thể đồng ý với đề xuất đó, nhưng vẫn hơi lo.",
    "form": "なくもない"
   }
  }
 },
 {
  "id": "G073",
  "lesson": "Bài 09",
  "text": "〜ながら（も）",
  "meaning": "Mặc dù… nhưng…",
  "note": "＝〜のに／〜けれども. Khác với điều dự đoán, thực tế là… Cụm hay gặp: 残念ながら、しかしながら、知りながら、狭いながら、V ておきながら.",
  "level": "N2",
  "grammar": {
   "connection": "V ます／A い／A な（であり）／N（であり）＋ ながら（も）",
   "examples": [
    {
     "ja": "12時に会う約束をしておきながら、田中さんは来なかった。",
     "vi": "Đã hẹn gặp lúc 12 giờ vậy mà anh Tanaka lại không đến.",
     "blank": "ながら",
     "wrongBlanks": [
      "ばかり",
      "ものの",
      "ところ"
     ]
    },
    {
     "ja": "残念ながら、今回は不合格でした。",
     "vi": "Rất tiếc, lần này bạn đã không đỗ.",
     "blank": "ながら",
     "wrongBlanks": [
      "ばかり",
      "ものの",
      "ところ"
     ]
    }
   ],
   "meaningWrongs": [
    "Cùng lúc làm hai việc",
    "Chỉ vì… nên…",
    "Một khi đã… thì…"
   ],
   "connectionPractice": {
    "base": "知る",
    "correct": "知りながら",
    "wrongs": [
     "知るながら",
     "知ってながら",
     "知らながら"
    ]
   },
   "usageWrongs": [
    "私は音楽を聞きながらも、日本語を話せない。",
    "彼は毎日、勉強しながら、日本語が上手になった。",
    "ご飯を食べながらも、本を読みながらも。"
   ],
   "comparison": {
    "other": "〜ものの",
    "correct": "〜ながら(も): mặc dù… (cùng một chủ thể, trạng thái/ hành động song song); 〜ものの: tuy… nhưng (kết quả ngược kỳ vọng).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ながら chỉ nguyên nhân xấu, 〜ものの chỉ nguyên nhân tốt.",
     "〜ものの chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ものの",
    "〜にもかかわらず",
    "〜のに"
   ],
   "showcase": {
    "ja": "彼は事情を知っていながら、何も言わなかった。",
    "vi": "Anh ấy biết rõ tình hình vậy mà không nói gì cả.",
    "form": "ながら"
   }
  }
 },
 {
  "id": "G074",
  "lesson": "Bài 09",
  "text": "〜に際して・〜にあたって",
  "meaning": "Khi…/ Vào lúc…/ Nhân dịp…",
  "note": "「これから〜する時に」: thời điểm làm hành động, chuẩn bị cho việc trong tương lai. Dùng trong giải thích, hướng dẫn, trường hợp lịch sự; cuối câu thường có ください、お願いします.",
  "level": "N2",
  "grammar": {
   "connection": "N／V る ＋ に際して・にあたって",
   "examples": [
    {
     "ja": "受験に際して、必ず受験票を持参してください。",
     "vi": "Khi dự thi, nhất định hãy mang theo phiếu dự thi.",
     "blank": "に際して",
     "wrongBlanks": [
      "に対して",
      "にとって",
      "に関して"
     ]
    },
    {
     "ja": "入学に際して、必要な書類を提出してください。",
     "vi": "Khi nhập học, hãy nộp các giấy tờ cần thiết.",
     "blank": "に際して",
     "wrongBlanks": [
      "に対して",
      "にとって",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Liên quan đến N",
    "Vì N mà dẫn đến kết quả xấu"
   ],
   "connectionPractice": {
    "base": "契約",
    "correct": "契約に際して",
    "wrongs": [
     "契約をに際して",
     "契約のに際して",
     "契約でに際して"
    ]
   },
   "usageWrongs": [
    "昨日、食事に際して、友達に会った。",
    "私は毎日、仕事に際して、うれしい。",
    "彼は旅行に際して、戻ってきた。"
   ],
   "comparison": {
    "other": "〜にあたって",
    "correct": "〜に際して: khi bắt đầu một việc quan trọng, dịp đặc biệt (cứng); 〜にあたって: tương tự, hơi nhấn mạnh chuẩn bị.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜に際して chỉ nguyên nhân, 〜にあたって chỉ kết quả.",
     "〜にあたって chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜にあたって",
    "〜る上で"
   ],
   "showcase": {
    "ja": "海外へ出発するに際して、保険に加入した。",
    "vi": "Khi lên đường ra nước ngoài, tôi đã tham gia bảo hiểm.",
    "form": "に際して"
   }
  }
 },
 {
  "id": "G075",
  "lesson": "Bài 09",
  "text": "〜に応じて",
  "meaning": "Ứng với…/ Tùy theo…",
  "note": "によって色々. Ứng với A thì B thay đổi theo cho phù hợp, B không cố định ở một mức.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に応じ（て）",
   "examples": [
    {
     "ja": "生物は環境に応じて、その体を変化させてきた。",
     "vi": "Sinh vật đã thay đổi cơ thể mình cho phù hợp với môi trường.",
     "blank": "に応じて",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "収入に応じて、税金の額が決まる。",
     "vi": "Số thuế được quyết định tùy theo thu nhập.",
     "blank": "に応じて",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Dù N thế nào thì cũng…",
    "Tùy theo N mà quyết định"
   ],
   "connectionPractice": {
    "base": "状況",
    "correct": "状況に応じて",
    "wrongs": [
     "状況をに応じて",
     "状況でに応じて",
     "状況のに応じて"
    ]
   },
   "usageWrongs": [
    "彼は私に応じて、日本語を教えてくれた。",
    "昨日、雨に応じて、傘を使った。",
    "友達に応じて、遊びに行きました。"
   ],
   "comparison": {
    "other": "〜によって",
    "correct": "〜に応じて: thay đổi cho phù hợp với N (chủ động điều chỉnh); 〜によって: tùy từng N mà khác nhau (chỉ sự khác biệt).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜に応じて chỉ người làm, 〜によって chỉ phương tiện.",
     "Hai mẫu đều chỉ chiều xấu."
    ]
   },
   "similar": [
    "〜によって",
    "〜に合わせて"
   ],
   "showcase": {
    "ja": "年齢に応じて、運動の内容を変えたほうがいい。",
    "vi": "Nên thay đổi nội dung vận động cho phù hợp với độ tuổi.",
    "form": "に応じて"
   }
  }
 },
 {
  "id": "G076",
  "lesson": "Bài 10",
  "text": "〜にかかわらず",
  "meaning": "Bất kể là…",
  "note": "Không liên quan đến sự khác biệt đó. にかかわらず＝にかかわらない: không liên quan.",
  "level": "N2",
  "grammar": {
   "connection": "V る・V ない／N ＋ にかかわらず",
   "examples": [
    {
     "ja": "性別に関わらず、優れた人材を確保したい。",
     "vi": "Bất kể giới tính, chúng tôi muốn tuyển được nhân tài xuất sắc.",
     "blank": "関わらず",
     "wrongBlanks": [
      "対して",
      "とって",
      "よって"
     ]
    },
    {
     "ja": "天候にかかわらず、試合は行われる。",
     "vi": "Bất kể thời tiết, trận đấu vẫn diễn ra.",
     "blank": "にかかわらず",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に限って"
     ]
    }
   ],
   "meaningWrongs": [
    "Tùy theo N mà thay đổi",
    "Liên quan đến N",
    "Chỉ riêng N"
   ],
   "connectionPractice": {
    "base": "年齢",
    "correct": "年齢にかかわらず",
    "wrongs": [
     "年齢をにかかわらず",
     "年齢でにかかわらず",
     "年齢のにかかわらず"
    ]
   },
   "usageWrongs": [
    "彼は雨にかかわらず、傘を使った。",
    "私は昨日にかかわらず、友達に会った。",
    "暑いにかかわらず、エアコンをつけた。"
   ],
   "comparison": {
    "other": "〜を問わず",
    "correct": "〜にかかわらず: bất kể (đi được với V る/ない, cặp đối lập); 〜を問わず: bất kể (đi với danh từ có yếu tố đối lập).",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「tùy theo」.",
     "〜にかかわらず chỉ dùng với danh từ, 〜を問わず chỉ dùng với động từ.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜を問わず",
    "〜にもかかわらず"
   ],
   "showcase": {
    "ja": "天候にかかわらず、イベントは予定どおり行われる。",
    "vi": "Bất kể thời tiết, sự kiện vẫn được tổ chức như dự định.",
    "form": "にかかわらず"
   }
  }
 },
 {
  "id": "G077",
  "lesson": "Bài 10",
  "text": "〜にもかかわらず",
  "meaning": "Cho dù là… nhưng… (trái với dự đoán)",
  "note": "予想と違うことが起きた. Bằng với のに.",
  "level": "N2",
  "grammar": {
   "connection": "V／A い（普）／A な である／N である ＋ にもかかわらず",
   "examples": [
    {
     "ja": "トムさんは10年以上、日本に住んでいるにもかかわらず、全く日本語が話せない。",
     "vi": "Dù sống ở Nhật hơn 10 năm nhưng Tom hoàn toàn không nói được tiếng Nhật.",
     "blank": "にもかかわらず",
     "wrongBlanks": [
      "にかかわらず",
      "を問わず",
      "に限らず"
     ]
    },
    {
     "ja": "雨にもかかわらず、多くの人が集まった。",
     "vi": "Dù trời mưa, rất nhiều người đã tụ họp.",
     "blank": "にもかかわらず",
     "wrongBlanks": [
      "にかかわらず",
      "を問わず",
      "に限らず"
     ]
    }
   ],
   "meaningWrongs": [
    "Bất kể là… (không liên quan)",
    "Tùy theo N",
    "Chính vì… nên…"
   ],
   "connectionPractice": {
    "base": "忙しい",
    "correct": "忙しいにもかかわらず",
    "wrongs": [
     "忙しいなにもかかわらず",
     "忙しくにもかかわらず",
     "忙しいだにもかかわらず"
    ]
   },
   "usageWrongs": [
    "彼は健康であるにもかかわらず、病院に行かなかった。",
    "雨が降ったにもかかわらず、傘を持たずに出かけた。",
    "彼は一生懸命勉強したにもかかわらず、合格した。"
   ],
   "comparison": {
    "other": "〜にかかわらず",
    "correct": "〜にもかかわらず: 「mặc dù」 (trái với dự đoán); 〜にかかわらず: 「bất kể」 (không liên quan).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜にもかかわらず chỉ bất kể, 〜にかかわらず chỉ mặc dù.",
     "Hai mẫu đều chỉ nguyên nhân."
    ]
   },
   "similar": [
    "〜にかかわらず",
    "〜のに",
    "〜ながら"
   ],
   "showcase": {
    "ja": "忠告されたにもかかわらず、彼は無理を続けた。",
    "vi": "Dù đã được khuyên nhưng anh ấy vẫn tiếp tục cố quá sức.",
    "form": "にもかかわらず"
   }
  }
 },
 {
  "id": "G078",
  "lesson": "Bài 10",
  "text": "〜に限る①",
  "legacyText": "〜に限る（không gì bằng）",
  "meaning": "…là tốt nhất, không gì bằng",
  "note": "Cái gì đó là tốt nhất, chẳng có gì bằng.",
  "level": "N2",
  "grammar": {
   "connection": "V る・V ない／A い のに／A な のに／N ＋ に限る",
   "examples": [
    {
     "ja": "疲れた時は寝るに限ります。",
     "vi": "Khi mệt thì không gì bằng đi ngủ.",
     "blank": "に限ります",
     "wrongBlanks": [
      "にすぎません",
      "に違いありません",
      "に欠かせません"
     ]
    },
    {
     "ja": "暑い日は、冷たいビールに限る。",
     "vi": "Ngày nóng thì không gì bằng bia lạnh.",
     "blank": "に限る",
     "wrongBlanks": [
      "にすぎない",
      "に違いない",
      "に欠かせない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ giới hạn cho đối tượng N",
    "Chỉ riêng vào lúc… thì…",
    "Không thể thiếu N"
   ],
   "connectionPractice": {
    "base": "飲む",
    "correct": "飲むに限る",
    "wrongs": [
     "飲んだに限る",
     "飲みに限る",
     "飲むのが限る"
    ]
   },
   "usageWrongs": [
    "彼は日曜日に限る、会社に行った。",
    "私は疲れた時に限る、寝る。",
    "おいしいに限る、全部食べた。"
   ],
   "comparison": {
    "other": "〜が一番だ",
    "correct": "〜に限る: nhấn mạnh 「không gì bằng」 (ý kiến chủ quan); 〜が一番だ: 「N là nhất」 (so sánh thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜に限る chỉ nhận xét khách quan, 〜が一番だ chỉ ý kiến chủ quan.",
     "Hai mẫu đều chỉ giới hạn đối tượng."
    ]
   },
   "similar": [
    "〜が一番だ",
    "〜ほうがいい"
   ],
   "showcase": {
    "ja": "風邪を引いたときは、ゆっくり休むに限る。",
    "vi": "Khi bị cảm thì không gì bằng nghỉ ngơi thật kỹ.",
    "form": "に限る"
   }
  }
 },
 {
  "id": "G079",
  "lesson": "Bài 10",
  "text": "〜に限る②",
  "legacyText": "〜に限る（chỉ giới hạn）",
  "meaning": "Chỉ…/ Chỉ riêng… (giới hạn đối tượng)",
  "note": "Diễn tả sự giới hạn hoặc chỉ dành đặc biệt cho đối tượng nào đó.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に限る・に限り",
   "examples": [
    {
     "ja": "参加者は女性に限る。",
     "vi": "Người tham gia chỉ giới hạn là nữ giới.",
     "blank": "に限る",
     "wrongBlanks": [
      "に過ぎない",
      "に違いない",
      "に欠かせない"
     ]
    },
    {
     "ja": "この割引は、会員に限り利用できます。",
     "vi": "Ưu đãi này chỉ dành cho hội viên.",
     "blank": "に限り",
     "wrongBlanks": [
      "に過ぎず",
      "に違いなく",
      "に欠かさず"
     ]
    }
   ],
   "meaningWrongs": [
    "Không gì bằng làm V",
    "Chỉ vào đúng lúc… thì xảy ra điều xấu",
    "Không thể thiếu N"
   ],
   "connectionPractice": {
    "base": "女性",
    "correct": "女性に限る",
    "wrongs": [
     "女性のに限る",
     "女性でに限る",
     "女性はに限る"
    ]
   },
   "usageWrongs": [
    "明日の会議に限る、雨が降った。",
    "私は毎日に限る、運動している。",
    "彼は日本語に限る、すばらしい。"
   ],
   "comparison": {
    "other": "〜のみ",
    "correct": "〜に限る: giới hạn đối tượng/ điều kiện (thường trong quy định); 〜のみ: 「chỉ」 (văn viết).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜に限る chỉ nghĩa 「nhất là」, 〜のみ chỉ nghĩa 「giới hạn」.",
     "〜のみ chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜のみ",
    "〜に限り"
   ],
   "showcase": {
    "ja": "この割引は、先着十名様に限ります。",
    "vi": "Ưu đãi này chỉ áp dụng cho mười khách đến trước.",
    "form": "に限ります"
   }
  }
 },
 {
  "id": "G080",
  "lesson": "Bài 10",
  "text": "〜に限って",
  "meaning": "Chỉ đúng vào lúc… (thường xảy ra chuyện không hay)/ Chỉ riêng (ai đó)…",
  "note": "Chỉ đúng vào lúc như thế hoặc chỉ riêng với người đó thì…",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に限って",
   "examples": [
    {
     "ja": "傘を持っていない日に限って、雨が降る。",
     "vi": "Cứ đúng ngày không mang ô là trời lại mưa.",
     "blank": "に限って",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "忙しい日に限って、お客さんがたくさん来る。",
     "vi": "Cứ đúng ngày bận là khách lại đến đông.",
     "blank": "に限って",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Không gì bằng N",
    "Chỉ giới hạn cho N",
    "Bất kể N"
   ],
   "connectionPractice": {
    "base": "今日",
    "correct": "今日に限って",
    "wrongs": [
     "今日のに限って",
     "今日でに限って",
     "今日をに限って"
    ]
   },
   "usageWrongs": [
    "彼に限って、とても優しいので、みんなに好かれている。",
    "うちの子に限って、試験に合格してうれしい。",
    "約束した日に限って、天気が良かったので出かけられた。"
   ],
   "comparison": {
    "other": "〜に限る",
    "correct": "〜に限って: đúng vào lúc/ riêng với N thì (hay xảy ra điều không may); 〜に限る: không gì bằng/ chỉ giới hạn.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜に限って chỉ lời khuyên, 〜に限る chỉ chuyện xấu.",
     "Hai mẫu đều chỉ giả định."
    ]
   },
   "similar": [
    "〜に限る",
    "〜に限らず"
   ],
   "showcase": {
    "ja": "急いでいるときに限って、電車が遅れる。",
    "vi": "Cứ đúng lúc đang vội là tàu lại trễ.",
    "form": "に限って"
   }
  }
 },
 {
  "id": "G081",
  "lesson": "Bài 10",
  "text": "〜ばかりに",
  "meaning": "Chỉ vì…",
  "note": "Ôn: N ばかり, V てばかりいる, V るばかりだ, V たばかり. ≒せいで: nguyên nhân xấu dẫn đến kết quả xấu. Từ cứng; khi dùng với người thì là người không thân.",
  "level": "N2",
  "grammar": {
   "connection": "V（普）／A い（普）／A な・である／N（である）＋ ばかりに",
   "examples": [
    {
     "ja": "窓を開けたまま寝てしまったばかりに、風邪を引いてしまった。",
     "vi": "Chỉ vì lỡ ngủ quên khi để cửa sổ mở nên tôi bị cảm.",
     "blank": "ばかりに",
     "wrongBlanks": [
      "おかげで",
      "ものの",
      "ところで"
     ]
    },
    {
     "ja": "お金がないばかりに、大学に行けなかった。",
     "vi": "Chỉ vì không có tiền mà tôi đã không thể học đại học.",
     "blank": "ばかりに",
     "wrongBlanks": [
      "おかげで",
      "ものの",
      "ところで"
     ]
    }
   ],
   "meaningWrongs": [
    "Đúng như kỳ vọng nên…",
    "Chỉ riêng vào lúc… thì…",
    "Mặc dù… nhưng…"
   ],
   "connectionPractice": {
    "base": "遅刻した",
    "correct": "遅刻したばかりに",
    "wrongs": [
     "遅刻したのばかりに",
     "遅刻したにばかりに",
     "遅刻したことばかりに"
    ]
   },
   "usageWrongs": [
    "勉強したばかりに、試験に合格できた。",
    "彼女は優しいばかりに、みんなに好かれている。",
    "運動したばかりに、健康になった。"
   ],
   "comparison": {
    "other": "〜せいで",
    "correct": "〜ばかりに: chỉ vì một lý do nhỏ mà dẫn tới kết quả xấu (hối tiếc); 〜せいで: vì… nên (đổ lỗi, thông thường).",
    "wrongs": [
     "Hai mẫu đều chỉ kết quả tốt.",
     "〜ばかりに chỉ nguyên nhân tích cực, 〜せいで chỉ kết quả tốt.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜せいで",
    "〜だけに",
    "〜ために"
   ],
   "showcase": {
    "ja": "確認を怠ったばかりに、大きなミスにつながってしまった。",
    "vi": "Chỉ vì lơ là việc xác nhận mà dẫn đến sai sót lớn.",
    "form": "ばかりに"
   }
  }
 },
 {
  "id": "G082",
  "lesson": "Bài 10",
  "text": "〜にしても",
  "meaning": "Cho dù… (thì cũng…)",
  "note": "「〜だとしても」. Còn hơn cả những gì đã dự đoán.",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な・N（普）（である）＋ にしても",
   "examples": [
    {
     "ja": "日本人にしても、敬語は難しい。",
     "vi": "Ngay cả người Nhật thì kính ngữ cũng khó.",
     "blank": "にしても",
     "wrongBlanks": [
      "にとっても",
      "に対しても",
      "として"
     ]
    },
    {
     "ja": "忙しいにしても、連絡くらいはできるはずだ。",
     "vi": "Dù có bận thì chắc cũng liên lạc được chứ.",
     "blank": "にしても",
     "wrongBlanks": [
      "にとっても",
      "に対しても",
      "としても"
     ]
    }
   ],
   "meaningWrongs": [
    "Bất kể… thì cũng…",
    "Đối với N thì cũng…",
    "Với tư cách N"
   ],
   "connectionPractice": {
    "base": "子ども",
    "correct": "子どもにしても",
    "wrongs": [
     "子どもでにしても",
     "子どもなにしても",
     "子どもがにしても"
    ]
   },
   "usageWrongs": [
    "彼が日本人にしても、日本語が上手だった。",
    "雨にしても、傘を使わなかった。",
    "彼は疲れたにしても、すぐ寝た。"
   ],
   "comparison": {
    "other": "〜にしろ",
    "correct": "〜にしても: dù là… thì cũng (nhượng bộ, đi với phán đoán); 〜にしろ: tương tự nhưng cứng hơn.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜にしても chỉ chiều tích cực, 〜にしろ chỉ chiều tiêu cực.",
     "〜にしろ chỉ dùng cho danh từ."
    ]
   },
   "similar": [
    "〜にしろ",
    "〜にせよ"
   ],
   "showcase": {
    "ja": "忙しいにしても、返事くらいはできるだろう。",
    "vi": "Dù có bận thì cũng trả lời được chứ.",
    "form": "にしても"
   }
  }
 },
 {
  "id": "G083",
  "lesson": "Bài 10",
  "text": "〜につれ（て）",
  "meaning": "Cùng với… (A thay đổi thì B cũng thay đổi theo)",
  "note": "A につれて B: A thay đổi cùng lúc thì B cũng thay đổi. Giống に従って nhưng mang tính văn viết hơn. Hay đi với 成長、時間が経つ、増える、〜ていく、〜てくる.",
  "level": "N2",
  "grammar": {
   "connection": "V る／N する ＋ につれ（て）",
   "examples": [
    {
     "ja": "年を取るにつれて、経験も豊富になります。",
     "vi": "Cùng với việc lớn tuổi, kinh nghiệm cũng phong phú hơn.",
     "blank": "につれて",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "年を取るにつれて、体力が落ちてきた。",
     "vi": "Cùng với tuổi tác, thể lực cũng giảm dần.",
     "blank": "につれて",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に限って"
     ]
    }
   ],
   "meaningWrongs": [
    "Bất kể… thì cũng…",
    "Chỉ riêng N thì…",
    "Đối với N thì…"
   ],
   "connectionPractice": {
    "base": "成長する",
    "correct": "成長するにつれて",
    "wrongs": [
     "成長したにつれて",
     "成長してにつれて",
     "成長しにつれて"
    ]
   },
   "usageWrongs": [
    "彼は日本語を話すにつれて、毎日食べた。",
    "私は寝るにつれて、疲れてきた。",
    "昨日は雨が降るにつれて、傘を持って出かけた。"
   ],
   "comparison": {
    "other": "〜とともに",
    "correct": "〜につれて: A thay đổi dần dần thì B cũng thay đổi theo; 〜とともに: cùng với/ đồng thời (kể cả danh từ).",
    "wrongs": [
     "〜につれて chỉ cùng một lúc, 〜とともに chỉ thay đổi dần dần.",
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜とともに chỉ dùng cho động từ."
    ]
   },
   "similar": [
    "〜とともに",
    "〜にしたがって"
   ],
   "showcase": {
    "ja": "経験を積むにつれて、仕事が楽しくなってきた。",
    "vi": "Càng tích lũy kinh nghiệm, tôi càng thấy công việc thú vị hơn.",
    "form": "につれて"
   }
  }
 },
 {
  "id": "G084",
  "lesson": "Bài 10",
  "text": "〜に上る・〜に達する",
  "meaning": "Lên đến…",
  "note": "Nhấn mạnh mức độ, số lượng của sự vật, sự việc. Từ cứng (văn viết).",
  "level": "N2",
  "grammar": {
   "connection": "N（chỉ số lượng）＋ に上る・に達する",
   "examples": [
    {
     "ja": "損害額は合計で約3600万円に上る。",
     "vi": "Tổng thiệt hại lên đến khoảng 36 triệu yên.",
     "blank": "に上る",
     "wrongBlanks": [
      "に限る",
      "にすぎない",
      "に違いない"
     ]
    },
    {
     "ja": "参加者は全体で約五千人に上った。",
     "vi": "Số người tham dự tổng cộng lên tới khoảng năm nghìn người.",
     "blank": "に上った",
     "wrongBlanks": [
      "に限った",
      "にすぎなかった",
      "に違いなかった"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ giới hạn ở N",
    "Chỉ là N mà thôi",
    "Không gì bằng N"
   ],
   "connectionPractice": {
    "base": "百万円",
    "correct": "百万円に上る",
    "wrongs": [
     "百万円をに上る",
     "百万円のに上る",
     "百万円でに上る"
    ]
   },
   "usageWrongs": [
    "彼は日本語に上る、とても上手だ。",
    "私は友達に上る、毎日遊んでいる。",
    "今日は天気に上る、とてもいい。"
   ],
   "comparison": {
    "other": "〜に達する",
    "correct": "〜に上る: lên tới (số lượng lớn); 〜に達する: đạt tới (mức độ, trạng thái, nơi chốn).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜に上る chỉ mức độ, 〜に達する chỉ số lượng.",
     "〜に達する chỉ dùng với người."
    ]
   },
   "similar": [
    "〜に達する",
    "〜にのぼる"
   ],
   "showcase": {
    "ja": "今年の来場者数は、延べ十万人に上った。",
    "vi": "Số khách đến tham quan năm nay lên tới tổng cộng một trăm nghìn lượt.",
    "form": "に上った"
   }
  }
 },
 {
  "id": "G085",
  "lesson": "Bài 10",
  "text": "〜ばかりか・〜ばかりでなく",
  "meaning": "Không chỉ… mà còn…",
  "note": "≒「だけではなく」 nhưng lịch sự hơn. Chỉ với A thì cũng đủ rồi, nhưng hơn nữa còn B. Dùng trong trường hợp trang trọng.",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な（である）／N（である）＋ ばかりか・ばかりでなく",
   "examples": [
    {
     "ja": "彼女は英語ばかりでなく、フランス語も話せる。",
     "vi": "Cô ấy không chỉ nói được tiếng Anh mà còn nói được cả tiếng Pháp.",
     "blank": "ばかりでなく",
     "wrongBlanks": [
      "だけで",
      "ばかりに",
      "ばかりで"
     ]
    },
    {
     "ja": "彼は歌が上手なばかりか、ダンスも得意だ。",
     "vi": "Anh ấy không chỉ hát giỏi mà nhảy cũng giỏi.",
     "blank": "ばかりか",
     "wrongBlanks": [
      "ばかりに",
      "どころか",
      "だけに"
     ]
    }
   ],
   "meaningWrongs": [
    "Không những không… mà ngược lại",
    "Chỉ vì… nên…",
    "Dù… cũng không…"
   ],
   "connectionPractice": {
    "base": "便利",
    "correct": "便利なばかりか",
    "wrongs": [
     "便利だばかりか",
     "便利のばかりか",
     "便利くばかりか"
    ]
   },
   "usageWrongs": [
    "彼は日本語が話せないばかりでなく、とても上手だ。",
    "雨が降っているばかりでなく、天気がいい。",
    "お金がないばかりか、たくさん持っている。"
   ],
   "comparison": {
    "other": "〜だけでなく",
    "correct": "〜ばかりでなく: không chỉ A mà còn B (trang trọng); 〜だけでなく: không chỉ… mà còn (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ばかりでなく chỉ nguyên nhân xấu, 〜だけでなく chỉ nguyên nhân tốt.",
     "〜だけでなく chỉ dùng cho danh từ."
    ]
   },
   "similar": [
    "〜だけでなく",
    "〜に限らず"
   ],
   "showcase": {
    "ja": "この店は、味が良いばかりでなく、値段も手頃だ。",
    "vi": "Quán này không chỉ ngon mà giá cả cũng phải chăng.",
    "form": "ばかりでなく"
   }
  }
 },
 {
  "id": "G086",
  "lesson": "Bài 11",
  "text": "〜はともかく・〜ならともかく",
  "meaning": "Khoan bàn đến…",
  "note": "Khoan bàn đến A mà hãy nói đến B trước → A không quan trọng, B mới là phần quan trọng.",
  "level": "N2",
  "grammar": {
   "connection": "A ＋ はともかく・ならともかく ＋ B（A: N・A な（の））",
   "examples": [
    {
     "ja": "試合の中身はともかく、結果的に勝ててよかった。",
     "vi": "Gác nội dung trận đấu sang một bên, cuối cùng thắng được là tốt rồi.",
     "blank": "はともかく",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "味はともかく、見た目はとてもきれいだ。",
     "vi": "Chưa bàn đến vị thì trông rất đẹp.",
     "blank": "はともかく",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Đặc biệt là…",
    "Không chỉ… mà còn…",
    "Chỉ giới hạn ở…"
   ],
   "connectionPractice": {
    "base": "他",
    "correct": "他はともかく",
    "wrongs": [
     "他のはともかく",
     "他とはともかく",
     "他をはともかく"
    ]
   },
   "usageWrongs": [
    "彼は日本人はともかく、日本語が下手だ。",
    "私は雨はともかく、傘を持っていった。",
    "昨日はともかく、とても疲れた。"
   ],
   "comparison": {
    "other": "〜はもちろん",
    "correct": "〜はともかく: gác A sang bên, quan tâm B hơn; 〜はもちろん: A là đương nhiên, B cũng vậy.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜はともかく chỉ bổ sung, 〜はもちろん chỉ gác lại.",
     "〜はもちろん chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜はもちろん",
    "〜はさておき"
   ],
   "showcase": {
    "ja": "値段はともかく、品質は確かな商品だ。",
    "vi": "Chưa bàn đến giá cả, đây là sản phẩm có chất lượng chắc chắn.",
    "form": "はともかく"
   }
  }
 },
 {
  "id": "G087",
  "lesson": "Bài 11",
  "text": "〜はもちろん・〜はもとより",
  "meaning": "…thì đương nhiên rồi (mà còn…)",
  "note": "A là điều không cần nói/ đương nhiên, nhưng còn có B. 「はもとより」 là văn viết.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ はもちろん・はもとより",
   "examples": [
    {
     "ja": "面接試験では、服装はもちろん、話し方などにも気をつける必要がある。",
     "vi": "Trong phỏng vấn, trang phục là đương nhiên, ngoài ra cũng cần chú ý cách nói chuyện.",
     "blank": "はもちろん",
     "wrongBlanks": [
      "はともかく",
      "にとって",
      "に対して"
     ]
    },
    {
     "ja": "この店は、味はもちろん、サービスも最高だ。",
     "vi": "Quán này vị thì khỏi nói, dịch vụ cũng tuyệt vời.",
     "blank": "はもちろん",
     "wrongBlanks": [
      "はともかく",
      "にとって",
      "に対して"
     ]
    }
   ],
   "meaningWrongs": [
    "Khoan bàn đến…",
    "Chỉ riêng N",
    "Bất kể N"
   ],
   "connectionPractice": {
    "base": "日本",
    "correct": "日本はもちろん",
    "wrongs": [
     "日本のはもちろん",
     "日本とはもちろん",
     "日本がはもちろん"
    ]
   },
   "usageWrongs": [
    "彼は日本語はもちろん、日本語が話せない。",
    "私は子どもはもちろん、大人は嫌いだ。",
    "雨はもちろん、傘は要らない。"
   ],
   "comparison": {
    "other": "〜はもとより",
    "correct": "〜はもちろん: không cần nói, đương nhiên (thông thường); 〜はもとより: tương tự nhưng cứng, văn viết.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜はもちろん chỉ văn viết, 〜はもとより chỉ văn nói.",
     "〜はもとより chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜はもとより",
    "〜に限らず"
   ],
   "showcase": {
    "ja": "彼は、英語はもちろん、中国語も流暢に話せる。",
    "vi": "Anh ấy tiếng Anh thì khỏi nói, tiếng Trung cũng nói trôi chảy.",
    "form": "はもちろん"
   }
  }
 },
 {
  "id": "G088",
  "lesson": "Bài 11",
  "text": "〜まい①",
  "legacyText": "〜まい（quyết tâm）",
  "meaning": "Nhất quyết không… (quyết tâm cao)",
  "note": "「絶対に〜ない！」. Dùng nhiều trong văn viết. Giống 「ものか」 nhưng ものか dùng trong văn nói.",
  "level": "N2",
  "grammar": {
   "connection": "V（普）＋ まい",
   "examples": [
    {
     "ja": "もう二度とあの店には行くまい。",
     "vi": "Tôi nhất quyết không bao giờ đến quán đó nữa.",
     "blank": "まい",
     "wrongBlanks": [
      "だろう",
      "ものか",
      "ことか"
     ]
    },
    {
     "ja": "二度と同じ失敗は繰り返すまいと心に誓った。",
     "vi": "Tôi tự thề trong lòng sẽ không lặp lại sai lầm lần nữa.",
     "blank": "まい",
     "wrongBlanks": [
      "だろう",
      "ものか",
      "つもりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Chắc là… (dự đoán)",
    "Nhất định phải…",
    "Có thể…"
   ],
   "connectionPractice": {
    "base": "食べる",
    "correct": "食べまい",
    "wrongs": [
     "食べるまい",
     "食べないまい",
     "食べてまい"
    ]
   },
   "usageWrongs": [
    "彼は明日、学校へ行くまい、楽しみだ。",
    "私は寝まいが、眠い。",
    "もう一度、勉強しないまい。"
   ],
   "comparison": {
    "other": "〜ものか",
    "correct": "〜まい: quyết tâm không làm (văn viết, cứng); 〜ものか: phủ định mạnh, văn nói.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜まい chỉ văn nói, 〜ものか chỉ văn viết.",
     "〜まい chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ものか",
    "〜ないつもりだ"
   ],
   "showcase": {
    "ja": "あの店には二度と行くまいと決めた。",
    "vi": "Tôi đã quyết định sẽ không bao giờ đến cửa hàng đó nữa.",
    "form": "まい"
   }
  }
 },
 {
  "id": "G089",
  "lesson": "Bài 11",
  "text": "〜まい②",
  "legacyText": "〜まい（dự đoán）",
  "meaning": "Chắc là không… (dự đoán phủ định)",
  "note": "たぶん〜ないだろう: dự đoán mang tính phủ định.",
  "level": "N2",
  "grammar": {
   "connection": "V（普）＋ まい／A く ＋ あるまい／A な では ＋ あるまい／N では ＋ あるまい",
   "examples": [
    {
     "ja": "自分の目で確かめないことには、そんな恐ろしいことはだれも信じまい。",
     "vi": "Nếu không tự mắt xác nhận thì chắc chẳng ai tin chuyện đáng sợ như vậy.",
     "blank": "まい",
     "wrongBlanks": [
      "だろう",
      "ものか",
      "ことか"
     ]
    },
    {
     "ja": "この程度の問題なら、彼にも解けまい。",
     "vi": "Bài ở mức này thì chắc anh ấy cũng không giải được.",
     "blank": "まい",
     "wrongBlanks": [
      "だろう",
      "ものか",
      "つもりだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhất quyết không… (quyết tâm)",
    "Nên làm… (khuyên)",
    "Có thể xảy ra điều xấu"
   ],
   "connectionPractice": {
    "base": "変わる",
    "correct": "変わるまい",
    "wrongs": [
     "変わらないまい",
     "変わってまい",
     "変わりまい"
    ]
   },
   "usageWrongs": [
    "明日は雨が降るまい、傘を持っていこう。",
    "彼が来るまい、パーティーは楽しい。",
    "私は毎日、運動しまい、健康だ。"
   ],
   "comparison": {
    "other": "〜ないだろう",
    "correct": "〜まい (dự đoán): chắc là không (cứng, văn viết); 〜ないだろう: chắc là không (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜まい chỉ quyết tâm, 〜ないだろう chỉ dự đoán.",
     "〜ないだろう chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ないだろう",
    "〜であるまい"
   ],
   "showcase": {
    "ja": "今から準備しても、間に合うまい。",
    "vi": "Dù bây giờ có chuẩn bị thì chắc cũng không kịp.",
    "form": "まい"
   }
  }
 },
 {
  "id": "G090",
  "lesson": "Bài 11",
  "text": "〜ものの",
  "meaning": "Tuy… nhưng…",
  "note": "Phía sau miêu tả sự việc, hành động không theo như dự đoán. Mẫu thường gặp: tốt ＋ ものの ＋ xấu (đáng tiếc).",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な（な・である）／N（である）＋ ものの",
   "examples": [
    {
     "ja": "あの映画は一度見たものの、話の筋が全く分からなかった。",
     "vi": "Bộ phim đó tuy đã xem một lần nhưng tôi hoàn toàn không hiểu cốt truyện.",
     "blank": "ものの",
     "wrongBlanks": [
      "ばかりに",
      "ところで",
      "ことには"
     ]
    },
    {
     "ja": "買ったものの、まだ一度も使っていない。",
     "vi": "Mua thì có mua nhưng vẫn chưa dùng lần nào.",
     "blank": "ものの",
     "wrongBlanks": [
      "ばかりに",
      "ところで",
      "ことには"
     ]
    }
   ],
   "meaningWrongs": [
    "Vì… nên đã…",
    "Không những… mà còn…",
    "Một khi đã… thì…"
   ],
   "connectionPractice": {
    "base": "知っている",
    "correct": "知っているものの",
    "wrongs": [
     "知っているなものの",
     "知っているだものの",
     "知っているのものの"
    ]
   },
   "usageWrongs": [
    "彼は日本語が上手なものの、まだ何も話せない。",
    "お金がないものの、全部買えた。",
    "雨が降ったものの、傘は要らなかった。"
   ],
   "comparison": {
    "other": "〜けれども",
    "correct": "〜ものの: tuy… nhưng (văn viết, cứng, vế sau không như kỳ vọng); 〜けれども: nhưng (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ものの chỉ nguyên nhân, 〜けれども chỉ nhượng bộ.",
     "〜けれども chỉ dùng cho danh từ."
    ]
   },
   "similar": [
    "〜けれども",
    "〜とはいえ",
    "〜ながら"
   ],
   "showcase": {
    "ja": "頑張って勉強したものの、結果は不合格だった。",
    "vi": "Tuy đã cố gắng học nhưng kết quả vẫn là không đỗ.",
    "form": "ものの"
   }
  }
 },
 {
  "id": "G091",
  "lesson": "Bài 11",
  "text": "〜にしろ・〜にせよ",
  "legacyText": "〜にしろ・〜にせよ（dù là）",
  "meaning": "Cho dù là…",
  "note": "≒たとえ〜でも.",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な（である）／N（である）＋ にしろ・にせよ",
   "examples": [
    {
     "ja": "いくら刺身にしろ、食べ過ぎると飽きる。",
     "vi": "Dù là sashimi thì ăn nhiều quá cũng sẽ ngán.",
     "blank": "にしろ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "として"
     ]
    },
    {
     "ja": "どんな理由があるにしろ、暴力はいけない。",
     "vi": "Dù có lý do gì đi nữa thì bạo lực cũng không được.",
     "blank": "にしろ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "として"
     ]
    }
   ],
   "meaningWrongs": [
    "Nhờ có…",
    "Nhắc tới…",
    "Với tư cách là…"
   ],
   "connectionPractice": {
    "base": "忙しい",
    "correct": "忙しいにしろ",
    "wrongs": [
     "忙しいなにしろ",
     "忙しいだにしろ",
     "忙しくにしろ"
    ]
   },
   "usageWrongs": [
    "私は雨にしろ、傘を使わなかった。",
    "彼は日本人にしろ、日本語が上手だ。",
    "昨日は疲れたにしろ、早く寝た。"
   ],
   "comparison": {
    "other": "〜にせよ",
    "correct": "〜にしろ・〜にせよ: dù là… thì cũng (cùng nghĩa); 〜にせよ cứng hơn một chút.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜にしろ chỉ văn viết, 〜にせよ chỉ văn nói.",
     "〜にせよ chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜にせよ",
    "〜にしても"
   ],
   "showcase": {
    "ja": "どんなに忙しいにしろ、食事はきちんと取るべきだ。",
    "vi": "Dù bận đến đâu thì cũng nên ăn uống đàng hoàng.",
    "form": "にしろ"
   }
  }
 },
 {
  "id": "G092",
  "lesson": "Bài 11",
  "text": "〜にしろ〜にしろ・〜にせよ〜にせよ",
  "legacyText": "〜にしろ〜にしろ・〜にせよ〜にせよ（dù A hay B）",
  "meaning": "Dù là… hay là… thì…",
  "note": "≒〜でも〜でも、どちらでも: A cũng được mà B cũng được.",
  "level": "N2",
  "grammar": {
   "connection": "普通形（だ）＋ にしろ・にせよ 〜 にしろ・にせよ",
   "examples": [
    {
     "ja": "明日、行くにしろ行かないにしろ、連絡してください。",
     "vi": "Dù ngày mai đi hay không đi thì cũng hãy liên lạc cho tôi.",
     "blank": "にしろ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "として"
     ]
    },
    {
     "ja": "買うにしろ買わないにしろ、まず見てみよう。",
     "vi": "Dù mua hay không mua thì cứ xem trước đã.",
     "blank": "にしろ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "として"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù có… thì cũng…",
    "Nhờ… nên mới…",
    "Không những… mà còn…"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行くにしろ行かないにしろ",
    "wrongs": [
     "行くにしろ行くにしろ",
     "行くにしろ行かなくにしろ",
     "行ったにしろ行かないにしろ"
    ]
   },
   "usageWrongs": [
    "彼が来るにしろ、パーティーは楽しい。",
    "私は寝るにしろ、起きるにしろ、食べる。",
    "雨が降るにしろ降らないにしろ、傘は要らない。"
   ],
   "comparison": {
    "other": "〜にしても〜にしても",
    "correct": "〜にしろ〜にしろ: dù A hay B thì cũng (đưa hai khả năng); 〜にしても〜にしても: tương tự, thân mật hơn.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜にしろ〜にしろ chỉ chọn một, 〜にしても chỉ chọn hai.",
     "〜にしても chỉ dùng cho danh từ."
    ]
   },
   "similar": [
    "〜でも〜でも",
    "〜にせよ〜にせよ"
   ],
   "showcase": {
    "ja": "賛成にしろ反対にしろ、まずは意見を聞いてみよう。",
    "vi": "Dù tán thành hay phản đối thì trước hết hãy nghe ý kiến đã.",
    "form": "にしろ"
   }
  }
 },
 {
  "id": "G093",
  "lesson": "Bài 11",
  "text": "〜わけにはいかない",
  "meaning": "Không thể… (vì lẽ thường/ đạo lý)",
  "note": "Ôn: 〜わけだ、〜わけではない、〜わけがない. 〜はできない: có thể làm được nhưng xét theo thường thức thì không nên (lý do) → không được.",
  "level": "N2",
  "grammar": {
   "connection": "V る ＋ わけにはいかない・わけにもいかない",
   "examples": [
    {
     "ja": "この仕事をやりかけのまま、帰るわけにはいかない。",
     "vi": "Không thể bỏ dở công việc này mà về được.",
     "blank": "わけにはいかない",
     "wrongBlanks": [
      "ことはない",
      "わけがない",
      "ものではない"
     ]
    },
    {
     "ja": "大切な約束だから、忘れるわけにはいかない。",
     "vi": "Vì là lời hứa quan trọng nên không thể quên được.",
     "blank": "わけにはいかない",
     "wrongBlanks": [
      "ことはない",
      "わけがない",
      "ものではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể nào… (không có lý do)",
    "Không hẳn là…",
    "Không cần phải…"
   ],
   "connectionPractice": {
    "base": "休む",
    "correct": "休むわけにはいかない",
    "wrongs": [
     "休んだわけにはいかない",
     "休みわけにはいかない",
     "休むのわけにはいかない"
    ]
   },
   "usageWrongs": [
    "暑いので、エアコンをつけるわけにはいかない。",
    "友達に会えるので、行くわけにはいかない。",
    "時間があるので、ゆっくり休むわけにはいかない。"
   ],
   "comparison": {
    "other": "〜わけがない",
    "correct": "〜わけにはいかない: không thể làm vì lẽ thường/ đạo lý; 〜わけがない: không thể nào (không có khả năng).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜わけにはいかない chỉ khả năng, 〜わけがない chỉ nghĩa vụ.",
     "〜わけがない chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜わけがない",
    "〜ざるを得ない"
   ],
   "showcase": {
    "ja": "お客様を待たせているので、先に帰るわけにはいかない。",
    "vi": "Vì đang để khách chờ nên tôi không thể về trước được.",
    "form": "わけにはいかない"
   }
  }
 },
 {
  "id": "G094",
  "lesson": "Bài 11",
  "text": "〜ないわけにはいかない",
  "meaning": "Không thể không… (buộc phải)",
  "note": "ない＋ない＝khẳng định mạnh (≒なければならない). Thực tế là không muốn làm lắm.",
  "level": "N2",
  "grammar": {
   "connection": "V ない ＋ わけに（は）いかない",
   "examples": [
    {
     "ja": "今日は体調が悪いが、上司から「お酒を飲め」と言われると飲まないわけにはいかない。",
     "vi": "Hôm nay tôi không khỏe, nhưng nếu sếp bảo 'uống đi' thì không thể không uống.",
     "blank": "ないわけにはいかない",
     "wrongBlanks": [
      "ないわけがない",
      "ないことはない",
      "ないものではない"
     ]
    },
    {
     "ja": "頼まれた以上、手伝わないわけにはいかない。",
     "vi": "Đã được nhờ thì không thể không giúp.",
     "blank": "ないわけにはいかない",
     "wrongBlanks": [
      "ないわけがない",
      "ないことはない",
      "ないものではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Không thể làm vì lẽ thường",
    "Không cần phải làm",
    "Làm gì có chuyện làm"
   ],
   "connectionPractice": {
    "base": "行く",
    "correct": "行かないわけにはいかない",
    "wrongs": [
     "行くないわけにはいかない",
     "行かなくわけにはいかない",
     "行かないのわけにはいかない"
    ]
   },
   "usageWrongs": [
    "今日は暇なので、行かないわけにはいかない。",
    "好きではないので、食べないわけにはいかない。",
    "雨が降っているので、傘を持たないわけにはいかない、うれしい。"
   ],
   "comparison": {
    "other": "〜ざるを得ない",
    "correct": "〜ないわけにはいかない: 「không thể không làm」 (vì lẽ thường, nghĩa vụ); 〜ざるを得ない: 「đành phải」 (bị ép).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ないわけにはいかない chỉ lựa chọn tự nguyện, 〜ざるを得ない chỉ nghĩa vụ.",
     "Hai mẫu đều chỉ 「không cần」."
    ]
   },
   "similar": [
    "〜ざるを得ない",
    "〜なければならない"
   ],
   "showcase": {
    "ja": "契約書に書いてある以上、守らないわけにはいかない。",
    "vi": "Đã ghi trong hợp đồng thì không thể không tuân thủ.",
    "form": "ないわけにはいかない"
   }
  }
 },
 {
  "id": "G095",
  "lesson": "Bài 12",
  "text": "〜を問わず",
  "meaning": "Bất kể là…/ Không quan trọng là…",
  "note": "Điều kiện A không quan trọng, có hay không thì B vẫn thực hiện. Xuất hiện nhiều trong thông báo, văn bản giới thiệu.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ を問わず",
   "examples": [
    {
     "ja": "男女を問わず応募できます。",
     "vi": "Bất kể nam hay nữ đều có thể ứng tuyển.",
     "blank": "問わず",
     "wrongBlanks": [
      "対して",
      "とって",
      "関して"
     ]
    },
    {
     "ja": "経験の有無を問わず、どなたでも応募できます。",
     "vi": "Bất kể có kinh nghiệm hay không, ai cũng có thể ứng tuyển.",
     "blank": "問わず",
     "wrongBlanks": [
      "対して",
      "とって",
      "関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Cho dù có… thì cũng…",
    "Tùy theo N mà quyết định",
    "Chỉ riêng N"
   ],
   "connectionPractice": {
    "base": "国籍",
    "correct": "国籍を問わず",
    "wrongs": [
     "国籍が問わず",
     "国籍にを問わず",
     "国籍のを問わず"
    ]
   },
   "usageWrongs": [
    "彼は雨を問わず、傘を使った。",
    "昨日を問わず、友達に会った。",
    "私は食べるを問わず、毎日走っている。"
   ],
   "comparison": {
    "other": "〜にかかわらず",
    "correct": "〜を問わず: bất kể N (thường trong thông báo, văn bản); 〜にかかわらず: bất kể (rộng hơn, đi cả V る/V ない).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜を問わず chỉ dùng với động từ, 〜にかかわらず chỉ dùng với danh từ.",
     "〜にかかわらず chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜にかかわらず",
    "〜に限らず"
   ],
   "showcase": {
    "ja": "年齢や国籍を問わず、誰でも参加できる大会だ。",
    "vi": "Đây là giải đấu mà ai cũng có thể tham gia, bất kể tuổi tác hay quốc tịch.",
    "form": "を問わず"
   }
  }
 },
 {
  "id": "G096",
  "lesson": "Bài 12",
  "text": "〜をはじめ",
  "meaning": "Trước hết là…/ Tiêu biểu là…",
  "note": "Ôn: V ます＋はじめる, V てはじめて. Lấy N1 làm đại diện, ngoài ra còn nhiều thứ khác. Văn viết.",
  "level": "N2",
  "grammar": {
   "connection": "N1 ＋ をはじめ（として・とする N2）",
   "examples": [
    {
     "ja": "北海道はカニをはじめとする海産物がおいしいことで有名だ。",
     "vi": "Hokkaido nổi tiếng với hải sản ngon, tiêu biểu là cua.",
     "blank": "をはじめ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "校長先生をはじめ、多くの先生が式に参加した。",
     "vi": "Tính từ hiệu trưởng trở đi, nhiều thầy cô đã tham dự buổi lễ.",
     "blank": "をはじめ",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Bất kể N",
    "Chỉ riêng N",
    "Đối với N"
   ],
   "connectionPractice": {
    "base": "東京",
    "correct": "東京をはじめ",
    "wrongs": [
     "東京がはじめ",
     "東京ではじめ",
     "東京とはじめ"
    ]
   },
   "usageWrongs": [
    "私は昨日をはじめ、友達に会った。",
    "彼は食べるをはじめ、寝ている。",
    "雨をはじめ、傘を使いたい。"
   ],
   "comparison": {
    "other": "〜といった",
    "correct": "〜をはじめ: lấy N làm tiêu biểu, ngoài ra còn nhiều thứ khác (đứng đầu); 〜といった: liệt kê ví dụ cùng loại (N1 や N2 といった N).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜をはじめ chỉ liệt kê nhiều, 〜といった chỉ đại diện một.",
     "〜といった chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜といった",
    "〜をはじめとして"
   ],
   "showcase": {
    "ja": "京都をはじめ、関西には歴史ある観光地が多い。",
    "vi": "Bắt đầu từ Kyoto, vùng Kansai có nhiều địa điểm du lịch lâu đời.",
    "form": "をはじめ"
   }
  }
 },
 {
  "id": "G097",
  "lesson": "Bài 12",
  "text": "〜ようではないか",
  "meaning": "Hãy cùng…",
  "note": "一緒に〜しましょう (chủ trương mạnh): kêu gọi sự đồng tình của nhiều người. Hay dùng trong diễn thuyết, xã luận. Cách nói cứng, thường là nam giới dùng; văn nói có thể 「では」→「じゃ」.",
  "level": "N2",
  "grammar": {
   "connection": "V よう ＋ ではないか",
   "examples": [
    {
     "ja": "自然保護の運動を広めようではないか。",
     "vi": "Hãy cùng nhau mở rộng phong trào bảo vệ thiên nhiên!",
     "blank": "ではないか",
     "wrongBlanks": [
      "というわけか",
      "じゃないよ",
      "ことはない"
     ]
    },
    {
     "ja": "みんなで力を合わせて、この問題を解決しようではないか。",
     "vi": "Hãy cùng chung sức giải quyết vấn đề này nào.",
     "blank": "ようではないか",
     "wrongBlanks": [
      "ようとしたか",
      "ことにしたか",
      "ものではないか"
     ]
    }
   ],
   "meaningWrongs": [
    "Không cần phải…",
    "Phải chăng là…",
    "Không thể nào…"
   ],
   "connectionPractice": {
    "base": "頑張る",
    "correct": "頑張ろうではないか",
    "wrongs": [
     "頑張るではないか",
     "頑張りではないか",
     "頑張ってではないか"
    ]
   },
   "usageWrongs": [
    "彼は毎日、勉強しようではないか。",
    "私は昨日、食べようではないか。",
    "彼女は昨日、行こうではないかと言った。"
   ],
   "comparison": {
    "other": "〜ましょう",
    "correct": "〜ようではないか: lời kêu gọi mạnh, trang trọng (diễn thuyết, nam giới); 〜ましょう: rủ rê thông thường, lịch sự.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜ようではないか chỉ văn nói thân mật, 〜ましょう chỉ diễn thuyết.",
     "〜ましょう chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ましょう",
    "〜よう"
   ],
   "showcase": {
    "ja": "困っている人がいたら、みんなで助けようではないか。",
    "vi": "Nếu có ai đang gặp khó khăn thì tất cả chúng ta hãy cùng giúp đỡ nào.",
    "form": "ようではないか"
   }
  }
 },
 {
  "id": "G098",
  "lesson": "Bài 12",
  "text": "〜うる・〜える・〜えない",
  "meaning": "Có thể/ Không thể xảy ra…",
  "note": "うる／える: có khả năng; えない: không có khả năng. 「得る」 dùng trong văn viết, 「あり得る・得ない」 dùng nhiều trong văn nói (ありうる: văn viết; ありえる: hội thoại).",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ 得る（うる・える）・得ない（えない）",
   "examples": [
    {
     "ja": "事故はいつでも起こり得るので、気をつけている。",
     "vi": "Tai nạn có thể xảy ra bất cứ lúc nào nên tôi luôn cẩn thận.",
     "blank": "得る",
     "wrongBlanks": [
      "かねる",
      "かねない",
      "がたい"
     ]
    },
    {
     "ja": "そんなことは、ありえない。",
     "vi": "Chuyện như thế không thể xảy ra.",
     "blank": "ありえない",
     "wrongBlanks": [
      "ありかねない",
      "ありがたい",
      "ありつつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Có nguy cơ xảy ra điều xấu",
    "Khó mà… (tâm lý)",
    "Đang dần… (thay đổi)"
   ],
   "connectionPractice": {
    "base": "起こる",
    "correct": "起こりうる",
    "wrongs": [
     "起こるうる",
     "起こらうる",
     "起こってうる"
    ]
   },
   "usageWrongs": [
    "私は毎日、運動しうる、健康だ。",
    "彼は日本語が上手うる、すばらしい。",
    "昨日、起こりうる、とても驚いた。"
   ],
   "comparison": {
    "other": "〜かねない",
    "correct": "〜うる/〜える: có khả năng xảy ra (trung tính); 〜かねない: có thể xảy ra điều xấu.",
    "wrongs": [
     "Hai mẫu đều chỉ khả năng điều tốt.",
     "〜うる chỉ khả năng xấu, 〜かねない chỉ khả năng trung tính.",
     "Hai mẫu hoàn toàn trái nghĩa."
    ]
   },
   "similar": [
    "〜かねない",
    "〜得ない"
   ],
   "showcase": {
    "ja": "天気が急に変わることも、十分ありうる。",
    "vi": "Việc thời tiết thay đổi đột ngột hoàn toàn có thể xảy ra.",
    "form": "ありうる"
   }
  }
 },
 {
  "id": "G099",
  "lesson": "Bài 12",
  "text": "〜かぎり",
  "meaning": "Chừng nào còn… thì…",
  "note": "Ôn: とはかぎらない、にかぎる、にかぎって. かぎり＝điều kiện: chừng nào mà còn…",
  "level": "N2",
  "grammar": {
   "connection": "V る・ない／A い／A（な・である）／N（である）＋ 限り（は）",
   "examples": [
    {
     "ja": "社会人である限り、自分の行動に責任を持とう。",
     "vi": "Chừng nào còn là người đi làm thì hãy có trách nhiệm với hành động của mình.",
     "blank": "限り",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "だけ"
     ]
    },
    {
     "ja": "私が生きている限り、あなたを守ります。",
     "vi": "Chừng nào tôi còn sống, tôi sẽ bảo vệ em.",
     "blank": "限り",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "だけ"
     ]
    }
   ],
   "meaningWrongs": [
    "Trong phạm vi… (thông tin)",
    "Bất kể… thì cũng…",
    "Một khi đã… thì…"
   ],
   "connectionPractice": {
    "base": "学生",
    "correct": "学生である限り",
    "wrongs": [
     "学生な限り",
     "学生の限り",
     "学生だ限り"
    ]
   },
   "usageWrongs": [
    "彼は昨日、日本語を話した限り、とても上手だった。",
    "私は食べた限り、おいしくなかった。",
    "雨が降った限り、傘を使った。"
   ],
   "comparison": {
    "other": "〜以上は",
    "correct": "〜限り: chừng nào còn (điều kiện duy trì); 〜以上は: một khi đã (lý do dẫn tới nghĩa vụ/ quyết tâm).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜限り chỉ lý do, 〜以上は chỉ điều kiện giới hạn.",
     "Hai mẫu đều chỉ thông tin cá nhân."
    ]
   },
   "similar": [
    "〜限りでは",
    "〜以上は",
    "〜かぎり"
   ],
   "showcase": {
    "ja": "健康である限り、まだまだ現役で働きたい。",
    "vi": "Chừng nào còn khỏe mạnh, tôi vẫn muốn tiếp tục làm việc.",
    "form": "限り"
   }
  }
 },
 {
  "id": "G100",
  "lesson": "Bài 12",
  "text": "〜かぎりでは",
  "meaning": "Theo như…/ Trong phạm vi…",
  "note": "かぎりでは＝自分の知っている情報では: theo như, trong phạm vi mà mình biết.",
  "level": "N2",
  "grammar": {
   "connection": "V る・V た・V ている／N の ＋ 限りでは",
   "examples": [
    {
     "ja": "私が知っている限りでは、彼は英語が話せる。",
     "vi": "Theo như tôi biết thì anh ấy nói được tiếng Anh.",
     "blank": "限りでは",
     "wrongBlanks": [
      "ばかりでは",
      "きりでは",
      "だけでは"
     ]
    },
    {
     "ja": "調べた限りでは、問題はなさそうだ。",
     "vi": "Theo những gì đã tra cứu thì có vẻ không có vấn đề.",
     "blank": "限りでは",
     "wrongBlanks": [
      "ばかりでは",
      "きりでは",
      "おきでは"
     ]
    }
   ],
   "meaningWrongs": [
    "Chừng nào còn…",
    "Bất kể…",
    "Một khi đã…"
   ],
   "connectionPractice": {
    "base": "調査",
    "correct": "調査の限りでは",
    "wrongs": [
     "調査が限りでは",
     "調査を限りでは",
     "調査で限りでは"
    ]
   },
   "usageWrongs": [
    "私は明日、聞く限りでは、行くつもりだ。",
    "彼は毎日、勉強する限りでは、日本語が上手だ。",
    "昨日は雨が降る限りでは、傘を使った。"
   ],
   "comparison": {
    "other": "〜によると",
    "correct": "〜限りでは: theo phạm vi thông tin/ kinh nghiệm của mình; 〜によると: theo nguồn thông tin (nguồn bên ngoài).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜限りでは chỉ nguồn tin, 〜によると chỉ phạm vi cá nhân.",
     "〜によると chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜によると",
    "〜かぎり"
   ],
   "showcase": {
    "ja": "私が調べた限りでは、その情報に誤りはなかった。",
    "vi": "Theo những gì tôi đã tra cứu thì thông tin đó không có sai sót.",
    "form": "限りでは"
   }
  }
 },
 {
  "id": "G101",
  "lesson": "Bài 12",
  "text": "〜かねる",
  "meaning": "Không thể…/ Khó có thể…",
  "note": "＝〜できない. Dùng lịch sự khi từ chối hoặc xin lỗi khách hàng, cấp trên, nhất là trong email kinh doanh. Trước/ sau thường có lời xin lỗi và lý do.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ かねる",
   "examples": [
    {
     "ja": "私ではわかりかねます。申し訳ございません。",
     "vi": "Tôi thì không thể biết được. Thành thật xin lỗi.",
     "blank": "かねます",
     "wrongBlanks": [
      "かねません",
      "がちです",
      "つつあります"
     ]
    },
    {
     "ja": "申し訳ございませんが、お客様のご要望にはお応えしかねます。",
     "vi": "Thành thật xin lỗi, chúng tôi khó có thể đáp ứng yêu cầu của quý khách.",
     "blank": "かねます",
     "wrongBlanks": [
      "かねません",
      "がたいです",
      "つつあります"
     ]
    }
   ],
   "meaningWrongs": [
    "Có khả năng xảy ra điều xấu",
    "Dễ… (hay xảy ra)",
    "Đang dần…"
   ],
   "connectionPractice": {
    "base": "判断する",
    "correct": "判断しかねる",
    "wrongs": [
     "判断するかねる",
     "判断かねる",
     "判断してかねる"
    ]
   },
   "usageWrongs": [
    "私は毎日、食べかねます、おいしいです。",
    "彼は日本語が話しかねます、上手です。",
    "明日は雨が降りかねる、傘は要りません。"
   ],
   "comparison": {
    "other": "〜かねない",
    "correct": "〜かねる: không thể/ khó làm (lịch sự, từ chối); 〜かねない: có thể xảy ra (điều xấu).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜かねる chỉ khả năng xấu, 〜かねない chỉ sự từ chối.",
     "〜かねない chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜かねない",
    "〜がたい"
   ],
   "showcase": {
    "ja": "申し訳ございませんが、その件についてはお答えしかねます。",
    "vi": "Thành thật xin lỗi, tôi không thể trả lời về việc đó.",
    "form": "しかねます"
   }
  }
 },
 {
  "id": "G102",
  "lesson": "Bài 12",
  "text": "〜かねない",
  "meaning": "Có khả năng, có nguy cơ xảy ra… (điều xấu)",
  "note": "（悪いことが）起こるかもしれない. Có thể dùng cho phán đoán chủ quan của người nói. かねる→不定; かねない→可能性がある.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ かねない",
   "examples": [
    {
     "ja": "時々日本人に英語を使うと、誤解されかねない。",
     "vi": "Thỉnh thoảng nói tiếng Anh với người Nhật thì có nguy cơ bị hiểu lầm.",
     "blank": "かねない",
     "wrongBlanks": [
      "かねる",
      "がたい",
      "つつある"
     ]
    },
    {
     "ja": "このまま無理を続けると、体を壊しかねない。",
     "vi": "Nếu cứ tiếp tục quá sức thế này thì có nguy cơ làm hỏng sức khỏe.",
     "blank": "かねない",
     "wrongBlanks": [
      "かねる",
      "がたい",
      "つつある"
     ]
    }
   ],
   "meaningWrongs": [
    "Khó mà làm được (từ chối lịch sự)",
    "Dễ làm… (thuận tiện)",
    "Không thể không làm"
   ],
   "connectionPractice": {
    "base": "起こる",
    "correct": "起こりかねない",
    "wrongs": [
     "起こるかねない",
     "起こらかねない",
     "起こってかねない"
    ]
   },
   "usageWrongs": [
    "彼は毎日、勉強しかねない、元気だ。",
    "私は友達に会いかねない、うれしい。",
    "今日は天気がよくなりかねない。"
   ],
   "comparison": {
    "other": "〜かねる",
    "correct": "〜かねない: có nguy cơ xảy ra điều xấu; 〜かねる: không thể (khó) làm.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜かねない chỉ sự từ chối, 〜かねる chỉ nguy cơ.",
     "Hai mẫu đều chỉ 「không bao giờ」."
    ]
   },
   "similar": [
    "〜かねる",
    "〜おそれがある"
   ],
   "showcase": {
    "ja": "このまま放っておくと、大きな問題になりかねない。",
    "vi": "Nếu cứ để mặc như thế này thì có nguy cơ trở thành vấn đề lớn.",
    "form": "かねない"
   }
  }
 },
 {
  "id": "G103",
  "lesson": "Bài 13",
  "text": "〜からして",
  "meaning": "Ngay từ… (nhìn từ một điểm mà đánh giá tổng thể)",
  "note": "「〜から判断して」. Nhìn từ một điểm của sự vật mà đánh giá tổng thể (thường là đánh giá tiêu cực).",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ からして",
   "examples": [
    {
     "ja": "あの汚い字からして、書いた人はシンさんに違いない。",
     "vi": "Nhìn nét chữ xấu đó là biết người viết chắc chắn là anh Shin.",
     "blank": "からして",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "彼の服装からして、あまり真面目そうではない。",
     "vi": "Ngay từ trang phục của anh ta đã thấy không có vẻ nghiêm túc.",
     "blank": "からして",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Nếu nói về N thì giỏi nhất",
    "Đối với N",
    "Dựa vào lập trường của N"
   ],
   "connectionPractice": {
    "base": "挨拶",
    "correct": "挨拶からして",
    "wrongs": [
     "挨拶のからして",
     "挨拶をからして",
     "挨拶でからして"
    ]
   },
   "usageWrongs": [
    "私は食べるからして、おいしかった。",
    "彼は毎日からして、運動している。",
    "昨日は雨からして、傘を持った。"
   ],
   "comparison": {
    "other": "〜からすると",
    "correct": "〜からして: nhìn một chi tiết để đánh giá tổng thể (thường tiêu cực); 〜からすると: xét từ lập trường/ căn cứ để phán đoán.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜からして chỉ phán đoán tích cực, 〜からすると chỉ phán đoán tiêu cực.",
     "〜からすると chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜からすると",
    "〜から見て"
   ],
   "showcase": {
    "ja": "挨拶の仕方からして、彼は礼儀正しい人だとわかる。",
    "vi": "Ngay từ cách chào hỏi cũng biết anh ấy là người lễ phép.",
    "form": "からして"
   }
  }
 },
 {
  "id": "G104",
  "lesson": "Bài 13",
  "text": "〜からといって",
  "meaning": "Cho dù… thì cũng không hẳn…",
  "note": "≒たとえ〜でも（〜ではない）. Hay dùng khi nói trường hợp ngoại lệ. Vế sau thường là phủ định không hoàn toàn: とは限らない／わけではない／とは言えない.",
  "level": "N2",
  "grammar": {
   "connection": "普通形 ＋ からといって",
   "examples": [
    {
     "ja": "日本人だからといって、誰もが日本語を教えられるわけではない。",
     "vi": "Dù là người Nhật thì cũng không phải ai cũng dạy được tiếng Nhật.",
     "blank": "からといって",
     "wrongBlanks": [
      "からって",
      "ものだから",
      "ばかりに"
     ]
    },
    {
     "ja": "安いからといって、品質が悪いわけではない。",
     "vi": "Dù rẻ cũng không có nghĩa là chất lượng kém.",
     "blank": "からといって",
     "wrongBlanks": [
      "ばかりに",
      "ものだから",
      "ものの"
     ]
    }
   ],
   "meaningWrongs": [
    "Một khi đã… thì…",
    "Chính vì… nên…",
    "Chỉ vì… nên đã…"
   ],
   "connectionPractice": {
    "base": "高い",
    "correct": "高いからといって",
    "wrongs": [
     "高いだからといって",
     "高くからといって",
     "高いなからといって"
    ]
   },
   "usageWrongs": [
    "高いからといって、私はそれを買った。",
    "雨だからといって、傘を持った。",
    "疲れているからといって、寝た。"
   ],
   "comparison": {
    "other": "〜からには",
    "correct": "〜からといって: 「dù… cũng không nhất thiết」 (vế sau phủ định); 〜からには: 「một khi đã… thì phải…」 (vế sau nghĩa vụ).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜からといって chỉ nghĩa vụ, 〜からには chỉ phủ định.",
     "Hai mẫu đều chỉ nguyên nhân thông thường."
    ]
   },
   "similar": [
    "〜からには",
    "〜とは限らない"
   ],
   "showcase": {
    "ja": "結果が悪かったからといって、諦めるのはまだ早い。",
    "vi": "Dù kết quả không tốt thì từ bỏ vẫn còn quá sớm.",
    "form": "からといって"
   }
  }
 },
 {
  "id": "G105",
  "lesson": "Bài 13",
  "text": "〜からには・〜うえは",
  "meaning": "Một khi đã…",
  "note": "Thể hiện quyết tâm, nỗ lực cao của bản thân. Vế sau đi với ý chí: なければならない／つもりだ／はずだ／てはいけない／べき. Mức độ: 上は＞以上は＞からには (văn viết → văn nói).",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な である／N である ＋ からには；V る・V た ＋ うえは",
   "examples": [
    {
     "ja": "自分で決めたからには、大変でも頑張ります。",
     "vi": "Một khi đã tự quyết định thì dù vất vả tôi cũng sẽ cố gắng.",
     "blank": "からには",
     "wrongBlanks": [
      "からして",
      "からでは",
      "からこそ"
     ]
    },
    {
     "ja": "やると決めたからには、最後までやり通すつもりだ。",
     "vi": "Một khi đã quyết định làm thì tôi định làm đến cùng.",
     "blank": "からには",
     "wrongBlanks": [
      "からして",
      "からでは",
      "としても"
     ]
    }
   ],
   "meaningWrongs": [
    "Dù… cũng không nhất thiết",
    "Chỉ vì… nên đã…",
    "Xét từ N thì…"
   ],
   "connectionPractice": {
    "base": "引き受ける",
    "correct": "引き受けたからには",
    "wrongs": [
     "引き受けるからには",
     "引き受けてからには",
     "引き受けないからには"
    ]
   },
   "usageWrongs": [
    "暑いからには、エアコンをつけた。",
    "天気がいいからには、散歩した。",
    "お腹がすいたからには、食べました。"
   ],
   "comparison": {
    "other": "〜以上は",
    "correct": "〜からには: một khi đã… thì phải (quyết tâm, nghĩa vụ, nhấn mạnh); 〜以上は: tương tự, nhưng trang trọng hơn.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜からには chỉ lý do tiêu cực, 〜以上は chỉ lý do tích cực.",
     "Hai mẫu đều chỉ 「không hẳn」."
    ]
   },
   "similar": [
    "〜以上は",
    "〜うえは"
   ],
   "showcase": {
    "ja": "約束したからには、必ず守らなければならない。",
    "vi": "Một khi đã hứa thì nhất định phải giữ.",
    "form": "からには"
   }
  }
 },
 {
  "id": "G106",
  "lesson": "Bài 13",
  "text": "〜をめぐって・〜をめぐる",
  "meaning": "Xoay quanh vấn đề…",
  "note": "＝Nについて nhưng dùng khi có từ 2 người trở lên cùng bàn luận và có ý kiến khác nhau về N. Nếu chỉ một mình nói/ nghiên cứu thì dùng について.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ をめぐって／N ＋ をめぐる ＋ N",
   "examples": [
    {
     "ja": "この事件をめぐって様々な噂が流れている。",
     "vi": "Xoay quanh vụ việc này có nhiều tin đồn khác nhau lan truyền.",
     "blank": "をめぐって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "遺産をめぐって、親族の間で争いが起きた。",
     "vi": "Xoay quanh di sản, tranh chấp đã xảy ra giữa họ hàng.",
     "blank": "をめぐって",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に限って"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Dựa theo N",
    "Cùng với N"
   ],
   "connectionPractice": {
    "base": "問題",
    "correct": "問題をめぐって",
    "wrongs": [
     "問題がめぐって",
     "問題にめぐって",
     "問題でめぐって"
    ]
   },
   "usageWrongs": [
    "私は毎日、運動をめぐって、走っている。",
    "彼は日本語をめぐって、一人で勉強した。",
    "昨日は雨をめぐって、傘を使った。"
   ],
   "comparison": {
    "other": "〜について",
    "correct": "〜をめぐって: xoay quanh vấn đề, thường có nhiều ý kiến/ tranh luận; 〜について: về (trung tính, một mình cũng được).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜をめぐって chỉ một người nói, 〜について chỉ nhiều người tranh luận.",
     "〜について chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜について",
    "〜に関して"
   ],
   "showcase": {
    "ja": "新しい制度をめぐって、議会で激しい議論が行われた。",
    "vi": "Xoay quanh chế độ mới, quốc hội đã có cuộc tranh luận gay gắt.",
    "form": "をめぐって"
   }
  }
 },
 {
  "id": "G107",
  "lesson": "Bài 13",
  "text": "〜ことから",
  "meaning": "Do (từ thực tế)… mà…",
  "note": "A ことから B (A＝lý do, B＝sự thật): từ một lý do mà suy ra sự thật. Cách nói cứng, hay gặp trong phát biểu, báo chí. Vế sau hay có と呼ばれている／と言われている／とわかる.",
  "level": "N2",
  "grammar": {
   "connection": "V・A い（普）／A な ＋ ことから／N（だ→である）＋ ことから",
   "examples": [
    {
     "ja": "日本語能力試験のN2に合格していないことから、彼はA社に就職できない。",
     "vi": "Vì chưa đỗ N2 kỳ thi năng lực tiếng Nhật nên anh ấy không thể vào làm ở công ty A.",
     "blank": "ことから",
     "wrongBlanks": [
      "ものから",
      "ことなら",
      "ことには"
     ]
    },
    {
     "ja": "この山は、形が富士山に似ていることから、ミニ富士と呼ばれている。",
     "vi": "Vì hình dáng giống núi Phú Sĩ nên ngọn núi này được gọi là Mini Fuji.",
     "blank": "ことから",
     "wrongBlanks": [
      "ことなら",
      "ことには",
      "ばかりに"
     ]
    }
   ],
   "meaningWrongs": [
    "Một khi đã… thì phải…",
    "Dù… cũng không nhất thiết",
    "Nếu như… thì…"
   ],
   "connectionPractice": {
    "base": "似ている",
    "correct": "似ていることから",
    "wrongs": [
     "似ているのことから",
     "似ているなことから",
     "似ているだことから"
    ]
   },
   "usageWrongs": [
    "私は毎日、食べることから、おいしかった。",
    "彼は日本語が上手なことから、毎日勉強している。",
    "昨日、雨が降ることから、傘を買った。"
   ],
   "comparison": {
    "other": "〜ことで",
    "correct": "〜ことから: từ một sự thật mà suy ra/ gọi tên (cơ sở, nguồn gốc); 〜ことで: nhờ làm V mà (phương tiện, nguyên nhân).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜ことから chỉ phương tiện, 〜ことで chỉ căn cứ.",
     "〜ことで chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜ことで",
    "〜ところから"
   ],
   "showcase": {
    "ja": "駅から近いことから、このマンションは人気がある。",
    "vi": "Vì gần ga nên chung cư này được ưa chuộng.",
    "form": "ことから"
   }
  }
 },
 {
  "id": "G108",
  "lesson": "Bài 13",
  "text": "〜最中に・〜最中だ",
  "meaning": "Đúng lúc đang…",
  "note": "Nhấn mạnh 「今ちょうど〜している」: đúng lúc đang làm gì thì… Dùng khi có chuyện ngoài dự đoán, ngoài ý muốn xảy ra.",
  "level": "N2",
  "grammar": {
   "connection": "V ている／N の ＋ 最中に・最中だ",
   "examples": [
    {
     "ja": "食事の最中に、お客さんが来た。",
     "vi": "Đúng lúc đang ăn thì khách đến.",
     "blank": "最中に",
     "wrongBlanks": [
      "以来",
      "末に",
      "上で"
     ]
    },
    {
     "ja": "会議の最中に、携帯電話が鳴ってしまった。",
     "vi": "Đúng lúc đang họp thì điện thoại di động reo.",
     "blank": "最中に",
     "wrongBlanks": [
      "以来",
      "末に",
      "上で"
     ]
    }
   ],
   "meaningWrongs": [
    "Sau một hồi… thì cuối cùng…",
    "Khi bắt đầu… (chuẩn bị)",
    "Suốt thời gian… (kéo dài)"
   ],
   "connectionPractice": {
    "base": "食事",
    "correct": "食事の最中に",
    "wrongs": [
     "食事をの最中に",
     "食事での最中に",
     "食事が最中に"
    ]
   },
   "usageWrongs": [
    "彼は昨日の最中に、友達に会った。",
    "私は毎日、日本語を勉強している最中に、うれしかった。",
    "もうすぐ食べる最中に、電話が鳴った。"
   ],
   "comparison": {
    "other": "〜うちに",
    "correct": "〜最中に: đang đúng lúc làm gì thì có chuyện bất ngờ xảy ra; 〜うちに: trong lúc/ trước khi trạng thái thay đổi.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜最中に chỉ khoảng thời gian rộng, 〜うちに chỉ một thời điểm.",
     "〜うちに chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜うちに",
    "〜ているところ"
   ],
   "showcase": {
    "ja": "授業の最中に、突然地震が起きた。",
    "vi": "Đúng lúc đang giờ học thì đột nhiên xảy ra động đất.",
    "form": "最中に"
   }
  }
 },
 {
  "id": "G109",
  "lesson": "Bài 13",
  "text": "〜次第②",
  "legacyText": "〜次第（Bài 13）",
  "meaning": "Ngay sau khi… (trùng với Bài 1 – mục 7)",
  "note": "Sau khi làm hành động 1 thì sẽ làm tiếp hành động 2. Hay dùng trong văn phong công ty, với đối tác, khách hàng.",
  "level": "N2",
  "grammar": {
   "connection": "V ます ＋ 次第",
   "examples": [
    {
     "ja": "資料作成が出来次第、メールでお送りいたします。",
     "vi": "Ngay khi làm xong tài liệu, tôi sẽ gửi qua email.",
     "blank": "次第",
     "wrongBlanks": [
      "ばかり",
      "きり",
      "おき"
     ]
    },
    {
     "ja": "荷物が届き次第、すぐにお知らせします。",
     "vi": "Ngay khi hành lý đến, tôi sẽ thông báo ngay.",
     "blank": "次第",
     "wrongBlanks": [
      "ばかり",
      "どころか",
      "ついでに"
     ]
    }
   ],
   "meaningWrongs": [
    "Tùy thuộc vào N mà quyết định",
    "Cứ mỗi lần…",
    "Càng… càng…"
   ],
   "connectionPractice": {
    "base": "終わる",
    "correct": "終わり次第",
    "wrongs": [
     "終わる次第",
     "終わった次第で",
     "終わらない次第"
    ]
   },
   "usageWrongs": [
    "明日の天気が良かった次第、ピクニックに行きます。",
    "彼は食べる次第、寝てしまった。",
    "昨日、駅に着いた次第、友達に会った。"
   ],
   "comparison": {
    "other": "〜たらすぐ",
    "correct": "V ます+次第: văn phong công việc, 「ngay khi… sẽ làm」; 〜たらすぐ: ngay sau khi (thông thường).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "V ます+次第 chỉ dùng cho quá khứ.",
     "〜たらすぐ chỉ dùng trong thư từ công việc."
    ]
   },
   "similar": [
    "〜たらすぐ",
    "〜次第で"
   ],
   "showcase": {
    "ja": "工事が終わり次第、道路は再開される予定です。",
    "vi": "Đường dự kiến sẽ được mở lại ngay khi công trình hoàn tất.",
    "form": "次第"
   }
  }
 },
 {
  "id": "G110",
  "lesson": "Bài 13",
  "text": "〜次第で",
  "meaning": "Tùy theo… (do N quyết định)",
  "note": "～によって決まる: do N quyết định. Dùng nhiều cả trong hội thoại.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ 次第で／次第だ",
   "examples": [
    {
     "ja": "言葉の使い方次第で相手を怒らせることもあるし、喜ばせることもある。",
     "vi": "Tùy cách dùng từ mà có khi làm đối phương giận, có khi làm họ vui.",
     "blank": "次第で",
     "wrongBlanks": [
      "ばかりで",
      "ものの",
      "ながら"
     ]
    },
    {
     "ja": "成功するかどうかは、あなたの努力次第だ。",
     "vi": "Có thành công hay không là tùy vào nỗ lực của bạn.",
     "blank": "次第だ",
     "wrongBlanks": [
      "ばかりだ",
      "ものだ",
      "わけだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Ngay sau khi… thì…",
    "Dù… cũng không nhất thiết",
    "Vì quá… nên…"
   ],
   "connectionPractice": {
    "base": "天気",
    "correct": "天気次第で",
    "wrongs": [
     "天気な次第で",
     "天気の次第で",
     "天気だ次第で"
    ]
   },
   "usageWrongs": [
    "私は昨日、食べた次第で、おいしかった。",
    "彼は毎日、走る次第で、元気だ。",
    "雨が降った次第で、傘を使った。"
   ],
   "comparison": {
    "other": "〜によって",
    "correct": "〜次第で: do N quyết định (kết quả phụ thuộc vào N); 〜によって: tùy từng N mà khác nhau.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜次第で chỉ sự khác nhau, 〜によって chỉ sự quyết định.",
     "〜によって chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜によって",
    "〜に応じて"
   ],
   "showcase": {
    "ja": "成果次第で、来年の給料が決まる。",
    "vi": "Lương năm sau được quyết định tùy vào thành quả.",
    "form": "次第で"
   }
  }
 },
 {
  "id": "G111",
  "lesson": "Bài 14",
  "text": "〜ことだ②",
  "legacyText": "〜ことだ（Bài 14）",
  "meaning": "Nên… (lời khuyên, từ người trên với người dưới)",
  "note": "Dùng khi đưa ra lời khuyên. Tạo cảm giác bề trên – bề dưới. Đôi khi mang tính giáo huấn, thực chất là yêu cầu người khác làm.",
  "level": "N2",
  "grammar": {
   "connection": "V る／V ない ＋ ことだ",
   "examples": [
    {
     "ja": "お世話になった人にはしっかり感謝を伝えることだ。",
     "vi": "Với những người đã giúp đỡ mình thì nên bày tỏ lòng biết ơn đàng hoàng.",
     "blank": "ことだ",
     "wrongBlanks": [
      "ものだ",
      "ところだ",
      "わけだ"
     ]
    },
    {
     "ja": "健康のためには、早寝早起きすることだ。",
     "vi": "Để có sức khỏe thì nên ngủ sớm dậy sớm.",
     "blank": "ことだ",
     "wrongBlanks": [
      "ものだ",
      "ところだ",
      "わけだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Lệnh: phải làm V (quy định)",
    "Thật là… biết bao",
    "Không cần phải làm V"
   ],
   "connectionPractice": {
    "base": "言う",
    "correct": "言うことだ",
    "wrongs": [
     "言うのことだ",
     "言いことだ",
     "言ってことだ"
    ]
   },
   "usageWrongs": [
    "昨日、早く寝ることだ、元気になった。",
    "私は毎日、食べることだ、おいしい。",
    "彼は明日、来ることだと言った。"
   ],
   "comparison": {
    "other": "〜ものだ",
    "correct": "〜ことだ: khuyên bảo cụ thể (từ người trên); 〜ものだ: lẽ thường/ nhận xét chung.",
    "wrongs": [
     "Hai mẫu đều có nghĩa 「không cần phải」.",
     "〜ことだ chỉ lẽ thường, 〜ものだ chỉ lời khuyên.",
     "Hai mẫu đều chỉ dùng với danh từ."
    ]
   },
   "similar": [
    "〜ものだ",
    "〜ことはない"
   ],
   "showcase": {
    "ja": "風邪をひいたら、薬を飲んでゆっくり休むことだ。",
    "vi": "Nếu bị cảm thì nên uống thuốc và nghỉ ngơi thật kỹ.",
    "form": "ことだ"
   }
  }
 },
 {
  "id": "G112",
  "lesson": "Bài 14",
  "text": "〜のことだから",
  "meaning": "Vì là… nên chắc chắn…",
  "note": "「〜だから きっと」: phán đoán chắc chắn của người nói, dựa trên đặc trưng của người đó. Phía trước luôn là danh từ chỉ người quen biết (gia đình, bạn bè); KHÔNG dùng cho người mới gặp lần đầu.",
  "level": "N2",
  "grammar": {
   "connection": "N（người）＋ のことだから",
   "examples": [
    {
     "ja": "彼のことだから、きっと最後まで頑張りぬくと思います。",
     "vi": "Vì là anh ấy nên tôi nghĩ chắc chắn sẽ cố gắng đến cùng.",
     "blank": "のことだから",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "几帳面な田中さんのことだから、きっと準備は万全だろう。",
     "vi": "Vì là anh Tanaka tỉ mỉ nên chắc chắn đã chuẩn bị hoàn hảo.",
     "blank": "のことだから",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Vì quá… nên…",
    "Nhắc tới N thì…",
    "Với tư cách là người…"
   ],
   "connectionPractice": {
    "base": "彼",
    "correct": "彼のことだから",
    "wrongs": [
     "彼なのことだから",
     "彼にのことだから",
     "彼でのことだから"
    ]
   },
   "usageWrongs": [
    "昨日のことだから、雨が降った。",
    "初めて会った人のことだから、きっと親切だろう。",
    "机のことだから、きっと古いだろう。"
   ],
   "comparison": {
    "other": "〜だから",
    "correct": "〜のことだから: phán đoán dựa trên tính cách người quen; 〜だから: vì… nên (lý do thông thường, dùng được với mọi chủ ngữ).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜のことだから dùng với mọi vật, 〜だから chỉ dùng với người.",
     "〜だから chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜だから",
    "〜ことだから"
   ],
   "showcase": {
    "ja": "責任感の強い彼のことだから、必ず約束を守るだろう。",
    "vi": "Vì là anh ấy, người có tinh thần trách nhiệm cao, nên chắc chắn sẽ giữ lời.",
    "form": "のことだから"
   }
  }
 },
 {
  "id": "G113",
  "lesson": "Bài 14",
  "text": "〜どんなに（どれだけ）〜ことか",
  "meaning": "Thật là…, cực kỳ… biết bao",
  "note": "Mang sắc thái nhấn mạnh, thường dùng khi độc thoại. 「ことか」 thường ở cuối câu.",
  "level": "N2",
  "grammar": {
   "connection": "どんなに（どれだけ）＋ V る・V た／A い／A な（である）＋ ことか",
   "examples": [
    {
     "ja": "お金を稼ぐのがどれだけ大変か、知ってほしい。",
     "vi": "Tôi muốn bạn biết kiếm tiền vất vả đến mức nào.",
     "blank": "どれだけ",
     "wrongBlanks": [
      "どうして",
      "なぜなら",
      "せっかく"
     ]
    },
    {
     "ja": "母が私のことをどんなに心配したことか。",
     "vi": "Mẹ đã lo lắng cho tôi biết bao nhiêu.",
     "blank": "ことか",
     "wrongBlanks": [
      "ものか",
      "ところか",
      "わけか"
     ]
    }
   ],
   "meaningWrongs": [
    "Làm gì có chuyện…",
    "Không cần phải…",
    "Đúng vào lúc… thì…"
   ],
   "connectionPractice": {
    "base": "苦労した",
    "correct": "苦労したことか",
    "wrongs": [
     "苦労したのことか",
     "苦労しなことか",
     "苦労してことか"
    ]
   },
   "usageWrongs": [
    "彼は今日、どんなに楽しいことか、行かなかった。",
    "どれだけ寝たことか、疲れていない。",
    "どんなに勉強したことか、合格しなかった、うれしい。"
   ],
   "comparison": {
    "other": "〜ことか",
    "correct": "〜どんなに〜ことか: nhấn mạnh mức độ, cảm thán (có từ nghi vấn đi kèm); 〜ことか: cảm thán (thường đi với どんなに/どれだけ).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜どんなに〜ことか chỉ phủ định, 〜ことか chỉ khẳng định.",
     "〜ことか chỉ dùng cho tương lai."
    ]
   },
   "similar": [
    "〜ことか",
    "〜ものだ"
   ],
   "showcase": {
    "ja": "留学中、家族のことがどれだけ恋しかったことか。",
    "vi": "Trong thời gian du học, tôi đã nhớ gia đình biết bao.",
    "form": "どれだけ"
   }
  }
 },
 {
  "id": "G114",
  "lesson": "Bài 14",
  "text": "〜（か）と思ったら",
  "meaning": "Vừa mới… thì đã…",
  "note": "「〜した後すぐ」: sau A thì B xảy ra ngay. B là điều ngoài dự kiến nên mang cảm xúc ngạc nhiên. Nhấn mạnh hơn V たとたん.",
  "level": "N2",
  "grammar": {
   "connection": "V た（か）＋ と思ったら",
   "examples": [
    {
     "ja": "彼女は空港に着いたと思ったら、パスポートを取りに帰った。",
     "vi": "Cô ấy vừa đến sân bay thì đã quay về lấy hộ chiếu.",
     "blank": "と思ったら",
     "wrongBlanks": [
      "と思ってから",
      "と思うなら",
      "と言ったら"
     ]
    },
    {
     "ja": "さっきまで晴れていたと思ったら、急に雨が降り出した。",
     "vi": "Mới nãy còn nắng vậy mà đột nhiên trời mưa.",
     "blank": "と思ったら",
     "wrongBlanks": [
      "と思ってから",
      "と思うので",
      "と言えば"
     ]
    }
   ],
   "meaningWrongs": [
    "Nếu cho rằng… thì",
    "Ngay khi… (sau khi làm xong)",
    "Thảo nào…"
   ],
   "connectionPractice": {
    "base": "泣く",
    "correct": "泣いたと思ったら",
    "wrongs": [
     "泣くと思ったら",
     "泣いてと思ったら",
     "泣きと思ったら"
    ]
   },
   "usageWrongs": [
    "彼は明日、行くと思ったら、すぐ帰った。",
    "昨日、寝ると思ったら、起きた。",
    "毎日、勉強したと思ったら、成績が下がった。"
   ],
   "comparison": {
    "other": "〜たとたん",
    "correct": "〜(か)と思ったら: ngay sau A thì B xảy ra (người nói ngạc nhiên); 〜たとたん: ngay khi A thì B (khách quan, chỉ dùng cho quá khứ).",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜と思ったら chỉ khách quan, 〜たとたん chỉ chủ quan.",
     "Hai mẫu đều chỉ tương lai."
    ]
   },
   "similar": [
    "〜たとたん",
    "〜たかと思うと"
   ],
   "showcase": {
    "ja": "さっきまで泣いていたかと思ったら、もう笑っている。",
    "vi": "Mới nãy còn đang khóc vậy mà bây giờ đã cười rồi.",
    "form": "かと思ったら"
   }
  }
 },
 {
  "id": "G115",
  "lesson": "Bài 14",
  "text": "〜どころか、〜",
  "legacyText": "〜どころか、〜（Bài 14）",
  "meaning": "Không những… mà ngược lại…",
  "note": "〜ではなく、さらに〜: không chỉ… mà còn hơn nữa; tệ hơn cả suy nghĩ ban đầu. 「どころか」＝thường khác dự đoán; 「ばかりか」＝không ngoài dự đoán đến thế.",
  "level": "N2",
  "grammar": {
   "connection": "V・N・A（普）＋ どころか",
   "examples": [
    {
     "ja": "私は彼に役に立つどころか、迷惑もかけた。",
     "vi": "Tôi đã chẳng giúp ích gì cho anh ấy, còn gây phiền phức nữa.",
     "blank": "どころか",
     "wrongBlanks": [
      "ばかりか",
      "ものの",
      "ながら"
     ]
    },
    {
     "ja": "彼は野菜を食べないどころか、見るのも嫌がる。",
     "vi": "Anh ấy không những không ăn rau mà còn ghét cả nhìn.",
     "blank": "どころか",
     "wrongBlanks": [
      "ばかりか",
      "ものの",
      "ながら"
     ]
    }
   ],
   "meaningWrongs": [
    "Không phải lúc để…",
    "Chưa chắc là…",
    "Chỉ vì… nên…"
   ],
   "connectionPractice": {
    "base": "簡単",
    "correct": "簡単どころか",
    "wrongs": [
     "簡単なのどころか",
     "簡単ながどころか",
     "簡単をどころか"
    ]
   },
   "usageWrongs": [
    "彼は日本語が上手などころか、とても上手に話す。",
    "暑いどころか、とても暑くて困っている。",
    "昨日はうれしいどころか、とてもうれしかった。"
   ],
   "comparison": {
    "other": "〜ばかりか",
    "correct": "〜どころか: ngược lại hoàn toàn/ mức độ còn hơn thế; 〜ばかりか: không những… mà còn (bổ sung cùng chiều).",
    "wrongs": [
     "Hai mẫu đều chỉ ý bổ sung cùng chiều.",
     "〜どころか chỉ ý bổ sung, 〜ばかりか chỉ ý đối lập.",
     "Hai mẫu đều chỉ nguyên nhân."
    ]
   },
   "similar": [
    "〜ばかりか",
    "〜どころではない"
   ],
   "showcase": {
    "ja": "彼は謝るどころか、逆に私を責めてきた。",
    "vi": "Anh ta chẳng những không xin lỗi mà còn quay sang trách tôi.",
    "form": "どころか"
   }
  }
 },
 {
  "id": "G116",
  "lesson": "Bài 14",
  "text": "〜に限らず・〜のみならず",
  "meaning": "Không chỉ… mà còn…",
  "note": "A だけではなく B. Dùng trong công việc, kinh doanh hoặc văn viết, rất cứng.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に限らず／V・A い／N・A な（である）＋ のみならず",
   "examples": [
    {
     "ja": "最近は若者に限らず子供や高齢者もスマホを利用している。",
     "vi": "Dạo này không chỉ giới trẻ mà cả trẻ em và người cao tuổi cũng dùng smartphone.",
     "blank": "限らず",
     "wrongBlanks": [
      "問わず",
      "かかわらず",
      "欠かさず"
     ]
    },
    {
     "ja": "この問題は、日本に限らず、世界中で起きている。",
     "vi": "Vấn đề này không chỉ ở Nhật mà xảy ra trên toàn thế giới.",
     "blank": "に限らず",
     "wrongBlanks": [
      "を問わず",
      "にかかわらず",
      "を欠かさず"
     ]
    }
   ],
   "meaningWrongs": [
    "Bất kể N",
    "Chỉ riêng N",
    "Không thể thiếu N"
   ],
   "connectionPractice": {
    "base": "学生",
    "correct": "学生に限らず",
    "wrongs": [
     "学生をに限らず",
     "学生でに限らず",
     "学生のに限らず"
    ]
   },
   "usageWrongs": [
    "彼は日曜日に限らず、毎日、会社に行った。",
    "私は雨に限らず、傘を使った。",
    "昨日に限らず、友達に会った。"
   ],
   "comparison": {
    "other": "〜のみならず",
    "correct": "〜に限らず: không chỉ N mà còn…; 〜のみならず: tương tự, trang trọng hơn, đi được với V/ A.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜に限らず chỉ dùng với động từ, 〜のみならず chỉ dùng với danh từ.",
     "〜のみならず chỉ dùng trong văn nói."
    ]
   },
   "similar": [
    "〜のみならず",
    "〜はもちろん",
    "〜ばかりか"
   ],
   "showcase": {
    "ja": "このゲームは、子どもに限らず大人にも人気がある。",
    "vi": "Trò chơi này không chỉ trẻ em mà cả người lớn cũng ưa thích.",
    "form": "に限らず"
   }
  }
 },
 {
  "id": "G117",
  "lesson": "Bài 15",
  "text": "〜に沿って",
  "meaning": "Men theo…/ Dựa theo…",
  "note": "Bám sát theo, dọc theo mà không rời khỏi nó; hoặc dựa theo tiêu chuẩn như quy tắc, phương châm, trình tự.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ に沿って",
   "examples": [
    {
     "ja": "花火大会の時はたくさんの人が川に沿って座っている。",
     "vi": "Lúc có lễ hội pháo hoa, nhiều người ngồi dọc theo bờ sông.",
     "blank": "に沿って",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "マニュアルに沿って、作業を進めてください。",
     "vi": "Hãy tiến hành công việc theo đúng hướng dẫn.",
     "blank": "に沿って",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Chống lại N",
    "Về N thì…"
   ],
   "connectionPractice": {
    "base": "川",
    "correct": "川に沿って",
    "wrongs": [
     "川をに沿って",
     "川でに沿って",
     "川がに沿って"
    ]
   },
   "usageWrongs": [
    "私は昨日に沿って、友達に会った。",
    "彼は食べるに沿って、寝ている。",
    "雨に沿って、傘を使いたい。"
   ],
   "comparison": {
    "other": "〜に基づいて",
    "correct": "〜に沿って: đi theo/ bám sát (hướng, kế hoạch); 〜に基づいて: dựa trên (căn cứ, cơ sở).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜に沿って chỉ căn cứ, 〜に基づいて chỉ hướng đi.",
     "〜に基づいて chỉ dùng cho vị trí địa lý."
    ]
   },
   "similar": [
    "〜に基づいて",
    "〜どおりに"
   ],
   "showcase": {
    "ja": "説明書に沿って、機械を組み立ててください。",
    "vi": "Hãy lắp ráp máy theo đúng sách hướng dẫn.",
    "form": "に沿って"
   }
  }
 },
 {
  "id": "G118",
  "lesson": "Bài 15",
  "text": "〜ずにはいられない・〜ないではいられない",
  "meaning": "Không thể không…",
  "note": "Chủ ngữ không thể chịu đựng được nữa; dù muốn kiềm chế hành động hay cảm xúc cũng không được. Thường dùng trong văn viết.",
  "level": "N2",
  "grammar": {
   "connection": "V ない ＋ ずにはいられない（する→せずに）／V ないで ＋ はいられない",
   "examples": [
    {
     "ja": "父が病気だと聞いて、国に帰らないではいられない。",
     "vi": "Nghe tin bố bị bệnh, tôi không thể không về nước.",
     "blank": "ないではいられない",
     "wrongBlanks": [
      "ないではおけない",
      "ないでもない",
      "ないわけにはいかない"
     ]
    },
    {
     "ja": "かわいい子犬を見ると、触らずにはいられない。",
     "vi": "Thấy chú chó con dễ thương là không thể không sờ.",
     "blank": "ずにはいられない",
     "wrongBlanks": [
      "ことはない",
      "わけがない",
      "ものではない"
     ]
    }
   ],
   "meaningWrongs": [
    "Không cần phải…",
    "Chưa chắc là…",
    "Không thể nào…"
   ],
   "connectionPractice": {
    "base": "笑う",
    "correct": "笑わずにはいられない",
    "wrongs": [
     "笑うずにはいられない",
     "笑わないずにはいられない",
     "笑いずにはいられない"
    ]
   },
   "usageWrongs": [
    "彼は寝ずにはいられない、元気だ。",
    "私は食べずにはいられない、おいしくない。",
    "明日は雨が降らずにはいられない。"
   ],
   "comparison": {
    "other": "〜ざるを得ない",
    "correct": "〜ずにはいられない: không kìm được (cảm xúc/ bản năng); 〜ざるを得ない: đành phải (hoàn cảnh ép buộc).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜ずにはいられない chỉ hoàn cảnh ép buộc, 〜ざるを得ない chỉ bản năng.",
     "〜ざるを得ない chỉ dùng cho người."
    ]
   },
   "similar": [
    "〜ざるを得ない",
    "〜ないわけにはいかない"
   ],
   "showcase": {
    "ja": "おいしそうな匂いがすると、つい食べずにはいられない。",
    "vi": "Hễ ngửi thấy mùi thơm ngon là tôi không nhịn được mà ăn.",
    "form": "ずにはいられない"
   }
  }
 },
 {
  "id": "G119",
  "lesson": "Bài 15",
  "text": "〜にほかならない",
  "meaning": "Chính là…/ Không gì khác ngoài…",
  "note": "Không phải là gì khác mà chính là cái này. Tương đồng 「に違いない」 nhưng dùng trong văn viết.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ にほかならない",
   "examples": [
    {
     "ja": "彼女が合格したのは努力の結果にほかならない。",
     "vi": "Việc cô ấy đỗ chính là kết quả của sự nỗ lực.",
     "blank": "にほかならない",
     "wrongBlanks": [
      "にすぎない",
      "に違いない",
      "に欠かせない"
     ]
    },
    {
     "ja": "彼の成功は、不断の努力の結果にほかならない。",
     "vi": "Thành công của anh ấy chính là kết quả của nỗ lực không ngừng.",
     "blank": "にほかならない",
     "wrongBlanks": [
      "にすぎない",
      "に違いない",
      "に欠かせない"
     ]
    }
   ],
   "meaningWrongs": [
    "Chỉ là N mà thôi",
    "Chắc chắn là N",
    "Không thể thiếu N"
   ],
   "connectionPractice": {
    "base": "結果",
    "correct": "結果にほかならない",
    "wrongs": [
     "結果のにほかならない",
     "結果をにほかならない",
     "結果でにほかならない"
    ]
   },
   "usageWrongs": [
    "彼は昨日、友達にほかならない。",
    "私は毎日、食べるにほかならない。",
    "雨にほかならない傘を使った。"
   ],
   "comparison": {
    "other": "〜にすぎない",
    "correct": "〜にほかならない: chính là (khẳng định, nhấn mạnh); 〜にすぎない: chỉ là (hạ thấp, giới hạn).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜にほかならない chỉ hạ thấp, 〜にすぎない chỉ khẳng định.",
     "〜にすぎない chỉ dùng với người."
    ]
   },
   "similar": [
    "〜にすぎない",
    "〜に違いない"
   ],
   "showcase": {
    "ja": "今回の失敗は、準備不足の結果にほかならない。",
    "vi": "Thất bại lần này chính là kết quả của việc chuẩn bị thiếu sót.",
    "form": "にほかならない"
   }
  }
 },
 {
  "id": "G120",
  "lesson": "Bài 15",
  "text": "〜割には・〜にしては",
  "meaning": "So với… thì khá là…/ Mặc dù… (thế nhưng)",
  "note": "思ったより〜だ: so với những gì mình nghĩ thì ngược lại. Dùng cho cả đánh giá tích cực lẫn tiêu cực. Ít dùng trong văn cứng.",
  "level": "N2",
  "grammar": {
   "connection": "V（普）／A い／A な N だ／N の ＋ 割には；V（普）／A な N だ ＋ にしては",
   "examples": [
    {
     "ja": "このスマホは高い割にはあまりよくない。",
     "vi": "Cái điện thoại này so với giá cao thì không tốt lắm.",
     "blank": "割には",
     "wrongBlanks": [
      "にとっては",
      "に対しては",
      "に限っては"
     ]
    },
    {
     "ja": "彼は、勉強しない割には成績がいい。",
     "vi": "Anh ấy so với việc không học thì thành tích lại tốt.",
     "blank": "割には",
     "wrongBlanks": [
      "にとっては",
      "に対しては",
      "に限っては"
     ]
    }
   ],
   "meaningWrongs": [
    "Vì quá… nên…",
    "Tùy theo N",
    "Chỉ riêng N thì…"
   ],
   "connectionPractice": {
    "base": "年",
    "correct": "年の割には",
    "wrongs": [
     "年をの割には",
     "年でのの割には",
     "年がの割には"
    ]
   },
   "usageWrongs": [
    "彼は勉強した割には、成績が悪かった、うれしい。",
    "この料理は安い割には、安くておいしくない。",
    "私は日本人にしては、日本語が下手だ。"
   ],
   "comparison": {
    "other": "〜にしては",
    "correct": "〜割には: so với (mức độ chuẩn) thì khác; 〜にしては: xét theo tư cách là… thì không như kỳ vọng.",
    "wrongs": [
     "Hai mẫu hoàn toàn trái nghĩa.",
     "〜割には chỉ danh từ chỉ người, 〜にしては chỉ danh từ chỉ vật.",
     "Hai mẫu đều chỉ nguyên nhân."
    ]
   },
   "similar": [
    "〜にしては",
    "〜わりに"
   ],
   "showcase": {
    "ja": "このレストランは、値段の割には量が多い。",
    "vi": "Nhà hàng này so với giá cả thì phần ăn khá nhiều.",
    "form": "割には"
   }
  }
 },
 {
  "id": "G121",
  "lesson": "Bài 15",
  "text": "〜抜きにしては",
  "meaning": "Không nói đến…/ Nếu không có… thì…",
  "note": "Không nói đến N (bỏ qua N); nếu không có N thì… Vế sau thường mang nghĩa tiêu cực: できない、V れない、不可能.",
  "level": "N2",
  "grammar": {
   "connection": "N は／N を ＋ 抜きにして（は）",
   "examples": [
    {
     "ja": "難しいことを抜きにして経済のこと教えて！",
     "vi": "Bỏ qua mấy chuyện khó, hãy giải thích về kinh tế cho tớ đi!",
     "blank": "抜きにして",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    },
    {
     "ja": "冗談は抜きにして、本題に入りましょう。",
     "vi": "Gác chuyện đùa sang một bên, chúng ta vào vấn đề chính nào.",
     "blank": "抜きにして",
     "wrongBlanks": [
      "にとって",
      "に対して",
      "に関して"
     ]
    }
   ],
   "meaningWrongs": [
    "Đối với N thì…",
    "Không bao gồm N",
    "Tùy theo N"
   ],
   "connectionPractice": {
    "base": "朝食",
    "correct": "朝食を抜きにして",
    "wrongs": [
     "朝食のを抜きにして",
     "朝食でを抜きにして",
     "朝食がを抜きにして"
    ]
   },
   "usageWrongs": [
    "彼は日本語を抜きにして、日本語が上手だ。",
    "私は食べるを抜きにして、寝た。",
    "彼の協力を抜きにしては、この仕事は成功した。"
   ],
   "comparison": {
    "other": "〜を除いて",
    "correct": "〜抜きにして: gác N sang một bên/ nếu không có N; 〜を除いて: ngoại trừ N.",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜抜きにして chỉ ngoại trừ, 〜を除いて chỉ gác lại.",
     "〜を除いて chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜を除いて",
    "〜なしで"
   ],
   "showcase": {
    "ja": "お世辞は抜きにして、率直な感想を聞かせてください。",
    "vi": "Bỏ qua lời khen xã giao, hãy cho tôi nghe cảm nghĩ thẳng thắn.",
    "form": "抜きにして"
   }
  }
 },
 {
  "id": "G122",
  "lesson": "Bài 15",
  "text": "〜向けだ",
  "legacyText": "〜向けだ（hướng tới）",
  "meaning": "Hướng đến…/ Dành cho… (được làm riêng cho đối tượng)",
  "note": "Suy nghĩ, tạo ra sản phẩm để phù hợp với một đối tượng nhất định.",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ 向けだ／N ＋ 向けに ＋ V",
   "examples": [
    {
     "ja": "このマンションは一人暮らしの高齢者向けに設計されています。",
     "vi": "Chung cư này được thiết kế dành cho người cao tuổi sống một mình.",
     "blank": "向けに",
     "wrongBlanks": [
      "向きに",
      "にとって",
      "に対して"
     ]
    },
    {
     "ja": "この雑誌は、二十代の女性向けに作られている。",
     "vi": "Tạp chí này được làm dành cho phụ nữ ở độ tuổi hai mươi.",
     "blank": "向けに",
     "wrongBlanks": [
      "向きに",
      "にとって",
      "に対して"
     ]
    }
   ],
   "meaningWrongs": [
    "Phù hợp bản chất với N",
    "Đối với N thì…",
    "Về N thì…"
   ],
   "connectionPractice": {
    "base": "子ども",
    "correct": "子ども向けに",
    "wrongs": [
     "子どもを向けに",
     "子どもで向けに",
     "子どもが向けに"
    ]
   },
   "usageWrongs": [
    "私は昨日向けに、友達に会った。",
    "彼は食べる向けに、寝ている。",
    "雨向けに、傘を使った。"
   ],
   "comparison": {
    "other": "〜向きだ",
    "correct": "〜向けだ: được làm riêng cho đối tượng N (chủ ý của người làm); 〜向きだ: phù hợp sẵn với N (tính chất tự nhiên).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜向けだ chỉ phù hợp tự nhiên, 〜向きだ chỉ làm riêng cho đối tượng.",
     "〜向きだ chỉ dùng cho quá khứ."
    ]
   },
   "similar": [
    "〜向きだ",
    "〜用"
   ],
   "showcase": {
    "ja": "この絵本は、三歳から五歳向けに作られている。",
    "vi": "Cuốn truyện tranh này được làm dành cho trẻ từ ba đến năm tuổi.",
    "form": "向けに"
   }
  }
 },
 {
  "id": "G123",
  "lesson": "Bài 15",
  "text": "〜向きだ",
  "legacyText": "〜向きだ（phù hợp）",
  "meaning": "Phù hợp với…/ Thích hợp cho…",
  "note": "Phù hợp, thích hợp với một đối tượng nào đó (bản chất sẵn phù hợp).",
  "level": "N2",
  "grammar": {
   "connection": "N ＋ 向きだ",
   "examples": [
    {
     "ja": "この本は読みやすいので、初心者向きだ。",
     "vi": "Cuốn sách này dễ đọc nên phù hợp với người mới bắt đầu.",
     "blank": "向きだ",
     "wrongBlanks": [
      "向けだ",
      "にとってだ",
      "に対してだ"
     ]
    },
    {
     "ja": "この仕事は、体力のある人向きだ。",
     "vi": "Công việc này phù hợp với người có thể lực.",
     "blank": "向きだ",
     "wrongBlanks": [
      "向けだ",
      "にとってだ",
      "に対してだ"
     ]
    }
   ],
   "meaningWrongs": [
    "Được làm riêng cho N",
    "Đối với N thì…",
    "Không chỉ N mà…"
   ],
   "connectionPractice": {
    "base": "初心者",
    "correct": "初心者向きだ",
    "wrongs": [
     "初心者向けるだ",
     "初心者向きのだ",
     "初心者に向きだ"
    ]
   },
   "usageWrongs": [
    "私は昨日向きだ、友達に会った。",
    "彼は食べる向きだ、寝ている。",
    "雨向きだ、傘を使った。"
   ],
   "comparison": {
    "other": "〜向けだ",
    "correct": "〜向きだ: phù hợp sẵn với N (tính chất); 〜向けだ: được làm riêng cho N (chủ ý).",
    "wrongs": [
     "Hai mẫu hoàn toàn đồng nghĩa.",
     "〜向きだ chỉ làm riêng cho đối tượng, 〜向けだ chỉ phù hợp tự nhiên.",
     "Hai mẫu đều chỉ quá khứ."
    ]
   },
   "similar": [
    "〜向けだ",
    "〜に適している"
   ],
   "showcase": {
    "ja": "このソファーは、座りやすくて長時間の仕事に向いている。",
    "vi": "Chiếc ghế sofa này dễ ngồi và phù hợp với công việc kéo dài.",
    "form": "向いている"
   }
  }
 }
];
