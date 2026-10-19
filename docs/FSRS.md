# Lịch ôn tập bằng FSRS

Từ phiên bản này, lịch ôn từ vựng và ngữ pháp do **FSRS** (Free Spaced Repetition Scheduler) tính, thay cho lịch cố định 1, 3, 7, 14, 30 ngày. Thư viện: [`ts-fsrs`](https://github.com/open-spaced-repetition/ts-fsrs) 5.4.2 (MIT, của cộng đồng open-spaced-repetition, Node ≥ 20). Gemini hoàn toàn không tham gia vào việc tính lịch.

## Cách hoạt động

- **Một thẻ cho mỗi từ/mẫu câu** (từ vựng và ngữ pháp dùng chung). Thẻ lưu trong `Word.srs.fsrs`: độ bền trí nhớ (stability), độ khó (difficulty), số lần ôn, số lần quên, trạng thái, ngày hạn.
- **Mỗi bài làm chỉ tạo đúng một lần ôn cho mỗi từ.** Một bài có tới 5 câu cho cùng một từ, nên các câu trả lời *lần đầu* của từ đó được gộp thành một điểm FSRS. Câu hỏi làm lại sau khi sai không tính vào lịch (giống trước đây).
- **Cách quy đổi điểm** (`wordGrade` trong `src/lib/session.ts`):
  - Có ít nhất một câu sai → **Again** (quên). Không bao giờ quy thành Hard khi người học thực sự không nhớ.
  - Tất cả đều đúng → mặc định **Good**.
  - Sau mỗi câu đúng, người học có thể bấm **Khó (2)**, **Tốt (3)**, **Dễ (4)** (hoặc phím 2/3/4). Điểm của từ là mức **thấp nhất** trong các câu đã đúng; chỉ khi mọi câu đều chọn "Dễ" mới ra **Easy**.
- **Đổi đánh giá trong cùng một bài** sẽ *thay thế* lần ôn đó chứ không cộng thêm: thẻ trước lần ôn được lưu kèm (`history[].before`) và tính lại từ đó, giữ nguyên thời điểm ôn đầu tiên. Vì vậy tải lại trang hay xử lý lại cùng một bài không ghi nhận trùng.
- **Cấu hình**: độ nhớ mong muốn (desired retention) **0.90**; tắt fuzz để kết quả lặp lại được và kiểm thử được; **bật bước học trong ngày**: từ mới hoặc từ quên quay lại sau **1 phút → 10 phút** (từ đã nhớ mà quên thì học lại sau 10 phút) rồi mới chuyển sang lịch theo ngày. Xem `src/lib/fsrs.ts`.
- **Thời điểm**: lịch tính theo thời điểm người học thực sự trả lời, không theo số lần mở app. Ôn quá hạn cho khoảng cách mới dài hơn ôn đúng hạn (đúng theo FSRS).
- **Đến hạn** (`isDue` trong `src/lib/srs.ts`): thẻ đang học / học lại đến hạn đúng giờ (tính bằng phút, nên một từ vừa quên có thể ôn lại ngay trong ngày); thẻ đã nhớ (hạn tính bằng ngày) đến hạn từ đầu ngày hạn theo giờ địa phương, ví dụ hạn lúc 21:00 ngày D đã đến hạn từ sáng ngày D. Giao diện không đổi: vẫn các thẻ thống kê (mới / đang học / đến hạn / đã thuộc) và các nút Ôn tập ngay, Luyện lại câu sai, Học từ mới.
- **"Đã thuộc"**: thẻ ở trạng thái Review có độ bền ≥ 21 ngày.

## Dữ liệu cũ và sao lưu

- Phiên bản cũ chỉ có `box`, `correctCount`, `incorrectCount`, `lastReviewed`, `nextReview` — **không có độ bền hay độ khó**, nên không thể dựng lại trạng thái FSRS chính xác. Những từ đã từng ôn được **ước lượng** (`migrateLeitnerSrs`): độ bền = khoảng cách lịch cũ, độ khó tăng theo tỉ lệ trả lời sai, giữ nguyên ngày hạn cũ. Thẻ ước lượng được đánh dấu `srs.migrated = 'leitner'` và sẽ tự hiệu chỉnh khi có các lần ôn thật. Từ chưa ôn lần nào không bị đụng tới.
- **Trước khi chuyển**, toàn bộ dữ liệu cũ được lưu vào kho `backups` của IndexedDB (giữ 3 bản mới nhất) và hiện thông báo kèm nút **Tải bản sao lưu** (file JSON nhập lại được ở tab Sao lưu). Không xóa nội dung, tiến độ hay lịch sử nào; `box` và `lastBoxUpDay` vẫn được giữ nguyên (chỉ không còn cập nhật).
- Chạy lại nhiều lần (tải lại trang) không đổi gì và không tạo thêm bản sao lưu.
- Cơ sở dữ liệu được nâng từ phiên bản 1 lên 2 (chỉ thêm kho `backups`, các kho cũ giữ nguyên).
- File sao lưu JSON nâng lên version 2 (thêm `srs.fsrs`, `srs.history`, `rating` của câu trả lời). File cũ (version 1) vẫn nhập được và được ước lượng như trên.

## File đã sửa / thêm

| File | Nội dung |
|---|---|
| `package.json`, `package-lock.json` | thêm `ts-fsrs@5.4.2` |
| `src/lib/fsrs.ts` (mới) | cấu hình FSRS, `scheduleReview`, `migrateLeitnerSrs` |
| `src/lib/srs.ts` | bỏ lịch Leitner; còn `isDue`, `wordStatus`, `isMastered`, `countAnswer` |
| `src/lib/session.ts` | `wordGrade`, `rateAnswer` |
| `src/lib/review.ts` | từ "yếu" dùng `isMastered` thay cho `box` |
| `src/lib/backup.ts` | đọc/ghi trạng thái FSRS, version 2, ước lượng khi nhập bản cũ |
| `src/storage/idb.ts` | DB version 2, kho `backups` |
| `src/storage/migrate.ts` (mới) | sao lưu rồi chuyển dữ liệu |
| `src/useAppData.ts` | ghi một lần ôn FSRS cho mỗi từ mỗi bài, `rate`, chạy migration lúc mở |
| `src/components/QuizRunner.tsx`, `src/App.tsx`, `src/styles.css` | nút Khó/Tốt/Dễ, thông báo sau khi chuyển |
| `src/types.ts` | `FsrsCardData`, `ReviewEntry`, `SessionAnswer.rating` |
| Test: `src/lib/fsrs.test.ts`, `src/storage/migrate.test.ts` (mới), `src/lib/lib.test.ts`, `src/storage/idb.test.ts` | |

## Lệnh đã chạy và kết quả

- `npm install ts-fsrs@5.4.2` — thành công.
- `npx tsc --noEmit` — không lỗi.
- `npx eslint .` — không lỗi.
- `npx vitest run` — **8 file, 142 test đạt**. Phần FSRS gồm: thẻ mới với Again/Hard/Good/Easy (khớp bộ lập lịch tham chiếu dựng riêng từ thư viện: 1 phút, 6 phút, 10 phút, 8 ngày), ôn lại trong cùng ngày (mới + Tốt → 10 phút rồi lên lịch theo ngày; quên → 1 phút; học lại sau khi quên → 10 phút), các khoảng cách tiếp theo không còn là 1/3/7/14/30, quên, ôn quá hạn, tính theo thời điểm thật, ghi nhận không trùng khi xử lý lại hoặc tải lại, đổi đánh giá trong cùng bài, múi giờ (Việt Nam và Los Angeles), dữ liệu cũ (ước lượng, chạy lại không đổi, file sao lưu version 1, khối FSRS hỏng), nâng cấp IndexedDB v1→v2 và thứ tự sao lưu trước khi chuyển.
- `npm run build` — thành công. Máy chủ dev đang chạy biên dịch được `main.tsx`, `App.tsx`, `useAppData.ts`, `fsrs.ts`, `migrate.ts` và `ts-fsrs` (HTTP 200).

## Hạn chế còn lại

- **Chưa kiểm thử giao diện bằng thao tác thật trong trình duyệt** (nút Khó/Tốt/Dễ, thông báo sau chuyển). Logic phía dưới đã có test; hãy dùng thử một bài và xem lịch ôn trong tab Từ vựng / Ngữ pháp.
- Thẻ ước lượng từ dữ liệu cũ **không chính xác**; vài tuần đầu lịch có thể lệch và sẽ tự điều chỉnh.
- Mỗi từ chỉ có **một thẻ** (không tách theo loại câu hỏi), và điểm được gộp từ nhiều câu, nên lịch phản ánh "nhớ cả từ" hơn là từng câu riêng lẻ.
- Chỉ tính lại được lần ôn **mới nhất** của một từ; nếu bạn đổi đánh giá trong một bài cũ khi đã có bài mới hơn cho từ đó, thay đổi được bỏ qua.
- Tham số FSRS dùng giá trị mặc định của thư viện, **chưa tối ưu theo dữ liệu cá nhân** (chưa có bước huấn luyện tham số). Độ nhớ mong muốn 0.90 cố định, chưa chỉnh được trên giao diện.
- Bước học trong ngày chỉ có hai mức (1 phút, 10 phút) và các con số này cố định trong code. Màn Tổng quan chỉ cập nhật số "đến hạn" khi bạn mở lại hoặc tải lại trang, không tự đếm lùi theo phút.
- Bản sao lưu tự động nằm trong IndexedDB của trình duyệt; xóa dữ liệu trình duyệt sẽ mất cả bản này, nên hãy tải file sao lưu khi thấy thông báo.
