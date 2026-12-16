export type ReadingModeId = 'mcq' | 'summary' | 'tfng' | 'vocab';

export type TfngValue = 'TRUE' | 'FALSE' | 'NOT GIVEN';

export interface ReadingParagraph {
  id: string;
  heading?: string;
  text: string;
}

export interface ReadingMcqQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  paragraphRef: string;
  evidenceQuote: string;
  explanationVi: string;
  tag?: string;
}

export interface SummaryBlankItem {
  blankId: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  paragraphRef: string;
  evidenceQuote: string;
  explanationVi: string;
}

export interface SummaryTableRow {
  sectionTitle: string;
  sectionSubtitleVi?: string;
  /** Text containing `{blankId}` tokens, e.g. `...respect for {1}.` */
  templateText: string;
}

export interface ReadingSummaryTask {
  id: string;
  title: string;
  instruction: string;
  wordLimitNote: string;
  format: 'paragraph' | 'table';
  paragraphs?: string[];
  tableRows?: SummaryTableRow[];
  wordBank: string[];
  blanks: SummaryBlankItem[];
}

export interface ReadingTfngQuestion {
  id: string;
  statement: string;
  answer: TfngValue;
  paragraphRef: string;
  evidenceQuote: string;
  explanationVi: string;
}

export interface ReadingVocabQuestion {
  id: string;
  targetWord: string;
  paragraphRef: string;
  contextExcerpt: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  synonyms: string[];
  meaningVi: string;
  explanationVi: string;
}

export interface ReadingPassage {
  id: string;
  nodeId: string;
  isCoreRoadmapNode: boolean;
  unit?: number;
  code: string;
  sourceBadge: string;
  title: string;
  subtitleVi: string;
  academicSource?: string;
  estimatedMinutes: number;
  xpReward: number;
  paragraphs: ReadingParagraph[];
  mcqQuestions: ReadingMcqQuestion[];
  summaryTask: ReadingSummaryTask;
  tfngQuestions: ReadingTfngQuestion[];
  vocabQuestions: ReadingVocabQuestion[];
}

export const READING_MODE_META: Record<
  ReadingModeId,
  {
    id: ReadingModeId;
    shortLabel: string;
    fullLabel: string;
    examSkillVi: string;
  }
> = {
  mcq: {
    id: 'mcq',
    shortLabel: '1. MCQ Đọc hiểu',
    fullLabel: 'Reading Comprehension MCQ',
    examSkillVi: 'Ý chính, chi tiết, suy luận & định vị đoạn',
  },
  summary: {
    id: 'summary',
    shortLabel: '2. Summary / Table',
    fullLabel: 'Summary & Table Completion',
    examSkillVi: 'Điền từ tóm tắt / bảng theo giới hạn từ chuẩn LMS',
  },
  tfng: {
    id: 'tfng',
    shortLabel: '3. True / False / NG',
    fullLabel: 'True / False / Not Given',
    examSkillVi: 'Đối chiếu thông tin với dẫn chứng trong bài',
  },
  vocab: {
    id: 'vocab',
    shortLabel: '4. Synonym & Vocab',
    fullLabel: 'Synonym & Vocabulary-in-Context',
    examSkillVi: 'Tìm từ đồng nghĩa & giải nghĩa từ vựng theo ngữ cảnh',
  },
};

