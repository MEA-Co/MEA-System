import type { ClusterId, Source } from './types';

/**
 * 출처는 docs/weekly-feb-w1-mentor-extract.md의 마스킹 기준을 따른다.
 * 화면 배지는 `소속 학과 · 성*끝 멘토`로 간결하게 표기하고,
 * (추정)·(학교 확인 필요) 여부는 status('school_tbd')로만 보관한다.
 */
export const DRAFT_SOURCE: Source = {
  label: 'MEA 초안 · 멘토 보강 예정',
  status: 'draft',
};

const mentor = (label: string, status: Source['status'] = 'verified') => ({
  label: `${label} 멘토`,
  status,
});

export const SOURCES = {
  aesthetics: mentor('서울대 미학과 · 최*인'),
  french: mentor('서울대 불어불문학과 · 안*영'),
  philosophy: mentor('철학과 · 신*', 'school_tbd'),
  freeMajorLaw: mentor('고려대 자유전공학부 · 양*서'),
  consumer: mentor('서울대 소비자학과 · 강*현', 'school_tbd'),
  psychology: mentor('심리학과 · 이*솔', 'school_tbd'),
  business1: mentor('고려대 경영학과 · 김*서'),
  business2: mentor('고려대 경영학과 · 정*우', 'school_tbd'),
  freeMajorBiz: mentor('고려대 자유전공학부(경영) · 정*빈'),
  computing: mentor('연세대 첨단컴퓨팅학부 · 이*석', 'school_tbd'),
  industrial: mentor('산업공학 · 박*선', 'school_tbd'),
  civil: mentor('고려대 건축사회환경공학부 · 유*훈'),
  lifeSci: mentor('고려대 생명과학부 · 배*석'),
  biotechHong: mentor('연세대 생명공학과 · 홍*'),
  biotechHan: mentor('연세대 생명공학과 · 한*담'),
  biotechKu: mentor('고려대 생명공학부 · 임*민'),
  bme: mentor('고려대 바이오의공학부 · 엄*준'),
  medicineHwang: mentor('의예과 · 황*재', 'school_tbd'),
  pharmacy: mentor('서울대 약학계열 · 이*린'),
  medicineJo: mentor('서울대 의예과 · 조*준'),
} satisfies Record<string, Source>;

export type ProblemCard = {
  id: string;
  clusterId: ClusterId;
  title: string;
  description: string;
  source: Source;
};

