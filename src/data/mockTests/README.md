# Open Mock Exam Data Architecture (`src/data/mockTests/`)

Thư mục này lưu trữ các đề thi thử Kết thúc học phần (**KTHP CTD2 – 100 điểm**) dưới dạng các file `.json` độc lập.

Hệ thống tự động quét toàn bộ `src/data/mockTests/*.json` thông qua `import.meta.glob('./*.json', { eager: true })` trong [`index.ts`](./index.ts). **Chỉ cần thả thêm một file `.json` mới đúng cấu trúc vào thư mục này, đề thi sẽ tự động xuất hiện trong cả 2 chế độ *Thi thử Full Test* và *Luyện lẻ từng Part* mà không cần sửa bất kỳ dòng code UI nào.**

---

## 1. Cấu trúc chuẩn KTHP CTD2 (100 điểm / 60 phút)

Theo cấu trúc chính thức trên UEH LMS (`Cấu trúc bài thi KTHP.png`):

| Phần | Kỹ năng | Điểm | Thời lượng | Dạng câu hỏi chuẩn LMS |
| --- | --- | :---: | :---: | --- |
| **Part 1** | **Listening** | `20` | ~15 phút | Section 1: 5 câu MCQ (`5 × 2.0đ`) + Section 2: Note-taking 10 chỗ trống (`10 × 1.0đ`) |
| **Part 2** | **Vocabulary & Useful Language** | `30` | ~10 phút | 20 câu MCQ Từ vựng Units 1–6 & Hedging (`20 × 1.5đ`) |
| **Part 3** | **Reading Comprehension** | `20` | ~15 phút | 1 bài đọc + 4 MCQ (`8đ`) + 4 True/False/Not Given (`8đ`) + Điền từ bài đọc (`4đ`) |
| **Part 4** | **Writing (Argumentative Essay)** | `30` | 20 phút | Viết bài luận 200–250 từ + Bài mẫu tham khảo + Rubric tự chấm 30đ |

*(Parts 1–3 gộp thành bài trắc nghiệm khách quan `L_V_R = 70/100 marks` trong 40 phút; Part 4 `Writing = 30/100 marks` trong 20 phút).*

---

## 2. Cách thêm đề thi mới (`.json`)

1. Tạo file mới đặt tên theo thứ tự, ví dụ: `04-de-luyen-them-so-4.json`.
2. Khai báo metadata gốc theo interface `MockTestDefinition` trong [`types.ts`](./types.ts):

```json
{
  "id": "ctd2-mock-04",
  "order": 4,
  "code": "MOCK-04",
  "title": "Đề Thi Thử KTHP Số 04",
  "subtitle": "Tổng hợp Units 1–6 chuẩn cấu trúc UEH LMS",
  "badge": "Đề mở rộng",
  "sourceTag": "UEH CTD2 Practice",
  "durationMinutes": {
    "objectiveLvr": 40,
    "writing": 20,
    "fullExam": 60
  },
  "marks": {
    "listening": 20,
    "vocabulary": 30,
    "reading": 20,
    "objectiveTotal": 70,
    "writing": 30,
    "total": 100
  },
  "parts": {
    "listening": { "title": "Part 1: Listening", "points": 20, "sections": [] },
    "vocabulary": { "title": "Part 2: Vocabulary & Useful Language", "points": 30, "instruction": "...", "questions": [] },
    "reading": { "title": "Part 3: Reading Comprehension", "points": 20, "passage": { "title": "...", "instruction": "...", "paragraphs": [] }, "questions": [] },
    "writing": {
      "id": "w-04",
      "lmsNumber": 36,
      "points": 30,
      "durationMinutes": 20,
      "title": "WRITING an Argumentative Essay",
      "topicPrompt": "...",
      "wordRange": { "min": 200, "max": 250 },
      "structureGuide": [],
      "requirements": [],
      "suggestedAnswer": "...",
      "suggestedAnswerWordCount": 240
    }
  }
}
```

### 3. Các loại câu hỏi hỗ trợ trong `questions[]`

- **`"type": "mcq"` hoặc `"tfng"`**:
  - `lmsNumber`: Số thứ tự câu trên bảng điều hướng (ví dụ `1`, `7`, `27`, `31`).
  - `points`: Số điểm của câu (ví dụ `2` hoặc `1.5`).
  - `options`: Mảng các phương án lựa chọn.
  - `correctIndex`: Vị trí đáp án đúng (`0`-based).
  - `originalSentence` *(tuỳ chọn)*: Câu gốc dành cho dạng bài Hedging (*Indicating Possibility / Expressing Uncertainty / Balancing Perspectives*).
  - `explanationVi`: Lời giải chi tiết tiếng Việt (tự động lưu vào **Ngân hàng lỗi sai** nếu thí sinh làm sai).

- **`"type": "cloze"`** *(Note-taking / Fill-in-the-blank nhiều ô trống trên cùng 1 câu LMS)*:
  - `bullets`: Mảng các dòng ghi chú, đặt token `{{blankId}}` ngay tại vị trí cần render ô `<input>` inline.
  - `wordLimit`: Giới hạn số từ (ví dụ `1` cho quy tắc `ONE WORD ONLY`).
  - `blanks`: Danh sách từng ô trống `{ "blankId": "b1", "numberLabel": "(1)", "points": 1, "acceptedAnswers": ["positive"], "explanationVi": "..." }`.

- **Audio cho phần Listening (`sections[]`)**:
  - Nếu gắn với file audio có sẵn trong `public/audio/`, điền `"audioUrl": "/audio/track1.m4a"` (từ `track1.m4a` đến `track7.m4a`).
  - Nếu bài nghe trên LMS không xuất file `.m4a` rời, điền `"ttsScript": "..."` để trình phát âm thanh tự động đọc bài giảng bằng giọng học thuật tiếng Anh (hỗ trợ tua, chỉnh tốc độ `0.75x / 1x / 1.25x` và mở khóa Transcript song ngữ sau khi nộp bài).
