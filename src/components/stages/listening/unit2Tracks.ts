import type { ListeningTrack } from './types';

export const UNIT2_LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'track-1',
    trackNumber: 1,
    unit: 2,
    nodeId: 'listen-u2',
    isLmsFeatured: true,
    audioUrl: '/audio/track1.m4a',
    duration: '02:52',
    title: 'Track 1: Introduction to Human-Computer Interaction',
    titleVi: 'Giới thiệu về Tương tác Người – Máy (HCI)',
    topicTag: 'Unit 2 • HCI Foundations',
    summaryVi:
      'Định nghĩa HCI, tính chất đa ngành, lịch sử phát triển từ thập niên 1980 đến kỷ nguyên IoT, cùng các mục tiêu cốt lõi về tính khả dụng (usability) và trải nghiệm người dùng (UX).',
    noteExercises: [
      {
        id: 't1-note-core',
        badge: 'Track 1 • LMS Core',
        title: 'Introduction to HCI (Notes)',
        instructionEn: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        sections: [
          {
            heading: '1. Definition & Scope of HCI',
            headingVi: 'Định nghĩa & Phạm vi nghiên cứu',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't1-b1',
                  number: 1,
                  beforeText:
                    'HCI is the field of study concerned with optimizing interaction between users and',
                  afterText: 'by designing interactive interfaces.',
                  acceptedAnswers: ['computers'],
                  displayAnswer: 'computers',
                  explanationVi:
                    'HCI tối ưu hóa sự tương tác giữa người dùng (users) và máy tính (computers).',
                  evidenceQuote: 'optimizing how users and computers interact',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't1-b2',
                  number: 2,
                  beforeText: 'It is described as a',
                  afterText:
                    'subject covering computer science, psychology, ergonomics, and design principles.',
                  acceptedAnswers: ['multidisciplinary', 'multi-disciplinary'],
                  displayAnswer: 'multidisciplinary',
                  explanationVi:
                    'HCI là lĩnh vực đa ngành (multidisciplinary), kết hợp khoa học máy tính, tâm lý học, công thái học và nguyên lý thiết kế.',
                  evidenceQuote: 'It is a multidisciplinary subject covering computer science...',
                },
              },
            ],
          },
          {
            heading: '2. Historical Evolution',
            headingVi: 'Quá trình phát triển lịch sử',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't1-b3',
                  number: 3,
                  beforeText: 'The emergence of HCI dates back to the',
                  afterText: 'when personal computing was on the rise.',
                  acceptedAnswers: ['1980s'],
                  displayAnswer: '1980s',
                  explanationVi:
                    'Sự xuất hiện của HCI bắt đầu từ thập niên 1980 (1980s) khi máy tính để bàn phổ biến trong gia đình và văn phòng.',
                  evidenceQuote: 'The emergence of HCI dates back to the 1980s',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't1-b4',
                  number: 4,
                  beforeText:
                    'With the internet, mobile devices, and IoT, computing became omnipotent and',
                  afterText: '.',
                  acceptedAnswers: ['omnipresent'],
                  displayAnswer: 'omnipresent',
                  explanationVi:
                    'Sự bùng nổ của Internet, di động và IoT khiến điện toán trở nên hiện diện khắp mọi nơi (omnipresent).',
                  evidenceQuote: 'computing became omnipresent and omnipotent.',
                },
              },
            ],
          },
          {
            heading: '3. Core Developer Goals',
            headingVi: 'Mục tiêu cốt lõi cho nhà phát triển',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't1-b5',
                  number: 5,
                  beforeText: 'To realize HCI goals, developers must focus on usability and user',
                  afterText: '.',
                  acceptedAnswers: ['experience'],
                  displayAnswer: 'experience',
                  explanationVi:
                    'Nhà phát triển phải tập trung vào hai khía cạnh liên quan mật thiết: tính khả dụng (usability) và trải nghiệm người dùng (user experience).',
                  evidenceQuote: 'focus on two relevant areas: usability and user experience.',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't1-note-textbook',
        badge: 'Textbook U2 • 3rd Ed.',
        title: 'What HCI Means & Why It Matters',
        instructionEn:
          'Listen to the textbook mini-lecture and complete the notes. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'Human-Computer Interaction, or HCI, is the study of how people use and experience digital systems. It focuses on the relationship between users and technologies such as computers, mobile apps, websites, smart devices, chatbots, and interactive environments. The goal of HCI is not only to make technology work, but to make it useful, clear, safe, and comfortable for people. Good HCI design often follows basic principles such as clarity, usability, accessibility, feedback, and consistency. A good HCI design helps users complete tasks easily. If the interface is confusing, users may make mistakes or feel frustrated. HCI also connects theory, method, and practice. It studies interface design, usability testing, accessibility, emotions, interaction devices, and evaluation methods. As digital systems become more complex, designers must understand human needs, behavior, limitations, and expectations.',
        bilingualMiniTranscript: [
          {
            en: 'Human-Computer Interaction, or HCI, is the study of how people use and experience digital systems. The goal of HCI is not only to make technology work, but to make it useful, clear, safe, and comfortable for people. Good HCI design often follows basic principles such as clarity, usability, accessibility, feedback, and consistency.',
            vi: 'Tương tác Người – Máy (HCI) là ngành nghiên cứu cách con người sử dụng và trải nghiệm các hệ thống số. Mục tiêu của HCI không chỉ là làm cho công nghệ vận hành được, mà còn giúp nó hữu ích, rõ ràng, an toàn và thoải mái. Thiết kế HCI tốt tuân theo các nguyên tắc: rõ ràng, khả dụng, dễ tiếp cận, phản hồi và tính nhất quán.',
          },
          {
            en: 'HCI also connects theory, method, and practice. It studies interface design, usability testing, accessibility, emotions, interaction devices, and evaluation methods. Designers must understand human needs, behavior, limitations, and expectations.',
            vi: 'HCI kết nối lý thuyết, phương pháp và thực hành. Ngành này nghiên cứu thiết kế giao diện, kiểm thử tính khả dụng, khả năng tiếp cận, cảm xúc, thiết bị tương tác và phương pháp đánh giá. Nhà thiết kế phải hiểu nhu cầu, hành vi, giới hạn và kỳ vọng của con người.',
          },
        ],
        sections: [
          {
            heading: 'Textbook Unit 2: HCI Research Areas & Principles',
            headingVi: 'Các mảng nghiên cứu & Nguyên tắc HCI trong giáo trình',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't1-tb-1',
                  number: 1,
                  beforeText: 'HCI studies interface design and usability',
                  afterText: '.',
                  acceptedAnswers: ['testing'],
                  displayAnswer: 'testing',
                  explanationVi: 'Cụm thuật ngữ kiểm thử tính khả dụng: usability testing.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't1-tb-2',
                  number: 2,
                  beforeText: 'It also examines accessibility and users’',
                  afterText: '.',
                  acceptedAnswers: ['emotions'],
                  displayAnswer: 'emotions',
                  explanationVi: 'HCI nghiên cứu khả năng tiếp cận và cảm xúc người dùng (emotions).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't1-tb-3',
                  number: 3,
                  beforeText: 'Researchers investigate interaction devices and evaluation',
                  afterText: '.',
                  acceptedAnswers: ['methods'],
                  displayAnswer: 'methods',
                  explanationVi: 'Các phương pháp đánh giá hệ thống: evaluation methods.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't1-tb-4',
                  number: 4,
                  beforeText:
                    'Good HCI design follows principles such as clarity, usability, accessibility, feedback, and',
                  afterText: '.',
                  acceptedAnswers: ['consistency'],
                  displayAnswer: 'consistency',
                  explanationVi: 'Nguyên tắc thứ 5 trong thiết kế HCI tốt là tính nhất quán (consistency).',
                },
              },
              {
                type: 'multi-blank',
                segments: [
                  { kind: 'text', text: 'Designers need to understand human ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't1-tb-5',
                      number: 5,
                      beforeText: 'understand human',
                      afterText: ', behavior,',
                      acceptedAnswers: ['needs'],
                      displayAnswer: 'needs',
                      explanationVi: 'Thấu hiểu nhu cầu con người (human needs).',
                    },
                  },
                  { kind: 'text', text: ', behavior, ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't1-tb-6',
                      number: 6,
                      beforeText: 'behavior,',
                      afterText: ', and expectations.',
                      acceptedAnswers: ['limitations'],
                      displayAnswer: 'limitations',
                      explanationVi: 'Giới hạn của con người khi xử lý thông tin (limitations).',
                    },
                  },
                  { kind: 'text', text: ', and expectations.' },
                ],
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't1-d1',
        order: 1,
        startSec: 6,
        endSec: 12,
        textEn:
          'Human-computer interaction, or HCI, targets the design and implementation of interactive technology.',
        translationVi:
          'Tương tác người-máy, hay HCI, hướng tới việc thiết kế và triển khai công nghệ tương tác.',
        hintKeywords: ['targets', 'implementation', 'interactive'],
      },
      {
        id: 't1-d2',
        order: 2,
        startSec: 23,
        endSec: 32,
        textEn:
          'It is a multidisciplinary subject covering computer science, behavioral sciences, cognitive science, ergonomics, psychology, and design principles.',
        translationVi:
          'Đây là một môn học đa ngành bao gồm khoa học máy tính, khoa học hành vi, khoa học nhận thức, công thái học, tâm lý học và các nguyên lý thiết kế.',
        hintKeywords: ['multidisciplinary', 'behavioral', 'cognitive', 'ergonomics'],
      },
      {
        id: 't1-d3',
        order: 3,
        startSec: 33,
        endSec: 39,
        textEn:
          'The emergence of HCI dates back to the 1980s, when personal computing was on the rise.',
        translationVi:
          'Sự ra đời của HCI bắt nguồn từ thập niên 1980, khi máy tính cá nhân đang trên đà phát triển.',
        hintKeywords: ['emergence', '1980s', 'personal computing'],
      },
      {
        id: 't1-d4',
        order: 4,
        startSec: 122,
        endSec: 130,
        textEn:
          'Today, HCI focuses on designing, implementing, and evaluating interactive interfaces that enhance user experience using computing devices.',
        translationVi:
          'Ngày nay, HCI tập trung vào việc thiết kế, triển khai và đánh giá các giao diện tương tác giúp nâng cao trải nghiệm người dùng trên thiết bị tính toán.',
        hintKeywords: ['implementing', 'evaluating', 'enhance', 'experience'],
      },
      {
        id: 't1-d5',
        order: 5,
        startSec: 139,
        endSec: 145,
        textEn:
          'The principal objective of HCI is to develop functional systems that are usable, safe, and efficient for end users.',
        translationVi:
          'Mục tiêu chính yếu của HCI là phát triển các hệ thống chức năng dễ sử dụng, an toàn và hiệu quả cho người dùng cuối.',
        hintKeywords: ['principal', 'functional', 'usable', 'efficient'],
      },
      {
        id: 't1-d6',
        order: 6,
        startSec: 211,
        endSec: 223,
        textEn:
          'To realize the above points, developers must focus on two relevant areas: usability and user experience.',
        translationVi:
          'Để hiện thực hóa các điểm trên, nhà phát triển phải tập trung vào hai lĩnh vực liên quan: tính khả dụng và trải nghiệm người dùng.',
        hintKeywords: ['realize', 'relevant', 'usability'],
      },
    ],
    mcqs: [
      {
        id: 't1-mcq-1',
        question: 'According to the talk, early HCI developed alongside ______.',
        questionVi: 'Theo bài nghe, giai đoạn đầu của HCI phát triển gắn liền với gì?',
        options: [
          { label: 'A', text: 'smartphones and Internet of Things devices' },
          { label: 'B', text: 'virtual reality headsets and voice assistants' },
          { label: 'C', text: 'video games, word processors, and numerical units' },
          { label: 'D', text: 'cloud computing platforms and social media' },
        ],
        correctIndex: 2,
        explanationVi:
          'Hành trình khởi đầu của HCI gắn liền với trò chơi điện tử (video games), trình xử lý văn bản (word processors) và các bộ tính toán số (numerical units).',
        evidenceQuote: "HCI's journey began with video games, word processors, and numerical units.",
      },
      {
        id: 't1-mcq-2',
        question: 'What helped establish HCI more clearly as a technology?',
        questionVi: 'Yếu tố nào đã giúp định hình HCI rõ nét hơn như một công nghệ?',
        options: [
          { label: 'A', text: 'The declining cost of desktop hardware' },
          { label: 'B', text: 'The invention of early numerical units' },
          { label: 'C', text: 'The demand for more human-like interaction tools' },
          { label: 'D', text: 'The replacement of personal computers with mainframes' },
        ],
        correctIndex: 2,
        explanationVi:
          'Nhu cầu phát triển công cụ giúp tương tác giữa người và máy giống con người hơn (more human-like) đã định hình HCI như một công nghệ.',
        evidenceQuote:
          'the need for developing a tool that would make such man-machine interactions more human-like grew significantly.',
      },
      {
        id: 't1-mcq-3',
        question: 'What does modern HCI mainly focus on?',
        questionVi: 'HCI hiện đại chủ yếu tập trung vào điều gì?',
        options: [
          { label: 'A', text: 'Designing interfaces that improve user experience' },
          { label: 'B', text: 'Manufacturing faster computer processors' },
          { label: 'C', text: 'Writing user manuals for complex machinery' },
          { label: 'D', text: 'Limiting computing access to trained specialists' },
        ],
        correctIndex: 0,
        explanationVi:
          'Ngày nay HCI tập trung thiết kế, triển khai và đánh giá giao diện tương tác nhằm nâng cao trải nghiệm người dùng.',
        evidenceQuote:
          'Today, HCI focuses on designing, implementing, and evaluating interactive interfaces that enhance user experience',
      },
      {
        id: 't1-mcq-4',
        question: 'According to the speaker, what should developers do first?',
        questionVi: 'Theo diễn giả, các nhà phát triển nên làm điều gì đầu tiên?',
        options: [
          { label: 'A', text: 'Understand how users actually use computing systems' },
          { label: 'B', text: 'Test the final product with marketing teams' },
          { label: 'C', text: 'Build complex hardware prototypes first' },
          { label: 'D', text: 'Focus exclusively on visual color schemes' },
        ],
        correctIndex: 0,
        explanationVi:
          'Tiêu chí đầu tiên dành cho cộng đồng lập trình viên là có kiến thức vững chắc về cách người dùng thực sự sử dụng hệ thống máy tính.',
        evidenceQuote: 'First, have sound knowledge of how users use computing systems.',
      },
      {
        id: 't1-mcq-5',
        question: 'What future application of HCI is mentioned at the end of the talk?',
        questionVi: 'Ứng dụng tương lai nào của HCI được nhắc đến ở cuối bài nghe?',
        options: [
          { label: 'A', text: 'Autonomous space exploration' },
          { label: 'B', text: 'Eldercare' },
          { label: 'C', text: 'Automated stock trading' },
          { label: 'D', text: 'Deep-sea mining robotics' },
        ],
        correctIndex: 1,
        explanationVi:
          'Diễn giả nêu rõ nền tảng HCI vững chắc sẽ tác động đến tiếp thị cá nhân hóa, chăm sóc người cao tuổi (eldercare) và phục hồi sang chấn tâm lý.',
        evidenceQuote:
          'impact future applications such as personalized marketing, eldercare, and even psychological trauma recovery.',
      },
    ],
    transcript: [
      {
        id: 't1-p1',
        speaker: 'Lecturer',
        timestampSec: 0,
        en: 'Track 1: Introduction to Human-Computer Interaction. What is Human-Computer Interaction? Human-Computer Interaction, or HCI, targets the design and implementation of interactive technology. HCI is defined as the field of study that focuses on optimizing how users and computers interact by designing interactive computer interfaces that satisfy users’ needs. It is a multidisciplinary subject covering computer science, behavioral sciences, cognitive science, ergonomics, psychology, and design principles.',
        vi: 'Track 1: Giới thiệu về Tương tác Người – Máy. Tương tác Người – Máy là gì? Tương tác Người – Máy (HCI) hướng đến việc thiết kế và triển khai công nghệ tương tác. HCI được định nghĩa là lĩnh vực nghiên cứu tập trung tối ưu hóa cách người dùng và máy tính tương tác thông qua thiết kế các giao diện máy tính thỏa mãn nhu cầu người dùng. Đây là một môn học đa ngành bao gồm khoa học máy tính, khoa học hành vi, khoa học nhận thức, công thái học, tâm lý học và các nguyên lý thiết kế.',
        answerKeywords: ['computers', 'multidisciplinary', 'ergonomics'],
      },
      {
        id: 't1-p2',
        speaker: 'Lecturer',
        timestampSec: 33,
        en: 'The emergence of HCI dates back to the 1980s, when personal computing was on the rise. It was when desktop computers started appearing in households and corporate offices. HCI’s journey began with video games, word processors, and numerical units. However, with the advent of the internet and the explosion of mobile and diversified technologies such as voice-based and Internet of Things, or IoT, computing became omnipresent and omnipotent.',
        vi: 'Sự xuất hiện của HCI bắt nguồn từ thập niên 1980, khi máy tính cá nhân đang phát triển mạnh. Đó là thời điểm máy tính để bàn bắt đầu xuất hiện trong các hộ gia đình và văn phòng doanh nghiệp. Hành trình của HCI khởi đầu với trò chơi điện tử, trình xử lý văn bản và các thiết bị tính toán số. Tuy nhiên, với sự ra đời của Internet cùng sự bùng nổ của thiết bị di động và các công nghệ đa dạng như điều khiển giọng nói và Internet vạn vật (IoT), điện toán đã trở nên hiện diện khắp nơi và vô cùng mạnh mẽ.',
        answerKeywords: ['1980s', 'video games, word processors, and numerical units', 'omnipresent'],
      },
      {
        id: 't1-p3',
        speaker: 'Lecturer',
        timestampSec: 102,
        en: 'Technological competence further led to the evolution of user interactions. Consequently, the need for developing a tool that would make such man-machine interactions more human-like grew significantly. This established HCI as a technology, bringing different fields such as cognitive engineering, linguistics, neuroscience, and others under its realm. Today, HCI focuses on designing, implementing, and evaluating interactive interfaces that enhance user experience using computing devices. This includes user interface design, user-centered design, and user experience design.',
        vi: 'Năng lực công nghệ tiếp tục thúc đẩy sự tiến hóa của tương tác người dùng. Hệ quả là nhu cầu phát triển công cụ giúp tương tác người – máy trở nên tự nhiên giống con người hơn đã tăng mạnh. Điều này định hình HCI như một công nghệ, quy tụ nhiều ngành như kỹ thuật nhận thức, ngôn ngữ học và khoa học thần kinh. Ngày nay, HCI tập trung thiết kế, triển khai và đánh giá các giao diện tương tác giúp nâng cao trải nghiệm người dùng, bao gồm thiết kế UI, thiết kế lấy người dùng làm trung tâm (UCD) và thiết kế UX.',
        answerKeywords: ['human-like', 'enhance user experience'],
      },
      {
        id: 't1-p4',
        speaker: 'Lecturer',
        timestampSec: 137,
        en: 'Goals of HCI: The principal objective of HCI is to develop functional systems that are usable, safe, and efficient for end users. The developer community can achieve this goal by fulfilling the following criteria. First, have sound knowledge of how users use computing systems. Second, design methods, techniques, and tools that allow users to access systems based on their needs. Third, adjust, test, refine, validate, and ensure that users achieve effective communication or interaction with the systems. And finally, always give priority to end users and lay the robust foundation of HCI.',
        vi: 'Mục tiêu của HCI: Mục tiêu chính của HCI là phát triển các hệ thống chức năng dễ dùng, an toàn và hiệu quả cho người dùng cuối. Cộng đồng lập trình viên có thể đạt mục tiêu này qua các tiêu chí: Thứ nhất, nắm vững cách người dùng sử dụng hệ thống máy tính. Thứ hai, thiết kế phương pháp, kỹ thuật và công cụ giúp người dùng truy cập hệ thống theo nhu cầu. Thứ ba, điều chỉnh, kiểm thử, tinh chỉnh, xác thực để đảm bảo giao tiếp hiệu quả với hệ thống. Và cuối cùng, luôn ưu tiên người dùng cuối.',
        answerKeywords: ['how users use computing systems'],
      },
      {
        id: 't1-p5',
        speaker: 'Lecturer',
        timestampSec: 216,
        en: 'To realize the above points, developers must focus on two relevant areas: usability and user experience. In a nutshell, cleverly designed computer interfaces motivate users to use digital devices in this modern technological age. HCI enables a two-way dialogue between man and machine. Such effective communication makes users believe they are interacting with human personas and not any complex computing system. Hence, it is crucial to build a strong foundation of HCI that can impact future applications such as personalized marketing, eldercare, and even psychological trauma recovery.',
        vi: 'Để hiện thực hóa các điểm trên, nhà phát triển phải tập trung vào hai lĩnh vực: tính khả dụng và trải nghiệm người dùng. Tóm lại, giao diện thông minh tạo động lực cho người dùng sử dụng thiết bị số trong kỷ nguyên hiện đại. HCI mở ra đối thoại hai chiều giữa người và máy, giúp người dùng cảm thấy như đang tương tác với con người thật. Do đó, việc xây dựng nền tảng HCI vững chắc là tối quan trọng đối với các ứng dụng tương lai như tiếp thị cá nhân hóa, chăm sóc người cao tuổi và phục hồi sang chấn tâm lý.',
        answerKeywords: ['usability', 'experience', 'eldercare'],
      },
    ],
  },
  {
    id: 'track-2',
    trackNumber: 2,
    unit: 2,
    nodeId: 'listen-u2',
    isLmsFeatured: true,
    audioUrl: '/audio/track2.m4a',
    duration: '02:38',
    title: 'Track 2: Key Components of HCI',
    titleVi: 'Bốn thành phần cốt lõi của HCI',
    topicTag: 'Unit 2 • HCI Components',
    summaryVi:
      'Phân tích 4 thành phần nền tảng của HCI: Người dùng (User), Tác vụ hướng mục tiêu (Goal-oriented task), Giao diện (Interface) và Bối cảnh sử dụng (Context).',
    noteExercises: [
      {
        id: 't2-note-core',
        badge: 'Track 2 • LMS Core',
        title: 'Key Components of HCI (Notes)',
        instructionEn: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        sections: [
          {
            heading: 'Overview & Component 1: The User',
            headingVi: 'Tổng quan & Thành phần 1: Người dùng',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't2-b1',
                  number: 1,
                  beforeText:
                    'Four key components of HCI: the user, the goal-oriented task, the interface, and the',
                  afterText: '.',
                  acceptedAnswers: ['context'],
                  displayAnswer: 'context',
                  explanationVi:
                    'Bốn thành phần cốt lõi của HCI gồm: the user, the goal-oriented task, the interface, và the context (bối cảnh sử dụng).',
                  evidenceQuote: 'And finally, the context.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't2-b2',
                  number: 2,
                  beforeText: 'HCI studies users’ needs, goals, and',
                  afterText: 'patterns.',
                  acceptedAnswers: ['interaction'],
                  displayAnswer: 'interaction',
                  explanationVi:
                    'HCI nghiên cứu nhu cầu, mục tiêu và các khuôn mẫu tương tác (interaction patterns) của người dùng.',
                  evidenceQuote: "HCI studies users' needs, goals, and interaction patterns.",
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't2-b3',
                  number: 3,
                  beforeText: 'It analyzes parameters such as cognitive capabilities, emotions, and',
                  afterText: '.',
                  acceptedAnswers: ['experiences'],
                  displayAnswer: 'experiences',
                  explanationVi:
                    'Phân tích năng lực nhận thức, cảm xúc và kinh nghiệm/trải nghiệm (experiences) để mang lại trải nghiệm liền mạch.',
                  evidenceQuote: "users' cognitive capabilities, emotions, and experiences",
                },
              },
            ],
          },
          {
            heading: 'Component 2: The Goal-Oriented Task',
            headingVi: 'Thành phần 2: Tác vụ hướng mục tiêu',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't2-b4',
                  number: 4,
                  beforeText:
                    'Example of a goal-oriented task: booking an airline for a destination on an aviation',
                  afterText: '.',
                  acceptedAnswers: ['website'],
                  displayAnswer: 'website',
                  explanationVi:
                    'Ví dụ minh họa trong bài là đặt vé máy bay trên một trang web hàng không (aviation website).',
                  evidenceQuote: 'could be a task for an aviation website.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't2-b5',
                  number: 5,
                  beforeText:
                    'Three aspects to consider: task complexity, necessary knowledge/skills, and',
                  afterText: 'required to carry out the task.',
                  acceptedAnswers: ['time'],
                  displayAnswer: 'time',
                  explanationVi:
                    'Ba yếu tố cần cân nhắc: độ phức tạp, kiến thức/kỹ năng cần thiết và thời gian (time) thực hiện tác vụ.',
                  evidenceQuote: 'And three, time required to carry out the task.',
                },
              },
            ],
          },
          {
            heading: 'Component 3: The Interface',
            headingVi: 'Thành phần 3: Giao diện',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't2-b6',
                  number: 6,
                  beforeText:
                    'Interface aspects include interaction type, screen resolution, display size, and color',
                  afterText: '.',
                  acceptedAnswers: ['contrast'],
                  displayAnswer: 'contrast',
                  explanationVi:
                    'Các yếu tố giao diện cần lưu ý gồm loại tương tác, độ phân giải, kích thước màn hình và độ tương phản màu sắc (color contrast).',
                  evidenceQuote: 'screen resolution, display size, or even color contrast.',
                },
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't2-d1',
        order: 1,
        startSec: 3,
        endSec: 7,
        textEn: 'Fundamentally, HCI is made up of four key components.',
        translationVi: 'Về cơ bản, HCI được cấu thành từ bốn thành phần cốt lõi.',
        hintKeywords: ['Fundamentally', 'components'],
      },
      {
        id: 't2-d2',
        order: 2,
        startSec: 15,
        endSec: 20,
        textEn: 'HCI studies users’ needs, goals, and interaction patterns.',
        translationVi: 'HCI nghiên cứu nhu cầu, mục tiêu và các khuôn mẫu tương tác của người dùng.',
        hintKeywords: ['needs', 'goals', 'interaction patterns'],
      },
      {
        id: 't2-d3',
        order: 3,
        startSec: 34,
        endSec: 38,
        textEn: 'A user operates a computer system with an objective or goal in mind.',
        translationVi: 'Người dùng vận hành hệ thống máy tính với một mục đích hoặc mục tiêu cụ thể trong đầu.',
        hintKeywords: ['operates', 'objective'],
      },
      {
        id: 't2-d4',
        order: 4,
        startSec: 109,
        endSec: 116,
        textEn:
          'The interface is a crucial HCI component that can enhance the overall user interaction experience.',
        translationVi:
          'Giao diện là một thành phần HCI then chốt có thể nâng cao trải nghiệm tương tác tổng thể của người dùng.',
        hintKeywords: ['interface', 'crucial', 'enhance'],
      },
      {
        id: 't2-d5',
        order: 5,
        startSec: 139,
        endSec: 147,
        textEn:
          'In such a case, the mobile version of the website should only display important information that allows the user to navigate through the site easily.',
        translationVi:
          'Trong trường hợp đó, phiên bản di động của trang web chỉ nên hiển thị các thông tin quan trọng giúp người dùng điều hướng dễ dàng.',
        hintKeywords: ['mobile version', 'important information', 'navigate'],
      },
      {
        id: 't2-d6',
        order: 6,
        startSec: 211,
        endSec: 226,
        textEn:
          'Therefore, HCI is a result of continuous testing and refinement of interface designs that can affect the context of use for the users.',
        translationVi:
          'Do đó, HCI là kết quả của quá trình kiểm thử và tinh chỉnh liên tục các thiết kế giao diện có ảnh hưởng đến bối cảnh sử dụng của người dùng.',
        hintKeywords: ['continuous testing', 'refinement', 'context'],
      },
    ],
    mcqs: [
      {
        id: 't2-mcq-1',
        question: 'According to the speaker, the user component may include ______.',
        questionVi: 'Theo diễn giả, thành phần người dùng (the user) có thể bao gồm đối tượng nào?',
        options: [
          { label: 'A', text: 'only professional software engineers' },
          { label: 'B', text: 'one person or a group involved in a shared task' },
          { label: 'C', text: 'automated bots testing a website' },
          { label: 'D', text: 'hardware manufacturers and suppliers' },
        ],
        correctIndex: 1,
        explanationVi:
          'Thành phần người dùng đề cập đến một cá nhân hoặc một nhóm cá nhân cùng tham gia vào một tác vụ chung.',
        evidenceQuote:
          'refers to an individual or a group of individuals that participate in a common task.',
      },
      {
        id: 't2-mcq-2',
        question: 'Why is the interface described as crucial in HCI?',
        questionVi: 'Vì sao giao diện được mô tả là đóng vai trò then chốt trong HCI?',
        options: [
          { label: 'A', text: 'Because it can improve the overall interaction experience' },
          { label: 'B', text: 'Because it eliminates the need for internet access' },
          { label: 'C', text: 'Because it replaces all user cognitive effort' },
          { label: 'D', text: 'Because it reduces manufacturing costs of smartphones' },
        ],
        correctIndex: 0,
        explanationVi:
          'Giao diện đóng vai trò then chốt vì nó có thể cải thiện tổng thể trải nghiệm tương tác của người dùng.',
        evidenceQuote:
          'The interface is a crucial HCI component that can enhance the overall user interaction experience.',
      },
      {
        id: 't2-mcq-3',
        question: 'In the smartphone website example, what should the mobile version do?',
        questionVi: 'Trong ví dụ về trang web trên điện thoại thông minh, phiên bản di động nên làm gì?',
        options: [
          { label: 'A', text: 'Show every detail from the desktop version' },
          { label: 'B', text: 'Disable text resizing to keep a fixed layout' },
          { label: 'C', text: 'Display only the most important information' },
          { label: 'D', text: 'Require users to rotate their phones horizontally' },
        ],
        correctIndex: 2,
        explanationVi:
          'Phiên bản di động chỉ nên hiển thị những thông tin quan trọng kèm cỡ chữ phù hợp để người dùng điều hướng dễ dàng.',
        evidenceQuote:
          'the mobile version of the website should only display important information that allows the user to navigate through the site easily.',
      },
      {
        id: 't2-mcq-4',
        question: 'In the context component, designers are advised to consider ______.',
        questionVi: 'Ở thành phần bối cảnh (context), nhà thiết kế được khuyên nên cân nhắc yếu tố nào?',
        options: [
          { label: 'A', text: 'lighting conditions and network quality' },
          { label: 'B', text: "the price of the user's mobile data plan" },
          { label: 'C', text: "the brand of the user's headphones" },
          { label: 'D', text: 'the battery manufacturing date' },
        ],
        correctIndex: 0,
        explanationVi:
          'Khi thiết kế ứng dụng di động, cần đánh giá hiển thị dưới các điều kiện ánh sáng khác nhau (ngày/đêm) và hiệu năng khi kết nối mạng yếu.',
        evidenceQuote:
          'in different lighting conditions, during day or night, or how it will perform when there is a poor network connection.',
      },
      {
        id: 't2-mcq-5',
        question:
          '[Textbook U2 Dialogue] In a university registration app, why might users hesitate when clicking a "Continue" button?',
        questionVi:
          '[Giáo trình U2] Trong ứng dụng đăng ký đại học, vì sao người dùng do dự khi bấm nút "Continue"?',
        options: [
          {
            label: 'A',
            text: 'Because unclear button labels leave them unsure whether choices are saved or moving to payment',
          },
          { label: 'B', text: 'Because university apps do not allow online payments' },
          { label: 'C', text: 'Because users prefer reading printed manuals first' },
          { label: 'D', text: 'Because clean layouts always prevent usability issues' },
        ],
        correctIndex: 0,
        explanationVi:
          'Theo bài hội thoại Unit 2 giáo trình, nhãn nút không rõ ràng khiến người dùng không biết nút "Continue" là lưu lựa chọn hay chuyển sang bước thanh toán.',
      },
    ],
    transcript: [
      {
        id: 't2-p1',
        speaker: 'Lecturer',
        timestampSec: 0,
        en: 'Track 2: Key Components of HCI. Fundamentally, HCI is made up of four key components. First, the user. The user component refers to an individual or a group of individuals that participate in a common task. HCI studies users’ needs, goals, and interaction patterns. It analyzes various parameters, such as users’ cognitive capabilities, emotions, and experiences to provide them with a seamless experience while interacting with computing systems.',
        vi: 'Track 2: Các thành phần cốt lõi của HCI. Về cơ bản, HCI gồm bốn thành phần chính. Thứ nhất là người dùng (the user). Thành phần người dùng chỉ một cá nhân hoặc một nhóm cá nhân cùng tham gia vào một tác vụ chung. HCI nghiên cứu nhu cầu, mục tiêu và khuôn mẫu tương tác của người dùng. Nó phân tích nhiều tham số như năng lực nhận thức, cảm xúc và trải nghiệm để mang lại trải nghiệm liền mạch khi tương tác với hệ thống máy tính.',
        answerKeywords: ['individual or a group', 'interaction', 'experiences'],
      },
      {
        id: 't2-p2',
        speaker: 'Lecturer',
        timestampSec: 32,
        en: 'Second, the goal-oriented task. A user operates a computer system with an objective or goal in mind. The computer provides a digital representation of objects to accomplish this goal. For example, booking an airline for a destination could be a task for an aviation website. In such goal-oriented scenarios, one should consider the following aspects for a better user experience: One, the complexity of the task that the user intends to accomplish. Two, knowledge and skills necessary to interact with the digital object. And three, time required to carry out the task.',
        vi: 'Thứ hai là tác vụ hướng mục tiêu (the goal-oriented task). Người dùng vận hành máy tính với một mục tiêu trong đầu, và máy tính cung cấp biểu diễn số của các đối tượng để hoàn thành mục tiêu đó. Ví dụ: đặt vé máy bay cho một điểm đến là tác vụ trên trang web hàng không. Trong các kịch bản này, cần xem xét 3 khía cạnh: (1) Độ phức tạp của tác vụ; (2) Kiến thức và kỹ năng cần thiết; và (3) Thời gian cần để thực hiện tác vụ.',
        answerKeywords: ['website', 'time'],
      },
      {
        id: 't2-p3',
        speaker: 'Lecturer',
        timestampSec: 108,
        en: 'Third, the interface. The interface is a crucial HCI component that can enhance the overall user interaction experience. Various interface-related aspects must be considered, such as interaction type, like touch, click, gesture, or voice, screen resolution, display size, or even color contrast. Users can adjust these depending on the user’s needs and requirements. For example, consider a user visiting a website on a smartphone. In such a case, the mobile version of the website should only display important information that allows the user to navigate through the site easily. Moreover, the text size should be appropriately adjusted so that the user is in a position to read it on the mobile device. Such design optimization boosts user experience, as it makes them feel comfortable while accessing the site on a mobile phone.',
        vi: 'Thứ ba là giao diện (the interface). Giao diện là thành phần HCI then chốt giúp nâng cao trải nghiệm tương tác tổng thể. Cần xem xét nhiều khía cạnh như loại tương tác (chạm, nhấp chuột, cử chỉ hoặc giọng nói), độ phân giải, kích thước màn hình, hay độ tương phản màu sắc. Ví dụ, khi người dùng truy cập web trên điện thoại thông minh, phiên bản di động chỉ nên hiển thị các thông tin quan trọng giúp điều hướng dễ dàng, đồng thời cỡ chữ phải được điều chỉnh phù hợp để đọc thoải mái.',
        answerKeywords: ['enhance the overall user interaction experience', 'contrast', 'display important information'],
      },
      {
        id: 't2-p4',
        speaker: 'Lecturer',
        timestampSec: 202,
        en: 'And finally, the context. HCI is not only about providing better communication between users and computers, but also about factoring in the context and environment in which the system is accessed. For example, while designing a smartphone app, designers need to evaluate how the app will visually appear in different lighting conditions, during day or night, or how it will perform when there is a poor network connection. Such aspects can have a significant impact on the end-user experience. Therefore, HCI is a result of continuous testing and refinement of interface designs that can affect the context of use for the users.',
        vi: 'Và cuối cùng là bối cảnh (the context). HCI không chỉ là cải thiện giao tiếp giữa người và máy tính, mà còn phải tính đến bối cảnh và môi trường truy cập hệ thống. Ví dụ, khi thiết kế ứng dụng điện thoại, nhà thiết kế cần đánh giá giao diện hiển thị ra sao trong điều kiện ánh sáng ngày hay đêm, hoặc vận hành thế nào khi kết nối mạng yếu. Vì vậy, HCI là kết quả của việc kiểm thử và tinh chỉnh liên tục các thiết kế giao diện phù hợp với bối cảnh sử dụng.',
        answerKeywords: ['context', 'lighting conditions', 'poor network connection'],
      },
    ],
  },
  {
    id: 'track-3',
    trackNumber: 3,
    unit: 2,
    nodeId: 'listen-u2',
    isLmsFeatured: true,
    audioUrl: '/audio/track3.m4a',
    duration: '03:16',
    title: 'Track 3: Importance of HCI',
    titleVi: 'Tầm quan trọng của HCI trong đời sống & công nghiệp',
    topicTag: 'Unit 2 • HCI Impact',
    summaryVi:
      'Vai trò thiết yếu của HCI trong sinh hoạt hằng ngày (ATM, máy bán hàng tự động), vận hành doanh nghiệp, hệ thống an toàn trọng yếu (kiểm soát không lưu, nhà máy điện), hỗ trợ người khuyết tật và cộng đồng chưa qua đào tạo.',
    noteExercises: [
      {
        id: 't3-note-core',
        badge: 'Track 3 • LMS Core',
        title: 'Importance of HCI (Notes)',
        instructionEn: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        sections: [
          {
            heading: '1. Intuitive Interfaces & Daily Life',
            headingVi: 'Giao diện trực quan & Đời sống hằng ngày',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't3-b1',
                  number: 1,
                  beforeText:
                    'HCI is crucial in designing intuitive interfaces for people with different abilities and',
                  afterText: '.',
                  acceptedAnswers: ['expertise'],
                  displayAnswer: 'expertise',
                  explanationVi:
                    'HCI giúp thiết kế giao diện trực quan cho những người có năng lực và chuyên môn (expertise) khác nhau.',
                  evidenceQuote: 'people with different abilities and expertise usually access.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't3-b2',
                  number: 2,
                  beforeText:
                    'With efficient HCI designs, users need not consider the intricacies and',
                  afterText: 'of using the computing system.',
                  acceptedAnswers: ['complexities'],
                  displayAnswer: 'complexities',
                  explanationVi:
                    'Người dùng không cần bận tâm đến những chi tiết rắc rối và sự phức tạp (complexities) của hệ thống máy tính.',
                  evidenceQuote: 'need not consider the intricacies and complexities of using the computing system.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't3-b3',
                  number: 3,
                  beforeText:
                    'Everyday HCI examples include ATMs, food dispensing machines, and snack',
                  afterText: 'machines.',
                  acceptedAnswers: ['vending'],
                  displayAnswer: 'vending',
                  explanationVi:
                    'Máy bán đồ ăn nhẹ tự động: snack vending machine.',
                  evidenceQuote: 'an ATM, food dispensing machine, or snack vending machine',
                },
              },
            ],
          },
          {
            heading: '2. Industries, Safety Systems & Software Success',
            headingVi: 'Công nghiệp, Hệ thống an toàn & Thành công phần mềm',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't3-b4',
                  number: 4,
                  beforeText:
                    'In industries, efficiently designed systems ensure employees feel',
                  afterText: 'using them for everyday work.',
                  acceptedAnswers: ['comfortable'],
                  displayAnswer: 'comfortable',
                  explanationVi:
                    'Hệ thống thiết kế hiệu quả đảm bảo nhân viên cảm thấy thoải mái (comfortable) trong công việc hằng ngày.',
                  evidenceQuote: 'ensure that employees are comfortable using the systems',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't3-b5',
                  number: 5,
                  beforeText:
                    'In safety-critical systems (ATC, power plants), the system must be accessible to any',
                  afterText: 'individual if the need arises.',
                  acceptedAnswers: ['non-expert', 'nonexpert'],
                  displayAnswer: 'non-expert',
                  explanationVi:
                    'Hệ thống an toàn trọng yếu phải cho phép bất kỳ cá nhân không chuyên (non-expert) nào xử lý được tình huống khẩn cấp khi cần (từ ghép gạch nối tính là 1 từ).',
                  evidenceQuote: 'accessible to any non-expert individual who can handle safety-critical situations',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't3-b6',
                  number: 6,
                  beforeText:
                    'For software development companies, product sales heavily depend on its',
                  afterText: '.',
                  acceptedAnswers: ['usability'],
                  displayAnswer: 'usability',
                  explanationVi:
                    'Doanh số bán phần mềm phụ thuộc trực tiếp vào tính khả dụng (usability) của sản phẩm.',
                  evidenceQuote: "as the product's sales depend on its usability.",
                },
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't3-d1',
        order: 1,
        startSec: 3,
        endSec: 10,
        textEn:
          'HCI is crucial in designing intuitive interfaces that people with different abilities and expertise usually access.',
        translationVi:
          'HCI đóng vai trò then chốt trong việc thiết kế các giao diện trực quan mà những người có khả năng và chuyên môn khác nhau thường xuyên truy cập.',
        hintKeywords: ['intuitive', 'abilities', 'expertise'],
      },
      {
        id: 't3-d2',
        order: 2,
        startSec: 25,
        endSec: 31,
        textEn:
          'User-friendly interfaces ensure that user interactions are clear, precise, and natural.',
        translationVi:
          'Giao diện thân thiện với người dùng đảm bảo các tương tác trở nên rõ ràng, chuẩn xác và tự nhiên.',
        hintKeywords: ['User-friendly', 'precise', 'natural'],
      },
      {
        id: 't3-d3',
        order: 3,
        startSec: 52,
        endSec: 59,
        textEn:
          'When people use an ATM, food dispensing machine, or snack vending machine, they inevitably come in contact with HCI.',
        translationVi:
          'Khi mọi người sử dụng cây ATM, máy phát thức ăn hay máy bán đồ ăn vặt tự động, họ chắc chắn đang tiếp xúc với HCI.',
        hintKeywords: ['dispensing', 'vending', 'inevitably'],
      },
      {
        id: 't3-d4',
        order: 4,
        startSec: 128,
        endSec: 136,
        textEn:
          'HCI is critical for designing safety systems such as those used in air traffic control, ATC, or power plants.',
        translationVi:
          'HCI cực kỳ quan trọng trong thiết kế các hệ thống an toàn như kiểm soát không lưu (ATC) hoặc các nhà máy điện.',
        hintKeywords: ['safety systems', 'air traffic control', 'power plants'],
      },
      {
        id: 't3-d5',
        order: 5,
        startSec: 207,
        endSec: 214,
        textEn:
          'HCI tends to rely on user-centered techniques and methods to make systems usable for people with disabilities.',
        translationVi:
          'HCI dựa trên các kỹ thuật và phương pháp lấy người dùng làm trung tâm nhằm giúp hệ thống dễ sử dụng cho người khuyết tật.',
        hintKeywords: ['user-centered', 'disabilities'],
      },
      {
        id: 't3-d6',
        order: 6,
        startSec: 305,
        endSec: 311,
        textEn:
          'HCI principles also ensure that the systems have obvious interfaces and do not require special training to be used.',
        translationVi:
          'Các nguyên lý HCI cũng đảm bảo hệ thống có giao diện dễ hiểu và không đòi hỏi đào tạo đặc biệt để sử dụng.',
        hintKeywords: ['principles', 'obvious', 'special training'],
      },
    ],
    mcqs: [
      {
        id: 't3-mcq-1',
        question: "How does HCI affect people's everyday lives according to the talk?",
        questionVi: 'Theo bài nghe, HCI ảnh hưởng thế nào đến đời sống hằng ngày của con người?',
        options: [
          { label: 'A', text: 'It appears in many common systems people use every day' },
          { label: 'B', text: 'It is only experienced by people who own personal computers' },
          { label: 'C', text: 'It requires formal training before using public machines' },
          { label: 'D', text: 'It has little impact on routine daily activities' },
        ],
        correctIndex: 0,
        explanationVi:
          'Ngay cả khi không sở hữu điện thoại thông minh hay máy tính, con người vẫn tiếp xúc với HCI hằng ngày qua máy ATM hay máy bán hàng tự động.',
        evidenceQuote:
          'When people use an ATM, food dispensing machine, or snack vending machine, they inevitably come in contact with HCI.',
      },
      {
        id: 't3-mcq-2',
        question: 'What is the significance of HCI in industries?',
        questionVi: 'Tầm quan trọng của HCI trong các ngành công nghiệp là gì?',
        options: [
          { label: 'A', text: 'It replaces all human workers with automated software' },
          { label: 'B', text: 'It requires companies to write longer instruction manuals' },
          { label: 'C', text: 'It helps systems become easier for staff to use' },
          { label: 'D', text: 'It restricts system access to senior IT managers' },
        ],
        correctIndex: 2,
        explanationVi:
          'Nhờ HCI, các hệ thống trong doanh nghiệp trở nên dễ vận hành ngay cả đối với nhân viên chưa qua đào tạo.',
        evidenceQuote: 'With HCI, systems are easy to handle, even for untrained staff.',
      },
      {
        id: 't3-mcq-3',
        question: 'How does HCI support people with disabilities?',
        questionVi: 'HCI hỗ trợ người khuyết tật bằng cách nào?',
        options: [
          { label: 'A', text: 'By requiring them to complete specialized coding courses' },
          { label: 'B', text: 'By relying on user-centered methods to improve usability' },
          { label: 'C', text: 'By separating them from mainstream computing devices' },
          { label: 'D', text: 'By focusing solely on voice-only hardware' },
        ],
        correctIndex: 1,
        explanationVi:
          'HCI áp dụng các kỹ thuật và phương pháp lấy người dùng làm trung tâm (user-centered techniques and methods) để giúp hệ thống khả dụng với người khuyết tật.',
        evidenceQuote:
          'HCI tends to rely on user-centered techniques and methods to make systems usable for people with disabilities.',
      },
      {
        id: 't3-mcq-4',
        question: 'How does HCI help untrained communities?',
        questionVi: 'HCI giúp ích thế nào cho cộng đồng người dùng chưa qua đào tạo?',
        options: [
          { label: 'A', text: 'They benefit from interfaces that are easy and obvious to use' },
          { label: 'B', text: 'They receive printed user manuals for every software update' },
          { label: 'C', text: 'They must attend mandatory technical workshops first' },
          { label: 'D', text: 'They are given simplified hardware with fewer functions' },
        ],
        correctIndex: 0,
        explanationVi:
          'Ngày nay sách hướng dẫn sử dụng rất hiếm; nguyên lý HCI tạo ra giao diện trực quan, rõ ràng giúp người dùng làm quen chỉ trong vài phút mà không cần huấn luyện đặc biệt.',
        evidenceQuote:
          'HCI principles also ensure that the systems have obvious interfaces and do not require special training to be used.',
      },
    ],
    transcript: [
      {
        id: 't3-p1',
        speaker: 'Lecturer',
        timestampSec: 0,
        en: 'Track 3: Importance of HCI. HCI is crucial in designing intuitive interfaces that people with different abilities and expertise usually access. Most importantly, human-computer interaction is helpful for communities lacking knowledge and formal training on interacting with specific computing systems. With efficient HCI designs, users need not consider the intricacies and complexities of using the computing system. User-friendly interfaces ensure that user interactions are clear, precise, and natural.',
        vi: 'Track 3: Tầm quan trọng của HCI. HCI đóng vai trò then chốt trong thiết kế giao diện trực quan cho người dùng có khả năng và trình độ chuyên môn khác nhau. Quan trọng nhất, HCI rất hữu ích cho cộng đồng chưa có kiến thức hay đào tạo bài bản về hệ thống máy tính. Nhờ thiết kế HCI hiệu quả, người dùng không cần bận tâm đến sự phức tạp bên trong hệ thống, đảm bảo tương tác rõ ràng, chính xác và tự nhiên.',
        answerKeywords: ['expertise', 'complexities'],
      },
      {
        id: 't3-p2',
        speaker: 'Lecturer',
        timestampSec: 36,
        en: 'First things first, the importance of HCI in our daily lives. Today, technology has penetrated our routine lives and has impacted our daily activities. To experience HCI technology, one need not own or use a smartphone or computer. When people use an ATM, food dispensing machine, or snack vending machine, they inevitably come in contact with HCI. This is because HCI plays a vital role in designing the interfaces of such systems that make them usable and efficient.',
        vi: 'Trước hết là tầm quan trọng của HCI trong đời sống hằng ngày. Ngày nay công nghệ đã thâm nhập sâu vào sinh hoạt thường nhật. Để trải nghiệm HCI, một người thậm chí không cần sở hữu điện thoại thông minh hay máy tính: khi dùng cây ATM, máy phát thức ăn hay máy bán hàng tự động, họ đều tiếp xúc với HCI vì HCI thiết kế giao diện giúp các máy này dễ dùng và hiệu quả.',
        answerKeywords: ['ATM', 'vending'],
      },
      {
        id: 't3-p3',
        speaker: 'Lecturer',
        timestampSec: 107,
        en: 'Next, the significance of HCI in industries. Industries that use computing technology for day-to-day activities tend to consider HCI a necessary business driving force. Efficiently designed systems ensure that employees are comfortable using the systems for their everyday work. With HCI, systems are easy to handle, even for untrained staff. HCI is critical for designing safety systems such as those used in air traffic control, ATC, or power plants. The aim of HCI, in such cases, is to make sure that the system is accessible to any non-expert individual who can handle safety-critical situations if the need arises.',
        vi: 'Tiếp theo là ý nghĩa của HCI trong các ngành công nghiệp. Các doanh nghiệp ứng dụng công nghệ máy tính xem HCI là động lực kinh doanh thiết yếu. Hệ thống thiết kế hiệu quả giúp nhân viên thoải mái sử dụng hằng ngày và dễ thao tác ngay cả với nhân sự chưa qua đào tạo. HCI cũng đặc biệt quan trọng trong hệ thống an toàn như kiểm soát không lưu (ATC) hoặc nhà máy điện, đảm bảo ngay cả người không chuyên cũng có thể xử lý tình huống khẩn cấp khi cần.',
        answerKeywords: ['comfortable', 'easy to handle', 'non-expert'],
      },
      {
        id: 't3-p4',
        speaker: 'Lecturer',
        timestampSec: 146,
        en: 'HCI is also accessible to the disabled. The primary objective of HCI is to design systems that make them accessible, usable, efficient, and safe for anyone and everyone. It also encompasses people with disabilities. HCI tends to rely on user-centered techniques and methods to make systems usable for people with disabilities. An integral part of software success is another benefit of HCI. Since the product is finally consumed by the end user, following HCI methods is crucial as the product’s sales depend on its usability.',
        vi: 'HCI cũng mở rộng khả năng tiếp cận cho người khuyết tật thông qua các kỹ thuật lấy người dùng làm trung tâm để tạo hệ thống an toàn, khả dụng cho mọi người. Một lợi ích khác của HCI là đóng góp trực tiếp vào thành công của phần mềm: vì sản phẩm cuối cùng phục vụ người dùng cuối, doanh số bán sản phẩm phụ thuộc mật thiết vào tính khả dụng của nó.',
        answerKeywords: ['user-centered techniques', 'usability'],
      },
      {
        id: 't3-p5',
        speaker: 'Lecturer',
        timestampSec: 238,
        en: 'Last but not least, HCI is useful for untrained communities. Today, user manuals for general computer systems are a rarity. In general, users expect the systems to be user-friendly and enable them to access the system within a few minutes of interacting with it. HCI principles also ensure that the systems have obvious interfaces and do not require special training to be used. Hence, HCI makes computing systems suitable for an untrained community.',
        vi: 'Cuối cùng nhưng không kém phần quan trọng, HCI hữu ích cho cộng đồng chưa qua đào tạo. Ngày nay sách hướng dẫn sử dụng hệ thống máy tính rất hiếm gặp; người dùng kỳ vọng có thể làm chủ hệ thống chỉ sau vài phút tương tác. Các nguyên lý HCI đảm bảo giao diện hiển nhiên, rõ ràng và không cần huấn luyện đặc biệt.',
        answerKeywords: ['obvious interfaces', 'untrained'],
      },
    ],
  },
];