/** 3.1 선배 문제 카드 21장 (7개 학과군 × 3장) */
export const CARDS: ProblemCard[] = [
  {
    id: 'C01',
    clusterId: 1,
    title: "AI가 그린 그림도 '예술작품'일까?",
    description:
      '생성형 AI 결과물의 예술성부터 대중문화·팬덤의 미적 경험까지, "아름다움이란 무엇인가"를 나만의 이론으로 세우는 질문',
    source: SOURCES.aesthetics,
  },
  {
    id: 'C02',
    clusterId: 1,
    title: 'AI 번역 시대에 어문학과는 왜 필요할까?',
    description:
      '단순 번역은 AI가 해도, 은유·문화적 맥락을 읽는 고급 문해력과 텍스트 빅데이터(디지털 인문학)의 가치는 더 커지고 있어요',
    source: SOURCES.french,
  },
  {
    id: 'C03',
    clusterId: 1,
    title: 'AI에게도 윤리적 지위를 줘야 할까?',
    description:
      "이민자·소수자 같은 '타자'의 윤리부터 AI 윤리까지, 당연해 보이는 개념을 철학 고전과 엄밀한 논증으로 다시 묻는 질문",
    source: SOURCES.philosophy,
  },
  {
    id: 'C04',
    clusterId: 2,
    title: '같은 제도가 왜 누구에겐 도움이고 누구에겐 불편일까?',
    description:
      '무전공 입학 확대, 촉법소년 연령 논란처럼 사실과 가치 판단이 부딪히는 사회 문제를 제도와 정책으로 풀어내는 질문',
    source: SOURCES.freeMajorLaw,
  },
  {
    id: 'C05',
    clusterId: 2,
    title: '우리는 왜 1+1에 끌리고 구독 해지는 어려울까?',
    description:
      '다크패턴, 구독 자동결제, AI 추천 편향, 그린워싱 속에서 소비자의 선택을 방해하는 구조를 찾아 바꾸는 질문',
    source: SOURCES.consumer,
  },
  {
    id: 'C06',
    clusterId: 2,
    title: '숏폼 비교 심리와 AI 챗봇 의존, 왜 생길까?',
    description:
      '사람들의 행동·감정·고립이 어떤 심리 원리와 뇌과학 메커니즘에서 나오는지 통계와 실험으로 밝혀내는 질문',
    source: SOURCES.psychology,
  },
  {
    id: 'C07',
    clusterId: 3,
    title: '최저임금을 올리면 알바 자리는 줄까, 늘까?',
    description:
      '고용 축소·가격 인상·키오스크 도입 중 실제로 무슨 일이 얼마나 일어나는지 데이터와 재무제표로 확인하는 질문',
    source: SOURCES.business1,
  },
  {
    id: 'C08',
    clusterId: 3,
    title: '배달 수수료가 오르면 결국 누가 부담할까?',
    description:
      "식당·손님·라이더 사이의 비용 전가와 '50% 할인'의 행동경제학을 데이터와 돈의 흐름으로 추적하는 질문",
    source: SOURCES.business2,
  },
  {
    id: 'C09',
    clusterId: 3,
    title: '왜 어떤 기업은 위기에서 크고 어떤 기업은 무너질까?',
    description:
      'ESG 공시, 글로벌 공급망 재편, 플랫폼 독과점 규제 속에서 기업의 생존 전략과 의사결정을 분석하는 질문',
    source: SOURCES.freeMajorBiz,
  },
  {
    id: 'C10',
    clusterId: 4,
    title: '새 규칙의 게임에서 조교 AI를 이기는 프로그램 짜기',
    description:
      '규칙이 바뀐 오목 게임에서 탐색·학습 알고리즘으로 나만의 에이전트를 만들어 리그전을 치르는 문제',
    source: SOURCES.computing,
  },
  {
    id: 'C11',
    clusterId: 4,
    title: '생성형 AI가 내놓은 답이 맞는지 어떻게 검증할까?',
    description:
      'AI 도구가 계속 바뀌는 시대에 수학·논리·컴퓨터 구조로 AI 에이전트의 오류를 잡아내고 안전한 시스템을 만드는 질문',
    source: SOURCES.computing,
  },
  {
    id: 'C12',
    clusterId: 4,
    title: '한정된 비용·시간 안에 가장 효율적인 시스템을 설계하려면?',
    description:
      '제약회사 재고·공급망 데이터 최적화, 설명 가능한 AI(XAI), 사람-로봇 협업 공정을 수학 모델로 푸는 질문',
    source: SOURCES.industrial,
  },
  {
    id: 'C13',
    clusterId: 5,
    title: '극한호우와 지하 굴착 속에서 다리·도시는 어떻게 버틸까?',
    description:
      '30년 넘은 노후 인프라 유지관리, 대심도 방재, 좁은 부지의 구조해석처럼 현실의 구조물을 숫자와 역학으로 지키는 질문',
    source: SOURCES.civil,
  },
  {
    id: 'C14',
    clusterId: 5,
    title: 'AI 반도체가 뜨거워지지 않고 더 빨라지려면?',
    description:
      '전력 소모와 발열의 물리적 한계를 넘는 차세대 반도체 소자·회로와 정밀 제어 시스템을 설계하는 질문',
    source: DRAFT_SOURCE,
  },
  {
    id: 'C15',
    clusterId: 5,
    title: '자율주행차와 휴머노이드 로봇이 안전하게 멈추려면?',
    description:
      '센서 인식·동역학·신소재 배터리를 결합해 극한 환경에서도 정밀하게 움직이는 기계·이동체를 구현하는 질문',
    source: DRAFT_SOURCE,
  },
  {
    id: 'C16',
    clusterId: 6,
    title: '암세포는 어떻게 죽음을 피하고, 암세포만 골라 없앨 수 있을까?',
    description:
      '고장 난 p53 유전자 표적부터 아기 한 명을 위한 맞춤형 유전자 편집 치료, 슈퍼박테리아 진화까지 파고드는 질문',
    source: SOURCES.lifeSci,
  },
  {
    id: 'C17',
    clusterId: 6,
    title: '실험실 바이오 기술을 실제 공장에서 대량 생산하려면?',
    description:
      '배양기 산소·pH 공정 설계와 세포 항체 생산량 해석을 결합해 신약·화이트 바이오 소재를 만들어 내는 질문',
    source: SOURCES.biotechHong,
  },
  {
    id: 'C18',
    clusterId: 6,
    title: 'AI로 단백질을 예측하고, 오가노이드로 동물실험을 대체할 수 있을까?',
    description:
      '같은 유전체를 가진 세포가 다르게 작동하는 원리부터 유전체 데이터 생존 분석, AI 신약 설계까지 탐구하는 질문',
    source: SOURCES.biotechHan,
  },
  {
    id: 'C19',
    clusterId: 7,
    title: '응급실의 한정된 의료 자원을 누구에게 먼저 쓸 것인가?',
    description:
      '증상과 검사 수치를 종합해 병을 감별하고, 긴박한 현장에서 생명을 살리는 의학적 추론과 의사소통의 질문',
    source: SOURCES.medicineHwang,
  },
  {
    id: 'C20',
    clusterId: 7,
    title: '같은 약인데 왜 환자마다 효과와 부작용이 다를까?',
    description:
      '약물동태학(반감기·청소율) 모델과 ADC 표적항암제, 환자 맞춤형 투약 설계로 약의 안전성과 효과를 높이는 질문',
    source: SOURCES.pharmacy,
  },
  {
    id: 'C21',
    clusterId: 7,
    title: "연명 치료와 AI 수술 로봇 시대, '좋은 의료'란 무엇일까?",
    description:
      '죽음에 저항하는 의학 기술과 환자를 한 명의 인간으로 존중하는 생명윤리 사이에서 기준을 세우는 질문',
    source: SOURCES.medicineJo,
  },
];

