import { ExamSubject } from '../utils/examRules';

export interface ExamTopic {
  id: number;
  subject: ExamSubject;
  title: string;
  question: string;
  bullets: string[];
  tipsVietnamese: string;
}

export const EXAM_TOPICS: Record<ExamSubject, ExamTopic[]> = {
  TIENG_ANH: [
    {
      id: 1,
      subject: 'TIENG_ANH',
      title: 'Topic 01: Artificial Intelligence in Modern Education',
      question: 'Some people argue that Artificial Intelligence (AI) will eventually replace human teachers, while others believe that the personal interaction between teachers and students is irreplaceable. Discuss both views and give your opinion.',
      bullets: [
        'How AI assists personalized learning and instant assessment',
        'The irreplaceable role of emotional support, ethics, and moral guidance from human teachers',
        'The ideal model of AI-empowered teaching and learning in future classrooms'
      ],
      tipsVietnamese: 'Nhắc học sinh: Đọc rõ "This is Candidate [SBD], presenting Topic 01: Artificial Intelligence in Modern Education...". Cân bằng 2 quan điểm trước khi đưa ra lập trường cá nhân.'
    },
    {
      id: 2,
      subject: 'TIENG_ANH',
      title: 'Topic 02: Cultural Preservation vs. Modern Urbanization',
      question: 'Rapid urbanization often leads to the demolition of historic buildings and loss of local cultural traditions in favor of modern infrastructure. To what extent should governments prioritize cultural heritage over economic development?',
      bullets: [
        'The historical and national identity value of preserving architectural heritage',
        'Economic demands for modern housing, transit, and commercial spaces',
        'Sustainable solutions: Adaptive reuse and cultural tourism integration'
      ],
      tipsVietnamese: 'Nêu ví dụ thực tế tại Việt Nam (Phố cổ Hà Nội, Hội An, hoặc bảo tồn di sản Huế).'
    },
    {
      id: 3,
      subject: 'TIENG_ANH',
      title: 'Topic 03: The "Brain Drain" Phenomenon and National Development',
      question: 'Many talented students and researchers from developing countries choose to study and work abroad permanently. Discuss the causes of this "brain drain" and suggest practical measures governments can take to attract and retain high-caliber talent.',
      bullets: [
        'Push factors (limited research facilities, income disparity) and pull factors (career prospects, modern laboratories)',
        'Impacts on domestic innovation and socio-economic growth',
        'Policies: Competitive remuneration, research autonomy, and "brain circulation" networks'
      ],
      tipsVietnamese: 'Sử dụng từ vựng chuyên sâu: intellectual repatriation, research grant, innovation hub, diaspora contribution.'
    },
    {
      id: 4,
      subject: 'TIENG_ANH',
      title: 'Topic 04: Social Media, Algorithmic Echo Chambers, and Critical Thinking',
      question: 'Content algorithms on social platforms are designed to maximize engagement by showing users what they agree with, creating echo chambers. How does this affect critical thinking and democratic discourse among young citizens?',
      bullets: [
        'Cognitive bias reinforcement and polarization of public debates',
        'The erosion of media literacy and susceptibility to misinformation',
        'Educational strategies to cultivate independent critical analysis among high schoolers'
      ],
      tipsVietnamese: 'Đề số 4 trong mẫu công văn: phân tích sắc bén tác động của thuật toán và đề xuất giải pháp giáo dục.'
    },
    {
      id: 5,
      subject: 'TIENG_ANH',
      title: 'Topic 05: Environmental Sustainability and Youth Climate Activism',
      question: 'Young people around the world are taking a proactive stance against climate change. Do you think youth-led initiatives can create genuine systemic changes, or does real progress rely solely on corporate regulations and international treaties?',
      bullets: [
        'The moral and grass-roots momentum created by student-led movements',
        'The necessity of legal frameworks, carbon taxation, and corporate accountability',
        'Synthesizing bottom-up civic activism with top-down governmental enforcement'
      ],
      tipsVietnamese: 'Chú ý phát âm các thuật ngữ: systemic change, carbon footprint, sustainability, international treaties.'
    },
    {
      id: 6,
      subject: 'TIENG_ANH',
      title: 'Topic 06: Lifelong Learning in the Era of Automation',
      question: 'With automation transforming industries at an unprecedented pace, the concept of a "job for life" is obsolete. What skills and mindset must high school students cultivate to thrive in a dynamically changing global job market?',
      bullets: [
        'The shift from static knowledge acquisition to adaptive problem solving',
        'Interdisciplinary skills: Emotional intelligence, digital fluency, and continuous self-retooling',
        'The role of schools in fostering intellectual curiosity and resilience'
      ],
      tipsVietnamese: 'Liên kết thực tế giữa học sinh trường chuyên và định hướng nghề nghiệp tương lai.'
    },
    {
      id: 7,
      subject: 'TIENG_ANH',
      title: 'Topic 07: Tourism: Economic Prosperity vs. Overtourism',
      question: 'While tourism provides substantial economic revenues and employment, overtourism threatens fragile ecosystems and alters indigenous lifestyles. Evaluate strategies for sustainable tourism development.',
      bullets: [
        'Economic benefits for local communities and infrastructure improvement',
        'Environmental degradation, waste mismanagement, and commodification of authentic culture',
        'Smart regulation: Visitor quotas, eco-certification, and community-based eco-tourism'
      ],
      tipsVietnamese: 'Dẫn chứng các địa danh như Sa Pa, Phú Quốc, vịnh Hạ Long để bài nói sinh động và thuyết phục.'
    },
    {
      id: 8,
      subject: 'TIENG_ANH',
      title: 'Topic 08: Cashless Society and Digital Financial Inclusion',
      question: 'The transition towards a completely cashless economy brings undeniable convenience and financial transparency, but also poses risks concerning digital exclusion and cybersecurity. Discuss the advantages and drawbacks.',
      bullets: [
        'Efficiency, tax compliance, and modern fintech accessibility',
        'Vulnerability of elderly and rural populations lacking digital access',
        'Safeguarding user privacy, data sovereignty, and financial resilience'
      ],
      tipsVietnamese: 'Bố cục bài nói rõ ràng: Mở bài (Introduction) - 2 Thân bài (Pros & Cons) - Kết luận (Conclusion).'
    },
    {
      id: 9,
      subject: 'TIENG_ANH',
      title: 'Topic 09: Mental Health Awareness Among High School Students',
      question: 'Academic pressure and parental expectations often create substantial stress for gifted high school students. How can educational institutions and families collaborate to foster mental well-being alongside academic excellence?',
      bullets: [
        'Recognizing signs of academic burnout and peer anxiety',
        'Establishing confidential counseling services and destigmatizing mental health support',
        'Balancing competitive academic pursuits with recreational and holistic development'
      ],
      tipsVietnamese: 'Chủ đề gần gũi với học sinh giỏi, trình bày chân thành và có giải pháp thực tế.'
    },
    {
      id: 10,
      subject: 'TIENG_ANH',
      title: 'Topic 10: Preserving Indigenous Languages in a Globalized World',
      question: 'As global dominant languages like English and Chinese expand, many indigenous and minority languages face extinction. Should societies invest significant resources into preserving endangered languages?',
      bullets: [
        'Language as a unique repository of cultural philosophy and ancestral knowledge',
        'The practical perspective: Focus on widely spoken languages for economic mobility',
        'Preservation through digital archives, bilingual education, and community storytelling'
      ],
      tipsVietnamese: 'Nhắc lại mã đề số 10 khi mở đầu. Nhấn mạnh giá trị nhân văn và đa dạng văn hóa.'
    }
  ],
  TIENG_PHAP: [
    {
      id: 1,
      subject: 'TIENG_PHAP',
      title: 'Sujet 01: L\'intelligence artificielle et l\'avenir du travail',
      question: 'Pensez-vous que le développement rapide de l\'intelligence artificielle représente une menace pour l\'emploi ou plutôt une opportunité pour réinventer notre société ? Justifiez votre point de vue avec des exemples précis.',
      bullets: [
        'L\'automatisation des tâches répétitives et l\'émergence de nouveaux métiers',
        'Les risques d\'inégalités sociales et la nécessité impérieuse de formation continue',
        'La place primordiale de la créativité, de l\'esprit critique et de l\'éthique humaine'
      ],
      tipsVietnamese: 'Thí sinh bắt đầu: "Je m\'appelle [Nom], numéro de candidat [SBD], je présente le Sujet 01...". Phân tích hai mặt trước khi đưa ra quan điểm cá nhân.'
    },
    {
      id: 2,
      subject: 'TIENG_PHAP',
      title: 'Sujet 02: La sauvegarde du patrimoine culturel face à la mondialisation',
      question: 'Face à l\'uniformisation culturelle engendrée par la mondialisation, est-il essentiel que les jeunes générations consacrent du temps et de l\'énergie à la préservation des coutumes traditionnelles ?',
      bullets: [
        'L\'identité nationale et la transmission intergénérationnelle des valeurs ancestrales',
        'L\'ouverture sur le monde tout en préservant ses racines culturelles',
        'Le rôle de la numérisation et du tourisme culturel durable pour valoriser le patrimoine'
      ],
      tipsVietnamese: 'Nêu ví dụ thực tế tại Việt Nam: Phố cổ Hội An, Nhã nhạc cung đình Huế, ca trù.'
    },
    {
      id: 3,
      subject: 'TIENG_PHAP',
      title: 'Sujet 03: La protection de l\'environnement et l\'engagement des jeunes',
      question: 'La lutte contre le dérèglement climatique doit-elle reposer principalement sur les gestes individuels des citoyens ou sur des réglementations politiques et industrielles contraignantes ?',
      bullets: [
        'L\'importance des éco-gestes au quotidien (zéro déchet, mobilité douce, consommation responsable)',
        'La responsabilité majeure des entreprises polluantes et le rôle régulateur des États',
        'La synergie incontournable entre mobilisation citoyenne et volonté politique internationale'
      ],
      tipsVietnamese: 'Sử dụng các từ vựng học thuật: dérèglement climatique, transition écologique, empreinte carbone, mesures coercitives.'
    },
    {
      id: 4,
      subject: 'TIENG_PHAP',
      title: 'Sujet 04: Les réseaux sociaux et l\'esprit critique chez les jeunes',
      question: 'Les réseaux sociaux favorisent-ils l\'ouverture d\'esprit et l\'accès au savoir, ou renforcent-ils plutôt les bulles de filtres et la propagation de la désinformation chez les jeunes ?',
      bullets: [
        'L\'accès démocratisé à l\'information et les réseaux d\'entraide planétaire',
        'L\'enfermement algorithmique, la dépendance numérique et la désinformation',
        'L\'éducation aux médias et au numérique comme pilier d\'une citoyenneté éclairée'
      ],
      tipsVietnamese: 'Bố cục bài nói rõ ràng 3 phần: Introduction, Développement (2 arguments opposés), Conclusion.'
    },
    {
      id: 5,
      subject: 'TIENG_PHAP',
      title: 'Sujet 05: Le livre et la lecture à l\'ère du numérique',
      question: 'À une époque dominée par les écrans et les formats courts, la lecture d\'œuvres littéraires conserve-t-elle toute sa pertinence pour l\'épanouissement intellectuel des lycéens ?',
      bullets: [
        'La lecture approfondie comme vecteur de concentration, d\'imagination et de rigueur lexicale',
        'La concurrence des formats multimédias et la fragmentation de l\'attention',
        'La complémentarité entre le livre papier et les ressources numériques interactives'
      ],
      tipsVietnamese: 'Trình bày trôi chảy, sử dụng các cấu trúc câu phức và thể hiện quan điểm sâu sắc.'
    },
    {
      id: 6,
      subject: 'TIENG_PHAP',
      title: 'Sujet 06: Le tourisme durable face au surtourisme',
      question: 'Le tourisme de masse apporte d\'incontestables retombées économiques mais menace gravement les écosystèmes et l\'authenticité locale. Quelles stratégies adopter pour un tourisme responsable ?',
      bullets: [
        'Les bénéfices économiques locaux et les créations d\'emplois dans les régions touristiques',
        'La dégradation environnementale, la hausse du coût de la vie et la folklorisation de la culture',
        'Les solutions pérennes: quotas de visiteurs, écotourisme communautaire et sensibilisation des voyageurs'
      ],
      tipsVietnamese: 'Dẫn chứng các địa danh nổi tiếng: Baie d\'Halong, Sapa, Tràng An.'
    },
    {
      id: 7,
      subject: 'TIENG_PHAP',
      title: 'Sujet 07: L\'apprentissage continu dans un monde en mutation',
      question: 'Dans un contexte d\'évolution technologique fulgurante, la notion d\'un « métier pour la vie » a pratiquement disparu. Quelles compétences fondamentales les jeunes doivent-ils cultiver aujourd\'hui ?',
      bullets: [
        'Le passage de l\'accumulation de savoirs statiques à la capacité d\'apprendre à apprendre',
        'Les compétences transversales: adaptabilité, intelligence émotionnelle et collaboration interculturelle',
        'Le rôle fondamental de l\'école dans l\'éveil de la curiosité et de la résilience'
      ],
      tipsVietnamese: 'Nhấn mạnh soft skills (compétences douces) và khả năng thích ứng linh hoạt.'
    },
    {
      id: 8,
      subject: 'TIENG_PHAP',
      title: 'Sujet 08: La santé mentale des adolescents et la pression scolaire',
      question: 'La pression des examens et les attentes familiales génèrent souvent un stress considérable chez les élèves des filières d\'excellence. Comment concilier ambition scolaire et équilibre psychologique ?',
      bullets: [
        'Les manifestations de l\'anxiété de performance et du syndrome d\'épuisement scolaire (burnout)',
        'La mise en place de structures d\'écoute bienveillantes au sein des établissements',
        'L\'importance d\'une vision globale de la réussite incluant le bien-être personnel et les activités extrascolaires'
      ],
      tipsVietnamese: 'Chủ đề tâm lý học đường, thể hiện sự thấu hiểu và các giải pháp cân bằng đời sống.'
    },
    {
      id: 9,
      subject: 'TIENG_PHAP',
      title: 'Sujet 09: La fuite des cerveaux et l\'engagement pour le pays d\'origine',
      question: 'De nombreux étudiants brillants choisissent de s\'installer à l\'étranger après leurs études. Comment les pays d\'origine peuvent-ils inciter ces talents à contribuer au développement national ?',
      bullets: [
        'Les facteurs d\'attraction des pays développés (conditions de recherche, rémunération, carrières)',
        'Les conséquences sur l\'innovation et l\'économie des pays d\'origine',
        'Les politiques novatrices: création de pôles d\'excellence, réseaux de diaspora et circulation des cerveaux'
      ],
      tipsVietnamese: 'Sử dụng thuật ngữ chuyên sâu: fuite des cerveaux, diaspora, transfert de compétences.'
    },
    {
      id: 10,
      subject: 'TIENG_PHAP',
      title: 'Sujet 10: La Francophonie et le plurilinguisme dans un monde globalisé',
      question: 'Quelle est la valeur de l\'apprentissage de la langue française et de l\'adhésion aux valeurs de la Francophonie pour la jeunesse vietnamienne d\'aujourd\'hui ?',
      bullets: [
        'Le français comme langue diplomatique, culturelle, scientifique et de coopération internationale',
        'L\'ouverture sur un espace pluriculturel riche de plus de 300 millions de locuteurs',
        'La diversité linguistique comme rempart contre la pensée unique et atout d\'insertion professionnelle'
      ],
      tipsVietnamese: 'Đề số 10 rất đặc sắc cho môn Tiếng Pháp. Nêu bật vị thế của Việt Nam trong Cộng đồng Pháp ngữ (OIF).'
    }
  ],
  TIENG_TRUNG: [
    {
      id: 1,
      subject: 'TIENG_TRUNG',
      title: '试题一：人工智能对现代教育的影响',
      question: '有人认为人工智能将彻底改变传统教育模式，甚至取代教师的角色；也有人认为教师的人文关怀是不可替代的。请结合实际谈谈你的看法。',
      bullets: [
        '人工智能在个性化学习与辅助教学方面的优势',
        '教师在思想道德引导与情感交流中不可替代的地位',
        '未来教育中“人机协作”的理想模式'
      ],
      tipsVietnamese: 'Thí sinh đọc số báo danh, mã đề bằng tiếng Trung: "尊敬的评委老师好，我是考生..., 今天我的口语题目是第1题..."'
    },
    {
      id: 2,
      subject: 'TIENG_TRUNG',
      title: '试题二：传统文化的传承与创新',
      question: '在快节奏的现代生活中，青年一代应该如何正确处理继承传统文化与推动时代创新之间的关系？',
      bullets: [
        '传统文化是民族精神的根基与源泉',
        '借助数字化手段与现代审美赋能传统文化',
        '青年人在文化自信与文明交流中的担当'
      ],
      tipsVietnamese: 'Chuẩn bị luận điểm rõ ràng, phát âm chuẩn xác, ngắt nghỉ tự nhiên.'
    },
    {
      id: 3,
      subject: 'TIENG_TRUNG',
      title: '试题三：绿色低碳生活与青年担当',
      question: '环境保护与可持续发展已成为全球共识。作为高中生，你认为我们可以从哪些小事做起，践行绿色低碳的生活方式？',
      bullets: [
        '日常节约资源与垃圾分类的具体行动',
        '倡导绿色出行与绿色消费理念',
        '带动家庭与社区共同参与生态环保'
      ],
      tipsVietnamese: 'Sử dụng các cấu ngữ phong phú: 首先，其次，总而言之，不可否认的是...'
    }
  ],
  TIENG_NGA: [
    {
      id: 1,
      subject: 'TIENG_NGA',
      title: 'Тема 01: Роль чтения книг в эпоху цифровых технологий',
      question: 'В современный век интернета и социальных сетей многие молодые люди читают меньше художественной литературы. Согласны ли вы с тем, что книга остается важнейшим источником духовного развития личности?',
      bullets: [
        'Значение чтения для развития критического мышления и богатого словарного запаса',
        'Конкуренция между электронными гаджетами и традиционной книгой',
        'Как привить любовь к чтению молодому поколению'
      ],
      tipsVietnamese: 'Thí sinh đọc rõ số báo danh và tên đề thi bằng tiếng Nga khi bắt đầu phần thu âm.'
    },
    {
      id: 2,
      subject: 'TIENG_NGA',
      title: 'Тема 02: Профессия будущего и выбор жизненного пути',
      question: 'С какими вызовами сталкиваются сегодняшние старшеклассники при выборе будущей профессии в быстро меняющемся мире?',
      bullets: [
        'Исчезновение старых профессий и появление новых областей',
        'Важность постоянного самообразования и гибких навыков (soft skills)',
        'Баланс между личными интересами и требованиями рынка труда'
      ],
      tipsVietnamese: 'Trình bày trôi chảy, sử dụng các cấu trúc liên kết logic trong tiếng Nga.'
    }
  ]
};

export function getStoredTopics(subject: ExamSubject = 'TIENG_PHAP'): ExamTopic[] {
  try {
    const key = `hsg_custom_topics_${subject}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Failed to load custom topics', e);
  }
  return EXAM_TOPICS[subject] || EXAM_TOPICS.TIENG_PHAP;
}

export function saveStoredTopics(subject: ExamSubject, topics: ExamTopic[]): void {
  try {
    const key = `hsg_custom_topics_${subject}`;
    localStorage.setItem(key, JSON.stringify(topics));
  } catch (e) {
    console.warn('Failed to save custom topics', e);
  }
}

export function resetStoredTopics(subject: ExamSubject = 'TIENG_PHAP'): ExamTopic[] {
  try {
    const key = `hsg_custom_topics_${subject}`;
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('Failed to reset custom topics', e);
  }
  return EXAM_TOPICS[subject] || EXAM_TOPICS.TIENG_PHAP;
}
