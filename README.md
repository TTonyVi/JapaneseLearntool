# Luyện từ vựng JLPT N2

Ứng dụng web chạy cục bộ giúp người Việt ôn từ vựng tiếng Nhật: nhập từ → tạo 6 loại câu hỏi (nghĩa, Hán Việt, cách đọc, điền chỗ trống, cách dùng, từ đồng nghĩa) → làm từng câu, có giải thích tiếng Việt → lưu tiến độ và lịch ôn tập. Không cần đăng nhập hay backend để dùng.

## Chạy

```bash
npm install
npm run dev        # mở http://localhost:5173
```

Các lệnh khác: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Mở app không hiện terminal (Windows)

Chạy `.make-shortcut.ps1` một lần để tạo hai shortcut trên Desktop: **Luyen tu vung JLPT N2** (mở app chạy ngầm, không hiện terminal) và **Dung ung dung JLPT N2** (tắt app). Máy chủ AI được giám sát và tự khởi động lại nếu bị dừng; bấm lại shortcut mở app cũng tự bật lại thành phần nào đang thiếu. Log nằm ở `.app.log`.

## Cách dùng

1. Tab **Từ vựng**: dán một hoặc nhiều từ (mỗi dòng một từ, hoặc cách nhau bởi `,` `、` `;`). Bấm **Sửa** để bổ sung cách đọc, nghĩa, Hán Việt, câu ví dụ và đáp án nhiễu. Có nút **Thêm bộ từ mẫu (demo)** để thử ngay.
2. Tab **Luyện tập**: chọn chế độ (JLPT N2 / Thực dụng) và nguồn từ. Tất cả câu hỏi của các từ được trộn vào một bài. Phím `1`–`4` chọn đáp án, `Enter` sang câu kế.
3. Tab **Tổng quan**: số từ theo trạng thái, độ chính xác gần đây, ôn từ đến hạn, luyện lại câu sai.
4. Tab **Sao lưu**: xuất/nhập JSON (gộp hoặc thay thế, có xác nhận trước khi thay thế).

Nếu thiếu dữ liệu (ví dụ chưa có cách đọc hoặc chưa đủ đáp án nhiễu), câu hỏi tương ứng **không được tạo** và app nói rõ lý do thay vì bịa nội dung.

## Lịch ôn tập

Lịch ôn do **FSRS** (thư viện `ts-fsrs`, độ nhớ mong muốn 0.90, từ mới hoặc từ quên quay lại sau 1–10 phút trong cùng ngày) tính từ thời điểm bạn thực sự trả lời; không dùng lịch cố định 1/3/7/14/30 ngày. Mỗi từ có một thẻ, mỗi bài làm tạo đúng một lần ôn cho mỗi từ: có câu sai thì tính là **Quên (Again)**, còn lại mặc định **Tốt**; sau mỗi câu đúng bạn có thể bấm **Khó / Tốt / Dễ** (phím 2/3/4). Dữ liệu từ bản Leitner cũ được sao lưu tự động rồi chuyển sang FSRS ở dạng ước lượng. Chi tiết, danh sách file đã sửa, kết quả test và hạn chế: [docs/FSRS.md](docs/FSRS.md). Xem `src/lib/fsrs.ts`.

## Dữ liệu và sao lưu

Dữ liệu lưu trong IndexedDB của trình duyệt (theo origin, vd. `localhost:5173`). Xóa dữ liệu trình duyệt hoặc đổi cổng sẽ làm mất/không thấy dữ liệu, vì vậy hãy **xuất file JSON định kỳ** ở tab Sao lưu. Không có dữ liệu nào được gửi đi trừ khi bạn chủ động dùng tính năng AI.

## Tạo nội dung bằng AI (tùy chọn, Gemini)

App hoạt động đầy đủ không cần AI. Nếu muốn AI điền sẵn cách đọc, nghĩa, ví dụ và đáp án nhiễu:

