// Auto-verified CTD2 UEH Technical & Academic Vocabulary Bank (Units 1–6)
// Sources:
// 1. CTD2_Vocabulary_Bank_Units_1-6.pdf (UEH 3rd Edition, Book 2)
// 2. CTD 2 _ Vocab_Unit_2,4,6.pdf (Core Exam Focus: HCI, Modern Architecture, Project Management)
// 3. CTD2 _ Tổng hợp các bài tập theo từng Unit trên LMS.pdf & Tổng hợp câu hỏi luyện tập LMS - CTD2.pdf

export interface VocabItem {
  id: string;
  word: string;
  pos: string;
  ipa: string;
  meaningVi: string;
  definitionEn: string;
  exampleEn: string;
  exampleVi?: string;
  unit: number; // 1..6
  isCoreExamUnit?: boolean; // true for Units 2, 4, 6 or core list items
  synonyms?: string[];
  topic?: string;
}

export interface VocabUnitMeta {
  unit: number;
  nodeId: string;
  code: string;
  titleEn: string;
  titleVi: string;
  isCoreExamUnit: boolean;
  xpReward: number;
}

export interface VocabContextQuestion {
  id: string;
  unit: number;
  isCoreExamUnit: boolean;
  source: 'Core U2-4-6' | 'LMS UEH' | 'LMS Cloze';
  questionType: 'fill-blank' | 'definition' | 'synonym';
  prompt: string;
  options: string[];
  correctIndex: number;
  correctAnswer: string;
  explanationVi: string;
  targetWord?: string;
}

export const VOCAB_UNITS: VocabUnitMeta[] = [
  {
    unit: 1,
    nodeId: 'vocab-u1',
    code: 'Unit 1',
    titleEn: 'Emerging Media & Communication',
    titleVi: 'Truyền thông mới nổi & Giao tiếp số',
    isCoreExamUnit: false,
    xpReward: 50,
  },
  {
    unit: 2,
    nodeId: 'vocab-u2',
    code: 'Unit 2 ★',
    titleEn: 'Human-Computer Interaction (HCI)',
    titleVi: 'Tương tác Người – Máy (Trọng tâm KTHP)',
    isCoreExamUnit: true,
    xpReward: 60,
  },
  {
    unit: 3,
    nodeId: 'vocab-u3',
    code: 'Unit 3',
    titleEn: 'Urbanizing Planet & Sustainable Urban Design',
    titleVi: 'Đô thị hóa & Thiết kế đô thị bền vững',
    isCoreExamUnit: false,
    xpReward: 50,
  },
  {
    unit: 4,
    nodeId: 'vocab-u4',
    code: 'Unit 4 ★',
    titleEn: 'Modern & Contemporary Architecture',
    titleVi: 'Kiến trúc Hiện đại & Đương đại (Trọng tâm KTHP)',
    isCoreExamUnit: true,
    xpReward: 60,
  },
  {
    unit: 5,
    nodeId: 'vocab-u5',
    code: 'Unit 5',
    titleEn: 'ICT in the Future & Agentic AI',
    titleVi: 'CNTT Tương lai & Trí tuệ nhân tạo Tác nhân',
    isCoreExamUnit: false,
    xpReward: 50,
  },
  {
    unit: 6,
    nodeId: 'vocab-u6',
    code: 'Unit 6 ★',
    titleEn: 'Project Management (Agile, Scrum, Lean)',
    titleVi: 'Quản lý Dự án CNTT (Trọng tâm KTHP)',
    isCoreExamUnit: true,
    xpReward: 60,
  },
];

