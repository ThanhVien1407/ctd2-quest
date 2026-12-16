import type { ListeningTrack } from './types';

export const UNIT6_LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'track-6',
    trackNumber: 6,
    unit: 6,
    nodeId: 'listen-u6',
    isLmsFeatured: true,
    audioUrl: '/audio/track6.m4a',
    duration: '02:09',
    title: 'Track 6: IT Project Management (Role, Skills & Duties)',
    titleVi: 'Quản lý dự án CNTT: Vai trò, Kỹ năng & Trách nhiệm',
    topicTag: 'Unit 6 • IT Project Manager',
    summaryVi:
      'Sự kết hợp giữa kỹ năng tổ chức truyền thống và chuyên môn kỹ thuật CNTT, tố chất cần có, mức lương trung vị, khả năng chống chịu suy thoái kinh tế, yêu cầu học vấn và nhiệm vụ quản trị rủi ro – giao tiếp với các bên liên quan (stakeholders).',
    noteExercises: [
      {
        id: 't6-note-core',
        badge: 'Track 6 • LMS Core',
        title: 'IT Project Manager Career & Duties',
        instructionEn:
          'Complete the notes below. Write NO MORE THAN ONE WORD AND/OR A NUMBER for each answer.',
        ruleLabel: 'ONE WORD AND/OR A NUMBER',
        wordLimitRule: 'ONE_WORD_OR_NUMBER',
        maxWords: 1,
        wordBank: [
          'expertise',
          'projects',
          'listening',
          '92,870',
          '44',
          'risk',
          'stakeholders',
          'network',
          'communication',
        ],
        sections: [
          {
            heading: '1. Role, Core Traits & Compensation',
            headingVi: 'Vai trò, Phẩm chất & Thu nhập',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't6-b1',
                  number: 1,
                  beforeText:
                    'An IT project manager combines traditional project management skills with technical',
                  afterText: 'in computers, OS, networks, and IoT.',
                  acceptedAnswers: ['expertise'],
                  displayAnswer: 'expertise',
                  explanationVi:
                    'Nhà quản lý dự án CNTT cần chuyên môn kỹ thuật sâu (technical expertise).',
                  evidenceQuote: 'IT project managers need expertise in computers, operating systems...',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't6-b2',
                  number: 2,
                  beforeText:
                    'Their role involves planning, execution, and monitoring of IT',
                  afterText: 'on time and within budget.',
                  acceptedAnswers: ['projects'],
                  displayAnswer: 'projects',
                  explanationVi:
                    'Lập kế hoạch, triển khai và giám sát các dự án CNTT (IT projects) đúng hạn và trong ngân sách.',
                  evidenceQuote: 'manage teams to execute IT projects on time and within budget.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't6-b3',
                  number: 3,
                  beforeText:
                    'Ideal candidates possess critical thinking, coordination, time management, and active',
                  afterText: 'skills.',
                  acceptedAnswers: ['listening'],
                  displayAnswer: 'listening',
                  explanationVi:
                    'Kỹ năng lắng nghe chủ động (active listening skills).',
                  evidenceQuote: 'excellent coordination, time management, and active listening skills.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't6-b4',
                  number: 4,
                  beforeText: 'As of July 2020, the median compensation in this field was',
                  afterText: 'dollars.',
                  acceptedAnswers: ['92,870', '92870', '$92,870', '$92870'],
                  displayAnswer: '92,870',
                  explanationVi:
                    'Tính đến tháng 7/2020, mức thu nhập trung vị là 92,870 USD.',
                  evidenceQuote: 'the median compensation in this field is $92,870',
                },
              },
            ],
          },
          {
            heading: '2. Education & Key Responsibilities',
            headingVi: 'Trình độ học vấn & Trách nhiệm chính',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't6-b5',
                  number: 5,
                  beforeText: 'According to the speaker,',
                  afterText: 'percent of professionals in the field hold a bachelor’s degree.',
                  acceptedAnswers: ['44', '44%'],
                  displayAnswer: '44',
                  explanationVi:
                    '44% chuyên gia trong ngành có bằng cử nhân (bachelor’s degree) và 20% có bằng thạc sĩ.',
                  evidenceQuote: "given that 44% of professionals in the field have a bachelor's degree",
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't6-b6',
                  number: 6,
                  beforeText:
                    'Key duties include overseeing schedules, maintaining budgets, delegating tasks, and assessing',
                  afterText: '.',
                  acceptedAnswers: ['risk', 'risks'],
                  displayAnswer: 'risk',
                  explanationVi:
                    'Đánh giá rủi ro dự án (assessing risk).',
                  evidenceQuote: 'delegating responsibilities, assessing risk, leading meetings',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't6-b7',
                  number: 7,
                  beforeText: 'They must also lead meetings and communicate project progress to',
                  afterText: '.',
                  acceptedAnswers: ['stakeholders'],
                  displayAnswer: 'stakeholders',
                  explanationVi:
                    'Báo cáo và truyền đạt tiến độ dự án cho các bên liên quan (stakeholders).',
                  evidenceQuote: 'and communicating progress to stakeholders.',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't6-note-lms-practice',
        badge: 'LMS Extra • Unit 6',
        title: 'Project Management in Practice',
        instructionEn:
          'Listen to the LMS mini-lecture and fill each gap with ONE WORD ONLY.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'Today, we are going to look at how project management works in a real IT project. First, remember that a project has a clear goal, deadline, and expected deliverable. The project manager is responsible for coordinating the team and communicating with each stakeholder. At the beginning, the team defines the scope and creates a WBS to divide the work into manageable tasks. They then build a timeline, often using a Gantt chart, and identify each important milestone. A clear action plan is also needed so everyone knows what to do and when. During the project, the team monitors each risk, deals with any blocker, and uses a KPI to measure performance. A project board can make this progress easier to see. Nowadays, there are different ways to manage projects. Waterfall follows fixed stages, while Agile is more flexible. In Scrum, work is organized into a sprint, with a daily stand-up to discuss progress. Tasks are selected from the product backlog. Teams may also use Kanban to improve workflow or Lean principles to reduce waste. Finally, QA testing helps ensure quality, while regular feedback allows the team to improve the final result.',
        bilingualMiniTranscript: [
          {
            en: 'First, remember that a project has a clear goal, deadline, and expected deliverable. The project manager coordinates the team and communicates with each stakeholder. At the beginning, the team defines the scope, creates a WBS, builds a timeline using a Gantt chart, identifies each milestone, and prepares an action plan.',
            vi: 'Trước hết, một dự án có mục tiêu, hạn chót và sản phẩm bàn giao (deliverable) rõ ràng. Quản lý dự án điều phối nhóm và giao tiếp với từng bên liên quan (stakeholder). Khi bắt đầu, nhóm xác định phạm vi (scope), lập WBS, xây dựng tiến độ (timeline) bằng biểu đồ Gantt, xác định từng cột mốc (milestone) và kế hoạch hành động.',
          },
          {
            en: 'During the project, the team monitors each risk, deals with any blocker, uses a KPI to measure performance, and tracks work on a project board. Waterfall follows fixed stages, while Agile is more flexible. In Scrum, work is organized into a sprint with a daily stand-up and product backlog, alongside Kanban, Lean, QA testing, and regular feedback.',
            vi: 'Trong quá trình thực hiện, nhóm giám sát rủi ro (risk), gỡ điểm nghẽn (blocker), dùng KPI đo hiệu suất trên bảng dự án (project board). Waterfall theo giai đoạn cố định, còn Agile linh hoạt hơn. Trong Scrum, công việc chia theo sprint kèm họp stand-up hằng ngày và product backlog, kết hợp Kanban, Lean, kiểm thử QA và phản hồi thường xuyên.',
          },
        ],
        sections: [
          {
            heading: 'LMS Extra Practice [Unit 6]: Project Management in Practice',
            headingVi: 'Thực hành Quản lý dự án CNTT thực tế trên LMS',
            items: [
              {
                type: 'multi-blank',
                segments: [
                  {
                    kind: 'text',
                    text: 'A project has a clear goal, deadline, and expected ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-1',
                      number: 1,
                      beforeText: 'expected',
                      afterText: '. The PM communicates with each',
                      acceptedAnswers: ['deliverable'],
                      displayAnswer: 'deliverable',
                      explanationVi: 'expected deliverable: sản phẩm/kết quả bàn giao dự kiến.',
                    },
                  },
                  {
                    kind: 'text',
                    text: '. The PM coordinates the team and communicates with each ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-2',
                      number: 2,
                      beforeText: 'with each',
                      afterText: '. At the beginning, the team defines the',
                      acceptedAnswers: ['stakeholder'],
                      displayAnswer: 'stakeholder',
                      explanationVi: 'stakeholder: bên liên quan của dự án.',
                    },
                  },
                  {
                    kind: 'text',
                    text: '. At the beginning, the team defines the ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-3',
                      number: 3,
                      beforeText: 'defines the',
                      afterText: 'and creates a WBS.',
                      acceptedAnswers: ['scope'],
                      displayAnswer: 'scope',
                      explanationVi: 'defines the scope: xác định phạm vi dự án.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' and creates a WBS, then builds a ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-4',
                      number: 4,
                      beforeText: 'builds a',
                      afterText: 'using a Gantt chart',
                      acceptedAnswers: ['timeline'],
                      displayAnswer: 'timeline',
                      explanationVi: 'timeline: tiến độ / lịch trình thời gian.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' using a Gantt chart and identifies each important ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-5',
                      number: 5,
                      beforeText: 'each important',
                      afterText: '.',
                      acceptedAnswers: ['milestone'],
                      displayAnswer: 'milestone',
                      explanationVi: 'milestone: cột mốc quan trọng.',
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
                    text: 'During the project, the team monitors each risk, deals with any ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-6',
                      number: 6,
                      beforeText: 'deals with any',
                      afterText: ', and uses a KPI.',
                      acceptedAnswers: ['blocker'],
                      displayAnswer: 'blocker',
                      explanationVi: 'blocker: trở ngại / điểm nghẽn làm chậm tiến độ.',
                    },
                  },
                  { kind: 'text', text: ', and uses a KPI. ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-7',
                      number: 7,
                      beforeText: '',
                      afterText: 'follows fixed stages, while Agile is flexible.',
                      acceptedAnswers: ['waterfall'],
                      displayAnswer: 'Waterfall',
                      explanationVi: 'Waterfall follows fixed stages: mô hình Thác nước đi theo giai đoạn cố định.',
                    },
                  },
                  {
                    kind: 'text',
                    text: ' follows fixed stages, while Agile is more flexible. In Scrum, work is organized into a ',
                  },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-8',
                      number: 8,
                      beforeText: 'organized into a',
                      afterText: ', with a daily',
                      acceptedAnswers: ['sprint'],
                      displayAnswer: 'sprint',
                      explanationVi: 'sprint: chu kỳ làm việc ngắn trong Scrum.',
                    },
                  },
                  { kind: 'text', text: ', with a daily ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-9',
                      number: 9,
                      beforeText: 'with a daily',
                      afterText: 'and tasks from the product',
                      acceptedAnswers: ['stand-up', 'standup'],
                      displayAnswer: 'stand-up',
                      explanationVi: 'daily stand-up: cuộc họp ngắn hằng ngày.',
                    },
                  },
                  { kind: 'text', text: ' and tasks selected from the product ' },
                  {
                    kind: 'blank',
                    blank: {
                      id: 't6-lms-10',
                      number: 10,
                      beforeText: 'product',
                      afterText: ', plus QA testing and regular feedback.',
                      acceptedAnswers: ['backlog'],
                      displayAnswer: 'backlog',
                      explanationVi: 'product backlog: danh mục yêu cầu sản phẩm ưu tiên.',
                    },
                  },
                  { kind: 'text', text: ', followed by QA testing and regular feedback.' },
                ],
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't6-d1',
        order: 1,
        startSec: 13,
        endSec: 21,
        textEn:
          'Professionals in this role supervise an organization’s IT department and manage teams to execute IT projects on time and within budget.',
        translationVi:
          'Các chuyên gia ở vai trò này giám sát bộ phận CNTT của tổ chức và quản lý đội ngũ để triển khai dự án CNTT đúng hạn và trong ngân sách.',
        hintKeywords: ['supervise', 'execute', 'within budget'],
      },
      {
        id: 't6-d2',
        order: 2,
        startSec: 21,
        endSec: 28,
        textEn:
          'IT project management involves a comprehensive sequence of steps from planning to execution to monitoring of results.',
        translationVi:
          'Quản lý dự án CNTT bao gồm một chuỗi bước toàn diện từ lập kế hoạch, thực thi cho đến giám sát kết quả.',
        hintKeywords: ['comprehensive', 'sequence', 'monitoring'],
      },
      {
        id: 't6-d3',
        order: 3,
        startSec: 28,
        endSec: 36,
        textEn:
          'You might be an ideal candidate for this profession if you are a strong critical thinker with excellent coordination, time management, and active listening skills.',
        translationVi:
          'Bạn có thể là ứng viên lý tưởng cho nghề này nếu có tư duy phản biện tốt cùng kỹ năng điều phối, quản lý thời gian và lắng nghe chủ động xuất sắc.',
        hintKeywords: ['critical thinker', 'coordination', 'active listening'],
      },
      {
        id: 't6-d4',
        order: 4,
        startSec: 46,
        endSec: 55,
        textEn:
          'IT project managers work in every industry sector and can jump from one to another as economic conditions change, making this a relatively recession-resistant career path.',
        translationVi:
          'Quản lý dự án CNTT làm việc ở mọi lĩnh vực ngành nghề và có thể linh hoạt chuyển ngành khi kinh tế biến động, biến đây thành lộ trình sự nghiệp có sức chống chịu suy thoái tốt.',
        hintKeywords: ['industry sector', 'recession-resistant'],
      },
      {
        id: 't6-d5',
        order: 5,
        startSec: 94,
        endSec: 103,
        textEn:
          'IT project managers need expertise in computers, operating systems, network and service desk administration, and Internet of Things, IoT, equipment.',
        translationVi:
          'Quản lý dự án CNTT cần có chuyên môn về máy tính, hệ điều hành, quản trị mạng và bàn dịch vụ hỗ trợ, cùng thiết bị Internet vạn vật (IoT).',
        hintKeywords: ['expertise', 'operating systems', 'administration'],
      },
      {
        id: 't6-d6',
        order: 6,
        startSec: 117,
        endSec: 129,
        textEn:
          'In addition, duties may include overseeing the project schedule, maintaining the budget, managing key resources, delegating responsibilities, assessing risk, leading meetings, and communicating progress to stakeholders.',
        translationVi:
          'Ngoài ra, nhiệm vụ còn bao gồm giám sát lịch trình dự án, duy trì ngân sách, quản lý nguồn lực cốt lõi, phân công trách nhiệm, đánh giá rủi ro, chủ trì cuộc họp và báo cáo tiến độ cho các bên liên quan.',
        hintKeywords: ['overseeing', 'delegating', 'assessing risk', 'stakeholders'],
      },
    ],
    mcqs: [
      {
        id: 't6-mcq-1',
        question: 'Why is IT project management described as relatively recession-resistant?',
        questionVi:
          'Vì sao nghề quản lý dự án CNTT được mô tả là có khả năng chống chịu suy thoái kinh tế (recession-resistant)?',
        options: [
          { label: 'A', text: 'Because IT projects are usually low-cost' },
          {
            label: 'B',
            text: 'Because professionals can move between industry sectors as economic conditions change',
          },
          { label: 'C', text: 'Because companies rarely change their management staff' },
          { label: 'D', text: 'Because it is limited to government industries' },
        ],
        correctIndex: 1,
        explanationVi:
          'Quản lý dự án CNTT làm việc trong mọi ngành kinh tế và có thể chuyển từ ngành này sang ngành khác khi điều kiện kinh tế thay đổi.',
        evidenceQuote:
          'work in every industry sector and can jump from one to another as economic conditions change',
      },
      {
        id: 't6-mcq-2',
        question: 'What does the speaker suggest about education in this field?',
        questionVi: 'Diễn giả gợi ý điều gì về con đường học vấn trong lĩnh vực này?',
        options: [
          {
            label: 'A',
            text: 'A specialized master’s degree program can help students efficiently gain both technical and soft management skills',
          },
          { label: 'B', text: 'A master’s degree is mandatory for 100% of entry-level positions' },
          { label: 'C', text: 'Most professionals do not hold a university degree' },
          { label: 'D', text: 'Soft skills are never taught in master’s programs' },
        ],
        correctIndex: 0,
        explanationVi:
          'Chương trình thạc sĩ chuyên ngành giúp sinh viên trang bị hiệu quả cả quản lý dự án truyền thống lẫn CNTT, năng lực kinh doanh cốt lõi và kỹ năng mềm.',
        evidenceQuote:
          "students can efficiently attain in a specialized master's degree program that trains them in both traditional and IT project management",
      },
      {
        id: 't6-mcq-3',
        question: 'Which of the following is mentioned as a required area of technical expertise?',
        questionVi: 'Lĩnh vực nào sau đây được nhắc đến là chuyên môn kỹ thuật cần có của IT PM?',
        options: [
          { label: 'A', text: 'Operating systems and IoT equipment' },
          { label: 'B', text: 'Financial accounting and tax auditing' },
          { label: 'C', text: 'Architectural brickwork and timber fitting' },
          { label: 'D', text: 'Human resources payroll law' },
        ],
        correctIndex: 0,
        explanationVi:
          'IT PM cần chuyên môn về máy tính, hệ điều hành (operating systems), quản trị mạng/service desk và thiết bị IoT.',
        evidenceQuote:
          'need expertise in computers, operating systems, network and service desk administration, and Internet of Things (IoT) equipment.',
      },
      {
        id: 't6-mcq-4',
        question:
          '[Textbook U6] Which 5-stage sequence accurately represents a traditional Waterfall project lifecycle?',
        questionVi:
          '[Giáo trình U6] Trình tự 5 giai đoạn nào phản ánh đúng vòng đời dự án theo phương pháp Waterfall truyền thống?',
        options: [
          {
            label: 'A',
            text: 'Initiation → Planning → Execution → Monitoring & Controlling → Closing',
          },
          { label: 'B', text: 'Sprint → Stand-up → Backlog → Retrospective → Initiation' },
          { label: 'C', text: 'Execution → Closing → Planning → Initiation → Monitoring' },
          { label: 'D', text: 'Kanban → Lean → Scrum → Testing → Budgeting' },
        ],
        correctIndex: 0,
        explanationVi:
          'Theo Transcript Unit 6 giáo trình (p.102), 5 giai đoạn tuần tự của Waterfall là: Initiation (Khởi tạo) → Planning (Lập kế hoạch) → Execution (Thực thi) → Monitoring and Controlling (Giám sát & Kiểm soát) → Closing (Đóng dự án).',
      },
    ],
    transcript: [
      {
        id: 't6-p1',
        speaker: 'Narrator',
        timestampSec: 0,
        en: 'Track 6: IT Project Management. What is IT project management? The role of IT project manager blends the organizational skills of traditional project management with the technical discipline of IT project management. Professionals in this role supervise an organization’s IT department and manage teams to execute IT projects on time and within budget. IT project management involves a comprehensive sequence of steps from planning to execution to monitoring of results.',
        vi: 'Track 6: Quản lý dự án CNTT. Quản lý dự án CNTT là gì? Vai trò quản lý dự án CNTT kết hợp kỹ năng tổ chức của quản lý dự án truyền thống với kỷ luật kỹ thuật của ngành CNTT. Các chuyên gia giám sát bộ phận CNTT và điều hành đội ngũ thực thi dự án đúng tiến độ, trong phạm vi ngân sách. Quy trình này bao gồm chuỗi bước toàn diện từ lập kế hoạch, thực thi đến giám sát kết quả.',
        answerKeywords: ['projects', 'planning', 'execution', 'monitoring'],
      },
      {
        id: 't6-p2',
        speaker: 'Narrator',
        timestampSec: 28,
        en: 'You might be an ideal candidate for this profession if you are a strong critical thinker with excellent coordination, time management, and active listening skills. IT project managers work in every industry sector and can jump from one to another as economic conditions change, making this a relatively recession-resistant career path. As of July 2020, the median compensation in this field is $92,870, but is normally higher for those with master’s degrees, given that 44% of professionals in the field have a bachelor’s degree and only 20% have a master’s degree.',
        vi: 'Bạn là ứng viên lý tưởng cho nghề này nếu có tư duy phản biện sắc bén cùng kỹ năng điều phối, quản lý thời gian và lắng nghe chủ động xuất sắc. Quản lý dự án CNTT làm việc ở mọi lĩnh vực và dễ dàng chuyển đổi ngành nghề khi kinh tế biến động, giúp nghề này có khả năng chống chịu suy thoái cao. Tính đến tháng 7/2020, thu nhập trung vị đạt 92.870 USD (cao hơn với bậc thạc sĩ; trong ngành có 44% có bằng cử nhân và 20% có bằng thạc sĩ).',
        answerKeywords: ['listening', 'jump from one to another', '92,870', '44%'],
      },
      {
        id: 't6-p3',
        speaker: 'Narrator',
        timestampSec: 71,
        en: 'How do IT project managers support business directives? The scope of the work requires a breadth and depth of knowledge that students can efficiently attain in a specialized master’s degree program that trains them in both traditional and IT project management as well as core business competencies and soft management skills. IT project managers need expertise in computers, operating systems, network and service desk administration, and Internet of Things (IoT) equipment.',
        vi: 'Quản lý dự án CNTT hỗ trợ định hướng kinh doanh như thế nào? Phạm vi công việc đòi hỏi bề rộng lẫn chiều sâu kiến thức mà sinh viên có thể tích lũy hiệu quả qua chương trình thạc sĩ chuyên ngành (đào tạo cả quản lý dự án truyền thống lẫn CNTT, năng lực kinh doanh cốt lõi và kỹ năng mềm). Họ cần chuyên môn về máy tính, hệ điều hành, quản trị mạng/bàn dịch vụ và thiết bị IoT.',
        answerKeywords: ["specialized master's degree", 'expertise', 'operating systems', 'IoT'],
      },
      {
        id: 't6-p4',
        speaker: 'Narrator',
        timestampSec: 104,
        en: 'This position may place you in charge of teams specializing in networking, customer service management systems, information security, hardware, business data and analytics, integrations, software updates, or help desk support. In addition, duties may include overseeing the project schedule, maintaining the budget, managing key resources, delegating responsibilities, assessing risk, leading meetings, and communicating progress to stakeholders.',
        vi: 'Vị trí này có thể giao cho bạn phụ trách các đội ngũ chuyên về mạng, hệ thống quản lý dịch vụ khách hàng, an toàn thông tin, phần cứng, phân tích dữ liệu kinh doanh, tích hợp hệ thống, cập nhật phần mềm hoặc hỗ trợ kỹ thuật. Ngoài ra, nhiệm vụ còn gồm giám sát lịch trình, giữ vững ngân sách, quản lý nguồn lực chính, phân công trách nhiệm, đánh giá rủi ro, chủ trì cuộc họp và báo cáo tiến độ cho các bên liên quan.',
        answerKeywords: ['risk', 'stakeholders'],
      },
    ],
  },
  {
    id: 'track-7',
    trackNumber: 7,
    unit: 6,
    nodeId: 'listen-u6',
    isLmsFeatured: true,
    audioUrl: '/audio/track7.m4a',
    duration: '02:40',
    title: 'Track 7: IT Project Management Tools & Methodologies',
    titleVi: 'Công cụ & Phương pháp luận Quản lý dự án CNTT',
    topicTag: 'Unit 6 • Agile, Scrum, Lean, Kanban & Waterfall',
    summaryVi:
      'Các công cụ quản lý dự án (phần mềm timeline, bảng Kanban, biểu đồ Gantt, dashboard phân tích) và 5 phương pháp luận kinh điển: Agile, Scrum (sprint 2 tuần), Lean (Toyota), Kanban (To-do / In progress / Completed) và Waterfall (ràng buộc Time – Cost – Scope).',
    noteExercises: [
      {
        id: 't7-note-core',
        badge: 'Track 7 • LMS Core',
        title: 'IT PM Tools & Methodologies (Notes)',
        instructionEn: 'Complete the notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        wordBank: [
          'workflow',
          'activities',
          'principles',
          'speed',
          'budgets',
          'software',
          'teams',
          'quality',
        ],
        sections: [
          {
            heading: '1. IT Project Management Tools',
            headingVi: 'Công cụ Quản lý dự án CNTT',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't7-b1',
                  number: 1,
                  beforeText:
                    'IT project managers use software with timelines and Kanban boards to control',
                  afterText: '.',
                  acceptedAnswers: ['workflow'],
                  displayAnswer: 'workflow',
                  explanationVi:
                    'Sử dụng lịch trình (timelines) và bảng Kanban để kiểm soát luồng công việc (workflow).',
                  evidenceQuote: 'with timelines and Kanban boards to control workflow',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-b2',
                  number: 2,
                  beforeText: 'They also use Gantt charts to show completed',
                  afterText: ', alongside reporting dashboards.',
                  acceptedAnswers: ['activities'],
                  displayAnswer: 'activities',
                  explanationVi:
                    'Sử dụng biểu đồ Gantt (Gantt charts) để hiển thị các hoạt động đã hoàn thành (completed activities).',
                  evidenceQuote: 'Gantt charts to show completed activities',
                },
              },
            ],
          },
          {
            heading: '2. Project Management Methodologies',
            headingVi: 'Các phương pháp luận Quản lý dự án',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't7-b3',
                  number: 3,
                  beforeText: 'A project management methodology is a set of',
                  afterText: 'used to plan, execute, and manage a successful project.',
                  acceptedAnswers: ['principles'],
                  displayAnswer: 'principles',
                  explanationVi:
                    'Phương pháp luận quản lý dự án là một tập hợp các nguyên tắc (a set of principles).',
                  evidenceQuote: 'A project management methodology is a set of principles',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-b4',
                  number: 4,
                  beforeText:
                    'Agile is one of the most common methodologies and focuses on flexibility and',
                  afterText: 'as its guiding principles.',
                  acceptedAnswers: ['speed'],
                  displayAnswer: 'speed',
                  explanationVi:
                    'Agile lấy sự linh hoạt (flexibility) và tốc độ (speed) làm hai nguyên tắc dẫn dắt.',
                  evidenceQuote: 'focuses on flexibility and speed as its guiding principles.',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't7-note-lms-kanban',
        badge: 'LMS Extra • Kanban',
        title: 'The History of Kanban Board',
        instructionEn:
          'Complete the LMS Listening notes below. Write ONE WORD ONLY for each answer.',
        ruleLabel: 'ONE WORD ONLY',
        wordLimitRule: 'ONE_WORD_ONLY',
        maxWords: 1,
        ttsLectureScript:
          'The history of the Kanban board. Origins: Kanban was developed at Toyota in Japan during the 1940s and 1950s. It was created to improve production and reduce waste. Inspiration: Industrial engineer Taiichi Ohno was influenced by American supermarkets, because their restocking system responded directly to customer demand. Early Kanban: In Japanese, the word Kanban can mean a signboard or visual card. On the factory floor, the signal showed when more materials or parts were needed. Production impact: Kanban helped reduce excessive production, also known as overproduction, and became closely linked with Just-in-Time production. Later development: From the late 20th century, Kanban spread beyond manufacturing and became popular in software development and project management. Modern board: Common stages on a Kanban board are To Do, In Progress, and Done. Today: Kanban is valued for being visual and highly flexible, helping teams track workflow and overall efficiency.',
        bilingualMiniTranscript: [
          {
            en: 'Kanban was developed at Toyota in Japan during the 1940s and 1950s to improve production and reduce waste. Taiichi Ohno was inspired by supermarkets, whose restocking responded directly to customer demand. The Japanese word "Kanban" means a signboard or visual card showing when more materials or parts were needed.',
            vi: 'Kanban được phát triển tại Toyota (Nhật Bản) vào thập niên 1940 và 1950 nhằm cải tiến sản xuất và giảm lãng phí. Kỹ sư Taiichi Ohno lấy cảm hứng từ hệ thống siêu thị bổ sung hàng trực tiếp theo nhu cầu khách hàng. Từ "Kanban" nghĩa là biển hiệu (signboard) hoặc thẻ trực quan báo hiệu khi cần thêm vật tư hay linh kiện (parts).',
          },
          {
            en: 'It reduced overproduction and linked closely with Just-in-Time production. Later, Kanban spread beyond manufacturing into software development, using boards with To Do, In Progress, and Done columns. Today it is valued for being visual and highly flexible, improving workflow and overall efficiency.',
            vi: 'Nó giúp giảm sản xuất dư thừa (overproduction) và gắn liền với Just-in-Time. Về sau, Kanban lan rộng ra ngoài ngành sản xuất sang phát triển phần mềm với 3 cột To Do, In Progress và Done. Ngày nay Kanban được đánh giá cao vì trực quan, linh hoạt, giúp theo dõi luồng việc và hiệu suất tổng thể.',
          },
        ],
        sections: [
          {
            heading: 'LMS Listening C5: The History of Kanban Board',
            headingVi: 'Lịch sử bảng Kanban (ONE WORD ONLY)',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-1',
                  number: 1,
                  beforeText: 'Origins: Developed at Toyota in Japan during the',
                  afterText: 'and 1950s.',
                  acceptedAnswers: ['1940s'],
                  displayAnswer: '1940s',
                  explanationVi: 'Phát triển tại Toyota trong thập niên 1940 (1940s) và 1950.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-2',
                  number: 2,
                  beforeText: 'Created to improve production and reduce',
                  afterText: '.',
                  acceptedAnswers: ['waste', 'wastes'],
                  displayAnswer: 'waste',
                  explanationVi: 'Giảm thiểu sự lãng phí (waste) trong sản xuất.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-3',
                  number: 3,
                  beforeText: 'Inspiration: Taiichi Ohno was influenced by',
                  afterText: 'restocking systems.',
                  acceptedAnswers: ['supermarket', 'supermarkets'],
                  displayAnswer: 'supermarket',
                  explanationVi: 'Lấy cảm hứng từ cách bổ sung hàng trên kệ của siêu thị (supermarket).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-4',
                  number: 4,
                  beforeText: 'The Japanese word "Kanban" means a "',
                  afterText: '" or "visual card".',
                  acceptedAnswers: ['signboard'],
                  displayAnswer: 'signboard',
                  explanationVi: 'Viết liền 1 từ: signboard (bảng hiệu).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-5',
                  number: 5,
                  beforeText: 'The signal showed when more materials or',
                  afterText: 'were needed.',
                  acceptedAnswers: ['parts', 'components'],
                  displayAnswer: 'parts',
                  explanationVi: 'Báo hiệu khi nào cần thêm nguyên vật liệu hoặc linh kiện (parts).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-6',
                  number: 6,
                  beforeText: 'Helped reduce excessive production, also called',
                  afterText: '.',
                  acceptedAnswers: ['overproduction'],
                  displayAnswer: 'overproduction',
                  explanationVi: 'Sản xuất quá mức / dư thừa = overproduction.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-7',
                  number: 7,
                  beforeText: 'From the late 20th century, Kanban spread beyond',
                  afterText: 'to software development.',
                  acceptedAnswers: ['manufacturing'],
                  displayAnswer: 'manufacturing',
                  explanationVi: 'Lan rộng ra ngoài ngành sản xuất chế tạo (manufacturing).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-8',
                  number: 8,
                  beforeText: 'Modern Kanban board stages: To Do → In Progress →',
                  afterText: '.',
                  acceptedAnswers: ['done'],
                  displayAnswer: 'Done',
                  explanationVi: 'Ba cột cơ bản: To Do → In Progress → Done.',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-9',
                  number: 9,
                  beforeText: 'Today Kanban is valued for being visual and highly',
                  afterText: '.',
                  acceptedAnswers: ['flexible', 'adaptable'],
                  displayAnswer: 'flexible',
                  explanationVi: 'Trực quan và có tính linh hoạt cao (highly flexible).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-kb-10',
                  number: 10,
                  beforeText: 'It helps teams track workflow and overall',
                  afterText: '.',
                  acceptedAnswers: ['efficiency', 'productivity', 'progress'],
                  displayAnswer: 'efficiency',
                  explanationVi: 'Theo dõi luồng công việc và hiệu suất tổng thể (overall efficiency).',
                },
              },
            ],
          },
        ],
      },
      {
        id: 't7-note-lms-media',
        badge: 'LMS Extra • 2-Word Rule',
        title: 'Emerging & Future Digital Media (Max 2 Words)',
        instructionEn:
          'Complete the LMS lecture notes below. Write NO MORE THAN TWO WORDS for each answer.',
        ruleLabel: 'NO MORE THAN TWO WORDS',
        wordLimitRule: 'NO_MORE_THAN_TWO_WORDS',
        maxWords: 2,
        ttsLectureScript:
          'Emerging Media Platforms and Digital Media Challenges. First, TikTok is a short-video sharing service where videos are recommended based on user activity, allowing companies to rapidly reach their intended demographic through influencer marketing and reach Generation Z. Over 90 million monthly active users accessed TikTok in the US alone. Second, Snapchat makes pictures and messages available for only a short time, representing a mobile-first direction; its Discover feature lets brands show ad-supported short-form content to 280 million daily users. Third, Instagram allows media to be organized by hashtags and geographical tagging, with 500 million daily users globally. Meanwhile, in the Future of Digital Media lecture, new technologies include AI-generated media, social algorithms that boost audience engagement, and livestreaming. Key challenges include authenticity, misinformation, the need for media literacy, and improving algorithm transparency.',
        bilingualMiniTranscript: [
          {
            en: 'TikTok helps companies reach their intended demographic through influencer marketing, with over 90 million monthly active US users. Snapchat makes messages available for only a short time and offers ad-supported content to 280 million daily users. Instagram organizes posts with hashtags and has 500 million daily users.',
            vi: 'TikTok giúp doanh nghiệp tiếp cận nhóm nhân khẩu học mục tiêu qua tiếp thị người ảnh hưởng, với hơn 90 triệu người dùng tháng tại Mỹ. Snapchat chỉ hiển thị tin nhắn trong thời gian ngắn và có nội dung hỗ trợ quảng cáo với 280 triệu người dùng ngày. Instagram phân loại bài bằng hashtags với 500 triệu người dùng mỗi ngày.',
          },
          {
            en: 'New digital media technologies drive audience engagement, but AI-edited content challenges authenticity and spreads misinformation, requiring strong media literacy and recommendation system transparency.',
            vi: 'Công nghệ truyền thông số mới thúc đẩy tương tác khán giả, nhưng nội dung chỉnh sửa bởi AI đặt ra thách thức về tính xác thực và tin giả, đòi hỏi năng lực hiểu biết truyền thông (media literacy) và sự minh bạch của hệ thống gợi ý.',
          },
        ],
        sections: [
          {
            heading: 'LMS Gap-Fill (NO MORE THAN TWO WORDS)',
            headingVi: 'Luyện quy tắc tối đa 2 từ trên LMS',
            items: [
              {
                type: 'blank',
                blank: {
                  id: 't7-em-1',
                  number: 1,
                  beforeText:
                    'TikTok helps businesses rapidly reach their intended',
                  afterText: 'through influencer marketing.',
                  acceptedAnswers: ['demographic'],
                  displayAnswer: 'demographic',
                  explanationVi: 'intended demographic: nhóm nhân khẩu học mục tiêu (1 từ, hợp lệ ≤ 2 từ).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-em-2',
                  number: 2,
                  beforeText: 'As of July 2020, there were over',
                  afterText: 'monthly active TikTok users in the United States.',
                  acceptedAnswers: ['90 million'],
                  displayAnswer: '90 million',
                  explanationVi: '90 million (2 từ: số + đơn vị triệu, đúng quy tắc NO MORE THAN TWO WORDS).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-em-3',
                  number: 3,
                  beforeText:
                    'Snapchat is known for making pictures and messages available for only a',
                  afterText: '.',
                  acceptedAnswers: ['short time'],
                  displayAnswer: 'short time',
                  explanationVi: 'short time: khoảng thời gian ngắn (2 từ).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-em-4',
                  number: 4,
                  beforeText: 'Instagram allows users to access the platform globally, with',
                  afterText: 'users per day.',
                  acceptedAnswers: ['500 million'],
                  displayAnswer: '500 million',
                  explanationVi: '500 million daily users (2 từ).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-em-5',
                  number: 5,
                  beforeText:
                    'Social media algorithms study user interests to increase',
                  afterText: 'and keep users online longer.',
                  acceptedAnswers: ['audience engagement'],
                  displayAnswer: 'audience engagement',
                  explanationVi: 'audience engagement: mức độ tương tác của khán giả (2 từ — trích LMS Extra Practice).',
                },
              },
              {
                type: 'blank',
                blank: {
                  id: 't7-em-6',
                  number: 6,
                  beforeText:
                    'To use online media responsibly and spot misinformation, people need both digital literacy and',
                  afterText: '.',
                  acceptedAnswers: ['media literacy'],
                  displayAnswer: 'media literacy',
                  explanationVi: 'media literacy: năng lực hiểu biết truyền thông (2 từ — trích LMS Extra Practice).',
                },
              },
            ],
          },
        ],
      },
    ],
    dictationSentences: [
      {
        id: 't7-d1',
        order: 1,
        startSec: 29,
        endSec: 37,
        textEn:
          'A project management methodology is a set of principles that project managers and team leaders use to plan, execute, and manage a successful project.',
        translationVi:
          'Phương pháp luận quản lý dự án là tập hợp các nguyên tắc mà nhà quản lý dự án và trưởng nhóm sử dụng để lập kế hoạch, thực thi và điều hành dự án thành công.',
        hintKeywords: ['methodology', 'principles', 'execute'],
      },
      {
        id: 't7-d2',
        order: 2,
        startSec: 37,
        endSec: 45,
        textEn:
          'One of the most common is the Agile project management methodology, which focuses on flexibility and speed as its guiding principles.',
        translationVi:
          'Một trong những phương pháp phổ biến nhất là quản lý dự án Agile, tập trung vào tính linh hoạt và tốc độ làm nguyên tắc kim chỉ nam.',
        hintKeywords: ['Agile', 'flexibility', 'guiding principles'],
      },
      {
        id: 't7-d3',
        order: 3,
        startSec: 61,
        endSec: 66,
        textEn:
          'Firstly, Agile is an iterative approach that delivers a product in increments.',
        translationVi:
          'Thứ nhất, Agile là phương pháp tiếp cận lặp (iterative) giúp bàn giao sản phẩm theo từng phần tăng trưởng (increments).',
        hintKeywords: ['iterative', 'increments'],
      },
      {
        id: 't7-d4',
        order: 4,
        startSec: 94,
        endSec: 101,
        textEn:
          'Lean was originally developed by Toyota for auto manufacturing, and it aims to maximize quality and efficiency.',
        translationVi:
          'Lean ban đầu được phát triển bởi Toyota cho ngành sản xuất ô tô, hướng tới tối đa hóa chất lượng và hiệu suất.',
        hintKeywords: ['originally', 'Toyota', 'maximize', 'efficiency'],
      },
      {
        id: 't7-d5',
        order: 5,
        startSec: 136,
        endSec: 143,
        textEn:
          'It divides projects into linear and sequential stages, the converse of the segmented and simultaneous approach of Agile.',
        translationVi:
          'Nó chia dự án thành các giai đoạn tuyến tính và tuần tự, trái ngược với cách tiếp cận phân đoạn và đồng thời của Agile.',
        hintKeywords: ['linear', 'sequential', 'converse', 'simultaneous'],
      },
      {
        id: 't7-d6',
        order: 6,
        startSec: 153,
        endSec: 160,
        textEn:
          'In a word, the best project management methodologies help you complete a project on time and under budget while exceeding quality standards.',
        translationVi:
          'Tóm lại, những phương pháp quản lý dự án tốt nhất giúp bạn hoàn thành dự án đúng hạn, dưới mức ngân sách mà vẫn vượt chuẩn chất lượng.',
        hintKeywords: ['under budget', 'exceeding', 'quality standards'],
      },
    ],
    mcqs: [
      {
        id: 't7-mcq-1',
        question: 'Which methodology was originally created for the car (auto) manufacturing industry?',
        questionVi: 'Phương pháp nào ban đầu được tạo ra cho ngành công nghiệp sản xuất ô tô?',
        options: [
          { label: 'A', text: 'Agile' },
          { label: 'B', text: 'Scrum' },
          { label: 'C', text: 'Lean' },
          { label: 'D', text: 'Kanban' },
          { label: 'E', text: 'Waterfall' },
        ],
        correctIndex: 2,
        explanationVi:
          'Lean ban đầu được Toyota phát triển cho ngành sản xuất ô tô (auto manufacturing) nhằm tối đa hóa chất lượng, hiệu suất và giảm lãng phí.',
        evidenceQuote: 'Lean was originally developed by Toyota for auto manufacturing',
      },
      {
        id: 't7-mcq-2',
        question: 'Which framework uses a board split into categories such as to-do, in progress, and completed work?',
        questionVi: 'Khung làm việc nào sử dụng bảng chia thành các cột To-do, In progress và Completed work?',
        options: [
          { label: 'A', text: 'Agile' },
          { label: 'B', text: 'Scrum' },
          { label: 'C', text: 'Lean' },
          { label: 'D', text: 'Kanban' },
          { label: 'E', text: 'Waterfall' },
        ],
        correctIndex: 3,
        explanationVi:
          'Kanban được xây dựng trên một bảng trực quan chia thành các mục: To-do, In progress và Completed work.',
        evidenceQuote:
          'Kanban ... is built on a board split into categories of to-do, in progress, and completed work.',
      },
      {
        id: 't7-mcq-3',
        question: 'Which framework divides complex software development work into two-week sprints?',
        questionVi: 'Khung làm việc nào chia công việc phát triển phần mềm phức tạp thành các chu kỳ Sprint 2 tuần?',
        options: [
          { label: 'A', text: 'Agile' },
          { label: 'B', text: 'Scrum' },
          { label: 'C', text: 'Lean' },
          { label: 'D', text: 'Kanban' },
          { label: 'E', text: 'Waterfall' },
        ],
        correctIndex: 1,
        explanationVi:
          'Trong Scrum, các nhóm sử dụng các chu kỳ làm việc kéo dài 2 tuần gọi là two-week sprints.',
        evidenceQuote: 'Scrum ... Teams use two-week sprints, planned, executed, and reviewed',
      },
      {
        id: 't7-mcq-4',
        question: 'What is said about Agile project management?',
        questionVi: 'Nhận định nào đúng về quản lý dự án Agile?',
        options: [
          { label: 'A', text: 'It avoids reviewing work until the final stage' },
          { label: 'B', text: 'It uses a single fixed plan from start to finish' },
          { label: 'C', text: 'It improves the product through repeated review and adjustment' },
          { label: 'D', text: 'It does not allow changes during development' },
        ],
        correctIndex: 2,
        explanationVi:
          'Agile là phương pháp lặp (iterative), sửa lỗi và cải tiến sản phẩm liên tục thông qua việc hoàn thành từng phân đoạn, rà soát và phản biện.',
        evidenceQuote:
          'correct mistakes and make necessary improvements in the process by completing segments, reviewing, critiquing',
      },
      {
        id: 't7-mcq-5',
        question: 'According to the speaker, what is true about the Waterfall methodology?',
        questionVi: 'Theo diễn giả, điều nào sau đây đúng về phương pháp Waterfall?',
        options: [
          { label: 'A', text: 'It organizes projects according to the constraints of time, cost, and scope' },
          { label: 'B', text: 'It is identical to Agile in its simultaneous structure' },
          { label: 'C', text: 'It requires a separate external framework to operate' },
          { label: 'D', text: 'It avoids sequential linear stages' },
        ],
        correctIndex: 0,
        explanationVi:
          'Waterfall chia dự án thành các giai đoạn tuyến tính tuần tự và được tổ chức dựa trên 3 ràng buộc: thời gian (time), chi phí (cost) và phạm vi (scope).',
        evidenceQuote:
          'This methodology is organized by the constraints of time, cost, and scope',
      },
      {
        id: 't7-mcq-6',
        question: 'What is the main benefit of strong project management methodologies?',
        questionVi: 'Lợi ích chính của các phương pháp quản lý dự án hiệu quả là gì?',
        options: [
          {
            label: 'A',
            text: 'They help teams complete projects on time, under budget, and exceeding quality standards',
          },
          { label: 'B', text: 'They remove the need for project managers' },
          { label: 'C', text: 'They guarantee unlimited project budgets' },
          { label: 'D', text: 'They eliminate all software bugs without testing' },
        ],
        correctIndex: 0,
        explanationVi:
          'Phương pháp quản lý dự án tốt giúp hoàn thành dự án đúng hạn (on time), dưới ngân sách (under budget) và vượt tiêu chuẩn chất lượng.',
        evidenceQuote:
          'complete a project on time and under budget while exceeding quality standards.',
      },
    ],
    transcript: [
      {
        id: 't7-p1',
        speaker: 'Narrator',
        timestampSec: 0,
        en: 'Track 7: IT Project Management Tools and Methodologies. What are IT project management tools? IT project managers use various tools such as IT project management software with timelines and Kanban boards to control workflow, Gantt charts to show completed activities, data-rich reporting features, and data analysis dashboards and visualizations. Powerful software programs enable collaboration across companies and even across time zones.',
        vi: 'Track 7: Công cụ và Phương pháp luận Quản lý dự án CNTT. Các nhà quản lý dự án CNTT sử dụng nhiều công cụ như phần mềm quản lý có lịch trình (timelines) và bảng Kanban để kiểm soát luồng công việc, biểu đồ Gantt để hiển thị các hoạt động đã hoàn thành, tính năng báo cáo giàu dữ liệu cùng bảng điều khiển phân tích trực quan, hỗ trợ cộng tác xuyên công ty và múi giờ.',
        answerKeywords: ['workflow', 'activities', 'Gantt charts'],
      },
      {
        id: 't7-p2',
        speaker: 'Narrator',
        timestampSec: 26,
        en: 'What are project management methodologies? A project management methodology is a set of principles that project managers and team leaders use to plan, execute, and manage a successful project. One of the most common is the Agile project management methodology, which focuses on flexibility and speed as its guiding principles. Project management methodologies often have an associated framework that gives project managers processes, procedures, and tools based on the principles.',
        vi: 'Phương pháp luận quản lý dự án là gì? Đó là tập hợp các nguyên tắc mà nhà quản lý dự án và trưởng nhóm dùng để lập kế hoạch, thực thi và điều hành dự án thành công. Phổ biến hàng đầu là phương pháp Agile, lấy tính linh hoạt và tốc độ làm nguyên tắc dẫn dắt. Các phương pháp luận thường đi kèm một khung làm việc (framework) cung cấp quy trình và công cụ cụ thể.',
        answerKeywords: ['principles', 'flexibility', 'speed'],
      },
      {
        id: 't7-p3',
        speaker: 'Narrator',
        timestampSec: 61,
        en: 'Firstly, Agile is an iterative approach that delivers a product in increments. The goal is to correct mistakes and make necessary improvements in the process by completing segments, reviewing, critiquing, and gaining insights as it moves along. Secondly, Scrum, a framework based on Agile methodology, is used primarily in complex knowledge work such as software development. Teams use two-week sprints, planned, executed, and reviewed only at the end of the two-week period. Contributors manage the work individually and collectively.',
        vi: 'Thứ nhất, Agile là cách tiếp cận lặp (iterative), bàn giao sản phẩm theo từng phần tăng trưởng nhằm kịp thời sửa lỗi và cải tiến qua việc hoàn thành từng phân đoạn, rà soát, phản biện và đúc kết bài học. Thứ hai, Scrum — khung làm việc dựa trên Agile dùng chủ yếu trong phát triển phần mềm phức tạp — sử dụng các chu kỳ Sprint kéo dài 2 tuần được lập kế hoạch, thực thi và đánh giá vào cuối chu kỳ.',
        answerKeywords: ['iterative', 'reviewing', 'Scrum', 'two-week sprints'],
      },
      {
        id: 't7-p4',
        speaker: 'Narrator',
        timestampSec: 92,
        en: 'Thirdly, Lean project management. Lean was originally developed by Toyota for auto manufacturing, and it aims to maximize quality and efficiency. Every component, including employees and processes, is optimized for efficiency and minimal waste of resources to produce a deliverable with maximum quality and customer value. What’s next? Kanban, a framework based on the Lean project management methodology, focuses on process improvements and is built on a board split into categories of to-do, in progress, and completed work. Project teams can add more categories at the outset to visualize their parts in the process better.',
        vi: 'Thứ ba là quản lý dự án Tinh gọn (Lean), ban đầu do Toyota phát triển cho ngành sản xuất ô tô nhằm tối đa hóa chất lượng, hiệu suất và giảm tối thiểu lãng phí nguồn lực để tạo ra giá trị cao nhất cho khách hàng. Tiếp theo là Kanban — khung làm việc dựa trên Lean tập trung cải tiến quy trình và sử dụng bảng chia thành các cột: Cần làm (To-do), Đang làm (In progress) và Đã hoàn thành (Completed work).',
        answerKeywords: ['Lean', 'auto manufacturing', 'Kanban', 'to-do, in progress, and completed work'],
      },
      {
        id: 't7-p5',
        speaker: 'Narrator',
        timestampSec: 128,
        en: 'And what is more, Waterfall project management methodology includes all the principles, processes, and tools without a separate framework. It divides projects into linear and sequential stages, the converse of the segmented and simultaneous approach of Agile. This methodology is organized by the constraints of time, cost, and scope, in which an adjustment to one variable forces adjustments in at least one of the other two. In a word, the best project management methodologies help you complete a project on time and under budget while exceeding quality standards.',
        vi: 'Ngoài ra, phương pháp luận Waterfall bao gồm đầy đủ nguyên tắc, quy trình và công cụ mà không cần khung tách rời. Nó chia dự án thành các giai đoạn tuyến tính và tuần tự — trái ngược với cách tiếp cận phân đoạn đồng thời của Agile — và được tổ chức theo ba ràng buộc: thời gian (time), chi phí (cost) và phạm vi (scope). Tóm lại, phương pháp quản lý dự án tốt nhất giúp hoàn thành dự án đúng hạn, dưới ngân sách và vượt chuẩn chất lượng.',
        answerKeywords: ['Waterfall', 'time, cost, and scope', 'on time and under budget'],
      },
    ],
  },
];
