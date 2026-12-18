// Comprehensive UEH CTD2 Theory & Study Guide Data (Units 1–6)
// Consistent with UEH CTD2 Book 2 (3rd Edition):
// - Core KTHP Listening & Vocabulary Focus: Units 2, 4, 6
// - Core KTHP Reading & Writing Focus: Units 1, 3, 5

export type ExamFocusType = 'listening-vocab' | 'reading-writing';

export interface TheoryConceptCard {
  id: string;
  titleEn: string;
  titleVi: string;
  badge?: string;
  summaryVi: string;
  bullets: string[];
}

export interface TheoryTableData {
  id: string;
  titleVi: string;
  subtitleVi?: string;
  headers: string[];
  rows: string[][];
}

export interface TheoryFormulaStep {
  code: string;
  titleEn: string;
  titleVi: string;
  descriptionVi: string;
  exampleEn: string;
  colorTone?: 'emerald' | 'apricot' | 'sky' | 'indigo' | 'rose';
}

export interface TheoryFormulaBlock {
  id: string;
  titleVi: string;
  subtitleVi: string;
  steps: TheoryFormulaStep[];
}

export interface TheoryExpressionItem {
  categoryVi: string;
  phraseEn: string;
  usageVi: string;
}

export interface TheoryCoreVocab {
  word: string;
  pos: string;
  ipa: string;
  meaningVi: string;
  exampleEn: string;
}

export interface TheoryUnitData {
  unit: number;
  code: string;
  shortTitle: string;
  titleEn: string;
  titleVi: string;
  examFocus: ExamFocusType;
  examFocusLabel: string;
  overviewVi: string;
  diagramCaptionVi: string;
  concepts: TheoryConceptCard[];
  tables: TheoryTableData[];
  formulaBlock: TheoryFormulaBlock;
  expressions: TheoryExpressionItem[];
  examTipsVi: string[];
  coreVocab: TheoryCoreVocab[];
}