export const VOCAB_ITEMS: VocabItem[] = [
  {
    "id": "u1-01",
    "word": "AI-generated media",
    "pos": "n. phr.",
    "ipa": "/ˌeɪ.aɪ ˈdʒen.ə.reɪ.tɪd ˈmiː.di.ə/",
    "meaningVi": "nội dung truyền thông do trí tuệ nhân tạo tạo ra",
    "definitionEn": "Images, videos, audio, or text produced automatically by artificial intelligence models.",
    "exampleEn": "First, AI-generated media allows people to create images, videos, music, and articles quickly.",
    "exampleVi": "Trước hết, nội dung truyền thông do AI tạo ra cho phép mọi người tạo hình ảnh, video, âm nhạc và bài viết nhanh chóng.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "synthetic media",
      "generative content"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-02",
    "word": "algorithm",
    "pos": "n.",
    "ipa": "/ˈæl.ɡə.rɪ.ðəm/",
    "meaningVi": "thuật toán; tập hợp quy tắc quyết định nội dung hiển thị trực tuyến",
    "definitionEn": "A set of computational rules or procedures that determines what content users see online.",
    "exampleEn": "On social media, an algorithm studies users’ interests and decides what content they see.",
    "exampleVi": "Trên mạng xã hội, thuật toán nghiên cứu sở thích người dùng và quyết định nội dung họ nhìn thấy.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "computational rule",
      "ranking logic"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-03",
    "word": "AR/VR communication",
    "pos": "n. phr.",
    "ipa": "/ˌeɪ.ɑːr ˌviː.ɑːr kəˌmjuː.nɪˈkeɪ.ʃən/",
    "meaningVi": "giao tiếp/truyền thông bằng công nghệ thực tế tăng cường hoặc thực tế ảo",
    "definitionEn": "Interactive communication conducted through augmented reality or virtual reality environments.",
    "exampleEn": "Another new development is AR/VR communication, which allows people to communicate in virtual environments.",
    "exampleVi": "Một bước phát triển mới khác là truyền thông AR/VR, cho phép con người giao tiếp trong môi trường ảo.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "immersive communication"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-04",
    "word": "audience engagement",
    "pos": "n. phr.",
    "ipa": "/ˈɔː.di.əns ɪnˈɡeɪdʒ.mənt/",
    "meaningVi": "mức độ tương tác giữa khán giả với nội dung, nhà sáng tạo hoặc thương hiệu",
    "definitionEn": "The level of active participation, reactions, and interaction viewers show toward media content.",
    "exampleEn": "Platform algorithms often aim to increase audience engagement and keep users online longer.",
    "exampleVi": "Thuật toán nền tảng thường nhằm tăng mức độ tương tác của khán giả và giữ người dùng trực tuyến lâu hơn.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "viewer interaction",
      "user involvement"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-05",
    "word": "authenticity",
    "pos": "n.",
    "ipa": "/ˌɔː.θenˈtɪs.ə.ti/",
    "meaningVi": "tính chân thực; mức độ thật, trung thực và đáng tin của nội dung",
    "definitionEn": "The quality of being genuine, real, and truthful rather than fabricated or manipulated.",
    "exampleEn": "Because digital content can be edited by AI, verifying authenticity has become a major challenge.",
    "exampleVi": "Vì nội dung số có thể bị chỉnh sửa bởi AI, việc xác minh tính chân thực đã trở thành thách thức lớn.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "genuineness",
      "veracity"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-06",
    "word": "creator content",
    "pos": "n. phr.",
    "ipa": "/kriˈeɪ.tər ˈkɒn.tent/",
    "meaningVi": "nội dung do các nhà sáng tạo nội dung cá nhân sản xuất",
    "definitionEn": "Videos, podcasts, blogs, and posts produced independently by individual digital creators.",
    "exampleEn": "We are seeing rapid growth in creator content across video and podcast platforms.",
    "exampleVi": "Chúng ta đang chứng kiến sự tăng trưởng nhanh chóng của nội dung do nhà sáng tạo cá nhân sản xuất.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "user-generated content",
      "independent media"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-07",
    "word": "credibility",
    "pos": "n.",
    "ipa": "/ˌkred.əˈbɪl.ə.ti/",
    "meaningVi": "độ tin cậy; mức độ có thể tin tưởng của thông tin hoặc nguồn phát ngôn",
    "definitionEn": "The quality of being trusted, believable, and backed by reliable evidence.",
    "exampleEn": "Deepfakes can reduce the credibility of online information and confuse the public.",
    "exampleVi": "Deepfake có thể làm giảm độ tin cậy của thông tin trực tuyến và gây hoang mang cho công chúng.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "trustworthiness",
      "reliability"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-08",
    "word": "digital literacy",
    "pos": "n. phr.",
    "ipa": "/ˈdɪdʒ.ɪ.təl ˈlɪt.ər.ə.si/",
    "meaningVi": "năng lực số; khả năng sử dụng hiệu quả công cụ và thông tin số",
    "definitionEn": "The ability to find, evaluate, and use digital tools and online information safely and effectively.",
    "exampleEn": "Strong digital literacy helps students use technology safely and verify online sources.",
    "exampleVi": "Năng lực số vững vàng giúp sinh viên sử dụng công nghệ an toàn và kiểm chứng nguồn tin trực tuyến.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "digital competence"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-09",
    "word": "emerging media",
    "pos": "n. phr.",
    "ipa": "/ɪˈmɜː.dʒɪŋ ˈmiː.di.ə/",
    "meaningVi": "các phương tiện, kênh hoặc nền tảng truyền thông kỹ thuật số mới nổi",
    "definitionEn": "New digital communication formats or channels integrating into society’s media framework.",
    "exampleEn": "All these platforms are forms of emerging media that continue to transform business communication.",
    "exampleVi": "Tất cả các nền tảng này là các hình thức truyền thông mới nổi tiếp tục thay đổi giao tiếp kinh doanh.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "new media",
      "next-gen channels"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-10",
    "word": "influencer",
    "pos": "n.",
    "ipa": "/ˈɪn.flu.ən.sər/",
    "meaningVi": "người có sức ảnh hưởng trên mạng xã hội",
    "definitionEn": "An online personality with a large following who can shape audience opinions or purchasing decisions.",
    "exampleEn": "A successful creator may become an influencer with millions of loyal followers.",
    "exampleVi": "Một nhà sáng tạo thành công có thể trở thành người có sức ảnh hưởng với hàng triệu người theo dõi.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "key opinion leader",
      "content creator"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-11",
    "word": "influencer marketing",
    "pos": "n. phr.",
    "ipa": "/ˈɪn.flu.ən.sər ˈmɑː.kɪ.tɪŋ/",
    "meaningVi": "tiếp thị thông qua người có sức ảnh hưởng",
    "definitionEn": "A marketing strategy where brands collaborate with online influencers to promote products.",
    "exampleEn": "Many companies use influencer marketing to reach their intended demographic rapidly.",
    "exampleVi": "Nhiều doanh nghiệp sử dụng tiếp thị qua người ảnh hưởng để tiếp cận nhanh nhóm khách hàng mục tiêu.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "creator partnership"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-12",
    "word": "livestreaming",
    "pos": "n.",
    "ipa": "/ˈlaɪvˌstriː.mɪŋ/",
    "meaningVi": "phát trực tiếp nội dung video hoặc âm thanh theo thời gian thực",
    "definitionEn": "Broadcasting video or audio content over the internet in real time.",
    "exampleEn": "In addition, livestreaming helps creators communicate with viewers in real time.",
    "exampleVi": "Ngoài ra, phát trực tiếp giúp nhà sáng tạo giao tiếp với người xem theo thời gian thực.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "live broadcasting"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-13",
    "word": "media literacy",
    "pos": "n. phr.",
    "ipa": "/ˈmiː.di.ə ˈlɪt.ər.ə.si/",
    "meaningVi": "năng lực hiểu biết truyền thông; khả năng phân tích và đánh giá thông điệp",
    "definitionEn": "The capacity to critically analyze, interpret, and evaluate media messages and sources.",
    "exampleEn": "Media literacy helps users analyze and evaluate messages critically before sharing them.",
    "exampleVi": "Năng lực hiểu biết truyền thông giúp người dùng phân tích và đánh giá thông điệp trước khi chia sẻ.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "critical media awareness"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-14",
    "word": "metaverse",
    "pos": "n.",
    "ipa": "/ˈmet.ə.vɜːs/",
    "meaningVi": "vũ trụ ảo; không gian ảo dùng công nghệ số để mọi người tương tác",
    "definitionEn": "A shared, immersive 3D virtual space where users study, work, shop, and socialize digitally.",
    "exampleEn": "Immersive technologies may become important parts of the metaverse, where people socialize online.",
    "exampleVi": "Công nghệ nhập vai có thể trở thành phần quan trọng của vũ trụ ảo, nơi mọi người giao lưu trực tuyến.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "virtual world",
      "cyberspace"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-15",
    "word": "misinformation",
    "pos": "n.",
    "ipa": "/ˌmɪs.ɪn.fəˈmeɪ.ʃən/",
    "meaningVi": "thông tin sai lệch hoặc không chính xác có thể gây hiểu lầm",
    "definitionEn": "False or inaccurate information that spreads online, regardless of whether there is intent to deceive.",
    "exampleEn": "Unverified posts can increase the spread of misinformation across social networks.",
    "exampleVi": "Các bài đăng chưa kiểm chứng có thể làm gia tăng sự lan truyền thông tin sai lệch trên mạng xã hội.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "falsehood",
      "inaccurate news"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-16",
    "word": "online communities",
    "pos": "n. phr.",
    "ipa": "/ˈɒn.laɪn kəˈmjuː.nə.tiz/",
    "meaningVi": "cộng đồng trực tuyến; nhóm người chia sẻ mối quan tâm trên mạng",
    "definitionEn": "Virtual groups of people who interact and share common interests via internet platforms.",
    "exampleEn": "People communicate through online communities, where they share knowledge and common interests.",
    "exampleVi": "Mọi người giao tiếp thông qua các cộng đồng trực tuyến, nơi họ chia sẻ kiến thức và sở thích chung.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "virtual communities",
      "digital forums"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-17",
    "word": "recommendation system",
    "pos": "n. phr.",
    "ipa": "/ˌrek.ə.menˈdeɪ.ʃən ˈsɪs.təm/",
    "meaningVi": "hệ thống gợi ý/đề xuất nội dung, sản phẩm hoặc dịch vụ cho người dùng",
    "definitionEn": "An algorithmic engine that suggests videos, articles, or products based on user activity.",
    "exampleEn": "Another important tool is the recommendation system, which suggests videos based on previous activities.",
    "exampleVi": "Một công cụ quan trọng khác là hệ thống gợi ý, giúp đề xuất video dựa trên hoạt động trước đó.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "content recommender",
      "personalization engine"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-18",
    "word": "social media platforms",
    "pos": "n. phr.",
    "ipa": "/ˈsəʊ.ʃəl ˈmiː.di.ə ˈplæt.fɔːmz/",
    "meaningVi": "các nền tảng mạng xã hội dùng để chia sẻ nội dung và tương tác",
    "definitionEn": "Digital networks such as TikTok, Instagram, and LinkedIn that enable content sharing and networking.",
    "exampleEn": "Many creators produce short videos and blogs for different social media platforms.",
    "exampleVi": "Nhiều nhà sáng tạo sản xuất video ngắn và blog cho các nền tảng mạng xã hội khác nhau.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "social networks"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-19",
    "word": "transparency",
    "pos": "n.",
    "ipa": "/trænsˈpær.ən.si/",
    "meaningVi": "tính minh bạch; sự cởi mở, rõ ràng và trung thực khi cung cấp thông tin",
    "definitionEn": "Openness and clarity about how algorithms operate and how personal data is collected and used.",
    "exampleEn": "Technology companies should improve transparency by explaining how algorithms use personal data.",
    "exampleVi": "Các công ty công nghệ nên cải thiện tính minh bạch bằng cách giải thích cách thuật toán dùng dữ liệu cá nhân.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "openness",
      "accountability"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-20",
    "word": "newsfeed",
    "pos": "n.",
    "ipa": "/ˈnjuːz.fiːd/",
    "meaningVi": "bảng tin trên mạng xã hội",
    "definitionEn": "A continuously updating stream of posts, videos, and updates on a social media homepage.",
    "exampleEn": "Users scroll through personalized content on their social media newsfeed every day.",
    "exampleVi": "Người dùng lướt xem nội dung cá nhân hóa trên bảng tin mạng xã hội của họ mỗi ngày.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "content stream",
      "personal feed"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-21",
    "word": "refinement",
    "pos": "n.",
    "ipa": "/rɪˈfaɪn.mənt/",
    "meaningVi": "sự tinh chỉnh, hoàn thiện và cải tiến dần",
    "definitionEn": "The process of gradually improving a medium, design, or system through small changes.",
    "exampleEn": "Even an established digital platform remains in a constant state of refinement and innovation.",
    "exampleVi": "Ngay cả một nền tảng số đã định hình vẫn luôn trong trạng thái tinh chỉnh và đổi mới liên tục.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "fine-tuning",
      "polish"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-22",
    "word": "personal feed",
    "pos": "n. phr.",
    "ipa": "/ˈpɜː.sən.əl fiːd/",
    "meaningVi": "bảng tin cá nhân hóa theo sở thích người dùng",
    "definitionEn": "A customized social media content stream curated according to an individual’s preferences.",
    "exampleEn": "Users can follow creators and add favorite topics directly to a personal feed.",
    "exampleVi": "Người dùng có thể theo dõi nhà sáng tạo và thêm chủ đề yêu thích vào bảng tin cá nhân hóa.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "newsfeed",
      "curated stream"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-23",
    "word": "geographical tagging",
    "pos": "n. phr.",
    "ipa": "/ˌdʒiː.əˈɡræf.ɪ.kəl ˈtæɡ.ɪŋ/",
    "meaningVi": "gắn thẻ địa lý / vị trí cho nội dung số",
    "definitionEn": "Adding location metadata to photos or posts to link digital content with specific places.",
    "exampleEn": "Uploaded photos on Instagram can be organized by hashtags and geographical tagging.",
    "exampleVi": "Ảnh tải lên Instagram có thể được phân loại bằng thẻ hashtag và gắn thẻ địa lý.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "geotagging",
      "location tagging"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-24",
    "word": "mobile-first",
    "pos": "adj.",
    "ipa": "/ˈməʊ.baɪl fɜːst/",
    "meaningVi": "ưu tiên thiết kế cho thiết bị di động trước tiên",
    "definitionEn": "A design and product strategy that prioritizes smartphone interfaces before desktop versions.",
    "exampleEn": "Short-form video apps represent a mobile-first direction for modern social media.",
    "exampleVi": "Các ứng dụng video ngắn đại diện cho định hướng ưu tiên di động của mạng xã hội hiện đại.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "smartphone-centric"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-25",
    "word": "ad-supported",
    "pos": "adj.",
    "ipa": "/ˈæd səˌpɔː.tɪd/",
    "meaningVi": "miễn phí cho người dùng nhờ doanh thu quảng cáo hỗ trợ",
    "definitionEn": "Providing free content or digital services funded primarily through advertising revenue.",
    "exampleEn": "The Discover feature lets media brands publish ad-supported short-form content.",
    "exampleVi": "Tính năng Discover cho phép các thương hiệu truyền thông đăng nội dung ngắn được hỗ trợ bởi quảng cáo.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "ad-funded"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-26",
    "word": "demographic",
    "pos": "n.",
    "ipa": "/ˌdem.əˈɡræf.ɪk/",
    "meaningVi": "nhóm nhân khẩu học (theo độ tuổi, giới tính, khu vực...)",
    "definitionEn": "A specific segment of a population defined by characteristics such as age, income, or location.",
    "exampleEn": "Short videos allow brands to rapidly reach their intended demographic online.",
    "exampleVi": "Video ngắn cho phép các thương hiệu tiếp cận nhanh nhóm nhân khẩu học mục tiêu trên mạng.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "target audience",
      "population segment"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-27",
    "word": "recipients",
    "pos": "n.",
    "ipa": "/rɪˈsɪp.i.ənts/",
    "meaningVi": "người nhận (tin nhắn, thông điệp hoặc nội dung)",
    "definitionEn": "Individuals who receive a digital message, notification, or media item.",
    "exampleEn": "Ephemeral messages stay visible briefly before becoming inaccessible to their recipients.",
    "exampleVi": "Tin nhắn tự hủy chỉ hiển thị trong thời gian ngắn trước khi người nhận không thể truy cập nữa.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "receivers",
      "addressees"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-28",
    "word": "hashtags",
    "pos": "n.",
    "ipa": "/ˈhæʃ.tæɡz/",
    "meaningVi": "thẻ từ khóa bắt đầu bằng dấu # trên mạng xã hội",
    "definitionEn": "Words or phrases preceded by \"#\" used to categorize and discover social media content.",
    "exampleEn": "Creators include relevant hashtags so users can browse trending topics easily.",
    "exampleVi": "Nhà sáng tạo thêm các thẻ hashtags liên quan để người dùng dễ dàng tìm kiếm chủ đề thịnh hành.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "topic tags"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u1-29",
    "word": "personalized algorithm",
    "pos": "n. phr.",
    "ipa": "/ˈpɜː.sən.əl.aɪzd ˈæl.ɡə.rɪ.ðəm/",
    "meaningVi": "thuật toán cá nhân hóa theo hành vi từng người dùng",
    "definitionEn": "An AI model that tailors content recommendations to an individual user’s browsing behavior.",
    "exampleEn": "A personalized algorithm curates video feeds based on each viewer’s watch history.",
    "exampleVi": "Thuật toán cá nhân hóa chọn lọc luồng video dựa trên lịch sử xem của từng khán giả.",
    "unit": 1,
    "isCoreExamUnit": false,
    "synonyms": [
      "adaptive recommender"
    ],
    "topic": "Emerging Media"
  },
  {
    "id": "u2-01",
    "word": "human-computer interaction",
    "pos": "n. phr.",
    "ipa": "/ˌhjuː.mən kəmˈpjuː.tər ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác người – máy (HCI): ngành nghiên cứu cách con người dùng hệ thống số",
    "definitionEn": "The multidisciplinary field studying how people interact with computers and digital systems.",
    "exampleEn": "Human-computer interaction studies how people interact with computers and digital systems.",
    "exampleVi": "Tương tác người – máy nghiên cứu cách con người tương tác với máy tính và các hệ thống số.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "HCI",
      "interaction studies"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-02",
    "word": "behavioral science",
    "pos": "n. phr.",
    "ipa": "/bɪˈheɪ.vjər.əl ˈsaɪ.əns/",
    "meaningVi": "khoa học hành vi: nghiên cứu cách hành vi con người tác động đến quyết định",
    "definitionEn": "The scientific study of human actions, habits, and how behavior influences decision-making.",
    "exampleEn": "Behavioral science studies how human behavior influences decision-making in digital interfaces.",
    "exampleVi": "Khoa học hành vi nghiên cứu cách hành vi con người ảnh hưởng đến việc ra quyết định trên giao diện số.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "human behavior research"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-03",
    "word": "ergonomics",
    "pos": "n.",
    "ipa": "/ˌɜː.ɡəˈnɒm.ɪks/",
    "meaningVi": "công thái học: thiết kế giúp tăng sự thoải mái và giảm căng thẳng thể chất",
    "definitionEn": "The study of designing equipment and workplaces to maximize comfort and reduce physical strain.",
    "exampleEn": "Workplace ergonomics improves comfort and reduces physical strain when using devices.",
    "exampleVi": "Công thái học nơi làm việc giúp cải thiện sự thoải mái và giảm căng thẳng thể chất khi dùng thiết bị.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "human factors"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-04",
    "word": "cognitive science",
    "pos": "n. phr.",
    "ipa": "/ˈkɒɡ.nə.tɪv ˈsaɪ.əns/",
    "meaningVi": "khoa học nhận thức: nghiên cứu cách tâm trí con người xử lý thông tin",
    "definitionEn": "The interdisciplinary study of how the human mind perceives, remembers, and processes information.",
    "exampleEn": "Cognitive science examines how the mind processes information while interacting with software.",
    "exampleVi": "Khoa học nhận thức xem xét cách bộ não xử lý thông tin khi tương tác với phần mềm.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "mind and cognition studies"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-05",
    "word": "cognitive engineering",
    "pos": "n. phr.",
    "ipa": "/ˈkɒɡ.nə.tɪv ˌen.dʒɪˈnɪə.rɪŋ/",
    "meaningVi": "kỹ thuật nhận thức: ứng dụng hiểu biết về nhận thức vào thiết kế hệ thống",
    "definitionEn": "The application of cognitive psychology principles to the design of complex systems and interfaces.",
    "exampleEn": "Cognitive engineering applies knowledge of human cognition to system and interface design.",
    "exampleVi": "Kỹ thuật nhận thức áp dụng kiến thức về nhận thức con người vào thiết kế hệ thống và giao diện.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "cognitive systems design"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-06",
    "word": "interface",
    "pos": "n.",
    "ipa": "/ˈɪn.tə.feɪs/",
    "meaningVi": "giao diện: phần của hệ thống số mà người dùng nhìn thấy và tương tác",
    "definitionEn": "The visual or physical point of interaction through which a user communicates with a computer system.",
    "exampleEn": "Buttons, menus, and icons together form the system interface.",
    "exampleVi": "Các nút bấm, trình đơn và biểu tượng cùng nhau tạo nên giao diện hệ thống.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UI",
      "front-end surface"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-07",
    "word": "user interface",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ˈɪn.tə.feɪs/",
    "meaningVi": "giao diện người dùng (UI): bố cục và công cụ điều khiển trên màn hình",
    "definitionEn": "The visual layout, controls, and interactive elements through which a user operates software.",
    "exampleEn": "The layout and controls form the user interface of a mobile application.",
    "exampleVi": "Bố cục và các nút điều khiển tạo thành giao diện người dùng của một ứng dụng di động.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UI",
      "graphical interface"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-08",
    "word": "user interface design",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ˈɪn.tə.feɪs dɪˈzaɪn/",
    "meaningVi": "thiết kế giao diện người dùng (UI design)",
    "definitionEn": "The process of crafting layouts, colors, typography, and interactive controls for digital products.",
    "exampleEn": "Designing layouts, colors, and controls is part of user interface design.",
    "exampleVi": "Thiết kế bố cục, màu sắc và nút điều khiển là một phần của thiết kế giao diện người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UI design"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-09",
    "word": "user experience",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ɪkˈspɪə.ri.əns/",
    "meaningVi": "trải nghiệm người dùng (UX): tổng thể cảm nhận và sự hài lòng khi dùng sản phẩm",
    "definitionEn": "A person’s overall feelings, perceptions, and satisfaction when interacting with a product or service.",
    "exampleEn": "Users’ overall feelings and satisfaction are part of user experience.",
    "exampleVi": "Tổng thể cảm xúc và sự hài lòng của người dùng là một phần của trải nghiệm người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UX",
      "interaction quality"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-10",
    "word": "usability",
    "pos": "n.",
    "ipa": "/ˌjuː.zəˈbɪl.ə.ti/",
    "meaningVi": "tính khả dụng / khả năng sử dụng: mức độ dễ học, dễ dùng và hiệu quả",
    "definitionEn": "The degree to which a digital system is easy to learn, efficient, and intuitive to operate.",
    "exampleEn": "A system with high usability is easy to learn and use even for beginners.",
    "exampleVi": "Một hệ thống có tính khả dụng cao rất dễ học và dễ sử dụng ngay cả với người mới bắt đầu.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "ease of use",
      "user-friendliness"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-11",
    "word": "accessibility",
    "pos": "n.",
    "ipa": "/əkˌses.əˈbɪl.ə.ti/",
    "meaningVi": "khả năng tiếp cận: mức độ dễ dùng cho mọi người, kể cả người khuyết tật",
    "definitionEn": "Inclusive design ensuring products can be used by people with diverse abilities and disabilities.",
    "exampleEn": "Designing websites for users with disabilities focuses on improving accessibility.",
    "exampleVi": "Thiết kế trang web cho người dùng khuyết tật tập trung vào việc cải thiện khả năng tiếp cận.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "inclusivity",
      "universal access"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-12",
    "word": "goal-oriented",
    "pos": "adj.",
    "ipa": "/ˈɡəʊl ˌɔː.ri.en.tɪd/",
    "meaningVi": "hướng mục tiêu; tập trung vào các mục tiêu rõ ràng",
    "definitionEn": "Focused on achieving specific, well-defined user tasks or objectives efficiently.",
    "exampleEn": "HCI design is often goal-oriented, focusing on clear objectives such as booking a ticket.",
    "exampleVi": "Thiết kế HCI thường hướng mục tiêu, tập trung vào các mục tiêu rõ ràng như đặt vé.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "purpose-driven",
      "task-focused"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-13",
    "word": "two-way dialog",
    "pos": "n. phr.",
    "ipa": "/ˌtuː.weɪ ˈdaɪ.ə.lɒɡ/",
    "meaningVi": "hội thoại/tương tác hai chiều giữa con người và máy móc",
    "definitionEn": "Reciprocal communication in which both the human user and the computer exchange responses.",
    "exampleEn": "Chatbots that respond to users create a two-way dialog between humans and machines.",
    "exampleVi": "Các chatbot phản hồi người dùng tạo ra cuộc hội thoại hai chiều giữa con người và máy móc.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "bidirectional interaction",
      "conversational exchange"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-14",
    "word": "design thinking",
    "pos": "n. phr.",
    "ipa": "/dɪˈzaɪn ˈθɪŋ.kɪŋ/",
    "meaningVi": "tư duy thiết kế: phương pháp giải quyết vấn đề đề cao sự thấu cảm người dùng",
    "definitionEn": "A human-centered problem-solving methodology that emphasizes empathy, ideation, and prototyping.",
    "exampleEn": "Design thinking is a problem-solving approach that emphasizes empathy and user needs.",
    "exampleVi": "Tư duy thiết kế là phương pháp giải quyết vấn đề nhấn mạnh sự thấu cảm và nhu cầu người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "human-centered innovation"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-15",
    "word": "visual feedback",
    "pos": "n. phr.",
    "ipa": "/ˈvɪʒ.u.əl ˈfiːd.bæk/",
    "meaningVi": "phản hồi trực quan (đổi màu, hiệu ứng động báo hiệu hệ thống đã nhận thao tác)",
    "definitionEn": "Graphical cues such as color shifts, spinners, or animations showing that an action was registered.",
    "exampleEn": "Color changes and button animations provide immediate visual feedback to users.",
    "exampleVi": "Sự thay đổi màu sắc và hiệu ứng động của nút bấm cung cấp phản hồi trực quan tức thì cho người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "visual cue",
      "graphical response"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-16",
    "word": "navigation",
    "pos": "n.",
    "ipa": "/ˌnæv.ɪˈɡeɪ.ʃən/",
    "meaningVi": "sự điều hướng (cách người dùng tìm kiếm và di chuyển giữa các màn hình)",
    "definitionEn": "The structure and controls that allow users to move through pages or sections of a digital product.",
    "exampleEn": "Clear menus help users with navigation in complex digital environments.",
    "exampleVi": "Các trình đơn rõ ràng giúp người dùng điều hướng dễ dàng trong môi trường số phức tạp.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "wayfinding",
      "menu routing"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-17",
    "word": "perception",
    "pos": "n.",
    "ipa": "/pəˈsep.ʃən/",
    "meaningVi": "sự nhận thức / tri giác của người dùng đối với tín hiệu thị giác",
    "definitionEn": "The way users interpret and organize visual, auditory, or tactile signals from an interface.",
    "exampleEn": "Visual cues such as contrast and hierarchy strongly influence user perception.",
    "exampleVi": "Các tín hiệu thị giác như độ tương phản và phân cấp ảnh hưởng mạnh đến tri giác người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "sensory interpretation"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-18",
    "word": "interactive technology",
    "pos": "n. phr.",
    "ipa": "/ˌɪn.təˈræk.tɪv tekˈnɒl.ə.dʒi/",
    "meaningVi": "công nghệ tương tác (màn hình cảm ứng, trợ lý giọng nói...)",
    "definitionEn": "Digital devices and software that respond dynamically to user inputs such as touch, voice, or gesture.",
    "exampleEn": "Touchscreens and voice assistants are everyday examples of interactive technology.",
    "exampleVi": "Màn hình cảm ứng và trợ lý giọng nói là những ví dụ quen thuộc của công nghệ tương tác.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "responsive devices"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-19",
    "word": "multidisciplinary",
    "pos": "adj.",
    "ipa": "/ˌmʌl.ti.dɪs.əˈplɪn.ər.i/",
    "meaningVi": "đa ngành (kết hợp tâm lý học, thiết kế và khoa học máy tính)",
    "definitionEn": "Combining knowledge and methods from several academic disciplines.",
    "exampleEn": "HCI research is multidisciplinary, combining psychology, design, and computer science.",
    "exampleVi": "Nghiên cứu HCI mang tính đa ngành, kết hợp tâm lý học, thiết kế và khoa học máy tính.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "interidisciplinary",
      "cross-disciplinary"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-20",
    "word": "user-centered design",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ˈsen.təd dɪˈzaɪn/",
    "meaningVi": "thiết kế lấy người dùng làm trung tâm (UCD)",
    "definitionEn": "An iterative design philosophy that prioritizes users’ needs and feedback at every stage.",
    "exampleEn": "User-centered design focuses on designing products based on users’ needs and feedback.",
    "exampleVi": "Thiết kế lấy người dùng làm trung tâm tập trung phát triển sản phẩm dựa trên nhu cầu và phản hồi của người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UCD",
      "human-centered design"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-21",
    "word": "context",
    "pos": "n.",
    "ipa": "/ˈkɒn.tekst/",
    "meaningVi": "bối cảnh sử dụng (ánh sáng, chất lượng mạng, môi trường xung quanh)",
    "definitionEn": "The physical, social, and technical environment in which a digital system is used.",
    "exampleEn": "User behavior often changes depending on the context in which technology is used.",
    "exampleVi": "Hành vi người dùng thường thay đổi tùy thuộc vào bối cảnh mà công nghệ được sử dụng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "environment of use",
      "setting"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-22",
    "word": "technological competence",
    "pos": "n. phr.",
    "ipa": "/ˌtek.nəˈlɒdʒ.ɪ.kəl ˈkɒm.pɪ.təns/",
    "meaningVi": "năng lực công nghệ: khả năng sử dụng hiệu quả các công cụ số",
    "definitionEn": "A user’s skill, confidence, and proficiency in operating digital tools and systems.",
    "exampleEn": "The ability to use digital tools effectively is known as technological competence.",
    "exampleVi": "Khả năng sử dụng các công cụ số hiệu quả được gọi là năng lực công nghệ.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "digital proficiency",
      "tech fluency"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-23",
    "word": "output",
    "pos": "n.",
    "ipa": "/ˈaʊt.pʊt/",
    "meaningVi": "đầu ra: thông tin hoặc kết quả mà hệ thống tạo ra",
    "definitionEn": "Processed data, visual display, or information produced by a computing system.",
    "exampleEn": "The system’s output is the information it produces after processing user input.",
    "exampleVi": "Đầu ra của hệ thống là thông tin mà nó tạo ra sau khi xử lý dữ liệu nhập từ người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "result",
      "generated data"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-24",
    "word": "age-friendly design",
    "pos": "n. phr.",
    "ipa": "/ˈeɪdʒ ˌfrend.li dɪˈzaɪn/",
    "meaningVi": "thiết kế thân thiện với người cao tuổi",
    "definitionEn": "Interface design adapted with readable fonts, clear labels, and simple flows for older adults.",
    "exampleEn": "Hospital kiosks adopt age-friendly design with large buttons for elderly patients.",
    "exampleVi": "Máy ki-ốt bệnh viện áp dụng thiết kế thân thiện với người cao tuổi bằng các nút bấm lớn.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "senior-inclusive UI"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-25",
    "word": "augmented reality",
    "pos": "n. phr.",
    "ipa": "/ɔːɡˌmen.tɪd riˈæl.ə.ti/",
    "meaningVi": "thực tế tăng cường (AR)",
    "definitionEn": "Technology that overlays digital visuals or information onto the real-world view.",
    "exampleEn": "Navigation apps use augmented reality to project directional arrows onto live street views.",
    "exampleVi": "Ứng dụng bản đồ dùng thực tế tăng cường để chiếu mũi tên chỉ đường lên hình ảnh đường phố thực.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "AR",
      "mixed reality"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-26",
    "word": "button label",
    "pos": "n. phr.",
    "ipa": "/ˈbʌt.ən ˈleɪ.bəl/",
    "meaningVi": "nhãn văn bản hiển thị trên nút chức năng",
    "definitionEn": "Short, action-oriented text on a UI button telling users exactly what happens on click.",
    "exampleEn": "A specific button label like \"Confirm Payment\" prevents costly user mistakes.",
    "exampleVi": "Một nhãn nút cụ thể như \"Xác nhận thanh toán\" giúp ngăn ngừa lỗi thao tác tốn kém.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "CTA text",
      "control caption"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-27",
    "word": "checkout process",
    "pos": "n. phr.",
    "ipa": "/ˈtʃek.aʊt ˈprəʊ.ses/",
    "meaningVi": "quá trình thanh toán trên ứng dụng hoặc website",
    "definitionEn": "The sequence of steps a customer completes to review items and finalize an online purchase.",
    "exampleEn": "Streamlining the checkout process reduces cart abandonment on payment apps.",
    "exampleVi": "Đơn giản hóa quá trình thanh toán giúp giảm tỷ lệ bỏ giỏ hàng trên các ứng dụng mua sắm.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "payment flow"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-28",
    "word": "clarity",
    "pos": "n.",
    "ipa": "/ˈklær.ə.ti/",
    "meaningVi": "tính rõ ràng của giao diện và hướng dẫn",
    "definitionEn": "Visual and textual simplicity that lets users understand an interface without confusion.",
    "exampleEn": "High interface clarity ensures first-time visitors can complete tasks without instructions.",
    "exampleVi": "Tính rõ ràng cao của giao diện giúp người truy cập lần đầu hoàn thành tác vụ mà không cần hướng dẫn.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "lucidity",
      "clearness"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-29",
    "word": "confirmation message",
    "pos": "n. phr.",
    "ipa": "/ˌkɒn.fəˈmeɪ.ʃən ˈmes.ɪdʒ/",
    "meaningVi": "thông báo xác nhận cho biết thao tác đã được ghi nhận",
    "definitionEn": "A prompt or banner assuring the user that an action such as money transfer succeeded.",
    "exampleEn": "Displaying a clear confirmation message after submission builds user confidence.",
    "exampleVi": "Hiển thị thông báo xác nhận rõ ràng sau khi nộp biểu mẫu giúp xây dựng sự tự tin cho người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "success alert",
      "acknowledgment dialog"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-30",
    "word": "confusing layout",
    "pos": "n. phr.",
    "ipa": "/kənˈfjuː.zɪŋ ˈleɪ.aʊt/",
    "meaningVi": "bố cục gây khó hiểu, rối mắt",
    "definitionEn": "A cluttered or disorganized screen arrangement that makes navigation difficult.",
    "exampleEn": "A confusing layout increases cognitive load and causes frequent user frustration.",
    "exampleVi": "Một bố cục gây khó hiểu làm tăng tải nhận thức và khiến người dùng thường xuyên bực bội.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "cluttered interface"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-31",
    "word": "consistency",
    "pos": "n.",
    "ipa": "/kənˈsɪs.tən.si/",
    "meaningVi": "tính nhất quán trong cách thiết kế và phản hồi của hệ thống",
    "definitionEn": "Uniformity in icons, terminology, colors, and behaviors across all screens of a system.",
    "exampleEn": "Design consistency allows users to transfer familiar habits across different screens.",
    "exampleVi": "Tính nhất quán trong thiết kế giúp người dùng áp dụng thói quen quen thuộc qua nhiều màn hình.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "uniformity",
      "coherence"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-32",
    "word": "conversational interaction",
    "pos": "n. phr.",
    "ipa": "/ˌkɒn.vəˈseɪ.ʃən.əl ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác thông qua hội thoại (với chatbot hoặc trợ lý ảo)",
    "definitionEn": "Interacting with software via natural human dialogue in text or spoken language.",
    "exampleEn": "AI assistants rely on conversational interaction to answer student inquiries naturally.",
    "exampleVi": "Trợ lý AI dựa vào tương tác hội thoại để giải đáp thắc mắc của sinh viên một cách tự nhiên.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "dialogue-based UI"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-33",
    "word": "error prevention",
    "pos": "n. phr.",
    "ipa": "/ˈer.ər prɪˈven.ʃən/",
    "meaningVi": "ngăn ngừa lỗi thao tác trước khi chúng xảy ra",
    "definitionEn": "Proactive UI safeguards—such as disabling invalid buttons—that stop mistakes before they occur.",
    "exampleEn": "Good banking apps prioritize error prevention before executing irreversible money transfers.",
    "exampleVi": "Ứng dụng ngân hàng tốt ưu tiên ngăn ngừa lỗi thao tác trước khi thực hiện chuyển tiền không thể hoàn tác.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "mistake proofing",
      "safeguard design"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-34",
    "word": "feedback",
    "pos": "n.",
    "ipa": "/ˈfiːd.bæk/",
    "meaningVi": "phản hồi từ hệ thống cho biết điều gì đã xảy ra sau thao tác",
    "definitionEn": "System responses—visual, audio, or haptic—informing users about the result of an action.",
    "exampleEn": "Lack of system feedback often causes users to tap the payment button twice.",
    "exampleVi": "Việc thiếu phản hồi hệ thống thường khiến người dùng bấm nút thanh toán hai lần.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "system response"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-35",
    "word": "frustration",
    "pos": "n.",
    "ipa": "/frʌsˈtreɪ.ʃən/",
    "meaningVi": "sự bực bội / thất vọng của người dùng khi gặp lỗi giao diện",
    "definitionEn": "Annoyance and stress experienced when an interface is slow, unresponsive, or unclear.",
    "exampleEn": "Unclear error messages create unnecessary frustration during online course registration.",
    "exampleVi": "Thông báo lỗi không rõ ràng gây ra sự bực bội không đáng có khi đăng ký học phần trực tuyến.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "annoyance",
      "user friction"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-36",
    "word": "gesture-based interaction",
    "pos": "n. phr.",
    "ipa": "/ˈdʒes.tʃər beɪst ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác dựa trên cử chỉ (vẫy tay, chụm ngón tay, vuốt...)",
    "definitionEn": "Controlling digital systems using physical body, hand, or finger movements.",
    "exampleEn": "Smart TVs and VR headsets support gesture-based interaction without physical controllers.",
    "exampleVi": "TV thông minh và kính VR hỗ trợ tương tác dựa trên cử chỉ mà không cần tay cầm điều khiển.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "motion control"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-37",
    "word": "graphical user interface",
    "pos": "n. phr.",
    "ipa": "/ˈɡræf.ɪ.kəl ˈjuː.zər ˈɪn.tə.feɪs/",
    "meaningVi": "giao diện người dùng đồ họa (GUI)",
    "definitionEn": "A visual interface using windows, icons, menus, and pointers rather than text commands.",
    "exampleEn": "A graphical user interface lets non-expert users operate computers through intuitive icons.",
    "exampleVi": "Giao diện người dùng đồ họa cho phép người không chuyên vận hành máy tính qua các biểu tượng trực quan.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "GUI"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-38",
    "word": "hedging language",
    "pos": "n. phr.",
    "ipa": "/ˈhedʒ.ɪŋ ˈlæŋ.ɡwɪdʒ/",
    "meaningVi": "ngôn ngữ rào đón / diễn đạt thận trọng, giảm nhẹ nhận định",
    "definitionEn": "Cautious academic expressions (e.g., \"may\", \"appears to\") used to soften claims or design criticism.",
    "exampleEn": "UX analysts use hedging language to soften criticism when presenting usability findings.",
    "exampleVi": "Chuyên viên UX dùng ngôn ngữ rào đón để giảm nhẹ lời phê bình khi trình bày kết quả đánh giá.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "cautious phrasing",
      "academic hedging"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-39",
    "word": "information overload",
    "pos": "n. phr.",
    "ipa": "/ˌɪn.fəˈmeɪ.ʃən ˈəʊ.və.ləʊd/",
    "meaningVi": "quá tải thông tin trên màn hình",
    "definitionEn": "Presenting too much text or data at once, overwhelming the user’s ability to process it.",
    "exampleEn": "Mobile dashboards should display only key metrics to avoid information overload.",
    "exampleVi": "Bảng điều khiển di động chỉ nên hiển thị các chỉ số chính để tránh quá tải thông tin.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "cognitive overload",
      "visual clutter"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-40",
    "word": "layout",
    "pos": "n.",
    "ipa": "/ˈleɪ.aʊt/",
    "meaningVi": "bố cục giao diện / sơ đồ sắp xếp thành phần",
    "definitionEn": "The spatial arrangement of text, images, and controls on a screen or page.",
    "exampleEn": "Simplifying the screen layout makes essential actions much easier to spot.",
    "exampleVi": "Đơn giản hóa bố cục màn hình giúp người dùng dễ nhận ra các thao tác thiết yếu hơn.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "page structure",
      "arrangement"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-41",
    "word": "pinch",
    "pos": "v.",
    "ipa": "/pɪntʃ/",
    "meaningVi": "chụm hai ngón tay trên màn hình cảm ứng để thu phóng",
    "definitionEn": "A multi-touch gesture bringing two fingers together or apart to zoom out or in.",
    "exampleEn": "Users naturally pinch the touchscreen to zoom out on interactive campus maps.",
    "exampleVi": "Người dùng tự nhiên chụm hai ngón tay trên màn hình cảm ứng để thu nhỏ bản đồ khuôn viên trường.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "pinch-to-zoom"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-42",
    "word": "poor button visibility",
    "pos": "n. phr.",
    "ipa": "/pɔːr ˈbʌt.ən ˌvɪz.əˈbɪl.ə.ti/",
    "meaningVi": "nút bấm khó nhận thấy hoặc thiếu độ tương phản trên giao diện",
    "definitionEn": "A usability flaw where action buttons blend into the background or are too small to notice.",
    "exampleEn": "Poor button visibility on the checkout screen caused many elderly users to abandon orders.",
    "exampleVi": "Nút bấm khó nhận thấy trên màn hình thanh toán khiến nhiều người lớn tuổi bỏ dở đơn hàng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "low CTA contrast"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-43",
    "word": "readability",
    "pos": "n.",
    "ipa": "/ˌriː.dəˈbɪl.ə.ti/",
    "meaningVi": "khả năng dễ đọc của văn bản trên màn hình",
    "definitionEn": "How effortlessly users can read and comprehend on-screen text based on font size, spacing, and contrast.",
    "exampleEn": "Adequate font size and strong color contrast significantly improve text readability.",
    "exampleVi": "Cỡ chữ phù hợp và độ tương phản màu sắc tốt giúp cải thiện đáng kể khả năng dễ đọc của văn bản.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "legibility"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-44",
    "word": "self-check-in kiosk",
    "pos": "n. phr.",
    "ipa": "/ˌself ˈtʃek.ɪn ˈkiː.ɒsk/",
    "meaningVi": "ki-ốt tự làm thủ tục đăng ký / nhận phòng / khám bệnh",
    "definitionEn": "An interactive touchscreen terminal enabling visitors or patients to register without staff assistance.",
    "exampleEn": "A hospital self-check-in kiosk must feature large text and step-by-step instructions.",
    "exampleVi": "Ki-ốt tự đăng ký tại bệnh viện phải có chữ lớn và hướng dẫn từng bước rõ ràng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "automated terminal"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-45",
    "word": "self-checkout machine",
    "pos": "n. phr.",
    "ipa": "/ˌself ˈtʃek.aʊt məˈʃiːn/",
    "meaningVi": "máy tự thanh toán tại siêu thị hoặc cửa hàng",
    "definitionEn": "An automated retail station where shoppers scan items and pay independently.",
    "exampleEn": "Clear audio prompts make a supermarket self-checkout machine accessible to non-expert shoppers.",
    "exampleVi": "Lời nhắc âm thanh rõ ràng giúp máy tự thanh toán ở siêu thị dễ dùng với cả khách không rành công nghệ.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "automated cashier"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-46",
    "word": "soften criticism",
    "pos": "v. phr.",
    "ipa": "/ˈsɒf.ən ˈkrɪt.ɪ.sɪ.zəm/",
    "meaningVi": "diễn đạt lời phê bình theo cách nhẹ nhàng, mang tính xây dựng hơn",
    "definitionEn": "Using diplomatic or hedging expressions so design feedback feels constructive rather than harsh.",
    "exampleEn": "In peer reviews, designers use modal verbs to soften criticism and encourage collaboration.",
    "exampleVi": "Trong buổi đánh giá chéo, nhà thiết kế dùng động từ khuyết thiếu để làm nhẹ lời phê bình.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "mitigate critique"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-47",
    "word": "swipe",
    "pos": "v.",
    "ipa": "/swaɪp/",
    "meaningVi": "vuốt ngón tay qua màn hình cảm ứng",
    "definitionEn": "To slide a finger rapidly across a touchscreen to scroll or switch items.",
    "exampleEn": "Mobile users swipe left or right to browse product cards effortlessly.",
    "exampleVi": "Người dùng di động vuốt sang trái hoặc phải để duyệt thẻ sản phẩm dễ dàng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "flick",
      "slide"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-48",
    "word": "tangible interaction",
    "pos": "n. phr.",
    "ipa": "/ˈtæn.dʒə.bəl ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác hữu hình (thao tác với vật thể vật lý kết nối dữ liệu số)",
    "definitionEn": "Interacting with digital information by manipulating physical objects and surfaces.",
    "exampleEn": "Interactive museum exhibits use tangible interaction to engage young learners.",
    "exampleVi": "Các khu trưng bày bảo tàng tương tác dùng tương tác hữu hình để thu hút người học nhỏ tuổi.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "physical-digital interaction"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-49",
    "word": "technology friction",
    "pos": "n. phr.",
    "ipa": "/tekˈnɒl.ə.dʒi ˈfrɪk.ʃən/",
    "meaningVi": "sự bất tiện / trở ngại phát sinh khi sử dụng công nghệ",
    "definitionEn": "Any unnecessary step, delay, or confusion that slows a user down while completing a digital task.",
    "exampleEn": "Biometric login reduces technology friction compared with typing complex passwords.",
    "exampleVi": "Đăng nhập sinh trắc học giảm trở ngại sử dụng công nghệ so với việc gõ mật khẩu phức tạp.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UX friction",
      "interaction barrier"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-50",
    "word": "touch interaction",
    "pos": "n. phr.",
    "ipa": "/tʌtʃ ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác bằng thao tác chạm trực tiếp lên màn hình",
    "definitionEn": "Operating an interface directly with finger taps, presses, and swipes.",
    "exampleEn": "Responsive touch interaction requires buttons with sufficient spacing on mobile screens.",
    "exampleVi": "Tương tác chạm nhạy bén đòi hỏi các nút bấm có khoảng cách đủ rộng trên màn hình di động.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "direct-touch input"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-51",
    "word": "unclear navigation",
    "pos": "n. phr.",
    "ipa": "/ʌnˈklɪər ˌnæv.ɪˈɡeɪ.ʃən/",
    "meaningVi": "cơ chế điều hướng không rõ ràng khiến người dùng khó tìm chức năng",
    "definitionEn": "Ambiguous menus or hidden links that leave users lost within a website or app.",
    "exampleEn": "Unclear navigation on a university website prevents students from finding exam schedules.",
    "exampleVi": "Điều hướng không rõ ràng trên website trường đại học khiến sinh viên khó tìm lịch thi.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "poor menu structure"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-52",
    "word": "usability problem",
    "pos": "n. phr.",
    "ipa": "/ˌjuː.zəˈbɪl.ə.ti ˈprɒb.ləm/",
    "meaningVi": "vấn đề về khả năng sử dụng làm giảm hiệu quả thao tác",
    "definitionEn": "A design flaw that makes a digital product difficult, slow, or error-prone for users.",
    "exampleEn": "Tiny text on a payment screen is a serious usability problem for mobile banking users.",
    "exampleVi": "Chữ quá nhỏ trên màn hình thanh toán là vấn đề khả dụng nghiêm trọng với người dùng ngân hàng số.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "usability issue",
      "UX flaw"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-53",
    "word": "user control",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər kənˈtrəʊl/",
    "meaningVi": "quyền kiểm soát chủ động của người dùng (hoàn tác, hủy thao tác...)",
    "definitionEn": "A core HCI principle giving users freedom to undo mistakes, cancel actions, and customize settings.",
    "exampleEn": "Providing an \"Undo\" button enhances user control and reduces anxiety.",
    "exampleVi": "Cung cấp nút \"Hoàn tác\" giúp tăng quyền kiểm soát của người dùng và giảm lo lắng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "user freedom",
      "agency"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-54",
    "word": "user satisfaction",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ˌsæt.ɪsˈfæk.ʃən/",
    "meaningVi": "sự hài lòng của người dùng",
    "definitionEn": "How pleased and comfortable users feel after interacting with a system.",
    "exampleEn": "Fast response times and intuitive workflows directly boost user satisfaction.",
    "exampleVi": "Thời gian phản hồi nhanh và luồng thao tác trực quan trực tiếp nâng cao sự hài lòng của người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "customer delight"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-55",
    "word": "user-friendly",
    "pos": "adj.",
    "ipa": "/ˌjuː.zəˈfrend.li/",
    "meaningVi": "thân thiện, dễ sử dụng với người dùng",
    "definitionEn": "Easy for people—including beginners—to understand, learn, and operate.",
    "exampleEn": "A user-friendly learning platform lets students upload assignments in just two clicks.",
    "exampleVi": "Một nền tảng học tập thân thiện giúp sinh viên tải bài tập lên chỉ với hai cú nhấp chuột.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "intuitive",
      "easy-to-use"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-56",
    "word": "visual hierarchy",
    "pos": "n. phr.",
    "ipa": "/ˈvɪʒ.u.əl ˈhaɪə.rɑː.ki/",
    "meaningVi": "hệ thống phân cấp thị giác (sắp xếp kích thước/màu sắc theo mức độ quan trọng)",
    "definitionEn": "Arranging UI elements by size, contrast, and placement so users notice the most important items first.",
    "exampleEn": "Strong visual hierarchy guides the user’s eye directly to the primary submit button.",
    "exampleVi": "Phân cấp thị giác rõ ràng dẫn mắt người dùng trực tiếp đến nút gửi chính.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "visual prioritization"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-57",
    "word": "voice user interface",
    "pos": "n. phr.",
    "ipa": "/vɔɪs ˈjuː.zər ˈɪn.tə.feɪs/",
    "meaningVi": "giao diện người dùng bằng giọng nói (VUI)",
    "definitionEn": "Speech-recognition technology allowing hands-free interaction through spoken commands.",
    "exampleEn": "A voice user interface enables drivers to set alarms and check routes hands-free.",
    "exampleVi": "Giao diện người dùng bằng giọng nói giúp tài xế đặt báo thức và tra đường mà không cần dùng tay.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "VUI",
      "speech interface"
    ],
    "topic": "Core HCI"
  },
  {
    "id": "u2-58",
    "word": "wearable interaction",
    "pos": "n. phr.",
    "ipa": "/ˈweə.rə.bəl ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác thông qua thiết bị đeo thông minh (smartwatch, vòng đeo sức khỏe)",
    "definitionEn": "Human-computer interaction via body-worn smart devices such as smartwatches or fitness trackers.",
    "exampleEn": "Wearable interaction lets users track heart rate and read alerts at a glance.",
    "exampleVi": "Tương tác qua thiết bị đeo giúp người dùng theo dõi nhịp tim và đọc cảnh báo chỉ bằng một ánh nhìn.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "smartwatch UX"
    ],
    "topic": "HCI Practice"
  },
  {
    "id": "u2-59",
    "word": "omnipresent",
    "pos": "adj.",
    "ipa": "/ˌɒm.nɪˈprez.ənt/",
    "meaningVi": "hiện diện ở khắp mọi nơi (điện toán phổ biến mọi lúc mọi nơi)",
    "definitionEn": "Present everywhere simultaneously, describing modern mobile and IoT computing.",
    "exampleEn": "Mobile technologies and IoT have made computing widespread and omnipresent.",
    "exampleVi": "Công nghệ di động và IoT đã khiến điện toán trở nên phổ biến và hiện diện ở khắp mọi nơi.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "ubiquitous",
      "pervasive"
    ],
    "topic": "LMS HCI Audio"
  },
  {
    "id": "u2-60",
    "word": "eldercare",
    "pos": "n.",
    "ipa": "/ˈel.də.keər/",
    "meaningVi": "chăm sóc người cao tuổi",
    "definitionEn": "Healthcare, daily assistance, and supportive technology designed for senior citizens.",
    "exampleEn": "Future HCI innovations will significantly improve personalized medicine and eldercare.",
    "exampleVi": "Những đổi mới HCI trong tương lai sẽ cải thiện đáng kể y học cá nhân hóa và chăm sóc người cao tuổi.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "senior care"
    ],
    "topic": "LMS HCI Audio"
  },
  {
    "id": "u2-61",
    "word": "non-expert",
    "pos": "adj.",
    "ipa": "/ˌnɒnˈek.spɜːt/",
    "meaningVi": "không chuyên; chưa qua đào tạo kỹ thuật chuyên sâu",
    "definitionEn": "Lacking specialized technical training, requiring intuitive and self-explanatory interfaces.",
    "exampleEn": "In safety-critical environments, systems must be accessible to any non-expert individual.",
    "exampleVi": "Trong môi trường an toàn trọng yếu, hệ thống phải dễ tiếp cận với bất kỳ cá nhân không chuyên nào.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "untrained",
      "layperson"
    ],
    "topic": "LMS HCI Audio"
  },
  {
    "id": "u2-62",
    "word": "AI assistant",
    "pos": "n. phr.",
    "ipa": "/ˌeɪˈaɪ əˈsɪs.tənt/",
    "meaningVi": "trợ lý AI hỗ trợ người dùng tương tác và hoàn thành tác vụ",
    "definitionEn": "An intelligent software agent that answers questions and helps users perform tasks via text or voice.",
    "exampleEn": "An integrated AI assistant guides new students through university course registration.",
    "exampleVi": "Trợ lý AI tích hợp hướng dẫn tân sinh viên qua quy trình đăng ký môn học ở trường đại học.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "virtual assistant"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-63",
    "word": "alert",
    "pos": "n.",
    "ipa": "/əˈlɜːt/",
    "meaningVi": "cảnh báo trên giao diện khi có sự cố hoặc thao tác quan trọng",
    "definitionEn": "An urgent visual or audio warning drawing immediate user attention to an important event.",
    "exampleEn": "A red security alert warns users immediately before sending money to an unknown account.",
    "exampleVi": "Một cảnh báo bảo mật màu đỏ nhắc người dùng ngay trước khi chuyển tiền tới tài khoản lạ.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "warning prompt"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-64",
    "word": "AR/VR interaction",
    "pos": "n. phr.",
    "ipa": "/ˌeɪ.ɑːr ˌviː.ɑːr ˌɪn.təˈræk.ʃən/",
    "meaningVi": "tương tác thông qua công nghệ thực tế tăng cường / thực tế ảo",
    "definitionEn": "Manipulating 3D digital objects and spatial menus using headsets, hand tracking, or controllers.",
    "exampleEn": "Spatial AR/VR interaction allows architecture students to walk inside virtual 3D models.",
    "exampleVi": "Tương tác không gian AR/VR cho phép sinh viên kiến trúc bước đi bên trong mô hình 3D ảo.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "spatial computing UX"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-65",
    "word": "chatbot",
    "pos": "n.",
    "ipa": "/ˈtʃæt.bɒt/",
    "meaningVi": "chương trình trò chuyện tự động hỗ trợ giải đáp người dùng",
    "definitionEn": "An automated conversational program simulating dialogue with users via text or speech.",
    "exampleEn": "A university chatbot answers routine student questions 24/7 on the admissions portal.",
    "exampleVi": "Chatbot của trường đại học giải đáp các câu hỏi thường gặp của sinh viên 24/7 trên cổng tuyển sinh.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "conversational bot"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-66",
    "word": "digital system",
    "pos": "n. phr.",
    "ipa": "/ˈdɪdʒ.ɪ.təl ˈsɪs.təm/",
    "meaningVi": "hệ thống số dựa trên công nghệ (ứng dụng, website, thiết bị thông minh)",
    "definitionEn": "Any technology-based platform, application, website, or smart terminal operated by users.",
    "exampleEn": "Every public digital system should remain intuitive under time pressure.",
    "exampleVi": "Mọi hệ thống số công cộng đều cần giữ được tính trực quan ngay cả dưới áp lực thời gian.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "computing platform"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-67",
    "word": "evaluation",
    "pos": "n.",
    "ipa": "/ɪˌvæl.juˈeɪ.ʃən/",
    "meaningVi": "sự đánh giá / kiểm định chất lượng giao diện và trải nghiệm",
    "definitionEn": "Systematic testing of an interface with real users or heuristics to measure usability.",
    "exampleEn": "Usability evaluation reveals hidden navigation bottlenecks before public launch.",
    "exampleVi": "Đánh giá tính khả dụng giúp phát hiện các điểm nghẽn điều hướng ẩn trước khi ra mắt công chúng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "usability assessment"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-68",
    "word": "financial safety",
    "pos": "n. phr.",
    "ipa": "/faɪˈnæn.ʃəl ˈseɪf.ti/",
    "meaningVi": "an toàn tài chính khi thực hiện giao dịch trên ứng dụng số",
    "definitionEn": "Protection against accidental transfers, fraud, or unauthorized charges in digital payment interfaces.",
    "exampleEn": "Two-step verification strengthens financial safety on mobile banking apps.",
    "exampleVi": "Xác thực hai bước củng cố an toàn tài chính trên các ứng dụng ngân hàng di động.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "transaction security"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-69",
    "word": "icon",
    "pos": "n.",
    "ipa": "/ˈaɪ.kɒn/",
    "meaningVi": "biểu tượng đồ họa đại diện cho chức năng trên giao diện",
    "definitionEn": "A small graphical symbol representing an action, file, or feature on a screen.",
    "exampleEn": "Pairing each toolbar icon with a short text label prevents ambiguity.",
    "exampleVi": "Kết hợp mỗi biểu tượng trên thanh công cụ với một nhãn chữ ngắn giúp tránh sự mơ hồ.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "pictogram",
      "UI symbol"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-70",
    "word": "lack of feedback",
    "pos": "n. phr.",
    "ipa": "/læk ɒv ˈfiːd.bæk/",
    "meaningVi": "thiếu phản hồi hệ thống sau thao tác người dùng",
    "definitionEn": "A usability defect where an interface gives no visual or audio confirmation after an input.",
    "exampleEn": "A complete lack of feedback leaves users unsure whether their form was submitted.",
    "exampleVi": "Việc hoàn toàn thiếu phản hồi khiến người dùng không chắc liệu biểu mẫu của họ đã được nộp chưa.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "unresponsive UI"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-71",
    "word": "menu",
    "pos": "n.",
    "ipa": "/ˈmen.juː/",
    "meaningVi": "trình đơn / thanh danh mục chức năng trên giao diện",
    "definitionEn": "An organized list of commands or navigation options presented to the user.",
    "exampleEn": "Simplifying the main menu helps users locate core settings in seconds.",
    "exampleVi": "Đơn giản hóa trình đơn chính giúp người dùng tìm thấy các cài đặt cốt lõi trong vài giây.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "navigation bar"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-72",
    "word": "notification",
    "pos": "n.",
    "ipa": "/ˌnəʊ.tɪ.fɪˈkeɪ.ʃən/",
    "meaningVi": "thông báo đẩy hoặc tin báo trạng thái từ ứng dụng",
    "definitionEn": "A timely message displayed by an app or system to inform the user of updates or events.",
    "exampleEn": "Excessive push notification alerts can distract students during deep study sessions.",
    "exampleVi": "Quá nhiều cảnh báo thông báo đẩy có thể làm sinh viên mất tập trung trong giờ học sâu.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "status update",
      "push alert"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-73",
    "word": "redesign",
    "pos": "v.",
    "ipa": "/ˌriː.dɪˈzaɪn/",
    "meaningVi": "thiết kế lại giao diện hoặc hệ thống để khắc phục điểm yếu",
    "definitionEn": "To restructure and improve the layout, flow, or aesthetics of an existing product.",
    "exampleEn": "The UX team decided to redesign the hospital kiosk after observing elderly patients struggle.",
    "exampleVi": "Nhóm UX quyết định thiết kế lại ki-ốt bệnh viện sau khi quan sát bệnh nhân lớn tuổi gặp khó khăn.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "overhaul",
      "revamp"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-74",
    "word": "slow feedback",
    "pos": "n. phr.",
    "ipa": "/sləʊ ˈfiːd.bæk/",
    "meaningVi": "phản hồi chậm từ giao diện gây bối rối cho người dùng",
    "definitionEn": "Delayed visual or system response after a click or tap, causing repeated inputs and errors.",
    "exampleEn": "Slow feedback on a ticket-booking screen often leads users to click pay multiple times.",
    "exampleVi": "Phản hồi chậm trên màn hình đặt vé thường khiến người dùng bấm nút thanh toán nhiều lần.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "high UI latency"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-75",
    "word": "tap",
    "pos": "v.",
    "ipa": "/tæp/",
    "meaningVi": "chạm nhẹ ngón tay lên màn hình cảm ứng",
    "definitionEn": "To touch a touchscreen briefly with a fingertip to select or activate an item.",
    "exampleEn": "Passengers simply tap their transit card or phone screen to pass through the gate.",
    "exampleVi": "Hành khách chỉ cần chạm nhẹ thẻ tàu hoặc màn hình điện thoại để đi qua cổng soát vé.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "touch-select"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-76",
    "word": "technical language",
    "pos": "n. phr.",
    "ipa": "/ˈtek.nɪ.kəl ˈlæŋ.ɡwɪdʒ/",
    "meaningVi": "ngôn ngữ chuyên môn / thuật ngữ kỹ thuật khó hiểu với người phổ thông",
    "definitionEn": "Specialized engineering jargon that can confuse everyday users if shown in error dialogs.",
    "exampleEn": "Error dialogs should avoid obscure technical language and offer plain instructions instead.",
    "exampleVi": "Hộp thoại báo lỗi nên tránh ngôn ngữ kỹ thuật khó hiểu và thay bằng hướng dẫn dễ hiểu.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "jargon"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-77",
    "word": "time pressure",
    "pos": "n. phr.",
    "ipa": "/taɪm ˈpreʃ.ər/",
    "meaningVi": "áp lực thời gian khi người dùng phải thao tác gấp",
    "definitionEn": "Stress caused by urgent deadlines or queues while operating a public terminal or interface.",
    "exampleEn": "Passengers buying train tickets under time pressure need bold buttons and minimal steps.",
    "exampleVi": "Hành khách mua vé tàu dưới áp lực thời gian cần các nút bấm rõ nét và số bước tối thiểu.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "urgency stress"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-78",
    "word": "user confidence",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ˈkɒn.fɪ.dəns/",
    "meaningVi": "sự tự tin và yên tâm của người dùng khi thao tác",
    "definitionEn": "The feeling of certainty and safety users experience when an interface behaves predictably.",
    "exampleEn": "Predictable navigation and clear confirmation dialogs build strong user confidence.",
    "exampleVi": "Điều hướng dễ đoán và hộp thoại xác nhận rõ ràng xây dựng sự tự tin vững chắc cho người dùng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "user trust"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-79",
    "word": "user experience analyst",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər ɪkˈspɪə.ri.əns ˈæn.ə.lɪst/",
    "meaningVi": "chuyên viên phân tích trải nghiệm người dùng",
    "definitionEn": "A specialist who researches user behavior, conducts usability tests, and recommends UI improvements.",
    "exampleEn": "A user experience analyst conducts interviews to uncover hidden pain points in an app.",
    "exampleVi": "Chuyên viên phân tích trải nghiệm người dùng thực hiện phỏng vấn để tìm ra điểm bất tiện ẩn trong ứng dụng.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "UX researcher"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u2-80",
    "word": "user with disabilities",
    "pos": "n. phr.",
    "ipa": "/ˈjuː.zər wɪð ˌdɪs.əˈbɪl.ə.tiz/",
    "meaningVi": "người dùng khuyết tật (cần hỗ trợ đọc màn hình, phụ đề, độ tương phản cao)",
    "definitionEn": "An individual with visual, auditory, motor, or cognitive impairments requiring accessible digital design.",
    "exampleEn": "Screen-reader support ensures every user with disabilities can navigate educational portals.",
    "exampleVi": "Hỗ trợ trình đọc màn hình đảm bảo mọi người dùng khuyết tật đều có thể điều hướng cổng giáo dục.",
    "unit": 2,
    "isCoreExamUnit": true,
    "synonyms": [
      "assistive-tech user"
    ],
    "topic": "HCI Word Bank"
  },
  {
    "id": "u3-01",
    "word": "affordable housing",
    "pos": "n. phr.",
    "ipa": "/əˈfɔː.də.bəl ˈhaʊ.zɪŋ/",
    "meaningVi": "nhà ở có mức giá phù hợp / giá phải chăng",
    "definitionEn": "Residential units priced reasonably so low- and middle-income families can live securely.",
    "exampleEn": "Rapidly growing cities must invest in affordable housing for low-income families.",
    "exampleVi": "Các thành phố phát triển nhanh phải đầu tư vào nhà ở giá phải chăng cho các gia đình thu nhập thấp.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "low-cost housing"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-02",
    "word": "climate resilience",
    "pos": "n. phr.",
    "ipa": "/ˈklaɪ.mət rɪˈzɪl.jəns/",
    "meaningVi": "khả năng chống chịu và phục hồi trước tác động của biến đổi khí hậu",
    "definitionEn": "A city’s capacity to prepare for, absorb, and recover from extreme climate events like floods and heatwaves.",
    "exampleEn": "Wetlands and flood protection systems strengthen urban climate resilience.",
    "exampleVi": "Vùng đất ngập nước và hệ thống phòng chống lũ giúp củng cố khả năng chống chịu khí hậu của đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "climate adaptability"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-03",
    "word": "drainage systems",
    "pos": "n. phr.",
    "ipa": "/ˈdreɪ.nɪdʒ ˈsɪs.təmz/",
    "meaningVi": "hệ thống thoát nước đô thị",
    "definitionEn": "Engineered channels, pipes, and permeable surfaces that remove excess rainwater and prevent flooding.",
    "exampleEn": "Modernized drainage systems are vital to prevent severe urban flooding during monsoons.",
    "exampleVi": "Hệ thống thoát nước hiện đại rất quan trọng để ngăn ngập lụt đô thị nghiêm trọng trong mùa mưa.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "stormwater infrastructure"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-04",
    "word": "green infrastructure",
    "pos": "n. phr.",
    "ipa": "/ɡriːn ˈɪn.frəˌstrʌk.tʃər/",
    "meaningVi": "hạ tầng xanh (công viên, mái nhà xanh, vùng ngập nước tự nhiên)",
    "definitionEn": "A planned network of natural and semi-natural spaces managing water, cooling air, and supporting wildlife.",
    "exampleEn": "Cities integrate green infrastructure such as urban parks and bioswales to cool streets.",
    "exampleVi": "Các thành phố tích hợp hạ tầng xanh như công viên đô thị để làm mát đường phố.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "ecological infrastructure"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-05",
    "word": "green roofs",
    "pos": "n. phr.",
    "ipa": "/ɡriːn ruːfs/",
    "meaningVi": "mái nhà xanh; mái công trình có phủ cây xanh",
    "definitionEn": "Building rooftops partially or completely covered with vegetation to absorb rainwater and heat.",
    "exampleEn": "Installing green roofs helps buildings insulate interiors and reduce stormwater runoff.",
    "exampleVi": "Lắp đặt mái nhà xanh giúp công trình cách nhiệt nội thất và giảm dòng chảy nước mưa.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "living roofs",
      "vegetated rooftops"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-06",
    "word": "heatwaves",
    "pos": "n.",
    "ipa": "/ˈhiːt.weɪvz/",
    "meaningVi": "các đợt nắng nóng kéo dài hoặc gay gắt",
    "definitionEn": "Prolonged periods of abnormally hot weather exacerbated in dense concrete cities.",
    "exampleEn": "Tree-lined avenues protect vulnerable residents during extreme summer heatwaves.",
    "exampleVi": "Những đại lộ rợp bóng cây bảo vệ cư dân dễ tổn thương trong các đợt nắng nóng mùa hè gay gắt.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "extreme heat events"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-07",
    "word": "housing shortage",
    "pos": "n. phr.",
    "ipa": "/ˈhaʊ.zɪŋ ˈʃɔː.tɪdʒ/",
    "meaningVi": "tình trạng thiếu hụt nhà ở",
    "definitionEn": "A deficit where the demand for residential homes exceeds the available supply in a city.",
    "exampleEn": "Rural-to-urban migration often triggers an acute housing shortage in megacities.",
    "exampleVi": "Di cư từ nông thôn ra thành thị thường gây ra tình trạng thiếu hụt nhà ở gay gắt tại các siêu đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "housing crisis",
      "shelter deficit"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-08",
    "word": "inclusive city",
    "pos": "n. phr.",
    "ipa": "/ɪnˈkluː.sɪv ˈsɪt.i/",
    "meaningVi": "thành phố bao trùm, bảo đảm sự tham gia và tiếp cận của mọi nhóm người",
    "definitionEn": "An urban environment designed so all residents—regardless of income, age, or ability—enjoy equal access.",
    "exampleEn": "An inclusive city provides barrier-free public transport and equitable basic services.",
    "exampleVi": "Một thành phố bao trùm cung cấp giao thông công cộng không rào cản và dịch vụ cơ bản công bằng.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "equitable city",
      "fair city"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-09",
    "word": "informal settlements",
    "pos": "n. phr.",
    "ipa": "/ɪnˈfɔː.məl ˈset.əl.mənts/",
    "meaningVi": "các khu định cư / khu dân cư phi chính thức hình thành tự phát",
    "definitionEn": "Unplanned residential areas lacking legal tenure, clean water, or adequate sanitation infrastructure.",
    "exampleEn": "Without affordable housing, millions of newcomers are forced into informal settlements.",
    "exampleVi": "Nếu thiếu nhà ở giá phải chăng, hàng triệu người mới đến buộc phải sống trong các khu định cư tự phát.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "unplanned neighborhoods",
      "shantytowns"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-10",
    "word": "integrated urban ecosystems",
    "pos": "n. phr.",
    "ipa": "/ˈɪn.tɪ.ɡreɪ.tɪd ˈɜː.bən ˈiː.kəʊˌsɪs.təmz/",
    "meaningVi": "các hệ sinh thái đô thị tích hợp",
    "definitionEn": "Holistic city networks connecting green spaces, water cycles, clean energy, and human communities.",
    "exampleEn": "Planners view sustainable cities as integrated urban ecosystems rather than isolated buildings.",
    "exampleVi": "Các nhà quy hoạch xem đô thị bền vững là hệ sinh thái đô thị tích hợp chứ không phải các tòa nhà rời rạc.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "urban ecological networks"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-11",
    "word": "livable city",
    "pos": "n. phr.",
    "ipa": "/ˈlɪv.ə.bəl ˈsɪt.i/",
    "meaningVi": "thành phố đáng sống",
    "definitionEn": "A safe, healthy, walkable urban environment offering high quality of life to all residents.",
    "exampleEn": "Clean air, safe bike lanes, and community gardens are hallmarks of a livable city.",
    "exampleVi": "Không khí sạch, làn xe đạp an toàn và vườn cộng đồng là dấu ấn của một thành phố đáng sống.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "people-centered city"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-12",
    "word": "low-carbon city",
    "pos": "n. phr.",
    "ipa": "/ˌləʊ ˈkɑː.bən ˈsɪt.i/",
    "meaningVi": "thành phố phát thải carbon thấp",
    "definitionEn": "A city powered by renewable energy and public transit to minimize greenhouse gas emissions.",
    "exampleEn": "Electrifying public buses is a major step toward building a low-carbon city.",
    "exampleVi": "Điện hóa xe buýt công cộng là bước tiến lớn hướng tới xây dựng thành phố phát thải carbon thấp.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "climate-neutral city"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-13",
    "word": "megacity",
    "pos": "n.",
    "ipa": "/ˈmeɡ.ə.sɪt.i/",
    "meaningVi": "siêu đô thị; thành phố có quy mô dân số rất lớn (trên 10 triệu dân)",
    "definitionEn": "A vast metropolitan area typically inhabited by more than ten million residents.",
    "exampleEn": "Managing waste and traffic congestion is a daily challenge in every modern megacity.",
    "exampleVi": "Quản lý rác thải và ùn tắc giao thông là thách thức hằng ngày ở mọi siêu đô thị hiện đại.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "metropolis"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-14",
    "word": "nature-based solutions",
    "pos": "n. phr.",
    "ipa": "/ˈneɪ.tʃər beɪst səˈluː.ʃənz/",
    "meaningVi": "các giải pháp dựa vào thiên nhiên",
    "definitionEn": "Using natural ecosystems such as mangroves, wetlands, and urban forests to solve climate challenges.",
    "exampleEn": "Restoring coastal wetlands is one of the most cost-effective nature-based solutions against floods.",
    "exampleVi": "Phục hồi vùng ngập nước ven biển là một trong những giải pháp dựa vào thiên nhiên hiệu quả nhất chống lũ.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "ecological solutions"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-15",
    "word": "overcrowding",
    "pos": "n.",
    "ipa": "/ˌəʊ.vəˈkraʊ.dɪŋ/",
    "meaningVi": "tình trạng quá đông đúc / quá tải dân số",
    "definitionEn": "Excessive population concentration in a limited space that strains housing and public services.",
    "exampleEn": "Severe overcrowding puts heavy pressure on hospitals, schools, and clean water systems.",
    "exampleVi": "Tình trạng quá tải dân số nghiêm trọng gây áp lực nặng nề lên bệnh viện, trường học và hệ thống nước sạch.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "overpopulation",
      "congestion"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-16",
    "word": "smart traffic technology",
    "pos": "n. phr.",
    "ipa": "/smɑːt ˈtræf.ɪk tekˈnɒl.ə.dʒi/",
    "meaningVi": "công nghệ giao thông thông minh",
    "definitionEn": "AI sensors and adaptive signals that optimize vehicle flow and reduce urban traffic congestion.",
    "exampleEn": "Cities deploy smart traffic technology to adjust signal timing in real time.",
    "exampleVi": "Các thành phố triển khai công nghệ giao thông thông minh để điều chỉnh đèn tín hiệu theo thời gian thực.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "intelligent transport systems"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-17",
    "word": "social inclusion",
    "pos": "n. phr.",
    "ipa": "/ˈsəʊ.ʃəl ɪnˈkluː.ʒən/",
    "meaningVi": "sự hòa nhập xã hội",
    "definitionEn": "Ensuring disadvantaged and marginalized groups can participate fully in civic and economic life.",
    "exampleEn": "Accessible public parks and affordable transit foster social inclusion across neighborhoods.",
    "exampleVi": "Công viên công cộng dễ tiếp cận và giao thông giá rẻ thúc đẩy sự hòa nhập xã hội giữa các khu dân cư.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "civic equity"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-18",
    "word": "sustainable mobility",
    "pos": "n. phr.",
    "ipa": "/səˈsteɪ.nə.bəl məʊˈbɪl.ə.ti/",
    "meaningVi": "hình thức di chuyển / giao thông bền vững",
    "definitionEn": "Low-emission transportation options including walking, cycling, metro rail, and electric buses.",
    "exampleEn": "Expanding protected bike lanes encourages sustainable mobility and cleaner urban air.",
    "exampleVi": "Mở rộng làn đường xe đạp an toàn khuyến khích giao thông bền vững và không khí đô thị sạch hơn.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "green transport"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-19",
    "word": "sustainable urban design",
    "pos": "n. phr.",
    "ipa": "/səˈsteɪ.nə.bəl ˈɜː.bən dɪˈzaɪn/",
    "meaningVi": "thiết kế đô thị bền vững",
    "definitionEn": "Planning cities to balance ecological health, resource efficiency, and long-term human well-being.",
    "exampleEn": "Sustainable urban design combines compact neighborhoods, renewable energy, and green spaces.",
    "exampleVi": "Thiết kế đô thị bền vững kết hợp khu dân cư nén, năng lượng tái tạo và không gian xanh.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "eco-urbanism"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-20",
    "word": "traffic congestion",
    "pos": "n. phr.",
    "ipa": "/ˈtræf.ɪk kənˈdʒes.tʃən/",
    "meaningVi": "tình trạng ùn tắc giao thông",
    "definitionEn": "Slow speeds, long queues, and gridlock caused by excessive private cars on road networks.",
    "exampleEn": "Heavy reliance on private cars worsens traffic congestion and air pollution.",
    "exampleVi": "Sự phụ thuộc quá mức vào ô tô cá nhân làm trầm trọng thêm ùn tắc giao thông và ô nhiễm không khí.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "gridlock",
      "traffic jams"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-21",
    "word": "transit-oriented development",
    "pos": "n. phr.",
    "ipa": "/ˈtræn.zɪt ˈɔː.ri.en.tɪd dɪˈvel.əp.mənt/",
    "meaningVi": "phát triển đô thị định hướng giao thông công cộng (TOD)",
    "definitionEn": "Clustering housing, offices, and shops within walking distance of high-capacity public transport hubs.",
    "exampleEn": "Transit-oriented development reduces car dependency by placing homes near metro stations.",
    "exampleVi": "Phát triển đô thị định hướng giao thông công cộng giảm phụ thuộc ô tô nhờ đặt nhà ở gần ga tàu điện.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "TOD"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-22",
    "word": "urban density",
    "pos": "n. phr.",
    "ipa": "/ˈɜː.bən ˈden.sə.ti/",
    "meaningVi": "mật độ đô thị / mật độ dân cư đô thị",
    "definitionEn": "The number of residents or buildings concentrated within a given unit of city land.",
    "exampleEn": "Well-planned urban density lowers land consumption and supports efficient public transit.",
    "exampleVi": "Mật độ đô thị được quy hoạch tốt giúp giảm tiêu thụ đất và hỗ trợ giao thông công cộng hiệu quả.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "compactness"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-23",
    "word": "urban heat island effect",
    "pos": "n. phr.",
    "ipa": "/ˈɜː.bən hiːt ˈaɪ.lənd ɪˌfekt/",
    "meaningVi": "hiệu ứng đảo nhiệt đô thị",
    "definitionEn": "The phenomenon where asphalt and concrete cities trap heat and become much hotter than rural areas.",
    "exampleEn": "Planting street trees and green roofs mitigates the urban heat island effect.",
    "exampleVi": "Trồng cây xanh đường phố và mái nhà xanh giúp giảm nhẹ hiệu ứng đảo nhiệt đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "city heat trapping"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-24",
    "word": "urban sprawl",
    "pos": "n. phr.",
    "ipa": "/ˈɜː.bən sprɔːl/",
    "meaningVi": "tình trạng đô thị mở rộng tràn lan, thiếu kiểm soát",
    "definitionEn": "Uncontrolled, low-density outward expansion of cities into surrounding farmland and natural habitats.",
    "exampleEn": "A compact city uses land efficiently and reduces destructive urban sprawl.",
    "exampleVi": "Một thành phố nén sử dụng đất hiệu quả và giảm tình trạng đô thị mở rộng tràn lan.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "uncontrolled urban expansion"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-25",
    "word": "urbanization",
    "pos": "n.",
    "ipa": "/ˌɜː.bən.aɪˈzeɪ.ʃən/",
    "meaningVi": "quá trình đô thị hóa (dịch chuyển dân cư từ nông thôn ra thành thị)",
    "definitionEn": "The demographic shift of populations moving from rural areas into growing towns and cities.",
    "exampleEn": "Urbanization is rapidly transforming the planet, with billions expected to live in cities by 2050.",
    "exampleVi": "Đô thị hóa đang biến đổi nhanh chóng hành tinh, với hàng tỷ người dự kiến sống ở thành phố vào năm 2050.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "city growth",
      "rural-to-city migration"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-26",
    "word": "walkable streets",
    "pos": "n. phr.",
    "ipa": "/ˈwɔː.kə.bəl striːts/",
    "meaningVi": "đường phố thuận tiện và an toàn cho người đi bộ",
    "definitionEn": "Pedestrian-friendly streets with wide shaded sidewalks, safe crossings, and nearby amenities.",
    "exampleEn": "Walkable streets encourage daily exercise and vibrant neighborhood commerce.",
    "exampleVi": "Đường phố thân thiện cho người đi bộ khuyến khích vận động hằng ngày và thương mại khu phố sôi động.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "pedestrian-friendly streets"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-27",
    "word": "water scarcity",
    "pos": "n. phr.",
    "ipa": "/ˈwɔː.tər ˈskeə.sə.ti/",
    "meaningVi": "tình trạng khan hiếm nước sạch",
    "definitionEn": "Insufficient freshwater resources to meet human and ecological demands in an area.",
    "exampleEn": "Rainwater harvesting and greywater recycling help dry cities combat water scarcity.",
    "exampleVi": "Thu gom nước mưa và tái chế nước xám giúp các thành phố khô hạn chống lại tình trạng khan hiếm nước.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "water shortage"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-28",
    "word": "wetlands",
    "pos": "n.",
    "ipa": "/ˈwet.lændz/",
    "meaningVi": "vùng đất ngập nước (hấp thụ nước lũ và lọc nước tự nhiên)",
    "definitionEn": "Marshy natural ecosystems that act as biological sponges, absorbing floodwaters and supporting biodiversity.",
    "exampleEn": "Preserving natural wetlands around river deltas protects coastal cities from storm surges.",
    "exampleVi": "Bảo tồn vùng đất ngập nước tự nhiên quanh châu thổ sông giúp bảo vệ đô thị ven biển khỏi triều cường.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "marshes",
      "floodplains"
    ],
    "topic": "Urban Design"
  },
  {
    "id": "u3-29",
    "word": "livability",
    "pos": "n.",
    "ipa": "/ˌlɪv.əˈbɪl.ə.ti/",
    "meaningVi": "khả năng sống tốt / mức độ đáng sống của đô thị",
    "definitionEn": "The sum of factors—safety, clean environment, healthcare, transit—that add up to a community’s quality of life.",
    "exampleEn": "A high quality of life reflects strong urban livability.",
    "exampleVi": "Chất lượng cuộc sống cao phản ánh mức độ đáng sống mạnh mẽ của đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "quality of living"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-30",
    "word": "sustainability",
    "pos": "n.",
    "ipa": "/səˌsteɪ.nəˈbɪl.ə.ti/",
    "meaningVi": "tính bền vững / sự phát triển bền vững",
    "definitionEn": "Meeting present human needs without compromising ecological balance or resources for future generations.",
    "exampleEn": "Long-term urban planning aims to achieve environmental and social sustainability.",
    "exampleVi": "Quy hoạch đô thị dài hạn hướng tới việc đạt được tính bền vững về môi trường và xã hội.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "ecological balance"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-31",
    "word": "compact city",
    "pos": "n. phr.",
    "ipa": "/kəmˈpækt ˈsɪt.i/",
    "meaningVi": "mô hình thành phố nén (mật độ hợp lý, sử dụng đất hiệu quả)",
    "definitionEn": "An urban planning model featuring higher density, mixed land use, and public transit to curb sprawl.",
    "exampleEn": "A compact city uses land efficiently and reduces urban sprawl.",
    "exampleVi": "Một thành phố nén sử dụng đất hiệu quả và giảm sự bành trướng đô thị tràn lan.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "high-density mixed-use city"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-32",
    "word": "environmental degradation",
    "pos": "n. phr.",
    "ipa": "/ɪnˌvaɪ.rənˈmen.təl ˌdeɡ.rəˈdeɪ.ʃən/",
    "meaningVi": "sự suy thoái môi trường do ô nhiễm và cạn kiệt tài nguyên",
    "definitionEn": "The deterioration of ecosystems through air and water pollution, habitat destruction, and resource depletion.",
    "exampleEn": "Unchecked air and water pollution lead directly to severe environmental degradation.",
    "exampleVi": "Ô nhiễm không khí và nguồn nước không kiểm soát dẫn trực tiếp đến suy thoái môi trường nghiêm trọng.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "ecological deterioration"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-33",
    "word": "habitats",
    "pos": "n.",
    "ipa": "/ˈhæb.ɪ.tæts/",
    "meaningVi": "môi trường sống tự nhiên của động thực vật",
    "definitionEn": "The natural home or ecological environment of wild plants, animals, and organisms.",
    "exampleEn": "Protecting wildlife habitats is essential for maintaining ecological balance.",
    "exampleVi": "Bảo vệ môi trường sống của động vật hoang dã là thiết yếu để duy trì cân bằng sinh thái.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "natural ecosystems"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-34",
    "word": "thrive",
    "pos": "v.",
    "ipa": "/θraɪv/",
    "meaningVi": "phát triển thịnh vượng, phát triển mạnh mẽ",
    "definitionEn": "To grow, prosper, and flourish healthily and vigorously.",
    "exampleEn": "Well-designed public spaces help local communities thrive socially and economically.",
    "exampleVi": "Các không gian công cộng được thiết kế tốt giúp cộng đồng địa phương phát triển thịnh vượng.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "flourish",
      "prosper"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-35",
    "word": "biodiversity loss",
    "pos": "n. phr.",
    "ipa": "/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti lɒs/",
    "meaningVi": "sự suy giảm / mất đa dạng sinh học",
    "definitionEn": "The decline or extinction of plant and animal species worldwide or within a local ecosystem.",
    "exampleEn": "Deforestation and industrial pollution contribute to biodiversity loss worldwide.",
    "exampleVi": "Nạn phá rừng và ô nhiễm công nghiệp góp phần gây ra sự mất đa dạng sinh học trên toàn thế giới.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "species decline"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-36",
    "word": "mitigation",
    "pos": "n.",
    "ipa": "/ˌmɪt.ɪˈɡeɪ.ʃən/",
    "meaningVi": "sự giảm nhẹ / giảm thiểu tác động (đặc biệt là biến đổi khí hậu)",
    "definitionEn": "Actions taken to reduce the severity, risk, or harmful impact of climate change and disasters.",
    "exampleEn": "Flood prevention strategies and clean energy are vital parts of climate change mitigation.",
    "exampleVi": "Chiến lược phòng chống lũ và năng lượng sạch là phần thiết yếu của việc giảm nhẹ biến đổi khí hậu.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "risk reduction",
      "alleviation"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-37",
    "word": "infrastructure strain",
    "pos": "n. phr.",
    "ipa": "/ˈɪn.frəˌstrʌk.tʃər streɪn/",
    "meaningVi": "áp lực / sự quá tải lên cơ sở hạ tầng",
    "definitionEn": "Excessive demand placed on roads, power grids, water supply, and housing due to rapid population growth.",
    "exampleEn": "Rapid urban growth can cause severe infrastructure strain on transport and housing systems.",
    "exampleVi": "Tăng trưởng đô thị quá nhanh có thể gây quá tải hạ tầng nghiêm trọng lên giao thông và nhà ở.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "system overload"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-38",
    "word": "biodiversity",
    "pos": "n.",
    "ipa": "/ˌbaɪ.əʊ.daɪˈvɜː.sə.ti/",
    "meaningVi": "đa dạng sinh học (sự phong phú của các loài sinh vật trên Trái Đất)",
    "definitionEn": "The variety of plant and animal life on Earth or within a particular habitat.",
    "exampleEn": "Urbanization is rapidly transforming the world, impacting biodiversity and natural ecosystems.",
    "exampleVi": "Đô thị hóa đang biến đổi nhanh thế giới, tác động mạnh tới đa dạng sinh học và các hệ sinh thái tự nhiên.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "ecological variety"
    ],
    "topic": "LMS Urban Quiz"
  },
  {
    "id": "u3-39",
    "word": "air pollution",
    "pos": "n. phr.",
    "ipa": "/eər pəˈluː.ʃən/",
    "meaningVi": "ô nhiễm không khí đô thị",
    "definitionEn": "Harmful gases and fine particulate matter contaminating the urban atmosphere.",
    "exampleEn": "Transitioning to electric transit significantly reduces urban air pollution.",
    "exampleVi": "Chuyển đổi sang giao thông công cộng chạy điện giúp giảm đáng kể ô nhiễm không khí đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "smog",
      "atmospheric contamination"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-40",
    "word": "bike lanes",
    "pos": "n. phr.",
    "ipa": "/baɪk leɪnz/",
    "meaningVi": "làn đường dành riêng cho xe đạp",
    "definitionEn": "Dedicated street corridors separated or marked specifically for safe cycling.",
    "exampleEn": "Protected bike lanes make daily cycling safer for commuters of all ages.",
    "exampleVi": "Làn đường xe đạp có dải phân cách bảo vệ giúp việc đạp xe hằng ngày an toàn hơn cho mọi lứa tuổi.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "cycling tracks"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-41",
    "word": "clean energy",
    "pos": "n. phr.",
    "ipa": "/kliːn ˈen.ə.dʒi/",
    "meaningVi": "năng lượng sạch (mặt trời, gió, không phát thải ô nhiễm)",
    "definitionEn": "Electricity generated from renewable, zero-emission sources like solar and wind.",
    "exampleEn": "Powering metro networks with clean energy cuts municipal carbon footprints.",
    "exampleVi": "Vận hành mạng lưới tàu điện bằng năng lượng sạch giúp cắt giảm dấu chân carbon của thành phố.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "renewable energy"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-42",
    "word": "community gardens",
    "pos": "n. phr.",
    "ipa": "/kəˈmjuː.nə.ti ˈɡɑː.dənz/",
    "meaningVi": "vườn cộng đồng trong khu dân cư đô thị",
    "definitionEn": "Shared neighborhood plots where city residents cultivate vegetables, herbs, and plants together.",
    "exampleEn": "Neighborhood community gardens improve food security and strengthen social bonds.",
    "exampleVi": "Các khu vườn cộng đồng cải thiện an ninh lương thực và thắt chặt gắn kết xã hội.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "shared urban gardens"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-43",
    "word": "flood protection systems",
    "pos": "n. phr.",
    "ipa": "/flʌd prəˈtek.ʃən ˈsɪs.təmz/",
    "meaningVi": "hệ thống công trình và giải pháp bảo vệ / phòng chống lũ lụt",
    "definitionEn": "Integrated levees, retention basins, tidal barriers, and drainage channels defending cities from floods.",
    "exampleEn": "Coastal metropolises invest heavily in flood protection systems as sea levels rise.",
    "exampleVi": "Các đô thị ven biển đầu tư mạnh vào hệ thống phòng chống lũ khi mực nước biển dâng cao.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "flood defenses"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-44",
    "word": "green spaces",
    "pos": "n. phr.",
    "ipa": "/ɡriːn ˈspeɪ.sɪz/",
    "meaningVi": "không gian xanh (công viên, vườn hoa, hành lang cây xanh đô thị)",
    "definitionEn": "Open urban land covered with grass, trees, and vegetation accessible for recreation and cooling.",
    "exampleEn": "Expanding urban green spaces improves mental health and lowers neighborhood temperatures.",
    "exampleVi": "Mở rộng không gian xanh đô thị giúp cải thiện sức khỏe tinh thần và hạ nhiệt khu dân cư.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "urban parks"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-45",
    "word": "housing crisis",
    "pos": "n. phr.",
    "ipa": "/ˈhaʊ.zɪŋ ˈkraɪ.sɪs/",
    "meaningVi": "khủng hoảng nhà ở (giá nhà quá cao và thiếu nguồn cung nghiêm trọng)",
    "definitionEn": "A severe shortage of affordable, safe homes forcing residents into overcrowded or insecure living conditions.",
    "exampleEn": "Soaring rents and land speculation have deepened the urban housing crisis.",
    "exampleVi": "Giá thuê tăng vọt và đầu cơ đất đai đã làm trầm trọng thêm cuộc khủng hoảng nhà ở đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "shelter crisis"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-46",
    "word": "infrastructure",
    "pos": "n.",
    "ipa": "/ˈɪn.frəˌstrʌk.tʃər/",
    "meaningVi": "cơ sở hạ tầng (đường sá, điện, nước, viễn thông, giao thông công cộng)",
    "definitionEn": "The foundational physical and digital networks—roads, transit, power, water—needed for a city to function.",
    "exampleEn": "Resilient public infrastructure forms the backbone of every thriving modern city.",
    "exampleVi": "Cơ sở hạ tầng công cộng bền bỉ tạo nên xương sống của mọi thành phố hiện đại thịnh vượng.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "civic facilities"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-47",
    "word": "noise pollution",
    "pos": "n. phr.",
    "ipa": "/nɔɪz pəˈluː.ʃən/",
    "meaningVi": "ô nhiễm tiếng ồn đô thị",
    "definitionEn": "Harmful or disruptive levels of environmental sound from traffic, construction, and industry.",
    "exampleEn": "Electric buses and green sound barriers help reduce street-level noise pollution.",
    "exampleVi": "Xe buýt điện và hàng rào cây xanh cách âm giúp giảm ô nhiễm tiếng ồn trên đường phố.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "acoustic pollution"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-48",
    "word": "people-centered city",
    "pos": "n. phr.",
    "ipa": "/ˈpiː.pəl ˈsen.təd ˈsɪt.i/",
    "meaningVi": "thành phố lấy con người làm trung tâm (ưu tiên người đi bộ và phúc lợi cư dân)",
    "definitionEn": "Urban planning prioritizing human well-being, walkability, and community spaces over private car traffic.",
    "exampleEn": "A people-centered city reclaims asphalt parking lots for shaded plazas and playgrounds.",
    "exampleVi": "Thành phố lấy con người làm trung tâm chuyển đổi bãi đỗ xe nhựa đường thành quảng trường rợp bóng mát.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "human-scale city"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-49",
    "word": "poor waste management",
    "pos": "n. phr.",
    "ipa": "/pɔːr weɪst ˈmæn.ɪdʒ.mənt/",
    "meaningVi": "công tác quản lý và xử lý chất thải kém hiệu quả",
    "definitionEn": "Inadequate collection, sorting, or treatment of municipal garbage leading to blocked drains and pollution.",
    "exampleEn": "Poor waste management clogs storm drains and worsens disease outbreaks after floods.",
    "exampleVi": "Quản lý chất thải kém làm tắc cống thoát nước mưa và làm nặng thêm dịch bệnh sau lũ lụt.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "inadequate sanitation"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-50",
    "word": "public transport",
    "pos": "n. phr.",
    "ipa": "/ˈpʌb.lɪk ˈtræns.pɔːt/",
    "meaningVi": "giao thông công cộng (tàu điện, xe buýt nhanh...)",
    "definitionEn": "Shared passenger transit services such as metro trains, trams, and buses available to the general public.",
    "exampleEn": "Reliable public transport offers commuters an affordable alternative to private cars.",
    "exampleVi": "Giao thông công cộng đáng tin cậy mang lại cho người đi làm giải pháp thay thế tiết kiệm cho ô tô cá nhân.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "mass transit"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-51",
    "word": "smart city",
    "pos": "n. phr.",
    "ipa": "/smɑːt ˈsɪt.i/",
    "meaningVi": "thành phố thông minh (ứng dụng dữ liệu số và IoT để tối ưu vận hành đô thị)",
    "definitionEn": "A municipality using IoT sensors, urban data, and digital systems to manage resources and public services efficiently.",
    "exampleEn": "A smart city analyzes real-time urban data to optimize street lighting and energy grids.",
    "exampleVi": "Một thành phố thông minh phân tích dữ liệu đô thị thời gian thực để tối ưu chiếu sáng và lưới điện.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "connected city"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-52",
    "word": "unequal access",
    "pos": "n. phr.",
    "ipa": "/ʌnˈiː.kwəl ˈæk.ses/",
    "meaningVi": "khả năng tiếp cận không bình đẳng đối với dịch vụ và hạ tầng đô thị",
    "definitionEn": "Social disparity in which low-income neighborhoods receive poorer transit, parks, or healthcare.",
    "exampleEn": "Inclusive urban planning eliminates unequal access to clean water and green parks.",
    "exampleVi": "Quy hoạch đô thị bao trùm xóa bỏ sự tiếp cận bất bình đẳng đối với nước sạch và công viên xanh.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "spatial inequality"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-53",
    "word": "urban planning",
    "pos": "n. phr.",
    "ipa": "/ˈɜː.bən ˈplæn.ɪŋ/",
    "meaningVi": "quy hoạch đô thị",
    "definitionEn": "The technical and political process of designing land use, infrastructure, and transport networks in cities.",
    "exampleEn": "Forward-looking urban planning balances compact housing with wildlife conservation.",
    "exampleVi": "Quy hoạch đô thị có tầm nhìn cân bằng giữa nhà ở nén và bảo tồn thiên nhiên hoang dã.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "city planning",
      "town planning"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u3-54",
    "word": "waste recycling",
    "pos": "n. phr.",
    "ipa": "/weɪst ˌriːˈsaɪ.klɪŋ/",
    "meaningVi": "hoạt động tái chế chất thải",
    "definitionEn": "Processing discarded materials like plastic, paper, and metal into reusable raw resources.",
    "exampleEn": "Convenient sorting bins in public plazas boost municipal waste recycling rates.",
    "exampleVi": "Thùng phân loại rác tiện lợi tại quảng trường công cộng giúp tăng tỷ lệ tái chế chất thải đô thị.",
    "unit": 3,
    "isCoreExamUnit": false,
    "synonyms": [
      "material recovery"
    ],
    "topic": "Urban Word Bank"
  },
  {
    "id": "u4-01",
    "word": "modern architecture",
    "pos": "n. phr.",
    "ipa": "/ˈmɒd.ən ˈɑː.kɪ.tek.tʃər/",
    "meaningVi": "kiến trúc hiện đại: phong cách đề cao sự tối giản, công năng và vật liệu mới",
    "definitionEn": "A 20th-century architectural style emphasizing simplicity, functionality, clean lines, and minimal ornament.",
    "exampleEn": "Modern architecture emphasizes simplicity, functionality, and the rejection of excessive decoration.",
    "exampleVi": "Kiến trúc hiện đại nhấn mạnh sự đơn giản, tính công năng và loại bỏ trang trí rườm rà.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "modernist design"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-02",
    "word": "contemporary architecture",
    "pos": "n. phr.",
    "ipa": "/kənˈtem.pər.ər.i ˈɑː.kɪ.tek.tʃər/",
    "meaningVi": "kiến trúc đương đại: phản ánh xu hướng thiết kế hiện tại và công nghệ tiên tiến",
    "definitionEn": "Architecture of the present day reflecting evolving design trends, diverse forms, and sustainable technology.",
    "exampleEn": "Contemporary architecture reflects current design trends and evolving sustainable technologies.",
    "exampleVi": "Kiến trúc đương đại phản ánh các xu hướng thiết kế hiện tại và công nghệ bền vững đang phát triển.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "present-day architecture"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-03",
    "word": "modernism",
    "pos": "n.",
    "ipa": "/ˈmɒd.ən.ɪ.zəm/",
    "meaningVi": "chủ nghĩa hiện đại (đề cao công năng, hình khối tinh gọn và vật liệu công nghiệp)",
    "definitionEn": "An influential 20th-century art and architectural movement prioritizing function and new materials over tradition.",
    "exampleEn": "Modernism emphasizes simplicity, functionality, and the innovative use of steel, glass, and concrete.",
    "exampleVi": "Chủ nghĩa hiện đại nhấn mạnh sự đơn giản, tính công năng và việc sử dụng sáng tạo thép, kính và bê tông.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "modernist movement"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-04",
    "word": "form follows function",
    "pos": "n. phr.",
    "ipa": "/fɔːm ˈfɒl.əʊz ˈfʌŋk.ʃən/",
    "meaningVi": "hình thức đi sau công năng: hình dáng tòa nhà phải xuất phát từ mục đích sử dụng",
    "definitionEn": "The core modernist principle stating that a building’s shape should be driven primarily by its intended purpose.",
    "exampleEn": "The idea that a building’s shape should reflect its purpose is known as form follows function.",
    "exampleVi": "Quan điểm cho rằng hình dáng tòa nhà phải phản ánh mục đích sử dụng được gọi là hình thức đi sau công năng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "functionalist principle"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-05",
    "word": "industrialization",
    "pos": "n.",
    "ipa": "/ɪnˌdʌs.tri.ə.laɪˈzeɪ.ʃən/",
    "meaningVi": "sự công nghiệp hóa (giúp sản xuất hàng loạt thép, kính và bê tông)",
    "definitionEn": "Large-scale mechanized manufacturing that enabled mass production of modern building materials.",
    "exampleEn": "Mass production of steel and glass building materials increased rapidly due to industrialization.",
    "exampleVi": "Việc sản xuất hàng loạt vật liệu xây dựng bằng thép và kính gia tăng nhanh chóng nhờ công nghiệp hóa.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "mass manufacturing"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-06",
    "word": "expressionist",
    "pos": "adj.",
    "ipa": "/ɪkˈspreʃ.ən.ɪst/",
    "meaningVi": "thuộc trường phái biểu hiện (tập trung vào cảm xúc mạnh và hình khối ấn tượng)",
    "definitionEn": "Architectural approach using dramatic, sculptural, and emotional forms to evoke strong feelings.",
    "exampleEn": "An expressionist architect focuses on emotional impact and dramatic sculptural forms.",
    "exampleVi": "Một kiến trúc sư trường phái biểu hiện tập trung vào tác động cảm xúc và các hình khối điêu khắc ấn tượng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "emotionally expressive"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-07",
    "word": "constructivist",
    "pos": "adj.",
    "ipa": "/kənˈstrʌk.tɪ.vɪst/",
    "meaningVi": "thuộc trường phái kiến tạo (nhấn mạnh kết cấu, hình học trừu tượng và vật liệu công nghiệp)",
    "definitionEn": "An avant-garde architectural movement highlighting exposed structure, abstract geometry, and industrial materials.",
    "exampleEn": "A constructivist architect often emphasizes structure, abstract geometry, and industrial materials.",
    "exampleVi": "Kiến trúc sư trường phái kiến tạo thường nhấn mạnh kết cấu, hình học trừu tượng và vật liệu công nghiệp.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "structural-geometric"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-08",
    "word": "revivalist styles",
    "pos": "n. phr.",
    "ipa": "/rɪˈvaɪ.vəl.ɪst staɪlz/",
    "meaningVi": "các phong cách phục hưng / hoài cổ (đưa chi tiết lịch sử trở lại kiến trúc)",
    "definitionEn": "Architectural movements such as Gothic Revival or Neoclassical that reintroduce historical design motifs.",
    "exampleEn": "Revivalist styles bring back historical architectural elements from classical eras.",
    "exampleVi": "Các phong cách phục hưng đưa những yếu tố kiến trúc mang tính lịch sử từ thời cổ điển quay trở lại.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "historicist styles"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-09",
    "word": "biophilic spaces",
    "pos": "n. phr.",
    "ipa": "/ˌbaɪ.əʊˈfɪl.ɪk ˈspeɪ.sɪz/",
    "meaningVi": "không gian ưa sinh thái / không gian gắn kết con người với thiên nhiên",
    "definitionEn": "Built interiors and exteriors incorporating plants, daylight, water, and natural textures to connect people with nature.",
    "exampleEn": "Biophilic spaces integrate nature directly into architectural design to boost occupant well-being.",
    "exampleVi": "Không gian ưa sinh thái tích hợp thiên nhiên trực tiếp vào thiết kế kiến trúc để nâng cao sức khỏe người dùng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "nature-integrated spaces"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-10",
    "word": "free-flowing space",
    "pos": "n. phr.",
    "ipa": "/ˌfriː ˈfləʊ.ɪŋ speɪs/",
    "meaningVi": "không gian lưu thông tự do / liền mạch không bị chia cắt bởi tường cứng",
    "definitionEn": "Uninterrupted interior areas without rigid partition walls, allowing smooth movement between zones.",
    "exampleEn": "Interior zones designed without rigid barriers create a seamless free-flowing space.",
    "exampleVi": "Các khu nội thất thiết kế không vách ngăn cứng tạo ra một không gian lưu thông tự do liền mạch.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "unbroken interior",
      "open circulation"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-11",
    "word": "floorplans",
    "pos": "n.",
    "ipa": "/ˈflɔː.plænz/",
    "meaningVi": "sơ đồ mặt bằng (bố trí phòng ốc và luồng di chuyển)",
    "definitionEn": "Scaled overhead architectural diagrams showing room layouts, walls, doors, and circulation paths.",
    "exampleEn": "Architects carefully design floorplans to organize rooms and interior circulation.",
    "exampleVi": "Kiến trúc sư thiết kế cẩn thận sơ đồ mặt bằng để sắp xếp các phòng và luồng di chuyển bên trong.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "room layouts"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-12",
    "word": "open-concept floor plan",
    "pos": "n. phr.",
    "ipa": "/ˈəʊ.pən ˈkɒn.sept flɔː plæn/",
    "meaningVi": "sơ đồ mặt bằng mở (kết nối phòng khách, bếp và phòng ăn không vách ngăn)",
    "definitionEn": "A residential layout removing interior walls so living, dining, and kitchen spaces merge into one airy zone.",
    "exampleEn": "Many modern homes use an open-concept floor plan to create openness and social interaction.",
    "exampleVi": "Nhiều ngôi nhà hiện đại dùng sơ đồ mặt bằng mở để tạo độ thoáng đãng và tương tác xã hội.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "open floorplan"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-13",
    "word": "architectural innovation",
    "pos": "n. phr.",
    "ipa": "/ˌɑː.kɪˈtek.tʃər.əl ˌɪn.əˈveɪ.ʃən/",
    "meaningVi": "sự đổi mới sáng tạo trong kiến trúc",
    "definitionEn": "Breakthroughs in structural engineering, digital modeling, and sustainable materials in building design.",
    "exampleEn": "New digital construction methods drive architectural innovation in contemporary cities.",
    "exampleVi": "Các phương pháp xây dựng kỹ thuật số mới thúc đẩy sự đổi mới sáng tạo trong kiến trúc đương đại.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "design breakthrough"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-14",
    "word": "design aesthetic",
    "pos": "n. phr.",
    "ipa": "/dɪˈzaɪn iːsˈθet.ɪk/",
    "meaningVi": "thẩm mỹ thiết kế (diện mạo thị giác và phong cách tổng thể của tòa nhà)",
    "definitionEn": "The distinctive visual appearance, style, and artistic character defining a building.",
    "exampleEn": "Visual appearance, proportion, and materials define a building’s overall design aesthetic.",
    "exampleVi": "Diện mạo thị giác, tỷ lệ và vật liệu định hình thẩm mỹ thiết kế tổng thể của một tòa nhà.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "visual identity",
      "architectural style"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-15",
    "word": "roof overhangs",
    "pos": "n. phr.",
    "ipa": "/ruːf ˈəʊ.və.hæŋz/",
    "meaningVi": "mái đua / phần mái nhô rộng ra ngoài tường để che nắng và giảm hấp thụ nhiệt",
    "definitionEn": "Extended roof edges projecting beyond exterior walls to provide shade and weather protection.",
    "exampleEn": "Broad roof overhangs help shade buildings from direct sun and reduce indoor heat gain.",
    "exampleVi": "Mái đua rộng giúp che bóng mát cho tòa nhà khỏi nắng trực tiếp và giảm hấp thụ nhiệt bên trong.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "expansive overhangs",
      "eaves"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-16",
    "word": "asymmetrical",
    "pos": "adj.",
    "ipa": "/ˌeɪ.sɪˈmet.rɪ.kəl/",
    "meaningVi": "bất đối xứng (hai bên không giống hệt nhau nhưng vẫn cân bằng thị giác)",
    "definitionEn": "Having parts or proportions arranged unequally across an axis rather than mirroring each other.",
    "exampleEn": "Modern buildings often favor asymmetrical layouts rather than strict classical symmetry.",
    "exampleVi": "Các tòa nhà hiện đại thường ưa chuộng bố cục bất đối xứng hơn là sự đối xứng cổ điển cứng nhắc.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "non-symmetrical"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-17",
    "word": "asymmetrical composition",
    "pos": "n. phr.",
    "ipa": "/ˌeɪ.sɪˈmet.rɪ.kəl ˌkɒm.pəˈzɪʃ.ən/",
    "meaningVi": "bố cục bất đối xứng được tính toán kỹ để đạt cân bằng thị giác",
    "definitionEn": "A deliberate arrangement of unequal architectural volumes that still achieves dynamic visual harmony.",
    "exampleEn": "Designers carefully plan asymmetrical composition to achieve dynamic visual balance.",
    "exampleVi": "Các nhà thiết kế lên kế hoạch kỹ lưỡng cho bố cục bất đối xứng để đạt được sự cân bằng thị giác sống động.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "dynamic massing"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-18",
    "word": "streamlined form",
    "pos": "n. phr.",
    "ipa": "/ˈstriːm.laɪnd fɔːm/",
    "meaningVi": "hình khối thon gọn / khí động học tạo cảm giác hiệu quả và giảm rối mắt",
    "definitionEn": "A smooth, simplified, aerodynamic building silhouette stripped of visual clutter.",
    "exampleEn": "Many modern buildings feature a streamlined form to reduce visual complexity and suggest efficiency.",
    "exampleVi": "Nhiều tòa nhà hiện đại có hình khối thon gọn để giảm sự phức tạp thị giác và gợi cảm giác hiệu quả.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "aerodynamic silhouette",
      "sleek volume"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-19",
    "word": "ornamentation",
    "pos": "n.",
    "ipa": "/ˌɔː.nə.menˈteɪ.ʃən/",
    "meaningVi": "sự trang trí / hoa văn chạm khắc trang trí",
    "definitionEn": "Decorative carvings, moldings, or embellishments added purely to beautify a structure.",
    "exampleEn": "Early modern architects rejected heavy ornamentation in favor of clean geometric design.",
    "exampleVi": "Các kiến trúc sư hiện đại thời kỳ đầu bác bỏ hoa văn trang trí cầu kỳ để hướng tới hình học tinh gọn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "embellishment",
      "decorative detail"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-20",
    "word": "clean lines",
    "pos": "n. phr.",
    "ipa": "/kliːn laɪnz/",
    "meaningVi": "đường nét tinh gọn, thẳng và ít chi tiết rườm rà",
    "definitionEn": "Uncluttered, crisp horizontal or vertical edges central to minimalist and modernist architecture.",
    "exampleEn": "Clean lines are a key feature of minimalist design, communicating calm, order, and clarity.",
    "exampleVi": "Đường nét tinh gọn là đặc trưng cốt lõi của thiết kế tối giản, truyền tải sự tĩnh tại, trật tự và rõ ràng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "crisp geometry",
      "uncluttered edges"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-21",
    "word": "sustainable design",
    "pos": "n. phr.",
    "ipa": "/səˈsteɪ.nə.bəl dɪˈzaɪn/",
    "meaningVi": "thiết kế bền vững (tích hợp trách nhiệm môi trường và tiết kiệm năng lượng)",
    "definitionEn": "Architectural planning that minimizes ecological impact through energy efficiency and eco-friendly materials.",
    "exampleEn": "Sustainable design integrates environmental responsibility directly into building architecture.",
    "exampleVi": "Thiết kế bền vững tích hợp trách nhiệm bảo vệ môi trường trực tiếp vào kiến trúc công trình.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "sustainable architecture",
      "green building"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-22",
    "word": "excess belongings",
    "pos": "n. phr.",
    "ipa": "/ɪkˈses bɪˈlɒŋ.ɪŋz/",
    "meaningVi": "đồ đạc / vật dụng dư thừa gây bừa bộn",
    "definitionEn": "Unnecessary personal possessions and clutter removed in minimalist interior living.",
    "exampleEn": "Minimalist living encourages reducing excess belongings to create calm interiors.",
    "exampleVi": "Lối sống tối giản khuyến khích giảm bớt đồ đạc dư thừa để tạo không gian nội thất thư thái.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "clutter",
      "surplus items"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-23",
    "word": "panoramic views",
    "pos": "n. phr.",
    "ipa": "/ˌpæn.əˈræm.ɪk vjuːz/",
    "meaningVi": "tầm nhìn toàn cảnh rộng mở ra cảnh quan xung quanh",
    "definitionEn": "Wide, unobstructed vistas of the surrounding skyline or natural landscape.",
    "exampleEn": "Floor-to-ceiling glass walls provide panoramic views of the surrounding landscape.",
    "exampleVi": "Những bức tường kính sát trần mang lại tầm nhìn toàn cảnh ra cảnh quan thiên nhiên xung quanh.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "sweeping vistas"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-24",
    "word": "natural light",
    "pos": "n. phr.",
    "ipa": "/ˈnætʃ.ər.əl laɪt/",
    "meaningVi": "ánh sáng tự nhiên (ánh sáng mặt trời chiếu vào nội thất)",
    "definitionEn": "Daylight entering indoor spaces through windows, skylights, and glass facades.",
    "exampleEn": "Expansive windows maximize natural light in modern houses and lower daytime electricity use.",
    "exampleVi": "Cửa sổ rộng lớn tối đa hóa ánh sáng tự nhiên trong nhà hiện đại và giảm điện năng ban ngày.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "daylight",
      "natural lighting"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-25",
    "word": "minimal",
    "pos": "adj.",
    "ipa": "/ˈmɪn.ɪ.məl/",
    "meaningVi": "tối giản (giảm thiểu sự bừa bộn và nhiễu loạn thị giác)",
    "definitionEn": "Stripped down to essential forms and functions without superfluous decoration.",
    "exampleEn": "A minimal interior reduces clutter and visual noise while highlighting light and texture.",
    "exampleVi": "Một nội thất tối giản giúp giảm bừa bộn và nhiễu thị giác đồng thời tôn lên ánh sáng và chất liệu.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "minimalist",
      "pared-down"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-26",
    "word": "curvilinear",
    "pos": "adj.",
    "ipa": "/ˌkɜː.vɪˈlɪn.i.ər/",
    "meaningVi": "có đường nét uốn cong (thay vì các đường thẳng vuông góc)",
    "definitionEn": "Formed or bounded by flowing curved lines rather than straight right angles.",
    "exampleEn": "Iconic contemporary museums often use curvilinear forms instead of rigid straight lines.",
    "exampleVi": "Các bảo tàng đương đại mang tính biểu tượng thường dùng hình khối uốn cong thay vì đường thẳng cứng nhắc.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "curved",
      "fluid-shaped"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-27",
    "word": "eco-friendly",
    "pos": "adj.",
    "ipa": "/ˈiː.kəʊˌfrend.li/",
    "meaningVi": "thân thiện với môi trường",
    "definitionEn": "Designed or manufactured to cause minimal harm to the natural environment.",
    "exampleEn": "Sustainable buildings are often constructed with recycled and eco-friendly materials.",
    "exampleVi": "Các tòa nhà bền vững thường được xây dựng bằng vật liệu tái chế và thân thiện với môi trường.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "environmentally responsible",
      "green"
    ],
    "topic": "Core Architecture"
  },
  {
    "id": "u4-28",
    "word": "building orientation",
    "pos": "n. phr.",
    "ipa": "/ˈbɪl.dɪŋ ˌɔː.ri.enˈteɪ.ʃən/",
    "meaningVi": "hướng công trình (cách bố trí tòa nhà theo hướng nắng và gió)",
    "definitionEn": "Positioning a structure relative to the sun’s path and prevailing winds to optimize comfort.",
    "exampleEn": "Careful building orientation helps control solar heat gain and maximize natural ventilation.",
    "exampleVi": "Hướng công trình được tính toán kỹ giúp kiểm soát bức xạ nhiệt mặt trời và tối ưu thông gió tự nhiên.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "site positioning"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-29",
    "word": "climate-responsive design",
    "pos": "n. phr.",
    "ipa": "/ˈklaɪ.mət rɪˈspɒn.sɪv dɪˈzaɪn/",
    "meaningVi": "thiết kế thích ứng với điều kiện khí hậu địa phương",
    "definitionEn": "Architecture tailored to local weather patterns so rooms stay comfortable with less mechanical cooling.",
    "exampleEn": "Climate-responsive design keeps interiors comfortable without depending entirely on air conditioning.",
    "exampleVi": "Thiết kế thích ứng khí hậu giữ cho nội thất dễ chịu mà không phụ thuộc hoàn toàn vào máy điều hòa.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "bioclimatic design"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-30",
    "word": "craftsmanship",
    "pos": "n.",
    "ipa": "/ˈkrɑːfts.mən.ʃɪp/",
    "meaningVi": "tay nghề chế tác / kỹ nghệ thủ công tinh xảo",
    "definitionEn": "High skill and artistry shown in fitting timber, stone, or architectural joinery.",
    "exampleEn": "Good craftsmanship makes cultural understanding visible in carefully fitted timber details.",
    "exampleVi": "Tay nghề chế tác tinh xảo giúp sự thấu hiểu văn hóa hiện hữu rõ nét qua các chi tiết gỗ lắp ghép tỉ mỉ.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "artisanship",
      "workmanship"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-31",
    "word": "cultural identity",
    "pos": "n. phr.",
    "ipa": "/ˈkʌl.tʃər.əl aɪˈden.tə.ti/",
    "meaningVi": "bản sắc văn hóa của cộng đồng hoặc địa phương",
    "definitionEn": "The shared heritage, values, and traditions reflected in a place’s architecture.",
    "exampleEn": "A true sense of belonging comes from respecting local cultural identity and heritage.",
    "exampleVi": "Cảm giác gắn kết thực sự đến từ việc tôn trọng bản sắc văn hóa và di sản địa phương.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "local heritage"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-32",
    "word": "data-driven design",
    "pos": "n. phr.",
    "ipa": "/ˈdeɪ.tə ˈdrɪv.ən dɪˈzaɪn/",
    "meaningVi": "thiết kế dựa trên dữ liệu (mô phỏng nhiệt độ, ánh sáng, năng lượng)",
    "definitionEn": "Using environmental metrics and digital simulations to guide architectural decisions.",
    "exampleEn": "Data-driven design helps architects model daylight movement and reduce energy consumption.",
    "exampleVi": "Thiết kế dựa trên dữ liệu giúp kiến trúc sư mô phỏng chuyển động ánh sáng ban ngày và giảm tiêu thụ điện.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "evidence-based architecture"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-33",
    "word": "glass facade",
    "pos": "n. phr.",
    "ipa": "/ɡlɑːs fəˈsɑːd/",
    "meaningVi": "mặt đứng / mặt tiền công trình bằng kính",
    "definitionEn": "An exterior building front composed primarily of structural glass panels.",
    "exampleEn": "The tower features a curved glass facade reflecting the afternoon skyline.",
    "exampleVi": "Tòa tháp có mặt đứng bằng kính uốn cong phản chiếu đường chân trời buổi chiều.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "curtain wall"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-34",
    "word": "iconic shape",
    "pos": "n. phr.",
    "ipa": "/aɪˈkɒn.ɪk ʃeɪp/",
    "meaningVi": "hình dáng mang tính biểu tượng, dễ nhận diện ngay lập tức",
    "definitionEn": "A memorable, distinctive architectural silhouette recognized as a landmark.",
    "exampleEn": "The lotus-inspired museum gained global fame for its memorable iconic shape.",
    "exampleVi": "Bảo tàng lấy cảm hứng từ hoa sen nổi tiếng toàn cầu nhờ hình dáng mang tính biểu tượng dễ nhớ.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "landmark silhouette"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-35",
    "word": "durability",
    "pos": "n.",
    "ipa": "/ˌdjʊə.rəˈbɪl.ə.ti/",
    "meaningVi": "độ bền bỉ theo thời gian của vật liệu xây dựng",
    "definitionEn": "Long-lasting structural quality allowing materials to withstand wear and weather over decades.",
    "exampleEn": "Local stone and treated timber were chosen for their long-term durability.",
    "exampleVi": "Đá địa phương và gỗ xử lý được lựa chọn nhờ độ bền bỉ lâu dài theo thời gian.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "longevity",
      "resilience"
    ],
    "topic": "LMS Reading Clean Lines"
  },
  {
    "id": "u4-36",
    "word": "sterile",
    "pos": "adj.",
    "ipa": "/ˈster.aɪl/",
    "meaningVi": "lạnh lẽo, đơn điệu, thiếu sức sống (khi lạm dụng tối giản bề mặt)",
    "definitionEn": "Overly plain, cold, and lacking human warmth or character in interior design.",
    "exampleEn": "Natural wood brings warmth to minimalist rooms that might otherwise feel cold and sterile.",
    "exampleVi": "Gỗ tự nhiên mang lại sự ấm áp cho các căn phòng tối giản vốn dễ tạo cảm giác lạnh lẽo và đơn điệu.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "impersonal",
      "lifeless"
    ],
    "topic": "LMS Reading Clean Lines"
  },
  {
    "id": "u4-37",
    "word": "rectilinear",
    "pos": "adj.",
    "ipa": "/ˌrek.tɪˈlɪn.i.ər/",
    "meaningVi": "có hình khối đường thẳng và góc vuông",
    "definitionEn": "Characterized by straight lines and right angles.",
    "exampleEn": "Mid-century modern homes typically feature right angles and rectilinear shapes.",
    "exampleVi": "Nhà hiện đại giữa thế kỷ 20 thường có đặc trưng là các góc vuông và hình khối đường thẳng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "rectangular",
      "straight-lined"
    ],
    "topic": "LMS Unit 4 Audio"
  },
  {
    "id": "u4-38",
    "word": "ventilation strategies",
    "pos": "n. phr.",
    "ipa": "/ˌven.tɪˈleɪ.ʃən ˈstræt.ə.dʒiz/",
    "meaningVi": "các giải pháp / chiến lược thông gió cho công trình",
    "definitionEn": "Architectural methods such as cross-breezes and atriums used to circulate fresh air indoors.",
    "exampleEn": "Passive ventilation strategies keep tropical buildings cool while saving energy.",
    "exampleVi": "Các chiến lược thông gió thụ động giữ cho tòa nhà vùng nhiệt đới luôn mát mẻ và tiết kiệm điện.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "airflow design"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-39",
    "word": "adaptability",
    "pos": "n.",
    "ipa": "/əˌdæp.təˈbɪl.ə.ti/",
    "meaningVi": "khả năng thích ứng linh hoạt của công trình trước nhu cầu hoặc môi trường thay đổi",
    "definitionEn": "A building’s capacity to be reconfigured or repurposed as occupant needs and neighborhoods evolve.",
    "exampleEn": "A building’s long-term adaptability matters just as much as its initial visual appearance.",
    "exampleVi": "Khả năng thích ứng lâu dài của công trình cũng quan trọng không kém diện mạo ban đầu của nó.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "versatility",
      "flexibility"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-40",
    "word": "angular",
    "pos": "adj.",
    "ipa": "/ˈæŋ.ɡjə.lər/",
    "meaningVi": "có góc cạnh sắc nét",
    "definitionEn": "Featuring sharp corners, dynamic angles, and faceted geometric planes.",
    "exampleEn": "The museum’s bold angular walls contrast sharply with the curved riverfront.",
    "exampleVi": "Những bức tường góc cạnh táo bạo của bảo tàng tương phản sắc nét với bờ sông uốn lượn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "sharp-edged",
      "faceted"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-41",
    "word": "arches",
    "pos": "n.",
    "ipa": "/ɑː.tʃɪz/",
    "meaningVi": "các vòm kiến trúc (kết cấu cong truyền tải lực và gợi nét truyền thống)",
    "definitionEn": "Curved structural openings spanning doorways, arcades, or courtyards.",
    "exampleEn": "Brick arches and slender columns recall a traditional courtyard without copying the past.",
    "exampleVi": "Những vòm gạch và hàng cột thanh mảnh gợi nhớ sân trong truyền thống mà không sao chép quá khứ.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "vaulted openings",
      "arcades"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-42",
    "word": "corporate campus",
    "pos": "n. phr.",
    "ipa": "/ˈkɔː.pər.ət ˈkæm.pəs/",
    "meaningVi": "khuôn viên trụ sở tập trung của tập đoàn/doanh nghiệp lớn",
    "definitionEn": "A large, integrated site housing a company’s offices, research labs, dining venues, and landscaped parks.",
    "exampleEn": "Apple Park is a circular corporate campus surrounded by thousands of drought-resistant trees.",
    "exampleVi": "Apple Park là một khuôn viên doanh nghiệp hình tròn bao quanh bởi hàng ngàn cây chịu hạn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "enterprise headquarters park"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-43",
    "word": "cost estimation",
    "pos": "n. phr.",
    "ipa": "/kɒst ˌes.tɪˈmeɪ.ʃən/",
    "meaningVi": "ước tính chi phí xây dựng công trình",
    "definitionEn": "Forecasting material, labor, and engineering expenses to keep architectural ambition financially realistic.",
    "exampleEn": "Accurate cost estimation keeps ambitious architectural proposals realistic and buildable.",
    "exampleVi": "Ước tính chi phí chính xác giúp giữ cho các đề xuất kiến trúc đầy tham vọng trở nên thực tế và khả thi.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "budget forecasting"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-44",
    "word": "curved glass",
    "pos": "n. phr.",
    "ipa": "/kɜːvd ɡlɑːs/",
    "meaningVi": "kính uốn cong dùng cho mặt tiền công trình hiện đại",
    "definitionEn": "Precision-bent structural glazing enabling smooth circular or wave-like building exteriors.",
    "exampleEn": "Seamless panels of curved glass wrap around the circular corporate headquarters.",
    "exampleVi": "Các tấm kính uốn cong liền mạch bao quanh trụ sở chính hình tròn của tập đoàn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "bent glazing"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-45",
    "word": "decorative details",
    "pos": "n. phr.",
    "ipa": "/ˈdek.ər.ə.tɪv ˈdiː.teɪlz/",
    "meaningVi": "các chi tiết trang trí trên bề mặt hoặc nội thất công trình",
    "definitionEn": "Ornamental touches, patterns, or crafted trims enhancing visual richness.",
    "exampleEn": "Restrained decorative details in warm timber give the lobby a welcoming character.",
    "exampleVi": "Các chi tiết trang trí tiết chế bằng gỗ ấm áp mang lại nét thân thiện cho sảnh đón.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "ornamental accents"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-46",
    "word": "environmental performance",
    "pos": "n. phr.",
    "ipa": "/ɪnˌvaɪ.rənˈmen.təl pəˈfɔː.məns/",
    "meaningVi": "hiệu quả môi trường của công trình (mức tiết kiệm năng lượng, nước và giảm phát thải)",
    "definitionEn": "How efficiently a building operates regarding energy use, carbon emissions, and indoor comfort over time.",
    "exampleEn": "Solar roofs and natural ventilation dramatically improve a tower’s long-term environmental performance.",
    "exampleVi": "Mái pin mặt trời và thông gió tự nhiên cải thiện mạnh mẽ hiệu quả môi trường dài hạn của tòa tháp.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "ecological efficiency"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-47",
    "word": "flat roofs",
    "pos": "n. phr.",
    "ipa": "/flæt ruːfs/",
    "meaningVi": "mái bằng (đặc trưng phổ biến của kiến trúc hiện đại)",
    "definitionEn": "Horizontal rooflines typical of modernist homes and commercial structures, requiring careful drainage.",
    "exampleEn": "Broad flat roofs reinforce the horizontal geometry of modernist residences.",
    "exampleVi": "Những mái bằng rộng củng cố hình học phương ngang của các ngôi nhà hiện đại.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "horizontal rooflines"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-48",
    "word": "formal beauty",
    "pos": "n. phr.",
    "ipa": "/ˈfɔː.məl ˈbjuː.ti/",
    "meaningVi": "vẻ đẹp hình thức / vẻ đẹp trang trọng về mặt hình khối",
    "definitionEn": "Pure visual elegance of proportion and outline, as opposed to practical everyday usability.",
    "exampleEn": "Great architects balance everyday indoor comfort rather than pursuing formal beauty alone.",
    "exampleVi": "Kiến trúc sư xuất sắc cân bằng sự tiện nghi nội thất hằng ngày thay vì chỉ theo đuổi vẻ đẹp hình thức.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "pure aesthetic form"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-49",
    "word": "futuristic",
    "pos": "adj.",
    "ipa": "/ˌfjuː.tʃəˈrɪs.tɪk/",
    "meaningVi": "mang phong cách tương lai, tiên phong vượt thời đại",
    "definitionEn": "Having a sleek, ultra-modern appearance resembling advanced science or spacecraft.",
    "exampleEn": "The campus’s glowing ring structure creates a striking futuristic silhouette at dusk.",
    "exampleVi": "Cấu trúc vòng tròn phát sáng của khuôn viên tạo nên bóng dáng tương lai đầy ấn tượng lúc hoàng hôn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "avant-garde",
      "space-age"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-50",
    "word": "heritage",
    "pos": "n.",
    "ipa": "/ˈher.ɪ.tɪdʒ/",
    "meaningVi": "di sản: các giá trị lịch sử, kiến trúc và văn hóa được kế thừa",
    "definitionEn": "Valued historical traditions, monuments, and cultural styles passed down across generations.",
    "exampleEn": "Thoughtful architects reinterpret architectural heritage using durable contemporary materials.",
    "exampleVi": "Các kiến trúc sư sâu sắc tái hiện di sản kiến trúc bằng những vật liệu đương đại bền bỉ.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "cultural legacy"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-51",
    "word": "indoor-outdoor connection",
    "pos": "n. phr.",
    "ipa": "/ˈɪn.dɔːr ˈaʊt.dɔːr kəˈnek.ʃən/",
    "meaningVi": "sự kết nối hài hòa giữa không gian trong nhà và thiên nhiên ngoài trời",
    "definitionEn": "Seamless visual and physical flow between interior rooms and exterior gardens, terraces, or courtyards.",
    "exampleEn": "Sliding glass walls strengthen the indoor-outdoor connection with shaded garden courtyards.",
    "exampleVi": "Tường kính trượt củng cố sự kết nối giữa trong nhà và ngoài trời với khoảng sân vườn rợp bóng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "interior-landscape integration"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-52",
    "word": "industrial materials",
    "pos": "n. phr.",
    "ipa": "/ɪnˈdʌs.tri.əl məˈtɪə.ri.əlz/",
    "meaningVi": "vật liệu công nghiệp (thép, bê tông cốt thép, kính cường lực)",
    "definitionEn": "Mass-manufactured structural materials such as steel, reinforced concrete, and plate glass.",
    "exampleEn": "Constructivist and modernist pioneers celebrated exposed industrial materials like steel and concrete.",
    "exampleVi": "Những người tiên phong trường phái kiến tạo và hiện đại tôn vinh vật liệu công nghiệp lộ thiên như thép và bê tông.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "steel, glass, and concrete"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-53",
    "word": "material optimization",
    "pos": "n. phr.",
    "ipa": "/məˈtɪə.ri.əl ˌɒp.tɪ.maɪˈzeɪ.ʃən/",
    "meaningVi": "tối ưu hóa việc sử dụng vật liệu xây dựng (giảm hao hụt và tăng độ bền)",
    "definitionEn": "Using computational modeling to achieve maximum structural strength with minimal material waste.",
    "exampleEn": "Parametric modeling enables precise material optimization in long-span roof structures.",
    "exampleVi": "Mô hình hóa tham số giúp tối ưu hóa chính xác vật liệu trong các kết cấu mái nhịp lớn.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "resource-efficient engineering"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-54",
    "word": "minimal decoration",
    "pos": "n. phr.",
    "ipa": "/ˈmɪn.ɪ.məl ˌdek.əˈreɪ.ʃən/",
    "meaningVi": "phong cách trang trí tối giản / hạn chế tối đa chi tiết rườm rà",
    "definitionEn": "Intentional restraint in surface ornament so structure, light, and proportion stand out.",
    "exampleEn": "Mid-century houses combine open floor plans, clean lines, and minimal decoration.",
    "exampleVi": "Những ngôi nhà giữa thế kỷ 20 kết hợp mặt bằng mở, đường nét tinh gọn và trang trí tối giản.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "little decoration"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-55",
    "word": "skybridge",
    "pos": "n.",
    "ipa": "/ˈskaɪ.brɪdʒ/",
    "meaningVi": "cầu nối trên cao giữa hai tòa nhà cao tầng",
    "definitionEn": "An elevated enclosed or open pedestrian bridge linking two high-rise towers.",
    "exampleEn": "A steel skybridge connects the twin skyscrapers forty-one stories above street level.",
    "exampleVi": "Một cây cầu nối trên cao bằng thép liên kết hai tòa tháp đôi ở độ cao bốn mươi mốt tầng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "elevated walkway"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-56",
    "word": "solar panels",
    "pos": "n. phr.",
    "ipa": "/ˈsəʊ.lər ˈpæn.əlz/",
    "meaningVi": "tấm pin năng lượng mặt trời tích hợp trên mái hoặc mặt đứng công trình",
    "definitionEn": "Photovoltaic modules mounted on rooftops or facades to convert sunlight into clean electricity.",
    "exampleEn": "Rooftop solar panels supply renewable electricity for the campus’s daily operations.",
    "exampleVi": "Các tấm pin năng lượng mặt trời trên mái cung cấp điện tái tạo cho hoạt động hằng ngày của khuôn viên.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "photovoltaic arrays"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-57",
    "word": "striking",
    "pos": "adj.",
    "ipa": "/ˈstraɪ.kɪŋ/",
    "meaningVi": "nổi bật, thu hút sự chú ý và gây ấn tượng thị giác mạnh",
    "definitionEn": "Immediately noticeable, dramatic, and visually impressive.",
    "exampleEn": "From across the plaza, the cantilevered glass library looked unmistakably striking.",
    "exampleVi": "Nhìn từ bên kia quảng trường, thư viện kính vươn hẫng trông vô cùng nổi bật và ấn tượng.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "impressive",
      "eye-catching",
      "dramatic"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u4-58",
    "word": "symmetry",
    "pos": "n.",
    "ipa": "/ˈsɪm.ə.tri/",
    "meaningVi": "tính đối xứng cân đối qua một trục trung tâm",
    "definitionEn": "Balanced, mirror-image correspondence of architectural forms on opposite sides of a central axis.",
    "exampleEn": "Classical temples rely on strict bilateral symmetry to project order and grandeur.",
    "exampleVi": "Các ngôi đền cổ điển dựa vào tính đối xứng hai bên nghiêm ngặt để toát lên trật tự và sự uy nghi.",
    "unit": 4,
    "isCoreExamUnit": true,
    "synonyms": [
      "mirror balance"
    ],
    "topic": "Architecture Bank"
  },
  {
    "id": "u5-01",
    "word": "access control",
    "pos": "n. phr.",
    "ipa": "/ˈæk.ses kənˈtrəʊl/",
    "meaningVi": "kiểm soát truy cập: quy tắc giới hạn dữ liệu/công cụ mà tác nhân AI được phép dùng",
    "definitionEn": "Security rules restricting which datasets, tools, or systems an AI agent or user is permitted to access.",
    "exampleEn": "Strict access control prevents autonomous AI agents from reading confidential payroll files.",
    "exampleVi": "Kiểm soát truy cập nghiêm ngặt ngăn các tác nhân AI tự chủ đọc các tệp bảng lương bảo mật.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "permission management"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-02",
    "word": "accountability",
    "pos": "n.",
    "ipa": "/əˌkaʊn.təˈbɪl.ə.ti/",
    "meaningVi": "trách nhiệm giải trình đối với những gì hệ thống AI thực hiện hoặc quyết định",
    "definitionEn": "Clear organizational responsibility for the outcomes, errors, and decisions produced by AI systems.",
    "exampleEn": "Clear human accountability is mandatory whenever AI assists in public healthcare decisions.",
    "exampleVi": "Trách nhiệm giải trình rõ ràng của con người là bắt buộc mỗi khi AI hỗ trợ ra quyết định y tế công.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "responsibility",
      "answerability"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-03",
    "word": "agent",
    "pos": "n.",
    "ipa": "/ˈeɪ.dʒənt/",
    "meaningVi": "tác nhân AI: thành phần hệ thống AI đảm nhiệm vai trò cụ thể trong quy trình",
    "definitionEn": "A specialized AI software component capable of perceiving tasks, calling tools, and executing steps.",
    "exampleEn": "Each AI agent in the pipeline handles a specialized task such as code testing or scheduling.",
    "exampleVi": "Mỗi tác nhân AI trong quy trình đảm nhiệm một tác vụ chuyên biệt như kiểm thử mã hoặc xếp lịch.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "AI worker",
      "autonomous module"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-04",
    "word": "agent hijacking",
    "pos": "n. phr.",
    "ipa": "/ˈeɪ.dʒənt ˈhaɪ.dʒæk.ɪŋ/",
    "meaningVi": "chiếm quyền điều khiển tác nhân AI và sử dụng nó cho mục đích gây hại",
    "definitionEn": "A cybersecurity attack where malicious prompts manipulate an AI agent into executing unauthorized actions.",
    "exampleEn": "Prompt injection defenses protect enterprise assistants against agent hijacking.",
    "exampleVi": "Các cơ chế chống chèn lệnh độc hại bảo vệ trợ lý doanh nghiệp khỏi nguy cơ bị chiếm quyền tác nhân AI.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "prompt hijacking",
      "agent takeover"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-05",
    "word": "agentic AI",
    "pos": "n. phr.",
    "ipa": "/eɪˈdʒen.tɪk ˌeɪˈaɪ/",
    "meaningVi": "AI tác nhân: AI hiểu mục tiêu, lập kế hoạch, dùng công cụ và tự điều chỉnh công việc",
    "definitionEn": "Advanced AI capable of decomposing goals, planning multi-step workflows, invoking tools, and self-correcting.",
    "exampleEn": "Unlike passive chatbots, agentic AI can plan multi-step tasks, use tools, and adapt autonomously.",
    "exampleVi": "Khác với chatbot thụ động, AI tác nhân có thể lập kế hoạch đa bước, dùng công cụ và tự thích ứng.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "autonomous goal-driven AI"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-06",
    "word": "artificial intelligence",
    "pos": "n. phr.",
    "ipa": "/ˌɑː.tɪˈfɪʃ.əl ɪnˈtel.ɪ.dʒəns/",
    "meaningVi": "trí tuệ nhân tạo (AI)",
    "definitionEn": "Computer systems capable of performing tasks that normally require human intelligence and reasoning.",
    "exampleEn": "Artificial intelligence is pivotal to future technological development across every industry.",
    "exampleVi": "Trí tuệ nhân tạo đóng vai trò then chốt đối với sự phát triển công nghệ tương lai trong mọi ngành.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "AI",
      "machine intelligence"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-07",
    "word": "assess risks",
    "pos": "v. phr.",
    "ipa": "/əˈses rɪsks/",
    "meaningVi": "đánh giá rủi ro trước khi triển khai hệ thống AI",
    "definitionEn": "To identify and evaluate potential security, ethical, or operational hazards prior to deploying AI.",
    "exampleEn": "Organizations must assess risks carefully before deploying autonomous AI at scale.",
    "exampleVi": "Các tổ chức phải đánh giá rủi ro cẩn thận trước khi triển khai AI tự chủ trên quy mô lớn.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "evaluate hazards"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-08",
    "word": "at scale",
    "pos": "prep. phr.",
    "ipa": "/æt skeɪl/",
    "meaningVi": "trên quy mô lớn (áp dụng rộng rãi cho nhiều người dùng hoặc phòng ban)",
    "definitionEn": "Deployed broadly across large numbers of users, departments, or production workloads.",
    "exampleEn": "Strong governance is essential when companies run automated workflows at scale.",
    "exampleVi": "Quản trị chặt chẽ là thiết yếu khi doanh nghiệp vận hành quy trình tự động hóa trên quy mô lớn.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "enterprise-wide"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-09",
    "word": "audit trails",
    "pos": "n. phr.",
    "ipa": "/ˈɔː.dɪt treɪlz/",
    "meaningVi": "dấu vết kiểm toán / nhật ký kiểm tra ghi lại mọi hành động của tác nhân AI",
    "definitionEn": "Chronological logs recording exactly what actions an AI agent took, when, and what output it produced.",
    "exampleEn": "Detailed audit trails allow security teams to trace every action an AI agent performed.",
    "exampleVi": "Nhật ký kiểm toán chi tiết cho phép đội bảo mật truy vết mọi hành động mà tác nhân AI đã thực hiện.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "execution logs",
      "activity records"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-10",
    "word": "autonomous",
    "pos": "adj.",
    "ipa": "/ɔːˈtɒn.ə.məs/",
    "meaningVi": "tự chủ; có khả năng hoạt động và ra quyết định với rất ít sự can thiệp của con người",
    "definitionEn": "Able to operate, plan, and make decisions independently with minimal human intervention.",
    "exampleEn": "Autonomous drones and software agents can execute complex tasks with minimal human input.",
    "exampleVi": "Thiết bị bay và tác nhân phần mềm tự chủ có thể thực hiện tác vụ phức tạp với rất ít can thiệp từ con người.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "self-directed",
      "independent"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-11",
    "word": "autonomy",
    "pos": "n.",
    "ipa": "/ɔːˈtɒn.ə.mi/",
    "meaningVi": "quyền tự chủ / tính tự chủ của hệ thống máy móc hoặc AI",
    "definitionEn": "The capacity of an AI system or machine to operate and make decisions independently.",
    "exampleEn": "Future systems will grant machines more autonomy to operate independently.",
    "exampleVi": "Các hệ thống tương lai sẽ trao cho máy móc nhiều quyền tự chủ hơn để vận hành độc lập.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "self-governance",
      "independence"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-12",
    "word": "bias",
    "pos": "n.",
    "ipa": "/ˈbaɪ.əs/",
    "meaningVi": "thiên lệch / định kiến thuật toán gây ra kết quả thiếu công bằng",
    "definitionEn": "Systematic unfairness or prejudice in AI outputs caused by skewed training data or flawed design.",
    "exampleEn": "Auditing training datasets helps engineers detect and reduce algorithmic bias.",
    "exampleVi": "Kiểm toán tập dữ liệu huấn luyện giúp các kỹ sư phát hiện và giảm thiểu sự thiên lệch thuật toán.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "algorithmic prejudice",
      "skew"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-13",
    "word": "digital assistant",
    "pos": "n. phr.",
    "ipa": "/ˈdɪdʒ.ɪ.təl əˈsɪs.tənt/",
    "meaningVi": "trợ lý số: công cụ AI hỗ trợ sắp xếp, quản lý và hoàn thành công việc",
    "definitionEn": "An AI-powered software helper that manages schedules, answers queries, and automates routine tasks.",
    "exampleEn": "A smart digital assistant can summarize emails and coordinate team meeting times.",
    "exampleVi": "Một trợ lý số thông minh có thể tóm tắt email và điều phối lịch họp nhóm.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "virtual assistant",
      "AI copilot"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-14",
    "word": "governance",
    "pos": "n.",
    "ipa": "/ˈɡʌv.ən.əns/",
    "meaningVi": "quản trị AI: các quy tắc và quy trình kiểm soát thiết kế, sử dụng và giám sát AI",
    "definitionEn": "Policies, standards, and oversight frameworks controlling how AI systems are built, deployed, and monitored.",
    "exampleEn": "Robust AI governance ensures autonomous agents comply with privacy and safety laws.",
    "exampleVi": "Quản trị AI vững chắc bảo đảm các tác nhân tự chủ tuân thủ luật an toàn và quyền riêng tư.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "regulatory oversight",
      "governance frameworks"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-15",
    "word": "human oversight",
    "pos": "n. phr.",
    "ipa": "/ˈhjuː.mən ˈəʊ.və.saɪt/",
    "meaningVi": "sự giám sát của con người (kiểm tra, hướng dẫn và phê duyệt hành động quan trọng của AI)",
    "definitionEn": "Active human review, guidance, and approval over high-stakes AI decisions and actions.",
    "exampleEn": "High-stakes financial transactions still require strict human oversight before execution.",
    "exampleVi": "Các giao dịch tài chính rủi ro cao vẫn đòi hỏi sự giám sát chặt chẽ của con người trước khi thực thi.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "human-in-the-loop"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-16",
    "word": "inappropriate reliance",
    "pos": "n. phr.",
    "ipa": "/ˌɪn.əˈprəʊ.pri.ət rɪˈlaɪ.əns/",
    "meaningVi": "sự phụ thuộc quá mức / mù quáng vào AI mà không kiểm chứng kết quả",
    "definitionEn": "Uncritically trusting AI-generated outputs without verifying their accuracy or safety.",
    "exampleEn": "Critical thinking prevents inappropriate reliance on unverified AI-generated medical advice.",
    "exampleVi": "Tư duy phản biện giúp ngăn chặn sự phụ thuộc mù quáng vào lời khuyên y tế do AI tạo ra chưa kiểm chứng.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "over-reliance",
      "blind trust"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-17",
    "word": "limited supervision",
    "pos": "n. phr.",
    "ipa": "/ˈlɪm.ɪ.tɪd ˌsuː.pəˈvɪʒ.ən/",
    "meaningVi": "sự giám sát hạn chế từ con người khi AI tự thực hiện mục tiêu",
    "definitionEn": "Operating with minimal real-time human monitoring while pursuing an assigned objective.",
    "exampleEn": "Agentic systems can complete multi-step research workflows under limited supervision.",
    "exampleVi": "Các hệ thống AI tác nhân có thể hoàn thành quy trình nghiên cứu đa bước dưới sự giám sát hạn chế.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "minimal monitoring"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-18",
    "word": "modernization",
    "pos": "n.",
    "ipa": "/ˌmɒd.ən.aɪˈzeɪ.ʃən/",
    "meaningVi": "hiện đại hóa: nâng cấp hệ thống hoặc quy trình cũ bằng công nghệ số mới",
    "definitionEn": "Upgrading legacy infrastructure and outdated administrative workflows with contemporary digital technology.",
    "exampleEn": "Cloud computing accelerates the modernization of legacy public services.",
    "exampleVi": "Điện toán đám mây thúc đẩy quá trình hiện đại hóa các dịch vụ công cũ kỹ.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "digital transformation",
      "system upgrade"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-19",
    "word": "sensitive data leakage",
    "pos": "n. phr.",
    "ipa": "/ˈsen.sɪ.tɪv ˈdeɪ.tə ˈliː.kɪdʒ/",
    "meaningVi": "rò rỉ dữ liệu nhạy cảm ra ngoài ý muốn",
    "definitionEn": "Accidental or unauthorized exposure of private, confidential, or regulated information.",
    "exampleEn": "Sharing customer records with public chatbots risks severe sensitive data leakage.",
    "exampleVi": "Chia sẻ hồ sơ khách hàng lên các chatbot công cộng dẫn đến nguy cơ rò rỉ dữ liệu nhạy cảm nghiêm trọng.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "confidential data exposure",
      "data breach"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-20",
    "word": "tool misuse",
    "pos": "n. phr.",
    "ipa": "/tuːl ˌmɪsˈjuːs/",
    "meaningVi": "sử dụng công cụ sai mục đích, không an toàn hoặc vượt quá thẩm quyền",
    "definitionEn": "Improper, unsafe, or unauthorized invocation of external APIs or software tools by a user or AI agent.",
    "exampleEn": "Sandboxed permissions protect databases against accidental tool misuse by AI agents.",
    "exampleVi": "Phân quyền cô lập giúp bảo vệ cơ sở dữ liệu khỏi việc tác nhân AI sử dụng công cụ sai mục đích.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "unauthorized tool invocation"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-21",
    "word": "trustworthy",
    "pos": "adj.",
    "ipa": "/ˈtrʌstˌwɜː.ði/",
    "meaningVi": "đáng tin cậy, an toàn và có trách nhiệm để con người sử dụng",
    "definitionEn": "Reliable, transparent, secure, and ethically aligned so users can depend on the system safely.",
    "exampleEn": "Building trustworthy AI requires transparency, fairness, and continuous security testing.",
    "exampleVi": "Xây dựng AI đáng tin cậy đòi hỏi tính minh bạch, công bằng và kiểm thử bảo mật liên tục.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "reliable",
      "dependable"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-22",
    "word": "workflow automation",
    "pos": "n. phr.",
    "ipa": "/ˈwɜːk.fləʊ ˌɔː.təˈmeɪ.ʃən/",
    "meaningVi": "tự động hóa quy trình công việc bằng phần mềm hoặc AI",
    "definitionEn": "Using AI and software rules to execute repetitive multi-step business processes with less manual effort.",
    "exampleEn": "Intelligent workflow automation frees employees from repetitive data-entry tasks.",
    "exampleVi": "Tự động hóa quy trình công việc thông minh giải phóng nhân viên khỏi các tác vụ nhập liệu lặp lại.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "process automation"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-23",
    "word": "biometric data",
    "pos": "n. phr.",
    "ipa": "/ˌbaɪ.əʊˈmet.rɪk ˈdeɪ.tə/",
    "meaningVi": "dữ liệu sinh trắc học (dấu vân tay, khuôn mặt, mống mắt dùng để xác thực)",
    "definitionEn": "Unique biological measurements such as fingerprints, facial geometry, or iris scans used for identity verification.",
    "exampleEn": "Banking apps encrypt biometric data such as fingerprints and facial scans for secure login.",
    "exampleVi": "Ứng dụng ngân hàng mã hóa dữ liệu sinh trắc học như vân tay và quét khuôn mặt để đăng nhập an toàn.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "biological identifiers"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-24",
    "word": "data breaches",
    "pos": "n. phr.",
    "ipa": "/ˈdeɪ.tə briːtʃɪz/",
    "meaningVi": "các vụ vi phạm / xâm phạm và rò rỉ dữ liệu an ninh mạng",
    "definitionEn": "Security incidents in which cyberattackers gain unauthorized access to confidential databases.",
    "exampleEn": "Large-scale cyberattacks can result in costly corporate data breaches.",
    "exampleVi": "Các cuộc tấn công mạng quy mô lớn có thể dẫn đến những vụ rò rỉ dữ liệu doanh nghiệp đắt giá.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "cyber leaks",
      "security compromises"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-25",
    "word": "leverage",
    "pos": "v.",
    "ipa": "/ˈliː.vər.ɪdʒ/",
    "meaningVi": "tận dụng / khai thác tối đa công nghệ để tạo lợi thế",
    "definitionEn": "To utilize a technology, resource, or tool strategically to achieve maximum advantage or efficiency.",
    "exampleEn": "Forward-thinking companies leverage AI tools to improve operational efficiency.",
    "exampleVi": "Các doanh nghiệp có tầm nhìn tận dụng công cụ AI để nâng cao hiệu suất vận hành.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "utilize",
      "harness",
      "capitalize on"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-26",
    "word": "capitalize on",
    "pos": "v. phr.",
    "ipa": "/ˈkæp.ɪ.təl.aɪz ɒn/",
    "meaningVi": "tận dụng / nắm bắt triệt để cơ hội hoặc công nghệ mới nổi",
    "definitionEn": "To take full strategic advantage of an emerging trend, opportunity, or innovation.",
    "exampleEn": "Businesses that capitalize on emerging technologies gain a strong competitive advantage.",
    "exampleVi": "Các doanh nghiệp biết tận dụng công nghệ mới nổi sẽ giành được lợi thế cạnh tranh mạnh mẽ.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "take advantage of",
      "exploit"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-27",
    "word": "diagnoses",
    "pos": "n.",
    "ipa": "/ˌdaɪ.əɡˈnəʊ.siːz/",
    "meaningVi": "các kết quả chẩn đoán (y khoa hoặc kỹ thuật)",
    "definitionEn": "Identifications of illnesses or technical faults made by examining symptoms and data.",
    "exampleEn": "Medical AI systems can analyze scan data and assist doctors with early diagnoses.",
    "exampleVi": "Hệ thống AI y tế có thể phân tích dữ liệu chụp chiếu và hỗ trợ bác sĩ đưa ra chẩn đoán sớm.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "clinical assessments"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-28",
    "word": "nuanced",
    "pos": "adj.",
    "ipa": "/ˈnjuː.ɑːnst/",
    "meaningVi": "thấu đáo, tinh tế, có chiều sâu đa sắc thái",
    "definitionEn": "Characterized by subtle distinctions, depth, and sensitivity to complex context.",
    "exampleEn": "Ethical decisions in AI deployment require a nuanced understanding of human values.",
    "exampleVi": "Các quyết định đạo đức khi triển khai AI đòi hỏi sự thấu hiểu tinh tế và đa chiều về giá trị con người.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "subtle",
      "fine-grained"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-29",
    "word": "posture analysis",
    "pos": "n. phr.",
    "ipa": "/ˈpɒs.tʃər əˈnæl.ə.sɪs/",
    "meaningVi": "phân tích tư thế ngồi/vận động bằng thị giác máy tính",
    "definitionEn": "Computer-vision tracking of body alignment to detect ergonomic strain or poor sitting habits.",
    "exampleEn": "AI-driven posture analysis can detect poor sitting habits and prevent back strain.",
    "exampleVi": "Phân tích tư thế ứng dụng AI có thể phát hiện thói quen ngồi sai và ngăn ngừa đau lưng.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "ergonomic tracking"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-30",
    "word": "feedback loop",
    "pos": "n. phr.",
    "ipa": "/ˈfiːd.bæk luːp/",
    "meaningVi": "vòng phản hồi / chu trình phản hồi giúp hệ thống liên tục cải tiến",
    "definitionEn": "A cyclical mechanism where system outputs and user evaluations are fed back to refine performance.",
    "exampleEn": "Continuous improvement in machine learning depends on an effective feedback loop.",
    "exampleVi": "Sự cải tiến liên tục trong học máy phụ thuộc vào một vòng phản hồi hiệu quả.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "iterative learning cycle"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-31",
    "word": "pivotal",
    "pos": "adj.",
    "ipa": "/ˈpɪv.ə.təl/",
    "meaningVi": "mang tính then chốt, đóng vai trò quyết định cốt lõi",
    "definitionEn": "Of crucial, central importance to the success or development of something.",
    "exampleEn": "Clean data governance is pivotal to the future of enterprise digital transformation.",
    "exampleVi": "Quản trị dữ liệu sạch đóng vai trò then chốt đối với tương lai chuyển đổi số của doanh nghiệp.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "crucial",
      "vital",
      "decisive"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-32",
    "word": "immerse",
    "pos": "v.",
    "ipa": "/ɪˈmɜːs/",
    "meaningVi": "làm đắm chìm / đưa người dùng vào môi trường số chân thực",
    "definitionEn": "To surround and engage users deeply within a simulated 3D digital world.",
    "exampleEn": "Virtual reality headsets can immerse trainees in realistic medical simulations.",
    "exampleVi": "Kính thực tế ảo có thể đưa học viên đắm chìm vào các mô phỏng y khoa chân thực.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "engross",
      "submerge"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-33",
    "word": "command",
    "pos": "n.",
    "ipa": "/kəˈmɑːnd/",
    "meaningVi": "lệnh / chỉ thị trực tiếp người dùng đưa ra cho công cụ AI",
    "definitionEn": "A direct instruction or prompt issued to a software program or AI tool.",
    "exampleEn": "Unlike traditional software waiting for every single command, agentic AI plans multi-step goals.",
    "exampleVi": "Khác với phần mềm truyền thống chờ từng lệnh đơn lẻ, AI tác nhân tự lập kế hoạch cho mục tiêu đa bước.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "instruction",
      "prompt"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-34",
    "word": "customer support",
    "pos": "n. phr.",
    "ipa": "/ˈkʌs.tə.mər səˈpɔːt/",
    "meaningVi": "dịch vụ hỗ trợ khách hàng (giải đáp thắc mắc và chuyển xử lý ca khó)",
    "definitionEn": "Service assisting users by answering inquiries, resolving issues, and escalating complex cases.",
    "exampleEn": "AI agents handle routine customer support tickets and escalate sensitive issues to human staff.",
    "exampleVi": "Các tác nhân AI xử lý phiếu hỗ trợ khách hàng thông thường và chuyển các ca nhạy cảm cho nhân viên.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "customer service",
      "helpdesk"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-35",
    "word": "final output",
    "pos": "n. phr.",
    "ipa": "/ˈfaɪ.nəl ˈaʊt.pʊt/",
    "meaningVi": "đầu ra cuối cùng: kết quả hoàn chỉnh do hệ thống AI tạo ra",
    "definitionEn": "The completed report, code, or decision delivered at the end of an automated AI workflow.",
    "exampleEn": "Editors always review the AI’s final output before publishing official reports.",
    "exampleVi": "Biên tập viên luôn kiểm duyệt đầu ra cuối cùng của AI trước khi xuất bản báo cáo chính thức.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "completed deliverable"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-36",
    "word": "governance frameworks",
    "pos": "n. phr.",
    "ipa": "/ˈɡʌv.ən.əns ˈfreɪm.wɜːks/",
    "meaningVi": "khung quản trị: hệ thống quy tắc kiểm soát rủi ro, bảo mật và đạo đức AI",
    "definitionEn": "Structured institutional guidelines and compliance mechanisms governing safe and ethical AI deployment.",
    "exampleEn": "Enterprises establish strict governance frameworks before connecting AI agents to internal databases.",
    "exampleVi": "Doanh nghiệp thiết lập khung quản trị nghiêm ngặt trước khi kết nối tác nhân AI với cơ sở dữ liệu nội bộ.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "AI policy structures"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-37",
    "word": "identification",
    "pos": "n.",
    "ipa": "/aɪˌden.tɪ.fɪˈkeɪ.ʃən/",
    "meaningVi": "sự nhận dạng / định danh người dùng qua hệ thống bảo mật số",
    "definitionEn": "The process of verifying or recognizing a person’s identity in digital security systems.",
    "exampleEn": "Multi-factor identification protects cloud servers against unauthorized login attempts.",
    "exampleVi": "Định danh đa yếu tố bảo vệ máy chủ đám mây trước các nỗ lực đăng nhập trái phép.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "identity verification"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-38",
    "word": "scheduling",
    "pos": "n.",
    "ipa": "/ˈʃedʒ.uː.lɪŋ/",
    "meaningVi": "lập lịch: sắp xếp cuộc họp, công việc hoặc mốc thời gian tự động bằng AI",
    "definitionEn": "Organizing appointments, tasks, and calendar slots efficiently, often with AI assistance.",
    "exampleEn": "Automated scheduling resolves calendar conflicts across international engineering teams.",
    "exampleVi": "Lập lịch tự động giải quyết xung đột lịch họp giữa các đội kỹ sư quốc tế.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "calendar coordination"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-39",
    "word": "security concerns",
    "pos": "n. phr.",
    "ipa": "/sɪˈkjʊə.rə.ti kənˈsɜːnz/",
    "meaningVi": "các mối lo ngại về bảo mật và quyền riêng tư khi triển khai hệ thống",
    "definitionEn": "Potential cybersecurity vulnerabilities, privacy risks, and data exposure worries in IT systems.",
    "exampleEn": "Unencrypted cloud storage raises serious security concerns for hospital patient records.",
    "exampleVi": "Lưu trữ đám mây không mã hóa làm dấy lên mối lo ngại bảo mật nghiêm trọng đối với hồ sơ bệnh nhân.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "cybersecurity risks"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u5-40",
    "word": "software development",
    "pos": "n. phr.",
    "ipa": "/ˈsɒft.weər dɪˈvel.əp.mənt/",
    "meaningVi": "phát triển phần mềm (thiết kế, lập trình, kiểm thử và bảo trì ứng dụng)",
    "definitionEn": "The engineering lifecycle of coding, testing, debugging, and maintaining computer applications.",
    "exampleEn": "Coding agents accelerate software development by generating unit tests and catching bugs early.",
    "exampleVi": "Các tác nhân lập trình tăng tốc phát triển phần mềm bằng cách tạo ca kiểm thử và bắt lỗi sớm.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "application engineering"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-41",
    "word": "workflow",
    "pos": "n.",
    "ipa": "/ˈwɜːk.fləʊ/",
    "meaningVi": "quy trình công việc: chuỗi các bước nối tiếp nhau để hoàn thành một nhiệm vụ",
    "definitionEn": "A repeatable sequence of tasks and handoffs through which a piece of work passes from start to completion.",
    "exampleEn": "Mapping every step in an approval workflow helps teams eliminate unnecessary delays.",
    "exampleVi": "Lập sơ đồ từng bước trong quy trình phê duyệt giúp các nhóm loại bỏ sự trì hoãn không cần thiết.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "operational sequence",
      "task flow"
    ],
    "topic": "Agentic AI & ICT"
  },
  {
    "id": "u5-42",
    "word": "fingerprints",
    "pos": "n.",
    "ipa": "/ˈfɪŋ.ɡə.prɪnts/",
    "meaningVi": "dấu vân tay (dùng để mở khóa và xác thực sinh trắc học trên thiết bị số)",
    "definitionEn": "Unique ridge patterns on human fingertips widely used for biometric smartphone authentication.",
    "exampleEn": "Smartphones commonly scan fingerprints to unlock devices quickly and securely.",
    "exampleVi": "Điện thoại thông minh thường quét dấu vân tay để mở khóa thiết bị nhanh chóng và an toàn.",
    "unit": 5,
    "isCoreExamUnit": false,
    "synonyms": [
      "touch ID biometrics"
    ],
    "topic": "LMS ICT & AI Quiz"
  },
  {
    "id": "u6-01",
    "word": "project",
    "pos": "n.",
    "ipa": "/ˈprɒdʒ.ekt/",
    "meaningVi": "dự án: nỗ lực tạm thời có điểm đầu – điểm cuối rõ ràng nhằm tạo kết quả độc nhất",
    "definitionEn": "A temporary endeavor undertaken with a defined start and end to create a unique product, service, or result.",
    "exampleEn": "Remember that a project is a temporary effort with a clear goal, deadline, and unique deliverable.",
    "exampleVi": "Hãy nhớ rằng dự án là một nỗ lực tạm thời có mục tiêu, thời hạn và sản phẩm bàn giao độc nhất.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "temporary initiative"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-02",
    "word": "Waterfall",
    "pos": "n.",
    "ipa": "/ˈwɔː.tə.fɔːl/",
    "meaningVi": "mô hình Waterfall (thác nước): quản lý dự án tuyến tính, hoàn tất từng giai đoạn tuần tự",
    "definitionEn": "A linear, sequential project management methodology where each fixed phase finishes before the next begins.",
    "exampleEn": "Waterfall follows a linear, sequential project structure with fixed stages.",
    "exampleVi": "Mô hình Waterfall tuân theo cấu trúc dự án tuần tự, tuyến tính với các giai đoạn cố định.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "linear sequential model"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-03",
    "word": "Agile",
    "pos": "n.",
    "ipa": "/ˈædʒ.aɪl/",
    "meaningVi": "phương pháp Agile: quản lý dự án linh hoạt, lặp vòng ngắn và thích ứng nhanh với thay đổi",
    "definitionEn": "An iterative, flexible project management approach prioritizing collaboration, speed, and continuous customer feedback.",
    "exampleEn": "Agile is a project management approach that emphasizes flexibility, speed, and iterative progress.",
    "exampleVi": "Agile là phương pháp quản lý dự án nhấn mạnh tính linh hoạt, tốc độ và tiến trình phát triển lặp vòng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "iterative methodology"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-04",
    "word": "Scrum",
    "pos": "n.",
    "ipa": "/skrʌm/",
    "meaningVi": "khuôn khổ Scrum: tổ chức công việc Agile thành các chu kỳ ngắn gọi là sprint (1–4 tuần)",
    "definitionEn": "An Agile framework organizing development into short time-boxed cycles called sprints with daily stand-ups and reviews.",
    "exampleEn": "Scrum is a framework for managing work in short development cycles called sprints.",
    "exampleVi": "Scrum là khuôn khổ quản lý công việc theo các chu kỳ phát triển ngắn gọi là sprint.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "sprint-based Agile framework"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-05",
    "word": "Kanban",
    "pos": "n.",
    "ipa": "/ˈkæn.bæn/",
    "meaningVi": "phương pháp Kanban: quản lý luồng công việc trực quan bằng thẻ và các cột (To Do, In Progress, Done)",
    "definitionEn": "A visual workflow management method using cards and columns to limit work-in-progress and improve flow.",
    "exampleEn": "Kanban is a visual workflow method using cards and columns such as To Do, In Progress, and Done.",
    "exampleVi": "Kanban là phương pháp quản lý luồng việc trực quan dùng thẻ và các cột Cần làm, Đang làm, Hoàn thành.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "visual board system"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-06",
    "word": "Lean",
    "pos": "n.",
    "ipa": "/liːn/",
    "meaningVi": "phương pháp Lean (Tinh gọn): tập trung loại bỏ lãng phí và tối đa hóa giá trị khách hàng",
    "definitionEn": "A methodology originated at Toyota focused on eliminating non-value-added waste and maximizing customer value.",
    "exampleEn": "Software teams apply Lean principles to eliminate waste and deliver higher customer value.",
    "exampleVi": "Các nhóm phần mềm áp dụng nguyên tắc Lean để loại bỏ lãng phí và mang lại giá trị cao hơn cho khách hàng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "lean thinking",
      "waste elimination"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-07",
    "word": "project scope",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt skəʊp/",
    "meaningVi": "phạm vi dự án: xác định rõ những công việc/tính năng nào nằm trong và ngoài dự án",
    "definitionEn": "The documented boundaries defining exactly what features, deliverables, and tasks are included and excluded.",
    "exampleEn": "Project scope defines what is included and excluded in a project from the outset.",
    "exampleVi": "Phạm vi dự án xác định rõ những gì được bao gồm và loại trừ khỏi dự án ngay từ đầu.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "scope boundaries",
      "scope statement"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-08",
    "word": "scope creep",
    "pos": "n. phr.",
    "ipa": "/skəʊp kriːp/",
    "meaningVi": "phình đại phạm vi / trượt phạm vi: sự mở rộng yêu cầu dự án mất kiểm soát",
    "definitionEn": "Uncontrolled expansion of project requirements without corresponding adjustments to time, cost, or resources.",
    "exampleEn": "Uncontrolled expansion of project requirements after kickoff is called scope creep.",
    "exampleVi": "Sự mở rộng mất kiểm soát của các yêu cầu dự án sau khi khởi động được gọi là trượt phạm vi.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "requirement inflation"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-09",
    "word": "project timeline",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt ˈtaɪm.laɪn/",
    "meaningVi": "lịch trình / tiến độ dự án: thể hiện các cột mốc quan trọng và hạn chót",
    "definitionEn": "A chronological schedule showing planned tasks, key milestones, and target deadlines.",
    "exampleEn": "A clear project timeline shows key milestones and deadlines for every team.",
    "exampleVi": "Một lịch trình dự án rõ ràng thể hiện các cột mốc quan trọng và thời hạn cho mọi nhóm.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project schedule"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-10",
    "word": "Gantt chart",
    "pos": "n. phr.",
    "ipa": "/ˈɡænt tʃɑːt/",
    "meaningVi": "biểu đồ Gantt: sơ đồ thanh ngang trực quan hóa các nhiệm vụ, thời lượng và tiến độ theo thời gian",
    "definitionEn": "A horizontal bar chart visually displaying project tasks, durations, dependencies, and schedules over time.",
    "exampleEn": "A Gantt chart visually displays project tasks, dependencies, and schedules over time.",
    "exampleVi": "Biểu đồ Gantt hiển thị trực quan các nhiệm vụ dự án, sự phụ thuộc và lịch trình theo thời gian.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "schedule bar chart"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-11",
    "word": "work breakdown structure",
    "pos": "n. phr.",
    "ipa": "/wɜːk ˈbreɪk.daʊn ˈstrʌk.tʃər/",
    "meaningVi": "cấu trúc phân rã công việc (WBS): chia dự án lớn thành các gói công việc nhỏ dễ quản lý",
    "definitionEn": "A hierarchical decomposition breaking a complex project into smaller, manageable work packages and tasks.",
    "exampleEn": "A work breakdown structure breaks a large project into smaller, manageable tasks.",
    "exampleVi": "Cấu trúc phân rã công việc chia một dự án lớn thành các nhiệm vụ nhỏ hơn, dễ quản lý hơn.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "WBS",
      "task decomposition"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-12",
    "word": "critical path method",
    "pos": "n. phr.",
    "ipa": "/ˈkrɪt.ɪ.kəl pɑːθ ˈmeθ.əd/",
    "meaningVi": "phương pháp đường găng (CPM): xác định chuỗi tác vụ quyết định trực tiếp tổng thời gian dự án",
    "definitionEn": "A scheduling algorithm identifying the longest sequence of dependent tasks that determines minimum project duration.",
    "exampleEn": "The critical path method identifies the sequence of tasks that directly determines project duration.",
    "exampleVi": "Phương pháp đường găng xác định chuỗi công việc quyết định trực tiếp tổng thời lượng dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "CPM"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-13",
    "word": "budget",
    "pos": "n.",
    "ipa": "/ˈbʌdʒ.ɪt/",
    "meaningVi": "ngân sách: tổng chi phí ước tính được phân bổ cho dự án",
    "definitionEn": "The approved total financial estimate and cost allocation for completing a project.",
    "exampleEn": "The total estimated amount of money allocated for a project is called the budget.",
    "exampleVi": "Tổng số tiền ước tính được phân bổ cho một dự án được gọi là ngân sách.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "cost allocation",
      "financial plan"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-14",
    "word": "project portfolio management",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt pɔːtˈfəʊ.li.əʊ ˈmæn.ɪdʒ.mənt/",
    "meaningVi": "quản trị danh mục dự án: quản lý chiến lược nhiều dự án cùng lúc",
    "definitionEn": "Centralized strategic selection, prioritization, and oversight of multiple projects across an organization.",
    "exampleEn": "Managing multiple projects strategically as a group is called project portfolio management.",
    "exampleVi": "Quản lý chiến lược nhiều dự án cùng một nhóm được gọi là quản trị danh mục dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "PPM"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-15",
    "word": "project life cycle",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt laɪf ˈsaɪ.kəl/",
    "meaningVi": "vòng đời dự án: toàn bộ các giai đoạn từ khởi động đến kết thúc dự án",
    "definitionEn": "The complete series of phases—Initiation, Planning, Execution, Monitoring, and Closure—from start to finish.",
    "exampleEn": "The project life cycle describes all phases from initiation to formal closure of a project.",
    "exampleVi": "Vòng đời dự án mô tả tất cả các giai đoạn từ lúc khởi động đến khi chính thức đóng dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project phases"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-16",
    "word": "initiation",
    "pos": "n.",
    "ipa": "/ɪˌnɪʃ.iˈeɪ.ʃən/",
    "meaningVi": "giai đoạn khởi động dự án (xác định mục tiêu ban đầu và tính khả thi)",
    "definitionEn": "The first phase of a project that formally authorizes it and defines high-level goals.",
    "exampleEn": "The initiation phase formally starts the project and aligns key stakeholders.",
    "exampleVi": "Giai đoạn khởi động chính thức bắt đầu dự án và thống nhất định hướng với các bên liên quan.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "kickoff phase"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-17",
    "word": "planning",
    "pos": "n.",
    "ipa": "/ˈplæn.ɪŋ/",
    "meaningVi": "giai đoạn lập kế hoạch (xác định chi tiết mục tiêu, lịch trình, ngân sách và rủi ro)",
    "definitionEn": "The project phase dedicated to defining detailed objectives, scope, schedules, budgets, and risk responses.",
    "exampleEn": "Defining detailed objectives, tasks, and schedules happens during the planning phase.",
    "exampleVi": "Việc xác định chi tiết mục tiêu, nhiệm vụ và lịch trình diễn ra trong giai đoạn lập kế hoạch.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project blueprinting"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-18",
    "word": "execution",
    "pos": "n.",
    "ipa": "/ˌek.sɪˈkjuː.ʃən/",
    "meaningVi": "giai đoạn thực thi / triển khai (đưa kế hoạch dự án vào hành động thực tế)",
    "definitionEn": "The phase in which project plans are put into action and deliverables are actively built.",
    "exampleEn": "The phase where project plans are put into action and features are built is called execution.",
    "exampleVi": "Giai đoạn mà kế hoạch dự án được đưa vào hành động và xây dựng sản phẩm gọi là thực thi.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "implementation"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-19",
    "word": "monitoring and controlling",
    "pos": "n. phr.",
    "ipa": "/ˈmɒn.ɪ.tər.ɪŋ ænd kənˈtrəʊ.lɪŋ/",
    "meaningVi": "giai đoạn giám sát và kiểm soát (theo dõi tiến độ, chi phí và xử lý sai lệch)",
    "definitionEn": "Tracking project progress, measuring KPIs against the plan, and applying corrective actions.",
    "exampleEn": "Tracking progress, quality, and cost variance is part of monitoring and controlling.",
    "exampleVi": "Theo dõi tiến độ, chất lượng và chênh lệch chi phí là một phần của giám sát và kiểm soát.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "performance tracking"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-20",
    "word": "closure",
    "pos": "n.",
    "ipa": "/ˈkləʊ.ʒər/",
    "meaningVi": "giai đoạn kết thúc / đóng dự án chính thức (bàn giao và đúc kết bài học kinh nghiệm)",
    "definitionEn": "The final project phase that formally hands over deliverables, releases resources, and records lessons learned.",
    "exampleEn": "The final phase that formally ends a project and archives lessons learned is closure.",
    "exampleVi": "Giai đoạn cuối cùng chính thức khép lại dự án và lưu trữ bài học kinh nghiệm là đóng dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "closing",
      "project sign-off"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-21",
    "word": "resources",
    "pos": "n.",
    "ipa": "/rɪˈzɔː.sɪz/",
    "meaningVi": "nguồn lực dự án (nhân sự, thiết bị, phần mềm, vật tư và kinh phí)",
    "definitionEn": "People, equipment, tools, software, and materials required to carry out project tasks.",
    "exampleEn": "People, equipment, and materials needed to complete a project are resources.",
    "exampleVi": "Con người, trang thiết bị và vật tư cần thiết để hoàn thành dự án là các nguồn lực.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "assets",
      "inputs"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-22",
    "word": "stakeholder",
    "pos": "n.",
    "ipa": "/ˈsteɪkˌhəʊl.dər/",
    "meaningVi": "bên liên quan: cá nhân hoặc tổ chức bị ảnh hưởng hoặc có quyền lợi trong dự án",
    "definitionEn": "Any person, client, team member, or group affected by or interested in a project’s process or outcome.",
    "exampleEn": "Anyone affected by or interested in the project outcome is a stakeholder.",
    "exampleVi": "Bất kỳ ai bị ảnh hưởng hoặc quan tâm đến kết quả dự án đều là một bên liên quan.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "interested party"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-23",
    "word": "deliverables",
    "pos": "n.",
    "ipa": "/dɪˈlɪv.ər.ə.bəlz/",
    "meaningVi": "sản phẩm bàn giao (báo cáo, phần mềm, kết quả cụ thể chuyển giao cho khách hàng)",
    "definitionEn": "Tangible or digital outputs, reports, or software features produced and submitted to clients.",
    "exampleEn": "Final software releases and reports submitted to clients are known as deliverables.",
    "exampleVi": "Các bản phát hành phần mềm và báo cáo cuối cùng nộp cho khách hàng được gọi là sản phẩm bàn giao.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project outputs"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-24",
    "word": "key performance indicators",
    "pos": "n. phr.",
    "ipa": "/kiː pəˈfɔː.məns ˈɪn.dɪ.keɪ.təz/",
    "meaningVi": "chỉ số đánh giá hiệu suất then chốt (KPIs): các thước đo định lượng sự thành công dự án",
    "definitionEn": "Quantifiable metrics used to track and evaluate how effectively a project achieves its objectives.",
    "exampleEn": "Key performance indicators track measurable values to assess project success.",
    "exampleVi": "Các chỉ số đánh giá hiệu suất then chốt theo dõi giá trị đo lường được để đánh giá thành công dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "KPIs",
      "success metrics"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-25",
    "word": "project plan",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt plæn/",
    "meaningVi": "bản kế hoạch dự án chi tiết (nêu rõ mục tiêu, nhiệm vụ, lịch trình và nguồn lực)",
    "definitionEn": "A formal, approved document guiding execution by detailing objectives, tasks, schedules, and responsibilities.",
    "exampleEn": "A detailed document outlining objectives, tasks, and deadlines is a project plan.",
    "exampleVi": "Tài liệu chi tiết phác thảo mục tiêu, công việc và hạn chót là bản kế hoạch dự án.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "execution blueprint"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-26",
    "word": "feasibility study",
    "pos": "n. phr.",
    "ipa": "/ˌfiː.zəˈbɪl.ə.ti ˈstʌd.i/",
    "meaningVi": "nghiên cứu khả thi: đánh giá dự án có thực tế, khả thi về kỹ thuật và tài chính hay không",
    "definitionEn": "An early assessment evaluating whether a proposed project is technically, legally, and financially viable.",
    "exampleEn": "Conducting a feasibility study evaluates whether a proposed project is practical and worth pursuing.",
    "exampleVi": "Thực hiện nghiên cứu khả thi giúp đánh giá liệu dự án đề xuất có thực tế và đáng đầu tư hay không.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "viability analysis"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-27",
    "word": "change management",
    "pos": "n. phr.",
    "ipa": "/tʃeɪndʒ ˈmæn.ɪdʒ.mənt/",
    "meaningVi": "quản lý thay đổi: kiểm soát tác động của các yêu cầu mới phát sinh đối với dự án",
    "definitionEn": "A structured process for reviewing, approving, and managing the impact of new or modified requirements.",
    "exampleEn": "Evaluating and managing the impact of new client requirements is known as change management.",
    "exampleVi": "Đánh giá và kiểm soát tác động của các yêu cầu mới từ khách hàng được gọi là quản lý thay đổi.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "change control"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-28",
    "word": "earned value management",
    "pos": "n. phr.",
    "ipa": "/ɜːnd ˈvæl.juː ˈmæn.ɪdʒ.mənt/",
    "meaningVi": "quản lý giá trị thu được (EVM): đo lường hiệu suất dự án bằng cách đối chiếu kế hoạch và thực tế về chi phí – tiến độ",
    "definitionEn": "A quantitative technique measuring project performance by comparing planned value, earned value, and actual cost.",
    "exampleEn": "Earned value management measures project performance objectively against cost and schedule baselines.",
    "exampleVi": "Quản lý giá trị thu được đo lường khách quan hiệu suất dự án so với mốc chi phí và tiến độ.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "EVM"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-29",
    "word": "risk management",
    "pos": "n. phr.",
    "ipa": "/rɪsk ˈmæn.ɪdʒ.mənt/",
    "meaningVi": "quản trị rủi ro: nhận diện sớm các vấn đề tiềm ẩn và lập phương án ứng phó",
    "definitionEn": "The proactive process of identifying, analyzing, and mitigating potential threats to a project.",
    "exampleEn": "Proactive risk management identifies potential problems early and plans mitigation responses.",
    "exampleVi": "Quản trị rủi ro chủ động giúp nhận diện sớm vấn đề tiềm ẩn và lập kế hoạch ứng phó.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "risk mitigation"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-30",
    "word": "IT project manager",
    "pos": "n. phr.",
    "ipa": "/ˌaɪˈtiː ˈprɒdʒ.ekt ˈmæn.ɪ.dʒər/",
    "meaningVi": "quản lý dự án CNTT: người lãnh đạo, lập kế hoạch và điều phối dự án công nghệ",
    "definitionEn": "The professional responsible for leading, coordinating, and delivering information technology projects on time and budget.",
    "exampleEn": "An IT project manager combines traditional management skills with technical expertise.",
    "exampleVi": "Người quản lý dự án CNTT kết hợp kỹ năng quản trị truyền thống với chuyên môn kỹ thuật.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "technical PM"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-31",
    "word": "soft management skills",
    "pos": "n. phr.",
    "ipa": "/sɒft ˈmæn.ɪdʒ.mənt skɪlz/",
    "meaningVi": "kỹ năng quản lý mềm (giao tiếp, lắng nghe tích cực, giải quyết xung đột, lãnh đạo)",
    "definitionEn": "Interpersonal leadership abilities such as active listening, empathy, communication, and conflict resolution.",
    "exampleEn": "Strong soft management skills help project managers motivate and coordinate diverse teams.",
    "exampleVi": "Kỹ năng quản lý mềm vững vàng giúp quản lý dự án truyền động lực và điều phối đội ngũ đa dạng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "people skills",
      "interpersonal leadership"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-32",
    "word": "coordination",
    "pos": "n.",
    "ipa": "/kəʊˌɔː.dɪˈneɪ.ʃən/",
    "meaningVi": "sự phối hợp / điều phối nhịp nhàng giữa các thành viên và bộ phận",
    "definitionEn": "Organizing different developers, designers, and testers so they work together harmoniously.",
    "exampleEn": "Successful software releases require effective coordination across backend, frontend, and QA teams.",
    "exampleVi": "Các đợt phát hành phần mềm thành công đòi hỏi sự phối hợp hiệu quả giữa nhóm backend, frontend và QA.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "team alignment",
      "orchestration"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-33",
    "word": "sprint",
    "pos": "n.",
    "ipa": "/sprɪnt/",
    "meaningVi": "chu kỳ làm việc ngắn cố định trong Scrum (thường kéo dài 1–4 tuần)",
    "definitionEn": "A fixed, short time-boxed iteration in Scrum—commonly two weeks—during which a usable increment is completed.",
    "exampleEn": "In Scrum, work is organized into a two-week sprint to build and test priority features.",
    "exampleVi": "Trong Scrum, công việc được tổ chức thành một chu kỳ sprint hai tuần để xây dựng và kiểm thử tính năng ưu tiên.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "iteration",
      "short work cycle"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-34",
    "word": "sprint review",
    "pos": "n. phr.",
    "ipa": "/sprɪnt rɪˈvjuː/",
    "meaningVi": "buổi đánh giá kết quả Sprint: nhóm trình diễn tính năng hoàn thành và thu thập phản hồi từ stakeholder",
    "definitionEn": "A meeting at the end of a sprint where the team demonstrates completed work and gathers stakeholder feedback.",
    "exampleEn": "During a sprint review, the team demonstrates completed work and gathers stakeholder feedback.",
    "exampleVi": "Trong buổi đánh giá Sprint, nhóm trình diễn phần việc đã hoàn thành và thu thập phản hồi từ các bên liên quan.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "sprint demo"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-35",
    "word": "retrospective",
    "pos": "n.",
    "ipa": "/ˌret.rəˈspek.tɪv/",
    "meaningVi": "buổi họp nhìn lại quy trình (Sprint Retrospective): nhóm tự đánh giá để cải tiến cách làm việc ở sprint tiếp theo",
    "definitionEn": "An internal ceremony after a sprint where the team reflects on its collaboration and identifies process improvements.",
    "exampleEn": "In a sprint retrospective, the team reflects on ways to improve its internal development process.",
    "exampleVi": "Trong buổi họp cải tiến Sprint, cả nhóm cùng nhìn lại để tìm cách nâng cao quy trình làm việc nội bộ.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "sprint retrospective",
      "post-sprint reflection"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-36",
    "word": "daily stand-up",
    "pos": "n. phr.",
    "ipa": "/ˈdeɪ.li ˈstænd.ʌp/",
    "meaningVi": "cuộc họp ngắn hằng ngày (15 phút) để cập nhật tiến độ, kế hoạch hôm nay và vướng mắc",
    "definitionEn": "A brief daily synchronization meeting where team members share progress, next steps, and blockers.",
    "exampleEn": "Developers share progress and blockers during a 15-minute daily stand-up every morning.",
    "exampleVi": "Các lập trình viên chia sẻ tiến độ và trở ngại trong cuộc họp ngắn hằng ngày 15 phút mỗi sáng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "stand-up meeting",
      "daily Scrum"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-37",
    "word": "product backlog",
    "pos": "n. phr.",
    "ipa": "/ˈprɒdʒ.ekt ˈbæk.lɒɡ/",
    "meaningVi": "danh sách tồn đọng sản phẩm đã sắp xếp theo thứ tự ưu tiên (tính năng, sửa lỗi, yêu cầu)",
    "definitionEn": "An ordered, prioritized list of features, enhancements, and bug fixes needed for a product.",
    "exampleEn": "High-value tasks are selected from the product backlog during sprint planning.",
    "exampleVi": "Các nhiệm vụ giá trị cao được chọn ra từ danh sách tồn đọng sản phẩm trong buổi lập kế hoạch sprint.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "backlog",
      "prioritized feature list"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-38",
    "word": "blocker",
    "pos": "n.",
    "ipa": "/ˈblɒk.ər/",
    "meaningVi": "trở ngại / điểm nghẽn làm dừng hoặc làm chậm tiến độ công việc",
    "definitionEn": "An obstacle, dependency, or critical bug preventing a team member from moving a task forward.",
    "exampleEn": "An unstable payment API became our main blocker before next week’s client demo.",
    "exampleVi": "API thanh toán thiếu ổn định đã trở thành trở ngại chính của chúng tôi trước buổi demo tuần tới.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "impediment",
      "bottleneck"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-39",
    "word": "milestone",
    "pos": "n.",
    "ipa": "/ˈmaɪl.stəʊn/",
    "meaningVi": "cột mốc quan trọng đánh dấu sự hoàn tất một giai đoạn lớn trong dự án",
    "definitionEn": "A significant checkpoint or event marking major progress along a project timeline.",
    "exampleEn": "Passing security QA testing is a critical milestone before public app launch.",
    "exampleVi": "Vượt qua kiểm thử bảo mật QA là cột mốc quan trọng trước khi ra mắt ứng dụng ra công chúng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "key checkpoint"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-40",
    "word": "QA testing",
    "pos": "n. phr.",
    "ipa": "/ˌkjuːˈeɪ ˈtes.tɪŋ/",
    "meaningVi": "kiểm thử đảm bảo chất lượng: tìm lỗi và xác nhận sản phẩm vận hành ổn định",
    "definitionEn": "Quality assurance testing performed to detect software bugs and verify requirements before release.",
    "exampleEn": "Thorough QA testing helps ensure product quality and prevents payment errors in production.",
    "exampleVi": "Kiểm thử QA kỹ lưỡng giúp bảo đảm chất lượng sản phẩm và ngăn lỗi thanh toán khi vận hành thực tế.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "quality assurance"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-41",
    "word": "lessons learned",
    "pos": "n. phr.",
    "ipa": "/ˈles.ənz lɜːnd/",
    "meaningVi": "bài học kinh nghiệm đúc kết từ dự án để cải thiện các dự án sau",
    "definitionEn": "Documented insights gained from successes and mistakes during a project to guide future teams.",
    "exampleEn": "Documenting lessons learned during project closure helps future teams avoid similar pitfalls.",
    "exampleVi": "Ghi chép bài học kinh nghiệm khi đóng dự án giúp các nhóm tương lai tránh lặp lại sai lầm tương tự.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project post-mortem insights"
    ],
    "topic": "Core Project Management"
  },
  {
    "id": "u6-42",
    "word": "overproduction",
    "pos": "n.",
    "ipa": "/ˌəʊ.və.prəˈdʌk.ʃən/",
    "meaningVi": "sản xuất dư thừa / vượt quá nhu cầu thực tế của khách hàng (lãng phí trong Lean/Kanban)",
    "definitionEn": "Producing more items or features than customers currently demand, considered a primary form of waste in Lean.",
    "exampleEn": "Toyota’s early Kanban card system helped eliminate waste and reduce overproduction.",
    "exampleVi": "Hệ thống thẻ Kanban thời kỳ đầu của Toyota đã giúp loại bỏ lãng phí và giảm sản xuất dư thừa.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "excessive production"
    ],
    "topic": "LMS Lean & Kanban"
  },
  {
    "id": "u6-43",
    "word": "just-in-time",
    "pos": "adj.",
    "ipa": "/ˌdʒʌst ɪn ˈtaɪm/",
    "meaningVi": "vừa đúng lúc (JIT): chỉ sản xuất hoặc cung ứng dựa trên nhu cầu thực tế của khách hàng",
    "definitionEn": "A pull-based production strategy delivering materials or work items exactly when needed to minimize inventory.",
    "exampleEn": "Pull systems are closely associated with just-in-time production based on actual customer demand.",
    "exampleVi": "Hệ thống kéo gắn liền mật thiết với phương thức sản xuất vừa đúng lúc dựa trên nhu cầu thực của khách hàng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "JIT",
      "demand-driven"
    ],
    "topic": "LMS Lean & Kanban"
  },
  {
    "id": "u6-44",
    "word": "action plan",
    "pos": "n. phr.",
    "ipa": "/ˈæk.ʃən plæn/",
    "meaningVi": "kế hoạch hành động cụ thể: nêu rõ việc cần làm, người phụ trách và thời hạn",
    "definitionEn": "A concrete checklist specifying tasks, assigned owners, and deadlines to achieve an immediate goal.",
    "exampleEn": "A clear action plan ensures every developer knows what to deliver and when.",
    "exampleVi": "Một kế hoạch hành động rõ ràng bảo đảm mọi lập trình viên đều biết cần bàn giao gì và khi nào.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "execution checklist"
    ],
    "topic": "PM Word Bank"
  },
  {
    "id": "u6-45",
    "word": "API",
    "pos": "n.",
    "ipa": "/ˌeɪ.piːˈaɪ/",
    "meaningVi": "giao diện lập trình ứng dụng (kết nối trao đổi dữ liệu giữa backend và frontend)",
    "definitionEn": "Application Programming Interface allowing frontend screens and backend servers to exchange data.",
    "exampleEn": "The payment screen was blocked until the backend team stabilized the payment API.",
    "exampleVi": "Màn hình thanh toán bị chững lại cho đến khi đội backend làm ổn định API thanh toán.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "application programming interface"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-46",
    "word": "backend developer",
    "pos": "n. phr.",
    "ipa": "/ˌbækˈend dɪˈvel.ə.pər/",
    "meaningVi": "lập trình viên phụ trách xử lý phía máy chủ, cơ sở dữ liệu và API",
    "definitionEn": "A software engineer building server-side logic, databases, authentication, and APIs.",
    "exampleEn": "Our backend developer optimized server performance to handle heavy traffic during ticket sales.",
    "exampleVi": "Lập trình viên backend của chúng tôi đã tối ưu hiệu năng máy chủ để chịu tải lớn trong đợt mở bán vé.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "server-side engineer"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-47",
    "word": "behind schedule",
    "pos": "adj. phr.",
    "ipa": "/bɪˈhaɪnd ˈʃedʒ.uːl/",
    "meaningVi": "chậm tiến độ so với lịch trình kế hoạch đã đề ra",
    "definitionEn": "Progressing more slowly than planned, risking missed milestones or late delivery.",
    "exampleEn": "Unresolved API bugs pushed the mobile app release two weeks behind schedule.",
    "exampleVi": "Các lỗi API chưa khắc phục đã đẩy đợt phát hành ứng dụng di động chậm tiến độ hai tuần.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "delayed",
      "overdue"
    ],
    "topic": "PM Word Bank"
  },
  {
    "id": "u6-48",
    "word": "bug",
    "pos": "n.",
    "ipa": "/bʌɡ/",
    "meaningVi": "lỗi phần mềm khiến ứng dụng hoạt động sai hoặc bị treo",
    "definitionEn": "A coding defect or flaw in software producing incorrect results or unexpected crashes.",
    "exampleEn": "QA testers caught a critical payment bug before the banking app went live.",
    "exampleVi": "Kiểm thử viên QA đã bắt được một lỗi thanh toán nghiêm trọng trước khi ứng dụng ngân hàng lên sóng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "software defect",
      "glitch"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-49",
    "word": "changing requirements",
    "pos": "n. phr.",
    "ipa": "/ˈtʃeɪn.dʒɪŋ rɪˈkwaɪə.mənts/",
    "meaningVi": "các yêu cầu thay đổi liên tục trong quá trình phát triển dự án",
    "definitionEn": "Evolving client needs or market shifts requiring adjustments to features during development.",
    "exampleEn": "Agile teams embrace changing requirements through short sprints and regular feedback.",
    "exampleVi": "Các nhóm Agile đón nhận yêu cầu thay đổi thông qua các chu kỳ sprint ngắn và phản hồi định kỳ.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "evolving specifications"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-50",
    "word": "client expectation",
    "pos": "n. phr.",
    "ipa": "/ˈklaɪ.ənt ˌek.spekˈteɪ.ʃən/",
    "meaningVi": "kỳ vọng của khách hàng về tính năng, chất lượng và thời hạn bàn giao",
    "definitionEn": "What the customer anticipates regarding product quality, scope, cost, and delivery dates.",
    "exampleEn": "Transparent sprint demos align client expectation with actual engineering progress.",
    "exampleVi": "Các buổi demo sprint minh bạch giúp đồng bộ kỳ vọng của khách hàng với tiến độ kỹ thuật thực tế.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "customer expectation"
    ],
    "topic": "PM Word Bank"
  },
  {
    "id": "u6-51",
    "word": "continuous feedback",
    "pos": "n. phr.",
    "ipa": "/kənˈtɪn.ju.əs ˈfiːd.bæk/",
    "meaningVi": "phản hồi liên tục xuyên suốt quá trình phát triển sản phẩm",
    "definitionEn": "Ongoing input from users, testers, and stakeholders after every iteration to guide improvements.",
    "exampleEn": "Agile development relies on continuous feedback rather than waiting until final delivery.",
    "exampleVi": "Phát triển Agile dựa vào phản hồi liên tục thay vì chờ đến tận lúc bàn giao cuối cùng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "frequent feedback"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-52",
    "word": "documentation",
    "pos": "n.",
    "ipa": "/ˌdɒk.jə.menˈteɪ.ʃən/",
    "meaningVi": "tài liệu hóa / hồ sơ kỹ thuật và quản lý dự án",
    "definitionEn": "Written specifications, architecture guides, and user manuals recording how a system works.",
    "exampleEn": "Clear API documentation helps frontend and backend developers integrate features smoothly.",
    "exampleVi": "Tài liệu kỹ thuật API rõ ràng giúp lập trình viên frontend và backend tích hợp tính năng trơn tru.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "technical specs"
    ],
    "topic": "PM Word Bank"
  },
  {
    "id": "u6-53",
    "word": "frontend developer",
    "pos": "n. phr.",
    "ipa": "/ˌfrʌntˈend dɪˈvel.ə.pər/",
    "meaningVi": "lập trình viên phụ trách xây dựng giao diện phía người dùng (frontend)",
    "definitionEn": "A software engineer implementing visual layouts, interactive screens, and client-side experiences.",
    "exampleEn": "The frontend developer updated the payment confirmation screen based on UX feedback.",
    "exampleVi": "Lập trình viên frontend đã cập nhật màn hình xác nhận thanh toán dựa trên phản hồi UX.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "UI engineer"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-54",
    "word": "heavy traffic",
    "pos": "n. phr.",
    "ipa": "/ˈhev.i ˈtræf.ɪk/",
    "meaningVi": "lượng truy cập đồng thời rất lớn đổ về máy chủ hoặc ứng dụng",
    "definitionEn": "A surge of concurrent user requests placing intense load on servers and APIs.",
    "exampleEn": "The ticket-booking API remained stable even under heavy traffic on opening day.",
    "exampleVi": "API đặt vé vẫn duy trì ổn định ngay cả dưới lượng truy cập lớn vào ngày mở bán đầu tiên.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "high server load"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-55",
    "word": "iterative",
    "pos": "adj.",
    "ipa": "/ˈɪt.ər.ə.tɪv/",
    "meaningVi": "mang tính lặp vòng (xây dựng, rà soát và tinh chỉnh qua nhiều chu kỳ liên tiếp)",
    "definitionEn": "Developed through repeated cycles of building, testing, reviewing, and refining.",
    "exampleEn": "Agile is an iterative methodology that improves software quality after every sprint.",
    "exampleVi": "Agile là phương pháp mang tính lặp vòng giúp nâng cao chất lượng phần mềm sau mỗi sprint.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "cyclical",
      "incremental"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-56",
    "word": "Kanban board",
    "pos": "n. phr.",
    "ipa": "/ˈkæn.bæn bɔːd/",
    "meaningVi": "bảng Kanban trực quan hóa trạng thái công việc theo cột (To Do, In Progress, Done)",
    "definitionEn": "A visual project board displaying task cards moving across workflow columns.",
    "exampleEn": "IT project managers use timelines and a Kanban board to visualize daily workflow.",
    "exampleVi": "Quản lý dự án CNTT dùng lịch trình và bảng Kanban để trực quan hóa luồng công việc hằng ngày.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "project board"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-57",
    "word": "prioritize",
    "pos": "v.",
    "ipa": "/praɪˈɒr.ɪ.taɪz/",
    "meaningVi": "sắp xếp thứ tự ưu tiên (tập trung giải quyết hạng mục quan trọng nhất trước)",
    "definitionEn": "To rank tasks or features by business value and urgency so critical items are built first.",
    "exampleEn": "Before next week’s demo, our team must prioritize a stable main payment flow.",
    "exampleVi": "Trước buổi demo tuần tới, nhóm chúng ta phải ưu tiên luồng thanh toán chính thật ổn định.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "rank by urgency"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-58",
    "word": "product vision",
    "pos": "n. phr.",
    "ipa": "/ˈprɒd.ʌkt ˈvɪʒ.ən/",
    "meaningVi": "tầm nhìn sản phẩm: mục đích dài hạn và giá trị cốt lõi mà sản phẩm hướng tới",
    "definitionEn": "The overarching long-term purpose and target customer value guiding product development.",
    "exampleEn": "A compelling product vision keeps cross-functional Scrum teams aligned across every sprint.",
    "exampleVi": "Tầm nhìn sản phẩm thuyết phục giúp các nhóm Scrum liên chức năng luôn đồng lòng qua mọi sprint.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "strategic direction"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-59",
    "word": "scope statement",
    "pos": "n. phr.",
    "ipa": "/skəʊp ˈsteɪt.mənt/",
    "meaningVi": "bản tuyên bố phạm vi dự án chính thức (làm cơ sở ngăn ngừa trượt phạm vi)",
    "definitionEn": "An official project document detailing deliverables, boundaries, assumptions, and exclusions.",
    "exampleEn": "A signed scope statement protects the engineering team against last-minute scope creep.",
    "exampleVi": "Bản tuyên bố phạm vi đã ký kết giúp bảo vệ đội kỹ thuật trước tình trạng phình đại yêu cầu phút chót.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "scope specification"
    ],
    "topic": "PM Word Bank"
  },
  {
    "id": "u6-60",
    "word": "test case",
    "pos": "n. phr.",
    "ipa": "/test keɪs/",
    "meaningVi": "ca kiểm thử / kịch bản kiểm thử cụ thể dùng để xác minh tính năng phần mềm",
    "definitionEn": "A documented set of inputs, execution steps, and expected results used by QA testers to verify a feature.",
    "exampleEn": "QA engineers prepared every payment test case in advance before Thursday’s build.",
    "exampleVi": "Các kỹ sư QA đã chuẩn bị trước mọi ca kiểm thử thanh toán trước bản dựng ngày thứ Năm.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "QA scenario"
    ],
    "topic": "Agile & Scrum"
  },
  {
    "id": "u6-61",
    "word": "work package",
    "pos": "n. phr.",
    "ipa": "/wɜːk ˈpæk.ɪdʒ/",
    "meaningVi": "gói công việc: đơn vị nhiệm vụ nhỏ nhất ở cấp thấp nhất của WBS",
    "definitionEn": "The smallest, estimable unit of deliverable work at the lowest level of a Work Breakdown Structure.",
    "exampleEn": "Each work package in the WBS has a single owner, budget estimate, and deadline.",
    "exampleVi": "Mỗi gói công việc trong WBS đều có một người phụ trách, dự toán ngân sách và hạn chót rõ ràng.",
    "unit": 6,
    "isCoreExamUnit": true,
    "synonyms": [
      "WBS unit"
    ],
    "topic": "PM Word Bank"
  }
];