const PASSAGE_U1: ReadingPassage = {
  id: 'read-u1',
  nodeId: 'read-u1',
  isCoreRoadmapNode: true,
  unit: 1,
  code: 'UNIT 1 ★',
  sourceBadge: 'Giáo trình CTD2 (Tr. 4–6)',
  title: 'Emerging Media and Communication',
  subtitleVi: 'Truyền thông mới nổi, nền tảng số, AI & năng lực thẩm định thông tin',
  academicSource: 'Sources: DataReportal (2025); Deloitte (2025); Reuters Institute (2026)',
  estimatedMinutes: 12,
  xpReward: 60,
  paragraphs: [
    {
      id: 'A',
      heading: 'Definition & Scope of Emerging Media',
      text: 'Emerging media and communication refer to new digital platforms, tools, and practices that are changing how people create, share, discover, and respond to information. These media are not limited to one format. They include social video, livestreaming, podcasts, creator content, AI-generated media, online communities, immersive technologies, and platform-based news. Together, they show that communication is becoming faster, more interactive, more personalized, and more shaped by algorithms.',
    },
    {
      id: 'B',
      heading: 'The Growing Power of Social Platforms',
      text: 'One major trend is the growing power of social platforms. Recent digital media reports show that social video platforms, creators, user-generated content, and recommendation systems are strongly influencing how audiences spend time online. People now divide their attention across streaming services, social media, gaming, music, podcasts, and other digital formats. This means attention is more fragmented than before. Social platforms are also becoming important spaces for discovery, advertising, entertainment, and cultural influence, especially among younger users.',
    },
    {
      id: 'C',
      heading: 'The Rise of AI & Need for Digital Literacy',
      text: 'Another important change is the rise of AI in communication. AI is now used to generate text, images, videos, captions, recommendations, customer responses, and summaries. This means communication is no longer only human-to-human. It is increasingly human-to-machine and machine-assisted. For students and future professionals, this creates new opportunities, but it also requires stronger digital literacy. People need to understand how AI content is created, how algorithms influence visibility, and how to evaluate information critically.',
    },
    {
      id: 'D',
      heading: 'Shifting Relationships Between Audiences & Institutions',
      text: 'Emerging media also changes the relationship between audiences and institutions. Many people, especially younger audiences, access news and information through platforms, creators, YouTubers, podcasters, or influencers rather than directly through traditional media brands. This does not mean journalism disappears. However, it does mean that trust, authenticity, transparency, and direct audience relationships are becoming more important.',
    },
    {
      id: 'E',
      heading: 'Participatory Two-Way Communication',
      text: 'Communication is also becoming more participatory. Users are not only receivers of information; they are also creators, commenters, reviewers, streamers, and community members. A brand, university, journalist, or public organization can no longer simply “send a message” and expect passive attention. It must listen, respond, adapt, and build engagement across several channels.',
    },
    {
      id: 'F',
      heading: 'Opportunities, Risks & Ethical Responsibility',
      text: 'Emerging media brings both opportunities and challenges. Short-form video can spread information quickly, but it can also oversimplify complex topics. AI can improve productivity, but it can also produce misinformation or synthetic content. Influencers can feel authentic, but they may blur the line between personal opinion, advertising, and journalism. For this reason, the future of communication depends not only on new tools, but also on ethical use, media literacy, transparency, and responsible platform design.',
    },
  ],
  mcqQuestions: [
    {
      id: 'u1-mcq-1',
      tag: 'Main Idea • Task 1.1',
      prompt: 'What is the main purpose of the passage?',
      options: [
        'To compare traditional newspapers and digital newspapers',
        'To explain how emerging media is changing communication',
        'To argue that social media should replace journalism soon',
        'To describe the technical design of emerging AI platforms',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'Emerging media and communication refer to new digital platforms, tools, and practices that are changing how people create, share, discover, and respond to information.',
      explanationVi:
        'Toàn bài giải thích cách các phương tiện truyền thông mới nổi (social platforms, AI, creators...) đang thay đổi toàn diện hoạt động giao tiếp.',
    },
    {
      id: 'u1-mcq-2',
      tag: 'Detail • Task 1.2',
      prompt: 'According to the passage, what is one effect of social platforms?',
      options: [
        'They make audiences focus on fewer media channels.',
        'They reduce the role of creators in communication.',
        'They influence advertising, entertainment, and culture.',
        'They prevent younger users from using digital media.',
      ],
      correctIndex: 2,
      paragraphRef: 'B',
      evidenceQuote:
        'Social platforms are also becoming important spaces for discovery, advertising, entertainment, and cultural influence, especially among younger users.',
      explanationVi:
        'Đoạn B khẳng định các nền tảng mạng xã hội trở thành không gian quan trọng cho quảng cáo, giải trí và ảnh hưởng văn hóa.',
    },
    {
      id: 'u1-mcq-3',
      tag: 'Detail • Task 1.3',
      prompt: 'What does the passage suggest about AI in communication?',
      options: [
        'AI is changing only the way journalists write news.',
        'AI is used to stop people from sharing false information.',
        'AI is making communication more machine-assisted.',
        'AI is reducing the need for people to think critically.',
      ],
      correctIndex: 2,
      paragraphRef: 'C',
      evidenceQuote:
        'This means communication is no longer only human-to-human. It is increasingly human-to-machine and machine-assisted.',
      explanationVi:
        'Đoạn C chỉ rõ giao tiếp không chỉ còn là giữa người với người mà ngày càng có sự hỗ trợ của máy móc (machine-assisted).',
    },
    {
      id: 'u1-mcq-4',
      tag: 'Detail • Task 1.4',
      prompt: 'Why are traditional news organizations under pressure?',
      options: [
        'Audiences increasingly follow platforms and creators.',
        'News organizations no longer produce digital content.',
        'Younger audiences always prefer printed newspapers.',
        'Generative AI has stopped producing media content.',
      ],
      correctIndex: 0,
      paragraphRef: 'D',
      evidenceQuote:
        'Many people, especially younger audiences, access news and information through platforms, creators, YouTubers, podcasters, or influencers rather than directly through traditional media brands.',
      explanationVi:
        'Đoạn D nêu rõ độc giả trẻ ngày càng tiếp cận tin tức qua các nền tảng số và nhà sáng tạo nội dung thay vì trực tiếp qua các thương hiệu báo chí truyền thống.',
    },
    {
      id: 'u1-mcq-5',
      tag: 'Detail • Task 1.5',
      prompt: 'Which concern is mentioned about short-form video?',
      options: [
        'It always improves public understanding.',
        'It can make complex topics too simple.',
        'It is no longer used by young audiences.',
        'It prevents users from sharing information.',
      ],
      correctIndex: 1,
      paragraphRef: 'F',
      evidenceQuote:
        'Short-form video can spread information quickly, but it can also oversimplify complex topics.',
      explanationVi:
        '“Oversimplify complex topics” tương đương với “make complex topics too simple” (đơn giản hóa quá mức các chủ đề phức tạp).',
    },
    {
      id: 'u1-mcq-6',
      tag: 'Inference • Task 3.11',
      prompt: 'What can be inferred about communication in the digital age?',
      options: [
        'It is becoming less dependent on user participation.',
        'It is shaped by both human behavior and platform systems.',
        'It mainly depends on professional media companies.',
        'It is moving back toward one-way communication.',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'Together, they show that communication is becoming faster, more interactive, more personalized, and more shaped by algorithms.',
      explanationVi:
        'Sự kết hợp giữa tính tương tác/tham gia của người dùng (Đoạn A, E) và thuật toán/hệ thống gợi ý của nền tảng (Đoạn A, B, C) cho thấy giao tiếp chịu tác động bởi cả hành vi con người lẫn hệ thống nền tảng.',
    },
    {
      id: 'u1-mcq-7',
      tag: 'Inference • Task 3.12',
      prompt: 'What does the passage imply about digital literacy?',
      options: [
        'It is only needed by journalists.',
        'It is less important than technical skills.',
        'It helps users judge online information critically.',
        'It is unnecessary when AI tools are available.',
      ],
      correctIndex: 2,
      paragraphRef: 'C',
      evidenceQuote:
        'For students and future professionals, this creates new opportunities, but it also requires stronger digital literacy. People need to understand how AI content is created, how algorithms influence visibility, and how to evaluate information critically.',
      explanationVi:
        'Đoạn C giải thích năng lực số (digital literacy) giúp người dùng hiểu cách nội dung AI được tạo ra và đánh giá thông tin một cách phản biện (evaluate information critically).',
    },
    {
      id: 'u1-mcq-8',
      tag: 'Inference • Task 3.13',
      prompt: 'What can be inferred about the future of journalism?',
      options: [
        'Journalism may disappear completely.',
        'Journalism must adapt to new audience habits.',
        'Journalism will only exist on television.',
        'Journalism will no longer need public trust.',
      ],
      correctIndex: 1,
      paragraphRef: 'D',
      evidenceQuote:
        'This does not mean journalism disappears. However, it does mean that trust, authenticity, transparency, and direct audience relationships are becoming more important.',
      explanationVi:
        'Báo chí không biến mất nhưng phải thích ứng với thói quen mới bằng cách xây dựng niềm tin, tính minh bạch và mối quan hệ trực tiếp với độc giả (Đoạn D & E).',
    },
    {
      id: 'u1-mcq-9',
      tag: 'Locating Info • Task 4',
      prompt: 'Which paragraph mentions that users are now active participants (creators, commenters, streamers), not only passive receivers?',
      options: ['Paragraph B', 'Paragraph C', 'Paragraph D', 'Paragraph E'],
      correctIndex: 3,
      paragraphRef: 'E',
      evidenceQuote:
        'Users are not only receivers of information; they are also creators, commenters, reviewers, streamers, and community members.',
      explanationVi:
        'Đoạn E bàn về giao tiếp có tính tham gia (participatory communication), nơi người dùng vừa tiếp nhận vừa sáng tạo và phản hồi.',
    },
  ],
  summaryTask: {
    id: 'u1-summary',
    title: 'Summary Completion: Emerging Media Trends & Risks',
    instruction:
      'Complete the academic summary below using words directly from the passage. Write NO MORE THAN TWO WORDS for each blank.',
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'paragraph',
    paragraphs: [
      'Digital communication is evolving rapidly into faster, more interactive systems heavily shaped by {1}. As audiences split their online time across streaming, gaming, podcasts, and social video, public attention has become increasingly {2}.',
      'Meanwhile, the integration of AI has made modern communication {3}, requiring students and professionals to develop stronger {4} so they can evaluate online content critically. Furthermore, communication is now highly {5}: organizations can no longer expect passive attention and must actively build {6} across channels.',
      'Despite major benefits, short-form videos may {7} complex issues, while AI systems can generate synthetic content or {8}. Ultimately, sustainable digital communication relies on media literacy, ethical use, and {9}.',
    ],
    wordBank: [
      'algorithms',
      'fragmented',
      'machine-assisted',
      'digital literacy',
      'participatory',
      'engagement',
      'oversimplify',
      'misinformation',
      'transparency',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['algorithms'],
        displayAnswer: 'algorithms',
        paragraphRef: 'A',
        evidenceQuote:
          'Together, they show that communication is becoming faster, more interactive, more personalized, and more shaped by algorithms.',
        explanationVi: 'Đoạn A: giao tiếp ngày càng được định hình bởi các thuật toán (shaped by algorithms).',
      },
      {
        blankId: '2',
        acceptedAnswers: ['fragmented'],
        displayAnswer: 'fragmented',
        paragraphRef: 'B',
        evidenceQuote: 'This means attention is more fragmented than before.',
        explanationVi: 'Đoạn B: sự chú ý của khán giả bị phân mảnh (fragmented) trên nhiều định dạng số.',
      },
      {
        blankId: '3',
        acceptedAnswers: ['machine-assisted', 'human-to-machine'],
        displayAnswer: 'machine-assisted',
        paragraphRef: 'C',
        evidenceQuote: 'It is increasingly human-to-machine and machine-assisted.',
        explanationVi: 'Đoạn C: giao tiếp ngày càng có sự hỗ trợ của máy móc (machine-assisted).',
      },
      {
        blankId: '4',
        acceptedAnswers: ['digital literacy'],
        displayAnswer: 'digital literacy',
        paragraphRef: 'C',
        evidenceQuote: 'For students and future professionals, this creates new opportunities, but it also requires stronger digital literacy.',
        explanationVi: 'Đoạn C: người học và người đi làm cần năng lực số (digital literacy) vững vàng hơn.',
      },
      {
        blankId: '5',
        acceptedAnswers: ['participatory'],
        displayAnswer: 'participatory',
        paragraphRef: 'E',
        evidenceQuote: 'Communication is also becoming more participatory.',
        explanationVi: 'Đoạn E: giao tiếp ngày càng mang tính tham gia đa chiều (participatory).',
      },
      {
        blankId: '6',
        acceptedAnswers: ['engagement'],
        displayAnswer: 'engagement',
        paragraphRef: 'E',
        evidenceQuote: 'It must listen, respond, adapt, and build engagement across several channels.',
        explanationVi: 'Đoạn E: các tổ chức phải lắng nghe, thích ứng và xây dựng sự gắn kết (build engagement).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['oversimplify'],
        displayAnswer: 'oversimplify',
        paragraphRef: 'F',
        evidenceQuote: 'Short-form video can spread information quickly, but it can also oversimplify complex topics.',
        explanationVi: 'Đoạn F: video ngắn có nguy cơ đơn giản hóa quá mức (oversimplify) các chủ đề phức tạp.',
      },
      {
        blankId: '8',
        acceptedAnswers: ['misinformation'],
        displayAnswer: 'misinformation',
        paragraphRef: 'F',
        evidenceQuote: 'AI can improve productivity, but it can also produce misinformation or synthetic content.',
        explanationVi: 'Đoạn F: AI có thể tạo ra thông tin sai lệch (misinformation) bên cạnh nội dung tổng hợp.',
      },
      {
        blankId: '9',
        acceptedAnswers: ['transparency', 'responsible platform design'],
        displayAnswer: 'transparency',
        paragraphRef: 'F',
        evidenceQuote:
          'For this reason, the future of communication depends not only on new tools, but also on ethical use, media literacy, transparency, and responsible platform design.',
        explanationVi: 'Đoạn F: tương lai truyền thông phụ thuộc vào đạo đức sử dụng, hiểu biết truyền thông và tính minh bạch (transparency).',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'u1-tfng-1',
      statement: 'Emerging media includes more than one type of digital format.',
      answer: 'TRUE',
      paragraphRef: 'A',
      evidenceQuote:
        'These media are not limited to one format. They include social video, livestreaming, podcasts, creator content, AI-generated media, online communities, immersive technologies, and platform-based news.',
      explanationVi: 'Textbook Task 2 (Q6): Đoạn A khẳng định truyền thông mới nổi không giới hạn ở một định dạng duy nhất → TRUE.',
    },
    {
      id: 'u1-tfng-2',
      statement: 'The passage says social platforms have no effect on advertising.',
      answer: 'FALSE',
      paragraphRef: 'B',
      evidenceQuote:
        'Social platforms are also becoming important spaces for discovery, advertising, entertainment, and cultural influence, especially among younger users.',
      explanationVi: 'Textbook Task 2 (Q7): Trái ngược hoàn toàn với Đoạn B (nền tảng xã hội là không gian quan trọng cho quảng cáo) → FALSE.',
    },
    {
      id: 'u1-tfng-3',
      statement: 'AI-generated content can include text, images, videos, and captions.',
      answer: 'TRUE',
      paragraphRef: 'C',
      evidenceQuote:
        'AI is now used to generate text, images, videos, captions, recommendations, customer responses, and summaries.',
      explanationVi: 'Textbook Task 2 (Q8): Đoạn C liệt kê đúng text, images, videos, captions → TRUE.',
    },
    {
      id: 'u1-tfng-4',
      statement: 'The passage states that podcasts are the most trusted source of news.',
      answer: 'NOT GIVEN',
      paragraphRef: 'D',
      evidenceQuote:
        'Many people, especially younger audiences, access news and information through platforms, creators, YouTubers, podcasters, or influencers rather than directly through traditional media brands.',
      explanationVi: 'Textbook Task 2 (Q9): Bài đọc có nhắc đến podcasts/podcasters nhưng KHÔNG hề so sánh hay khẳng định podcast là nguồn tin đáng tin cậy nhất → NOT GIVEN.',
    },
    {
      id: 'u1-tfng-5',
      statement: 'Influencers may make it harder to separate personal opinion from advertising or journalism.',
      answer: 'TRUE',
      paragraphRef: 'F',
      evidenceQuote:
        'Influencers can feel authentic, but they may blur the line between personal opinion, advertising, and journalism.',
      explanationVi: 'Textbook Task 2 (Q10): “Blur the line between...” đồng nghĩa với làm mờ ranh giới / khó phân biệt giữa ý kiến cá nhân, quảng cáo và báo chí → TRUE.',
    },
    {
      id: 'u1-tfng-6',
      statement: 'Universities and public organizations can still rely on one-way messages and expect passive attention from audiences.',
      answer: 'FALSE',
      paragraphRef: 'E',
      evidenceQuote:
        'A brand, university, journalist, or public organization can no longer simply “send a message” and expect passive attention.',
      explanationVi: 'Đoạn E nêu rõ các trường đại học và tổ chức công KHÔNG CÒN có thể chỉ gửi thông điệp một chiều và mong chờ sự chú ý thụ động → FALSE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'u1-voc-1',
      targetWord: 'fragmented',
      paragraphRef: 'B',
      contextExcerpt:
        'People now divide their attention across streaming services, social media, gaming, music, podcasts, and other digital formats. This means attention is more fragmented than before.',
      prompt: 'In Paragraph B, the word "fragmented" is closest in meaning to:',
      options: [
        'divided into many small, scattered parts',
        'concentrated on a single traditional channel',
        'carefully verified by professional editors',
        'completely protected from online advertising',
      ],
      correctIndex: 0,
      synonyms: ['divided', 'scattered', 'split'],
      meaningVi: 'bị phân mảnh, chia nhỏ ra nhiều kênh',
      explanationVi: 'Do người dùng chia nhỏ thời gian trên nhiều định dạng số, sự chú ý bị phân tán / phân mảnh (divided into many small parts).',
    },
    {
      id: 'u1-voc-2',
      targetWord: 'digital literacy',
      paragraphRef: 'C',
      contextExcerpt:
        'For students and future professionals, this creates new opportunities, but it also requires stronger digital literacy.',
      prompt: 'According to Activity 3 & Paragraph C, "digital literacy" refers to:',
      options: [
        'the speed at which an algorithm recommends short videos',
        'the ability to find, judge, and use digital information critically and well',
        'the process of replacing human journalists with AI chatbots',
        'the total revenue earned from social media advertising',
      ],
      correctIndex: 1,
      synonyms: ['information competence', 'critical media literacy'],
      meaningVi: 'năng lực hiểu biết số (tìm kiếm, thẩm định và sử dụng thông tin số hiệu quả)',
      explanationVi: 'Khớp định nghĩa chuẩn Textbook Activity 3 (tr. 3): “the ability to find, judge, and use digital information well”.',
    },
    {
      id: 'u1-voc-3',
      targetWord: 'participatory',
      paragraphRef: 'E',
      contextExcerpt:
        'Communication is also becoming more participatory. Users are not only receivers of information; they are also creators, commenters, reviewers, streamers, and community members.',
      prompt: 'In Paragraph E, the word "participatory" is closest in meaning to:',
      options: [
        'involving active user involvement and contribution',
        'restricted to official government announcements',
        'operating automatically without human input',
        'transmitted exclusively via print newspapers',
      ],
      correctIndex: 0,
      synonyms: ['interactive', 'collaborative', 'engaging'],
      meaningVi: 'mang tính tham gia chủ động, tương tác đa chiều',
      explanationVi: 'Câu sau giải thích rõ: người dùng không chỉ tiếp nhận mà còn trực tiếp sáng tạo, bình luận, đánh giá.',
    },
    {
      id: 'u1-voc-4',
      targetWord: 'oversimplify',
      paragraphRef: 'F',
      contextExcerpt:
        'Short-form video can spread information quickly, but it can also oversimplify complex topics.',
      prompt: 'In Paragraph F, "oversimplify" means to:',
      options: [
        'analyze an academic subject from multiple perspectives',
        'explain something so simply that important nuances or details are lost',
        'translate technical terminology into several languages',
        'encrypt sensitive user data across connected platforms',
      ],
      correctIndex: 1,
      synonyms: ['trivialize', 'reduce excessively'],
      meaningVi: 'đơn giản hóa quá mức (làm mất đi chiều sâu của vấn đề phức tạp)',
      explanationVi: 'Tiền tố “over-” (quá mức) + “simplify” (đơn giản hóa): làm một vấn đề phức tạp bị lược giản sai lệch hoặc thiếu chiều sâu.',
    },
    {
      id: 'u1-voc-5',
      targetWord: 'blur the line',
      paragraphRef: 'F',
      contextExcerpt:
        'Influencers can feel authentic, but they may blur the line between personal opinion, advertising, and journalism.',
      prompt: 'The phrase "blur the line" in Paragraph F is closest in meaning to:',
      options: [
        'draw a strict legal boundary',
        'make the distinction unclear',
        'improve video image resolution',
        'eliminate commercial sponsorships',
      ],
      correctIndex: 1,
      synonyms: ['obscure the boundary', 'make indistinct'],
      meaningVi: 'làm mờ ranh giới, khiến khó phân biệt rạch ròi',
      explanationVi: '“Blur the line between X and Y” là thành ngữ học thuật chỉ việc làm nhòa đi ranh giới phân biệt giữa các khái niệm.',
    },
    {
      id: 'u1-voc-6',
      targetWord: 'misinformation',
      paragraphRef: 'F',
      contextExcerpt:
        'AI can improve productivity, but it can also produce misinformation or synthetic content.',
      prompt: 'In the context of Unit 1 (Activity 3 & Paragraph F), "misinformation" refers to:',
      options: [
        'false or inaccurate information spread online',
        'personalized content streams curated by user preferences',
        'high-definition virtual reality environments',
        'transparent editorial guidelines in journalism',
      ],
      correctIndex: 0,
      synonyms: ['false information', 'inaccurate content'],
      meaningVi: 'thông tin sai lệch, không chính xác',
      explanationVi: 'Khớp định nghĩa Textbook Activity 3 (tr. 3): “false or inaccurate information”.',
    },
  ],
};

const PASSAGE_U3: ReadingPassage = {
  id: 'read-u3',
  nodeId: 'read-u3',
  isCoreRoadmapNode: true,
  unit: 3,
  code: 'UNIT 3 ★',
  sourceBadge: 'Giáo trình CTD2 (Tr. 30–34) + LMS',
  title: 'Urbanizing Planet and Sustainable Urban Design',
  subtitleVi: 'Đô thị hóa toàn cầu, quy hoạch tích hợp, nhà ở, thích ứng khí hậu & đô thị thông minh',
  academicSource: 'Sources: World Bank; UN-Habitat World Cities Report (2026); World Economic Forum',
  estimatedMinutes: 15,
  xpReward: 60,
  paragraphs: [
    {
      id: 'A',
      heading: 'Urbanization: Economic Engine vs. Management Risks',
      text: 'The world is becoming increasingly urban, and cities now sit at the center of the most important development challenges. Urbanization can create opportunity: cities concentrate jobs, infrastructure, services, culture, and innovation. According to the World Bank, cities are engines of global economic growth, but the benefits of urbanization are not automatic. When growth is poorly managed, cities may face congestion, pollution, urban sprawl, weak services, and unequal access to opportunity. This means sustainable urban design is not only about making cities look better; it is about shaping how people live, move, work, and adapt to future risks.',
    },
    {
      id: 'B',
      heading: 'Integrated Urban Planning & Green Infrastructure',
      text: 'A sustainable city begins with good planning. As urban populations expand, city leaders need to guide development toward safer, better-connected, and more efficient areas. The World Bank emphasizes that strategic investment in urban planning is essential if cities are to deliver opportunity for all. It also highlights the importance of green infrastructure, sustainable mobility, transit-oriented development, flood protection, nature-based solutions, public spaces, and neighborhood upgrading. These ideas show that sustainable urban design must connect land use, transport, housing, environment, and public services instead of treating them as separate issues.',
    },
    {
      id: 'C',
      heading: 'Adequate Housing as a Foundation for Well-Being',
      text: "Housing is one of the most urgent parts of this challenge. UN-Habitat's World Cities Report 2026 focuses on the global housing crisis and presents adequate housing as a foundation for sustainable urban development and human well-being. Housing is not only a private matter; it affects health, safety, education, social inclusion, and climate resilience. When housing is unaffordable or poorly located, people may be forced into informal settlements, long commutes, or unsafe environments. For this reason, sustainable urban design must include affordable housing, secure land systems, basic services, and resilient neighborhoods.",
    },
    {
      id: 'D',
      heading: 'Climate Hazards: Combining Grey & Green Solutions',
      text: 'Climate risk is another major reason cities must be redesigned. Many urban areas are exposed to floods, heatwaves, water scarcity, and other climate-related hazards. The World Bank notes that urban flooding is one of the most pressing hazards affecting cities today, driven by rapid urbanization and climate change. It argues that solutions need to go beyond infrastructure alone and include urban planning, governance, and financing. In practice, this means cities should combine grey infrastructure, such as drainage systems, with green and nature-based solutions, such as parks, wetlands, trees, and water-sensitive design.',
    },
    {
      id: 'E',
      heading: 'Human-Centered Smart Cities',
      text: 'Technology can also support sustainable urban design, but it should serve people rather than replace human-centered planning. The World Economic Forum argues that smart cities need to become integrated urban ecosystems, using innovation and collaboration to respond to ageing infrastructure, rising energy demand, and growing urban populations. A smart city should therefore use data to improve transport, energy, safety, housing, and services, while still protecting inclusion, trust, and quality of life.',
    },
    {
      id: 'F',
      heading: 'Cities as Complete, Livable Living Systems',
      text: 'A sustainable urban future depends on designing cities as complete living systems. Good cities need efficient public transport, walkable streets, green spaces, affordable housing, waste management, clean energy, climate resilience, and inclusive public services. The goal is not simply to build bigger cities, but to build cities that are livable, fair, low-carbon, and prepared for change.',
    },
  ],
  mcqQuestions: [
    {
      id: 'u3-mcq-1',
      tag: 'Main Idea • Q1',
      prompt: 'What is the main message of the passage?',
      options: [
        'Cities should reduce growth to avoid future urban problems.',
        'Cities need sustainable design to manage growth and risks.',
        'Cities should use smart technology to solve all problems.',
        'Cities need housing policies more than other solutions.',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'This means sustainable urban design is not only about making cities look better; it is about shaping how people live, move, work, and adapt to future risks.',
      explanationVi:
        'Thông điệp xuyên suốt từ Đoạn A đến Đoạn F là các đô thị cần quy hoạch và thiết kế bền vững để quản lý tăng trưởng và thích ứng với rủi ro.',
    },
    {
      id: 'u3-mcq-2',
      tag: 'Detail • Q2',
      prompt: 'According to Paragraph A, why are cities important?',
      options: [
        'They bring together jobs, services, culture, and innovation.',
        'They reduce pressure on transport, housing, and services.',
        'They prevent people from moving between different regions.',
        'They remove environmental risks through urban growth.',
      ],
      correctIndex: 0,
      paragraphRef: 'A',
      evidenceQuote:
        'Urbanization can create opportunity: cities concentrate jobs, infrastructure, services, culture, and innovation.',
      explanationVi:
        '“Concentrate” được diễn đạt lại thành “bring together” (tập trung việc làm, hạ tầng, dịch vụ, văn hóa và đổi mới sáng tạo).',
    },
    {
      id: 'u3-mcq-3',
      tag: 'Detail • Q3',
      prompt: 'What can result from poorly managed urban growth?',
      options: [
        'It can create congestion, pollution, weak services, and inequality.',
        'It can improve rural services, transport, housing, and safety.',
        'It can reduce travel demand, housing costs, and public pressure.',
        'It can make cities smaller, cleaner, safer, and easier to manage.',
      ],
      correctIndex: 0,
      paragraphRef: 'A',
      evidenceQuote:
        'When growth is poorly managed, cities may face congestion, pollution, urban sprawl, weak services, and unequal access to opportunity.',
      explanationVi:
        'Đoạn A nêu rõ hệ quả của tăng trưởng đô thị thiếu quản lý tốt là tắc nghẽn, ô nhiễm, đô thị lan tỏa, dịch vụ yếu kém và bất bình đẳng cơ hội.',
    },
    {
      id: 'u3-mcq-4',
      tag: 'Detail • Q4',
      prompt: 'How does the passage describe sustainable urban design?',
      options: [
        'It improves city appearance through modern buildings and spaces.',
        'It connects land use, transport, housing, environment, and services.',
        'It uses data systems to replace traditional urban planning.',
        'It separates city functions to make planning less complex.',
      ],
      correctIndex: 1,
      paragraphRef: 'B',
      evidenceQuote:
        'These ideas show that sustainable urban design must connect land use, transport, housing, environment, and public services instead of treating them as separate issues.',
      explanationVi:
        'Đoạn B khẳng định thiết kế đô thị bền vững phải kết nối sử dụng đất, giao thông, nhà ở, môi trường và dịch vụ công thay vì tách rời chúng.',
    },
    {
      id: 'u3-mcq-5',
      tag: 'Detail • Q11',
      prompt: 'According to Paragraph B, why should city systems be planned together?',
      options: [
        'Transport, housing, services, and environment are closely connected.',
        'Public spaces, roads, buildings, and housing should stay separate.',
        'Economic growth, tourism, and shopping should be planned first.',
        'Digital systems, data tools, and smart services work alone.',
      ],
      correctIndex: 0,
      paragraphRef: 'B',
      evidenceQuote:
        'These ideas show that sustainable urban design must connect land use, transport, housing, environment, and public services instead of treating them as separate issues.',
      explanationVi:
        'Các hệ thống giao thông, nhà ở, dịch vụ và môi trường liên kết chặt chẽ với nhau nên cần quy hoạch tổng thể thay vì xử lý riêng lẻ.',
    },
    {
      id: 'u3-mcq-6',
      tag: 'Detail • Q12',
      prompt: 'Why is housing described as an urgent urban challenge?',
      options: [
        'It affects health, safety, education, inclusion, and resilience.',
        'It supports private investment, property value, and ownership.',
        'It matters less than transport, energy, roads, and services.',
        'It affects only people living far from central urban areas.',
      ],
      correctIndex: 0,
      paragraphRef: 'C',
      evidenceQuote:
        'Housing is not only a private matter; it affects health, safety, education, social inclusion, and climate resilience.',
      explanationVi:
        'Đoạn C nhấn mạnh nhà ở không chỉ là chuyện cá nhân mà tác động trực tiếp đến sức khỏe, an toàn, giáo dục, hòa nhập xã hội và khả năng chống chịu khí hậu.',
    },
    {
      id: 'u3-mcq-7',
      tag: 'Detail • Q13',
      prompt: 'What may happen when housing is unaffordable or poorly located?',
      options: [
        'People may enjoy shorter commutes and stronger public services.',
        'People may face informal settlements, long commutes, or unsafe areas.',
        'People may gain better green spaces and climate protection.',
        'People may depend less on public transport and city services.',
      ],
      correctIndex: 1,
      paragraphRef: 'C',
      evidenceQuote:
        'When housing is unaffordable or poorly located, people may be forced into informal settlements, long commutes, or unsafe environments.',
      explanationVi:
        'Khi nhà ở quá đắt đỏ hoặc ở vị trí bất lợi, người dân có thể buộc phải sống trong các khu định cư tự phát (informal settlements), đi làm xa hoặc ở nơi thiếu an toàn.',
    },
    {
      id: 'u3-mcq-8',
      tag: 'Detail • Q14',
      prompt: 'According to Paragraph D, why is urban flooding becoming more serious?',
      options: [
        'It is linked to tourism growth and shopping center development.',
        'It is driven by rapid urbanization and climate change.',
        'It is caused mainly by smart technology and traffic systems.',
        'It is reduced when fewer people move into large cities.',
      ],
      correctIndex: 1,
      paragraphRef: 'D',
      evidenceQuote:
        'The World Bank notes that urban flooding is one of the most pressing hazards affecting cities today, driven by rapid urbanization and climate change.',
      explanationVi:
        'Đoạn D nêu nguyên nhân trực tiếp khiến ngập lụt đô thị trở nên nghiêm trọng là tốc độ đô thị hóa nhanh và biến đổi khí hậu.',
    },
    {
      id: 'u3-mcq-9',
      tag: 'Attitude • Q15',
      prompt: "What is the passage's view of smart cities?",
      options: [
        'They should replace human planning with automated decisions.',
        'They should focus mainly on technology companies and systems.',
        'They should use data to improve services and support people.',
        'They should avoid traditional infrastructure and public services.',
      ],
      correctIndex: 2,
      paragraphRef: 'E',
      evidenceQuote:
        'Technology can also support sustainable urban design, but it should serve people rather than replace human-centered planning... A smart city should therefore use data to improve transport, energy, safety, housing, and services...',
      explanationVi:
        'Đoạn E khẳng định công nghệ trong thành phố thông minh phải phục vụ con người và dùng dữ liệu để nâng cao dịch vụ công chứ không thay thế quy hoạch lấy con người làm trung tâm.',
    },
  ],
  summaryTask: {
    id: 'u3-lms-summary',
    title: 'LMS Summary Completion: Urbanization, Biodiversity & Sustainable Cities',
    instruction:
      'Complete the LMS Unit 3 summary below. Write ONE WORD ONLY in each blank (use hyphenated compound words where appropriate).',
    wordLimitNote: 'ONE WORD ONLY',
    format: 'paragraph',
    paragraphs: [
      'Urbanization is rapidly transforming the world, impacting {1} and ecosystems. Urban growth is projected to be {2}, with 6.3 billion people expected to live in cities by 2050, particularly in areas {3} to biodiversity-rich regions.',
      'Sustainable development is crucial for {4} economic, social, and environmental {5}. Cities offer significant opportunities and solutions for nature {6} and protection, which can improve human health and {7}.',
      'Well-functioning urban ecosystems help mitigate {8} like water shortages and urban flooding while combating environmental {9}. Ultimately, prioritizing urban {10} is vital for building livable, low-carbon cities.',
    ],
    wordBank: [
      'biodiversity',
      'substantial',
      'adjacent',
      'balancing',
      'aspects',
      'conservation',
      'well-being',
      'risks',
      'degradation',
      'potential',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['biodiversity'],
        displayAnswer: 'biodiversity',
        paragraphRef: 'D',
        evidenceQuote: 'combine grey infrastructure... with green and nature-based solutions, such as parks, wetlands, trees...',
        explanationVi: 'Bài tập LMS Unit 3 (Câu 1): Đô thị hóa tác động trực tiếp tới đa dạng sinh học (biodiversity) và hệ sinh thái.',
      },
      {
        blankId: '2',
        acceptedAnswers: ['substantial'],
        displayAnswer: 'substantial',
        paragraphRef: 'A',
        evidenceQuote: 'The world is becoming increasingly urban, and cities now sit at the center of the most important development challenges.',
        explanationVi: 'LMS Unit 3 (Câu 2): “projected to be substantial” — mức tăng trưởng đô thị được dự báo là rất lớn / đáng kể.',
      },
      {
        blankId: '3',
        acceptedAnswers: ['adjacent'],
        displayAnswer: 'adjacent',
        paragraphRef: 'D',
        evidenceQuote: 'Many urban areas are exposed to floods, heatwaves, water scarcity, and other climate-related hazards.',
        explanationVi: 'LMS Unit 3 (Câu 3): “adjacent to biodiversity-rich regions” — nằm kế cận / sát các khu vực giàu đa dạng sinh học.',
      },
      {
        blankId: '4',
        acceptedAnswers: ['balancing'],
        displayAnswer: 'balancing',
        paragraphRef: 'B',
        evidenceQuote: 'sustainable urban design must connect land use, transport, housing, environment, and public services...',
        explanationVi: 'LMS Unit 3 (Câu 4): “crucial for balancing...” — đóng vai trò cốt yếu trong việc cân bằng kinh tế, xã hội và môi trường.',
      },
      {
        blankId: '5',
        acceptedAnswers: ['aspects'],
        displayAnswer: 'aspects',
        paragraphRef: 'B',
        evidenceQuote: 'connect land use, transport, housing, environment, and public services instead of treating them as separate issues.',
        explanationVi: 'LMS Unit 3 (Câu 5): “economic, social, and environmental aspects” — ba khía cạnh cốt lõi của phát triển bền vững.',
      },
      {
        blankId: '6',
        acceptedAnswers: ['conservation'],
        displayAnswer: 'conservation',
        paragraphRef: 'D',
        evidenceQuote: 'green and nature-based solutions, such as parks, wetlands, trees, and water-sensitive design.',
        explanationVi: 'LMS Unit 3 (Câu 6): “nature conservation and protection” — bảo tồn và bảo vệ thiên nhiên.',
      },
      {
        blankId: '7',
        acceptedAnswers: ['well-being', 'wellbeing'],
        displayAnswer: 'well-being',
        paragraphRef: 'C',
        evidenceQuote: 'presents adequate housing as a foundation for sustainable urban development and human well-being.',
        explanationVi: 'LMS Unit 3 (Câu 7) & Đoạn C: “human health and well-being” — sức khỏe và phúc lợi/chất lượng sống của con người.',
      },
      {
        blankId: '8',
        acceptedAnswers: ['risks', 'hazards'],
        displayAnswer: 'risks',
        paragraphRef: 'A',
        evidenceQuote: 'shaping how people live, move, work, and adapt to future risks.',
        explanationVi: 'LMS Unit 3 (Câu 8) & Đoạn A/D: “mitigate risks” — giảm thiểu các rủi ro như thiếu nước sạch hoặc ngập lụt.',
      },
      {
        blankId: '9',
        acceptedAnswers: ['degradation'],
        displayAnswer: 'degradation',
        paragraphRef: 'A',
        evidenceQuote: 'When growth is poorly managed, cities may face congestion, pollution, urban sprawl...',
        explanationVi: 'LMS Unit 3 (Câu 9): “environmental degradation” — sự suy thoái môi trường.',
      },
      {
        blankId: '10',
        acceptedAnswers: ['potential'],
        displayAnswer: 'potential',
        paragraphRef: 'F',
        evidenceQuote: 'The goal is not simply to build bigger cities, but to build cities that are livable, fair, low-carbon, and prepared for change.',
        explanationVi: 'LMS Unit 3 (Câu 10): “prioritizing urban potential” — ưu tiên phát huy tiềm năng bền vững của đô thị.',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'u3-tfng-1',
      statement: 'Urbanization can create opportunities, but its benefits depend on how city growth is managed.',
      answer: 'TRUE',
      paragraphRef: 'A',
      evidenceQuote:
        'According to the World Bank, cities are engines of global economic growth, but the benefits of urbanization are not automatic. When growth is poorly managed, cities may face congestion, pollution...',
      explanationVi: 'Textbook Q19: Đoạn A nêu rõ đô thị hóa tạo ra cơ hội nhưng lợi ích không tự động có được mà phụ thuộc vào cách quản lý tăng trưởng → TRUE.',
    },
    {
      id: 'u3-tfng-2',
      statement: 'The passage says sustainable urban design is mainly about making cities look more beautiful.',
      answer: 'FALSE',
      paragraphRef: 'A',
      evidenceQuote:
        'This means sustainable urban design is not only about making cities look better; it is about shaping how people live, move, work, and adapt to future risks.',
      explanationVi: 'Textbook Q20: Đoạn A bác bỏ quan điểm thiết kế đô thị bền vững chỉ để làm đẹp bề ngoài → FALSE.',
    },
    {
      id: 'u3-tfng-3',
      statement: 'The passage gives a specific example of one city that successfully used green roofs to reduce heat.',
      answer: 'NOT GIVEN',
      paragraphRef: 'D',
      evidenceQuote:
        'In practice, this means cities should combine grey infrastructure, such as drainage systems, with green and nature-based solutions, such as parks, wetlands, trees, and water-sensitive design.',
      explanationVi: 'Textbook Q21: Bài đọc có nhắc đến giải pháp xanh (parks, wetlands, trees) nhưng KHÔNG nêu tên bất kỳ thành phố cụ thể nào dùng mái nhà xanh → NOT GIVEN.',
    },
    {
      id: 'u3-tfng-4',
      statement: 'The passage argues that smart technology should support people-centered urban planning.',
      answer: 'TRUE',
      paragraphRef: 'E',
      evidenceQuote:
        'Technology can also support sustainable urban design, but it should serve people rather than replace human-centered planning.',
      explanationVi: 'Textbook Q22: Đoạn E khẳng định công nghệ phải phục vụ con người và hỗ trợ quy hoạch lấy con người làm trung tâm → TRUE.',
    },
    {
      id: 'u3-tfng-5',
      statement: 'According to UN-Habitat, housing is strictly a private issue unrelated to climate resilience.',
      answer: 'FALSE',
      paragraphRef: 'C',
      evidenceQuote:
        'Housing is not only a private matter; it affects health, safety, education, social inclusion, and climate resilience.',
      explanationVi: 'Đoạn C khẳng định nhà ở không chỉ là vấn đề cá nhân mà ảnh hưởng trực tiếp tới khả năng chống chịu khí hậu (climate resilience) → FALSE.',
    },
    {
      id: 'u3-tfng-6',
      statement: 'More than 80% of global smart-city funding is currently spent on public transport sensors.',
      answer: 'NOT GIVEN',
      paragraphRef: 'E',
      evidenceQuote:
        'A smart city should therefore use data to improve transport, energy, safety, housing, and services, while still protecting inclusion, trust, and quality of life.',
      explanationVi: 'Đoạn E không đề cập đến con số phần trăm ngân sách dành cho cảm biến giao thông công cộng → NOT GIVEN.',
    },
  ],
  vocabQuestions: [
    {
      id: 'u3-voc-1',
      targetWord: 'automatic',
      paragraphRef: 'A',
      contextExcerpt:
        'According to the World Bank, cities are engines of global economic growth, but the benefits of urbanization are not automatic.',
      prompt: 'Textbook Q16: In Paragraph A, the word "automatic" is closest in meaning to:',
      options: [
        'costly or expensive',
        'certain or guaranteed',
        'short-term or temporary',
        'hidden or invisible',
      ],
      correctIndex: 1,
      synonyms: ['guaranteed', 'inevitable', 'assured'],
      meaningVi: 'chắc chắn, nghiễm nhiên đạt được',
      explanationVi: 'Textbook Q16 (tr. 33): “not automatic” nghĩa là lợi ích không nghiễm nhiên hay được bảo đảm chắc chắn (certain or guaranteed) nếu thiếu quy hoạch tốt.',
    },
    {
      id: 'u3-voc-2',
      targetWord: 'foundation',
      paragraphRef: 'C',
      contextExcerpt:
        "UN-Habitat's World Cities Report 2026 focuses on the global housing crisis and presents adequate housing as a foundation for sustainable urban development and human well-being.",
      prompt: 'Textbook Q17: In Paragraph C, the word "foundation" is closest in meaning to:',
      options: [
        'outside decoration',
        'basic support',
        'final outcome',
        'private decision',
      ],
      correctIndex: 1,
      synonyms: ['basis', 'cornerstone', 'fundamental support'],
      meaningVi: 'nền tảng, trụ cột cơ bản',
      explanationVi: 'Textbook Q17 (tr. 33): “foundation” mang nghĩa nền tảng cơ bản (basic support) cho phát triển đô thị bền vững.',
    },
    {
      id: 'u3-voc-3',
      targetWord: 'green and nature-based solutions',
      paragraphRef: 'D',
      contextExcerpt:
        'In practice, this means cities should combine grey infrastructure, such as drainage systems, with green and nature-based solutions, such as parks, wetlands, trees, and water-sensitive design.',
      prompt: 'Textbook Q18: In Paragraph D, "green and nature-based solutions" refer to solutions such as:',
      options: [
        'shopping malls, parking lots, roads, and highways',
        'wider streets, flyovers, tunnels, and car lanes',
        'parks, wetlands, trees, and water-sensitive design',
        'mobile apps, online systems, sensors, and data tools',
      ],
      correctIndex: 2,
      synonyms: ['ecological infrastructure', 'natural urban buffers'],
      meaningVi: 'các giải pháp xanh và dựa vào thiên nhiên',
      explanationVi: 'Textbook Q18 (tr. 34): Cụm “such as parks, wetlands, trees, and water-sensitive design” ngay phía sau giải thích trực tiếp cho thuật ngữ này.',
    },
    {
      id: 'u3-voc-4',
      targetWord: 'urban sprawl',
      paragraphRef: 'A',
      contextExcerpt:
        'When growth is poorly managed, cities may face congestion, pollution, urban sprawl, weak services, and unequal access to opportunity.',
      prompt: 'According to Unit 3 Activity 2 & Paragraph A, "urban sprawl" means:',
      options: [
        'the uncontrolled spread of a city into surrounding areas, creating longer commutes',
        'the construction of affordable apartments near subway stations',
        'the restoration of urban wetlands to absorb heavy rainfall',
        'the use of digital sensors to reduce electricity consumption',
      ],
      correctIndex: 0,
      synonyms: ['unplanned urban expansion', 'outward city spread'],
      meaningVi: 'sự bành trướng / lan tỏa đô thị thiếu kiểm soát',
      explanationVi: 'Khớp định nghĩa chuẩn Textbook Activity 2 (tr. 30, mục j): “The uncontrolled spread of a city into surrounding areas, often creating longer travel distances and greater car dependence.”',
    },
    {
      id: 'u3-voc-5',
      targetWord: 'informal settlements',
      paragraphRef: 'C',
      contextExcerpt:
        'When housing is unaffordable or poorly located, people may be forced into informal settlements, long commutes, or unsafe environments.',
      prompt: 'In Paragraph C, "informal settlements" refers to:',
      options: [
        'luxury suburban gated communities with private parks',
        'residential areas where people often live without secure land rights or full basic services',
        'temporary co-working offices designed for digital nomads',
        'mixed-use commercial districts in historic city centers',
      ],
      correctIndex: 1,
      synonyms: ['unplanned housing areas', 'shantytowns'],
      meaningVi: 'khu định cư tự phát / phi chính thức (thiếu pháp lý đất đai và dịch vụ cơ bản)',
      explanationVi: 'Khớp định nghĩa Textbook Activity 2 (tr. 30, mục i): “Residential areas where people often live without secure land rights, formal housing, or full access to basic services.”',
    },
    {
      id: 'u3-voc-6',
      targetWord: 'climate resilience',
      paragraphRef: 'F',
      contextExcerpt:
        'Good cities need efficient public transport, walkable streets, green spaces, affordable housing, waste management, clean energy, climate resilience, and inclusive public services.',
      prompt: 'In Unit 3 (Paragraphs C & F), "climate resilience" is best defined as:',
      options: [
        'eliminating all rainfall and seasonal weather changes in cities',
        'the ability of a city to prepare for, respond to, and recover from climate-related risks',
        'replacing all concrete drainage systems with underground highways',
        'moving urban populations permanently back to rural villages',
      ],
      correctIndex: 1,
      synonyms: ['climate adaptability', 'hazard recovery capacity'],
      meaningVi: 'khả năng chống chịu và phục hồi trước biến đổi khí hậu',
      explanationVi: 'Khớp định nghĩa Textbook Activity 2 (tr. 30, mục d): “The ability of a city to prepare for, respond to, and recover from climate-related risks such as floods, heatwaves, and storms.”',
    },
  ],
};

const PASSAGE_U5: ReadingPassage = {
  id: 'read-u5',
  nodeId: 'read-u5',
  isCoreRoadmapNode: true,
  unit: 5,
  code: 'UNIT 5 ★',
  sourceBadge: 'Giáo trình CTD2 (Tr. 64–68)',
  title: 'Agentic AI: From Answering Questions to Completing Goals',
  subtitleVi: 'Trí tuệ nhân tạo tác tử (Agentic AI), quy trình đa tác tử, rủi ro bảo mật & quản trị có trách nhiệm',
  academicSource: 'Sources: IBM (2026); Microsoft (2026); MIT Sloan School of Management (2026); World Economic Forum (2026)',
  estimatedMinutes: 14,
  xpReward: 60,
  paragraphs: [
    {
      id: 'A',
      heading: 'What Makes Agentic AI Different from a Chatbot?',
      text: 'Agentic AI is a form of artificial intelligence that can do more than respond to a single prompt. It can understand a goal, plan the steps needed to reach it, choose tools, take action, check results, and adjust its next move. In this way, it works less like a simple chatbot and more like a digital assistant that can manage a task from beginning to end. MIT Sloan describes agentic AI as systems that may include multiple agents working together on a task. IBM also explains that agentic AI can work toward a specific goal with limited supervision.',
    },
    {
      id: 'B',
      heading: 'From Simple Commands to Goal-Driven Execution',
      text: 'A useful example is the difference between asking for information and asking for a finished product. A traditional AI tool may answer the question, “What is climate change?” An agentic AI system could be asked to “prepare a short classroom report on climate change.” To complete this goal, it might search for information, compare sources, organize key ideas, write a draft, check whether the structure is clear, and revise the final version. The important change is that the user gives a goal, not just a simple command.',
    },
    {
      id: 'C',
      heading: 'Multi-Agent Workflows & Specialized Roles',
      text: 'Agentic AI often works through AI agents. Each agent can have a specific role inside a larger workflow. One agent may collect information, another may analyze it, and another may prepare the final output. In this way, complex work can be divided into smaller steps. Agents are becoming an important part of how AI systems are designed and used.',
    },
    {
      id: 'D',
      heading: 'Practical Applications Across Business, Software & Government',
      text: 'The potential uses of agentic AI are wide. In business, agents may help with customer support, document processing, scheduling, research, and workflow automation. In software development, they may help test code, find errors, or support modernization projects. In public services, the World Economic Forum notes that agentic AI may create value for governments, but organizations need to assess risks clearly before using it at scale.',
    },
    {
      id: 'E',
      heading: 'Governance, Autonomy & Security Risks',
      text: 'At the same time, agentic AI creates new concerns. Because agents can act across connected systems, they may create risks related to privacy, security, bias, tool misuse, and accountability. The World Economic Forum emphasizes that governance is essential because agentic systems may have expanded autonomy and memory. Microsoft also warns that agentic systems can introduce risks such as agent hijacking, sensitive data leakage, and inappropriate reliance if access control and permissions are weak.',
    },
    {
      id: 'F',
      heading: 'Designing Responsible & Trustworthy Agentic Systems',
      text: 'Agentic AI should therefore be understood as a powerful but responsible technology. Its value comes from helping people complete complex goals more efficiently. Its safety depends on clear limits, human oversight, secure permissions, audit trails, and careful testing. The future of agentic AI is not simply about making machines more autonomous. It is about designing systems that can act usefully while remaining trustworthy.',
    },
  ],
  mcqQuestions: [
    {
      id: 'u5-mcq-1',
      tag: 'Main Idea • Task 1.1',
      prompt: 'What is the main purpose of the passage?',
      options: [
        'To compare agentic AI with traditional search engines',
        'To explain agentic AI, including its uses and risks',
        'To promote agentic AI for immediate workplace use',
        'To describe the historical development of AI agents',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'Agentic AI is a form of artificial intelligence that can do more than respond to a single prompt... The potential uses of agentic AI are wide... At the same time, agentic AI creates new concerns.',
      explanationVi:
        'Bài đọc giải thích toàn diện khái niệm Agentic AI (Đoạn A–C), các ứng dụng tiềm năng (Đoạn D) cùng rủi ro và biện pháp kiểm soát (Đoạn E–F).',
    },
    {
      id: 'u5-mcq-2',
      tag: 'Detail • Task 1.2',
      prompt: 'How is agentic AI different from a simple chatbot?',
      options: [
        'It gives shorter responses to user questions',
        'It works toward goals through several steps',
        'It avoids using tools or connected systems',
        'It focuses mainly on storing user information',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'It can understand a goal, plan the steps needed to reach it, choose tools, take action, check results, and adjust its next move.',
      explanationVi:
        'Khác với chatbot chỉ trả lời từng câu lệnh đơn, Agentic AI hướng tới mục tiêu (goal) thông qua việc lập kế hoạch và thực thi nhiều bước.',
    },
    {
      id: 'u5-mcq-3',
      tag: 'Detail • Task 1.3',
      prompt: 'In the climate change example, what can agentic AI do?',
      options: [
        'Define the topic using one simple response',
        'Translate climate information into another language',
        'Prepare a classroom report through several steps',
        'Replace the teacher’s role in the classroom',
      ],
      correctIndex: 2,
      paragraphRef: 'B',
      evidenceQuote:
        'An agentic AI system could be asked to “prepare a short classroom report on climate change.” To complete this goal, it might search for information, compare sources, organize key ideas, write a draft...',
      explanationVi:
        'Đoạn B lấy ví dụ Agentic AI tự tìm thông tin, đối chiếu nguồn, lập dàn ý, viết nháp và chỉnh sửa để hoàn thành báo cáo cho lớp học.',
    },
    {
      id: 'u5-mcq-4',
      tag: 'Detail • Task 1.4',
      prompt: 'Why are AI agents important in agentic AI systems?',
      options: [
        'They perform different roles within a workflow',
        'They prevent the system from planning actions',
        'They remove the need for user-defined goals',
        'They work mainly as customer service tools',
      ],
      correctIndex: 0,
      paragraphRef: 'C',
      evidenceQuote:
        'Each agent can have a specific role inside a larger workflow. One agent may collect information, another may analyze it, and another may prepare the final output.',
      explanationVi:
        'Đoạn C chỉ rõ mỗi AI agent đảm nhiệm một vai trò chuyên biệt trong quy trình lớn (thu thập, phân tích, tổng hợp đầu ra).',
    },
    {
      id: 'u5-mcq-5',
      tag: 'Detail • Task 1.5',
      prompt: 'According to the passage, what should organizations do before using agentic AI widely?',
      options: [
        'Give AI systems full access to all data',
        'Remove human supervision from the process',
        'Assess possible risks and apply safeguards',
        'Limit agentic AI to simple question-answering',
      ],
      correctIndex: 2,
      paragraphRef: 'D',
      evidenceQuote:
        'organizations need to assess risks clearly before using it at scale.',
      explanationVi:
        'Đoạn D & F nhấn mạnh các tổ chức phải đánh giá rõ rủi ro (assess risks clearly) và áp dụng cơ chế kiểm soát an toàn trước khi triển khai diện rộng.',
    },
    {
      id: 'u5-mcq-6',
      tag: 'Inference • Task 4.18',
      prompt: 'What can be inferred about the user’s role when using agentic AI?',
      options: [
        'The user defines the goal, while the system manages the process',
        'The user gives detailed instructions for every small system action',
        'The user provides data mainly for permanent system storage',
        'The user avoids checking the quality of the final output',
      ],
      correctIndex: 0,
      paragraphRef: 'B',
      evidenceQuote:
        'The important change is that the user gives a goal, not just a simple command.',
      explanationVi:
        'Người dùng đóng vai trò xác định mục tiêu đầu ra (defines the goal) và giám sát (human oversight), còn hệ thống tự lập kế hoạch và xử lý chuỗi bước trung gian.',
    },
    {
      id: 'u5-mcq-7',
      tag: 'Inference • Task 4.19',
      prompt: 'What does the passage imply about agentic AI in organizations?',
      options: [
        'It can improve operations if risks are carefully managed',
        'It becomes useful only after human roles are removed',
        'It should be used freely to increase workplace speed',
        'It remains safe as long as it produces fast results',
      ],
      correctIndex: 0,
      paragraphRef: 'D',
      evidenceQuote:
        'the World Economic Forum notes that agentic AI may create value for governments, but organizations need to assess risks clearly before using it at scale.',
      explanationVi:
        'Agentic AI mang lại giá trị vận hành lớn cho doanh nghiệp và dịch vụ công với điều kiện rủi ro được đánh giá và quản trị chặt chẽ.',
    },
    {
      id: 'u5-mcq-8',
      tag: 'Inference • Task 4.20',
      prompt: 'What can be inferred from the explanation of AI agents?',
      options: [
        'Agentic AI depends on one agent completing every task',
        'Agentic AI can divide complex work into smaller roles',
        'AI agents should avoid sharing results in a workflow',
        'AI agents are mainly designed to answer definitions',
      ],
      correctIndex: 1,
      paragraphRef: 'C',
      evidenceQuote:
        'Each agent can have a specific role inside a larger workflow... In this way, complex work can be divided into smaller steps.',
      explanationVi:
        'Đoạn C cho thấy công việc phức tạp được chia nhỏ thành các vai trò/bước chuyên môn hóa giữa nhiều tác tử.',
    },
    {
      id: 'u5-mcq-9',
      tag: 'Inference • Task 4.21',
      prompt: 'What does the final paragraph suggest about the future of agentic AI?',
      options: [
        'Greater autonomy should be valued more than trust',
        'Human oversight will become unnecessary over time',
        'Efficiency should be balanced with safety and trust',
        'Faster task completion is the main goal of agentic AI',
      ],
      correctIndex: 2,
      paragraphRef: 'F',
      evidenceQuote:
        'The future of agentic AI is not simply about making machines more autonomous. It is about designing systems that can act usefully while remaining trustworthy.',
      explanationVi:
        'Đoạn F kết luận tương lai của Agentic AI không chỉ chạy theo mức độ tự chủ mà phải cân bằng giữa tính hữu ích/hiệu suất với sự an toàn và đáng tin cậy.',
    },
  ],
  summaryTask: {
    id: 'u5-summary',
    title: 'Textbook Task 5: Completing a Summary (Agentic AI)',
    instruction:
      'Complete the summary below using words from the reading passage. Write NO MORE THAN TWO WORDS for each answer.',
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'paragraph',
    paragraphs: [
      'Agentic AI is different from a simple chatbot because it can understand a {1}, plan steps, choose tools, take action, and adjust its next move. Instead of only answering a question, it can help complete a {2} from beginning to end.',
      'Agentic AI often uses different AI {3}, each with a role in a larger workflow. It may be useful in areas such as customer support, scheduling, research, and workflow {4}, though organizations must {5} clearly before deploying it at scale.',
      'However, it also creates risks related to privacy, security, bias, tool misuse, and {6}, making strong {7} essential. For this reason, agentic AI requires {8}, secure permissions, audit trails, and careful {9}.',
    ],
    wordBank: [
      'goal',
      'task',
      'agents',
      'automation',
      'assess risks',
      'accountability',
      'governance',
      'human oversight',
      'testing',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['goal', 'specific goal'],
        displayAnswer: 'goal',
        paragraphRef: 'A',
        evidenceQuote: 'It can understand a goal, plan the steps needed to reach it, choose tools, take action, check results, and adjust its next move.',
        explanationVi: 'Textbook Task 5 (Q22): Agentic AI hiểu được một mục tiêu (goal) thay vì chỉ phản hồi một câu lệnh đơn.',
      },
      {
        blankId: '2',
        acceptedAnswers: ['task'],
        displayAnswer: 'task',
        paragraphRef: 'A',
        evidenceQuote: 'more like a digital assistant that can manage a task from beginning to end.',
        explanationVi: 'Textbook Task 5 (Q23): Hoàn thành trọn vẹn một nhiệm vụ (task) từ đầu đến cuối.',
      },
      {
        blankId: '3',
        acceptedAnswers: ['agents'],
        displayAnswer: 'agents',
        paragraphRef: 'C',
        evidenceQuote: 'Agentic AI often works through AI agents. Each agent can have a specific role inside a larger workflow.',
        explanationVi: 'Textbook Task 5 (Q24): Phía trước chỗ trống đã có từ “AI”, nên điền “agents” (AI agents).',
      },
      {
        blankId: '4',
        acceptedAnswers: ['automation'],
        displayAnswer: 'automation',
        paragraphRef: 'D',
        evidenceQuote: 'In business, agents may help with customer support, document processing, scheduling, research, and workflow automation.',
        explanationVi: 'Textbook Task 5 (Q25): Đi sau “workflow” là “automation” (tự động hóa quy trình làm việc).',
      },
      {
        blankId: '5',
        acceptedAnswers: ['assess risks'],
        displayAnswer: 'assess risks',
        paragraphRef: 'D',
        evidenceQuote: 'organizations need to assess risks clearly before using it at scale.',
        explanationVi: 'Đoạn D & Vocabulary Practice (tr. 65, câu 5): Tổ chức cần đánh giá rủi ro (assess risks) trước khi áp dụng ở quy mô lớn.',
      },
      {
        blankId: '6',
        acceptedAnswers: ['accountability'],
        displayAnswer: 'accountability',
        paragraphRef: 'E',
        evidenceQuote: 'they may create risks related to privacy, security, bias, tool misuse, and accountability.',
        explanationVi: 'Textbook Task 5 (Q26): Rủi ro liên quan tới quyền riêng tư, bảo mật, thiên kiến, lạm dụng công cụ và trách nhiệm giải trình (accountability).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['governance'],
        displayAnswer: 'governance',
        paragraphRef: 'E',
        evidenceQuote: 'The World Economic Forum emphasizes that governance is essential because agentic systems may have expanded autonomy and memory.',
        explanationVi: 'Đoạn E & Vocabulary Practice (tr. 65, câu 1): Quản trị (governance) đóng vai trò thiết yếu.',
      },
      {
        blankId: '8',
        acceptedAnswers: ['human oversight', 'clear limits'],
        displayAnswer: 'human oversight',
        paragraphRef: 'F',
        evidenceQuote: 'Its safety depends on clear limits, human oversight, secure permissions, audit trails, and careful testing.',
        explanationVi: 'Đoạn F: Sự an toàn đòi hỏi sự giám sát của con người (human oversight) và giới hạn rõ ràng.',
      },
      {
        blankId: '9',
        acceptedAnswers: ['testing'],
        displayAnswer: 'testing',
        paragraphRef: 'F',
        evidenceQuote: 'Its safety depends on clear limits, human oversight, secure permissions, audit trails, and careful testing.',
        explanationVi: 'Textbook Task 5 (Q27): Sau tính từ “careful” là danh từ “testing” (kiểm thử cẩn trọng).',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'u5-tfng-1',
      statement: 'Agentic AI can work toward a goal with limited supervision.',
      answer: 'TRUE',
      paragraphRef: 'A',
      evidenceQuote: 'IBM also explains that agentic AI can work toward a specific goal with limited supervision.',
      explanationVi: 'Textbook Task 3 (Q12): Khớp hoàn toàn với nhận định của IBM ở cuối Đoạn A → TRUE.',
    },
    {
      id: 'u5-tfng-2',
      statement: 'The passage says agentic AI is useful only in education.',
      answer: 'FALSE',
      paragraphRef: 'D',
      evidenceQuote:
        'The potential uses of agentic AI are wide. In business... In software development... In public services...',
      explanationVi: 'Textbook Task 3 (Q13): Đoạn D nêu hàng loạt ứng dụng rộng rãi trong kinh doanh, phát triển phần mềm và dịch vụ công, không phải chỉ trong giáo dục → FALSE.',
    },
    {
      id: 'u5-tfng-3',
      statement: 'In an agentic AI workflow, different agents may do different tasks.',
      answer: 'TRUE',
      paragraphRef: 'C',
      evidenceQuote:
        'Each agent can have a specific role inside a larger workflow. One agent may collect information, another may analyze it, and another may prepare the final output.',
      explanationVi: 'Textbook Task 3 (Q14): Đoạn C mô tả mỗi tác tử đảm nhiệm một nhiệm vụ khác nhau trong quy trình → TRUE.',
    },
    {
      id: 'u5-tfng-4',
      statement: 'Microsoft warns that weak access control and permissions can create risks.',
      answer: 'TRUE',
      paragraphRef: 'E',
      evidenceQuote:
        'Microsoft also warns that agentic systems can introduce risks such as agent hijacking, sensitive data leakage, and inappropriate reliance if access control and permissions are weak.',
      explanationVi: 'Textbook Task 3 (Q15): Khớp chính xác cảnh báo của Microsoft trong Đoạn E → TRUE.',
    },
    {
      id: 'u5-tfng-5',
      statement: 'The passage says agentic AI is already used in every government service.',
      answer: 'NOT GIVEN',
      paragraphRef: 'D',
      evidenceQuote:
        'In public services, the World Economic Forum notes that agentic AI may create value for governments, but organizations need to assess risks clearly before using it at scale.',
      explanationVi: 'Textbook Task 3 (Q16): Bài đọc chỉ nói Agentic AI “có thể tạo giá trị cho chính phủ”, hoàn toàn không có thông tin nó đã được dùng trong mọi dịch vụ công → NOT GIVEN.',
    },
    {
      id: 'u5-tfng-6',
      statement: 'Human oversight can help make agentic AI safer.',
      answer: 'TRUE',
      paragraphRef: 'F',
      evidenceQuote:
        'Its safety depends on clear limits, human oversight, secure permissions, audit trails, and careful testing.',
      explanationVi: 'Textbook Task 3 (Q17): Đoạn F nêu rõ sự an toàn của Agentic AI phụ thuộc vào sự giám sát của con người (human oversight) → TRUE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'u5-voc-1',
      targetWord: 'autonomy',
      paragraphRef: 'E',
      contextExcerpt:
        'The World Economic Forum emphasizes that governance is essential because agentic systems may have expanded autonomy and memory.',
      prompt: 'According to Unit 5 Key Terms (p. 64) & Paragraph E, "autonomy" means:',
      options: [
        'the ability to act or make decisions independently',
        'a manual checklist written by software engineers',
        'a database storing encrypted customer passwords',
        'the requirement to ask humans before every calculation',
      ],
      correctIndex: 0,
      synonyms: ['independence', 'self-direction'],
      meaningVi: 'tính tự chủ (khả năng tự hành động hoặc ra quyết định độc lập)',
      explanationVi: 'Khớp định nghĩa chuẩn Textbook p. 64 (Definition 1): “the ability to act or make decisions independently”.',
    },
    {
      id: 'u5-voc-2',
      targetWord: 'audit trails',
      paragraphRef: 'F',
      contextExcerpt:
        'Its safety depends on clear limits, human oversight, secure permissions, audit trails, and careful testing.',
      prompt: 'In Paragraph F, "audit trails" refers to:',
      options: [
        'marketing campaigns created by social media bots',
        'records that show what actions were taken and when',
        'high-speed network cables connecting cloud servers',
        'training courses for university computer science students',
      ],
      correctIndex: 1,
      synonyms: ['activity logs', 'traceable action records'],
      meaningVi: 'nhật ký kiểm toán / vết kiểm tra (hồ sơ ghi lại hệ thống đã làm gì và khi nào)',
      explanationVi: 'Khớp định nghĩa chuẩn Textbook p. 64 (Definition 2 & Vocab Practice câu 3): “records that show what actions were taken”.',
    },
    {
      id: 'u5-voc-3',
      targetWord: 'governance',
      paragraphRef: 'E',
      contextExcerpt:
        'The World Economic Forum emphasizes that governance is essential because agentic systems may have expanded autonomy and memory.',
      prompt: 'In Paragraph E, the word "governance" is best defined as:',
      options: [
        'rules and systems for controlling and guiding how a technology is used',
        'replacing government employees with automated chatbots',
        'increasing computer memory speed without security checks',
        'collecting public opinions through online polls',
      ],
      correctIndex: 0,
      synonyms: ['regulatory framework', 'oversight rules'],
      meaningVi: 'cơ chế quản trị (hệ thống quy tắc và kiểm soát việc vận hành)',
      explanationVi: 'Khớp định nghĩa Textbook p. 64 (Definition 8): “rules and systems for controlling how something is used”.',
    },
    {
      id: 'u5-voc-4',
      targetWord: 'accountability',
      paragraphRef: 'E',
      contextExcerpt:
        'Because agents can act across connected systems, they may create risks related to privacy, security, bias, tool misuse, and accountability.',
      prompt: 'In Paragraph E, "accountability" is closest in meaning to:',
      options: [
        'financial accounting software for small businesses',
        'responsibility for actions, decisions, or results',
        'automatic translation between programming languages',
        'unlimited data sharing across external platforms',
      ],
      correctIndex: 1,
      synonyms: ['responsibility', 'answerability'],
      meaningVi: 'trách nhiệm giải trình (chịu trách nhiệm về hành động hoặc kết quả)',
      explanationVi: 'Khớp định nghĩa Textbook p. 64 (Definition 7): “responsibility for actions or results”.',
    },
    {
      id: 'u5-voc-5',
      targetWord: 'sensitive data leakage',
      paragraphRef: 'E',
      contextExcerpt:
        'Microsoft also warns that agentic systems can introduce risks such as agent hijacking, sensitive data leakage, and inappropriate reliance if access control and permissions are weak.',
      prompt: 'In Paragraph E, "sensitive data leakage" refers to:',
      options: [
        'private or confidential information being accidentally or unlawfully exposed',
        'cooling liquid escaping from data center hardware',
        'deleting outdated draft documents to save cloud storage',
        'summarizing public academic articles into bullet points',
      ],
      correctIndex: 0,
      synonyms: ['confidential data exposure', 'data breach'],
      meaningVi: 'rò rỉ dữ liệu nhạy cảm (thông tin mật/cá nhân bị lộ ra ngoài)',
      explanationVi: 'Khớp định nghĩa Textbook p. 64 (Definition 9): “private or important information being exposed”.',
    },
    {
      id: 'u5-voc-6',
      targetWord: 'goal',
      paragraphRef: 'A',
      contextExcerpt:
        'It can understand a goal, plan the steps needed to reach it, choose tools, take action, check results, and adjust its next move.',
      prompt: 'According to Unit 5 Paraphrasing Table (p. 71), which academic word is the closest synonym for "goal" in this sentence?',
      options: ['objective', 'obstacle', 'permission', 'symptom'],
      correctIndex: 0,
      synonyms: ['objective', 'target', 'aim'],
      meaningVi: 'mục tiêu',
      explanationVi: 'Theo bảng Paraphrasing chuẩn trong Giáo trình Unit 5 (tr. 71): understand → identify; goal → objective; choose → select; take action → carry out actions.',
    },
  ],
};

const PASSAGE_LEAN: ReadingPassage = {
  id: 'read-lean',
  nodeId: 'read-lean',
  isCoreRoadmapNode: true,
  unit: 6,
  code: 'LEAN ★ LMS',
  sourceBadge: 'LMS UEH Reading (C3 & C4)',
  title: 'The Five Principles of Lean Management',
  subtitleVi: '5 nguyên tắc cốt lõi của Lean: Define Value, Map the Value Stream, Create Flow, Establish Pull & Pursue Perfection',
  academicSource: 'UEH LMS CTD2 Reading Practice — Part 1 (10 MCQs) & Part 2 (17-Gap Table Completion)',
  estimatedMinutes: 16,
  xpReward: 70,
  paragraphs: [
    {
      id: 'A',
      heading: 'Overview & Pillars of Lean Thinking',
      text: 'Lean originated in manufacturing—most notably within the Toyota Production System—but is now widely applied across software engineering, knowledge work, and project management. At its foundation, Lean promotes continuous improvement and relies on deep respect for people and employees. Its five core principles—Define Value, Map the Value Stream, Create Flow, Establish Pull, and Pursue Perfection—form a practical framework for improving organizational performance and operational efficiency.',
    },
    {
      id: 'B',
      heading: 'Principle 1: Define Value',
      text: 'In Lean thinking, value is always defined from the customer’s perspective—specifically, what customers are genuinely willing to pay for. Organizations must uncover both explicit requirements and latent needs that customers may not yet articulate. Methods such as interviews, surveys, demographic studies, and web analytics help teams discover what customers want or need, how they expect products or services to be delivered, and the price point they can afford.',
    },
    {
      id: 'C',
      heading: 'Principle 2: Map the Value Stream',
      text: 'Once customer value is clear, organizations map the value stream by identifying every activity across the lifecycle that contributes to customer value and satisfaction. Any step that consumes resources without adding value for the end user is classified as waste. Non-value-added activities fall into two categories: necessary non-value work (such as regulatory compliance), which should be minimized, and unnecessary non-value-added activities, which should be eliminated whenever practically possible. Removing unnecessary processes delivers what customers want while lowering production or service costs.',
    },
    {
      id: 'D',
      heading: 'Principle 3: Create Flow',
      text: 'After waste has been removed, the third principle—create flow—ensures that remaining value-adding work proceeds smoothly without delays, interruptions, or bottlenecks. To achieve smoother workflow, teams can break complex work into smaller steps, reconfigure production layouts, practice leveling workloads (balancing capacity evenly across stages), build cross-functional teams, and develop adaptable, multi-skilled and well-trained employees.',
    },
    {
      id: 'E',
      heading: 'Principle 4: Establish Pull',
      text: 'Rather than pushing large batches into storage based on long-term forecasts, a pull-based system aims to limit inventory and work-in-progress while still ensuring materials and information are ready to meet actual customer demand. A classic form of pull is just-in-time (demand-driven) production. Production starts from real end-customer demand, and teams work backward through the value stream so output matches actual customer orders.',
    },
    {
      id: 'F',
      heading: 'Principle 5: Pursue Perfection & Organizational Benefits',
      text: 'While the first four principles prevent waste, pursuing perfection embeds Lean thinking and continuous improvement directly into organizational culture. In a true learning organization, every employee strives to improve while delivering customer value, and the company continuously learns and adapts every day. By applying all five Lean principles, managers spot waste and inefficiency early, achieve higher customer value, lower business costs, and generate greater profitability and productivity.',
    },
  ],
  mcqQuestions: [
    {
      id: 'lean-mcq-1',
      tag: 'LMS C3 • Q1',
      prompt: 'According to Lean, how is customer value primarily defined?',
      options: [
        'What suppliers are willing to deliver quickly',
        'What customers are willing to pay for',
        'What managers are willing to produce first',
        'What employees are willing to improve daily',
      ],
      correctIndex: 1,
      paragraphRef: 'B',
      evidenceQuote:
        'In Lean thinking, value is always defined from the customer’s perspective—specifically, what customers are genuinely willing to pay for.',
      explanationVi:
        'LMS C3 Câu 1: Nguyên tắc đầu tiên (Define Value) xác định giá trị dựa trên những gì khách hàng thực sự sẵn lòng chi trả (willing to pay for).',
    },
    {
      id: 'lean-mcq-2',
      tag: 'LMS C3 • Q2',
      prompt: 'Which method can help organizations discover what customers value?',
      options: [
        'Interviews, surveys, demographics, and web analytics',
        'Budgets, schedules, contracts, and project reports',
        'Audits, invoices, forecasts, and payment records',
        'Meetings, deadlines, milestones, and task boards',
      ],
      correctIndex: 0,
      paragraphRef: 'B',
      evidenceQuote:
        'Methods such as interviews, surveys, demographic studies, and web analytics help teams discover what customers want or need...',
      explanationVi:
        'LMS C3 Câu 2: Phỏng vấn, khảo sát, nhân khẩu học và phân tích web là các công cụ nghiên cứu khách hàng trực tiếp; các đáp án còn lại là tài liệu quản trị nội bộ.',
    },
    {
      id: 'lean-mcq-3',
      tag: 'LMS C3 • Q3',
      prompt: 'What is the main purpose of mapping the value stream?',
      options: [
        'Identify employees that contribute to project planning',
        'Identify managers that contribute to company strategy',
        'Identify suppliers that contribute to product delivery',
        'Identify activities that contribute to customer value',
      ],
      correctIndex: 3,
      paragraphRef: 'C',
      evidenceQuote:
        'organizations map the value stream by identifying every activity across the lifecycle that contributes to customer value and satisfaction.',
      explanationVi:
        'LMS C3 Câu 3: Value Stream Mapping sơ đồ hóa toàn bộ quy trình để nhận diện hoạt động nào đóng góp vào giá trị khách hàng và hoạt động nào là lãng phí.',
    },
    {
      id: 'lean-mcq-4',
      tag: 'LMS C3 • Q4',
      prompt: 'How should unnecessary, non-value-added activities be treated?',
      options: [
        'They should be scheduled whenever employees have capacity',
        'They should be expanded whenever resources become available',
        'They should be documented whenever managers request reports',
        'They should be eliminated whenever practically possible',
      ],
      correctIndex: 3,
      paragraphRef: 'C',
      evidenceQuote:
        'unnecessary non-value-added activities, which should be eliminated whenever practically possible.',
      explanationVi:
        'LMS C3 Câu 4: Các hoạt động không cần thiết và không tạo giá trị gia tăng phải được loại bỏ (eliminated) bất cứ khi nào có thể thực hiện được.',
    },
    {
      id: 'lean-mcq-5',
      tag: 'LMS C3 • Q5',
      prompt: 'What is the main objective of creating flow?',
      options: [
        'Make customer orders increase without marketing or promotion',
        'Make remaining work proceed without delays or interruptions',
        'Make employee numbers increase without hiring or training',
        'Make project costs decrease without planning or monitoring',
      ],
      correctIndex: 1,
      paragraphRef: 'D',
      evidenceQuote:
        'the third principle—create flow—ensures that remaining value-adding work proceeds smoothly without delays, interruptions, or bottlenecks.',
      explanationVi:
        'LMS C3 Câu 5: Nguyên tắc thứ 3 (Create Flow) bảo đảm các bước tạo giá trị còn lại diễn ra liên tục, mượt mà, không bị trì hoãn hay gián đoạn.',
    },
    {
      id: 'lean-mcq-6',
      tag: 'LMS C3 • Q6',
      prompt: 'Which practice can help create smoother workflow?',
      options: [
        'Increasing inventory and developing specialized departments',
        'Extending delays and developing additional approval procedures',
        'Separating teams and developing independent reporting systems',
        'Leveling workloads and developing multi-skilled employees',
      ],
      correctIndex: 3,
      paragraphRef: 'D',
      evidenceQuote:
        'practice leveling workloads (balancing capacity evenly across stages), build cross-functional teams, and develop adaptable, multi-skilled and well-trained employees.',
      explanationVi:
        'LMS C3 Câu 6: San bằng khối lượng công việc (leveling workloads / Heijunka) kết hợp đào tạo nhân viên đa kỹ năng (multi-skilled employees) giúp dòng chảy công việc trôi chảy.',
    },
    {
      id: 'lean-mcq-7',
      tag: 'LMS C3 • Q7',
      prompt: 'What is the main goal of a pull-based system?',
      options: [
        'Limit inventory while meeting actual customer demand',
        'Increase inventory while predicting possible customer demand',
        'Maintain production while ignoring changing customer demand',
        'Expand production while reducing direct customer contact',
      ],
      correctIndex: 0,
      paragraphRef: 'E',
      evidenceQuote:
        'a pull-based system aims to limit inventory and work-in-progress while still ensuring materials and information are ready to meet actual customer demand.',
      explanationVi:
        'LMS C3 Câu 7: Hệ thống kéo (Establish Pull) giúp hạn chế tồn kho dư thừa nhưng vẫn đáp ứng kịp thời nhu cầu thực tế của khách hàng.',
    },
    {
      id: 'lean-mcq-8',
      tag: 'LMS C3 • Q8',
      prompt: 'Which concept is closely associated with a pull system?',
      options: [
        'Large-batch production based on available storage capacity',
        'Long-term production based on estimated market conditions',
        'Fixed-volume production based on annual company targets',
        'Just-in-time production based on actual customer needs',
      ],
      correctIndex: 3,
      paragraphRef: 'E',
      evidenceQuote:
        'A classic form of pull is just-in-time (demand-driven) production.',
      explanationVi:
        'LMS C3 Câu 8: Sản xuất vừa đúng lúc (Just-In-Time / JIT) dựa trên nhu cầu thực tế của khách hàng là hình mẫu kinh điển của hệ thống kéo.',
    },
    {
      id: 'lean-mcq-9',
      tag: 'LMS C3 • Q9',
      prompt: 'What does "pursue perfection" emphasize in Lean?',
      options: [
        'Making strict supervision part of organizational structure',
        'Making annual planning part of organizational budgeting',
        'Making detailed reporting part of organizational control',
        'Making continuous improvement part of organizational culture',
      ],
      correctIndex: 3,
      paragraphRef: 'F',
      evidenceQuote:
        'pursuing perfection embeds Lean thinking and continuous improvement directly into organizational culture.',
      explanationVi:
        'LMS C3 Câu 9: Nguyên tắc thứ 5 (Pursue Perfection) yêu cầu đưa tư duy cải tiến liên tục (Kaizen) trở thành một phần của văn hóa doanh nghiệp (organizational culture).',
    },
    {
      id: 'lean-mcq-10',
      tag: 'LMS C3 • Q10',
      prompt: 'What can organizations achieve by applying all five Lean principles?',
      options: [
        'Higher customer value, lower costs, and greater profitability',
        'Higher inventory levels, lower flexibility, and greater stability',
        'Higher documentation levels, lower feedback, and greater control',
        'Higher staffing levels, lower workloads, and greater specialization',
      ],
      correctIndex: 0,
      paragraphRef: 'F',
      evidenceQuote:
        'achieve higher customer value, lower business costs, and generate greater profitability and productivity.',
      explanationVi:
        'LMS C3 Câu 10: Áp dụng đồng bộ cả 5 nguyên tắc Lean giúp gia tăng giá trị cho khách hàng, giảm chi phí và nâng cao lợi nhuận.',
    },
  ],
  summaryTask: {
    id: 'lean-table-17',
    title: 'LMS Part 2: The Five Principles of Lean — 17-Gap Table Completion',
    instruction:
      'Complete the official UEH LMS outline table for "The Five Principles of Lean". Write NO MORE THAN TWO WORDS for each blank.',
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'table',
    tableRows: [
      {
        sectionTitle: 'Lean – Overview',
        sectionSubtitleVi: 'Tổng quan & Trụ cột tư duy Lean',
        templateText:
          'Lean originated in manufacturing and is now widely applied in knowledge work and management. It promotes continuous improvement and relies on respect for {1}.',
      },
      {
        sectionTitle: 'Five Principles Framework',
        sectionSubtitleVi: 'Khung 5 nguyên tắc cốt lõi',
        templateText:
          'The 5 principles are: Define Value → Map the Value Stream → {2} → Establish Pull → Pursue Perfection. Together, they build a framework to enhance organizational {3}.',
      },
      {
        sectionTitle: '1. Define Value',
        sectionSubtitleVi: 'Xác định giá trị từ góc nhìn khách hàng',
        templateText:
          'Interviews, surveys, data, and web analytics help organizations uncover explicit and latent needs: what customers {4}, how they want delivery, and the price they can {5}.',
      },
      {
        sectionTitle: '2. Map the Value Stream',
        sectionSubtitleVi: 'Lập bản đồ chuỗi giá trị & Nhận diện lãng phí',
        templateText:
          'Organizations identify all activities contributing to customer {6}. Steps that add no value are treated as {7}.',
      },
      {
        sectionTitle: 'Types & Benefits of Waste Removal',
        sectionSubtitleVi: 'Phân loại công việc không tạo giá trị & Lợi ích',
        templateText:
          'Necessary non-value tasks should be minimized, whereas unnecessary ones should be {8} whenever possible—delivering what customers want while lowering production or service {9}.',
      },
      {
        sectionTitle: '3. Create Flow & Strategies',
        sectionSubtitleVi: 'Tạo dòng chảy công việc thông suốt',
        templateText:
          'Remaining value-adding steps should proceed smoothly without interruptions or {10}. Teams balance workloads, build cross-functional units, and develop adaptable, {11} employees.',
      },
      {
        sectionTitle: '4. Establish Pull & Customer Demand',
        sectionSubtitleVi: 'Thiết lập hệ thống kéo theo nhu cầu thực',
        templateText:
          'A pull system limits inventory via {12} production. Teams work backward through the value stream so production matches actual customer {13}.',
      },
      {
        sectionTitle: '5. Pursue Perfection & Learning',
        sectionSubtitleVi: 'Theo đuổi sự hoàn hảo & Tổ chức học tập',
        templateText:
          'Pursuing perfection embeds continuous improvement into organizational {14}. Every employee strives to improve as the company continues to {15} every day.',
      },
      {
        sectionTitle: 'Applying Lean & Overall Benefits',
        sectionSubtitleVi: 'Ứng dụng quản trị & Lợi ích tổng thể',
        templateText:
          'Lean helps managers detect {16} and improve workflows. Applying all five principles boosts competitiveness, lowers business costs, and increases {17}.',
      },
    ],
    wordBank: [
      'people',
      'Create Flow',
      'efficiency',
      'want',
      'afford',
      'value',
      'waste',
      'eliminated',
      'costs',
      'delays',
      'skilled',
      'just-in-time',
      'demand',
      'culture',
      'learn',
      'inefficiency',
      'profits',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['people', 'employees'],
        displayAnswer: 'people / employees',
        paragraphRef: 'A',
        evidenceQuote: 'Lean promotes continuous improvement and relies on deep respect for people and employees.',
        explanationVi: 'LMS C4 [1]: Hai trụ cột nền tảng của Lean là Cải tiến liên tục và Tôn trọng con người/nhân viên (respect for people / employees).',
      },
      {
        blankId: '2',
        acceptedAnswers: ['create flow', 'flow'],
        displayAnswer: 'Create Flow',
        paragraphRef: 'A',
        evidenceQuote: 'Its five core principles—Define Value, Map the Value Stream, Create Flow, Establish Pull, and Pursue Perfection...',
        explanationVi: 'LMS C4 [2]: Nguyên tắc thứ 3 đứng giữa Map the Value Stream và Establish Pull là Create Flow.',
      },
      {
        blankId: '3',
        acceptedAnswers: ['performance', 'efficiency'],
        displayAnswer: 'performance / efficiency',
        paragraphRef: 'A',
        evidenceQuote: 'form a practical framework for improving organizational performance and operational efficiency.',
        explanationVi: 'LMS C4 [3]: Nâng cao hiệu suất hoặc hiệu quả hoạt động (performance / efficiency) của tổ chức.',
      },
      {
        blankId: '4',
        acceptedAnswers: ['want', 'need'],
        displayAnswer: 'want / need',
        paragraphRef: 'B',
        evidenceQuote: 'help teams discover what customers want or need, how they expect products or services to be delivered, and the price point they can afford.',
        explanationVi: 'LMS C4 [4]: Tìm hiểu khách hàng muốn hoặc cần điều gì (what customers want / need).',
      },
      {
        blankId: '5',
        acceptedAnswers: ['afford', 'pay'],
        displayAnswer: 'afford / pay',
        paragraphRef: 'B',
        evidenceQuote: 'and the price point they can afford.',
        explanationVi: 'LMS C4 [5]: Mức giá mà khách hàng có khả năng chi trả (afford / pay).',
      },
      {
        blankId: '6',
        acceptedAnswers: ['value', 'satisfaction'],
        displayAnswer: 'value / satisfaction',
        paragraphRef: 'C',
        evidenceQuote: 'identifying every activity across the lifecycle that contributes to customer value and satisfaction.',
        explanationVi: 'LMS C4 [6]: Xác định các hoạt động đóng góp vào giá trị / sự hài lòng của khách hàng (customer value / satisfaction).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['waste'],
        displayAnswer: 'waste',
        paragraphRef: 'C',
        evidenceQuote: 'Any step that consumes resources without adding value for the end user is classified as waste.',
        explanationVi: 'LMS C4 [7]: Mọi hoạt động không tạo ra giá trị cho khách hàng được gọi là lãng phí (waste).',
      },
      {
        blankId: '8',
        acceptedAnswers: ['eliminated', 'removed'],
        displayAnswer: 'eliminated / removed',
        paragraphRef: 'C',
        evidenceQuote: 'unnecessary non-value-added activities, which should be eliminated whenever practically possible.',
        explanationVi: 'LMS C4 [8]: Công việc không tạo giá trị và không cần thiết cần bị loại bỏ hoàn toàn (eliminated / removed).',
      },
      {
        blankId: '9',
        acceptedAnswers: ['costs', 'cost'],
        displayAnswer: 'costs',
        paragraphRef: 'C',
        evidenceQuote: 'Removing unnecessary processes delivers what customers want while lowering production or service costs.',
        explanationVi: 'LMS C4 [9]: Giảm chi phí sản xuất hoặc dịch vụ (costs).',
      },
      {
        blankId: '10',
        acceptedAnswers: ['delays', 'bottlenecks'],
        displayAnswer: 'delays / bottlenecks',
        paragraphRef: 'D',
        evidenceQuote: 'ensures that remaining value-adding work proceeds smoothly without delays, interruptions, or bottlenecks.',
        explanationVi: 'LMS C4 [10]: Công việc tiến hành trôi chảy không có trì hoãn hay điểm nghẽn (delays / bottlenecks).',
      },
      {
        blankId: '11',
        acceptedAnswers: ['skilled', 'trained', 'multi-skilled'],
        displayAnswer: 'skilled / trained',
        paragraphRef: 'D',
        evidenceQuote: 'develop adaptable, multi-skilled and well-trained employees.',
        explanationVi: 'LMS C4 [11]: Phát triển đội ngũ nhân viên linh hoạt, đa kỹ năng / được đào tạo tốt (skilled / trained).',
      },
      {
        blankId: '12',
        acceptedAnswers: ['just-in-time', 'just in time', 'demand-driven'],
        displayAnswer: 'just-in-time / demand-driven',
        paragraphRef: 'E',
        evidenceQuote: 'A classic form of pull is just-in-time (demand-driven) production.',
        explanationVi: 'LMS C4 [12]: Hình thức tiêu biểu của hệ thống kéo là sản xuất vừa đúng lúc / theo nhu cầu (just-in-time / demand-driven).',
      },
      {
        blankId: '13',
        acceptedAnswers: ['demand', 'orders'],
        displayAnswer: 'demand / orders',
        paragraphRef: 'E',
        evidenceQuote: 'teams work backward through the value stream so output matches actual customer orders.',
        explanationVi: 'LMS C4 [13]: Sản xuất khớp với nhu cầu hoặc đơn hàng thực tế của khách hàng (actual customer demand / orders).',
      },
      {
        blankId: '14',
        acceptedAnswers: ['culture'],
        displayAnswer: 'culture',
        paragraphRef: 'F',
        evidenceQuote: 'pursuing perfection embeds Lean thinking and continuous improvement directly into organizational culture.',
        explanationVi: 'LMS C4 [14]: Gắn chặt tư duy cải tiến liên tục vào văn hóa tổ chức (organizational culture).',
      },
      {
        blankId: '15',
        acceptedAnswers: ['learn', 'adapt', 'learn and adapt'],
        displayAnswer: 'learn / adapt',
        paragraphRef: 'F',
        evidenceQuote: 'the company continuously learns and adapts every day.',
        explanationVi: 'LMS C4 [15]: Tổ chức học tập liên tục học hỏi và thích ứng mỗi ngày (learn / adapt).',
      },
      {
        blankId: '16',
        acceptedAnswers: ['waste', 'inefficiency'],
        displayAnswer: 'waste / inefficiency',
        paragraphRef: 'F',
        evidenceQuote: 'managers spot waste and inefficiency early...',
        explanationVi: 'LMS C4 [16]: Giúp nhà quản lý phát hiện sớm sự lãng phí hoặc kém hiệu quả (waste / inefficiency).',
      },
      {
        blankId: '17',
        acceptedAnswers: ['profits', 'profitability', 'productivity'],
        displayAnswer: 'profits / productivity',
        paragraphRef: 'F',
        evidenceQuote: 'achieve higher customer value, lower business costs, and generate greater profitability and productivity.',
        explanationVi: 'LMS C4 [17]: Gia tăng lợi nhuận và năng suất tổng thể (profits / profitability / productivity).',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'lean-tfng-1',
      statement: 'Lean management is restricted solely to factory manufacturing and cannot be used in knowledge work.',
      answer: 'FALSE',
      paragraphRef: 'A',
      evidenceQuote:
        'Lean originated in manufacturing... but is now widely applied across software engineering, knowledge work, and project management.',
      explanationVi: 'Đoạn A nêu rõ Lean khởi nguồn từ sản xuất nhưng hiện được áp dụng rộng rãi trong công việc tri thức, phần mềm và quản lý dự án → FALSE.',
    },
    {
      id: 'lean-tfng-2',
      statement: 'Customers are always able to state all of their needs explicitly without market research.',
      answer: 'FALSE',
      paragraphRef: 'B',
      evidenceQuote:
        'Organizations must uncover both explicit requirements and latent needs that customers may not yet articulate.',
      explanationVi: 'Đoạn B chỉ ra khách hàng có cả nhu cầu tiềm ẩn (latent needs) chưa tự diễn đạt rõ, nên tổ chức phải dùng khảo sát, phỏng vấn, web analytics để khám phá → FALSE.',
    },
    {
      id: 'lean-tfng-3',
      statement: 'All non-value-added activities, including legal compliance, can be completely eliminated immediately.',
      answer: 'FALSE',
      paragraphRef: 'C',
      evidenceQuote:
        'necessary non-value work (such as regulatory compliance), which should be minimized, and unnecessary non-value-added activities, which should be eliminated whenever practically possible.',
      explanationVi: 'Đoạn C phân biệt rõ: công việc không tạo giá trị nhưng CẦN THIẾT thì chỉ nên giảm thiểu (minimized), còn loại KHÔNG CẦN THIẾT mới bị loại bỏ (eliminated) → FALSE.',
    },
    {
      id: 'lean-tfng-4',
      statement: 'Cross-functional teams and workload leveling help reduce workflow bottlenecks.',
      answer: 'TRUE',
      paragraphRef: 'D',
      evidenceQuote:
        'To achieve smoother workflow, teams can... practice leveling workloads (balancing capacity evenly across stages), build cross-functional teams...',
      explanationVi: 'Đoạn D khẳng định cân bằng khối lượng công việc và xây dựng đội liên chức năng giúp tạo dòng chảy mượt mà, tránh điểm nghẽn → TRUE.',
    },
    {
      id: 'lean-tfng-5',
      statement: 'Toyota spent more than ten years testing Kanban cards before introducing Just-In-Time globally.',
      answer: 'NOT GIVEN',
      paragraphRef: 'A',
      evidenceQuote:
        'Lean originated in manufacturing—most notably within the Toyota Production System...',
      explanationVi: 'Bài đọc có nhắc tới Toyota Production System và Just-In-Time nhưng không đề cập mốc thời gian 10 năm thử nghiệm thẻ Kanban → NOT GIVEN.',
    },
    {
      id: 'lean-tfng-6',
      statement: 'Pursuing perfection treats continuous improvement as a permanent part of company culture.',
      answer: 'TRUE',
      paragraphRef: 'F',
      evidenceQuote:
        'pursuing perfection embeds Lean thinking and continuous improvement directly into organizational culture.',
      explanationVi: 'Đoạn F nêu rõ nguyên tắc thứ 5 gắn chặt cải tiến liên tục vào văn hóa doanh nghiệp → TRUE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'lean-voc-1',
      targetWord: 'latent needs',
      paragraphRef: 'B',
      contextExcerpt:
        'Organizations must uncover both explicit requirements and latent needs that customers may not yet articulate.',
      prompt: 'In Paragraph B, "latent needs" refers to customer needs that are:',
      options: [
        'present beneath the surface but not yet clearly expressed',
        'officially written in supplier legal contracts',
        'rejected by customers due to excessive pricing',
        'outdated after a product has been discontinued',
      ],
      correctIndex: 0,
      synonyms: ['unspoken needs', 'hidden needs', 'underlying needs'],
      meaningVi: 'nhu cầu tiềm ẩn (đã tồn tại nhưng khách hàng chưa gọi tên rõ ràng)',
      explanationVi: 'Đối lập với “explicit requirements” (yêu cầu rõ ràng), “latent needs” là các nhu cầu tiềm ẩn mà khách hàng chưa diễn đạt thành lời.',
    },
    {
      id: 'lean-voc-2',
      targetWord: 'bottlenecks',
      paragraphRef: 'D',
      contextExcerpt:
        'the third principle—create flow—ensures that remaining value-adding work proceeds smoothly without delays, interruptions, or bottlenecks.',
      prompt: 'In Paragraph D, the word "bottlenecks" is closest in meaning to:',
      options: [
        'points of congestion that slow down an entire workflow',
        'bonus rewards distributed to cross-functional teams',
        'automated customer surveys sent after product delivery',
        'long-term financial forecasts prepared by executives',
      ],
      correctIndex: 0,
      synonyms: ['congestion points', 'chokepoints', 'obstructions'],
      meaningVi: 'điểm nghẽn cổ chai (khâu ứ đọng làm chậm toàn bộ quy trình)',
      explanationVi: 'Trong quản trị dự án và vận hành, “bottleneck” là khâu tắc nghẽn khiến toàn bộ luồng công việc bị đình trệ.',
    },
    {
      id: 'lean-voc-3',
      targetWord: 'leveling workloads',
      paragraphRef: 'D',
      contextExcerpt:
        'teams can break complex work into smaller steps, reconfigure production layouts, practice leveling workloads (balancing capacity evenly across stages)...',
      prompt: 'What does "leveling workloads" mean in Lean workflow management?',
      options: [
        'distributing work evenly across stages to prevent overload and idle time',
        'assigning all tasks exclusively to senior project managers',
        'increasing warehouse inventory before customer orders arrive',
        'removing quality assurance testing from software sprints',
      ],
      correctIndex: 0,
      synonyms: ['workload balancing', 'Heijunka'],
      meaningVi: 'san bằng / cân bằng tải trọng công việc (tránh nơi quá tải, nơi nhàn rỗi)',
      explanationVi: 'Khớp thuật ngữ Heijunka trong Lean: phân bổ khối lượng công việc đồng đều giữa các công đoạn.',
    },
    {
      id: 'lean-voc-4',
      targetWord: 'work-in-progress',
      paragraphRef: 'E',
      contextExcerpt:
        'a pull-based system aims to limit inventory and work-in-progress while still ensuring materials and information are ready to meet actual customer demand.',
      prompt: 'In Paragraph E, "work-in-progress" (WIP) refers to:',
      options: [
        'partially completed items or tasks currently moving through the workflow',
        'finished products already paid for and used by end customers',
        'employee vacation schedules for the upcoming fiscal year',
        'archived project documentation from completed contracts',
      ],
      correctIndex: 0,
      synonyms: ['unfinished tasks', 'ongoing items in pipeline'],
      meaningVi: 'công việc / bán thành phẩm đang làm dở dang (WIP)',
      explanationVi: 'Work-in-progress (WIP) chỉ các hạng mục đã bắt đầu nhưng chưa hoàn tất trong quy trình.',
    },
    {
      id: 'lean-voc-5',
      targetWord: 'embeds',
      paragraphRef: 'F',
      contextExcerpt:
        'pursuing perfection embeds Lean thinking and continuous improvement directly into organizational culture.',
      prompt: 'In Paragraph F, the verb "embeds" is closest in meaning to:',
      options: [
        'integrates deeply and firmly',
        'separates temporarily',
        'postpones indefinitely',
        'outsources externally',
      ],
      correctIndex: 0,
      synonyms: ['integrates deeply', 'roots firmly', 'instills'],
      meaningVi: 'gắn chặt, thấm sâu vào (văn hóa tổ chức)',
      explanationVi: '“Embed X into Y” mang nghĩa cấy sâu / tích hợp bền vững một tư duy vào văn hóa của tổ chức.',
    },
  ],
};

const PASSAGE_LMS_MEDIA: ReadingPassage = {
  id: 'read-lms-media',
  nodeId: 'read-u1',
  isCoreRoadmapNode: false,
  unit: 1,
  code: 'LMS • U1',
  sourceBadge: 'LMS UEH (Tr. 23–26)',
  title: 'Emerging Media Platforms: TikTok, Snapchat & Instagram',
  subtitleVi: 'Bài tập LMS Unit 1: Phân tích số liệu người dùng, tính năng & chiến lược tiếp thị trên 3 nền tảng mới nổi',
  academicSource: 'UEH LMS CTD2 — Unit 1 Vocabulary Matching & 15-Gap Platform Table Completion',
  estimatedMinutes: 12,
  xpReward: 50,
  paragraphs: [
    {
      id: 'A',
      heading: 'What Is Emerging Media by Definition?',
      text: "Emerging media are communication formats or channels that are in the process of becoming part of society's communication architecture. It can take decades before an emerging medium becomes an established medium, and even then, the new medium is often in a constant state of refinement and innovation. For example, in the past few generations, we have expanded from print and broadcast media to digital media, including email, websites, social media platforms, and online streaming services. Traditional media has not disappeared altogether, but it is augmented by new technologies.",
    },
    {
      id: 'B',
      heading: '1. TikTok: Short-Form Video & Generation Z Reach',
      text: 'First of all, TikTok is a video-sharing social networking service. The platform is used to make very short videos, which are recommended to users based on their activity within the app. This allows companies to rapidly reach their intended demographic through influencer marketing. Businesses can also sell their products directly to consumers on TikTok. One of the main advantages of TikTok is that it allows businesses to connect creatively with audiences around the world, far beyond the geographical region they could typically access. Additionally, it is an excellent way to reach Generation Z: 41% of TikTok users are between the ages of 16 and 24, and 90% of these users say they use the app daily. As of July 2020, there were over 90 million monthly active TikTok users in the United States alone.',
    },
    {
      id: 'C',
      heading: '2. Snapchat: Ephemeral Messaging & Mobile-First AR',
      text: 'What follows is Snapchat, a multimedia messaging app primarily known for making pictures and messages available for only a short time before they become inaccessible to their recipients. It is also known for representing a new mobile-first direction for social media, allowing users to interact with virtual stickers and augmented reality objects. The Discover feature lets brands show ad-supported short-form content. Businesses can target users based on their interests, behaviors, and location. Statistics indicate that, on average, 280 million people use Snapchat every day, reaching 75% of millennials and Generation Z, who spend over 30 minutes on the app daily.',
    },
    {
      id: 'D',
      heading: '3. Instagram: Visual Discovery, Hashtags & Global Scale',
      text: "The third prominent emerging media platform is Instagram, a photo and video sharing social networking service. The app allows users to upload media that can be edited with filters and organized by hashtags and geographical tagging. People can browse other users' content by tags and locations, view trending content, like photos, and follow other users to add content to a personal feed. When businesses pay to promote a post, they can reach people who are not following them and inspire them to become their next customer. Statistics show that Instagram has 1 billion monthly active users globally, 500 million daily users, and 90% of Instagram users are under the age of 35.",
    },
  ],
  mcqQuestions: [
    {
      id: 'lms1-mcq-1',
      tag: 'LMS Concept',
      prompt: 'According to Paragraph A, what happens to traditional media as emerging media evolves?',
      options: [
        'It disappears immediately once digital platforms launch.',
        'It does not vanish completely, but is augmented by new technologies.',
        'It stops innovating after becoming an established medium.',
        'It refuses to coexist with websites and streaming services.',
      ],
      correctIndex: 1,
      paragraphRef: 'A',
      evidenceQuote:
        'Traditional media has not disappeared altogether, but it is augmented by new technologies.',
      explanationVi: 'Đoạn A khẳng định truyền thông truyền thống không biến mất hoàn toàn mà được bổ trợ/nâng cấp (augmented) bởi công nghệ mới.',
    },
    {
      id: 'lms1-mcq-2',
      tag: 'LMS Detail • TikTok',
      prompt: 'How does TikTok recommend short videos to individual users?',
      options: [
        'Based purely on alphabetical hashtags chosen by advertisers',
        'Based on users’ activity within the app',
        'Based only on temporary messages that vanish after 10 seconds',
        'Based exclusively on printed newspaper subscriptions',
      ],
      correctIndex: 1,
      paragraphRef: 'B',
      evidenceQuote:
        'The platform is used to make very short videos, which are recommended to users based on their activity within the app.',
      explanationVi: 'Đoạn B nêu rõ video ngắn trên TikTok được đề xuất dựa trên hoạt động của người dùng trong ứng dụng.',
    },
    {
      id: 'lms1-mcq-3',
      tag: 'LMS Detail • Snapchat',
      prompt: 'What is the primary purpose of Snapchat’s "Discover" feature for brands?',
      options: [
        'To display ad-supported short-form content to users',
        'To archive user messages permanently on public profiles',
        'To replace mobile apps with desktop-only websites',
        'To restrict brand advertisements to users over the age of 35',
      ],
      correctIndex: 0,
      paragraphRef: 'C',
      evidenceQuote:
        'The Discover feature lets brands show ad-supported short-form content.',
      explanationVi: 'Đoạn C chỉ rõ tính năng Discover cho phép các thương hiệu hiển thị nội dung ngắn có hỗ trợ quảng cáo (ad-supported short-form content).',
    },
    {
      id: 'lms1-mcq-4',
      tag: 'LMS Detail • Instagram',
      prompt: 'How can businesses on Instagram turn non-followers into new customers?',
      options: [
        'By disabling geographical tagging and hashtags on all photos',
        'By paying to promote a post to reach users who are not yet following them',
        'By making every photo disappear immediately after viewing',
        'By limiting access to users aged 35 and older',
      ],
      correctIndex: 1,
      paragraphRef: 'D',
      evidenceQuote:
        'When businesses pay to promote a post, they can reach people who are not following them and inspire them to become their next customer.',
      explanationVi: 'Đoạn D nêu rõ khi doanh nghiệp trả phí quảng bá bài đăng (pay to promote a post), họ tiếp cận được những người chưa theo dõi và thu hút họ thành khách hàng tiếp theo.',
    },
  ],
  summaryTask: {
    id: 'lms-u1-table',
    title: 'LMS Question 2: Emerging Media Platforms Table Completion',
    instruction:
      'Based on the LMS Emerging Media passage, fill in each blank with NO MORE THAN TWO WORDS (or a number + word).',
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'table',
    tableRows: [
      {
        sectionTitle: 'TikTok',
        sectionSubtitleVi: 'Tiếp thị người ảnh hưởng & Gen Z',
        templateText:
          'Companies rapidly reach their intended {1} via influencer marketing and sell directly to {2}. It is ideal for reaching {3} Z (41% aged 16–24, of whom {4} use it daily), with over {5} monthly active US users.',
      },
      {
        sectionTitle: 'Snapchat',
        sectionSubtitleVi: 'Tin nhắn tự hủy & Mobile-first AR',
        templateText:
          'Pictures and messages remain available for only a {6}. Its Discover feature displays {7} short-form content, and brands can {8} users by interests or location—reaching {9} daily users and 75% of {10} and Gen Z.',
      },
      {
        sectionTitle: 'Instagram',
        sectionSubtitleVi: 'Khám phá hình ảnh & Quy mô toàn cầu',
        templateText:
          'Media is edited with filters and organized by {11} and geographical tagging. Promoting posts inspires non-followers to become your next {12}, across 1 {13} monthly active users ({14} daily), 90% of whom are {15} age 35.',
      },
    ],
    wordBank: [
      'demographic',
      'consumers',
      'Generation',
      '90%',
      '90 million',
      'short time',
      'ad-supported',
      'target',
      '280 million',
      'millennials',
      'hashtags',
      'customer',
      'billion',
      '500 million',
      'under',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['demographic'],
        displayAnswer: 'demographic',
        paragraphRef: 'B',
        evidenceQuote: 'This allows companies to rapidly reach their intended demographic through influencer marketing.',
        explanationVi: 'LMS TikTok (1): Tiếp cận nhóm nhân khẩu học mục tiêu (intended demographic).',
      },
      {
        blankId: '2',
        acceptedAnswers: ['consumers'],
        displayAnswer: 'consumers',
        paragraphRef: 'B',
        evidenceQuote: 'Businesses can also sell their products directly to consumers on TikTok.',
        explanationVi: 'LMS TikTok (4.1): Bán sản phẩm trực tiếp cho người tiêu dùng (consumers).',
      },
      {
        blankId: '3',
        acceptedAnswers: ['generation', 'gen'],
        displayAnswer: 'Generation / Gen',
        paragraphRef: 'B',
        evidenceQuote: 'Additionally, it is an excellent way to reach Generation Z.',
        explanationVi: 'LMS TikTok (3): Phía sau chỗ trống đã có chữ “Z”, điền “Generation” hoặc “Gen”.',
      },
      {
        blankId: '4',
        acceptedAnswers: ['90%', '90 percent'],
        displayAnswer: '90%',
        paragraphRef: 'B',
        evidenceQuote: '90% of these users say they use the app daily.',
        explanationVi: 'LMS TikTok (2): 90% người dùng trong nhóm này sử dụng ứng dụng hằng ngày.',
      },
      {
        blankId: '5',
        acceptedAnswers: ['90 million'],
        displayAnswer: '90 million',
        paragraphRef: 'B',
        evidenceQuote: 'there were over 90 million monthly active TikTok users in the United States alone.',
        explanationVi: 'LMS TikTok (4.2): Hơn 90 triệu (90 million) người dùng hoạt động hàng tháng tại Mỹ.',
      },
      {
        blankId: '6',
        acceptedAnswers: ['short time'],
        displayAnswer: 'short time',
        paragraphRef: 'C',
        evidenceQuote: 'making pictures and messages available for only a short time before they become inaccessible to their recipients.',
        explanationVi: 'LMS Snapchat (5.1): Hình ảnh và tin nhắn chỉ hiển thị trong một khoảng thời gian ngắn (short time).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['ad-supported'],
        displayAnswer: 'ad-supported',
        paragraphRef: 'C',
        evidenceQuote: 'The Discover feature lets brands show ad-supported short-form content.',
        explanationVi: 'LMS Snapchat (5.2): Nội dung ngắn được hỗ trợ bởi quảng cáo (ad-supported).',
      },
      {
        blankId: '8',
        acceptedAnswers: ['target'],
        displayAnswer: 'target',
        paragraphRef: 'C',
        evidenceQuote: 'Businesses can target users based on their interests, behaviors, and location.',
        explanationVi: 'LMS Snapchat (8): Doanh nghiệp nhắm mục tiêu (target) người dùng theo sở thích, hành vi, vị trí.',
      },
      {
        blankId: '9',
        acceptedAnswers: ['280 million'],
        displayAnswer: '280 million',
        paragraphRef: 'C',
        evidenceQuote: 'on average, 280 million people use Snapchat every day...',
        explanationVi: 'LMS Snapchat (6): Trung bình 280 triệu (280 million) người dùng mỗi ngày.',
      },
      {
        blankId: '10',
        acceptedAnswers: ['millennials'],
        displayAnswer: 'millennials',
        paragraphRef: 'C',
        evidenceQuote: 'reaching 75% of millennials and Generation Z...',
        explanationVi: 'LMS Snapchat (7): Tiếp cận 75% thế hệ millennials và Gen Z.',
      },
      {
        blankId: '11',
        acceptedAnswers: ['hashtags'],
        displayAnswer: 'hashtags',
        paragraphRef: 'D',
        evidenceQuote: 'edited with filters and organized by hashtags and geographical tagging.',
        explanationVi: 'LMS Instagram (9): Sắp xếp nội dung bằng thẻ hashtags và gắn thẻ địa lý.',
      },
      {
        blankId: '12',
        acceptedAnswers: ['customer', 'customers'],
        displayAnswer: 'customer',
        paragraphRef: 'D',
        evidenceQuote: 'inspire them to become their next customer.',
        explanationVi: 'LMS Instagram (12): Truyền cảm hứng để họ trở thành khách hàng tiếp theo (next customer).',
      },
      {
        blankId: '13',
        acceptedAnswers: ['billion'],
        displayAnswer: 'billion',
        paragraphRef: 'D',
        evidenceQuote: 'Instagram has 1 billion monthly active users globally...',
        explanationVi: 'LMS Instagram (10.1): Phía trước chỗ trống đã có số “1”, điền “billion” (1 tỷ người dùng/tháng).',
      },
      {
        blankId: '14',
        acceptedAnswers: ['500 million'],
        displayAnswer: '500 million',
        paragraphRef: 'D',
        evidenceQuote: '500 million daily users...',
        explanationVi: 'LMS Instagram (10.2): 500 triệu (500 million) người dùng truy cập mỗi ngày.',
      },
      {
        blankId: '15',
        acceptedAnswers: ['under'],
        displayAnswer: 'under',
        paragraphRef: 'D',
        evidenceQuote: 'and 90% of Instagram users are under the age of 35.',
        explanationVi: 'LMS Instagram (11): 90% người dùng Instagram ở độ tuổi dưới 35 (under age 35).',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'lms1-tfng-1',
      statement: 'It can take several decades for an emerging medium to become fully established.',
      answer: 'TRUE',
      paragraphRef: 'A',
      evidenceQuote: 'It can take decades before an emerging medium becomes an established medium...',
      explanationVi: 'Đoạn A khẳng định có thể mất hàng thập kỷ để một phương tiện mới nổi trở thành phương tiện truyền thông định hình vững chắc → TRUE.',
    },
    {
      id: 'lms1-tfng-2',
      statement: 'More than half of all TikTok users are between 16 and 24 years old.',
      answer: 'FALSE',
      paragraphRef: 'B',
      evidenceQuote: '41% of TikTok users are between the ages of 16 and 24...',
      explanationVi: 'Đoạn B nêu tỷ lệ người dùng TikTok từ 16–24 tuổi là 41% (dưới một nửa, không phải hơn một nửa) → FALSE.',
    },
    {
      id: 'lms1-tfng-3',
      statement: 'Snapchat charges brands a higher advertising fee than Instagram for short-form video.',
      answer: 'NOT GIVEN',
      paragraphRef: 'C',
      evidenceQuote: 'The Discover feature lets brands show ad-supported short-form content.',
      explanationVi: 'Bài đọc không hề so sánh biểu phí quảng cáo giữa Snapchat và Instagram → NOT GIVEN.',
    },
    {
      id: 'lms1-tfng-4',
      statement: 'Ninety percent of Instagram users globally are younger than 35.',
      answer: 'TRUE',
      paragraphRef: 'D',
      evidenceQuote: 'and 90% of Instagram users are under the age of 35.',
      explanationVi: 'Đoạn D nêu rõ 90% người dùng Instagram dưới 35 tuổi → TRUE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'lms1-voc-1',
      targetWord: 'refinement',
      paragraphRef: 'A',
      contextExcerpt:
        'even then, the new medium is often in a constant state of refinement and innovation.',
      prompt: 'LMS Q1.3: What is the best definition of "refinement"?',
      options: [
        'the process of gradually improving something',
        'the sudden shutdown of a broadcast network',
        'adding location tags to mobile photographs',
        'charging subscription fees for online news',
      ],
      correctIndex: 0,
      synonyms: ['gradual improvement', 'polishing', 'enhancement'],
      meaningVi: 'sự tinh chỉnh, hoàn thiện và cải tiến dần dần',
      explanationVi: 'Khớp đáp án LMS Vocabulary Matching (mục 3 → d): “the process of gradually improving something”.',
    },
    {
      id: 'lms1-voc-2',
      targetWord: 'mobile-first',
      paragraphRef: 'C',
      contextExcerpt:
        'It is also known for representing a new mobile-first direction for social media...',
      prompt: 'LMS Q1.6: In Paragraph C, "mobile-first" refers to:',
      options: [
        'a design approach that prioritizes mobile devices before desktop screens',
        'a telecom company selling discounted smartphones to students',
        'banning users from logging in via wireless networks',
        'delivering physical newspapers by mobile vans',
      ],
      correctIndex: 0,
      synonyms: ['smartphone-centric design', 'mobile-prioritized'],
      meaningVi: 'định hướng thiết kế ưu tiên thiết bị di động trước tiên',
      explanationVi: 'Khớp đáp án LMS Vocabulary Matching (mục 6 → h): “a design approach that prioritizes mobile devices first”.',
    },
    {
      id: 'lms1-voc-3',
      targetWord: 'ad-supported',
      paragraphRef: 'C',
      contextExcerpt:
        'The Discover feature lets brands show ad-supported short-form content.',
      prompt: 'LMS Q1.7: What does "ad-supported" mean?',
      options: [
        'free content or services funded by advertising revenue',
        'content written exclusively by public relations students',
        'software that blocks all commercial banners automatically',
        'paid memberships that remove every brand message',
      ],
      correctIndex: 0,
      synonyms: ['advertising-funded', 'commercial-sponsored'],
      meaningVi: 'miễn phí cho người dùng nhờ nguồn thu tài trợ từ quảng cáo',
      explanationVi: 'Khớp đáp án LMS Vocabulary Matching (mục 7 → c): “free content or services funded by advertising revenue”.',
    },
    {
      id: 'lms1-voc-4',
      targetWord: 'geographical tagging',
      paragraphRef: 'D',
      contextExcerpt:
        'The app allows users to upload media that can be edited with filters and organized by hashtags and geographical tagging.',
      prompt: 'LMS Q1.5: "Geographical tagging" (geotagging) means:',
      options: [
        'adding location information to content to link it with specific places',
        'restricting an app so it only works inside one country',
        'translating video captions into local dialects',
        'grouping users strictly by their birth year',
      ],
      correctIndex: 0,
      synonyms: ['geotagging', 'location tagging'],
      meaningVi: 'gắn thẻ địa lý / vị trí cho nội dung đăng tải',
      explanationVi: 'Khớp đáp án LMS Vocabulary Matching (mục 5 → e): “adding location information to content to link it with specific places”.',
    },
  ],
};

const PASSAGE_LMS_ARCH: ReadingPassage = {
  id: 'read-lms-arch',
  nodeId: 'read-lean',
  isCoreRoadmapNode: false,
  unit: 4,
  code: 'LMS • U4',
  sourceBadge: 'LMS UEH Reading (Tr. 41–44)',
  title: 'Minimalist Architecture & Clean Lines',
  subtitleVi: 'Bài đọc LMS 10 câu: Triết lý tối giản, công năng, trải nghiệm ánh sáng & giới hạn của chủ nghĩa hình thức',
  academicSource: 'UEH LMS CTD2 Reading Practice — Minimalist Architecture & Clean Lines (Paragraphs 1–6)',
  estimatedMinutes: 13,
  xpReward: 50,
  paragraphs: [
    {
      id: '1',
      heading: 'Clean Lines Beyond Surface Appearance',
      text: 'In contemporary architecture, clean lines have become one of the most recognizable visual signals. Yet in strong design, clean lines are not only about appearance. They show how architects are using simplicity to create calm, order, and purpose in spaces where people live, work, and gather.',
    },
    {
      id: '2',
      heading: 'Modernist Roots & Careful Spatial Systems',
      text: 'The modern focus on clean lines grew out of architectural modernism and minimalism—a movement where “simplicity runs at the core.” Rather than relying on heavy ornament, modern architects allowed structure, geometry, and material honesty to carry the visual identity of a building. However, clean lines are not just empty surfaces. They are part of a system that carefully uses space, light, proportion, and materials.',
    },
    {
      id: '3',
      heading: 'Shaping Everyday Sensory Experience',
      text: 'Clean lines also shape the everyday experience of a building. When details are reduced, users may notice the quality of light, the texture of stone or wood, the rhythm of walls, and the movement between rooms. A simple corridor or open living space can feel calmer because the eye is not constantly pulled toward visual noise.',
    },
    {
      id: '4',
      heading: 'Symbolic Value in Public & Commercial Spaces',
      text: 'In public and commercial buildings, clean lines also play a clear symbolic role. Clean lines often communicate professionalism, luxury, efficiency, and timelessness. In offices, galleries, hotels, and tech campuses, this aesthetic suggests clarity and confidence.',
    },
    {
      id: '5',
      heading: 'Pitfalls of Shallow Minimalism',
      text: 'Still, clean lines are not automatically good design. When minimalism is used in a shallow way—focused only on plain surfaces—buildings can feel cold, sterile, or impractical. Flat roofs may leak if drainage is poorly planned, large glass walls can create heat gain or privacy problems, and sharp white interiors can show wear quickly without durable materials.',
    },
    {
      id: '6',
      heading: 'Clean Lines as Discipline: Reinforcing Beauty & Function',
      text: 'The most effective contemporary architecture treats clean lines as a discipline rather than a trend. Good minimalist architecture does not remove detail because detail is bad. It removes unnecessary detail, making the important parts of the building clearer. Ultimately, clean lines succeed when beauty and function reinforce each other, creating spaces that feel effortless on the surface because they were carefully resolved underneath.',
    },
  ],
  mcqQuestions: [
    {
      id: 'arch-mcq-1',
      tag: 'LMS Q1 • Detail',
      prompt: 'According to Paragraph 1, what do clean lines represent in strong contemporary design?',
      options: [
        'A trend focused mostly on surface decoration',
        'A way to make buildings larger and more expensive',
        'A method for hiding structural elements',
        'A way to create calm, order, and purpose',
      ],
      correctIndex: 3,
      paragraphRef: '1',
      evidenceQuote:
        'They show how architects are using simplicity to create calm, order, and purpose in spaces where people live, work, and gather.',
      explanationVi: 'LMS Q1: Trong thiết kế tốt, đường nét tinh gọn thể hiện cách kiến trúc sư dùng sự tối giản để tạo sự tĩnh tại, trật tự và mục đích sử dụng.',
    },
    {
      id: 'arch-mcq-2',
      tag: 'LMS Q3 • Quote Meaning',
      prompt: 'What does the quote “simplicity runs at the core” in Paragraph 2 suggest about minimalism?',
      options: [
        'Simplicity is used only on the outside of buildings',
        'Minimalist buildings avoid all geometry and structure',
        'Simplicity should be central to the design',
        'Minimalism is mainly about cheap construction',
      ],
      correctIndex: 2,
      paragraphRef: '2',
      evidenceQuote:
        'The modern focus on clean lines grew out of architectural modernism and minimalism—a movement where “simplicity runs at the core.”',
      explanationVi: 'LMS Q3: “Runs at the core” nghĩa là nằm ở cốt lõi / trung tâm của triết lý thiết kế.',
    },
    {
      id: 'arch-mcq-3',
      tag: 'LMS Q4 • Author Purpose',
      prompt: 'Why does the author state in Paragraph 2 that “clean lines are not just empty surfaces”?',
      options: [
        'To argue that minimalism has failed',
        'To explain why old buildings had more ornament',
        'To criticize modern materials',
        'To show that clean lines are part of careful design',
      ],
      correctIndex: 3,
      paragraphRef: '2',
      evidenceQuote:
        'However, clean lines are not just empty surfaces. They are part of a system that carefully uses space, light, proportion, and materials.',
      explanationVi: 'LMS Q4: Tác giả nhấn mạnh đường nét tinh gọn không phải bề mặt trống rỗng mà là kết quả của một hệ thống tính toán kỹ lưỡng về không gian, ánh sáng, tỷ lệ và vật liệu.',
    },
    {
      id: 'arch-mcq-4',
      tag: 'LMS Q5 • Detail',
      prompt: 'According to Paragraph 3, how can clean lines affect people’s daily experience of a space?',
      options: [
        'They force people to move faster through rooms',
        'They remove all natural light from interiors',
        'They make spaces feel crowded and noisy',
        'They help users notice light, texture, and movement',
      ],
      correctIndex: 3,
      paragraphRef: '3',
      evidenceQuote:
        'When details are reduced, users may notice the quality of light, the texture of stone or wood, the rhythm of walls, and the movement between rooms.',
      explanationVi: 'LMS Q5: Khi chi tiết rườm rà giảm bớt, người sử dụng cảm nhận rõ hơn chất lượng ánh sáng, bề mặt vật liệu đá/gỗ và chuyển động giữa các không gian.',
    },
    {
      id: 'arch-mcq-5',
      tag: 'LMS Q6 • Detail',
      prompt: 'What role do clean lines often play in public and commercial buildings (Paragraph 4)?',
      options: [
        'They make buildings look temporary and informal',
        'They hide the purpose of the building',
        'They can suggest luxury, efficiency, and timelessness',
        'They reduce the need for good lighting',
      ],
      correctIndex: 2,
      paragraphRef: '4',
      evidenceQuote:
        'Clean lines often communicate professionalism, luxury, efficiency, and timelessness.',
      explanationVi: 'LMS Q6: Trong công trình công cộng và thương mại, đường nét tinh gọn truyền tải sự chuyên nghiệp, sang trọng, hiệu quả và tính vượt thời gian.',
    },
    {
      id: 'arch-mcq-6',
      tag: 'LMS Q7 • Negative Detail',
      prompt: 'Which of the following is NOT mentioned in Paragraph 5 as a possible problem of shallow minimalism?',
      options: [
        'Spaces can feel cold or impractical',
        'Large glass walls can cause heat or privacy issues',
        'White interiors can show wear quickly',
        'Simple roofs may always collect rainwater',
      ],
      correctIndex: 3,
      paragraphRef: '5',
      evidenceQuote:
        'Flat roofs may leak if drainage is poorly planned, large glass walls can create heat gain or privacy problems, and sharp white interiors can show wear quickly without durable materials.',
      explanationVi: 'LMS Q7: Đoạn 5 chỉ nói mái bằng có thể bị dột NẾU thoát nước kém (“if drainage is poorly planned”), không nói mái đơn giản luôn tích nước mưa.',
    },
    {
      id: 'arch-mcq-7',
      tag: 'LMS Q8 • Detail',
      prompt: 'According to Paragraph 6, what makes good minimalist architecture effective?',
      options: [
        'It removes unnecessary details with clear purpose',
        'It follows current social media trends',
        'It eliminates every detail from a building',
        'It prioritizes appearance over function',
      ],
      correctIndex: 0,
      paragraphRef: '6',
      evidenceQuote:
        'Good minimalist architecture does not remove detail because detail is bad. It removes unnecessary detail, making the important parts of the building clearer.',
      explanationVi: 'LMS Q8: Kiến trúc tối giản hiệu quả loại bỏ các chi tiết thừa một cách có chủ đích để làm nổi bật những thành phần cốt lõi.',
    },
    {
      id: 'arch-mcq-8',
      tag: 'LMS Q10 • Global Purpose',
      prompt: 'What is the main purpose of the passage?',
      options: [
        'To explain how clean lines can serve beauty and function',
        'To argue against minimalist architecture',
        'To give instructions on building flat roofs',
        'To compare historic and modern furniture',
      ],
      correctIndex: 0,
      paragraphRef: '6',
      evidenceQuote:
        'Ultimately, clean lines succeed when beauty and function reinforce each other, creating spaces that feel effortless on the surface because they were carefully resolved underneath.',
      explanationVi: 'LMS Q10: Toàn bài phân tích cách đường nét tinh gọn kết hợp hài hòa giữa vẻ đẹp thẩm mỹ và công năng thực tế.',
    },
  ],
  summaryTask: {
    id: 'arch-summary',
    title: 'Summary Completion: Discipline vs. Shallow Minimalism',
    instruction:
      'Complete the summary using words directly from the passage. Write NO MORE THAN TWO WORDS for each blank.',
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'paragraph',
    paragraphs: [
      'Rooted in modernism, minimalist design avoids heavy {1} and instead relies on geometry, structure, and {2} to express a building’s identity. Reducing clutter eliminates {3}, helping occupants appreciate natural light and wood or stone textures.',
      'However, shallow minimalism can feel cold or {4}: flat roofs risk leaking without proper {5}, and white interiors degrade rapidly without {6} materials. Effective architecture treats clean lines as a {7} rather than a passing trend, removing only {8} detail so beauty and function reinforce one another.',
    ],
    wordBank: [
      'ornament',
      'material honesty',
      'visual noise',
      'sterile',
      'drainage',
      'durable',
      'discipline',
      'unnecessary',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['ornament'],
        displayAnswer: 'ornament',
        paragraphRef: '2',
        evidenceQuote: 'Rather than relying on heavy ornament, modern architects allowed structure, geometry, and material honesty to carry the visual identity...',
        explanationVi: 'Đoạn 2: Thay vì dựa vào trang trí cầu kỳ (heavy ornament).',
      },
      {
        blankId: '2',
        acceptedAnswers: ['material honesty'],
        displayAnswer: 'material honesty',
        paragraphRef: '2',
        evidenceQuote: 'allowed structure, geometry, and material honesty to carry the visual identity of a building.',
        explanationVi: 'Đoạn 2: Sự chân thực của vật liệu (material honesty).',
      },
      {
        blankId: '3',
        acceptedAnswers: ['visual noise'],
        displayAnswer: 'visual noise',
        paragraphRef: '3',
        evidenceQuote: 'because the eye is not constantly pulled toward visual noise.',
        explanationVi: 'Đoạn 3: Mắt không bị phân tán bởi sự nhiễu loạn thị giác (visual noise).',
      },
      {
        blankId: '4',
        acceptedAnswers: ['sterile', 'impractical'],
        displayAnswer: 'sterile',
        paragraphRef: '5',
        evidenceQuote: 'buildings can feel cold, sterile, or impractical.',
        explanationVi: 'Đoạn 5: Công trình tối giản hời hợt dễ gây cảm giác lạnh lẽo, vô hồn (sterile) hoặc thiếu thực tế.',
      },
      {
        blankId: '5',
        acceptedAnswers: ['drainage'],
        displayAnswer: 'drainage',
        paragraphRef: '5',
        evidenceQuote: 'Flat roofs may leak if drainage is poorly planned...',
        explanationVi: 'Đoạn 5: Mái bằng dễ thấm dột nếu hệ thống thoát nước (drainage) quy hoạch kém.',
      },
      {
        blankId: '6',
        acceptedAnswers: ['durable'],
        displayAnswer: 'durable',
        paragraphRef: '5',
        evidenceQuote: 'sharp white interiors can show wear quickly without durable materials.',
        explanationVi: 'Đoạn 5: Nội thất trắng nhanh xuống cấp nếu không dùng vật liệu bền bỉ (durable materials).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['discipline'],
        displayAnswer: 'discipline',
        paragraphRef: '6',
        evidenceQuote: 'The most effective contemporary architecture treats clean lines as a discipline rather than a trend.',
        explanationVi: 'Đoạn 6: Xem đường nét tinh gọn là một kỷ luật thiết kế (discipline) chứ không phải trào lưu nhất thời.',
      },
      {
        blankId: '8',
        acceptedAnswers: ['unnecessary'],
        displayAnswer: 'unnecessary',
        paragraphRef: '6',
        evidenceQuote: 'It removes unnecessary detail, making the important parts of the building clearer.',
        explanationVi: 'Đoạn 6: Chỉ lược bỏ các chi tiết không cần thiết (unnecessary detail).',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'arch-tfng-1',
      statement: 'Modernist architects depended heavily on decorative ornament to establish visual identity.',
      answer: 'FALSE',
      paragraphRef: '2',
      evidenceQuote:
        'Rather than relying on heavy ornament, modern architects allowed structure, geometry, and material honesty to carry the visual identity of a building.',
      explanationVi: 'Đoạn 2 nêu rõ kiến trúc sư hiện đại KHÔNG dựa vào trang trí cầu kỳ (heavy ornament) → FALSE.',
    },
    {
      id: 'arch-tfng-2',
      statement: 'Large glass walls in minimalist buildings can lead to heat gain or privacy issues.',
      answer: 'TRUE',
      paragraphRef: '5',
      evidenceQuote:
        'large glass walls can create heat gain or privacy problems...',
      explanationVi: 'Đoạn 5 nêu trực tiếp tường kính lớn có thể gây tích nhiệt hoặc ảnh hưởng quyền riêng tư → TRUE.',
    },
    {
      id: 'arch-tfng-3',
      statement: 'Commercial tech campuses spend less money on minimalist interiors than traditional hotels.',
      answer: 'NOT GIVEN',
      paragraphRef: '4',
      evidenceQuote:
        'In offices, galleries, hotels, and tech campuses, this aesthetic suggests clarity and confidence.',
      explanationVi: 'Đoạn 4 liệt kê văn phòng, phòng trưng bày, khách sạn và khuôn viên công nghệ nhưng không hề so sánh chi phí xây dựng giữa chúng → NOT GIVEN.',
    },
    {
      id: 'arch-tfng-4',
      statement: 'Effective minimalist architecture removes unnecessary details rather than rejecting all detail.',
      answer: 'TRUE',
      paragraphRef: '6',
      evidenceQuote:
        'Good minimalist architecture does not remove detail because detail is bad. It removes unnecessary detail, making the important parts of the building clearer.',
      explanationVi: 'Đoạn 6 khẳng định kiến trúc tối giản tốt không bài trừ mọi chi tiết mà chỉ bỏ chi tiết thừa → TRUE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'arch-voc-1',
      targetWord: 'visual signals',
      paragraphRef: '1',
      contextExcerpt:
        'In contemporary architecture, clean lines have become one of the most recognizable visual signals.',
      prompt: 'LMS Q2: The phrase "visual signals" in Paragraph 1 is closest in meaning to:',
      options: [
        'hidden structural problems',
        'clear design features that people can notice',
        'rules for building safety',
        'digital screens inside buildings',
      ],
      correctIndex: 1,
      synonyms: ['recognizable design cues', 'visible markers'],
      meaningVi: 'dấu hiệu / đặc trưng thị giác dễ nhận diện',
      explanationVi: 'LMS Q2: “Visual signals” trong ngữ cảnh Đoạn 1 chỉ các đặc trưng thiết kế trực quan dễ nhận biết.',
    },
    {
      id: 'arch-voc-2',
      targetWord: 'durable',
      paragraphRef: '5',
      contextExcerpt:
        'sharp white interiors can show wear quickly without durable materials.',
      prompt: 'LMS Q9: The word "durability" (related to "durable materials" in Paragraph 5) is closest in meaning to:',
      options: [
        'bright color',
        'long-lasting quality',
        'low cost',
        'fragile structure',
      ],
      correctIndex: 1,
      synonyms: ['enduring', 'hard-wearing', 'long-lasting'],
      meaningVi: 'bền bỉ, có tuổi thọ sử dụng lâu dài',
      explanationVi: 'LMS Q9: “Durable / durability” mang nghĩa chất lượng bền bỉ, chịu mài mòn lâu dài theo thời gian.',
    },
    {
      id: 'arch-voc-3',
      targetWord: 'sterile',
      paragraphRef: '5',
      contextExcerpt:
        'When minimalism is used in a shallow way—focused only on plain surfaces—buildings can feel cold, sterile, or impractical.',
      prompt: 'In Paragraph 5, when describing a room or building, the word "sterile" means:',
      options: [
        'lacking warmth, character, or human liveliness',
        'richly decorated with traditional timber carvings',
        'naturally ventilated by courtyard breezes',
        'structurally reinforced against earthquakes',
      ],
      correctIndex: 0,
      synonyms: ['lifeless', 'soulless', 'impersonal'],
      meaningVi: 'lạnh lẽo, vô hồn, thiếu sức sống (khi mô tả không gian kiến trúc)',
      explanationVi: 'Trong phê bình kiến trúc (và LMS Unit 4), “sterile” chỉ không gian quá trơn nhẵn đến mức lạnh lẽo, thiếu hơi ấm con người.',
    },
    {
      id: 'arch-voc-4',
      targetWord: 'reinforce',
      paragraphRef: '6',
      contextExcerpt:
        'Ultimately, clean lines succeed when beauty and function reinforce each other, creating spaces that feel effortless on the surface...',
      prompt: 'In Paragraph 6, "reinforce each other" is closest in meaning to:',
      options: [
        'strengthen and support one another',
        'compete against one another',
        'cancel each other out',
        'replace one another over time',
      ],
      correctIndex: 0,
      synonyms: ['strengthen', 'bolster', 'complement'],
      meaningVi: 'củng cố, bổ trợ và làm mạnh thêm cho nhau',
      explanationVi: '“Reinforce each other” nghĩa là thẩm mỹ và công năng nâng đỡ, củng cố sức mạnh cho nhau.',
    },
  ],
};

const PASSAGE_LMS_SCRUM: ReadingPassage = {
  id: 'read-lms-scrum',
  nodeId: 'read-lean',
  isCoreRoadmapNode: false,
  unit: 6,
  code: 'LMS • EXTRA',
  sourceBadge: 'LMS Extra Practice (Scrum)',
  title: 'Daily Scrum Stand-up Meeting: Developing a Mobile Banking App',
  subtitleVi: 'Bài tập LMS Extra Practice: Hội thoại họp Stand-up nhóm dự án CNTT & Tóm tắt kế hoạch của Project Manager',
  academicSource: 'UEH LMS Extra Practice — Stand-up Meeting (Daily Scrum Meeting) Q1 & Q2',
  estimatedMinutes: 10,
  xpReward: 50,
  paragraphs: [
    {
      id: '1',
      heading: 'Project Manager: Sprint Status & Demo Target',
      text: 'Project Manager: Good morning, everyone. Quick update: the mobile banking app is about 75% complete. Login, profile, and transfer are mostly done, but payment and final testing are still our main risks. The client wants a demo next week, so today we need to confirm blockers, next steps, and responsibilities. Backend, can you start?',
    },
    {
      id: '2',
      heading: 'Backend Developer: Payment API Stability Issue',
      text: "Backend Developer: Sure. The login and profile APIs are complete. The main issue is the payment API. It works normally with a small number of users, but it becomes unstable under heavy traffic. I'll fix the main issue by Wednesday afternoon and send it to QA. I need QA to prepare payment test cases in advance.",
    },
    {
      id: '3',
      heading: 'Frontend Developer / UX Designer: Screen Dependencies',
      text: "Frontend Developer / UX Designer: From my side, most screens are finished. The dashboard and transfer screens work well. The payment screen is partly blocked because I'm waiting for the updated API. The client also asked for small changes to the payment confirmation screen. I'll finish the design update by tomorrow morning and update the UI by Thursday.",
    },
    {
      id: '4',
      heading: 'QA Tester & Backend Follow-Up',
      text: "QA Tester: So far, I've tested login, profile, and transfer. Most bugs are minor, but there is one serious issue in the payment flow. Sometimes the transaction fails, but users don't see a clear error message. I need to know if the payment feature will be stable enough for next week's demo.\nBackend Developer: If the API fix is ready on Wednesday, QA can start testing on Thursday. The main payment flow should be ready, but maybe not every edge case.",
    },
    {
      id: '5',
      heading: 'Project Manager: Action Plan & Client Alignment',
      text: "Project Manager: Okay, that's realistic. For the demo, our priority is a stable main payment flow. Backend will fix the API by Wednesday afternoon. Frontend will update the payment screen by Thursday. QA will prepare test cases today and begin testing on Thursday. I'll ask the client to confirm the error message requirements today.\nQA Tester: That works. Please share the client's confirmation in the project channel.\nProject Manager: Will do. Thanks, everyone. Let's update the board after this meeting and check progress again tomorrow morning.",
    },
  ],
  mcqQuestions: [
    {
      id: 'scrum-mcq-1',
      tag: 'LMS Extra • Detail',
      prompt: 'What are the two main risks remaining in the mobile banking app project?',
      options: [
        'Login authentication and user profile avatars',
        'Payment functionality and final testing',
        'Dashboard color themes and transfer icons',
        'Hiring new frontend developers and QA testers',
      ],
      correctIndex: 1,
      paragraphRef: '1',
      evidenceQuote:
        'Login, profile, and transfer are mostly done, but payment and final testing are still our main risks.',
      explanationVi: 'Đoạn 1: Project Manager nêu rõ hai rủi ro chính còn lại là luồng thanh toán (payment) và kiểm thử cuối (final testing).',
    },
    {
      id: 'scrum-mcq-2',
      tag: 'LMS Extra • Cause',
      prompt: 'When does the payment API become unstable?',
      options: [
        'Whenever a single user logs into the dashboard',
        'Under heavy user traffic',
        'Only when users update their profile photo',
        'After the project board is updated in the morning',
      ],
      correctIndex: 1,
      paragraphRef: '2',
      evidenceQuote:
        'It works normally with a small number of users, but it becomes unstable under heavy traffic.',
      explanationVi: 'Đoạn 2 (LMS Q1): API thanh toán hoạt động bình thường với ít người dùng nhưng mất ổn định khi lưu lượng truy cập lớn (under heavy traffic).',
    },
    {
      id: 'scrum-mcq-3',
      tag: 'LMS Extra • Dependency',
      prompt: 'Why is the Frontend Developer partly blocked on the payment screen?',
      options: [
        'QA has not tested the login screen yet',
        'Frontend is waiting for the updated payment API from Backend',
        'The client canceled next week’s product demo',
        'The dashboard screen crashed permanently',
      ],
      correctIndex: 1,
      paragraphRef: '3',
      evidenceQuote:
        "The payment screen is partly blocked because I'm waiting for the updated API.",
      explanationVi: 'Đoạn 3: Màn hình thanh toán bị nghẽn một phần vì Frontend đang chờ bản API đã cập nhật từ Backend.',
    },
    {
      id: 'scrum-mcq-4',
      tag: 'LMS Extra • Action Item',
      prompt: 'Who will the Project Manager contact today to confirm error message requirements?',
      options: [
        'An external cybersecurity auditor',
        'The client',
        'The database hosting vendor',
        'The marketing department',
      ],
      correctIndex: 1,
      paragraphRef: '5',
      evidenceQuote:
        "I'll ask the client to confirm the error message requirements today.",
      explanationVi: 'Đoạn 5 (LMS Q1): Project Manager sẽ hỏi trực tiếp khách hàng (client) để xác nhận yêu cầu thông báo lỗi ngay trong hôm nay.',
    },
  ],
  summaryTask: {
    id: 'scrum-pm-summary',
    title: "LMS Extra Practice Q2: Project Manager's Stand-up Summary",
    instruction:
      "Complete the Project Manager's official summary from the LMS Extra Practice Stand-up Meeting quiz. Write ONE OR TWO WORDS for each blank.",
    wordLimitNote: 'NO MORE THAN TWO WORDS',
    format: 'table',
    tableRows: [
      {
        sectionTitle: 'Overall Completion',
        sectionSubtitleVi: 'Tiến độ tổng thể ứng dụng',
        templateText:
          'To summarize, the mobile banking app is currently about {1} complete, with login, profile, and transfer mostly finished.',
      },
      {
        sectionTitle: 'Main Project Risks',
        sectionSubtitleVi: 'Rủi ro cốt lõi trước buổi Demo',
        templateText:
          'Our main risks are the unstable {2} under heavy {3} and the final testing schedule.',
      },
      {
        sectionTitle: 'Backend & Frontend Milestones',
        sectionSubtitleVi: 'Cam kết của Backend & Frontend',
        templateText:
          'Backend will fix the API by {4} afternoon, and Frontend will complete the payment screen UI by {5} after the backend update.',
      },
      {
        sectionTitle: 'QA & Client Confirmation',
        sectionSubtitleVi: 'Kiểm thử QA & Xác nhận từ khách hàng',
        templateText:
          'QA will prepare test cases {6} and begin testing the payment flow on Thursday. Meanwhile, we need the {7} to confirm the error message requirements today.',
      },
    ],
    wordBank: [
      '75%',
      'payment API',
      'traffic',
      'Wednesday',
      'Thursday',
      'in advance',
      'client',
    ],
    blanks: [
      {
        blankId: '1',
        acceptedAnswers: ['75%', '75 percent', '70%'],
        displayAnswer: '75%',
        paragraphRef: '1',
        evidenceQuote: 'Quick update: the mobile banking app is about 75% complete.',
        explanationVi: 'Đoạn 1 (và LMS Q2): Ứng dụng hiện đã hoàn thành khoảng 75% (LMS Q2 cũng chấp nhận mốc ~70–75%).',
      },
      {
        blankId: '2',
        acceptedAnswers: ['payment api', 'api'],
        displayAnswer: 'payment API',
        paragraphRef: '2',
        evidenceQuote: 'The main issue is the payment API.',
        explanationVi: 'LMS Q2 dòng 2: Rủi ro kỹ thuật chính là payment API chưa ổn định.',
      },
      {
        blankId: '3',
        acceptedAnswers: ['traffic'],
        displayAnswer: 'traffic',
        paragraphRef: '2',
        evidenceQuote: 'it becomes unstable under heavy traffic.',
        explanationVi: 'LMS Q1 chỗ trống 6: “unstable under heavy traffic” (mất ổn định khi lượng truy cập lớn).',
      },
      {
        blankId: '4',
        acceptedAnswers: ['wednesday'],
        displayAnswer: 'Wednesday',
        paragraphRef: '2',
        evidenceQuote: "I'll fix the main issue by Wednesday afternoon and send it to QA.",
        explanationVi: 'LMS Q2 dòng 3: Backend sẽ sửa xong API trước chiều thứ Tư (Wednesday).',
      },
      {
        blankId: '5',
        acceptedAnswers: ['thursday'],
        displayAnswer: 'Thursday',
        paragraphRef: '3',
        evidenceQuote: "I'll finish the design update by tomorrow morning and update the UI by Thursday.",
        explanationVi: 'LMS Q2 dòng 4: Frontend hoàn thiện giao diện màn hình thanh toán vào thứ Năm (Thursday).',
      },
      {
        blankId: '6',
        acceptedAnswers: ['in advance', 'today'],
        displayAnswer: 'in advance',
        paragraphRef: '2',
        evidenceQuote: 'I need QA to prepare payment test cases in advance.',
        explanationVi: 'LMS Q1 chỗ trống 8 & Đoạn 5: QA chuẩn bị sẵn các kịch bản kiểm thử trước (in advance / today).',
      },
      {
        blankId: '7',
        acceptedAnswers: ['client'],
        displayAnswer: 'client',
        paragraphRef: '5',
        evidenceQuote: "I'll ask the client to confirm the error message requirements today.",
        explanationVi: 'LMS Q1 & Q2 dòng 6: Cần khách hàng (client) xác nhận yêu cầu hiển thị thông báo lỗi.',
      },
    ],
  },
  tfngQuestions: [
    {
      id: 'scrum-tfng-1',
      statement: 'Most bugs found so far in login, profile, and transfer are severe system crashes.',
      answer: 'FALSE',
      paragraphRef: '4',
      evidenceQuote: "So far, I've tested login, profile, and transfer. Most bugs are minor...",
      explanationVi: 'Đoạn 4: QA xác nhận phần lớn lỗi ở login, profile và transfer chỉ là lỗi nhỏ (minor) → FALSE.',
    },
    {
      id: 'scrum-tfng-2',
      statement: 'Every possible payment edge case is guaranteed to be resolved before Thursday.',
      answer: 'FALSE',
      paragraphRef: '4',
      evidenceQuote: 'The main payment flow should be ready, but maybe not every edge case.',
      explanationVi: 'Đoạn 4: Backend nói rõ luồng thanh toán chính sẽ sẵn sàng nhưng có thể chưa xử lý hết mọi trường hợp biên (edge case) → FALSE.',
    },
    {
      id: 'scrum-tfng-3',
      statement: 'The team uses an automated CI/CD pipeline hosted on AWS for deployments.',
      answer: 'NOT GIVEN',
      paragraphRef: '5',
      evidenceQuote: "Let's update the board after this meeting and check progress again tomorrow morning.",
      explanationVi: 'Cuộc họp không đề cập đến hạ tầng đám mây AWS hay công cụ CI/CD → NOT GIVEN.',
    },
    {
      id: 'scrum-tfng-4',
      statement: 'The team will update the project board right after the stand-up meeting.',
      answer: 'TRUE',
      paragraphRef: '5',
      evidenceQuote: "Let's update the board after this meeting and check progress again tomorrow morning.",
      explanationVi: 'Đoạn 5: Project Manager nhắc cả nhóm cập nhật bảng công việc ngay sau cuộc họp → TRUE.',
    },
  ],
  vocabQuestions: [
    {
      id: 'scrum-voc-1',
      targetWord: 'blockers',
      paragraphRef: '1',
      contextExcerpt:
        'The client wants a demo next week, so today we need to confirm blockers, next steps, and responsibilities.',
      prompt: 'In an Agile/Scrum stand-up meeting, "blockers" refers to:',
      options: [
        'obstacles or dependencies preventing team members from completing tasks',
        'security firewalls blocking external hackers from servers',
        'completed features already approved by stakeholders',
        'monthly salary bonuses for software engineers',
      ],
      correctIndex: 0,
      synonyms: ['impediments', 'obstacles', 'bottlenecks'],
      meaningVi: 'chướng ngại / tác nhân gây nghẽn tiến độ công việc',
      explanationVi: 'Trong Scrum, “blocker” (impediment) là trở ngại hoặc sự phụ thuộc khiến thành viên chưa thể hoàn thành đầu việc.',
    },
    {
      id: 'scrum-voc-2',
      targetWord: 'in advance',
      paragraphRef: '2',
      contextExcerpt:
        'I need QA to prepare payment test cases in advance.',
      prompt: 'The phrase "in advance" in Paragraph 2 is closest in meaning to:',
      options: [
        'ahead of time / beforehand',
        'after the client demo finishes',
        'without written documentation',
        'in a separate mobile application',
      ],
      correctIndex: 0,
      synonyms: ['beforehand', 'ahead of schedule', 'prior to'],
      meaningVi: 'trước, chuẩn bị sẵn từ trước',
      explanationVi: '“In advance” đồng nghĩa với “beforehand / ahead of time” (chuẩn bị trước khi nhận bản sửa API).',
    },
    {
      id: 'scrum-voc-3',
      targetWord: 'edge case',
      paragraphRef: '4',
      contextExcerpt:
        'The main payment flow should be ready, but maybe not every edge case.',
      prompt: 'In software engineering (Paragraph 4), an "edge case" is:',
      options: [
        'a rare or extreme scenario occurring outside normal user behavior',
        'the main login button placed at the center of a mobile screen',
        'a daily 15-minute morning meeting with the Project Manager',
        'a visual border around a user interface card',
      ],
      correctIndex: 0,
      synonyms: ['rare boundary scenario', 'corner case'],
      meaningVi: 'trường hợp biên (tình huống hiếm gặp hoặc cực đoan ngoài luồng sử dụng thông thường)',
      explanationVi: 'Trong kỹ thuật phần mềm, “edge case” chỉ các tình huống hiếm hoặc ở ngưỡng giới hạn, đối lập với “main flow” (luồng chính).',
    },
    {
      id: 'scrum-voc-4',
      targetWord: 'priority',
      paragraphRef: '5',
      contextExcerpt:
        'For the demo, our priority is a stable main payment flow.',
      prompt: 'In Paragraph 5, "priority" is closest in meaning to:',
      options: [
        'most important focus requiring attention first',
        'optional feature postponed until next year',
        'previous bug already resolved last month',
        'informal suggestion from external visitors',
      ],
      correctIndex: 0,
      synonyms: ['top focus', 'primary objective', 'precedence'],
      meaningVi: 'mục tiêu ưu tiên hàng đầu',
      explanationVi: '“Priority” chỉ hạng mục quan trọng nhất cần tập trung giải quyết trước tiên cho buổi demo.',
    },
  ],
};

export const READING_PASSAGES: ReadingPassage[] = [
  PASSAGE_U1,
  PASSAGE_U3,
  PASSAGE_U5,
  PASSAGE_LEAN,
  PASSAGE_LMS_MEDIA,
  PASSAGE_LMS_ARCH,
  PASSAGE_LMS_SCRUM,
];

export function resolveReadingPassageId(initialNodeId?: string): string {
  if (!initialNodeId) return 'read-u1';
  const direct = READING_PASSAGES.find((p) => p.id === initialNodeId);
  if (direct) return direct.id;
  const byNode = READING_PASSAGES.find((p) => p.nodeId === initialNodeId);
  return byNode ? byNode.id : 'read-u1';
}

export function normalizeBlankAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/^[.,;:!?]+|[.,;:!?]+$/g, '');
}

export function isBlankAnswerCorrect(userRaw: string, blank: SummaryBlankItem): boolean {
  const norm = normalizeBlankAnswer(userRaw);
  if (!norm) return false;
  const dehyphen = norm.replace(/-/g, ' ');
  return blank.acceptedAnswers.some((ans) => {
    const target = normalizeBlankAnswer(ans);
    return norm === target || dehyphen === target.replace(/-/g, ' ');
  });
}