export const THEORY_UNITS: TheoryUnitData[] = [
  // =========================================================================
  // UNIT 1: EMERGING MEDIA & COMMUNICATION
  // =========================================================================
  {
    unit: 1,
    code: 'Unit 1',
    shortTitle: 'Emerging Media',
    titleEn: 'Emerging Media & Communication',
    titleVi: 'Truyền thông mới nổi & Giao tiếp số',
    examFocus: 'reading-writing',
    examFocusLabel: '★ KTHP Đọc/Viết',
    overviewVi:
      'Khám phá hành trình tiến hóa từ báo in truyền thống đến mạng xã hội, AR/VR và Metaverse; đồng thời nắm vững công thức viết bài luận tranh luận 4 đoạn (Argumentative Essay) chuẩn B2–C1 của UEH CTD2.',
    diagramCaptionVi:
      'Sơ đồ tiến hóa truyền thông (7 cột mốc) & Cấu trúc 4 đoạn chuẩn cho bài luận Argumentative Essay.',
    concepts: [
      {
        id: 'u1-c1',
        titleEn: 'Media Convergence & Interactivity',
        titleVi: 'Hội tụ truyền thông & Tính tương tác hai chiều',
        badge: 'Key Concept',
        summaryVi:
          'Truyền thông mới nổi kết hợp văn bản, âm thanh, video và thuật toán cá nhân hóa trên cùng một nền tảng số.',
        bullets: [
          'Two-way communication: Người xem không chỉ tiêu thụ thụ động mà trở thành người sáng tạo nội dung (prosumers).',
          'Algorithmic curation: Nội dung được phân phối theo hành vi người dùng, làm tăng mức độ gắn kết nhưng dễ tạo buồng vang thông tin (echo chambers).',
          'Immersive experiences: AR/VR và Metaverse xóa nhòa ranh giới giữa không gian vật lý và kỹ thuật số.',
        ],
      },
      {
        id: 'u1-c2',
        titleEn: 'Opportunities vs. Digital Challenges',
        titleVi: 'Cơ hội & Thách thức của Truyền thông số',
        badge: 'Essay Ideas',
        summaryVi:
          'Nguồn ý tưởng trọng tâm cho bài Reading & Writing về tác động của mạng xã hội và AI-generated media.',
        bullets: [
          'Ưu điểm: Dân chủ hóa thông tin, kết nối toàn cầu tức thì, hỗ trợ học tập và sáng tạo nội dung chi phí thấp.',
          'Rủi ro: Tin giả (misinformation/disinformation), deepfake, xâm phạm quyền riêng tư và giảm khả năng tập trung sâu.',
          'Giải pháp cân bằng: Nâng cao năng lực truyền thông số (digital media literacy) và khung pháp lý minh bạch cho nội dung AI.',
        ],
      },
    ],
    tables: [
      {
        id: 'u1-t1',
        titleVi: 'So sánh Truyền thông Truyền thống vs. Truyền thông Mới nổi',
        subtitleVi: 'Bảng đối chiếu thường dùng để lập luận và paraphrase trong bài Đọc/Viết Unit 1',
        headers: ['Tiêu chí', 'Traditional Media (Truyền thống)', 'Emerging Media (Mới nổi)'],
        rows: [
          ['Kênh tiêu biểu', 'Newspaper, Radio, Broadcast TV, Print Magazines', 'Social Media, Podcasts, Streaming, AR/VR, Metaverse'],
          ['Chiều giao tiếp', 'One-way (Một chiều: từ tòa soạn/đài đến khán giả)', 'Two-way & Interactive (Hai chiều: bình luận, chia sẻ, livestream)'],
          ['Tốc độ cập nhật', 'Theo lịch xuất bản cố định (hàng ngày/giờ phát sóng)', 'Real-time (Thời gian thực, lan truyền trong vài giây)'],
          ['Người tạo nội dung', 'Nhà báo, biên tập viên chuyên nghiệp (Gatekeepers)', 'Bất kỳ ai (User-Generated Content & AI-generated media)'],
          ['Kiểm chứng thông tin', 'Quy trình biên tập chặt chẽ, độ tin cậy thường cao hơn', 'Khó kiểm soát, dễ phát sinh fake news & algorithmic bias'],
          ['Chi phí tiếp cận', 'Chi phí sản xuất và quảng cáo cao', 'Chi phí thấp, nhắm mục tiêu chính xác (micro-targeting)'],
        ],
      },
    ],
    formulaBlock: {
      id: 'u1-f1',
      titleVi: 'Công thức 4 đoạn Argumentative Essay (Chuẩn 30 điểm KTHP)',
      subtitleVi: 'Áp dụng cho dạng bài thảo luận quan điểm / đồng ý hay không đồng ý (~250–300 từ)',
      steps: [
        {
          code: 'P1',
          titleEn: 'Introduction (Hook + Background + Thesis)',
          titleVi: 'Mở bài: Dẫn dắt + Bối cảnh + Luận điểm chính',
          descriptionVi:
            'Paraphrase đề bài (không chép nguyên văn), nêu bối cảnh truyền thông hiện đại và chốt rõ lập trường kèm 2 hướng lập luận.',
          exampleEn:
            'While emerging media platforms have revolutionized global communication, I contend that their benefits outweigh the drawbacks provided that digital literacy is prioritized.',
          colorTone: 'emerald',
        },
        {
          code: 'P2',
          titleEn: 'Body 1 — Supporting Argument (PEEL)',
          titleVi: 'Thân bài 1: Luận điểm ủng hộ theo cấu trúc PEEL',
          descriptionVi:
            'Point (Câu chủ đề) → Explanation (Giải thích cơ chế) → Evidence/Example (Ví dụ thực tế) → Link (Kết nối lại luận điểm).',
          exampleEn:
            'A primary advantage of interactive platforms is the democratization of knowledge, which enables learners worldwide to access real-time educational resources at minimal cost.',
          colorTone: 'sky',
        },
        {
          code: 'P3',
          titleEn: 'Body 2 — Counterargument & Refutation',
          titleVi: 'Thân bài 2: Phản biện & Bác bỏ (Điểm C1)',
          descriptionVi:
            'Thừa nhận quan điểm đối lập một cách khách quan bằng ngôn ngữ rào đón (hedging), sau đó phản biện lại thuyết phục.',
          exampleEn:
            'Admittedly, critics argue that social media accelerates misinformation; however, this risk can be substantially mitigated through AI fact-checking tools and strict platform accountability.',
          colorTone: 'apricot',
        },
        {
          code: 'P4',
          titleEn: 'Conclusion (Restate Thesis + Synthesis + Outlook)',
          titleVi: 'Kết bài: Khẳng định lại luận điểm & Khuyến nghị',
          descriptionVi:
            'Diễn đạt lại Thesis bằng từ vựng khác, tóm tắt 2 ý chính và đưa ra khuyến nghị hoặc tầm nhìn tương lai (không thêm ý mới).',
          exampleEn:
            'In conclusion, although emerging media poses undeniable ethical challenges, responsible governance and media literacy will allow society to harness its transformative potential.',
          colorTone: 'indigo',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'Nêu quan điểm (Thesis)',
        phraseEn: 'This essay argues that... / It is compellingly evident that...',
        usageVi: 'Dùng ở câu cuối Mở bài để chốt lập trường rõ ràng, trang trọng.',
      },
      {
        categoryVi: 'Phản biện (Concession)',
        phraseEn: 'Admittedly, ... / While it is undeniable that ..., one must also consider...',
        usageVi: 'Dùng ở đầu Body 2 để thể hiện tư duy đa chiều (critical thinking) bậc C1.',
      },
      {
        categoryVi: 'Bác bỏ (Refutation)',
        phraseEn: 'Nevertheless, this perspective overlooks the fact that...',
        usageVi: 'Chuyển mạch sắc bén từ ý đối lập quay về bảo vệ quan điểm của bạn.',
      },
      {
        categoryVi: 'Kết nối nhân quả',
        phraseEn: 'Consequently, ... / This, in turn, fosters...',
        usageVi: 'Tăng điểm Coherence & Cohesion khi giải thích chuỗi tác động.',
      },
    ],
    examTipsVi: [
      'Trong đề Reading Unit 1, chú ý các từ đồng nghĩa giữa bài đọc và câu hỏi (ví dụ: pervasive ↔ widespread, interactive ↔ participatory).',
      'Khi viết Argumentative Essay, luôn có ít nhất 1 đoạn Counterargument + Refutation để chạm band C1 (24–30/30 điểm).',
      'Tránh tuyệt đối từ ngữ tuyệt đối hóa (always, never, everyone) — hãy kết hợp hedging như tend to, is likely to.',
    ],
    coreVocab: [
      {
        word: 'emerging media',
        pos: 'n. phr.',
        ipa: '/ɪˈmɜː.dʒɪŋ ˈmiː.di.ə/',
        meaningVi: 'truyền thông mới nổi (nền tảng số, tương tác, AR/VR)',
        exampleEn: 'Emerging media has reshaped how young audiences consume daily news.',
      },
      {
        word: 'media convergence',
        pos: 'n. phr.',
        ipa: '/ˈmiː.di.ə kənˈvɜː.dʒəns/',
        meaningVi: 'sự hội tụ truyền thông trên nền tảng số',
        exampleEn: 'Media convergence allows smartphones to combine print, audio, and live video.',
      },
      {
        word: 'misinformation',
        pos: 'n.',
        ipa: '/ˌmɪs.ɪn.fəˈmeɪ.ʃən/',
        meaningVi: 'thông tin sai lệch (chưa chắc cố ý)',
        exampleEn: 'Rapid sharing on social networks can amplify misinformation during crises.',
      },
      {
        word: 'echo chamber',
        pos: 'n. phr.',
        ipa: '/ˈek.əʊ ˌtʃeɪm.bər/',
        meaningVi: 'buồng vang thông tin (chỉ tiếp xúc quan điểm giống mình)',
        exampleEn: 'Recommendation algorithms may trap users inside ideological echo chambers.',
      },
      {
        word: 'immersive',
        pos: 'adj.',
        ipa: '/ɪˈmɜː.sɪv/',
        meaningVi: 'nhập vai, tạo cảm giác đắm chìm',
        exampleEn: 'Virtual reality offers an immersive storytelling experience for journalism.',
      },
      {
        word: 'digital literacy',
        pos: 'n. phr.',
        ipa: '/ˈdɪdʒ.ɪ.təl ˈlɪt.ər.ə.si/',
        meaningVi: 'năng lực hiểu biết và đánh giá thông tin số',
        exampleEn: 'Schools should prioritize digital literacy to help students spot deepfakes.',
      },
      {
        word: 'AI-generated media',
        pos: 'n. phr.',
        ipa: '/ˌeɪ.aɪ ˈdʒen.ə.reɪ.tɪd ˈmiː.di.ə/',
        meaningVi: 'nội dung truyền thông do AI tạo ra',
        exampleEn: 'AI-generated media lowers production barriers for independent creators.',
      },
      {
        word: 'ubiquitous',
        pos: 'adj.',
        ipa: '/juːˈbɪk.wɪ.təs/',
        meaningVi: 'phổ biến khắp nơi, có mặt ở mọi nơi',
        exampleEn: 'Short-form video platforms have become ubiquitous among university students.',
      },
    ],
  },

  // =========================================================================
  // UNIT 2: HUMAN-COMPUTER INTERACTION (HCI)
  // =========================================================================
  {
    unit: 2,
    code: 'Unit 2 ★',
    shortTitle: 'HCI & Hedging',
    titleEn: 'Human-Computer Interaction (HCI)',
    titleVi: 'Tương tác Người – Máy (Trọng tâm KTHP)',
    examFocus: 'listening-vocab',
    examFocusLabel: '★ KTHP Nghe/Từ vựng',
    overviewVi:
      'Unit trọng tâm thi KTHP Nghe & Từ vựng! Nắm chắc 3 trụ cột cốt lõi của HCI, 8 loại hình giao diện tương tác người–máy phổ biến, và bảng chuyển đổi Ngôn ngữ Trực tiếp → Ngôn ngữ Rào đón (Hedging Language) cho bài học thuật.',
    diagramCaptionVi:
      'Sơ đồ mạng 8 loại hình HCI quanh trục User ↔ Computer & Biến đổi câu Trực tiếp sang Hedged.',
    concepts: [
      {
        id: 'u2-c1',
        titleEn: '3 Pillars of HCI',
        titleVi: '3 Trụ cột cốt lõi của Tương tác Người – Máy',
        badge: 'Core KTHP',
        summaryVi:
          'HCI là lĩnh vực liên ngành kết hợp Khoa học máy tính, Tâm lý học nhận thức và Thiết kế để tối ưu hóa trải nghiệm giữa con người và hệ thống.',
        bullets: [
          '1. Human / User (Con người): Năng lực nhận thức, trí nhớ, giác quan, ngữ cảnh sử dụng và khả năng tiếp cận (accessibility).',
          '2. Computer / System (Hệ thống): Phần cứng, phần mềm, cảm biến, tốc độ phản hồi và giao diện hiển thị (UI).',
          '3. Interaction (Sự tương tác): Quy trình đầu vào/đầu ra (input–output), phản hồi tức thì (feedback), tính dễ dùng (usability) và công thái học (ergonomics).',
        ],
      },
      {
        id: 'u2-c2',
        titleEn: '8 Types of HCI Interfaces',
        titleVi: '8 Loại hình Giao diện HCI cần thuộc lòng',
        badge: 'Listening Focus',
        summaryVi:
          'Bài nghe & trắc nghiệm từ vựng Unit 2 thường mô tả đặc điểm hoặc ví dụ thực tế để bạn chọn đúng loại giao diện HCI.',
        bullets: [
          'GUI (Graphical UI): Biểu tượng, cửa sổ, menu, con trỏ (Windows, macOS) — trực quan, dễ học.',
          'CLI (Command-Line Interface): Nhập dòng lệnh văn bản (Terminal, Bash) — nhanh, mạnh cho lập trình viên nhưng khó nhớ cú pháp.',
          'Voice / VUI (Voice UI): Điều khiển bằng giọng nói tự nhiên (Siri, Alexa) — rảnh tay (hands-free).',
          'Touch & Gesture UI: Chạm đa điểm, vuốt, cử chỉ tay (Smartphone, Kinect) — tự nhiên, trực tiếp.',
          'AR / VR (Spatial UI): Thực tế tăng cường & thực tế ảo (Apple Vision Pro, Meta Quest) — tương tác không gian 3D.',
          'BCI (Brain-Computer Interface): Kết nối trực tiếp tín hiệu não bộ với máy tính (Neuralink, hỗ trợ người khuyết tật).',
          'Wearable / Ubiquitous UI: Thiết bị đeo thông minh (Smartwatch, cảm biến IoT) — tích hợp liền mạch vào đời sống.',
          'Conversational / AI UI: Giao diện hội thoại thông minh thích ứng ngữ cảnh (ChatGPT, AI Copilots).',
        ],
      },
    ],
    tables: [
      {
        id: 'u2-t1',
        titleVi: 'Bảng chuyển đổi Direct → Hedged Language (Ngôn ngữ Rào đón Học thuật)',
        subtitleVi: 'Kỹ năng bắt buộc trong bài LMS Hedging Quiz & viết luận C1 CTD2',
        headers: ['Nhóm công cụ Hedging', 'Direct (Quá khẳng định ✗)', 'Hedged (Học thuật C1 ✓)', 'Từ khóa mẫu'],
        rows: [
          [
            'Modal Verbs (Động từ khuyết thiếu)',
            'Poor UI design causes user frustration.',
            'Poor UI design may / can / could lead to user frustration.',
            'may, might, could, would',
          ],
          [
            'Lexical Verbs (Động từ nhận định)',
            'Voice interfaces replace keyboards in offices.',
            'Voice interfaces appear to / tend to complement keyboards in offices.',
            'seem, appear, tend to, suggest, indicate',
          ],
          [
            'Adverbs & Adjectives (Trạng/Tính từ)',
            'BCI technology is safe and accurate.',
            'BCI technology is relatively safe and potentially accurate.',
            'likely, plausible, possibly, arguably, relatively',
          ],
          [
            'Approximators (Từ ước lượng)',
            'All students prefer touchscreen devices.',
            'A majority of / Many students tend to prefer touchscreen devices.',
            'most, many, a significant proportion of, often',
          ],
          [
            'Introductory Clauses (Mệnh đề dẫn)',
            'Ergonomic design increases productivity by 30%.',
            'Research suggests that ergonomic design is likely to boost productivity.',
            'Evidence indicates that..., It is widely believed that...',
          ],
        ],
      },
    ],
    formulaBlock: {
      id: 'u2-f1',
      titleVi: 'Quy trình 4 bước thiết kế lấy người dùng làm trung tâm (User-Centered Design)',
      subtitleVi: 'Thường xuất hiện trong bài Listening/Gap-fill về quy trình phát triển giao diện HCI',
      steps: [
        {
          code: '01',
          titleEn: 'Understand Context & User Needs',
          titleVi: 'Nghiên cứu người dùng & ngữ cảnh',
          descriptionVi: 'Phỏng vấn, quan sát người dùng thật để xác định mục tiêu, khó khăn (pain points) và yêu cầu trợ năng.',
          exampleEn: 'Designers begin by conducting ethnographic interviews to identify cognitive bottlenecks.',
          colorTone: 'emerald',
        },
        {
          code: '02',
          titleEn: 'Design Wireframes & Prototypes',
          titleVi: 'Phác thảo nguyên mẫu giao diện',
          descriptionVi: 'Tạo bản mẫu từ mức thấp (wireframe) đến tương tác cao (interactive prototype) theo nguyên lý trực quan.',
          exampleEn: 'Low-fidelity prototypes enable rapid exploration of layout alternatives before coding.',
          colorTone: 'sky',
        },
        {
          code: '03',
          titleEn: 'Conduct Usability Testing',
          titleVi: 'Kiểm thử khả năng sử dụng',
          descriptionVi: 'Đo thời gian hoàn thành tác vụ, tỷ lệ lỗi và thu thập phản hồi định tính từ người dùng thực tế.',
          exampleEn: 'Usability testing revealed that participants struggled to locate the accessibility toggle.',
          colorTone: 'apricot',
        },
        {
          code: '04',
          titleEn: 'Iterate & Refine',
          titleVi: 'Cải tiến lặp lại liên tục',
          descriptionVi: 'Điều chỉnh giao diện dựa trên dữ liệu kiểm thử để giảm tải nhận thức (cognitive load) và nâng cao trải nghiệm.',
          exampleEn: 'Through iterative refinement, the system achieved an intuitive, frictionless workflow.',
          colorTone: 'indigo',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'Mô tả tính dễ dùng',
        phraseEn: 'user-friendly / intuitive / seamless / frictionless interface',
        usageVi: 'Dùng khi đánh giá giao diện dễ học, không gây cản trở cho người mới.',
      },
      {
        categoryVi: 'Nói về tải nhận thức',
        phraseEn: 'reduce cognitive load / minimize user error',
        usageVi: 'Diễn đạt lợi ích cốt lõi của một thiết kế HCI tốt.',
      },
      {
        categoryVi: 'Rào đón học thuật',
        phraseEn: 'It is plausible that... / Empirical findings suggest that...',
        usageVi: 'Giúp câu văn Writing khách quan, tránh lỗi overgeneralization.',
      },
    ],
    examTipsVi: [
      'Unit 2 là TRỌNG TÂM KTHP Nghe & Từ vựng: nhớ kỹ cặp từ dễ nhầm như usability (tính dễ dùng) vs. accessibility (khả năng tiếp cận cho người khuyết tật).',
      'Khi làm bài nghe về 8 loại HCI, bắt nhanh từ khóa nhận diện: "syntax/text" → CLI, "hands-free/speech" → VUI, "neural signals" → BCI, "icons/menus" → GUI.',
      'Trong bài kiểm tra Hedging trên LMS, loại bỏ các đáp án chứa từ cực đoan (definitely, proves, 100%, always) và chọn câu có modal/lexical hedging.',
    ],
    coreVocab: [
      {
        word: 'usability',
        pos: 'n.',
        ipa: '/ˌjuː.zəˈbɪl.ə.ti/',
        meaningVi: 'tính dễ sử dụng, mức độ hiệu quả và hài lòng khi dùng hệ thống',
        exampleEn: 'High usability ensures that first-time users can complete tasks without training.',
      },
      {
        word: 'ergonomics',
        pos: 'n.',
        ipa: '/ˌɜː.ɡəˈnɒm.ɪks/',
        meaningVi: 'công thái học (thiết kế phù hợp sinh lý & tư thế con người)',
        exampleEn: 'Poor workstation ergonomics can contribute to repetitive strain injuries.',
      },
      {
        word: 'intuitive',
        pos: 'adj.',
        ipa: '/ɪnˈtjuː.ɪ.tɪv/',
        meaningVi: 'trực quan, dễ hiểu ngay theo bản năng',
        exampleEn: 'Swipe gestures make modern mobile operating systems highly intuitive.',
      },
      {
        word: 'accessibility',
        pos: 'n.',
        ipa: '/əkˌses.əˈbɪl.ə.ti/',
        meaningVi: 'khả năng tiếp cận (hỗ trợ người khuyết tật, thị lực/thính lực yếu)',
        exampleEn: 'Screen readers and high-contrast modes are vital for web accessibility.',
      },
      {
        word: 'cognitive load',
        pos: 'n. phr.',
        ipa: '/ˈkɒɡ.nə.tɪv ləʊd/',
        meaningVi: 'tải nhận thức (lượng nỗ lực trí óc cần để xử lý giao diện)',
        exampleEn: 'Cluttered dashboards tend to increase cognitive load and slow decision-making.',
      },
      {
        word: 'haptic feedback',
        pos: 'n. phr.',
        ipa: '/ˈhæp.tɪk ˈfiːd.bæk/',
        meaningVi: 'phản hồi xúc giác (rung nhẹ khi chạm nút trên màn hình)',
        exampleEn: 'Haptic feedback confirms button presses on glass touchscreens.',
      },
      {
        word: 'brain-computer interface',
        pos: 'n. phr.',
        ipa: '/breɪn kəmˈpjuː.tər ˈɪn.tə.feɪs/',
        meaningVi: 'giao diện não – máy tính (BCI)',
        exampleEn: 'Brain-computer interfaces may help paralyzed patients control robotic limbs.',
      },
      {
        word: 'prototype',
        pos: 'n.',
        ipa: '/ˈprəʊ.tə.taɪp/',
        meaningVi: 'nguyên mẫu thử nghiệm ban đầu',
        exampleEn: 'The UX team tested three interactive prototypes with target customers.',
      },
    ],
  },

  // =========================================================================
  // UNIT 3: URBANIZING PLANET & SUSTAINABLE URBAN DESIGN
  // =========================================================================
  {
    unit: 3,
    code: 'Unit 3',
    shortTitle: 'Urban Design',
    titleEn: 'Urbanizing Planet & Sustainable Urban Design',
    titleVi: 'Đô thị hóa & Thiết kế Đô thị Bền vững',
    examFocus: 'reading-writing',
    examFocusLabel: '★ KTHP Đọc/Viết',
    overviewVi:
      'Phân tích các thách thức cốt lõi của quá trình đô thị hóa nhanh và ánh xạ trực tiếp sang các giải pháp quy hoạch bền vững; đồng thời rèn kỹ thuật Compare & Contrast và 5 chiến lược Paraphrase chuẩn C1.',
    diagramCaptionVi:
      'Sơ đồ ánh xạ 5 Vấn đề Đô thị hóa (trái) → 5 Giải pháp Thiết kế Đô thị Bền vững (phải).',
    concepts: [
      {
        id: 'u3-c1',
        titleEn: 'Rapid Urbanization Pressures',
        titleVi: 'Áp lực từ Đô thị hóa nhanh',
        badge: 'Problem Analysis',
        summaryVi:
          'Hơn 55% dân số toàn cầu đang sống ở đô thị (dự kiến gần 70% vào 2050), tạo sức ép lớn lên hạ tầng, khí hậu và chất lượng sống.',
        bullets: [
          'Traffic congestion & air pollution do phụ thuộc quá mức vào phương tiện cá nhân.',
          'Urban Heat Island (Đảo nhiệt đô thị): Bê tông, nhựa đường hấp thụ nhiệt làm nhiệt độ nội đô cao hơn ngoại ô 2–5°C.',
          'Urban sprawl (Đô thị hóa tràn lan): Mở rộng thiếu kiểm soát làm mất đất nông nghiệp và tăng chi phí hạ tầng.',
        ],
      },
      {
        id: 'u3-c2',
        titleEn: 'Sustainable Urban Design Principles',
        titleVi: 'Nguyên lý Thiết kế Đô thị Bền vững',
        badge: 'Solution Mapping',
        summaryVi:
          'Quy hoạch đô thị thế kỷ 21 hướng tới phát thải ròng bằng 0 (net-zero), khả năng chống chịu khí hậu (climate resilience) và không gian vì con người.',
        bullets: [
          'Transit-Oriented Development (TOD): Tập trung khu dân cư, thương mại mật độ cao quanh ga metro và trục giao thông công cộng.',
          'Biophilic & Sponge Cities: Mái nhà xanh, rừng đô thị, vỉa hè thấm nước giúp làm mát tự nhiên và chống ngập úng.',
          'Mixed-Use Compact Cities (15-Minute City): Kết hợp nhà ở, văn phòng, công viên trong bán kính đi bộ/xe đạp 15 phút.',
        ],
      },
    ],
    tables: [
      {
        id: 'u3-t1',
        titleVi: 'Ánh xạ Vấn đề Đô thị → Giải pháp Bền vững & Từ khóa Reading/Writing',
        subtitleVi: 'Dùng trực tiếp cho dạng Problem–Solution Essay và Matching Headings/Solutions trong Reading',
        headers: ['Vấn đề đô thị (Urban Problem)', 'Hệ quả chính', 'Giải pháp bền vững (Sustainable Solution)', 'Ví dụ thực tiễn'],
        rows: [
          ['Traffic Congestion (Ùn tắc giao thông)', 'Ô nhiễm không khí, lãng phí thời gian & nhiên liệu', 'TOD, Metro, BRT & Bike-friendly lanes', 'Copenhagen, Singapore MRT'],
          ['Urban Heat Island (Đảo nhiệt đô thị)', 'Tăng nhu cầu điều hòa, sốc nhiệt mùa hè', 'Green Roofs, Vertical Forests, Urban Parks', 'Bosco Verticale (Milan), Singapore Garden City'],
          ['High Energy & Carbon Footprint', 'Phát thải khí nhà kính từ tòa nhà cũ', 'Net-Zero Buildings, Solar Microgrids, Retrofitting', 'Passive House standards (Germany)'],
          ['Urban Sprawl (Đô thị tràn lan)', 'Phá hủy sinh cảnh, chi phí hạ tầng cao', 'Mixed-Use Compact Cities (15-Minute City)', 'Paris 15-Minute City model'],
          ['Waste & Flash Flooding (Rác thải & Ngập)', 'Quá tải bãi rác, ngập lụt khi mưa cực đoan', 'Circular Economy & Sponge City Infrastructure', 'Wuhan Sponge City, permeable pavements'],
        ],
      },
    ],
    formulaBlock: {
      id: 'u3-f1',
      titleVi: '5 Kỹ thuật Paraphrasing & Signposting (Compare & Contrast)',
      subtitleVi: 'Cốt lõi giúp nâng band Lexical Resource & tránh lỗi chép đề trong Writing CTD2',
      steps: [
        {
          code: 'T1',
          titleEn: 'Academic Synonyms',
          titleVi: 'Thay thế từ đồng nghĩa học thuật',
          descriptionVi: 'Đổi từ thông thường sang cụm học thuật tương đương sắc thái (big cities → metropolitan areas; solve → mitigate).',
          exampleEn: 'Original: Cities face big traffic problems. → Metropolitan areas confront severe congestion.',
          colorTone: 'emerald',
        },
        {
          code: 'T2',
          titleEn: 'Nominalization (Word Form Shift)',
          titleVi: 'Danh từ hóa & Đổi từ loại',
          descriptionVi: 'Chuyển động từ/tính từ sang cụm danh từ học thuật để câu văn cô đọng, chuẩn C1.',
          exampleEn: 'Original: Cities grow rapidly, which pollutes the air. → Rapid urbanization exacerbates air pollution.',
          colorTone: 'sky',
        },
        {
          code: 'T3',
          titleEn: 'Active ↔ Passive Transformation',
          titleVi: 'Chuyển đổi Chủ động ↔ Bị động',
          descriptionVi: 'Nhấn mạnh đối tượng chịu tác động hoặc giải pháp quy hoạch thay vì chủ thể chung chung.',
          exampleEn: 'Original: Planners build green roofs to cool cities. → Green roofs are integrated to alleviate urban heat.',
          colorTone: 'apricot',
        },
        {
          code: 'T4',
          titleEn: 'Compare & Contrast Signposting',
          titleVi: 'Cấu trúc So sánh & Đối chiếu',
          descriptionVi: 'Sử dụng mệnh đề nhượng bộ và từ nối đối chiếu để so sánh mô hình đô thị cũ và mới.',
          exampleEn: 'Whereas car-centric suburbs foster sprawl, compact mixed-use districts promote walkability.',
          colorTone: 'indigo',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'So sánh tương đồng',
        phraseEn: 'Similarly, ... / Likewise, ... / Both X and Y share a focus on...',
        usageVi: 'Nối hai giải pháp đô thị có cùng mục tiêu bền vững.',
      },
      {
        categoryVi: 'Đối chiếu tương phản',
        phraseEn: 'In contrast to..., / Whereas ..., / Unlike traditional zoning...',
        usageVi: 'So sánh đô thị phụ thuộc ô tô với đô thị xanh nén (compact city).',
      },
      {
        categoryVi: 'Nêu giải pháp',
        phraseEn: 'A viable strategy to mitigate X is to invest in Y.',
        usageVi: 'Câu chủ đề cực mạnh cho đoạn giải pháp trong Writing.',
      },
    ],
    examTipsVi: [
      'Trong bài Reading Unit 3 (True/False/Not Given), kiểm tra kỹ các từ chỉ mức độ (only, exclusively, completely eliminated) vì giải pháp bền vững thường chỉ "giảm thiểu" (mitigate) chứ không xóa bỏ 100%.',
      'Kết hợp ít nhất 2 kỹ thuật Paraphrase cùng lúc (VD: Synonyms + Nominalization) để đạt điểm tối đa phần Paraphrase Drill.',
    ],
    coreVocab: [
      {
        word: 'urban sprawl',
        pos: 'n. phr.',
        ipa: '/ˈɜː.bən sprɔːl/',
        meaningVi: 'sự mở rộng đô thị tràn lan, thiếu quy hoạch',
        exampleEn: 'Unchecked urban sprawl increases dependence on private automobiles.',
      },
      {
        word: 'urban heat island',
        pos: 'n. phr.',
        ipa: '/ˈɜː.bən hiːt ˈaɪ.lənd/',
        meaningVi: 'hiệu ứng đảo nhiệt đô thị',
        exampleEn: 'Planting street trees helps counteract the urban heat island effect.',
      },
      {
        word: 'transit-oriented development',
        pos: 'n. phr.',
        ipa: '/ˈtræn.zɪt ˈɔː.ri.en.tɪd dɪˈvel.əp.mənt/',
        meaningVi: 'phát triển đô thị gắn với giao thông công cộng (TOD)',
        exampleEn: 'Transit-oriented development concentrates housing near rail stations.',
      },
      {
        word: 'mixed-use',
        pos: 'adj.',
        ipa: '/ˌmɪkstˈjuːs/',
        meaningVi: 'đa chức năng (kết hợp nhà ở, thương mại, dịch vụ)',
        exampleEn: 'Mixed-use neighborhoods encourage residents to walk to work and shops.',
      },
      {
        word: 'infrastructure',
        pos: 'n.',
        ipa: '/ˈɪn.frə.strʌk.tʃər/',
        meaningVi: 'cơ sở hạ tầng (giao thông, điện, nước, viễn thông)',
        exampleEn: 'Aging drainage infrastructure struggles to handle extreme rainfall.',
      },
      {
        word: 'mitigate',
        pos: 'v.',
        ipa: '/ˈmɪt.ɪ.ɡeɪt/',
        meaningVi: 'giảm nhẹ, làm dịu bớt tác hại',
        exampleEn: 'Permeable pavements can mitigate flash flooding in dense districts.',
      },
      {
        word: 'resilient',
        pos: 'adj.',
        ipa: '/rɪˈzɪl.jənt/',
        meaningVi: 'có khả năng chống chịu và phục hồi nhanh',
        exampleEn: 'Architects are designing climate-resilient coastal cities.',
      },
      {
        word: 'density',
        pos: 'n.',
        ipa: '/ˈden.sə.ti/',
        meaningVi: 'mật độ (dân số, xây dựng)',
        exampleEn: 'Well-planned high density can lower per-capita carbon emissions.',
      },
    ],
  },

  // =========================================================================
  // UNIT 4: MODERN & CONTEMPORARY ARCHITECTURE
  // =========================================================================
  {
    unit: 4,
    code: 'Unit 4 ★',
    shortTitle: 'Architecture',
    titleEn: 'Modern & Contemporary Architecture',
    titleVi: 'Kiến trúc Hiện đại & Đương đại (Trọng tâm KTHP)',
    examFocus: 'listening-vocab',
    examFocusLabel: '★ KTHP Nghe/Từ vựng',
    overviewVi:
      'Unit trọng tâm thi KTHP Nghe & Từ vựng! Phân biệt sắc nét 3 giai đoạn Kiến trúc Truyền thống (Traditional), Hiện đại (Modern) và Đương đại (Contemporary) — tránh bẫy nhầm lẫn giữa "Modern" và "Contemporary" trong đề thi UEH.',
    diagramCaptionVi:
      'So sánh trực quan 3 phong cách kiến trúc (Traditional vs. Modern vs. Contemporary) kèm hình khối đặc trưng.',
    concepts: [
      {
        id: 'u4-c1',
        titleEn: 'Modern ≠ Contemporary (Classic Exam Trap!)',
        titleVi: 'Phân biệt Modern (Hiện đại) và Contemporary (Đương đại)',
        badge: 'Core KTHP Trap',
        summaryVi:
          'Trong kiến trúc, "Modern" KHÔNG có nghĩa là "mới nhất hôm nay" mà chỉ một phong trào lịch sử cụ thể đầu–giữa thế kỷ 20!',
        bullets: [
          'Modern Architecture (1920s–1960s): Gắn với chủ nghĩa công năng ("Form follows function"), chủ nghĩa tối giản (minimalism), đường thẳng gọn gàng (clean lines), mái bằng, kính–thép–bê tông cốt thép.',
          'Contemporary Architecture (Cuối TK 20 – Hiện nay): Kiến trúc của thời điểm hiện tại, luôn tiến hóa; phá bỏ hình hộp cứng nhắc bằng đường cong hữu cơ (fluid/curved forms), thiết kế tham số (parametric design), vật liệu tái chế và công nghệ xanh thông minh.',
          'Traditional Architecture (Trước TK 20): Gắn với văn hóa bản địa, đối xứng cổ điển, chi tiết trang trí cầu kỳ (ornamentation), vật liệu tự nhiên sẵn có (gỗ, đá, gạch).',
        ],
      },
      {
        id: 'u4-c2',
        titleEn: 'Minimalism, Clean Lines & Sustainability',
        titleVi: 'Chủ nghĩa Tối giản, Đường nét tinh gọn & Bền vững',
        badge: 'Design Principles',
        summaryVi:
          'Các nguyên lý thẩm mỹ và kỹ thuật thường xuất hiện trong bài nghe giảng (Lecture) Unit 4.',
        bullets: [
          'Less is more (Mies van der Rohe): Loại bỏ trang trí thừa, phô diễn vẻ đẹp trung thực của kết cấu và vật liệu.',
          'Open floor plan & Natural light: Không gian mở liên thông kết hợp cửa kính lớn (floor-to-ceiling windows) để tận dụng ánh sáng tự nhiên.',
          'Eco-conscious innovation: Kiến trúc đương đại tích hợp pin mặt trời, thông gió thụ động (passive ventilation) và cây xanh vào mặt đứng (facade).',
        ],
      },
    ],
    tables: [
      {
        id: 'u4-t1',
        titleVi: 'Bảng đối chiếu 3 cột: Traditional vs. Modern vs. Contemporary Architecture',
        subtitleVi: 'Tổng hợp toàn bộ tiêu chí hay hỏi trong đề trắc nghiệm Vocab & Listening Unit 4',
        headers: ['Tiêu chí', 'Traditional (Truyền thống)', 'Modern (Hiện đại)', 'Contemporary (Đương đại)'],
        rows: [
          ['Giai đoạn (Timeline)', 'Trước thế kỷ 20 (Cổ điển, bản địa)', 'Đầu – giữa thế kỷ 20 (1920s–1960s)', 'Cuối thế kỷ 20 – Hiện tại (Now)'],
          ['Vật liệu (Materials)', 'Gỗ, đá tự nhiên, gạch nung, đất sét', 'Thép (steel), bê tông (concrete), kính lớn (glass)', 'Vật liệu bền vững, tái chế, kính thông minh, composite, tre kỹ thuật'],
          ['Hình khối & Triết lý', 'Đối xứng, mái dốc, nhiều hoa văn (ornate)', '"Form follows function", tối giản, hình khối vuông vức, đường thẳng (clean lines)', 'Tự do, phi đối xứng, đường cong hữu cơ (curved/fluid), thiết kế tham số'],
          ['Tính bền vững & CN', 'Thích nghi khí hậu địa phương bằng kinh nghiệm', 'Tập trung công nghiệp hóa & chuẩn hóa', 'Net-zero, năng lượng tái tạo, Smart Building, thiết kế sinh học (biophilic)'],
          ['Đặc trưng nhận diện', 'Cột trụ, vòm cong, chạm khắc thủ công', 'Mái bằng (flat roof), không gian mở, bảng màu trung tính', 'Mặt đứng động (dynamic facade), tích hợp cây xanh & ánh sáng tự nhiên'],
        ],
      },
    ],
    formulaBlock: {
      id: 'u4-f1',
      titleVi: 'Khung 4 bước mô tả công trình kiến trúc (Academic Description)',
      subtitleVi: 'Hữu ích cho bài nghe nhận diện phong cách và viết đoạn mô tả học thuật',
      steps: [
        {
          code: 'S1',
          titleEn: 'Era & Architectural Movement',
          titleVi: 'Xác định thời kỳ & trường phái',
          descriptionVi: 'Định vị công trình thuộc Traditional, Modernist hay Contemporary.',
          exampleEn: 'Completed in 2022, the museum exemplifies contemporary sustainable architecture.',
          colorTone: 'emerald',
        },
        {
          code: 'S2',
          titleEn: 'Silhouette, Form & Facade',
          titleVi: 'Mô tả hình khối & mặt đứng',
          descriptionVi: 'Nhấn mạnh hình học (geometric/asymmetrical), mái (flat/curved) và mặt tiền (facade).',
          exampleEn: 'Its asymmetrical, sweeping facade breaks away from rigid rectangular boxes.',
          colorTone: 'sky',
        },
        {
          code: 'S3',
          titleEn: 'Materials & Spatial Flow',
          titleVi: 'Vật liệu & tổ chức không gian',
          descriptionVi: 'Nêu rõ vật liệu chủ đạo và cách kết nối không gian trong – ngoài bằng ánh sáng tự nhiên.',
          exampleEn: 'Floor-to-ceiling glazing and recycled timber flood the open floor plan with daylight.',
          colorTone: 'apricot',
        },
        {
          code: 'S4',
          titleEn: 'Function & Environmental Impact',
          titleVi: 'Công năng & tác động môi trường',
          descriptionVi: 'Liên kết hình thức với công năng thực tế và hiệu quả năng lượng.',
          exampleEn: 'Passive ventilation and solar louvers cut cooling demand by nearly 40 percent.',
          colorTone: 'indigo',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'Triết lý Modernist',
        phraseEn: 'Form follows function / stripped of unnecessary ornamentation',
        usageVi: 'Mô tả đặc trưng cốt lõi của kiến trúc Hiện đại.',
      },
      {
        categoryVi: 'Mô tả hình khối',
        phraseEn: 'characterized by clean lines, geometric simplicity, and an open floor plan',
        usageVi: 'Cụm từ chuẩn học thuật để mô tả không gian tối giản.',
      },
      {
        categoryVi: 'Kiến trúc xanh Đương đại',
        phraseEn: 'seamlessly integrates natural light, eco-friendly materials, and energy efficiency',
        usageVi: 'Mô tả xu hướng kiến trúc đương đại bền vững.',
      },
    ],
    examTipsVi: [
      'Bẫy kinh điển Unit 4: Đề hỏi "Which style refers to architecture being built right now?" → Đáp án là Contemporary (KHÔNG phải Modern!).',
      'Thuộc nhóm từ vựng đặc trưng: facade (mặt đứng), minimalism (tối giản), ornamentation (hoa văn trang trí), asymmetrical (bất đối xứng), sustainable (bền vững).',
    ],
    coreVocab: [
      {
        word: 'facade',
        pos: 'n.',
        ipa: '/fəˈsɑːd/',
        meaningVi: 'mặt đứng, mặt tiền của tòa nhà',
        exampleEn: 'The glass facade reflects the surrounding skyline while maximizing daylight.',
      },
      {
        word: 'minimalism',
        pos: 'n.',
        ipa: '/ˈmɪn.ɪ.mə.lɪ.zəm/',
        meaningVi: 'chủ nghĩa tối giản (lược bỏ chi tiết thừa)',
        exampleEn: 'Modernist minimalism emphasizes open space and unadorned surfaces.',
      },
      {
        word: 'ornamentation',
        pos: 'n.',
        ipa: '/ˌɔː.nə.menˈteɪ.ʃən/',
        meaningVi: 'hoa văn, chi tiết trang trí cầu kỳ',
        exampleEn: 'Unlike classical buildings, modern structures avoid heavy ornamentation.',
      },
      {
        word: 'contemporary',
        pos: 'adj.',
        ipa: '/kənˈtem.pər.ər.i/',
        meaningVi: 'đương đại (thuộc thời điểm hiện tại)',
        exampleEn: 'Contemporary architects frequently combine digital modeling with green roofs.',
      },
      {
        word: 'clean lines',
        pos: 'n. phr.',
        ipa: '/kliːn laɪnz/',
        meaningVi: 'đường nét thẳng, gọn gàng, tinh tế',
        exampleEn: 'Clean lines and neutral tones define mid-century modern residences.',
      },
      {
        word: 'asymmetrical',
        pos: 'adj.',
        ipa: '/ˌeɪ.sɪˈmet.rɪ.kəl/',
        meaningVi: 'bất đối xứng, phi đối xứng',
        exampleEn: 'Contemporary landmarks often feature bold, asymmetrical silhouettes.',
      },
      {
        word: 'open floor plan',
        pos: 'n. phr.',
        ipa: '/ˈəʊ.pən flɔː plæn/',
        meaningVi: 'mặt bằng không gian mở (ít vách ngăn)',
        exampleEn: 'An open floor plan improves airflow and fosters social interaction.',
      },
      {
        word: 'biophilic design',
        pos: 'n. phr.',
        ipa: '/ˌbaɪ.əʊˈfɪl.ɪk dɪˈzaɪn/',
        meaningVi: 'thiết kế ưa sinh học (đưa thiên nhiên vào kiến trúc)',
        exampleEn: 'Biophilic design incorporates indoor gardens and natural timber to boost well-being.',
      },
    ],
  },

  // =========================================================================
  // UNIT 5: ICT IN THE FUTURE & AGENTIC AI
  // =========================================================================
  {
    unit: 5,
    code: 'Unit 5',
    shortTitle: 'Agentic AI',
    titleEn: 'ICT in the Future & Agentic AI',
    titleVi: 'CNTT Tương lai & Trí tuệ Nhân tạo Tác nhân',
    examFocus: 'reading-writing',
    examFocusLabel: '★ KTHP Đọc/Viết',
    overviewVi:
      'Hiểu bản chất bước nhảy vọt từ Chatbot 1 bước sang Agentic AI có khả năng tự lập kế hoạch, gọi công cụ và tự kiểm chứng; đồng thời tích lũy luận điểm C1 về cơ hội và rủi ro đạo đức của AI tự chủ.',
    diagramCaptionVi:
      'So sánh trực quan luồng xử lý Simple Chatbot (1 bước) vs. Vòng lặp tự chủ 6 bước của Agentic AI.',
    concepts: [
      {
        id: 'u5-c1',
        titleEn: 'From Simple Chatbots to Agentic AI',
        titleVi: 'Từ Chatbot đơn giản đến AI Tác nhân (Agentic AI)',
        badge: 'Core Shift',
        summaryVi:
          'Chatbot truyền thống chỉ phản hồi thụ động từng lượt (prompt → reply), còn Agentic AI hoạt động theo mục tiêu (goal-directed) với vòng lặp tự chủ 6 bước.',
        bullets: [
          'Goal (Mục tiêu): Nhận nhiệm vụ phức tạp nhiều bước từ người dùng.',
          'Plan (Lập kế hoạch): Tự chia nhỏ mục tiêu thành các tác vụ con (sub-tasks).',
          'Tools (Sử dụng công cụ): Chủ động gọi API, trình duyệt, cơ sở dữ liệu hoặc trình biên dịch mã.',
          'Act → Check → Adjust: Thực thi hành động, tự kiểm tra kết quả/lỗi và điều chỉnh chiến lược cho đến khi đạt đích.',
        ],
      },
      {
        id: 'u5-c2',
        titleEn: 'Opportunities & Ethical Risks of Autonomous AI',
        titleVi: 'Cơ hội & Rủi ro Đạo đức (Ý tưởng Writing C1)',
        badge: 'Ethics & Governance',
        summaryVi:
          'Chủ đề cực nóng cho bài luận KTHP Reading/Writing Unit 5: Cân bằng giữa tự động hóa hiệu suất cao và quyền kiểm soát của con người.',
        bullets: [
          'Cơ hội: Tự động hóa quy trình phức tạp (workflow automation), tăng năng suất nghiên cứu, hỗ trợ chẩn đoán y tế và cá nhân hóa giáo dục.',
          'Rủi ro đạo đức: Thiên lệch thuật toán (algorithmic bias), thiếu minh bạch (black-box transparency), rò rỉ dữ liệu, ảo giác (hallucination) và dịch chuyển việc làm.',
          'Nguyên tắc an toàn: Human-in-the-loop (con người giám sát các quyết định trọng yếu), trách nhiệm giải trình (accountability) và kiểm toán AI định kỳ.',
        ],
      },
    ],
    tables: [
      {
        id: 'u5-t1',
        titleVi: 'So sánh Simple Chatbot vs. Agentic AI',
        subtitleVi: 'Bảng đối chiếu cốt lõi giúp bạn phân tích chính xác trong Reading & Writing Unit 5',
        headers: ['Tiêu chí', 'Simple Chatbot (1-Step LLM)', 'Agentic AI (AI Tác nhân)'],
        rows: [
          ['Cơ chế hoạt động', '1 bước: Prompt → Reply (phản hồi thụ động)', 'Vòng lặp 6 bước: Goal → Plan → Tools → Act → Check → Adjust'],
          ['Mức độ tự chủ', 'Thấp — cần người dùng nhắc từng bước nhỏ', 'Cao — tự phân rã kế hoạch và hoàn thành chuỗi tác vụ'],
          ['Khả năng dùng công cụ', 'Hạn chế, chủ yếu sinh văn bản từ tri thức có sẵn', 'Gọi trực tiếp API, tìm web, chạy code, thao tác tệp & hệ thống'],
          ['Tự sửa lỗi (Self-correction)', 'Không tự kiểm chứng đầu ra trừ khi người dùng báo lỗi', 'Tự đánh giá kết quả (Check) và điều chỉnh phương án (Adjust)'],
          ['Trí nhớ & Ngữ cảnh', 'Ngắn hạn trong một phiên chat đơn lẻ', 'Kết hợp bộ nhớ dài hạn, trạng thái tác vụ và dữ liệu ngoài'],
          ['Giám sát con người', 'Con người tự kiểm tra và thực hiện hành động', 'Cần cơ chế Human-in-the-loop cho các hành động rủi ro cao'],
        ],
      },
    ],
    formulaBlock: {
      id: 'u5-f1',
      titleVi: 'C1 Writing Boosters: Lập luận & Rào đón cho chủ đề Công nghệ / AI',
      subtitleVi: 'Nâng cấp câu văn từ mức B2 thông thường lên mức C1 sắc sảo, học thuật',
      steps: [
        {
          code: 'B1',
          titleEn: 'Nuanced Technology Thesis',
          titleVi: 'Luận điểm cân bằng (không cực đoan)',
          descriptionVi: 'Thừa nhận sức mạnh đột phá của Agentic AI nhưng gắn liền với điều kiện quản trị an toàn.',
          exampleEn: 'Rather than replacing human judgment outright, agentic AI is poised to augment complex decision-making when paired with robust ethical safeguards.',
          colorTone: 'emerald',
        },
        {
          code: 'B2',
          titleEn: 'Causal Chain for Productivity',
          titleVi: 'Chuỗi nhân quả về hiệu suất',
          descriptionVi: 'Liên kết tính năng (tool use, iterative checking) với giá trị kinh tế – xã hội.',
          exampleEn: 'By autonomously delegating routine digital workflows, organizations can reallocate human talent toward creative strategy.',
          colorTone: 'sky',
        },
        {
          code: 'B3',
          titleEn: 'Hedged Ethical Risk Framing',
          titleVi: 'Trình bày rủi ro có rào đón',
          descriptionVi: 'Dùng động từ học thuật (exacerbate, pose, warrant) thay vì "very bad" hay "dangerous".',
          exampleEn: 'Unregulated autonomous agents could inadvertently perpetuate algorithmic bias and erode public trust in digital institutions.',
          colorTone: 'apricot',
        },
        {
          code: 'B4',
          titleEn: 'Governance & Human-in-the-Loop Solution',
          titleVi: 'Chốt giải pháp quản trị',
          descriptionVi: 'Đề xuất cơ chế giám sát cụ thể: transparency, auditing, human-in-the-loop.',
          exampleEn: 'Embedding human-in-the-loop oversight and mandatory algorithmic audits remains indispensable for accountable AI deployment.',
          colorTone: 'indigo',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'Tác động đột phá',
        phraseEn: 'mark a paradigm shift from X to Y / augment human capabilities',
        usageVi: 'Mô tả bước chuyển từ Chatbot sang Agentic AI cực kỳ tự nhiên.',
      },
      {
        categoryVi: 'Rủi ro & Đạo đức',
        phraseEn: 'raise pressing ethical concerns regarding transparency and accountability',
        usageVi: 'Cụm từ ăn điểm cao cho đoạn phân tích rủi ro AI.',
      },
      {
        categoryVi: 'Giám sát con người',
        phraseEn: 'maintain meaningful human-in-the-loop oversight',
        usageVi: 'Thuật ngữ chuẩn công nghiệp CNTT và học thuật.',
      },
    ],
    examTipsVi: [
      'Ghi nhớ đúng thứ tự vòng lặp Agentic AI: Goal → Plan → Tools → Act → Check → Adjust (rất hay ra dạng Flowchart Completion trong Reading).',
      'Khi viết về AI, tránh nói "AI will take all jobs"; thay vào đó dùng hedging: "is likely to automate routine tasks while creating demand for AI-literate roles".',
    ],
    coreVocab: [
      {
        word: 'agentic AI',
        pos: 'n. phr.',
        ipa: '/eɪˈdʒen.tɪk ˌeɪˈaɪ/',
        meaningVi: 'AI tác nhân (có khả năng tự lập kế hoạch, dùng công cụ và hành động theo mục tiêu)',
        exampleEn: 'Agentic AI systems can break a complex request into verifiable sub-tasks.',
      },
      {
        word: 'autonomous',
        pos: 'adj.',
        ipa: '/ɔːˈtɒn.ə.məs/',
        meaningVi: 'tự chủ, tự vận hành không cần chỉ dẫn từng bước',
        exampleEn: 'Autonomous software agents can monitor server logs and patch minor bugs.',
      },
      {
        word: 'algorithmic bias',
        pos: 'n. phr.',
        ipa: '/ˌæl.ɡəˈrɪð.mɪk ˈbaɪ.əs/',
        meaningVi: 'thiên lệch thuật toán (do dữ liệu huấn luyện mất cân bằng)',
        exampleEn: 'Diverse training datasets are essential to reduce algorithmic bias in hiring tools.',
      },
      {
        word: 'transparency',
        pos: 'n.',
        ipa: '/trænˈspær.ən.si/',
        meaningVi: 'tính minh bạch (có thể giải thích cách AI ra quyết định)',
        exampleEn: 'Regulators demand greater transparency from high-risk AI platforms.',
      },
      {
        word: 'human-in-the-loop',
        pos: 'n. / adj.',
        ipa: '/ˌhjuː.mən ɪn ðə ˈluːp/',
        meaningVi: 'có con người tham gia giám sát trong vòng lặp xử lý',
        exampleEn: 'Financial approvals should require a human-in-the-loop confirmation step.',
      },
      {
        word: 'automation',
        pos: 'n.',
        ipa: '/ˌɔː.təˈmeɪ.ʃən/',
        meaningVi: 'sự tự động hóa',
        exampleEn: 'Intelligent automation streamlines repetitive data entry across departments.',
      },
      {
        word: 'accountability',
        pos: 'n.',
        ipa: '/əˌkaʊn.təˈbɪl.ə.ti/',
        meaningVi: 'trách nhiệm giải trình',
        exampleEn: 'Clear governance frameworks establish legal accountability when AI systems err.',
      },
      {
        word: 'iterative',
        pos: 'adj.',
        ipa: '/ˈɪt.ər.ə.tɪv/',
        meaningVi: 'lặp đi lặp lại để cải thiện dần',
        exampleEn: 'An iterative check-and-adjust loop improves the accuracy of AI agents.',
      },
    ],
  },

  // =========================================================================
  // UNIT 6: IT PROJECT MANAGEMENT
  // =========================================================================
  {
    unit: 6,
    code: 'Unit 6 ★',
    shortTitle: 'Project Mgmt',
    titleEn: 'IT Project Management (Waterfall, Agile, Lean & Kanban)',
    titleVi: 'Quản lý Dự án CNTT (Trọng tâm KTHP)',
    examFocus: 'listening-vocab',
    examFocusLabel: '★ KTHP Nghe/Từ vựng',
    overviewVi:
      'Unit trọng tâm thi KTHP Nghe & Từ vựng! Phân biệt rành mạch 4 phương pháp quản lý dự án (Waterfall, Agile/Scrum, Lean 5 nguyên lý, Kanban) và làm chủ công thức báo cáo tiến độ dự án C-L-E-A-R chuyên nghiệp.',
    diagramCaptionVi:
      'So sánh trực quan Waterfall (5 bước tuyến tính) vs. Agile/Scrum Sprint (vòng lặp) & Thanh công thức báo cáo C-L-E-A-R.',
    concepts: [
      {
        id: 'u6-c1',
        titleEn: 'Waterfall vs. Agile / Scrum',
        titleVi: 'Mô hình Thác nước (Waterfall) vs. Linh hoạt (Agile/Scrum)',
        badge: 'Core KTHP',
        summaryVi:
          'Waterfall đi tuần tự một chiều phù hợp dự án yêu cầu cố định; Agile/Scrum chia thành các chu kỳ ngắn (Sprints 1–4 tuần) để thích nghi nhanh với thay đổi.',
        bullets: [
          'Waterfall (5 linear stages): Requirements → Design → Implementation → Verification (Testing) → Maintenance. Chỉ sang bước sau khi bước trước xong hoàn toàn.',
          'Agile / Scrum: Chia nhỏ sản phẩm thành Product Backlog → Sprint Planning → Daily Stand-up → Sprint Review → Sprint Retrospective.',
          'Scrum Roles: Product Owner (ưu tiên giá trị/Backlog), Scrum Master (gỡ rào cản quy trình), Development Team (tự tổ chức thực thi).',
        ],
      },
      {
        id: 'u6-c2',
        titleEn: 'Lean (5 Principles) & Kanban',
        titleVi: 'Quản trị Tinh gọn (Lean) & Bảng trực quan (Kanban)',
        badge: 'Reading & Listening',
        summaryVi:
          'Lean tập trung tối đa hóa giá trị khách hàng và loại bỏ lãng phí (waste); Kanban trực quan hóa luồng công việc và giới hạn lượng việc làm đồng thời (WIP limits).',
        bullets: [
          '5 Nguyên lý Lean: 1. Define Value (Xác định giá trị) → 2. Map Value Stream (Lập bản đồ dòng giá trị) → 3. Create Flow (Tạo dòng chảy thông suốt) → 4. Establish Pull (Kéo theo nhu cầu thực) → 5. Pursue Perfection (Cải tiến liên tục / Kaizen).',
          'Kanban Board: Các cột trạng thái trực quan (To Do → In Progress → Review → Done) kèm giới hạn WIP (Work In Progress) để phát hiện ngay điểm nghẽn (bottlenecks).',
        ],
      },
    ],
    tables: [
      {
        id: 'u6-t1',
        titleVi: 'So sánh 4 phương pháp Quản lý Dự án CNTT: Waterfall, Agile/Scrum, Lean, Kanban',
        subtitleVi: 'Bảng tra cứu nhanh cho bài Listening & Vocabulary Unit 6',
        headers: ['Tiêu chí', 'Waterfall', 'Agile / Scrum', 'Lean', 'Kanban'],
        rows: [
          ['Cấu trúc quy trình', 'Tuyến tính 5 giai đoạn nối tiếp', 'Vòng lặp ngắn (Sprints 1–4 tuần)', '5 nguyên lý tinh gọn loại bỏ lãng phí', 'Dòng chảy liên tục trên bảng trực quan'],
          ['Khả năng thích ứng', 'Thấp — khó thay đổi yêu cầu giữa chừng', 'Rất cao — đón nhận thay đổi sau mỗi Sprint', 'Cao — tối ưu liên tục theo giá trị khách hàng', 'Rất cao — ưu tiên lại tác vụ bất kỳ lúc nào'],
          ['Tần suất bàn giao', '1 lần duy nhất ở cuối dự án', 'Định kỳ cuối mỗi Sprint (Increment)', 'Nhanh, tập trung sản phẩm khả dụng tối thiểu (MVP)', 'Liên tục (Continuous delivery) khi xong việc'],
          ['Phù hợp nhất cho', 'Dự án hạ tầng/luật định rõ ràng, ít đổi', 'Phát triển phần mềm, ứng dụng đổi mới nhanh', 'Startup, tối ưu quy trình & giảm chi phí', 'Đội vận hành IT, hỗ trợ kỹ thuật, bảo trì'],
          ['Điểm nhấn quản trị', 'Tài liệu chi tiết, cột mốc (milestones)', 'Backlog, Stand-up, Retrospective', 'Eliminate waste, Pull system, Kaizen', 'Visual board, WIP limits, tránh bottleneck'],
        ],
      },
    ],
    formulaBlock: {
      id: 'u6-f1',
      titleVi: 'Công thức C-L-E-A-R Status Update (Báo cáo Tiến độ Dự án CNTT)',
      subtitleVi: 'Cấu trúc chuẩn cho email/thuyết trình cập nhật tiến độ với khách hàng & quản lý dự án',
      steps: [
        {
          code: 'C',
          titleEn: 'Context (Project & Scope)',
          titleVi: 'Bối cảnh: Tên dự án, Sprint hoặc cột mốc hiện tại',
          descriptionVi: 'Mở đầu ngắn gọn giúp người nghe định vị ngay đang nói về dự án/giai đoạn nào.',
          exampleEn: 'Context: Regarding the Mobile Banking App redesign, we are currently wrapping up Sprint 4.',
          colorTone: 'emerald',
        },
        {
          code: 'L',
          titleEn: 'Latest Progress (Completed Deliverables)',
          titleVi: 'Tiến độ mới nhất: Các hạng mục đã hoàn thành',
          descriptionVi: 'Nêu số liệu hoặc sản phẩm bàn giao cụ thể (deliverables) đã đạt được.',
          exampleEn: 'Latest Progress: The backend team has completed API integration and passed 95% of automated QA tests.',
          colorTone: 'sky',
        },
        {
          code: 'E',
          titleEn: 'Expectations / Next Steps',
          titleVi: 'Kế hoạch tiếp theo: Việc ưu tiên sắp làm & hạn chót',
          descriptionVi: 'Nêu rõ bước tiếp theo, người phụ trách và thời điểm dự kiến hoàn thành.',
          exampleEn: 'Expectations: Next week, we will deploy the staging build for User Acceptance Testing (UAT) by Thursday.',
          colorTone: 'indigo',
        },
        {
          code: 'A',
          titleEn: 'Ask / Blockers (Support Needed)',
          titleVi: 'Đề xuất hỗ trợ / Điểm nghẽn cần tháo gỡ',
          descriptionVi: 'Trình bày thẳng thắn rào cản (blocker) và điều cụ thể bạn cần sếp/đối tác phê duyệt.',
          exampleEn: 'Ask: We need final sign-off on the payment gateway credentials from the security team by tomorrow noon.',
          colorTone: 'apricot',
        },
        {
          code: 'R',
          titleEn: 'Risks & Timeline Impact',
          titleVi: 'Rủi ro & Tác động tiến độ (kèm phương án giảm thiểu)',
          descriptionVi: 'Cảnh báo sớm rủi ro tiềm ẩn (scope creep, delay) và cách đội ngũ đang kiểm soát.',
          exampleEn: 'Risks: Any further delay in credentials could slip the release by two days, so we have prepared a mock sandbox to keep QA on track.',
          colorTone: 'rose',
        },
      ],
    },
    expressions: [
      {
        categoryVi: 'Báo cáo tiến độ',
        phraseEn: 'on track / ahead of schedule / behind schedule / hit a bottleneck',
        usageVi: 'Cụm từ chuẩn để cập nhật trạng thái timeline dự án.',
      },
      {
        categoryVi: 'Cảnh báo phình phạm vi',
        phraseEn: 'mitigate scope creep / prioritize the product backlog',
        usageVi: 'Dùng khi khách hàng liên tục thêm tính năng ngoài phạm vi ban đầu.',
      },
      {
        categoryVi: 'Họp Agile/Scrum',
        phraseEn: 'remove blockers / conduct a sprint retrospective / deliver an MVP',
        usageVi: 'Từ vựng cốt lõi trong bài nghe Daily Stand-up và Sprint Review.',
      },
    ],
    examTipsVi: [
      'Unit 6 là TRỌNG TÂM KTHP Nghe & Từ vựng: nhớ chính xác 5 giai đoạn Waterfall (Requirements → Design → Implementation → Verification → Maintenance) và 5 nguyên lý Lean.',
      'Phân biệt các thuật ngữ hay ra trắc nghiệm: scope creep (phình phạm vi dự án), deliverable (sản phẩm bàn giao), milestone (cột mốc), bottleneck (nút thắt cổ chai), stakeholder (các bên liên quan).',
      'Nhớ viết tắt C-L-E-A-R = Context – Latest Progress – Expectations – Ask – Risks.',
    ],
    coreVocab: [
      {
        word: 'deliverable',
        pos: 'n.',
        ipa: '/dɪˈlɪv.ər.ə.bəl/',
        meaningVi: 'sản phẩm hoặc kết quả cụ thể cần bàn giao của dự án',
        exampleEn: 'Each sprint concludes with a tested, shippable software deliverable.',
      },
      {
        word: 'milestone',
        pos: 'n.',
        ipa: '/ˈmaɪl.stəʊn/',
        meaningVi: 'cột mốc quan trọng đánh dấu tiến độ dự án',
        exampleEn: 'Completing the security audit is our most critical milestone this quarter.',
      },
      {
        word: 'scope creep',
        pos: 'n. phr.',
        ipa: '/skəʊp kriːp/',
        meaningVi: 'tình trạng phình phạm vi dự án ngoài kế hoạch ban đầu',
        exampleEn: 'Uncontrolled feature requests quickly lead to scope creep and budget overruns.',
      },
      {
        word: 'stakeholder',
        pos: 'n.',
        ipa: '/ˈsteɪkˌhəʊl.dər/',
        meaningVi: 'các bên liên quan (khách hàng, nhà tài trợ, người dùng, ban lãnh đạo)',
        exampleEn: 'The project manager sends a CLEAR status update to key stakeholders every Friday.',
      },
      {
        word: 'sprint',
        pos: 'n.',
        ipa: '/sprɪnt/',
        meaningVi: 'chu kỳ làm việc ngắn cố định (thường 1–4 tuần) trong Agile/Scrum',
        exampleEn: 'Our engineering team operates in two-week sprints with daily stand-ups.',
      },
      {
        word: 'bottleneck',
        pos: 'n.',
        ipa: '/ˈbɒt.əl.nek/',
        meaningVi: 'điểm nghẽn, nút thắt làm chậm toàn bộ quy trình',
        exampleEn: 'Setting WIP limits on a Kanban board exposes workflow bottlenecks early.',
      },
      {
        word: 'backlog',
        pos: 'n.',
        ipa: '/ˈbæk.lɒɡ/',
        meaningVi: 'danh sách công việc tồn đọng / hạng mục tính năng chờ triển khai',
        exampleEn: 'The Product Owner reprioritized the product backlog based on user feedback.',
      },
      {
        word: 'retrospective',
        pos: 'n.',
        ipa: '/ˌret.rəˈspek.tɪv/',
        meaningVi: 'buổi họp nhìn lại sau Sprint để rút kinh nghiệm cải tiến',
        exampleEn: 'During the sprint retrospective, the team agreed to automate regression tests.',
      },
    ],
  },
];
