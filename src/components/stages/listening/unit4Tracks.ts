import type { ListeningTrack } from './types';

export const UNIT4_LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'track-4',
    trackNumber: 4,
    unit: 4,
    nodeId: 'listen-u4',
    isLmsFeatured: true,
    audioUrl: '/audio/track4.m4a',
    duration: '02:21',
    title: 'Track 4: What is Modern Architecture?',
    titleVi: 'Kiến trúc Hiện đại (Modern Architecture) là gì?',
    topicTag: 'Unit 4 • Modern Architecture',
    summaryVi:
      'Định nghĩa kiến trúc hiện đại, sự khác biệt với phong cách cổ điển cầu kỳ (Victorian, Gothic Revival), các nhánh giai đoạn 1930–1970 và 7 đặc trưng thiết kế cốt lõi (đường nét tối giản, mái đua rộng, tường kính, mặt bằng mở, vật liệu và bố cục bất đối xứng).',
    noteExercises: [
      {
        id: 't4-note-core',
        badge: 'Track 4 • LMS Core',
        title: 'What is Modern Architecture? (Notes)',
        instructionEn: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        sections: [
          {
            heading: '1. Overview & Historical Styles (1930–1970)',
            headingVi: 'Tổng quan & Các nhánh phong cách 1930–1970',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't4-b1',
                  number: 1,
                  beforeText:
                    'Modern architecture emphasizes function and a streamlined form over',
                  afterText: '.',
                  acceptedAnswers: ['ornamentation'],
                  displayAnswer: 'ornamentation',
                  explanationVi:
                    'Kiến trúc hiện đại đề cao công năng và hình khối tinh gọn hơn là chi tiết trang trí (ornamentation).',
                  evidenceQuote: 'emphasizes function and a streamlined form over ornamentation.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-b2',
                  number: 2,
                  beforeText: 'It is a departure from older, more',
                  afterText: 'and decorated homes such as Victorian or Gothic Revival.',
                  acceptedAnswers: ['elaborate'],
                  displayAnswer: 'elaborate',
                  explanationVi:
                    'Khác biệt với những ngôi nhà cầu kỳ, trau chuốt (elaborate) như phong cách Queen Anne, Victorian hay Gothic Revival.',
                  evidenceQuote: 'departure from more elaborate and decorated homes',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-b3',
                  number: 3,
                  beforeText:
                    'US styles from 1930 to 1970 include Expressionist,',
                  afterText: ', and Mid-Century Modern.',
                  acceptedAnswers: ['constructivist'],
                  displayAnswer: 'Constructivist',
                  explanationVi:
                    'Ba phân nhóm kiến trúc hiện đại tại Mỹ (1930–1970) được nhắc đến: Expressionist, Constructivist (Kiến tạo) và Mid-Century Modern.',
                  evidenceQuote: 'categories like Expressionist, Constructivist, and mid-century modern',
                },
              },
            ],
          },
          {
            heading: '2. Key Defining Characteristics',
            headingVi: 'Các đặc trưng nhận diện cốt lõi',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't4-b4',
                  number: 4,
                  beforeText: 'A common visual feature is the use of sharp, clean',
                  afterText: 'with a smooth texture.',
                  acceptedAnswers: ['lines'],
                  displayAnswer: 'lines',
                  explanationVi:
                    'Đặc trưng thị giác phổ biến của kiến trúc hiện đại là những đường nét sắc sảo, tinh gọn (sharp, clean lines).',
                  evidenceQuote: 'Modern architecture usually involves sharp, clean lines.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-b5',
                  number: 5,
                  beforeText:
                    'Alongside steel, concrete, and glass, conventional materials like brick, stone, and',
                  afterText: 'were used to show natural beauty.',
                  acceptedAnswers: ['wood'],
                  displayAnswer: 'wood',
                  explanationVi:
                    'Vật liệu truyền thống như gỗ (wood), gạch (brick) và đá (stone) được sử dụng mộc mạc để tôn vẻ đẹp tự nhiên.',
                  evidenceQuote: 'conventional building materials like wood, brick, and stone',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-b6',
                  number: 6,
                  beforeText: 'Architects considered how buildings relate to the natural',
                  afterText: 'surrounding them.',
                  acceptedAnswers: ['landscapes', 'landscape', 'environment'],
                  displayAnswer: 'landscapes',
                  explanationVi:
                    'Chú trọng mối liên hệ hài hòa giữa công trình với cảnh quan thiên nhiên xung quanh (natural landscapes).',
                  evidenceQuote: 'how buildings would relate to the natural landscapes surrounding them.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-b7',
                  number: 7,
                  beforeText: 'Modern architects experimented with large, smooth shapes and',
                  afterText: 'compositions without extra decoration.',
                  acceptedAnswers: ['asymmetrical'],
                  displayAnswer: 'asymmetrical',
                  explanationVi:
                    'Thử nghiệm các mảng khối lớn mượt mà và bố cục bất đối xứng (asymmetrical compositions).',
                  evidenceQuote: 'large, smooth shapes and asymmetrical compositions',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't4-note-lms-belonging',
        badge: 'LMS Extra • Unit 4',
        title: 'When a Building Belongs to Its Place',
        instructionEn:
          'Listen to the LMS Unit 4 passage and complete each gap. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'A building earns its place in a city slowly. Its adaptability matters as much as its appearance, especially when the surrounding neighborhood keeps changing. At the earliest stage, building orientation and climate-responsive design can determine whether rooms remain comfortable without depending entirely on machines. Yet practical decisions also carry cultural meaning. In one project, arches and columns might recall a familiar courtyard; in another, angular walls and an asymmetrical entrance might express a more contemporary attitude. Neither approach automatically creates a sense of belonging. That comes from understanding cultural identity, listening to cultural memory, and treating inherited cultural styles as living traditions. Good craftsmanship makes that understanding visible. You notice it in carefully fitted timber, in restrained decorative details, or in an architectural feature that feels familiar without copying the past. Even a curved, sail-like form can belong if its curved surfaces respond thoughtfully to the landscape. The challenge for contemporary architecture is to give such creative shapes a purpose. Data-driven design can support that process, while careful cost estimation keeps ambition realistic. What remains may be surprisingly quiet: clean lines, useful rooms, and a building that feels at home.',
        bilingualMiniTranscript: [
          {
            en: 'A building earns its place in a city slowly. At the earliest stage, building orientation and climate-responsive design can determine whether rooms remain comfortable without depending entirely on machines. In one project, arches and columns might recall a familiar courtyard; in another, angular walls and an asymmetrical entrance might express a more contemporary attitude.',
            vi: 'Một công trình khẳng định vị trí trong thành phố một cách chậm rãi. Ngay từ giai đoạn đầu, hướng công trình và thiết kế thích ứng khí hậu quyết định sự thông thoáng tự nhiên. Ở dự án này, mái vòm và cột gợi nhớ sân trong quen thuộc; ở dự án khác, tường góc cạnh và lối vào bất đối xứng thể hiện thái độ đương đại hơn.',
          },
          {
            en: 'A sense of belonging comes from understanding cultural identity and good craftsmanship, visible in restrained decorative details or an architectural feature. Even a curved, sail-like form can belong. Data-driven design supports creative contemporary architecture, while careful cost estimation keeps ambition realistic—leaving clean lines, useful rooms, and a building that feels at home.',
            vi: 'Cảm giác thuộc về nơi chốn đến từ việc thấu hiểu bản sắc văn hóa và tay nghề chế tác khéo léo qua các chi tiết trang trí tiết chế. Ngay cả hình khối cong dạng cánh buồm cũng có thể hài hòa với cảnh quan. Thiết kế dựa trên dữ liệu hỗ trợ kiến trúc đương đại, còn dự toán chi phí cẩn thận giữ tham vọng thực tế—để lại những đường nét tinh gọn và không gian gần gũi.',
          },
        ],
        sections: [
          {
            heading: 'LMS Review [Unit 4]: When a Building Belongs to Its Place',
            headingVi: 'Khi một công trình thuộc về nơi nó đứng',
            items: [
              {
                type: 'multi-blank',
                segments: [
                  { kind: 'text', text: 'At the earliest stage, building ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-1',
                      number: 1,
                      beforeText: 'building',
                      afterText: 'and climate-responsive',
                      acceptedAnswers: ['orientation'],
                      displayAnswer: 'orientation',
                      explanationVi: 'building orientation: hướng công trình.',
                    },
                  },
                  { kind: 'text', text: ' and climate-' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-2',
                      number: 2,
                      beforeText: 'climate-',
                      afterText: 'design',
                      acceptedAnswers: ['responsive'],
                      displayAnswer: 'responsive',
                      explanationVi: 'climate-responsive design: thiết kế thích ứng khí hậu.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' design keep rooms comfortable. In one project, ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-3',
                      number: 3,
                      beforeText: 'In one project,',
                      afterText: 'and columns',
                      acceptedAnswers: ['arches', 'arcades'],
                      displayAnswer: 'arches',
                      explanationVi: 'arches / arcades and columns: mái vòm và hàng cột.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' and columns recall a courtyard; in another, angular walls and an ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-4',
                      number: 4,
                      beforeText: 'and an',
                      afterText: 'entrance',
                      acceptedAnswers: ['asymmetrical', 'understated'],
                      displayAnswer: 'asymmetrical',
                      explanationVi: 'asymmetrical entrance: lối vào bất đối xứng (theo đề LMS).',
                    },
                  },
                  { kind: 'text', text: ' entrance express a contemporary attitude.' },
                ],
              },
              {
                type: 'multi-blank',
                segments: [
                  {
                    kind: 'text',
                    text: 'Belonging comes from understanding cultural ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-5',
                      number: 5,
                      beforeText: 'cultural',
                      afterText: ', and good',
                      acceptedAnswers: ['identity'],
                      displayAnswer: 'identity',
                      explanationVi: 'cultural identity: bản sắc văn hóa.',
                    },
                  },
                  { kind: 'text', text: ', and good ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-6',
                      number: 6,
                      beforeText: 'Good',
                      afterText: 'makes that visible',
                      acceptedAnswers: ['craftsmanship'],
                      displayAnswer: 'craftsmanship',
                      explanationVi: 'good craftsmanship: tay nghề chế tác tinh xảo.',
                    },
                  },
                  { kind: 'text', text: ' visible in restrained ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-7',
                      number: 7,
                      beforeText: 'restrained',
                      afterText: 'details.',
                      acceptedAnswers: ['decorative'],
                      displayAnswer: 'decorative',
                      explanationVi: 'decorative details: các chi tiết trang trí tiết chế.',
                    },
                  },
                  { kind: 'text', text: ' details. Finally, ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-8',
                      number: 8,
                      beforeText: 'Finally,',
                      afterText: 'design supports creative shapes,',
                      acceptedAnswers: ['data-driven', 'parametric'],
                      displayAnswer: 'data-driven',
                      explanationVi: 'data-driven design: thiết kế dựa trên dữ liệu (trên LMS UEH).',
                    },
                  },
                  { kind: 'text', text: ' design supports creative shapes, careful cost ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-9',
                      number: 9,
                      beforeText: 'careful cost',
                      afterText: 'keeps ambition realistic,',
                      acceptedAnswers: ['estimation', 'control'],
                      displayAnswer: 'estimation',
                      explanationVi: 'cost estimation: dự toán chi phí.',
                    },
                  },
                  { kind: 'text', text: ' keeps ambition realistic, leaving clean ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't4-lms-10',
                      number: 10,
                      beforeText: 'clean',
                      afterText: 'and useful rooms.',
                      acceptedAnswers: ['lines'],
                      displayAnswer: 'lines',
                      explanationVi: 'clean lines: đường nét tinh gọn.',
                    },
                  },
                  { kind: 'text', text: ' and useful rooms.' },
                ],
              },
            ],
          },
        ],
      },
      {
        id: 't4-note-textbook-ai',
        badge: 'Textbook U4 • 3rd Ed.',
        title: 'AI in Sustainable Architecture',
        instructionEn:
          'Listen to the Unit 4 Textbook talk and complete the notes. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'AI can help architecture become more sustainable and data-driven. Today, buildings must respond to climate change, energy saving, material efficiency, and environmental protection. AI can analyze many types of data, such as sunlight, wind, temperature, energy use, site conditions, and user behavior. This helps architects understand how a building will perform before it is built. For example, AI can suggest the best building orientation to receive natural light and reduce heat gain. It can also help decide window sizes, shading systems, facade materials, and ventilation strategies. By testing many design options, AI can help architects reduce energy consumption and improve indoor comfort. This is very useful for green buildings and climate-responsive design. AI can also support cost estimation and material optimization. It can compare different construction methods, predict material quantities, and reduce waste. In urban design, AI can analyze traffic, population density, public spaces, and environmental data to support smarter city planning.',
        bilingualMiniTranscript: [
          {
            en: 'AI can help architecture become more sustainable and data-driven. Today, buildings must respond to climate change, energy saving, material efficiency, and environmental protection. AI can analyze sunlight, wind, temperature, site conditions, and user behavior.',
            vi: 'AI giúp kiến trúc trở nên bền vững và dựa trên dữ liệu hơn. Ngày nay công trình phải thích ứng với biến đổi khí hậu, tiết kiệm năng lượng, hiệu quả vật liệu và bảo vệ môi trường. AI phân tích ánh nắng, gió, nhiệt độ, điều kiện khu đất và hành vi người dùng.',
          },
          {
            en: 'AI can suggest the best building orientation, ventilation strategies, reduce energy consumption, and support climate-responsive design, cost estimation, material optimization, waste reduction, and smarter city planning.',
            vi: 'AI đề xuất hướng nhà tối ưu, chiến lược thông gió, giảm tiêu thụ năng lượng, hỗ trợ thiết kế thích ứng khí hậu, dự toán chi phí, tối ưu vật liệu, giảm rác thải và quy hoạch đô thị thông minh.',
          },
        ],
        sections: [
          {
            heading: 'Textbook Unit 4 (p.49): AI for Sustainable & Data-Driven Architecture',
            headingVi: 'Ứng dụng AI trong kiến trúc bền vững',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-1',
                  number: 1,
                  beforeText: 'AI helps architecture become more sustainable and',
                  afterText: '.',
                  acceptedAnswers: ['data-driven'],
                  displayAnswer: 'data-driven',
                  explanationVi: 'sustainable and data-driven (bền vững và dựa trên dữ liệu).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-2',
                  number: 2,
                  beforeText:
                    'Buildings need to respond to climate change, energy saving, and environmental',
                  afterText: '.',
                  acceptedAnswers: ['protection'],
                  displayAnswer: 'protection',
                  explanationVi: 'environmental protection (bảo vệ môi trường).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-3',
                  number: 3,
                  beforeText: 'AI analyzes sunlight, wind, site conditions, and user',
                  afterText: '.',
                  acceptedAnswers: ['behavior', 'behaviour'],
                  displayAnswer: 'behavior',
                  explanationVi: 'user behavior (hành vi người sử dụng).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-4',
                  number: 4,
                  beforeText:
                    'AI can suggest the best building',
                  afterText: 'to receive natural light and reduce heat gain.',
                  acceptedAnswers: ['orientation'],
                  displayAnswer: 'orientation',
                  explanationVi: 'building orientation (hướng công trình).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-5',
                  number: 5,
                  beforeText:
                    'Testing options helps reduce energy',
                  afterText: 'and improve indoor comfort.',
                  acceptedAnswers: ['consumption'],
                  displayAnswer: 'consumption',
                  explanationVi: 'reduce energy consumption (giảm mức tiêu thụ năng lượng).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't4-tb-6',
                  number: 6,
                  beforeText:
                    'AI supports cost estimation, material',
                  afterText: ', and construction waste reduction.',
                  acceptedAnswers: ['optimization', 'optimisation'],
                  displayAnswer: 'optimization',
                  explanationVi: 'material optimization (tối ưu hóa vật liệu xây dựng).',
                },
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't4-d1',
        order: 1,
        startSec: 4,
        endSec: 11,
        textEn:
          'Modern architecture is a style of building that emphasizes function and a streamlined form over ornamentation.',
        translationVi:
          'Kiến trúc hiện đại là phong cách xây dựng nhấn mạnh vào công năng và hình khối tinh gọn hơn là chi tiết trang trí.',
        hintKeywords: ['emphasizes', 'streamlined', 'ornamentation'],
      },
      {
        id: 't4-d2',
        order: 2,
        startSec: 20,
        endSec: 24,
        textEn: 'Modern architecture usually involves sharp, clean lines.',
        translationVi: 'Kiến trúc hiện đại thường sử dụng các đường nét sắc sảo, tinh gọn.',
        hintKeywords: ['sharp', 'clean lines'],
      },
      {
        id: 't4-d3',
        order: 3,
        startSec: 67,
        endSec: 73,
        textEn:
          'Several modern homes emphasize low, horizontal structures with large roof overhangs.',
        translationVi:
          'Nhiều ngôi nhà hiện đại nhấn mạnh cấu trúc thấp, trải ngang với phần mái đua rộng.',
        hintKeywords: ['horizontal', 'structures', 'overhangs'],
      },
      {
        id: 't4-d4',
        order: 4,
        startSec: 77,
        endSec: 84,
        textEn:
          'You will find a very generous use of glass, which allows a significant amount of natural light into the interior.',
        translationVi:
          'Bạn sẽ bắt gặp việc sử dụng kính rất rộng rãi, cho phép một lượng lớn ánh sáng tự nhiên tràn vào không gian nội thất.',
        hintKeywords: ['generous', 'natural light', 'interior'],
      },
      {
        id: 't4-d5',
        order: 5,
        startSec: 110,
        endSec: 118,
        textEn:
          'More conventional building materials like wood, brick, and stone were used in more straightforward ways to show off their natural beauty.',
        translationVi:
          'Các vật liệu xây dựng truyền thống như gỗ, gạch và đá được dùng theo cách mộc mạc hơn để tôn lên vẻ đẹp tự nhiên của chúng.',
        hintKeywords: ['conventional', 'straightforward', 'natural beauty'],
      },
      {
        id: 't4-d6',
        order: 6,
        startSec: 132,
        endSec: 141,
        textEn:
          'Modern architects played around with large, smooth shapes and asymmetrical compositions that were cleanly planned and lacked any additional decoration.',
        translationVi:
          'Các kiến trúc sư hiện đại thử nghiệm những hình khối lớn mượt mà và bố cục bất đối xứng được quy hoạch gọn gàng, không có trang trí rườm rà.',
        hintKeywords: ['asymmetrical', 'compositions', 'decoration'],
      },
    ],
    mcqs: [
      {
        id: 't4-mcq-1',
        question: 'What is said about roof design in many modern homes?',
        questionVi: 'Bài nghe nói gì về thiết kế mái trong nhiều ngôi nhà hiện đại?',
        options: [
          { label: 'A', text: 'Roofs are steeply pitched with Gothic towers' },
          { label: 'B', text: 'Roofs are covered in heavy Victorian ornaments' },
          { label: 'C', text: 'Roofs often extend broadly over low, horizontal structures' },
          { label: 'D', text: 'Roofs are completely replaced by open courtyards' },
        ],
        correctIndex: 2,
        explanationVi:
          'Nhiều ngôi nhà hiện đại có cấu trúc thấp nằm ngang đi kèm phần mái đua vươn rộng (large/broad roof overhangs).',
        evidenceQuote:
          'Several modern homes emphasize low, horizontal structures with large roof overhangs.',
      },
      {
        id: 't4-mcq-2',
        question: 'Why is glass used extensively in modern architecture?',
        questionVi: 'Vì sao kính được sử dụng rộng rãi trong kiến trúc hiện đại?',
        options: [
          { label: 'A', text: 'To block sunlight from heating the rooms' },
          { label: 'B', text: 'To allow a significant amount of natural light into the interior' },
          { label: 'C', text: 'To imitate Gothic Revival stained-glass windows' },
          { label: 'D', text: 'To eliminate the need for steel and concrete' },
        ],
        correctIndex: 1,
        explanationVi:
          'Tường kính và cửa sổ lớn giúp đón lượng lớn ánh sáng tự nhiên tràn vào không gian bên trong.',
        evidenceQuote:
          'generous use of glass, which allows a significant amount of natural light into the interior.',
      },
      {
        id: 't4-mcq-3',
        question: 'What is suggested about open floorplans in modern architecture?',
        questionVi: 'Điều gì được nêu về sơ đồ mặt bằng mở (open floorplans) trong kiến trúc hiện đại?',
        options: [
          { label: 'A', text: 'They allow dining and living spaces to flow into and connect with each other' },
          { label: 'B', text: 'They divide every room with thick brick partitions' },
          { label: 'C', text: 'They are only used in industrial factories' },
          { label: 'D', text: 'They reduce the amount of usable living area' },
        ],
        correctIndex: 0,
        explanationVi:
          'Mặt bằng mở rộng rãi giúp không gian phòng ăn và phòng khách kết nối liền mạch với nhau (flowed into one another).',
        evidenceQuote:
          'spacious floor plans with dining and living spaces that flowed into one another.',
      },
      {
        id: 't4-mcq-4',
        question:
          '[Textbook U4] How is beauty usually achieved in modern architecture compared with historical styles?',
        questionVi:
          '[Giáo trình U4] Vẻ đẹp trong kiến trúc hiện đại thường đạt được qua yếu tố nào so với phong cách cổ điển?',
        options: [
          { label: 'A', text: 'Through structure, proportion, light, and honest use of materials' },
          { label: 'B', text: 'Through heavy carved ornaments and historical symbols' },
          { label: 'C', text: 'Through copying Queen Anne and Victorian facades' },
          { label: 'D', text: 'Through hiding concrete and steel behind wallpaper' },
        ],
        correctIndex: 0,
        explanationVi:
          'Trong kiến trúc hiện đại, vẻ đẹp toát ra từ cấu trúc (structure), tỷ lệ (proportion), ánh sáng (light) và sự trung thực của vật liệu thay vì hoa văn trang trí.',
      },
    ],
    transcript: [
      {
        id: 't4-p1',
        speaker: 'Narrator',
        timestampSec: 0,
        en: 'Track 4: What is Modern Architecture? Modern architecture is a style of building that emphasizes function and a streamlined form over ornamentation. This design aesthetic is a departure from more elaborate and decorated homes like Queen Anne, Victorian, or Gothic Revival styles. Modern architecture usually involves sharp, clean lines. There are several styles of modern architecture in the United States alone. From 1930 through 1970, there are categories like Expressionist, Constructivist, and Mid-Century Modern, to name a few.',
        vi: 'Track 4: Kiến trúc Hiện đại là gì? Kiến trúc hiện đại là phong cách xây dựng đề cao công năng và hình khối tinh gọn hơn là chi tiết trang trí. Thẩm mỹ thiết kế này tách biệt khỏi những ngôi nhà cầu kỳ, nhiều hoa văn như phong cách Queen Anne, Victorian hay Phục hưng Gothic. Kiến trúc hiện đại thường mang những đường nét sắc sảo, gọn gàng. Chỉ tính riêng tại Mỹ giai đoạn 1930–1970 đã có nhiều nhánh như Biểu hiện (Expressionist), Kiến tạo (Constructivist) và Hiện đại giữa thế kỷ (Mid-Century Modern).',
        answerKeywords: ['ornamentation', 'elaborate', 'lines', 'Constructivist'],
      },
      {
        id: 't4-p2',
        speaker: 'Narrator',
        timestampSec: 39,
        en: 'What are the characteristics of modern architecture? Since there are so many styles of modern architecture, there are several defining characteristics. One: clean, minimal lines. These lines lack additional ornamentation and are generally a consistent, smooth texture. Two: broad roof overhangs. Several modern homes emphasize low, horizontal structures with large roof overhangs. Three: walls of glass and large windows. You will find a very generous use of glass, which allows a significant amount of natural light into the interior.',
        vi: 'Các đặc trưng của kiến trúc hiện đại là gì? Có nhiều đặc điểm nhận diện cốt lõi: (1) Đường nét tối giản, gọn gàng, không trang trí rườm rà và bề mặt phẳng mịn đồng nhất. (2) Mái đua rộng: nhiều ngôi nhà hiện đại nhấn mạnh khối nhà thấp nằm ngang với phần mái nhô rộng. (3) Tường kính và cửa sổ lớn: sử dụng kính hào phóng giúp đón lượng lớn ánh sáng tự nhiên vào nội thất.',
        answerKeywords: ['large roof overhangs', 'natural light'],
      },
      {
        id: 't4-p3',
        speaker: 'Narrator',
        timestampSec: 84,
        en: 'Four: open and well-defined floor plans. Architects sought to include large, spacious floor plans with dining and living spaces that flowed into one another. Five: modern and traditional building materials. Some common materials in modern homes include steel, concrete block, iron, and glass. More conventional building materials like wood, brick, and stone were used in more straightforward ways to show off their natural beauty. Six: a relationship to the outside environment. A lot of thought went into building sites and how buildings would relate to the natural landscapes surrounding them. And finally, asymmetrical designs. Modern architects played around with large, smooth shapes and asymmetrical compositions that were cleanly planned and lacked any additional decoration.',
        vi: '(4) Mặt bằng mở và mạch lạc: không gian phòng ăn và phòng khách nối liền tự nhiên với nhau. (5) Kết hợp vật liệu hiện đại và truyền thống: ngoài thép, bê tông, sắt và kính, các vật liệu quen thuộc như gỗ, gạch và đá được xử lý mộc mạc để tôn vẻ đẹp tự nhiên. (6) Mối giao hòa với môi trường bên ngoài: chú trọng cách công trình gắn kết với cảnh quan thiên nhiên xung quanh. Và cuối cùng là thiết kế bất đối xứng với các hình khối lớn mượt mà, tối giản.',
        answerKeywords: ['flowed into one another', 'wood', 'brick', 'stone', 'landscapes', 'asymmetrical'],
      },
    ],
  },
  {
    id: 'track-5',
    trackNumber: 5,
    unit: 4,
    nodeId: 'listen-u4',
    isLmsFeatured: true,
    audioUrl: '/audio/track5.m4a',
    duration: '02:09',
    title: 'Track 5: Modern vs. Contemporary Architecture',
    titleVi: 'Kiến trúc Hiện đại và Kiến trúc Đương đại có giống nhau?',
    topicTag: 'Unit 4 • Modern vs. Contemporary',
    summaryVi:
      'Phân biệt rõ phong trào Kiến trúc Hiện đại mang tính lịch sử (cuối thế kỷ 19 đến cuối thập niên 1970, "form follows function") với Kiến trúc Đương đại (từ cuối 1970s/đầu 1980s đến nay — đa dạng, linh hoạt, đề cao cá nhân hóa và tính bền vững).',
    noteExercises: [
      {
        id: 't5-note-core',
        badge: 'Track 5 • LMS Core',
        title: 'Modern vs. Contemporary Architecture (Notes)',
        instructionEn:
          'Complete the notes below. Write ONE WORD AND/OR A NUMBER for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_OR_NUMBER',
        maxWords: 1,
        sections: [
          {
            heading: '1. Historical Timeline & Core Philosophy',
            headingVi: 'Mốc lịch sử & Triết lý cốt lõi',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't5-b1',
                  number: 1,
                  beforeText:
                    'Modern architecture developed around 1890 / early',
                  afterText: 'and was strongly influenced by modernism.',
                  acceptedAnswers: ['1900s', 'modernism'],
                  displayAnswer: '1900s',
                  explanationVi:
                    'Kiến trúc hiện đại hình thành từ cuối thế kỷ 19 (khoảng 1890) bước sang đầu những năm 1900 (early 1900s).',
                  evidenceQuote: 'developed from the late 19th century, around 1890',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't5-b2',
                  number: 2,
                  beforeText: 'It was strongly influenced by an art movement called',
                  afterText: '.',
                  acceptedAnswers: ['modernism'],
                  displayAnswer: 'modernism',
                  explanationVi:
                    'Chịu ảnh hưởng mạnh mẽ từ trào lưu Chủ nghĩa hiện đại (modernism).',
                  evidenceQuote: 'strongly influenced by modernism',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't5-b3',
                  number: 3,
                  beforeText: 'The modern movement lasted until the late',
                  afterText: '.',
                  acceptedAnswers: ['1970s'],
                  displayAnswer: '1970s',
                  explanationVi:
                    'Phong trào kiến trúc hiện đại kéo dài đến cuối thập niên 1970 (late 1970s).',
                  evidenceQuote: 'and lasted until the late 1970s.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't5-b4',
                  number: 4,
                  beforeText: 'Core design principle of modern architecture: form follows',
                  afterText: '.',
                  acceptedAnswers: ['function'],
                  displayAnswer: 'function',
                  explanationVi:
                    'Nguyên lý kinh điển: Hình thức đi sau / phục vụ công năng (form follows function).',
                  evidenceQuote: 'a focus on functionality: form follows function.',
                },
              },
            ],
          },
          {
            heading: '2. Contemporary Architecture & Home Comparison',
            headingVi: 'Kiến trúc Đương đại & So sánh nhà ở',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't5-b5',
                  number: 5,
                  beforeText:
                    'Contemporary architecture reflects present trends and is highly',
                  afterText: 'in form, materials, and design solutions.',
                  acceptedAnswers: ['diverse'],
                  displayAnswer: 'diverse',
                  explanationVi:
                    'Kiến trúc đương đại rất đa dạng (diverse) về hình khối, vật liệu và giải pháp thiết kế.',
                  evidenceQuote: 'It is highly diverse in form, materials, and design solutions.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't5-b6',
                  number: 6,
                  beforeText:
                    'Modern architecture eliminated unnecessary',
                  afterText: 'and partitions.',
                  acceptedAnswers: ['ornamentation'],
                  displayAnswer: 'ornamentation',
                  explanationVi:
                    'Loại bỏ các chi tiết trang trí không cần thiết (unnecessary ornamentation).',
                  evidenceQuote: 'the elimination of unnecessary ornamentation',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't5-b7',
                  number: 7,
                  beforeText:
                    'Modern homes were sometimes criticized as cold or impersonal due to industrial',
                  afterText: 'and extreme simplicity.',
                  acceptedAnswers: ['materials'],
                  displayAnswer: 'materials',
                  explanationVi:
                    'Đôi khi bị phê bình là lạnh lẽo, thiếu cá tính do lạm dụng vật liệu công nghiệp (industrial materials).',
                  evidenceQuote: 'due to industrial materials and extreme simplicity.',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't5-note-lms-brief',
        badge: 'LMS Extra • Unit 4',
        title: 'Modern & Contemporary in Brief + Outline',
        instructionEn:
          'Complete the LMS summary gaps below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'Modern and contemporary architecture in brief: modern architecture, think of it as a specific historical style, not just new. Modern architecture, think mid-20th century, emphasizes clean lines, functionality, and minimal decoration. It often features rectangular shapes, open floor plans, large windows, and natural materials like wood. Contemporary architecture describes what is happening right now in design, constantly changing. Contemporary architecture incorporates a wider range of influences, including both modern elements and curves, unusual features, and a focus on individuality. Sustainability is also a major focus. Key characteristics: modern architecture, look for clean lines, right angles, or rectilinear shapes, minimal decoration, low-profile buildings, open floor plans, and expansive windows. White exteriors and natural materials are also common. Contemporary architecture, expect a mix of styles with both curves and angles. The overall structure might be less rigid, and asymmetry is often used for a unique look. Contemporary buildings use a wider variety of materials and prioritize both nature and sustainability.',
        bilingualMiniTranscript: [
          {
            en: 'Modern architecture (mid-20th century) emphasizes clean lines, functionality, minimal decoration, rectangular or rectilinear shapes, expansive windows, and white exteriors.',
            vi: 'Kiến trúc hiện đại (giữa thế kỷ 20) nhấn mạnh đường nét gọn gàng, tính công năng, trang trí tối giản, hình khối chữ nhật/đường thẳng, cửa sổ rộng mở và ngoại thất màu trắng.',
          },
          {
            en: 'Contemporary architecture incorporates modern elements and curves, focuses on individuality, is less rigid, uses asymmetry for a unique look, and prioritizes nature and sustainability.',
            vi: 'Kiến trúc đương đại kết hợp yếu tố hiện đại lẫn đường cong, đề cao cá tính riêng, cấu trúc bớt cứng nhắc, ứng dụng sự bất đối xứng và ưu tiên thiên nhiên cùng tính bền vững.',
          },
        ],
        sections: [
          {
            heading: 'LMS Summary: Modern & Contemporary Architecture in Brief',
            headingVi: 'Tóm tắt so sánh Hiện đại & Đương đại trên LMS',
            items: [
              {
                type: 'multi-blank',
                segments: [
                  { kind: 'text', text: 'Modern architecture (mid-' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-1',
                      number: 1,
                      beforeText: 'mid-',
                      afterText: 'century)',
                      acceptedAnswers: ['20th'],
                      displayAnswer: '20th',
                      explanationVi: 'mid-20th century: giữa thế kỷ 20.',
                    },
                  },
                  { kind: 'text', text: ' century) often features ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-2',
                      number: 2,
                      beforeText: 'often features',
                      afterText: 'shapes,',
                      acceptedAnswers: ['rectangular'],
                      displayAnswer: 'rectangular',
                      explanationVi: 'rectangular shapes: hình khối chữ nhật.',
                    },
                  },
                  { kind: 'text', text: ' shapes, right angles or ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-3',
                      number: 3,
                      beforeText: 'right angles, or',
                      afterText: 'shapes,',
                      acceptedAnswers: ['rectilinear'],
                      displayAnswer: 'rectilinear',
                      explanationVi: 'rectilinear shapes: hình khối thẳng.',
                    },
                  },
                  { kind: 'text', text: ' shapes, open floor plans, ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-4',
                      number: 4,
                      beforeText: 'open floor plans, and',
                      afterText: 'windows,',
                      acceptedAnswers: ['expansive'],
                      displayAnswer: 'expansive',
                      explanationVi: 'expansive windows: cửa sổ rộng lớn.',
                    },
                  },
                  { kind: 'text', text: ' windows, and white ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-5',
                      number: 5,
                      beforeText: 'White',
                      afterText: 'and natural materials.',
                      acceptedAnswers: ['exteriors'],
                      displayAnswer: 'exteriors',
                      explanationVi: 'white exteriors: ngoại thất màu trắng.',
                    },
                  },
                  { kind: 'text', text: '.' },
                ],
              },
              {
                type: 'multi-blank',
                segments: [
                  {
                    kind: 'text',
                    text: 'Contemporary architecture incorporates modern elements and ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-6',
                      number: 6,
                      beforeText: 'modern elements and',
                      afterText: ', with a focus on',
                      acceptedAnswers: ['curves'],
                      displayAnswer: 'curves',
                      explanationVi: 'curves: các đường cong mềm mại.',
                    },
                  },
                  { kind: 'text', text: ', with a focus on ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-7',
                      number: 7,
                      beforeText: 'focus on',
                      afterText: '. Its overall structure is less',
                      acceptedAnswers: ['individuality'],
                      displayAnswer: 'individuality',
                      explanationVi: 'individuality: tính cá nhân / bản sắc riêng.',
                    },
                  },
                  { kind: 'text', text: '. Its overall structure is less ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-8',
                      number: 8,
                      beforeText: 'might be less',
                      afterText: ', and',
                      acceptedAnswers: ['rigid'],
                      displayAnswer: 'rigid',
                      explanationVi: 'less rigid: đỡ cứng nhắc hơn.',
                    },
                  },
                  { kind: 'text', text: ', and ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-9',
                      number: 9,
                      beforeText: 'and',
                      afterText: 'is often used.',
                      acceptedAnswers: ['asymmetry'],
                      displayAnswer: 'asymmetry',
                      explanationVi: 'asymmetry: sự bất đối xứng.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' is often used. Contemporary buildings ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't5-lms-10',
                      number: 10,
                      beforeText: 'materials and',
                      afterText: 'both nature and sustainability.',
                      acceptedAnswers: ['prioritize', 'prioritise'],
                      displayAnswer: 'prioritize',
                      explanationVi: 'prioritize both nature and sustainability: ưu tiên cả thiên nhiên và sự bền vững.',
                    },
                  },
                  { kind: 'text', text: ' both nature and sustainability.' },
                ],
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't5-d1',
        order: 1,
        startSec: 4,
        endSec: 11,
        textEn:
          'Many people confuse modern architecture and contemporary architecture, but they are distinct concepts.',
        translationVi:
          'Nhiều người nhầm lẫn giữa kiến trúc hiện đại và kiến trúc đương đại, nhưng chúng là hai khái niệm khác biệt.',
        hintKeywords: ['confuse', 'contemporary', 'distinct'],
      },
      {
        id: 't5-d2',
        order: 2,
        startSec: 25,
        endSec: 36,
        textEn:
          'This style emphasizes minimalism, clean lines, the elimination of unnecessary ornamentation, and a focus on functionality: form follows function.',
        translationVi:
          'Phong cách này nhấn mạnh sự tối giản, đường nét gọn gàng, loại bỏ trang trí thừa và tập trung vào công năng: hình thức đi sau công năng.',
        hintKeywords: ['minimalism', 'elimination', 'functionality'],
      },
      {
        id: 't5-d3',
        order: 3,
        startSec: 45,
        endSec: 53,
        textEn:
          'Contemporary architecture is always evolving, reflecting the latest trends, technologies, and social perspectives.',
        translationVi:
          'Kiến trúc đương đại luôn vận động phát triển, phản ánh những xu hướng, công nghệ và góc nhìn xã hội mới nhất.',
        hintKeywords: ['evolving', 'reflecting', 'perspectives'],
      },
      {
        id: 't5-d4',
        order: 4,
        startSec: 59,
        endSec: 67,
        textEn:
          'In other words, modern architecture is a historical style, while contemporary architecture refers to current and ever-changing styles.',
        translationVi:
          'Nói cách khác, kiến trúc hiện đại là một phong cách mang tính lịch sử, còn kiến trúc đương đại chỉ các phong cách hiện thời và luôn biến đổi.',
        hintKeywords: ['historical', 'ever-changing'],
      },
      {
        id: 't5-d5',
        order: 5,
        startSec: 92,
        endSec: 98,
        textEn:
          'Sometimes criticized as cold or impersonal due to industrial materials and extreme simplicity.',
        translationVi:
          'Đôi khi bị phê bình là lạnh lẽo hoặc thiếu cá tính do sử dụng vật liệu công nghiệp và sự tối giản cực đoan.',
        hintKeywords: ['criticized', 'impersonal', 'simplicity'],
      },
      {
        id: 't5-d6',
        order: 6,
        startSec: 105,
        endSec: 112,
        textEn:
          'Can combine open spaces with private areas, adding color, decoration, or natural materials for warmth.',
        translationVi:
          'Có thể kết hợp không gian mở với các khu vực riêng tư, bổ sung màu sắc, chi tiết trang trí hoặc vật liệu tự nhiên để tạo sự ấm cúng.',
        hintKeywords: ['private areas', 'natural materials', 'warmth'],
      },
    ],
    mcqs: [
      {
        id: 't5-mcq-1',
        question: 'According to the speaker, why were modern homes considered revolutionary?',
        questionVi: 'Theo diễn giả, tại sao những ngôi nhà hiện đại được coi là mang tính cách mạng?',
        options: [
          { label: 'A', text: 'They revived classical Gothic stone walls' },
          { label: 'B', text: 'They pioneered open, flowing spaces by removing unnecessary partitions' },
          { label: 'C', text: 'They eliminated windows to conserve heat' },
          { label: 'D', text: 'They required every room to be strictly symmetrical' },
        ],
        correctIndex: 1,
        explanationVi:
          'Nhà ở hiện đại tiên phong mở rộng không gian thông thoáng, loại bỏ các vách ngăn không cần thiết (pioneered open spaces, removing unnecessary partitions).',
        evidenceQuote: 'Modern homes: pioneered open spaces, removing unnecessary partitions.',
      },
      {
        id: 't5-mcq-2',
        question: 'What criticism did some people make of modern homes?',
        questionVi: 'Một số ý kiến phê bình nào được đưa ra đối với những ngôi nhà hiện đại?',
        options: [
          { label: 'A', text: 'They had too much colorful ornamentation' },
          { label: 'B', text: 'They felt cold and impersonal due to industrial materials' },
          { label: 'C', text: 'They used too much timber and clay' },
          { label: 'D', text: 'They could not support glass windows' },
        ],
        correctIndex: 1,
        explanationVi:
          'Do sử dụng vật liệu công nghiệp (bê tông, kính, thép) và tối giản quá mức, nhà hiện đại đôi khi bị nhận xét là lạnh lẽo và thiếu hơi ấm cá nhân (cold or impersonal).',
        evidenceQuote:
          'Sometimes criticized as cold or impersonal due to industrial materials and extreme simplicity.',
      },
      {
        id: 't5-mcq-3',
        question: 'What does the speaker say about contemporary homes?',
        questionVi: 'Diễn giả nhận định điều gì về những ngôi nhà đương đại?',
        options: [
          { label: 'A', text: 'They can combine open spaces with private areas and natural warmth' },
          { label: 'B', text: 'They strictly follow one single historical rule from 1890' },
          { label: 'C', text: 'They reject eco-friendly materials and energy efficiency' },
          { label: 'D', text: 'They prohibit personalization and new technologies' },
        ],
        correctIndex: 0,
        explanationVi:
          'Nhà đương đại linh hoạt hơn: kết hợp không gian mở với khu vực riêng tư, thêm màu sắc và vật liệu tự nhiên tạo sự ấm áp, đồng thời chú trọng bền vững.',
        evidenceQuote:
          'Can combine open spaces with private areas, adding color, decoration, or natural materials for warmth.',
      },
      {
        id: 't5-mcq-4',
        question:
          '[Textbook U4] What is the main difference between traditional, modern, and contemporary architecture?',
        questionVi:
          '[Giáo trình U4] Điểm khác biệt cốt lõi giữa kiến trúc truyền thống, hiện đại và đương đại là gì?',
        options: [
          {
            label: 'A',
            text: 'Time and purpose: inherited heritage vs. industrial clarity vs. responding to current challenges',
          },
          { label: 'B', text: 'Only contemporary architecture cares about how people live inside' },
          { label: 'C', text: 'Modern architecture never uses steel, glass, or reinforced concrete' },
          { label: 'D', text: 'Contemporary architecture is a fixed historical style that ended in 1970' },
        ],
        correctIndex: 0,
        explanationVi:
          'Theo Transcript Unit 4 giáo trình: Kiến trúc truyền thống hướng về tri thức kế thừa & bản sắc; kiến trúc hiện đại phản ánh tiến bộ công nghiệp & sự mạch lạc; kiến trúc đương đại thích ứng với các thách thức hiện tại.',
      },
    ],
    transcript: [
      {
        id: 't5-p1',
        speaker: 'Narrator',
        timestampSec: 0,
        en: 'Are Modern Architecture and Contemporary Architecture the Same? Many people confuse modern architecture and contemporary architecture, but they are distinct concepts. Modern architecture refers to a specific architectural movement that developed from the late 19th century, around 1890, strongly influenced by modernism, and lasted until the late 1970s. This style emphasizes minimalism, clean lines, the elimination of unnecessary ornamentation, and a focus on functionality: form follows function.',
        vi: 'Kiến trúc Hiện đại và Kiến trúc Đương đại có giống nhau không? Nhiều người nhầm lẫn hai khái niệm này, nhưng chúng hoàn toàn riêng biệt. Kiến trúc hiện đại chỉ một trào lưu kiến trúc cụ thể hình thành từ cuối thế kỷ 19 (khoảng năm 1890), chịu ảnh hưởng mạnh mẽ từ chủ nghĩa hiện đại (modernism) và kéo dài đến cuối thập niên 1970. Phong cách này nhấn mạnh sự tối giản, đường nét tinh gọn, loại bỏ chi tiết trang trí thừa và tập trung vào công năng: hình thức đi sau công năng.',
        answerKeywords: ['1890', 'modernism', '1970s', 'ornamentation', 'function'],
      },
      {
        id: 't5-p2',
        speaker: 'Narrator',
        timestampSec: 36,
        en: 'Contemporary architecture encompasses architectural styles that have emerged from the late 1970s or early 1980s to the present. Contemporary architecture is always evolving, reflecting the latest trends, technologies, and social perspectives. It is highly diverse in form, materials, and design solutions. In other words, modern architecture is a historical style, while contemporary architecture refers to current and ever-changing styles.',
        vi: 'Kiến trúc đương đại bao hàm các phong cách kiến trúc xuất hiện từ cuối thập niên 1970 hoặc đầu thập niên 1980 cho đến nay. Kiến trúc đương đại luôn vận động, phản ánh xu hướng, công nghệ và quan điểm xã hội mới nhất. Nó vô cùng đa dạng về hình khối, vật liệu và giải pháp thiết kế. Nói cách khác, kiến trúc hiện đại là phong cách lịch sử, còn kiến trúc đương đại là phong cách của hiện tại và luôn đổi mới.',
        answerKeywords: ['diverse', 'historical style', 'ever-changing'],
      },
      {
        id: 't5-p3',
        speaker: 'Narrator',
        timestampSec: 67,
        en: 'How are modern homes different from contemporary homes? Modern homes: pioneered open spaces, removing unnecessary partitions; emphasized minimalism with limited furnishings and decoration. Common materials: concrete, glass, steel. Design principle: form follows function, prioritizing utility. Sometimes criticized as cold or impersonal due to industrial materials and extreme simplicity.',
        vi: 'Nhà hiện đại khác nhà đương đại như thế nào? Nhà hiện đại: tiên phong tạo không gian mở, xóa bỏ vách ngăn thừa; đề cao tối giản với ít đồ nội thất và trang trí. Vật liệu phổ biến: bê tông, kính, thép. Nguyên lý thiết kế: hình thức phục vụ công năng, ưu tiên tính hữu dụng. Đôi khi bị phê bình là lạnh lẽo hoặc thiếu cá tính do vật liệu công nghiệp và sự đơn giản cực đoan.',
        answerKeywords: ['pioneered open spaces', 'cold or impersonal', 'materials'],
      },
      {
        id: 't5-p4',
        speaker: 'Narrator',
        timestampSec: 99,
        en: 'Contemporary homes: evolve from modern homes but are more flexible in form and function; can combine open spaces with private areas, adding color, decoration, or natural materials for warmth; emphasize creativity, personalization, and the use of new technologies with a focus on sustainability, eco-friendly materials, energy efficiency. Not limited to a single style, often blend multiple influences to suit modern needs and lifestyles.',
        vi: 'Nhà đương đại: phát triển từ nhà hiện đại nhưng linh hoạt hơn về hình khối và công năng; có thể kết hợp không gian mở với khu vực riêng tư, thêm màu sắc, trang trí hoặc vật liệu tự nhiên để tạo sự ấm cúng; đề cao sáng tạo, cá nhân hóa và công nghệ mới gắn với tính bền vững, vật liệu thân thiện môi trường và hiệu quả năng lượng. Không bó buộc vào một phong cách đơn lẻ mà pha trộn nhiều ảnh hưởng phù hợp lối sống ngày nay.',
        answerKeywords: ['combine open spaces with private areas', 'sustainability', 'energy efficiency'],
      },
    ],
  },
];