export const VOCAB_CONTEXT_QUESTIONS: VocabContextQuestion[] = [
  {
    "id": "vq-u1-01",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Users scroll through personalized content on their social media ______.",
    "options": [
      "drawbacks",
      "newsfeed",
      "simulations",
      "paradigms"
    ],
    "correctIndex": 1,
    "correctAnswer": "newsfeed",
    "explanationVi": "Cụm \"social media newsfeed\" là bảng tin mạng xã hội nơi người dùng cuộn xem nội dung. Các từ drawbacks (nhược điểm), simulations (mô phỏng), paradigms (mô hình lý thuyết) sai ngữ cảnh.",
    "targetWord": "newsfeed"
  },
  {
    "id": "vq-u1-02",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "First, ______ allows people to create images, videos, music, and articles quickly using artificial intelligence.",
    "options": [
      "AI-generated media",
      "media literacy",
      "geographical tagging",
      "transparency"
    ],
    "correctIndex": 0,
    "correctAnswer": "AI-generated media",
    "explanationVi": "Trích bài LMS Unit 1 (The Future of Digital Media): \"AI-generated media\" là nội dung truyền thông do AI tự động tạo ra nhanh chóng.",
    "targetWord": "AI-generated media"
  },
  {
    "id": "vq-u1-03",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "On social media, an ______ studies users’ interests and decides what content they see.",
    "options": [
      "influencer",
      "algorithm",
      "authenticity",
      "metaverse"
    ],
    "correctIndex": 1,
    "correctAnswer": "algorithm",
    "explanationVi": "Thuật toán (algorithm) phân tích hành vi, sở thích của người dùng để quyết định nội dung hiển thị trên bảng tin.",
    "targetWord": "algorithm"
  },
  {
    "id": "vq-u1-04",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Platform algorithms are designed to increase ______ and keep users online longer.",
    "options": [
      "misinformation",
      "digital literacy",
      "audience engagement",
      "credibility"
    ],
    "correctIndex": 2,
    "correctAnswer": "audience engagement",
    "explanationVi": "Mục tiêu chính của thuật toán mạng xã hội là tăng mức độ tương tác của khán giả (audience engagement).",
    "targetWord": "audience engagement"
  },
  {
    "id": "vq-u1-05",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "______ allows people to communicate in virtual 3D environments using headsets or smart overlays.",
    "options": [
      "AR/VR communication",
      "Influencer marketing",
      "Ad-supported media",
      "Geographical tagging"
    ],
    "correctIndex": 0,
    "correctAnswer": "AR/VR communication",
    "explanationVi": "Giao tiếp thực tế tăng cường / thực tế ảo (AR/VR communication) cho phép tương tác trong không gian ảo.",
    "targetWord": "AR/VR communication"
  },
  {
    "id": "vq-u1-06",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Immersive technologies may become important parts of the ______, where people can study, work, shop, and socialize online.",
    "options": [
      "newsfeed",
      "metaverse",
      "algorithm",
      "demographic"
    ],
    "correctIndex": 1,
    "correctAnswer": "metaverse",
    "explanationVi": "Metaverse (vũ trụ ảo) là không gian ảo 3D nơi con người học tập, làm việc, mua sắm và giao lưu trực tuyến.",
    "targetWord": "metaverse"
  },
  {
    "id": "vq-u1-07",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Successful online creators with millions of followers often collaborate with brands through ______ to advertise products.",
    "options": [
      "media literacy",
      "influencer marketing",
      "digital literacy",
      "refinement"
    ],
    "correctIndex": 1,
    "correctAnswer": "influencer marketing",
    "explanationVi": "Influencer marketing (tiếp thị qua người có sức ảnh hưởng) là chiến lược thương hiệu hợp tác với influencer để quảng bá sản phẩm.",
    "targetWord": "influencer marketing"
  },
  {
    "id": "vq-u1-08",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "______, such as live Q&A broadcasts, helps creators communicate with viewers in real time.",
    "options": [
      "Livestreaming",
      "Geographical tagging",
      "Refinement",
      "Personal feed"
    ],
    "correctIndex": 0,
    "correctAnswer": "Livestreaming",
    "explanationVi": "Livestreaming (phát trực tiếp) giúp nhà sáng tạo giao tiếp với người xem ngay theo thời gian thực (in real time).",
    "targetWord": "livestreaming"
  },
  {
    "id": "vq-u1-09",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Because digital content can be edited or generated by AI, verifying ______—whether content is real—has become difficult.",
    "options": [
      "demographic",
      "authenticity",
      "livestreaming",
      "hashtags"
    ],
    "correctIndex": 1,
    "correctAnswer": "authenticity",
    "explanationVi": "Authenticity là tính chân thực (nội dung có thật hay đã bị cắt ghép/tạo giả bởi AI).",
    "targetWord": "authenticity"
  },
  {
    "id": "vq-u1-10",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Fake AI content can reduce the ______ of online information and increase the spread of misinformation.",
    "options": [
      "credibility",
      "metaverse",
      "recipients",
      "refinement"
    ],
    "correctIndex": 0,
    "correctAnswer": "credibility",
    "explanationVi": "Credibility (độ tin cậy) đi trong cụm \"reduce the credibility of online information\" trong bài LMS Unit 1.",
    "targetWord": "credibility"
  },
  {
    "id": "vq-u1-11",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Unverified posts on social networks accelerate the spread of ______, misleading the public.",
    "options": [
      "transparency",
      "misinformation",
      "media literacy",
      "refinement"
    ],
    "correctIndex": 1,
    "correctAnswer": "misinformation",
    "explanationVi": "Misinformation là thông tin sai lệch hoặc chưa chính xác gây hiểu lầm trên mạng.",
    "targetWord": "misinformation"
  },
  {
    "id": "vq-u1-12",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "______ helps users critically analyze and evaluate media messages, while digital literacy helps them use tools safely.",
    "options": [
      "Media literacy",
      "Creator content",
      "Recommendation system",
      "Ad-supported media"
    ],
    "correctIndex": 0,
    "correctAnswer": "Media literacy",
    "explanationVi": "Phân biệt chuẩn LMS Unit 1: Media literacy giúp phân tích & đánh giá thông điệp truyền thông; Digital literacy giúp sử dụng công cụ số an toàn, hiệu quả.",
    "targetWord": "media literacy"
  },
  {
    "id": "vq-u1-13",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "A ______ suggests videos, articles, or products based on users’ previous activities, which may limit diverse viewpoints.",
    "options": [
      "recommendation system",
      "mobile-first design",
      "geographical tagging",
      "recipient"
    ],
    "correctIndex": 0,
    "correctAnswer": "recommendation system",
    "explanationVi": "Hệ thống gợi ý (recommendation system) đề xuất nội dung dựa trên lịch sử hoạt động của người dùng.",
    "targetWord": "recommendation system"
  },
  {
    "id": "vq-u1-14",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Technology companies should improve ______ by clearly explaining how algorithms work and how personal data is used.",
    "options": [
      "misinformation",
      "transparency",
      "livestreaming",
      "hashtags"
    ],
    "correctIndex": 1,
    "correctAnswer": "transparency",
    "explanationVi": "Transparency (tính minh bạch) đòi hỏi doanh nghiệp công nghệ giải thích rõ cơ chế thuật toán và cách dùng dữ liệu cá nhân.",
    "targetWord": "transparency"
  },
  {
    "id": "vq-u1-15",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "Which term refers to \"communication formats or channels integrating into society’s communication framework\"?",
    "options": [
      "emerging media",
      "ad-supported content",
      "geographical tagging",
      "recipients"
    ],
    "correctIndex": 0,
    "correctAnswer": "emerging media",
    "explanationVi": "Định nghĩa chuẩn bài Matching LMS Unit 1: Emerging media là các kênh/định dạng truyền thông mới nổi đang tích hợp vào kiến trúc giao tiếp xã hội.",
    "targetWord": "emerging media"
  },
  {
    "id": "vq-u1-16",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "In emerging media, a design approach that prioritizes smartphones and tablets before desktops is called ______.",
    "options": [
      "ad-supported",
      "mobile-first",
      "geographical tagging",
      "refinement"
    ],
    "correctIndex": 1,
    "correctAnswer": "mobile-first",
    "explanationVi": "Mobile-first là triết lý thiết kế ưu tiên giao diện thiết bị di động trước tiên (ví dụ Snapchat, TikTok).",
    "targetWord": "mobile-first"
  },
  {
    "id": "vq-u1-17",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "Free digital content or services funded primarily by advertising revenue are described as ______.",
    "options": [
      "mobile-first",
      "ad-supported",
      "creator content",
      "transparent"
    ],
    "correctIndex": 1,
    "correctAnswer": "ad-supported",
    "explanationVi": "Ad-supported chỉ nội dung/dịch vụ miễn phí cho người xem nhờ nguồn thu quảng cáo tài trợ.",
    "targetWord": "ad-supported"
  },
  {
    "id": "vq-u1-18",
    "unit": 1,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Short-form video platforms help brands rapidly reach their intended ______—such as Generation Z aged 16 to 24.",
    "options": [
      "refinement",
      "demographic",
      "transparency",
      "authenticity"
    ],
    "correctIndex": 1,
    "correctAnswer": "demographic",
    "explanationVi": "Demographic là nhóm nhân khẩu học cụ thể (phân theo độ tuổi, khu vực, sở thích).",
    "targetWord": "demographic"
  },
  {
    "id": "vq-u2-01",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ studies how human behavior influences decision-making.",
    "options": [
      "Navigation",
      "Cognitive engineering",
      "Ergonomics",
      "Behavioral science"
    ],
    "correctIndex": 3,
    "correctAnswer": "Behavioral science",
    "explanationVi": "Behavioral science (khoa học hành vi) nghiên cứu cách hành vi con người tác động đến quá trình ra quyết định (Câu 1 - Vocab_2_HCI).",
    "targetWord": "behavioral science"
  },
  {
    "id": "vq-u2-02",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Workplace ______ improves comfort and reduces physical strain.",
    "options": [
      "Accessibility",
      "Perception",
      "Usability",
      "Ergonomics"
    ],
    "correctIndex": 3,
    "correctAnswer": "Ergonomics",
    "explanationVi": "Ergonomics (công thái học) tối ưu thiết bị và nơi làm việc để tăng sự thoải mái và giảm căng thẳng thể chất (Câu 2 - Vocab_2_HCI).",
    "targetWord": "ergonomics"
  },
  {
    "id": "vq-u2-03",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ examines how the human mind processes information.",
    "options": [
      "Interface design",
      "Navigation",
      "Cognitive science",
      "Ergonomics"
    ],
    "correctIndex": 2,
    "correctAnswer": "Cognitive science",
    "explanationVi": "Cognitive science (khoa học nhận thức) nghiên cứu cách tâm trí và bộ não con người tiếp nhận, xử lý thông tin (Câu 3 & 16 - Vocab_2_HCI).",
    "targetWord": "cognitive science"
  },
  {
    "id": "vq-u2-04",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Buttons, menus, and icons together form the system ______.",
    "options": [
      "Interface",
      "Ergonomics",
      "Usability",
      "Context"
    ],
    "correctIndex": 0,
    "correctAnswer": "Interface",
    "explanationVi": "Nút bấm (buttons), trình đơn (menus) và biểu tượng (icons) là các thành phần tạo nên giao diện hệ thống (system interface - Câu 4 & 27).",
    "targetWord": "interface"
  },
  {
    "id": "vq-u2-05",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The layout and controls form the ______.",
    "options": [
      "Output",
      "Context",
      "User interface",
      "User experience"
    ],
    "correctIndex": 2,
    "correctAnswer": "User interface",
    "explanationVi": "Bố cục (layout) và nút điều khiển (controls) tạo thành giao diện người dùng (User interface / UI), phân biệt với UX là cảm nhận tổng thể (Câu 5 - Vocab_2_HCI).",
    "targetWord": "user interface"
  },
  {
    "id": "vq-u2-06",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "HCI design is often ______, focusing on clear objectives.",
    "options": [
      "Visual",
      "Goal-oriented",
      "Interactive",
      "Multidisciplinary"
    ],
    "correctIndex": 1,
    "correctAnswer": "Goal-oriented",
    "explanationVi": "Goal-oriented (hướng mục tiêu) tương ứng trực tiếp với cụm \"focusing on clear objectives\" (Câu 7 - Vocab_2_HCI).",
    "targetWord": "goal-oriented"
  },
  {
    "id": "vq-u2-07",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Chatbots that respond to users create a ______ between humans and machines.",
    "options": [
      "Ergonomic process",
      "Interface",
      "Two-way dialog",
      "Usability test"
    ],
    "correctIndex": 2,
    "correctAnswer": "Two-way dialog",
    "explanationVi": "Chatbot phản hồi qua lại tạo nên cuộc hội thoại hai chiều (two-way dialog) giữa người và máy (Câu 8 - Vocab_2_HCI).",
    "targetWord": "two-way dialog"
  },
  {
    "id": "vq-u2-08",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ is a problem-solving approach that emphasizes empathy and user needs.",
    "options": [
      "Output",
      "Ergonomics",
      "Navigation",
      "Design thinking"
    ],
    "correctIndex": 3,
    "correctAnswer": "Design thinking",
    "explanationVi": "Design thinking (tư duy thiết kế) là phương pháp giải quyết vấn đề đặt sự thấu cảm (empathy) và nhu cầu người dùng làm trọng tâm (Câu 9 - Vocab_2_HCI).",
    "targetWord": "design thinking"
  },
  {
    "id": "vq-u2-09",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Color changes and animations provide ______ to users.",
    "options": [
      "Usability",
      "Navigation",
      "Visual feedback",
      "Accessibility"
    ],
    "correctIndex": 2,
    "correctAnswer": "Visual feedback",
    "explanationVi": "Việc nút đổi màu hoặc có hiệu ứng động khi bấm cung cấp phản hồi trực quan (visual feedback) giúp người dùng biết thao tác đã được ghi nhận (Câu 10 - Vocab_2_HCI).",
    "targetWord": "visual feedback"
  },
  {
    "id": "vq-u2-10",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ studies how people interact with computers and digital systems.",
    "options": [
      "Cognitive science",
      "Interactive technology",
      "Human-computer interaction",
      "Behavioral science"
    ],
    "correctIndex": 2,
    "correctAnswer": "Human-computer interaction",
    "explanationVi": "Human-computer interaction (HCI - tương tác người máy) là lĩnh vực nghiên cứu sự tương tác giữa con người với máy tính và hệ thống số (Câu 11 & 12 - Vocab_2_HCI).",
    "targetWord": "human-computer interaction"
  },
  {
    "id": "vq-u2-11",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A system with high ______ is easy to learn and use.",
    "options": [
      "Dialogue",
      "Usability",
      "Ergonomics",
      "Interaction"
    ],
    "correctIndex": 1,
    "correctAnswer": "Usability",
    "explanationVi": "Usability (tính khả dụng) đo lường mức độ một hệ thống dễ học (easy to learn) và dễ sử dụng (easy to use) (Câu 13 - Vocab_2_HCI).",
    "targetWord": "usability"
  },
  {
    "id": "vq-u2-12",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Clear menus help users with ______ in digital environments.",
    "options": [
      "Feedback",
      "Output",
      "Perception",
      "Navigation"
    ],
    "correctIndex": 3,
    "correctAnswer": "Navigation",
    "explanationVi": "Menu rõ ràng giúp người dùng điều hướng (navigation) thuận lợi giữa các trang trong môi trường số (Câu 14 - Vocab_2_HCI).",
    "targetWord": "navigation"
  },
  {
    "id": "vq-u2-13",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Visual cues influence user ______.",
    "options": [
      "Navigation",
      "Output",
      "Accessibility",
      "Perception"
    ],
    "correctIndex": 3,
    "correctAnswer": "Perception",
    "explanationVi": "Các tín hiệu thị giác (visual cues) tác động trực tiếp đến sự nhận thức / tri giác (perception) của người dùng (Câu 15 - Vocab_2_HCI).",
    "targetWord": "perception"
  },
  {
    "id": "vq-u2-14",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Touchscreens and voice assistants are examples of ______.",
    "options": [
      "Navigation",
      "Interface",
      "Usability",
      "Interactive technology"
    ],
    "correctIndex": 3,
    "correctAnswer": "Interactive technology",
    "explanationVi": "Màn hình cảm ứng và trợ lý giọng nói là các thiết bị/công cụ thuộc nhóm công nghệ tương tác (interactive technology - Câu 17 - Vocab_2_HCI).",
    "targetWord": "interactive technology"
  },
  {
    "id": "vq-u2-15",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ applies knowledge of human cognition to system and interface design.",
    "options": [
      "Ergonomics",
      "Cognitive engineering",
      "Behavioral science",
      "Interactive technology"
    ],
    "correctIndex": 1,
    "correctAnswer": "Cognitive engineering",
    "explanationVi": "Phân biệt: Cognitive science nghiên cứu tâm trí xử lý thông tin, còn Cognitive engineering ứng dụng kiến thức nhận thức đó vào thiết kế hệ thống (Câu 18 & 28 - Vocab_2_HCI).",
    "targetWord": "cognitive engineering"
  },
  {
    "id": "vq-u2-16",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Designing layouts, colors, and controls is part of ______.",
    "options": [
      "Interface",
      "User interface design",
      "User experience",
      "Cognitive engineering"
    ],
    "correctIndex": 1,
    "correctAnswer": "User interface design",
    "explanationVi": "Quá trình thiết kế bố cục, bảng màu và nút điều khiển thuộc về thiết kế giao diện người dùng (User interface design - Câu 19 - Vocab_2_HCI).",
    "targetWord": "user interface design"
  },
  {
    "id": "vq-u2-17",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "HCI research is ______, combining psychology, design, and computer science.",
    "options": [
      "Interactive",
      "Ergonomic",
      "Technological",
      "Multidisciplinary"
    ],
    "correctIndex": 3,
    "correctAnswer": "Multidisciplinary",
    "explanationVi": "Multidisciplinary (đa ngành) giải thích cho vế sau \"combining psychology, design, and computer science\" (Câu 20 - Vocab_2_HCI).",
    "targetWord": "multidisciplinary"
  },
  {
    "id": "vq-u2-18",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ focuses on designing products based on users’ needs and feedback throughout the design process.",
    "options": [
      "Ergonomics",
      "User-centered design",
      "Interactive technology",
      "Cognitive science"
    ],
    "correctIndex": 1,
    "correctAnswer": "User-centered design",
    "explanationVi": "User-centered design (thiết kế lấy người dùng làm trung tâm) ưu tiên nhu cầu và phản hồi của người dùng xuyên suốt quy trình thiết kế (Câu 21 & 25 - Vocab_2_HCI).",
    "targetWord": "user-centered design"
  },
  {
    "id": "vq-u2-19",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Designing websites for users with disabilities focuses on improving ______.",
    "options": [
      "Usability",
      "Navigation",
      "Perception",
      "Accessibility"
    ],
    "correctIndex": 3,
    "correctAnswer": "Accessibility",
    "explanationVi": "Accessibility (khả năng tiếp cận) bảo đảm người dùng khuyết tật (users with disabilities) sử dụng được website và phần mềm (Câu 22 - Vocab_2_HCI).",
    "targetWord": "accessibility"
  },
  {
    "id": "vq-u2-20",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "User behavior often changes depending on the ______ in which technology is used.",
    "options": [
      "Output",
      "Interface",
      "Perception",
      "Context"
    ],
    "correctIndex": 3,
    "correctAnswer": "Context",
    "explanationVi": "Context (bối cảnh sử dụng: ánh sáng, chất lượng mạng, môi trường công cộng hay riêng tư) ảnh hưởng trực tiếp đến hành vi người dùng (Câu 23 - Vocab_2_HCI).",
    "targetWord": "context"
  },
  {
    "id": "vq-u2-21",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Good usability means a system is easy to ______.",
    "options": [
      "Use",
      "Perceive",
      "Navigate",
      "Access"
    ],
    "correctIndex": 0,
    "correctAnswer": "Use",
    "explanationVi": "Usability xuất phát từ gốc \"use\" — tính khả dụng tốt nghĩa là hệ thống dễ sử dụng (easy to use - Câu 24 - Vocab_2_HCI).",
    "targetWord": "usability"
  },
  {
    "id": "vq-u2-22",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Users’ overall feelings and satisfaction are part of ______.",
    "options": [
      "Usability",
      "Interface",
      "User experience",
      "Technological competence"
    ],
    "correctIndex": 2,
    "correctAnswer": "User experience",
    "explanationVi": "Tổng thể cảm xúc (overall feelings) và sự hài lòng (satisfaction) của người dùng là định nghĩa cốt lõi của User experience (UX - Câu 26 - Vocab_2_HCI).",
    "targetWord": "user experience"
  },
  {
    "id": "vq-u2-23",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The ability to use digital tools effectively is known as ______.",
    "options": [
      "Interface",
      "Usability",
      "Interaction",
      "Technological competence"
    ],
    "correctIndex": 3,
    "correctAnswer": "Technological competence",
    "explanationVi": "Technological competence là năng lực công nghệ (khả năng sử dụng thành thạo, hiệu quả các công cụ kỹ thuật số - Câu 29 - Vocab_2_HCI).",
    "targetWord": "technological competence"
  },
  {
    "id": "vq-u2-24",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The system’s ______ is the information it produces.",
    "options": [
      "Output",
      "Usability",
      "Interface",
      "Context"
    ],
    "correctIndex": 0,
    "correctAnswer": "Output",
    "explanationVi": "Output (đầu ra) là dữ liệu, kết quả hoặc thông tin mà hệ thống tạo ra sau khi xử lý (Câu 30 - Vocab_2_HCI).",
    "targetWord": "output"
  },
  {
    "id": "vq-u2-25",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Developments in the internet, mobile technologies, and IoT made computing widespread and ______.",
    "options": [
      "omnipresent",
      "confusing",
      "ergonomic",
      "sterile"
    ],
    "correctIndex": 0,
    "correctAnswer": "omnipresent",
    "explanationVi": "Trích Track 1 LMS HCI: Internet, di động và IoT giúp máy tính hiện diện ở khắp mọi nơi (omnipresent).",
    "targetWord": "omnipresent"
  },
  {
    "id": "vq-u2-26",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "In safety-critical environments, systems must be accessible to any ______ individual when needed.",
    "options": [
      "non-expert",
      "constructivist",
      "pivotal",
      "curvilinear"
    ],
    "correctIndex": 0,
    "correctAnswer": "non-expert",
    "explanationVi": "Trích Track 3 LMS HCI: Trong môi trường an toàn trọng yếu, giao diện phải dễ thao tác cho bất kỳ cá nhân không chuyên (non-expert) nào.",
    "targetWord": "non-expert"
  },
  {
    "id": "vq-u2-27",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "In peer design reviews, UX analysts use ______ to soften criticism and make suggestions more constructive.",
    "options": [
      "information overload",
      "hedging language",
      "technology friction",
      "technical language"
    ],
    "correctIndex": 1,
    "correctAnswer": "hedging language",
    "explanationVi": "Hedging language (ngôn ngữ rào đón như \"It might be helpful to...\", \"appears rather...\") dùng để giảm nhẹ lời phê bình trong đánh giá giao diện (Unit 2 Word Bank).",
    "targetWord": "hedging language"
  },
  {
    "id": "vq-u2-28",
    "unit": 2,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Four key components of HCI include the user, the goal-oriented task, the interface, and the ______.",
    "options": [
      "context",
      "output",
      "budget",
      "algorithm"
    ],
    "correctIndex": 0,
    "correctAnswer": "context",
    "explanationVi": "Trích Track 2 LMS HCI: 4 thành phần cốt lõi của HCI gồm User, Goal-oriented task, Interface và Context (bối cảnh sử dụng).",
    "targetWord": "context"
  },
  {
    "id": "vq-u3-01",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Climate change is an urgent environmental problem on a ______.",
    "options": [
      "local level",
      "community scale",
      "city scale",
      "global scale"
    ],
    "correctIndex": 3,
    "correctAnswer": "global scale",
    "explanationVi": "Biến đổi khí hậu tác động tới toàn Trái Đất nên đi với cụm cố định \"on a global scale\" (trên quy mô toàn cầu - Câu 1 LMS Urban).",
    "targetWord": "climate resilience"
  },
  {
    "id": "vq-u3-02",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Parks and plazas are everyday examples of ______ in cities.",
    "options": [
      "infrastructure strain",
      "recycling bins",
      "habitats",
      "community spaces"
    ],
    "correctIndex": 3,
    "correctAnswer": "community spaces",
    "explanationVi": "Công viên (parks) và quảng trường (plazas) là các không gian sinh hoạt cộng đồng (community spaces - Câu 2 LMS Urban).",
    "targetWord": "green spaces"
  },
  {
    "id": "vq-u3-03",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "City planners carefully design the street ______ to improve urban mobility.",
    "options": [
      "mitigation",
      "layout",
      "amenity",
      "habitat"
    ],
    "correctIndex": 1,
    "correctAnswer": "layout",
    "explanationVi": "\"Street layout\" là bố cục / sơ đồ quy hoạch mạng lưới đường phố giúp tối ưu khả năng di chuyển (Câu 3 LMS Urban).",
    "targetWord": "urban planning"
  },
  {
    "id": "vq-u3-04",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "A high quality of life reflects strong urban ______.",
    "options": [
      "livability",
      "sustainability",
      "mitigation",
      "biodiversity"
    ],
    "correctIndex": 0,
    "correctAnswer": "livability",
    "explanationVi": "Livability (mức độ đáng sống) phản ánh trực tiếp chất lượng cuộc sống cao (high quality of life) của cư dân đô thị (Câu 4 LMS Urban).",
    "targetWord": "livability"
  },
  {
    "id": "vq-u3-05",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Cities must adopt ______ solutions to reduce long-term environmental impact.",
    "options": [
      "dense",
      "planetary",
      "presumable",
      "sustainable"
    ],
    "correctIndex": 3,
    "correctAnswer": "sustainable",
    "explanationVi": "\"Sustainable solutions\" (các giải pháp bền vững) nhằm giảm thiểu tác động xấu tới môi trường (Câu 5 LMS Urban).",
    "targetWord": "sustainable urban design"
  },
  {
    "id": "vq-u3-06",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "A ______ city uses land efficiently and reduces urban sprawl.",
    "options": [
      "global",
      "compact",
      "livable",
      "aesthetic"
    ],
    "correctIndex": 1,
    "correctAnswer": "compact",
    "explanationVi": "Compact city (thành phố nén) tối ưu mật độ sử dụng đất và ngăn chặn đô thị mở rộng tràn lan (urban sprawl - Câu 6 LMS Urban).",
    "targetWord": "compact city"
  },
  {
    "id": "vq-u3-07",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Long-term urban planning aims to achieve ______ across economic, social, and ecological dimensions.",
    "options": [
      "mitigation",
      "sustainability",
      "aesthetics",
      "compactness"
    ],
    "correctIndex": 1,
    "correctAnswer": "sustainability",
    "explanationVi": "Quy hoạch đô thị dài hạn hướng tới mục tiêu cốt lõi là sự phát triển bền vững (sustainability - Câu 7 LMS Urban).",
    "targetWord": "sustainability"
  },
  {
    "id": "vq-u3-08",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Air and water pollution lead directly to ______.",
    "options": [
      "mitigation",
      "environmental degradation",
      "sustainability",
      "livability"
    ],
    "correctIndex": 1,
    "correctAnswer": "environmental degradation",
    "explanationVi": "Ô nhiễm không khí và nguồn nước dẫn tới sự suy thoái môi trường (environmental degradation - Câu 8 LMS Urban).",
    "targetWord": "environmental degradation"
  },
  {
    "id": "vq-u3-09",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Protecting wildlife ______ is essential for maintaining ecological balance.",
    "options": [
      "amenities",
      "habitats",
      "stakeholders",
      "layouts"
    ],
    "correctIndex": 1,
    "correctAnswer": "habitats",
    "explanationVi": "\"Wildlife habitats\" là môi trường sống tự nhiên của động vật hoang dã (Câu 9 LMS Urban).",
    "targetWord": "habitats"
  },
  {
    "id": "vq-u3-10",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Well-designed public spaces help local communities ______.",
    "options": [
      "occupy",
      "urbanize",
      "presume",
      "thrive"
    ],
    "correctIndex": 3,
    "correctAnswer": "thrive",
    "explanationVi": "Động từ \"thrive\" (phát triển thịnh vượng, hưng thịnh) đi chuẩn trong cụm \"help communities thrive\" (Câu 10 LMS Urban).",
    "targetWord": "thrive"
  },
  {
    "id": "vq-u3-11",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Deforestation and industrial pollution contribute to ______ worldwide.",
    "options": [
      "energy sources",
      "biodiversity loss",
      "compact cities",
      "public amenities"
    ],
    "correctIndex": 1,
    "correctAnswer": "biodiversity loss",
    "explanationVi": "Phá rừng và ô nhiễm gây ra sự suy giảm / mất đa dạng sinh học (biodiversity loss) trên toàn cầu (Câu 11 LMS Urban).",
    "targetWord": "biodiversity loss"
  },
  {
    "id": "vq-u3-12",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Cities promote waste sorting by providing ______ in public areas.",
    "options": [
      "satellite systems",
      "energy sources",
      "recycling bins",
      "habitats"
    ],
    "correctIndex": 2,
    "correctAnswer": "recycling bins",
    "explanationVi": "Recycling bins (thùng rác tái chế) đặt ở nơi công cộng giúp thúc đẩy phân loại và tái chế rác (Câu 12 LMS Urban).",
    "targetWord": "waste recycling"
  },
  {
    "id": "vq-u3-13",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "______ urban areas can reduce land consumption but require careful infrastructure planning.",
    "options": [
      "Sustainable",
      "Thriving",
      "Dense",
      "Planetary"
    ],
    "correctIndex": 2,
    "correctAnswer": "Dense",
    "explanationVi": "Dense urban areas (khu đô thị mật độ cao) tiết kiệm quỹ đất nhưng đòi hỏi quy hoạch kỹ để tránh quá tải (Câu 13 LMS Urban).",
    "targetWord": "urban density"
  },
  {
    "id": "vq-u3-14",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Flood prevention strategies and renewable energy are part of climate change ______.",
    "options": [
      "mitigation",
      "habitat",
      "aesthetics",
      "layout"
    ],
    "correctIndex": 0,
    "correctAnswer": "mitigation",
    "explanationVi": "\"Climate change mitigation\" là giảm nhẹ / giảm thiểu tác động của biến đổi khí hậu (Câu 14 LMS Urban).",
    "targetWord": "mitigation"
  },
  {
    "id": "vq-u3-15",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Rapid urban growth can cause severe ______ on transport and housing systems.",
    "options": [
      "sustainability",
      "infrastructure strain",
      "aesthetics",
      "mitigation"
    ],
    "correctIndex": 1,
    "correctAnswer": "infrastructure strain",
    "explanationVi": "\"Cause infrastructure strain on...\" là gây áp lực / quá tải lên hệ thống hạ tầng giao thông và nhà ở (Câu 15 LMS Urban).",
    "targetWord": "infrastructure strain"
  },
  {
    "id": "vq-u3-16",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "Which term describes rural-to-city migration and the growing proportion of people living in cities?",
    "options": [
      "urbanization",
      "biodiversity",
      "mitigation",
      "conservation"
    ],
    "correctIndex": 0,
    "correctAnswer": "urbanization",
    "explanationVi": "Bài Matching LMS Unit 3: Urbanization (đô thị hóa) là quá trình dịch chuyển dân cư từ nông thôn ra thành thị.",
    "targetWord": "urbanization"
  },
  {
    "id": "vq-u3-17",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Clustering homes and offices within walking distance of metro hubs is known as ______.",
    "options": [
      "urban sprawl",
      "transit-oriented development",
      "informal settlements",
      "urban heat island effect"
    ],
    "correctIndex": 1,
    "correctAnswer": "transit-oriented development",
    "explanationVi": "Transit-oriented development (TOD) là phát triển đô thị định hướng giao thông công cộng nhằm giảm phụ thuộc xe cá nhân.",
    "targetWord": "transit-oriented development"
  },
  {
    "id": "vq-u3-18",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Planting street trees and installing green roofs help cool asphalt streets and reduce the ______.",
    "options": [
      "housing shortage",
      "urban heat island effect",
      "water scarcity",
      "unequal access"
    ],
    "correctIndex": 1,
    "correctAnswer": "urban heat island effect",
    "explanationVi": "Cây xanh và mái nhà xanh giúp hạ nhiệt bề mặt bê tông, giảm hiệu ứng đảo nhiệt đô thị (urban heat island effect).",
    "targetWord": "urban heat island effect"
  },
  {
    "id": "vq-u3-19",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Restoring mangroves and natural ______ acts as a nature-based sponge to absorb floodwaters.",
    "options": [
      "megacities",
      "wetlands",
      "private cars",
      "informal settlements"
    ],
    "correctIndex": 1,
    "correctAnswer": "wetlands",
    "explanationVi": "Wetlands (vùng đất ngập nước tự nhiên) hấp thụ nước lũ và bảo vệ đô thị như một giải pháp dựa vào thiên nhiên (Unit 3 Word Bank).",
    "targetWord": "wetlands"
  },
  {
    "id": "vq-u3-20",
    "unit": 3,
    "isCoreExamUnit": false,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Without sufficient ______, low-income migrants are often forced into unplanned informal settlements.",
    "options": [
      "affordable housing",
      "noise pollution",
      "heatwaves",
      "traffic congestion"
    ],
    "correctIndex": 0,
    "correctAnswer": "affordable housing",
    "explanationVi": "Thiếu nhà ở giá phải chăng (affordable housing) buộc người thu nhập thấp phải sống tại các khu định cư tự phát.",
    "targetWord": "affordable housing"
  },
  {
    "id": "vq-u4-01",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Mass production of building materials increased rapidly due to ______.",
    "options": [
      "Biophilic spaces",
      "Sustainable design",
      "Industrialization",
      "Minimalism"
    ],
    "correctIndex": 2,
    "correctAnswer": "Industrialization",
    "explanationVi": "Industrialization (công nghiệp hóa) thúc đẩy sản xuất hàng loạt thép, kính và bê tông cho kiến trúc hiện đại (Câu 31 - Vocab_4).",
    "targetWord": "industrialization"
  },
  {
    "id": "vq-u4-02",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "An ______ architect focuses on emotional impact and dramatic forms.",
    "options": [
      "Revivalist",
      "Constructivist",
      "Modernist",
      "Expressionist"
    ],
    "correctIndex": 3,
    "correctAnswer": "Expressionist",
    "explanationVi": "Kiến trúc sư trường phái biểu hiện (Expressionist) chú trọng khơi gợi cảm xúc mạnh và hình khối kịch tính (Câu 32 & 61 - Vocab_4).",
    "targetWord": "expressionist"
  },
  {
    "id": "vq-u4-03",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ integrate nature directly into architectural design.",
    "options": [
      "Constructivist forms",
      "Biophilic spaces",
      "Revivalist styles",
      "Industrial buildings"
    ],
    "correctIndex": 1,
    "correctAnswer": "Biophilic spaces",
    "explanationVi": "Biophilic spaces (không gian ưa sinh thái) đưa cây xanh, ánh sáng và thiên nhiên vào trong công trình (Câu 33 - Vocab_4).",
    "targetWord": "biophilic spaces"
  },
  {
    "id": "vq-u4-04",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Interior spaces designed without rigid barriers create a ______ that connects different areas.",
    "options": [
      "Free-flowing space",
      "Streamlined form",
      "Minimal structure",
      "Revivalist style"
    ],
    "correctIndex": 0,
    "correctAnswer": "Free-flowing space",
    "explanationVi": "Nội thất không vách ngăn tạo nên không gian lưu thông tự do, liền mạch (free-flowing space - Câu 34 & 67 - Vocab_4).",
    "targetWord": "free-flowing space"
  },
  {
    "id": "vq-u4-05",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Architects carefully design ______ to organize rooms and interior circulation.",
    "options": [
      "Excess belongings",
      "Industrial systems",
      "Floorplans",
      "Ornamentation"
    ],
    "correctIndex": 2,
    "correctAnswer": "Floorplans",
    "explanationVi": "Floorplans (sơ đồ mặt bằng) dùng để bố trí vị trí các phòng và luồng di chuyển bên trong tòa nhà (Câu 35 - Vocab_4).",
    "targetWord": "floorplans"
  },
  {
    "id": "vq-u4-06",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "New construction methods drive ______ in architecture.",
    "options": [
      "Revivalist style",
      "Architectural innovation",
      "Privacy",
      "Ornamentation"
    ],
    "correctIndex": 1,
    "correctAnswer": "Architectural innovation",
    "explanationVi": "Phương pháp xây dựng mới thúc đẩy sự đổi mới sáng tạo trong kiến trúc (architectural innovation - Câu 36 - Vocab_4).",
    "targetWord": "architectural innovation"
  },
  {
    "id": "vq-u4-07",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Open ______ improve flexibility and social interaction in modern homes.",
    "options": [
      "Roof overhangs",
      "Floorplans",
      "Belongings",
      "Compositions"
    ],
    "correctIndex": 1,
    "correctAnswer": "Floorplans",
    "explanationVi": "Open floorplans (mặt bằng mở) hạn chế tường ngăn giúp gia tăng tính linh hoạt và giao lưu trong gia đình (Câu 37 - Vocab_4).",
    "targetWord": "floorplans"
  },
  {
    "id": "vq-u4-08",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ reflects current design trends and evolving technologies.",
    "options": [
      "Expressionism",
      "Industrialization",
      "Modern architecture",
      "Contemporary architecture"
    ],
    "correctIndex": 3,
    "correctAnswer": "Contemporary architecture",
    "explanationVi": "Phân biệt cực quan trọng: Modern architecture là phong cách lịch sử thế kỷ 20; còn Contemporary architecture là kiến trúc đương đại phản ánh xu hướng hiện tại (Câu 38 & 63 - Vocab_4).",
    "targetWord": "contemporary architecture"
  },
  {
    "id": "vq-u4-09",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Visual appearance and overall look define a building’s ______.",
    "options": [
      "Industrialization",
      "Composition",
      "Privacy",
      "Design aesthetic"
    ],
    "correctIndex": 3,
    "correctAnswer": "Design aesthetic",
    "explanationVi": "Diện mạo thị giác và vẻ ngoài tổng thể định hình thẩm mỹ thiết kế (design aesthetic) của công trình (Câu 39 - Vocab_4).",
    "targetWord": "design aesthetic"
  },
  {
    "id": "vq-u4-10",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ emphasizes simplicity, functionality, and the use of new materials.",
    "options": [
      "Modernism",
      "Revivalism",
      "Expressionism",
      "Ornamentation"
    ],
    "correctIndex": 0,
    "correctAnswer": "Modernism",
    "explanationVi": "Chủ nghĩa hiện đại (Modernism / Modern architecture) đề cao sự tối giản, công năng và vật liệu mới (Câu 40 & 51 - Vocab_4).",
    "targetWord": "modernism"
  },
  {
    "id": "vq-u4-11",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The idea that a building’s shape should reflect its purpose is known as ______.",
    "options": [
      "Form follows function",
      "Architectural style",
      "Design aesthetic",
      "Architectural innovation"
    ],
    "correctIndex": 0,
    "correctAnswer": "Form follows function",
    "explanationVi": "\"Form follows function\" (hình thức đi sau công năng) khẳng định hình khối công trình phải xuất phát từ mục đích sử dụng (Câu 41 & 65 - Vocab_4).",
    "targetWord": "form follows function"
  },
  {
    "id": "vq-u4-12",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ reintroduce historical architectural elements into building design.",
    "options": [
      "Contemporary architecture",
      "Revivalist styles",
      "Constructivist designs",
      "Minimal forms"
    ],
    "correctIndex": 1,
    "correctAnswer": "Revivalist styles",
    "explanationVi": "Revivalist styles (các phong cách phục hưng/hoài cổ như Gothic Revival) mang các chi tiết kiến trúc lịch sử quay trở lại (Câu 42 & 47 - Vocab_4).",
    "targetWord": "revivalist styles"
  },
  {
    "id": "vq-u4-13",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ help shade buildings and reduce indoor heat gain.",
    "options": [
      "Panoramic views",
      "Clean lines",
      "Roof overhangs",
      "Floorplans"
    ],
    "correctIndex": 2,
    "correctAnswer": "Roof overhangs",
    "explanationVi": "Roof overhangs (mái đua nhô rộng ra ngoài tường) giúp che nắng trực tiếp và giảm hấp thụ nhiệt cho tòa nhà (Câu 43 - Vocab_4).",
    "targetWord": "roof overhangs"
  },
  {
    "id": "vq-u4-14",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Modern buildings often favor ______ layouts rather than strict classical symmetry.",
    "options": [
      "Streamlined",
      "Minimal",
      "Asymmetrical",
      "Revivalist"
    ],
    "correctIndex": 2,
    "correctAnswer": "Asymmetrical",
    "explanationVi": "Đối lập trực tiếp với \"symmetry\" (đối xứng) là \"asymmetrical\" (bất đối xứng - Câu 44 & 46 - Vocab_4).",
    "targetWord": "asymmetrical"
  },
  {
    "id": "vq-u4-15",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Removing interior walls to create openness results in an ______.",
    "options": [
      "Architectural style",
      "Open-concept floor plan",
      "Excess belongings",
      "Revivalist style"
    ],
    "correctIndex": 1,
    "correctAnswer": "Open-concept floor plan",
    "explanationVi": "Loại bỏ tường ngăn nội thất tạo ra sơ đồ mặt bằng mở (open-concept floor plan - Câu 45 & 64 - Vocab_4).",
    "targetWord": "open-concept floor plan"
  },
  {
    "id": "vq-u4-16",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Many modern buildings feature a ______ to reduce visual complexity and create a sense of efficiency and speed.",
    "options": [
      "Open floor plan",
      "Streamlined form",
      "Revivalist style",
      "Excess belonging"
    ],
    "correctIndex": 1,
    "correctAnswer": "Streamlined form",
    "explanationVi": "Streamlined form (hình khối thon gọn/khí động học) tạo cảm giác tốc độ, hiệu quả và giảm rối mắt (Câu 48 & 73 - Vocab_4).",
    "targetWord": "streamlined form"
  },
  {
    "id": "vq-u4-17",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A ______ architect often emphasizes structure, abstract geometry, and industrial materials.",
    "options": [
      "Minimalist",
      "Revivalist",
      "Expressionist",
      "Constructivist"
    ],
    "correctIndex": 3,
    "correctAnswer": "Constructivist",
    "explanationVi": "Kiến trúc kiến tạo (Constructivist) nhấn mạnh kết cấu lộ thiên, hình học trừu tượng và vật liệu công nghiệp (Câu 49 & 59 - Vocab_4).",
    "targetWord": "constructivist"
  },
  {
    "id": "vq-u4-18",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Early modern architects rejected heavy ______ in favor of clean design.",
    "options": [
      "Privacy",
      "Floorplans",
      "Natural light",
      "Ornamentation"
    ],
    "correctIndex": 3,
    "correctAnswer": "Ornamentation",
    "explanationVi": "Kiến trúc sư hiện đại loại bỏ sự trang trí / hoa văn cầu kỳ (ornamentation - Câu 50 & 58 - Vocab_4).",
    "targetWord": "ornamentation"
  },
  {
    "id": "vq-u4-19",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ are a key feature of minimalist design.",
    "options": [
      "Clean lines",
      "Curvilinear forms",
      "Excess belongings",
      "Ornamentation"
    ],
    "correctIndex": 0,
    "correctAnswer": "Clean lines",
    "explanationVi": "Clean lines (đường nét tinh gọn) là dấu hiệu nhận diện đặc trưng nhất của kiến trúc tối giản (Câu 52 - Vocab_4).",
    "targetWord": "clean lines"
  },
  {
    "id": "vq-u4-20",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Spatial planning in contemporary homes must balance openness and ______.",
    "options": [
      "Privacy",
      "Expressionism",
      "Ornamentation",
      "Industrialization"
    ],
    "correctIndex": 0,
    "correctAnswer": "Privacy",
    "explanationVi": "Quy hoạch không gian nhà ở đương đại cần cân bằng giữa độ mở (openness) và sự riêng tư (privacy - Câu 53 - Vocab_4).",
    "targetWord": "open-concept floor plan"
  },
  {
    "id": "vq-u4-21",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ integrates environmental responsibility into building design.",
    "options": [
      "Sustainable design",
      "Expressionism",
      "Architectural innovation",
      "Industrialization"
    ],
    "correctIndex": 0,
    "correctAnswer": "Sustainable design",
    "explanationVi": "Sustainable design (thiết kế bền vững) gắn kết trách nhiệm bảo vệ môi trường vào công trình (Câu 54 - Vocab_4).",
    "targetWord": "sustainable design"
  },
  {
    "id": "vq-u4-22",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Minimalist living encourages reducing ______.",
    "options": [
      "Panoramic views",
      "Excess belongings",
      "Natural light",
      "Floorplans"
    ],
    "correctIndex": 1,
    "correctAnswer": "Excess belongings",
    "explanationVi": "Lối sống tối giản khuyến khích cắt giảm đồ đạc / vật dụng dư thừa (excess belongings - Câu 55 & 71 - Vocab_4).",
    "targetWord": "excess belongings"
  },
  {
    "id": "vq-u4-23",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Large glass walls provide ______ of the surrounding landscape.",
    "options": [
      "Privacy",
      "Panoramic views",
      "Ornamentation",
      "Excess belongings"
    ],
    "correctIndex": 1,
    "correctAnswer": "Panoramic views",
    "explanationVi": "Tường kính lớn mang lại tầm nhìn toàn cảnh (panoramic views) ra cảnh quan thiên nhiên xung quanh (Câu 56 - Vocab_4).",
    "targetWord": "panoramic views"
  },
  {
    "id": "vq-u4-24",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Large windows maximize ______ in modern houses.",
    "options": [
      "Privacy",
      "Natural light",
      "Ornamentation",
      "Industrialization"
    ],
    "correctIndex": 1,
    "correctAnswer": "Natural light",
    "explanationVi": "Cửa sổ lớn giúp tối đa hóa ánh sáng tự nhiên (natural light) tràn vào bên trong nhà (Câu 60 - Vocab_4).",
    "targetWord": "natural light"
  },
  {
    "id": "vq-u4-25",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A ______ interior reduces clutter and visual noise while focusing on simplicity.",
    "options": [
      "Expressionist",
      "Revivalist",
      "Asymmetrical",
      "Minimal"
    ],
    "correctIndex": 3,
    "correctAnswer": "Minimal",
    "explanationVi": "Nội thất tối giản (minimal interior) loại bỏ sự bừa bộn và nhiễu thị giác (Câu 62 & 66 - Vocab_4).",
    "targetWord": "minimal"
  },
  {
    "id": "vq-u4-26",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Sustainable buildings are often constructed with ______ materials.",
    "options": [
      "Ornamental",
      "Eco-friendly",
      "Excessive",
      "Revivalist"
    ],
    "correctIndex": 1,
    "correctAnswer": "Eco-friendly",
    "explanationVi": "Công trình bền vững sử dụng vật liệu thân thiện với môi trường (eco-friendly - Câu 69 - Vocab_4).",
    "targetWord": "eco-friendly"
  },
  {
    "id": "vq-u4-27",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Designers carefully plan ______ to achieve dynamic visual balance without mirror symmetry.",
    "options": [
      "Asymmetrical composition",
      "Architectural innovation",
      "Open floor plans",
      "Natural light"
    ],
    "correctIndex": 0,
    "correctAnswer": "Asymmetrical composition",
    "explanationVi": "Asymmetrical composition (bố cục bất đối xứng) đòi hỏi tính toán tỷ lệ kỹ lưỡng để đạt cân bằng thị giác (Câu 70 - Vocab_4).",
    "targetWord": "asymmetrical composition"
  },
  {
    "id": "vq-u4-28",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Modern museums often use ______ forms instead of straight lines.",
    "options": [
      "Curvilinear",
      "Revivalist",
      "Minimal",
      "Symmetrical"
    ],
    "correctIndex": 0,
    "correctAnswer": "Curvilinear",
    "explanationVi": "Curvilinear forms là các hình khối có đường nét uốn cong thay vì đường thẳng (Câu 72 - Vocab_4).",
    "targetWord": "curvilinear"
  },
  {
    "id": "vq-u4-29",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "At the earliest stage, building ______ and climate-responsive design determine whether rooms stay comfortable naturally.",
    "options": [
      "orientation",
      "ornamentation",
      "industrialization",
      "skybridge"
    ],
    "correctIndex": 0,
    "correctAnswer": "orientation",
    "explanationVi": "Trích LMS Unit 4 Review (When a building belongs to its place): \"building orientation\" (hướng công trình) và \"climate-responsive design\".",
    "targetWord": "building orientation"
  },
  {
    "id": "vq-u4-30",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Good ______ makes cultural understanding visible in carefully fitted timber and restrained decorative details.",
    "options": [
      "craftsmanship",
      "overproduction",
      "industrialization",
      "excess belongings"
    ],
    "correctIndex": 0,
    "correctAnswer": "craftsmanship",
    "explanationVi": "Trích LMS Unit 4 Review: Good craftsmanship (tay nghề chế tác/thủ công tinh xảo) thể hiện rõ qua các mối ghép gỗ tỉ mỉ.",
    "targetWord": "craftsmanship"
  },
  {
    "id": "vq-u4-31",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "______ design supports contemporary architecture by modeling environmental data, while cost estimation keeps ambition realistic.",
    "options": [
      "Data-driven",
      "Revivalist",
      "Ornamental",
      "Informal"
    ],
    "correctIndex": 0,
    "correctAnswer": "Data-driven",
    "explanationVi": "Đáp án chuẩn trên giao diện UEH LMS Unit 4 (Screenshot 183336): \"Data-driven design can support that process, while careful cost estimation keeps ambition realistic.\"",
    "targetWord": "data-driven design"
  },
  {
    "id": "vq-u4-32",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "synonym",
    "prompt": "In architectural reading passages, the word \"durability\" (as in durable building materials) is closest in meaning to:",
    "options": [
      "bright color",
      "long-lasting quality",
      "low construction cost",
      "fragile structure"
    ],
    "correctIndex": 1,
    "correctAnswer": "long-lasting quality",
    "explanationVi": "Trích câu 9 bài đọc LMS Minimalist Architecture: Durability nghĩa là độ bền, chất lượng bền bỉ lâu dài (long-lasting quality).",
    "targetWord": "durability"
  },
  {
    "id": "vq-u4-33",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "When minimalism is used in a shallow way focused only on plain white surfaces, interiors can feel cold and ______.",
    "options": [
      "sterile",
      "biophilic",
      "expressive",
      "welcoming"
    ],
    "correctIndex": 0,
    "correctAnswer": "sterile",
    "explanationVi": "Trích bài đọc & bài nghe LMS Unit 4: Lạm dụng tối giản bề mặt khiến không gian trở nên lạnh lẽo, vô hồn (cold and sterile).",
    "targetWord": "sterile"
  },
  {
    "id": "vq-u4-34",
    "unit": 4,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Mid-20th-century modern architecture typically features clean lines, right angles, or ______ shapes.",
    "options": [
      "rectilinear",
      "curvilinear",
      "revivalist",
      "ornamental"
    ],
    "correctIndex": 0,
    "correctAnswer": "rectilinear",
    "explanationVi": "Trích bài nghe LMS Modern vs. Contemporary Architecture: \"right angles, or rectilinear shapes\" (các hình khối đường thẳng vuông góc).",
    "targetWord": "rectilinear"
  },
  {
    "id": "vq-u5-01",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Large-scale cyberattacks on corporate servers can result in costly ______.",
    "options": [
      "diagnoses",
      "identifications",
      "immersions",
      "data breaches"
    ],
    "correctIndex": 3,
    "correctAnswer": "data breaches",
    "explanationVi": "Cụm \"result in data breaches\" nghĩa là dẫn đến các vụ xâm phạm / rò rỉ dữ liệu nghiêm trọng (Câu 2 LMS ICT & AI).",
    "targetWord": "data breaches"
  },
  {
    "id": "vq-u5-02",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Forward-looking companies ______ AI tools to gain competitive advantage and improve efficiency.",
    "options": [
      "leverage",
      "perceive",
      "rely",
      "immerse"
    ],
    "correctIndex": 0,
    "correctAnswer": "leverage",
    "explanationVi": "Ngoại động từ \"leverage\" đi trực tiếp với tân ngữ (leverage AI tools = tận dụng công cụ AI), trong khi \"rely\" bắt buộc phải có giới từ \"on\" (Câu 3 & 12 LMS ICT & AI).",
    "targetWord": "leverage"
  },
  {
    "id": "vq-u5-03",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Medical AI systems can analyze scan images and help doctors make accurate ______.",
    "options": [
      "identifications",
      "drawbacks",
      "diagnoses",
      "paradigms"
    ],
    "correctIndex": 2,
    "correctAnswer": "diagnoses",
    "explanationVi": "Cụm cố định \"make medical diagnoses\" nghĩa là đưa ra các kết quả chẩn đoán y khoa (Câu 4 LMS ICT & AI).",
    "targetWord": "diagnoses"
  },
  {
    "id": "vq-u5-04",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Future ICT systems will grant machines more ______ to operate independently.",
    "options": [
      "autonomy",
      "reliance",
      "bias",
      "paradigm"
    ],
    "correctIndex": 0,
    "correctAnswer": "autonomy",
    "explanationVi": "Autonomy (quyền tự chủ / tính tự chủ) khớp trực tiếp với cụm \"to operate independently\" (Câu 5 LMS ICT & AI).",
    "targetWord": "autonomy"
  },
  {
    "id": "vq-u5-05",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Ethical decisions in AI require a ______ understanding of complex human contexts.",
    "options": [
      "automated",
      "pivotal",
      "agile",
      "nuanced"
    ],
    "correctIndex": 3,
    "correctAnswer": "nuanced",
    "explanationVi": "\"A nuanced understanding\" là sự thấu hiểu tinh tế, sâu sắc và đa chiều đối với các vấn đề đạo đức phức tạp (Câu 6 LMS ICT & AI).",
    "targetWord": "nuanced"
  },
  {
    "id": "vq-u5-06",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "AI-driven ______ can detect poor sitting habits and alert office workers.",
    "options": [
      "process automation",
      "posture analysis",
      "customer service",
      "perception"
    ],
    "correctIndex": 1,
    "correctAnswer": "posture analysis",
    "explanationVi": "Posture analysis (phân tích tư thế) giúp phát hiện thói quen ngồi sai tư thế (poor sitting habits - Câu 7 LMS ICT & AI).",
    "targetWord": "posture analysis"
  },
  {
    "id": "vq-u5-07",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Smartphones commonly scan ______ as biometric data to unlock devices securely.",
    "options": [
      "paradigms",
      "newsfeeds",
      "fingerprints",
      "simulations"
    ],
    "correctIndex": 2,
    "correctAnswer": "fingerprints",
    "explanationVi": "Dùng dấu vân tay để mở khóa điện thoại: \"use fingerprints to unlock devices\" (Câu 8 LMS ICT & AI).",
    "targetWord": "fingerprints"
  },
  {
    "id": "vq-u5-08",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Continuous improvement in intelligent systems depends on an effective ______.",
    "options": [
      "paradigm",
      "reliance",
      "posture analysis",
      "feedback loop"
    ],
    "correctIndex": 3,
    "correctAnswer": "feedback loop",
    "explanationVi": "Effective feedback loop (vòng phản hồi hiệu quả) cung cấp dữ liệu đánh giá liên tục để hệ thống tự hoàn thiện (Câu 9 LMS ICT & AI).",
    "targetWord": "feedback loop"
  },
  {
    "id": "vq-u5-09",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Artificial intelligence is ______ to the future of digital transformation.",
    "options": [
      "biased",
      "agile",
      "nuanced",
      "pivotal"
    ],
    "correctIndex": 3,
    "correctAnswer": "pivotal",
    "explanationVi": "Cấu trúc \"be pivotal to something\" nghĩa là đóng vai trò then chốt, cốt lõi đối với điều gì (Câu 10 & 14 LMS ICT & AI).",
    "targetWord": "pivotal"
  },
  {
    "id": "vq-u5-10",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Businesses that ______ emerging technologies early gain a strong competitive advantage.",
    "options": [
      "capitalize on",
      "identify",
      "rely",
      "diagnose"
    ],
    "correctIndex": 0,
    "correctAnswer": "capitalize on",
    "explanationVi": "Cụm động từ \"capitalize on emerging technologies\" nghĩa là tận dụng / nắm bắt triệt để các công nghệ mới nổi (Câu 11 LMS ICT & AI).",
    "targetWord": "capitalize on"
  },
  {
    "id": "vq-u5-11",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Virtual reality headsets can ______ users in realistic 3D digital environments.",
    "options": [
      "leverage",
      "diagnose",
      "immerse",
      "identify"
    ],
    "correctIndex": 2,
    "correctAnswer": "immerse",
    "explanationVi": "Cấu trúc \"immerse someone in something\" nghĩa là làm ai đắm chìm vào môi trường số chân thực (Câu 13 LMS ICT & AI).",
    "targetWord": "immerse"
  },
  {
    "id": "vq-u5-12",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "Unlike basic chatbots waiting for single commands, ______ can understand goals, plan steps, use tools, and self-adjust.",
    "options": [
      "agentic AI",
      "biometric data",
      "posture analysis",
      "audit trails"
    ],
    "correctIndex": 0,
    "correctAnswer": "agentic AI",
    "explanationVi": "Định nghĩa trọng tâm Unit 5 Word Bank: Agentic AI là AI có khả năng hiểu mục tiêu, tự lập kế hoạch, gọi công cụ và tự điều chỉnh quy trình.",
    "targetWord": "agentic AI"
  },
  {
    "id": "vq-u5-13",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Chronological logs recording what an AI agent did, when it acted, and what results it produced are called ______.",
    "options": [
      "audit trails",
      "data breaches",
      "bias",
      "tool misuse"
    ],
    "correctIndex": 0,
    "correctAnswer": "audit trails",
    "explanationVi": "Audit trails (dấu vết kiểm toán / nhật ký kiểm tra) ghi lại toàn bộ lịch sử hành động của tác nhân AI để phục vụ giám sát (Unit 5 Word Bank).",
    "targetWord": "audit trails"
  },
  {
    "id": "vq-u5-14",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "When an attacker manipulates an autonomous AI assistant into executing harmful actions, it is called ______.",
    "options": [
      "workflow automation",
      "agent hijacking",
      "human oversight",
      "modernization"
    ],
    "correctIndex": 1,
    "correctAnswer": "agent hijacking",
    "explanationVi": "Agent hijacking là hành vi chiếm quyền điều khiển tác nhân AI để thực hiện mục đích độc hại (Unit 5 Word Bank).",
    "targetWord": "agent hijacking"
  },
  {
    "id": "vq-u5-15",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Strict ______ rules restrict which databases and tools an AI agent is allowed to access.",
    "options": [
      "access control",
      "inappropriate reliance",
      "bias",
      "scheduling"
    ],
    "correctIndex": 0,
    "correctAnswer": "access control",
    "explanationVi": "Access control (kiểm soát truy cập) giới hạn dữ liệu, công cụ và hệ thống mà tác nhân AI được phép sử dụng (Unit 5 Word Bank).",
    "targetWord": "access control"
  },
  {
    "id": "vq-u5-16",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Blindly trusting AI outputs without checking their accuracy is known as ______.",
    "options": [
      "human oversight",
      "inappropriate reliance",
      "accountability",
      "workflow automation"
    ],
    "correctIndex": 1,
    "correctAnswer": "inappropriate reliance",
    "explanationVi": "Inappropriate reliance là sự phụ thuộc quá mức / không phù hợp vào AI mà bỏ qua bước kiểm chứng kết quả (Unit 5 Word Bank).",
    "targetWord": "inappropriate reliance"
  },
  {
    "id": "vq-u5-17",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "High-stakes decisions in finance and healthcare require active ______ to review and approve AI actions.",
    "options": [
      "human oversight",
      "agent hijacking",
      "tool misuse",
      "sensitive data leakage"
    ],
    "correctIndex": 0,
    "correctAnswer": "human oversight",
    "explanationVi": "Human oversight (sự giám sát của con người) đảm bảo con người kiểm tra, hướng dẫn và phê duyệt các hành động quan trọng của AI.",
    "targetWord": "human oversight"
  },
  {
    "id": "vq-u5-18",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Pasting confidential customer records into an unsecured external AI tool can cause ______.",
    "options": [
      "sensitive data leakage",
      "modernization",
      "accountability",
      "human oversight"
    ],
    "correctIndex": 0,
    "correctAnswer": "sensitive data leakage",
    "explanationVi": "Sensitive data leakage là sự cố rò rỉ dữ liệu nhạy cảm/riêng tư ra ngoài ý muốn (Unit 5 Word Bank).",
    "targetWord": "sensitive data leakage"
  },
  {
    "id": "vq-u5-19",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Unfair or skewed AI recruitment results caused by imbalanced training data illustrate algorithmic ______.",
    "options": [
      "autonomy",
      "bias",
      "modernization",
      "scheduling"
    ],
    "correctIndex": 1,
    "correctAnswer": "bias",
    "explanationVi": "Bias (thiên lệch thuật toán) dẫn đến kết quả thiếu công bằng do dữ liệu huấn luyện hoặc thiết kế hệ thống bị lệch.",
    "targetWord": "bias"
  },
  {
    "id": "vq-u5-20",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Using AI to execute repetitive multi-step business tasks with minimal human effort is called ______.",
    "options": [
      "workflow automation",
      "agent hijacking",
      "tool misuse",
      "limited supervision"
    ],
    "correctIndex": 0,
    "correctAnswer": "workflow automation",
    "explanationVi": "Workflow automation là tự động hóa quy trình công việc lặp lại nhờ AI nhằm tiết kiệm công sức con người (Unit 5 Word Bank).",
    "targetWord": "workflow automation"
  },
  {
    "id": "vq-u5-21",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Clear organizational ______ determines who is responsible when an AI system makes a costly error.",
    "options": [
      "accountability",
      "scheduling",
      "immerse",
      "posture analysis"
    ],
    "correctIndex": 0,
    "correctAnswer": "accountability",
    "explanationVi": "Accountability là trách nhiệm giải trình đối với các hành động và quyết định do hệ thống AI tạo ra (Unit 5 Word Bank).",
    "targetWord": "accountability"
  },
  {
    "id": "vq-u5-22",
    "unit": 5,
    "isCoreExamUnit": false,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Upgrading outdated government paperwork with cloud portals is an example of public-service ______.",
    "options": [
      "modernization",
      "data breaches",
      "bias",
      "tool misuse"
    ],
    "correctIndex": 0,
    "correctAnswer": "modernization",
    "explanationVi": "Modernization (hiện đại hóa) là cập nhật hệ thống hoặc quy trình cũ bằng công nghệ số mới hơn (Unit 5 Word Bank).",
    "targetWord": "modernization"
  },
  {
    "id": "vq-u6-01",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "In project management, what is a project?",
    "options": [
      "A temporary effort to create a unique result",
      "A routine process to maintain daily operations",
      "A repeated task to support normal business",
      "A permanent activity to manage regular duties"
    ],
    "correctIndex": 0,
    "correctAnswer": "A temporary effort to create a unique result",
    "explanationVi": "Trích Câu 1 C1 LMS Project Management: Dự án là nỗ lực tạm thời (có điểm đầu & cuối rõ ràng) nhằm tạo ra sản phẩm/kết quả độc nhất, khác với vận hành lặp lại (operations).",
    "targetWord": "project"
  },
  {
    "id": "vq-u6-02",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "What happens during a Scrum sprint review?",
    "options": [
      "The team estimates all project expenses for approval",
      "The team identifies internal improvements for future teamwork",
      "The team assigns new suppliers for future purchases",
      "The team demonstrates completed work and gathers feedback"
    ],
    "correctIndex": 3,
    "correctAnswer": "The team demonstrates completed work and gathers feedback",
    "explanationVi": "Trích Câu 2 C1 LMS: Trong Sprint Review, nhóm trình diễn (demonstrate) các tính năng đã hoàn thành cho stakeholders và thu thập phản hồi (gather feedback).",
    "targetWord": "sprint review"
  },
  {
    "id": "vq-u6-03",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "definition",
    "prompt": "What happens during a sprint retrospective?",
    "options": [
      "The team defines the complete product vision initially",
      "The team approves purchases from external project suppliers",
      "The team reflects on ways to improve its process",
      "The team presents finished features to external stakeholders"
    ],
    "correctIndex": 2,
    "correctAnswer": "The team reflects on ways to improve its process",
    "explanationVi": "Trích Câu 1 C2 LMS: Sprint Retrospective là cuộc họp nội bộ cuối sprint để nhóm nhìn lại và cải tiến quy trình làm việc (khác với Sprint Review trình diễn sản phẩm cho bên ngoài).",
    "targetWord": "retrospective"
  },
  {
    "id": "vq-u6-04",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ follows a linear, sequential project structure with fixed stages.",
    "options": [
      "Agile",
      "Waterfall",
      "Scrum",
      "Lean"
    ],
    "correctIndex": 1,
    "correctAnswer": "Waterfall",
    "explanationVi": "Waterfall (mô hình thác nước) đi theo cấu trúc tuyến tính, tuần tự từng giai đoạn cố định (Câu 74 - Vocab_6).",
    "targetWord": "Waterfall"
  },
  {
    "id": "vq-u6-05",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A ______ shows key milestones and deadlines across a project.",
    "options": [
      "Project scope",
      "Project timeline",
      "Feasibility study",
      "Project portfolio"
    ],
    "correctIndex": 1,
    "correctAnswer": "Project timeline",
    "explanationVi": "Project timeline (lịch trình/tiến độ dự án) hiển thị các mốc thời gian quan trọng (milestones) và hạn chót (Câu 75 & 128 - Vocab_6).",
    "targetWord": "project timeline"
  },
  {
    "id": "vq-u6-06",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Uncontrolled expansion of project requirements is called ______.",
    "options": [
      "Scope creep",
      "Schedule variance",
      "Execution error",
      "Risk mitigation"
    ],
    "correctIndex": 0,
    "correctAnswer": "Scope creep",
    "explanationVi": "Scope creep (trượt phạm vi / phình đại phạm vi) là sự gia tăng yêu cầu dự án ngoài tầm kiểm soát (Câu 76 & 89 - Vocab_6).",
    "targetWord": "scope creep"
  },
  {
    "id": "vq-u6-07",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A ______ visually displays tasks and schedules over time using horizontal bars.",
    "options": [
      "Gantt chart",
      "Workflow diagram",
      "KPI dashboard",
      "Feasibility study"
    ],
    "correctIndex": 0,
    "correctAnswer": "Gantt chart",
    "explanationVi": "Gantt chart (biểu đồ Gantt) trực quan hóa danh sách công việc và lịch trình theo trục thời gian (Câu 77 & 100 - Vocab_6).",
    "targetWord": "Gantt chart"
  },
  {
    "id": "vq-u6-08",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The total estimated amount of money allocated for a project is called the ______.",
    "options": [
      "Budget",
      "Resource",
      "KPI",
      "Scope"
    ],
    "correctIndex": 0,
    "correctAnswer": "Budget",
    "explanationVi": "Budget (ngân sách) là tổng kinh phí ước tính phân bổ cho dự án (Câu 78 & 98 - Vocab_6).",
    "targetWord": "budget"
  },
  {
    "id": "vq-u6-09",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Managing multiple projects strategically as a group is called ______.",
    "options": [
      "Change control",
      "Project planning",
      "Project execution",
      "Project portfolio management"
    ],
    "correctIndex": 3,
    "correctAnswer": "Project portfolio management",
    "explanationVi": "Project portfolio management (quản trị danh mục dự án) quản lý đồng bộ nhiều dự án theo mục tiêu chiến lược (Câu 79 & 116 - Vocab_6).",
    "targetWord": "project portfolio management"
  },
  {
    "id": "vq-u6-10",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ is a framework for managing work in short development cycles called sprints.",
    "options": [
      "Scrum",
      "Kanban",
      "Lean",
      "Waterfall"
    ],
    "correctIndex": 0,
    "correctAnswer": "Scrum",
    "explanationVi": "Scrum tổ chức công việc thành các chu kỳ phát triển ngắn (thường 2 tuần) gọi là sprints (Câu 80 & 104 - Vocab_6).",
    "targetWord": "Scrum"
  },
  {
    "id": "vq-u6-11",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The ______ describes all phases from start to finish of a project.",
    "options": [
      "Project portfolio",
      "Project timeline",
      "Project scope",
      "Project life cycle"
    ],
    "correctIndex": 3,
    "correctAnswer": "Project life cycle",
    "explanationVi": "Project life cycle (vòng đời dự án) bao hàm toàn bộ các giai đoạn từ khởi động đến đóng dự án (Câu 81 & 115 - Vocab_6).",
    "targetWord": "project life cycle"
  },
  {
    "id": "vq-u6-12",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "People, equipment, and materials needed for a project are ______.",
    "options": [
      "Deliverables",
      "Risks",
      "Resources",
      "Outcomes"
    ],
    "correctIndex": 2,
    "correctAnswer": "Resources",
    "explanationVi": "Nhân sự, thiết bị và vật tư sử dụng để thực hiện dự án được gọi là nguồn lực (resources - Câu 82 & 112 - Vocab_6).",
    "targetWord": "resources"
  },
  {
    "id": "vq-u6-13",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The ______ identifies the sequence of tasks that directly determines total project duration.",
    "options": [
      "Scrum",
      "WBS",
      "Gantt chart",
      "Critical path method"
    ],
    "correctIndex": 3,
    "correctAnswer": "Critical path method",
    "explanationVi": "Critical path method (CPM - phương pháp đường găng) xác định chuỗi công việc quyết định thời gian hoàn thành dự án (Câu 83 & 94 - Vocab_6).",
    "targetWord": "critical path method"
  },
  {
    "id": "vq-u6-14",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ is a visual workflow method using cards and columns such as To Do, In Progress, and Done.",
    "options": [
      "Kanban",
      "Scrum",
      "WBS",
      "Waterfall"
    ],
    "correctIndex": 0,
    "correctAnswer": "Kanban",
    "explanationVi": "Kanban quản lý luồng công việc trực quan bằng thẻ (cards) trên các cột trạng thái (Câu 84 & 122 - Vocab_6).",
    "targetWord": "Kanban"
  },
  {
    "id": "vq-u6-15",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Clear ______ ensures information flows effectively among team members.",
    "options": [
      "Communication",
      "Supervision",
      "Closure",
      "Budgeting"
    ],
    "correctIndex": 0,
    "correctAnswer": "Communication",
    "explanationVi": "Giao tiếp rõ ràng (clear communication) bảo đảm luồng thông tin thông suốt giữa các thành viên nhóm (Câu 85 - Vocab_6).",
    "targetWord": "soft management skills"
  },
  {
    "id": "vq-u6-16",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The person responsible for leading and coordinating a technology project is the ______.",
    "options": [
      "Supervisor",
      "Sponsor",
      "Stakeholder",
      "IT project manager"
    ],
    "correctIndex": 3,
    "correctAnswer": "IT project manager",
    "explanationVi": "IT project manager là người chịu trách nhiệm dẫn dắt, lập kế hoạch và điều phối dự án CNTT (Câu 86 & 119 - Vocab_6).",
    "targetWord": "IT project manager"
  },
  {
    "id": "vq-u6-17",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A ______ breaks a project into smaller, manageable tasks and components.",
    "options": [
      "Feasibility study",
      "Work breakdown structure",
      "Project scope",
      "Gantt chart"
    ],
    "correctIndex": 1,
    "correctAnswer": "Work breakdown structure",
    "explanationVi": "Work breakdown structure (WBS - cấu trúc phân rã công việc) chia nhỏ dự án thành các gói nhiệm vụ dễ quản lý (Câu 87 & 114 - Vocab_6).",
    "targetWord": "work breakdown structure"
  },
  {
    "id": "vq-u6-18",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Anyone affected by or interested in the project is a ______.",
    "options": [
      "Manager",
      "Stakeholder",
      "Resource",
      "Developer"
    ],
    "correctIndex": 1,
    "correctAnswer": "Stakeholder",
    "explanationVi": "Stakeholder (bên liên quan) là bất kỳ cá nhân hay tổ chức nào chịu ảnh hưởng hoặc có mối quan tâm đến dự án (Câu 88 & 124 - Vocab_6).",
    "targetWord": "stakeholder"
  },
  {
    "id": "vq-u6-19",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Final outputs, reports, and products delivered to clients are known as ______.",
    "options": [
      "Competencies",
      "Deliverables",
      "Resources",
      "KPIs"
    ],
    "correctIndex": 1,
    "correctAnswer": "Deliverables",
    "explanationVi": "Deliverables (sản phẩm bàn giao) là các kết quả, sản phẩm hoặc báo cáo hoàn chỉnh chuyển giao cho khách hàng (Câu 90 & 109 - Vocab_6).",
    "targetWord": "deliverables"
  },
  {
    "id": "vq-u6-20",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ defines what is included and excluded in a project.",
    "options": [
      "Project scope",
      "WBS",
      "Budget",
      "Timeline"
    ],
    "correctIndex": 0,
    "correctAnswer": "Project scope",
    "explanationVi": "Project scope (phạm vi dự án) quy định rõ ranh giới những hạng mục nằm trong và ngoài dự án (Câu 91 & 93 - Vocab_6).",
    "targetWord": "project scope"
  },
  {
    "id": "vq-u6-21",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The final phase that formally ends a project is ______.",
    "options": [
      "Follow-up",
      "Execution",
      "Planning",
      "Closure"
    ],
    "correctIndex": 3,
    "correctAnswer": "Closure",
    "explanationVi": "Closure (đóng/kết thúc dự án) là giai đoạn cuối cùng chính thức khép lại dự án sau khi bàn giao (Câu 92 - Vocab_6).",
    "targetWord": "closure"
  },
  {
    "id": "vq-u6-22",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ track measurable values to evaluate project success.",
    "options": [
      "Stakeholders",
      "Deliverables",
      "Key performance indicators",
      "Resources"
    ],
    "correctIndex": 2,
    "correctAnswer": "Key performance indicators",
    "explanationVi": "Key performance indicators (KPIs) là các chỉ số định lượng dùng để đo lường mức độ thành công của dự án (Câu 95 & 97 - Vocab_6).",
    "targetWord": "key performance indicators"
  },
  {
    "id": "vq-u6-23",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "A detailed document outlining objectives, tasks, schedules, and deadlines is a ______.",
    "options": [
      "Feasibility study",
      "Project scope",
      "Project plan",
      "Project portfolio"
    ],
    "correctIndex": 2,
    "correctAnswer": "Project plan",
    "explanationVi": "Project plan (kế hoạch dự án) là tài liệu tổng thể nêu rõ mục tiêu, danh sách tác vụ và thời hạn thực hiện (Câu 96 & 99 - Vocab_6).",
    "targetWord": "project plan"
  },
  {
    "id": "vq-u6-24",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Defining detailed objectives and tasks happens during the ______ phase.",
    "options": [
      "Follow-up",
      "Closing",
      "Planning",
      "Execution"
    ],
    "correctIndex": 2,
    "correctAnswer": "Planning",
    "explanationVi": "Việc xác định chi tiết mục tiêu, lịch trình và nhiệm vụ diễn ra ở giai đoạn lập kế hoạch (Planning phase - Câu 101 - Vocab_6).",
    "targetWord": "planning"
  },
  {
    "id": "vq-u6-25",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ evaluate whether a proposed project is practical and worth pursuing.",
    "options": [
      "Risk registers",
      "Feasibility studies",
      "Gantt charts",
      "Project scopes"
    ],
    "correctIndex": 1,
    "correctAnswer": "Feasibility studies",
    "explanationVi": "Feasibility studies (nghiên cứu khả thi) đánh giá dự án có thực tế và khả thi để đầu tư hay không (Câu 102 - Vocab_6).",
    "targetWord": "feasibility study"
  },
  {
    "id": "vq-u6-26",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ is a project management approach that emphasizes flexibility, collaboration, and iterative progress.",
    "options": [
      "Waterfall",
      "CPM",
      "Earned value management",
      "Agile"
    ],
    "correctIndex": 3,
    "correctAnswer": "Agile",
    "explanationVi": "Agile đề cao sự linh hoạt, cộng tác liên tục và phát triển lặp vòng (iterative progress - Câu 103 & 108 - Vocab_6).",
    "targetWord": "Agile"
  },
  {
    "id": "vq-u6-27",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Managing the impact of new requirements during a project is known as ______.",
    "options": [
      "Follow-up",
      "Scope creep",
      "Feasibility analysis",
      "Change management"
    ],
    "correctIndex": 3,
    "correctAnswer": "Change management",
    "explanationVi": "Phân biệt: Yêu cầu phình ra mất kiểm soát là Scope creep; còn quy trình chủ động kiểm soát tác động của yêu cầu mới là Change management (Câu 105 - Vocab_6).",
    "targetWord": "change management"
  },
  {
    "id": "vq-u6-28",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ measures project performance by comparing planned and actual cost and schedule.",
    "options": [
      "KPIs",
      "Scope analysis",
      "Earned value management",
      "Feasibility studies"
    ],
    "correctIndex": 2,
    "correctAnswer": "Earned value management",
    "explanationVi": "Earned value management (EVM - quản lý giá trị thu được) đo hiệu suất dự án qua việc so sánh tiến độ & chi phí kế hoạch với thực tế (Câu 106 & 118 - Vocab_6).",
    "targetWord": "earned value management"
  },
  {
    "id": "vq-u6-29",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The ______ phase formally starts a project.",
    "options": [
      "Initiation",
      "Execution",
      "Monitoring",
      "Closure"
    ],
    "correctIndex": 0,
    "correctAnswer": "Initiation",
    "explanationVi": "Initiation (khởi động) là giai đoạn đầu tiên chính thức bắt đầu một dự án (Câu 107 & 123 - Vocab_6).",
    "targetWord": "initiation"
  },
  {
    "id": "vq-u6-30",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "The phase where project plans are put into action and work is carried out is called ______.",
    "options": [
      "Execution",
      "Initiation",
      "Closure",
      "Feasibility"
    ],
    "correctIndex": 0,
    "correctAnswer": "Execution",
    "explanationVi": "Execution (thực thi / triển khai) là giai đoạn đưa kế hoạch dự án vào hành động thực tế (Câu 110 & 113 - Vocab_6).",
    "targetWord": "execution"
  },
  {
    "id": "vq-u6-31",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Strong ______ help project managers communicate and work effectively with teams.",
    "options": [
      "Technical skills",
      "Analytical tools",
      "Soft management skills",
      "Budgeting skills"
    ],
    "correctIndex": 2,
    "correctAnswer": "Soft management skills",
    "explanationVi": "Soft management skills (kỹ năng quản lý mềm như lắng nghe, giao tiếp, lãnh đạo) giúp PM làm việc hiệu quả với con người (Câu 111 - Vocab_6).",
    "targetWord": "soft management skills"
  },
  {
    "id": "vq-u6-32",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "______ identifies potential problems early and plans mitigation responses.",
    "options": [
      "Quality control",
      "Change management",
      "Risk management",
      "Scope management"
    ],
    "correctIndex": 2,
    "correctAnswer": "Risk management",
    "explanationVi": "Risk management (quản trị rủi ro) nhận diện sớm nguy cơ tiềm ẩn và lập phương án giảm thiểu (Câu 117 & 120 - Vocab_6).",
    "targetWord": "risk management"
  },
  {
    "id": "vq-u6-33",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Successful cross-functional projects require effective ______ across teams.",
    "options": [
      "Delegation",
      "Supervision",
      "Coordination",
      "Closure"
    ],
    "correctIndex": 2,
    "correctAnswer": "Coordination",
    "explanationVi": "Coordination (sự điều phối / phối hợp) bảo đảm các nhóm làm việc ăn khớp với nhau (Câu 121 - Vocab_6).",
    "targetWord": "coordination"
  },
  {
    "id": "vq-u6-34",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Tracking progress and performance against baselines is part of ______.",
    "options": [
      "Monitoring & controlling",
      "Initiation",
      "Execution",
      "Closure"
    ],
    "correctIndex": 0,
    "correctAnswer": "Monitoring & controlling",
    "explanationVi": "Theo dõi tiến độ và kiểm soát hiệu suất thuộc giai đoạn Monitoring & controlling (Câu 125 - Vocab_6).",
    "targetWord": "monitoring and controlling"
  },
  {
    "id": "vq-u6-35",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Teams often use ______ to manage tasks, deadlines, and daily collaboration.",
    "options": [
      "Project management software",
      "Risk registers",
      "Scope statements",
      "Feasibility studies"
    ],
    "correctIndex": 0,
    "correctAnswer": "Project management software",
    "explanationVi": "Phần mềm quản lý dự án (Project management software như Jira, Trello, Asana) hỗ trợ quản lý công việc, thời hạn và cộng tác nhóm (Câu 126 - Vocab_6).",
    "targetWord": "Kanban board"
  },
  {
    "id": "vq-u6-36",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "Core U2-4-6",
    "questionType": "fill-blank",
    "prompt": "Following up ensures completed tasks are properly ______ after completion.",
    "options": [
      "Supervised",
      "Reviewed",
      "Initiated",
      "Expanded"
    ],
    "correctIndex": 1,
    "correctAnswer": "Reviewed",
    "explanationVi": "Theo sát sau hoàn thành (following up) đảm bảo các tác vụ được rà soát, nghiệm thu kỹ lưỡng (reviewed - Câu 127 - Vocab_6).",
    "targetWord": "QA testing"
  },
  {
    "id": "vq-u6-37",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "In the daily Scrum meeting, the backend developer noted that the payment API becomes unstable under heavy ______.",
    "options": [
      "progress",
      "traffic",
      "scope",
      "closure"
    ],
    "correctIndex": 1,
    "correctAnswer": "traffic",
    "explanationVi": "Trích bài LMS Stand-up meeting (Screenshot 182129): \"unstable under heavy traffic\" (thiếu ổn định khi lượng người dùng truy cập cao — nhiều bạn hay chọn nhầm \"heavy progress\"!).",
    "targetWord": "heavy traffic"
  },
  {
    "id": "vq-u6-38",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "During the project, the team monitors each risk, resolves any ______ stopping progress, and tracks KPIs.",
    "options": [
      "blocker",
      "retrospective",
      "milestone",
      "closure"
    ],
    "correctIndex": 0,
    "correctAnswer": "blocker",
    "explanationVi": "Trích bài LMS Vocab review [Unit 6] (Screenshot 181916): \"deals with any blocker\" — trở ngại làm nghẽn tiến độ công việc.",
    "targetWord": "blocker"
  },
  {
    "id": "vq-u6-39",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "In Scrum, tasks for the upcoming iteration are selected from the prioritized product ______.",
    "options": [
      "backlog",
      "closure",
      "retrospective",
      "feasibility"
    ],
    "correctIndex": 0,
    "correctAnswer": "backlog",
    "explanationVi": "Trích LMS Vocab review [Unit 6]: \"Tasks are selected from the product backlog\" — danh sách hạng mục công việc đã xếp theo độ ưu tiên.",
    "targetWord": "product backlog"
  },
  {
    "id": "vq-u6-40",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Which methodology was originally created by Toyota for the car manufacturing industry to eliminate waste?",
    "options": [
      "Agile",
      "Scrum",
      "Lean",
      "Waterfall"
    ],
    "correctIndex": 2,
    "correctAnswer": "Lean",
    "explanationVi": "Trích Câu 9 LMS IT Project Management: Lean được phát triển ban đầu bởi Toyota trong ngành sản xuất ô tô nhằm loại bỏ lãng phí.",
    "targetWord": "Lean"
  },
  {
    "id": "vq-u6-41",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "Early Kanban cards at Toyota helped eliminate waste and reduce excessive production, also called ______.",
    "options": [
      "overproduction",
      "scope creep",
      "initiation",
      "Earned value"
    ],
    "correctIndex": 0,
    "correctAnswer": "overproduction",
    "explanationVi": "Trích C5 LMS History of Kanban: \"Helped reduce excessive production, or overproduction\" (sản xuất dư thừa).",
    "targetWord": "overproduction"
  },
  {
    "id": "vq-u6-42",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS UEH",
    "questionType": "fill-blank",
    "prompt": "In Lean management, a pull-based system is closely associated with ______ production based on actual customer demand.",
    "options": [
      "large-batch",
      "fixed-volume",
      "just-in-time",
      "long-term"
    ],
    "correctIndex": 2,
    "correctAnswer": "just-in-time",
    "explanationVi": "Trích Câu 8 C3 LMS Lean: Hệ thống kéo (pull system) gắn liền với mô hình sản xuất vừa đúng lúc (Just-in-time) theo nhu cầu thực của khách hàng.",
    "targetWord": "just-in-time"
  },
  {
    "id": "vq-u6-43",
    "unit": 6,
    "isCoreExamUnit": true,
    "source": "LMS Cloze",
    "questionType": "fill-blank",
    "prompt": "Finally, ______ testing helps ensure software quality, while regular feedback allows the team to improve the final deliverable.",
    "options": [
      "QA",
      "WBS",
      "CPM",
      "PPM"
    ],
    "correctIndex": 0,
    "correctAnswer": "QA",
    "explanationVi": "Trích câu kết LMS Vocab review [Unit 6] (Screenshot 181916): \"QA testing helps ensure quality\" (kiểm thử đảm bảo chất lượng).",
    "targetWord": "QA testing"
  }
];

export function createClozeSentence(exampleEn: string, word: string): string {
  const escaped = word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (new RegExp(escaped, 'i').test(exampleEn)) {
    return exampleEn.replace(new RegExp(escaped, 'gi'), '______');
  }
  return `${exampleEn} (______)`;
}