1. `npm install`
2. Lấy khóa tại <https://aistudio.google.com/apikey>. Hạn mức miễn phí, model và giá có thể thay đổi; hãy kiểm tra tài liệu Gemini hiện hành. Claude Code chỉ giúp viết app, không tự cấp quyền dùng API.
3. Sao chép `.env.example` thành `.env` và điền `GEMINI_API_KEY` (và `GEMINI_MODEL` nếu cần). `.env` đã nằm trong `.gitignore`.
4. Chạy hai terminal: `npm run api` (máy chủ cục bộ, chỉ lắng nghe `127.0.0.1`) và `npm run dev`.
5. Tab **Từ vựng** → "Nội dung do AI" → tạo cho các từ chưa có nội dung → xem/sửa bản nháp → lưu.

Cách hoạt động:
- Chỉ máy chủ cục bộ gọi Gemini; khóa không có trong code frontend, localStorage, dữ liệu xuất hay Git.
- Kết quả được **validate** (`src/lib/aiContent.ts`), tối đa **một lần sửa** nếu lỗi, và chỉ lưu sau khi bạn xem lại. Mục chưa chắc (cấp độ JLPT, Hán Việt) được đánh dấu "chưa xác minh".
- Nội dung được tạo một lần rồi lưu lại; làm bài và ôn tập **không** gọi AI. "Tạo lại bằng AI" luôn do bạn bấm, giữ nguyên lịch sử và thống kê.
- Khi AI lỗi (thiếu khóa, quota, timeout, JSON sai) app báo bằng tiếng Việt và vẫn dùng được dữ liệu đã lưu / nhập thủ công.

Kiểm thử thủ công khuyến nghị: thử một từ rồi nhiều từ, tắt `.env` để xem thông báo thiếu khóa, kiểm tra tab Network không chứa khóa.

## Ngữ pháp

Tab **Ngữ pháp** có luồng riêng, tách khỏi từ vựng: thêm mẫu câu (mỗi dòng một mẫu), dùng AI hoặc nhập tay để điền ý nghĩa, cách kết hợp, cách dùng, ví dụ và đáp án nhiễu. Luyện tập ngữ pháp toàn bằng **trắc nghiệm** (5 loại: ý nghĩa, cách kết hợp, điền mẫu câu, cách dùng, so sánh mẫu gần nghĩa), dùng chung lịch ôn, làm lại câu sai và sao lưu. Nội dung AI cho ngữ pháp luôn qua bước xem/sửa trước khi lưu; hãy đối chiếu sách hoặc từ điển vì ngữ pháp dễ sai tinh vi.

### Bộ ngữ pháp N2 có sẵn

Nút **Nạp bộ ngữ pháp N2 có sẵn** trong tab Ngữ pháp thêm 123 mẫu từ `docs/N2_nguphap_anki.txt` (kèm ví dụ thứ hai, đáp án nhiễu, câu dùng sai, so sánh mẫu gần nghĩa). Chỉ nạp mẫu chưa có, không ghi đè. Phần bổ sung nằm ở `scripts/n2-grammar/part*.json`; sửa xong chạy `node scripts/build-n2-grammar.mjs` để sinh lại `src/data/n2Grammar.ts` (có kiểm tra cấu trúc).

## Hạn chế đã biết

- Đáp án nhiễu và câu sai cần do bạn (hoặc AI) cung cấp; app chỉ tự bổ sung từ các từ khác trong danh sách.
- Phần giải thích sau mỗi câu được dựng từ dữ liệu của từ (nghĩa, đọc, Hán Việt, ví dụ, ghi chú); giải thích riêng từng câu của AI không được lưu.
- Chưa có test giao diện tự động (React component); logic, lưu trữ và lớp AI đã có test.
- Bộ từ mẫu để cấp độ JLPT là "chưa xác minh". Hán Việt/nghĩa nên được kiểm tra bằng từ điển.
- Xóa một từ giữ lại lịch sử làm bài của từ đó trong thống kê chính xác.
- Chưa đóng gói `.exe` (chỉ khi bạn yêu cầu).