/** 계열 편향을 막기 위한 고정 셔플 순서 (인접 카드의 학과군이 겹치지 않음) */
export const CARD_ORDER = [
  'C05', 'C13', 'C01', 'C19', 'C10', 'C07', 'C16',
  'C03', 'C14', 'C08', 'C20', 'C11', 'C04', 'C17',
  'C02', 'C21', 'C09', 'C15', 'C12', 'C06', 'C18',
]; // prettier-ignore

const CARD_MAP = new Map(CARDS.map((card) => [card.id, card]));

export function findCard(id: string | null | undefined) {
  return id ? (CARD_MAP.get(id) ?? null) : null;
}

export const ORDERED_CARDS = CARD_ORDER.map((id) => CARD_MAP.get(id)!);

export type Misconception = {
  id: string;
  clusterId: ClusterId;
  /** 7번 의약·보건 2단 구분 */
  tier?: 'medical' | 'nursing';
  myth: string | null;
  truth: string;
  sources: Source[];
};

/** 3.2 상위 학과군 '오해와 진실' 현실 검증 카드 */
export const MISCONCEPTIONS: Misconception[] = [
  {
    id: 'M1a',
    clusterId: 1,
    myth: '철학은 삶의 의미·행복을 찾는 감성적 공부다',
    truth:
      '전문 학문으로서 철학은 논증의 엄밀성을 파고듭니다. 막연한 기대로 오면 실망할 수 있어요.',
    sources: [SOURCES.philosophy],
  },
  {
    id: 'M1b',
    clusterId: 1,
    myth: '어문과는 외국어 회화만 배운다',
    truth:
      '문학·철학·문화 비중이 크고 원서 분석이라 언어 실력과 문학 해석을 동시에 요구해요.',
    sources: [SOURCES.french],
  },
  {
    id: 'M2a',
    clusterId: 2,
    myth: '심리학과는 성격 테스트나 흥미로운 심리 효과를 배운다',
    truth:
      '통계 분석 가설 검증과 뇌과학이 중심이라, 수학·과학과 완전히 이별하고 싶다면 힘들어요.',
    sources: [SOURCES.psychology],
  },
  {
    id: 'M2b',
    clusterId: 2,
    myth: '자유전공학부는 전공 결정을 편하게 미루는 곳이다',
    truth:
      '1학년부터 민법·형법·경제원론이 필수이고 2전공을 스스로 설계해야 하는 곳이에요.',
    sources: [SOURCES.freeMajorLaw],
  },
  {
    id: 'M3a',
    clusterId: 3,
    myth: '경영학은 리더십·아이디어 학과라 수학이 없다',
    truth:
      '회계·경영통계·재무관리 계산이 필수입니다. 수학을 피하려는 이유만으로 오면 안 돼요.',
    sources: [SOURCES.business1],
  },
  {
    id: 'M3b',
    clusterId: 3,
    myth: '상경은 고난도 미적분을 완벽히 해야만 살아남는다',
    truth:
      '반만 맞아요. 마케팅·조직은 팀플 중심이고, 재무·금융을 고르면 수식과 통계가 본격화돼요.',
    sources: [SOURCES.business2],
  },
  {
    id: 'M4a',
    clusterId: 4,
    myth: '입학 전에 코딩을 아주 잘해야 한다',
    truth:
      '저도 대학 와서 코딩을 처음 배웠어요. AI 시대엔 코딩보다 수학·논리로 결과를 검증하는 힘이 더 중요해요.',
    sources: [SOURCES.computing],
  },
  {
    id: 'M4b',
    clusterId: 4,
    myth: '산업공학은 모든 문제에 깔끔한 정답을 낸다',
    truth:
      '정답 없는 현실 문제가 많고 팀 프로젝트가 많으며, 미적분Ⅱ·기하 없이 대학 수학이 매우 어려워요.',
    sources: [SOURCES.industrial],
  },
  {
    id: 'M5a',
    clusterId: 5,
    myth: '건설·토목은 현장 노가다다',
    truth:
      '학부에선 역학·수학으로 구조물을 설계·해석하는 사무실 공학 공부가 대부분이고 계산량이 상당해요.',
    sources: [SOURCES.civil],
  },
  {
    id: 'M5b',
    clusterId: 5,
    myth: '로봇·반도체는 만들기 체험 위주다',
    truth:
      '실제 학부 1~2학년은 미적분·물리·회로·역학 수식 모델링이 뼈대입니다.',
    sources: [DRAFT_SOURCE],
  },
  {
    id: 'M6a',
    clusterId: 6,
    myth: '생명공학은 실험 위주고 수학·물리는 안 한다',
    truth:
      '대부분 순수 이론·방대한 영어 암기이며, 일반물리·화학·생명공학수학까지 피할 수 없어요.',
    sources: [SOURCES.biotechKu, SOURCES.biotechHong],
  },
  {
    id: 'M6b',
    clusterId: 6,
    myth: '바이오의공학은 생명과학이 중심이다',
    truth:
      '공부의 70% 이상이 공학수학·회로·프로그래밍이에요. 의학은 문제만 주고 푸는 도구는 공학입니다.',
    sources: [SOURCES.bme],
  },
  {
    id: 'M7a',
    clusterId: 7,
    tier: 'medical',
    myth: '의대에 가려면 대학에서도 수학이 중요하다',
    truth:
      '의대는 대학 오면 수학을 거의 안 쓰지만, 입시에서는 미적분Ⅱ·기하를 다 해야 뽑아주고 본과는 고교 전 과정을 2주 안에 배우는 수준의 방대한 암기를 감당해야 해요.',
    sources: [SOURCES.medicineHwang, SOURCES.medicineJo],
  },
  {
    id: 'M7b',
    clusterId: 7,
    tier: 'medical',
    myth: '약대를 나오면 대부분 동네 약국에서 일한다',
    truth:
      '약대도 지역약국 외 R&D·창업·로스쿨까지 다양하지만 약물동태학 수학과 고학년 암기량이 커요.',
    sources: [SOURCES.pharmacy],
  },
  {
    id: 'M7c',
    clusterId: 7,
    tier: 'nursing',
    myth: '간호·보건은 의대와 똑같은 과목 장벽이 있다',
    truth:
      '간호·물리치료·임상병리 등은 최상위 의약과 달리 문·이과 교차나 저강도 화생으로 접근 가능하지만, 실제 임상 실습·환자 돌봄·국가고시 준비 강도가 높아요.',
    sources: [DRAFT_SOURCE],
  },
];

export const MEDICAL_TIER_LABELS = {
  medical: '의·치·한·약·수',
  nursing: '간호·보건',
} as const;
