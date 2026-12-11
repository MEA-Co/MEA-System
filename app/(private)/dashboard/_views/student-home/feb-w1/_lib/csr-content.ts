import { DRAFT_SOURCE, SOURCES } from './cards';
import type {
  ClubPlan,
  ClusterId,
  ConfidenceType,
  Source,
  TrackId,
} from './types';

/**
 * CSR 리포트 정적 콘텐츠.
 * - 멘토 인용은 docs/weekly-feb-w1-mentor-extract.md 기반 마스킹 출처만 사용한다.
 * - SKY 학과·연구실 정보는 내부 초안이며 링크·교수명은 검증 전이다.
 */

// ---------------------------------------------------------------------------
// [2] SKY 학과 딥다이브
// ---------------------------------------------------------------------------

export type University = '서울대' | '고려대' | '연세대';

export const UNIVERSITY_HOME: Record<University, string> = {
  서울대: 'https://www.snu.ac.kr',
  고려대: 'https://www.korea.ac.kr',
  연세대: 'https://www.yonsei.ac.kr',
};

export type Lab = {
  id: string;
  name: string;
  summary: string;
  reason: string;
};

export type SkyDepartment = {
  university: University;
  department: string;
  fields: string[];
  courses: string[];
  courseSource: Source;
  labs: Lab[];
};

const lab = (
  id: string,
  name: string,
  summary: string,
  reason: string,
): Lab => ({ id, name: `${name} 연구실`, summary, reason });

export const SKY_DEEP_DIVE: Record<ClusterId, SkyDepartment[]> = {
  1: [
    {
      university: '서울대',
      department: '미학과',
      fields: ['예술철학', '대중문화·팬덤 미학', 'AI와 예술'],
      courses: ['미학원론', '근대미학', '동양미학'],
      courseSource: SOURCES.aesthetics,
      labs: [
        lab(
          'l1-snu-1',
          '현대미학·예술철학',
          '예술의 정의와 가치 판단 기준을 연구해요.',
          'AI 예술 논쟁을 이론으로 정리하고 싶다면',
        ),
        lab(
          'l1-snu-2',
          '동양미학·예술사',
          '동아시아 예술관과 미적 개념의 역사를 다뤄요.',
          '서양 중심 미학을 넘어 보고 싶다면',
        ),
        lab(
          'l1-snu-3',
          '매체미학·대중문화',
          '영화·웹툰·K-팝 같은 매체 경험을 미학으로 분석해요.',
          '팬덤·대중문화가 관심사라면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '철학과',
      fields: ['윤리학·응용윤리', '인식론·형이상학', '과학철학·심리철학'],
      courses: ['철학개론', '인식론', '윤리학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l1-ku-1',
          '응용윤리·AI 윤리',
          'AI·생명·환경 문제의 윤리 기준을 논증해요.',
          'AI의 윤리적 지위 같은 질문에 끌렸다면',
        ),
        lab(
          'l1-ku-2',
          '과학철학·심리철학',
          '과학 지식과 마음의 본성을 철학적으로 따져요.',
          '수학·과학도 좋아하는 인문 지망생이라면',
        ),
        lab(
          'l1-ku-3',
          '사회·정치철학',
          '정의·권리·공동체 개념을 현대 사회에 적용해요.',
          '사회 문제를 근본 개념부터 묻고 싶다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '국어국문학과',
      fields: ['국어학(언어 구조)', '현대문학 비평', '디지털 인문학'],
      courses: ['국어학개론', '현대소설론', '고전문학사'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l1-yu-1',
          '국어학·코퍼스언어학',
          '말뭉치 데이터로 한국어의 구조와 변화를 분석해요.',
          '언어를 데이터로 보고 싶다면',
        ),
        lab(
          'l1-yu-2',
          '현대문학·비평',
          '현대 소설·시를 사회·문화 맥락에서 해석해요.',
          '작품 속 은유와 맥락 읽기가 좋다면',
        ),
        lab(
          'l1-yu-3',
          '디지털 인문학',
          '텍스트 빅데이터로 문학·역사를 새롭게 읽어요.',
          '인문학과 데이터를 함께 다루고 싶다면',
        ),
      ],
    },
  ],
  2: [
    {
      university: '서울대',
      department: '정치외교학부',
      fields: ['비교정치·민주주의', '국제관계·안보', '정치 데이터 분석'],
      courses: ['정치학원론', '국제정치학개론', '정치학방법론'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l2-snu-1',
          '비교정치·제도',
          '국가별 제도 차이가 정책 결과를 어떻게 바꾸는지 비교해요.',
          '같은 제도가 왜 다르게 작동하는지 궁금했다면',
        ),
        lab(
          'l2-snu-2',
          '국제관계·안보',
          '공급망·안보 경쟁 같은 국제 질서를 분석해요.',
          '세계 뉴스의 구조를 이해하고 싶다면',
        ),
        lab(
          'l2-snu-3',
          '여론·정치행태',
          '설문·SNS 데이터로 유권자 행동을 분석해요.',
          '사람들의 선택을 데이터로 보고 싶다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '미디어학부',
      fields: ['저널리즘', '디지털 미디어·플랫폼', '미디어 효과·심리'],
      courses: ['미디어와 사회', '커뮤니케이션 이론', '미디어 데이터 분석'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l2-ku-1',
          '플랫폼·알고리즘 미디어',
          '추천 알고리즘이 정보 소비를 어떻게 바꾸는지 연구해요.',
          'AI 추천 편향 문제에 끌렸다면',
        ),
        lab(
          'l2-ku-2',
          '저널리즘·팩트체크',
          '허위정보 확산과 검증 방법을 다뤄요.',
          '사실과 가치 판단을 구분하는 일이 흥미롭다면',
        ),
        lab(
          'l2-ku-3',
          '미디어 심리',
          '숏폼·SNS 이용이 감정과 행동에 주는 영향을 분석해요.',
          '숏폼 비교 심리가 궁금했다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '심리학과',
      fields: ['인지·신경과학', '사회·성격심리', '임상·상담심리'],
      courses: ['심리학개론', '심리통계', '실험심리학'],
      courseSource: SOURCES.psychology,
      labs: [
        lab(
          'l2-yu-1',
          '인지신경과학',
          '뇌 영상 데이터로 기억·판단의 원리를 밝혀요.',
          '마음이 "어떻게 작동하는지" 궁금하다면',
        ),
        lab(
          'l2-yu-2',
          '사회심리',
          '비교·고립·집단 갈등의 심리 메커니즘을 실험으로 연구해요.',
          '사람들 사이의 갈등이 궁금하다면',
        ),
        lab(
          'l2-yu-3',
          '임상·디지털 정신건강',
          '청소년 정신건강과 AI 상담의 효과를 연구해요.',
          'AI 챗봇 의존 문제에 관심이 있다면',
        ),
      ],
    },
  ],
  3: [
    {
      university: '서울대',
      department: '경영대학',
      fields: ['재무·금융', '마케팅·소비자 행동', '경영과학·애널리틱스'],
      courses: ['회계원리', '재무관리', '마케팅관리'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l3-snu-1',
          '재무·투자',
          '기업가치 평가와 자본시장을 수리 모델로 분석해요.',
          '숫자로 기업을 읽고 싶다면',
        ),
        lab(
          'l3-snu-2',
          '마케팅·행동경제',
          '할인 표현·가격 전략이 선택을 바꾸는 원리를 실험해요.',
          "'50% 할인'의 비밀이 궁금했다면",
        ),
        lab(
          'l3-snu-3',
          '비즈니스 애널리틱스',
          '데이터·AI로 경영 의사결정을 최적화해요.',
          '경영과 데이터를 함께 다루고 싶다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '경영학과',
      fields: ['회계·공시', 'ESG·지속가능경영', '전략·조직'],
      courses: ['회계학원리', '경영통계', '재무관리'],
      courseSource: SOURCES.business1,
      labs: [
        lab(
          'l3-ku-1',
          '회계·공시',
          '연차보고서와 주석을 분석해 기업의 실제 상태를 판단해요.',
          '재무제표 속 단서 찾기가 흥미롭다면',
        ),
        lab(
          'l3-ku-2',
          'ESG·지속가능경영',
          'ESG 공시와 공급망 실사가 기업 전략에 주는 영향을 연구해요.',
          '위기 속 기업 생존 전략이 궁금했다면',
        ),
        lab(
          'l3-ku-3',
          '전략·플랫폼',
          '플랫폼 독과점과 기업 경쟁 전략을 분석해요.',
          '배달·플랫폼 수수료 문제에 끌렸다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '경제학부',
      fields: ['노동경제', '행동경제', '거시·금융경제'],
      courses: ['경제원론', '미시경제학', '계량경제학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l3-yu-1',
          '노동경제',
          '최저임금·고용 정책의 효과를 데이터로 측정해요.',
          '최저임금 카드에 끌렸다면',
        ),
        lab(
          'l3-yu-2',
          '행동경제',
          '실제 사람의 비합리적 선택을 실험·데이터로 분석해요.',
          '합리적 인간 가정이 의심스럽다면',
        ),
        lab(
          'l3-yu-3',
          '거시·금융경제',
          '금리·물가·환율이 경제 전체에 미치는 영향을 분석해요.',
          '뉴스 속 경제 지표가 궁금하다면',
        ),
      ],
    },
  ],
  4: [
    {
      university: '서울대',
      department: '컴퓨터공학부',
      fields: ['인공지능·기계학습', '컴퓨터 시스템', '소프트웨어 검증'],
      courses: ['이산수학', '자료구조', '알고리즘'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l4-snu-1',
          '기계학습',
          '데이터로 학습하는 AI 모델의 원리를 연구해요.',
          '게임 에이전트를 학습으로 강하게 만들고 싶다면',
        ),
        lab(
          'l4-snu-2',
          '소프트웨어 검증',
          '프로그램과 AI가 올바르게 동작하는지 수학적으로 증명해요.',
          'AI 답의 검증 문제에 끌렸다면',
        ),
        lab(
          'l4-snu-3',
          '컴퓨터 시스템',
          '하드웨어와 운영체제를 효율적으로 설계해요.',
          '컴퓨터가 실제로 도는 원리가 궁금하다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '컴퓨터학과',
      fields: ['AI·데이터', '보안', '휴먼-컴퓨터 상호작용'],
      courses: ['자료구조', '컴퓨터구조', '인공지능'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l4-ku-1',
          'AI 안전·신뢰성',
          'AI 에이전트의 오류와 위험을 찾아 줄이는 방법을 연구해요.',
          '안전한 AI 시스템에 관심이 있다면',
        ),
        lab(
          'l4-ku-2',
          '정보보안',
          '해킹·개인정보 유출을 막는 기술을 연구해요.',
          '시스템의 약점을 찾는 일이 흥미롭다면',
        ),
        lab(
          'l4-ku-3',
          'HCI·UX',
          '키오스크 디지털 소외처럼 사람과 기술의 접점을 개선해요.',
          '기술을 사람 중심으로 바꾸고 싶다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '첨단컴퓨팅학부',
      fields: ['AI 에이전트', '알고리즘·최적화', '데이터 사이언스'],
      courses: ['인공지능 프로젝트', '알고리즘', '확률과 통계(대학)'],
      courseSource: SOURCES.computing,
      labs: [
        lab(
          'l4-yu-1',
          '탐색·게임 AI',
          '탐색·강화학습으로 게임 전략을 학습하는 에이전트를 연구해요.',
          '오목 에이전트 리그전이 끌렸다면',
        ),
        lab(
          'l4-yu-2',
          '최적화·운영과학',
          '공급망·물류 문제를 수학 모델로 최적화해요.',
          '효율적인 시스템 설계가 궁금했다면',
        ),
        lab(
          'l4-yu-3',
          '데이터 마이닝',
          '대규모 데이터에서 패턴을 찾아 예측 모델을 만들어요.',
          '버스 혼잡도 예측 같은 문제가 재밌다면',
        ),
      ],
    },
  ],
  5: [
    {
      university: '서울대',
      department: '기계공학부',
      fields: ['로봇·제어', '열·에너지', '모빌리티'],
      courses: ['동역학', '열역학', '제어공학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l5-snu-1',
          '로봇·제어',
          '휴머노이드·자율주행의 정밀 제어를 연구해요.',
          '로봇이 안전하게 멈추는 법이 궁금했다면',
        ),
        lab(
          'l5-snu-2',
          '열·에너지 시스템',
          '반도체·배터리 발열을 줄이는 열 관리 기술을 연구해요.',
          'AI 반도체 발열 문제에 끌렸다면',
        ),
        lab(
          'l5-snu-3',
          '모빌리티·동역학',
          '차량·드론의 운동을 수식으로 모델링해요.',
          '움직이는 기계를 설계하고 싶다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '건축사회환경공학부',
      fields: ['구조공학', '지반·터널', '수자원·방재'],
      courses: ['정역학', '구조해석', '토질역학'],
      courseSource: SOURCES.civil,
      labs: [
        lab(
          'l5-ku-1',
          '구조공학',
          '다리·건물이 버티는 원리를 해석하고 설계해요.',
          '구조물을 숫자로 지키는 일이 끌렸다면',
        ),
        lab(
          'l5-ku-2',
          '지반·터널',
          '도심 지하 굴착과 지반 안전을 연구해요.',
          '지하 공사 사고 예방이 궁금했다면',
        ),
        lab(
          'l5-ku-3',
          '수자원·방재',
          '극한호우 대응 대심도 방재 인프라를 연구해요.',
          '기후 위기 속 도시 안전에 관심이 있다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '전기전자공학부',
      fields: ['반도체 소자', '회로·시스템', '통신·신호처리'],
      courses: ['회로이론', '전자기학', '반도체공학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l5-yu-1',
          '차세대 반도체 소자',
          '전력 소모를 줄이는 새로운 소자 구조를 연구해요.',
          '더 빠르고 덜 뜨거운 반도체가 궁금하다면',
        ),
        lab(
          'l5-yu-2',
          'AI 반도체 회로',
          'AI 연산에 특화된 칩 회로를 설계해요.',
          'AI와 하드웨어를 함께 보고 싶다면',
        ),
        lab(
          'l5-yu-3',
          '센서·신호처리',
          '자율주행 센서 신호를 처리하는 기술을 연구해요.',
          '센서 인식 문제에 끌렸다면',
        ),
      ],
    },
  ],
  6: [
    {
      university: '서울대',
      department: '생명과학부',
      fields: ['분자·세포생물', '신경생물', '유전체·진화'],
      courses: ['세포생물학', '유전학', '생화학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l6-snu-1',
          '암생물학',
          '암세포가 죽음을 피하는 분자 원리를 연구해요.',
          'p53·암세포 카드에 끌렸다면',
        ),
        lab(
          'l6-snu-2',
          '신경생물·BCI',
          '뇌 신호와 감각 인지의 원리를 연구해요.',
          '뇌과학이 궁금하다면',
        ),
        lab(
          'l6-snu-3',
          '진화·미생물',
          '슈퍼박테리아의 진화와 항생제 내성을 연구해요.',
          '진화의 관점으로 질병을 보고 싶다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '생명공학부',
      fields: ['바이오의약', '화이트 바이오', '유전체 공학'],
      courses: ['일반생물학', '유기화학', '분자생물학'],
      courseSource: SOURCES.biotechKu,
      labs: [
        lab(
          'l6-ku-1',
          '바이오의약·ADC',
          '표적 항암제(ADC·TPD) 설계를 연구해요.',
          '암세포만 골라 공격하는 약이 궁금하다면',
        ),
        lab(
          'l6-ku-2',
          '화이트 바이오',
          '플라스틱 분해 효소 등 친환경 바이오 소재를 개량해요.',
          '환경 문제를 바이오로 풀고 싶다면',
        ),
        lab(
          'l6-ku-3',
          '유전자 편집',
          '유전자 가위로 질병 원인을 교정하는 기술을 연구해요.',
          '맞춤형 유전자 치료에 끌렸다면',
        ),
      ],
    },
    {
      university: '연세대',
      department: '생명공학과',
      fields: ['단백질 공학', '바이오 공정', '오가노이드·유전체 데이터'],
      courses: ['생명공학수학', '물리화학', '생화학'],
      courseSource: SOURCES.biotechHong,
      labs: [
        lab(
          'l6-yu-1',
          '단백질 구조·AI',
          'AI 단백질 구조 예측을 실험으로 검증해요.',
          'AI 신약 설계가 궁금했다면',
        ),
        lab(
          'l6-yu-2',
          '바이오 공정',
          '배양기 조건을 설계해 항체 생산량을 높여요.',
          '실험실 기술의 대량 생산에 끌렸다면',
        ),
        lab(
          'l6-yu-3',
          '오가노이드',
          '미니 장기로 동물실험을 대체하는 기술을 연구해요.',
          '오가노이드 카드에 끌렸다면',
        ),
      ],
    },
  ],
  7: [
    {
      university: '서울대',
      department: '의예과',
      fields: ['기초의학', '임상의학', '의료 AI·의료윤리'],
      courses: ['해부학', '생리학', '생화학'],
      courseSource: SOURCES.medicineJo,
      labs: [
        lab(
          'l7-snu-1',
          '의료 AI·영상의학',
          'AI로 영상 진단의 정확도를 높이는 연구를 해요.',
          'AI 수술 로봇·영상의학이 궁금하다면',
        ),
        lab(
          'l7-snu-2',
          '종양학',
          '암 진단·치료 전략을 연구해요.',
          '암 치료의 최전선이 궁금하다면',
        ),
        lab(
          'l7-snu-3',
          '의료윤리·의료정책',
          '연명 치료·자원 분배 같은 의료 딜레마를 다뤄요.',
          "'좋은 의료'의 기준이 궁금했다면",
        ),
      ],
    },
    {
      university: '연세대',
      department: '약학과',
      fields: ['약물동태학', '신약 개발', '임상약학'],
      courses: ['물리약학', '약물학', '약물치료학'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l7-yu-1',
          '약물동태학',
          '약이 몸속에서 흡수·분포·배출되는 과정을 수학 모델로 분석해요.',
          '환자마다 약효가 다른 이유가 궁금했다면',
        ),
        lab(
          'l7-yu-2',
          '신약 개발·약화학',
          '표적 치료제 후보 물질을 설계·합성해요.',
          '새로운 약을 직접 만들고 싶다면',
        ),
        lab(
          'l7-yu-3',
          '임상약학',
          '환자 맞춤형 투약 설계와 약물 안전성을 연구해요.',
          '환자 가까이에서 약을 다루고 싶다면',
        ),
      ],
    },
    {
      university: '고려대',
      department: '간호학과',
      fields: ['임상간호', '지역사회·보건간호', '디지털 헬스케어'],
      courses: ['기본간호학', '성인간호학', '간호연구'],
      courseSource: DRAFT_SOURCE,
      labs: [
        lab(
          'l7-ku-1',
          '임상간호·환자안전',
          '병원 현장의 환자 안전과 돌봄 질을 연구해요.',
          '환자 가까이에서 돕고 싶다면',
        ),
        lab(
          'l7-ku-2',
          '지역사회 보건',
          '노인·취약계층의 건강 격차를 줄이는 방법을 연구해요.',
          '돌봄을 사회 문제로 보고 싶다면',
        ),
        lab(
          'l7-ku-3',
          '디지털 헬스케어',
          '웨어러블·원격 모니터링으로 건강을 관리하는 기술을 연구해요.',
          '의료와 기술의 접점이 궁금하다면',
        ),
      ],
    },
  ],
};

const LAB_INDEX = new Map(
  Object.values(SKY_DEEP_DIVE)
    .flat()
    .flatMap((dept) => dept.labs.map((item) => [item.id, { lab: item, dept }])),
);

export function findLab(id: string) {
  return LAB_INDEX.get(id) ?? null;
}

// ---------------------------------------------------------------------------
// [3] SKY 멘토의 생생 이야기
// ---------------------------------------------------------------------------

export type MentorStory = {
  id: string;
  clusterId: ClusterId;
  source: Source;
  /** 멘토 보강 전 초안 프로필 (킵 불가) */
  draft?: boolean;
  intro: string;
  journey: string | null;
  /** null이면 해당 멘토의 응답이 없어 인터뷰 보강 예정으로 표시한다. */
  misconception: string | null;
  project: string;
  trend: string;
  projectTopic: string;
  trendTopic: string;
};

export const MENTOR_STORIES: MentorStory[] = [
  // 1. 인문·어문·사상
  {
    id: 'm-aesthetics',
    clusterId: 1,
    source: SOURCES.aesthetics,
    intro:
      '문학과 건축에 관심을 갖고 미학과에 들어와 회화·음악·조형예술의 세계를 새로 만난 선배예요.',
    journey:
      '문학과 건축에 관심을 가지고 입학했는데, 막상 미학과에서는 회화와 음악, 조형예술에 주목하게 됐어요. 문학이 관심이라면 어문 계열도 먼저 살펴보길 권해요.',
    misconception:
      '관심 있는 예술 분야를 바로 공부할 수 있을 것 같지만, 1~2년은 미학원론·근대·동양미학 같은 필수 과목으로 미학사를 넓게 훑어요.',
    project:
      '학자들의 미학 개론을 배운 뒤, 최종적으로는 "나만의 미학 개론"을 완성하는 것이 공부의 목표예요.',
    trend:
      '생성형 AI가 만든 결과물을 예술작품으로 인정할 수 있는지, 대중문화·팬덤 경험을 미적 경험으로 재평가할 수 있는지가 뜨거운 쟁점이에요.',
    projectTopic: "나만의 '아름다움의 정의' 미니 개론 써 보기",
    trendTopic: 'AI 생성 이미지는 예술작품인가? — 나만의 판단 기준 세우기',
  },
  {
    id: 'm-french',
    clusterId: 1,
    source: SOURCES.french,
    intro:
      '프랑스어를 넘어 문학·철학·영화·문화를 함께 공부하는 불어불문학과 선배예요.',
    journey: null,
    misconception:
      '불문과는 프랑스어만 배운다고 생각하지만 문학 비중이 매우 크고, 원서 분석 수업 때문에 언어 실력과 문학 해석을 동시에 요구해요.',
    project:
      '원서 분석 수업에서 언어 실력과 문학 해석을 동시에 훈련하고, 철학·예술·영화·문화까지 함께 공부해요.',
    trend:
      '단순 번역 수요는 줄었지만, AI가 포착하지 못하는 은유·문화적 뉘앙스를 읽는 "고급 문해력"이 새로 중요해졌어요. 프랑코포니(퀘벡·서아프리카)로의 확장, 문학을 코퍼스·빅데이터로 분석하는 디지털 인문학도 등장했어요.',
    projectTopic:
      '같은 소설 문장을 AI 번역과 사람 번역으로 비교해 은유 손실 찾기',
    trendTopic: 'AI 번역 시대에 "고급 문해력"이란 무엇인가',
  },
  {
    id: 'm-philosophy',
    clusterId: 1,
    source: SOURCES.philosophy,
    intro: '철학자의 결론보다 논증의 엄밀성을 훈련하는 철학과 선배예요.',
    journey: null,
    misconception:
      '"철학은 삶의 의미를 찾는 공부"라고 기대하지만, 전문 학문으로서의 철학은 행복·삶의 의미보다 논증 방식의 엄밀성을 익히는 데 집중해요.',
    project:
      '칸트 『순수이성비판』 원전을 읽고 발제문을 작성하는 과제가 대표적이에요.',
    trend:
      "이민자·소수자 같은 '타자'를 어떻게 바라볼지 묻는 타자의 윤리학, AI의 윤리적 지위 문제가 최근 활발히 다뤄져요.",
    projectTopic: '고전 철학 원전 한 단락을 골라 논증 구조 분석해 보기',
    trendTopic: 'AI에게 윤리적 지위를 줄 수 있는가 — 찬반 논증 지도 그리기',
  },
  // 2. 사회·정치·미디어·심리
  {
    id: 'm-freemajor',
    clusterId: 2,
    source: SOURCES.freeMajorLaw,
    intro:
      '학교 정책 제안 활동까지 해 본, 법·정책에 관심 많은 자유전공학부 선배예요.',
    journey: null,
    misconception:
      '자유전공학부는 전공을 편하게 미루는 곳이 아니라, 1학년부터 민법·형법·경제원론이 필수이고 2전공을 스스로 설계해야 하는 곳이에요.',
    project:
      '학교 혁신정책발굴단에서 "무전공 입학생이 소속감을 못 느끼는 문제"를 직접 정책 제안으로 다뤘어요.',
    trend:
      '무전공 선발 확대, 인기 전공 쏠림, 매년 바뀌는 모집 방식처럼 사실과 가치 판단이 함께 걸린 제도 문제가 중요해졌어요.',
    projectTopic:
      '우리 학교 제도 하나를 골라 "누구에게 도움·불편인지" 정책 제안서 쓰기',
    trendTopic: '무전공 선발 확대는 학생에게 기회일까 부담일까',
  },
  {
    id: 'm-psychology',
    clusterId: 2,
    source: SOURCES.psychology,
    intro: '통계와 뇌과학으로 마음의 원리를 탐구하는 심리학과 선배예요.',
    journey: null,
    misconception:
      '프로이트·융의 성격 이론을 배울 것 같지만, 실제로는 통계 분석을 통한 가설 검증과 뇌과학적 접근이 중심이에요. 수학·과학과 이별하고 싶다면 조금 힘들 수 있어요.',
    project:
      '심리학개론 → 심리통계·실험심리·신경과학 → 인지신경과학·뇌이미징 데이터사이언스 순서로, 가설을 세우고 데이터로 검증하는 공부가 이어져요.',
    trend:
      'SNS·숏폼 비교 심리와 청소년 정신건강, AI 상담·챗봇 의존과 인격화, 1인 가구 고립이 최근 중요한 주제예요.',
    projectTopic:
      '숏폼 시청 시간과 자기 비교 감정의 관계를 설문으로 확인해 보기',
    trendTopic: '사람들은 왜 AI 챗봇에게 마음을 털어놓을까',
  },
  {
    id: 'm-consumer',
    clusterId: 2,
    source: SOURCES.consumer,
    intro:
      '마케팅이 아닌 소비자 복지의 관점에서 시장을 바라보는 소비자학과 선배예요.',
    journey: null,
    misconception:
      '경영학과와 비슷하다고 생각하지만, 경영이 이윤을 늘리는 법을 찾는다면 소비자학은 소비자의 건전한 소비가 목표예요. 정책·법·통계 비중도 커요.',
    project:
      "'나의 최근 소비 5가지 분석', '소비자의 선택을 방해하는 환경 찾기' 같은 과제를 해요.",
    trend:
      '다크패턴, 구독 자동결제, AI 추천의 알고리즘 편향, 그린워싱이 핵심 이슈예요.',
    projectTopic: '내가 쓰는 앱 속 다크패턴 찾아 분류해 보기',
    trendTopic: '구독 해지는 왜 어려울까 — 다크패턴 규제 비교',
  },
  // 3. 상경·경영·경제
  {
    id: 'm-biz1',
    clusterId: 3,
    source: SOURCES.business1,
    intro: '재무제표 속 숫자로 기업을 읽는 법을 배운 경영학과 선배예요.',
    journey: null,
    misconception:
      '경영학은 리더십·아이디어 학과라 수학이 없다고 생각하지만, 1학년부터 회계학원리·경영통계가 필수이고 2학년 재무관리·중급회계는 계산 문제 중심이에요.',
    project:
      "중급회계 수업에서 아디다스 연차보고서를 분석하며 '재고가 늘었다'는 판단 하나를 위해 주석과 회전율까지 확인했어요.",
    trend:
      '최저임금이 오르면 고용 축소·가격 인상·키오스크 도입 중 실제로 무엇이 얼마나 일어나는지 데이터로 확인하는 것이 상경 공부의 출발점이에요.',
    projectTopic: '관심 기업 1곳의 사업보고서에서 "재고 변화" 단서 찾기',
    trendTopic: '최저임금 인상 후 우리 동네 가게에는 무슨 일이 생겼을까',
  },
  {
    id: 'm-biz2',
    clusterId: 3,
    source: SOURCES.business2,
    intro:
      '실제 사람의 선택을 데이터와 돈의 흐름으로 연결하는 경영학과 선배예요.',
    journey: null,
    misconception:
      '"수학을 아주 잘해야 한다"와 "수학을 전혀 안 쓴다"는 둘 다 반만 맞아요. 재무를 고르면 블랙-숄즈 같은 수식과 통계를 본격적으로 다뤄요.',
    project:
      "같은 물건인데 '50% 할인'이라고 쓰면 왜 더 팔리는지, 행동경제학 관점으로 실제 선택 데이터를 살펴봐요.",
    trend:
      "IFRS 18 도입으로 '영업이익' 정의가 바뀌는 것, 밸류업 프로그램, AI 회계감사의 환각 문제가 최근 이슈예요.",
    projectTopic: '같은 할인율을 다르게 표현한 광고의 반응 차이 조사하기',
    trendTopic: 'AI가 회계감사를 하면 믿을 수 있을까',
  },
  {
    id: 'm-biz3',
    clusterId: 3,
    source: SOURCES.freeMajorBiz,
    intro:
      '경영과 법을 함께 공부하며 기업 전략을 분석하는 자유전공학부 선배예요.',
    journey: null,
    misconception:
      '상경은 고난도 미적분을 잘해야만 살아남는다고 생각하지만, 간단한 계산과 통계 정도면 돼요. 다만 수학을 극도로 기피한다면 추천하지 않아요.',
    project:
      '왜 어떤 기업은 위기 속에서 폭발적으로 성장하고 어떤 기업은 순식간에 도산하는지 사례를 비교 분석해요.',
    trend:
      'ESG 공시 의무화와 공급망 실사, 미중 탈동조화에 따른 생산기지 재배치, 플랫폼 독과점 규제가 핵심 이슈예요.',
    projectTopic: '위기에서 성장한 기업 vs 무너진 기업 1쌍 비교 분석',
    trendTopic: 'ESG 공시 의무화는 기업 전략을 어떻게 바꿀까',
  },
  // 4. 수리·컴퓨팅·데이터
  {
    id: 'm-computing',
    clusterId: 4,
    source: SOURCES.computing,
    intro:
      '대학에 와서 코딩을 처음 배웠지만, 수학·논리로 AI를 검증하는 힘을 키운 선배예요.',
    journey:
      '저도 대학에 와서 코딩을 처음 접했어요. 수업이 LLM 활용 프로젝트 중심이라 코딩 실력보다 수학·과학을 두루 잘하는 능력이 더 중요했어요.',
    misconception:
      '코딩을 꼭 잘해야 한다고 생각하지만, 실제로는 수학·과학을 두루 잘하는 능력이 더 중요해요. 대신 상대평가라 리그 순위가 학점에 영향을 주는 부담이 있어요.',
    project:
      '교수님이 오목에 새 규칙을 추가한 게임을 내면, 각자 에이전트를 만들어 조교 에이전트와 대결하고 통과한 학생끼리 리그전을 치러요.',
    trend:
      '"도구는 계속 바뀌어도 수학·과학·논리로 결과를 판단하는 능력은 계속 쓰여요." AI 결과를 검증하는 능력, AI 에이전트, AI 기본법이 최근 쟁점이에요.',
    projectTopic:
      '간단한 보드게임 규칙을 바꾸고 이기는 전략(알고리즘) 설계하기',
    trendTopic: '생성형 AI의 수학 풀이 오류를 찾아 검증해 보기',
  },
  {
    id: 'm-industrial',
    clusterId: 4,
    source: SOURCES.industrial,
    intro:
      '정답 없는 현실 문제를 수학 모델과 팀 프로젝트로 푸는 산업공학 선배예요.',
    journey: null,
    misconception:
      '산업공학은 모든 문제에 명확한 답을 낼 수 있을 것 같지만, 해결이 어려운 문제가 많고 팀 프로젝트가 많아요. 미적분Ⅱ·기하 없이 대학 미적분학은 매우 어려워요.',
    project:
      '생산계획론 수업에서 가상 제약회사의 판매·재고·공급망 데이터를 분석해 개선안을 제안했어요.',
    trend:
      'Just-In-Time에서 Just-In-Case로 바뀐 공급망, 설명 가능한 AI(XAI), 사람-로봇 협업(Cobot)이 최근 이슈예요.',
    projectTopic: '급식 잔반·매점 재고 데이터를 모아 최적 주문량 모델 만들기',
    trendTopic: '공급망 위기 이후 기업은 재고를 왜 더 쌓을까',
  },
  // 5. 물리·기계·전자·건설
  {
    id: 'm-civil',
    clusterId: 5,
    source: SOURCES.civil,
    intro:
      '현실의 구조물과 자연을 숫자와 식으로 바꾸는 건축사회환경공학부 선배예요.',
    journey: null,
    misconception:
      '"건설은 노가다"라는 오해가 있지만, 학부에서는 역학과 수학을 바탕으로 설계·해석에 주력하며 사무실 업무가 대부분이에요. 계산량이 상당해요.',
    project:
      '천장을 열 수 없는 상태에서 AutoCAD·SketchUp으로 강의실 슬래브-천장 단면을 추정하고, 좁은 부지에 캔틸레버로 돌출된 도서라운지를 설계·구조해석했어요.',
    trend:
      '도심 지하 공사의 지반 안전, 30년을 넘긴 노후 인프라 유지관리, 극한호우에 대응하는 대심도 방재 인프라가 중요해졌어요.',
    projectTopic: '우리 학교 건물 한 곳의 구조(보·기둥·슬래브) 추정해 보기',
    trendTopic: '극한호우에 우리 동네 배수 시설은 버틸 수 있을까',
  },
  {
    id: 'm-draft-5',
    clusterId: 5,
    source: DRAFT_SOURCE,
    draft: true,
    intro:
      '기계·전기전자·반도체 분야 멘토는 아직 보강 중이에요. 아래 내용은 MEA 초안이에요.',
    journey: null,
    misconception:
      '로봇·반도체는 만들기 체험 위주라고 생각하지만, 학부 1~2학년은 미적분·물리·회로·역학 수식 모델링이 뼈대예요.',
    project:
      '회로이론·동역학 수업에서 간단한 회로나 기계 운동을 수식으로 모델링하고 시뮬레이션해요.',
    trend:
      'AI 반도체의 전력·발열 한계, 휴머노이드 로봇과 자율주행의 안전한 제어가 최근 핵심 이슈예요.',
    projectTopic: '스마트폰 발열을 줄이는 방법 비교 실험',
    trendTopic: '휴머노이드 로봇이 넘어지지 않으려면 무엇이 필요할까',
  },
  // 6. 화학·생명·바이오·환경
  {
    id: 'm-lifesci',
    clusterId: 6,
    source: SOURCES.lifeSci,
    intro:
      '암세포와 유전자, 진화를 통해 생명의 원리를 파고드는 생명과학부 선배예요.',
    journey: null,
    misconception:
      '생명과학부와 생명공학부는 완전히 다르고 진로가 좁다고 생각하지만, 커리큘럼이 상당히 겹치고 제약·바이오 기업 등 진로도 넓어요. 생명과학부라도 화학은 피할 수 없어요.',
    project:
      '슈퍼박테리아가 늘어나는 이유를 진화의 관점에서 분석하는 질문을 다뤄요.',
    trend:
      'p53 유전자가 고장 나면 손상된 세포도 계속 분열해요. 2025년 미국에서 아기 한 명의 돌연변이에 맞춘 맞춤형 유전자 편집 치료가 처음 시행됐어요.',
    projectTopic: '항생제 내성균이 늘어나는 과정을 진화 원리로 설명해 보기',
    trendTopic: '한 사람만을 위한 맞춤형 유전자 치료, 어디까지 가능할까',
  },
  {
    id: 'm-biotech-hong',
    clusterId: 6,
    source: SOURCES.biotechHong,
    intro:
      '물리·화학·생명을 엮어 바이오의약품 공정을 공부하는 생명공학과 선배예요.',
    journey: null,
    misconception:
      '"생명공학이니까 수학·물리는 안 하겠지?" 하지만 일반물리는 공통 필수이고 생명공학수학과 물리화학도 필수예요. 암기량도 매우 많아요.',
    project:
      '학부 인턴 수업에서 FLT3-HDAC8 이중 저해제 후보 물질 합성을 보조했어요.',
    trend:
      '항체의약품 공정에서 물리·화학은 배양기의 산소·pH 조절을, 생명과학은 세포가 항체를 얼마나 만드는지 해석하게 해 줘요.',
    projectTopic: '효모 발효 조건(온도·당 농도)에 따른 생산량 비교 실험',
    trendTopic: '실험실 신약을 공장에서 대량 생산하려면 무엇이 필요할까',
  },
  {
    id: 'm-biotech-han',
    clusterId: 6,
    source: SOURCES.biotechHan,
    intro: '실험과 공개 유전체 데이터를 함께 다루는 생명공학과 선배예요.',
    journey: null,
    misconception: null,
    project:
      '대장균 EGFP 발현 실험(IPTG 유무에 따른 형광 비교)과 공개 유전체 자료로 뇌종양 생존 분석을 했어요.',
    trend:
      'AI 단백질 구조 예측과 그 실험 검증, 오가노이드를 통한 동물실험 대체가 최근 이슈예요.',
    projectTopic: '공개 유전체 데이터로 유전자 발현과 생존율 관계 살펴보기',
    trendTopic: '오가노이드는 동물실험을 대체할 수 있을까',
  },
  // 7. 의약·보건
  {
    id: 'm-med-jo',
    clusterId: 7,
    source: SOURCES.medicineJo,
    intro:
      '의학 기술과 생명윤리 사이에서 "좋은 의사"를 고민하는 의예과 선배예요.',
    journey: null,
    misconception:
      '고교 때 일반화학·일반생물을 선행해도 약리학·유전학 성적이 특별히 좋아지지는 않아요. "너무 전공 적합성에 얽매이지 말 것." 본과는 고교 전 과정을 2주 안에 배우는 정도의 분량이에요.',
    project:
      '"죽음에 저항하기 위해서 어떤 방법이 필요할까?" — 연명 치료와 안락사 같은 딜레마 앞에서 환자를 치료 대상으로 볼지, 동등한 사회 구성원으로 볼지 고민해야 해요.',
    trend:
      'AI 수술 로봇, AI 영상의학, 의대 증원에 따른 학습의 질, 의료 수가 문제가 최근 이슈예요.',
    projectTopic: '연명 치료 결정 사례를 읽고 "좋은 의료"의 기준 세우기',
    trendTopic: 'AI 영상 진단이 틀리면 책임은 누구에게 있을까',
  },
  {
    id: 'm-med-hwang',
    clusterId: 7,
    source: SOURCES.medicineHwang,
    intro:
      '추론·암기·의사소통을 모두 쓰는 의학 공부의 현실을 들려주는 의예과 선배예요.',
    journey: null,
    misconception:
      '대학에 오면 수학을 거의 안 쓰지만, 입시에서는 기하·미적분Ⅱ를 다 해야 뽑아줘요. 대신 통계는 의대에서 상당히 많이 쓰여요.',
    project:
      '의학통계로 상관관계를 분석하는 과제와 장기기증 포스터 제작 과제가 기억에 남아요.',
    trend:
      '응급 상황처럼 긴박할 때 한정된 의료 자원을 어떻게 분배할지가 현실적인 고민이에요.',
    projectTopic: '건강 데이터(수면·운동 등)로 상관관계 분석해 보기',
    trendTopic: '응급실 자원 분배 기준(트리아지)은 공정할까',
  },
  {
    id: 'm-pharmacy',
    clusterId: 7,
    source: SOURCES.pharmacy,
    intro:
      '약물동태학 수학부터 신약까지 약의 전 과정을 공부하는 약학계열 선배예요.',
    journey: null,
    misconception:
      '약대를 나오면 대부분 지역약국에서 일한다고 생각하지만, 병원약사·제약 R&D·창업·VC·로스쿨까지 진로가 다양해요.',
    project:
      '약물동태학 모델로 반감기·AUC·청소율을 계산하고, 심혈관 질환 사례로 환자 맞춤형 FARM Note를 작성했어요.',
    trend:
      '비대면 진료와 의약품 배송, 대체조제 전산화, ADC 표적항암제가 최근 이슈예요.',
    projectTopic: '카페인 반감기로 "커피 마시는 시간" 모델 만들어 보기',
    trendTopic: 'ADC 표적항암제는 어떻게 암세포만 골라 공격할까',
  },
];

export const NURSING_DRAFT_NOTE =
  '[간호·보건] 분야 멘토는 아직 없어요. 간호·물리치료·임상병리 이야기는 멘토 보강 후 추가될 예정이에요.';

const MENTOR_MAP = new Map(MENTOR_STORIES.map((story) => [story.id, story]));

export function findMentor(id: string) {
  return MENTOR_MAP.get(id) ?? null;
}

export type TopicKind = 'project' | 'trend';

export const TOPIC_CONTEXT_LABELS: Record<TopicKind, string> = {
  project: '멘토의 대학 과제에서 출발',
  trend: '학과 최신 트렌드에서 출발',
};

export function topicId(mentorId: string, kind: TopicKind) {
  return `${mentorId}:${kind}`;
}

export function resolveTopic(id: string) {
  const [mentorId, kind] = id.split(':') as [string, TopicKind];
  const story = findMentor(mentorId);
  if (!story || (kind !== 'project' && kind !== 'trend')) return null;
  return {
    id,
    kind,
    story,
    title: kind === 'project' ? story.projectTopic : story.trendTopic,
  };
}

// ---------------------------------------------------------------------------
// Part 3 [1] 확신 유형별 로드맵
// ---------------------------------------------------------------------------

export type Roadmap = {
  headline: string;
  grades: { grade: string; decide: string }[];
  longTasks: { title: string; when: string }[];
};

export const ROADMAPS: Record<ConfidenceType, Roadmap> = {
  fixed: {
    headline: '목표가 분명한 만큼, 깊이와 일관성으로 차별화해요.',
    grades: [
      {
        grade: '고1',
        decide:
          '목표 학과 기준으로 선택과목 트랙을 확정하고, 1학기 수행평가부터 전공 키워드를 연결해요.',
      },
      {
        grade: '고2',
        decide:
          '진로·융합 선택과목으로 전공 기초를 쌓고, 탐구를 한 단계 심화(데이터·실험)해요.',
      },
      {
        grade: '고3',
        decide:
          '희망 학과 1~2개와 지원 전형을 최종 확정하고, 3년 탐구 서사를 정리해요.',
      },
    ],
    longTasks: [
      {
        title: '같은 키워드로 학기마다 탐구 1개씩 심화하기',
        when: '매 학기 말',
      },
      {
        title: '목표 학과의 대학별 권장 과목 재확인',
        when: '고1 2학기 선택과목 확정 전',
      },
      { title: '목표가 흔들릴 때를 대비한 2순위 점검', when: '고2 1학기' },
    ],
  },
  multi: {
    headline:
      '두 학과를 모두 품을 수 있는 과목 전략과 교집합 탐구가 핵심이에요.',
    grades: [
      {
        grade: '고1',
        decide:
          '1·2순위를 모두 포괄하는 트랙을 고르고, 두 학과의 교집합 키워드로 첫 탐구를 해요.',
      },
      {
        grade: '고2',
        decide:
          '1학기 말까지 한 학과로 무게중심을 옮기고, 다른 쪽은 융합 탐구로 남겨요.',
      },
      {
        grade: '고3',
        decide:
          '주력 학과를 확정하고, 두 관심이 만난 서사로 자기 이야기를 완성해요.',
      },
    ],
    longTasks: [
      {
        title: '1·2순위 학과 비교표(배우는 것·진로·과목) 업데이트',
        when: '매 학기 초',
      },
      { title: '두 학과 교집합 키워드 탐구 1개', when: '고1 여름방학' },
      { title: '주력 학과 결정 점검', when: '고2 1학기 말' },
    ],
  },
  interest: {
    headline: '트랙은 지키고, 학과는 경험을 통해 좁혀 가요.',
    grades: [
      {
        grade: '고1',
        decide:
          '끌리는 트랙을 먼저 확정하고, 트랙 안의 여러 학과를 카드·멘토 이야기로 비교해요.',
      },
      {
        grade: '고2',
        decide:
          '탐구 경험에서 가장 오래 붙잡은 주제로 학과군을 1~2개로 좁혀요.',
      },
      {
        grade: '고3',
        decide: '학과를 확정하고 트랙 안 탐구들을 하나의 흐름으로 엮어요.',
      },
    ],
    longTasks: [
      { title: '트랙 안 학과 3개 "하루 체험" 탐색', when: '고1 1학기' },
      { title: '가장 재미있던 탐구 주제 기록 정리', when: '고1 2학기 말' },
      { title: '학과군 1~2개로 좁히기', when: '고2 1학기' },
    ],
  },
  explore: {
    headline: '지금은 넓게 경험할 때예요. 대신 과목 선택의 문은 닫지 않아요.',
    grades: [
      {
        grade: '고1',
        decide:
          '선택지를 많이 남기는 과목(수학 심화 포함)을 고르고, 다양한 동아리·탐구로 경험을 넓혀요.',
      },
      {
        grade: '고2',
        decide: '1년의 경험에서 반복해서 끌린 주제로 트랙을 확정해요.',
      },
      {
        grade: '고3',
        decide:
          '확정한 트랙 안에서 학과를 고르고, 탐색 과정 자체를 성장 서사로 정리해요.',
      },
    ],
    longTasks: [
      { title: '한 달에 하나씩 새로운 분야 카드·영상 탐색', when: '고1 내내' },
      {
        title: '"재밌었던 것 / 별로였던 것" 기록 리마인드',
        when: '매 학기 말',
      },
      { title: '트랙 확정 재점검', when: '고1 2학기 선택과목 확정 전' },
    ],
  },
};

// ---------------------------------------------------------------------------
// Part 3 Case 3 교차 예시
// ---------------------------------------------------------------------------

export const CLUSTER_KEYWORDS: Record<ClusterId, string> = {
  1: '언어와 의미',
  2: '사람과 제도',
  3: '시장과 의사결정',
  4: '데이터와 알고리즘',
  5: '구조와 에너지',
  6: '분자와 생명',
  7: '건강과 치료',
};

export const CASE3_EXAMPLES: Record<
  ClusterId,
  { label: string; clusterId: ClusterId; departmentId: string }
> = {
  1: { label: '심리학과', clusterId: 2, departmentId: 'psychology' },
  2: {
    label: '데이터사이언스학과',
    clusterId: 4,
    departmentId: 'data-science',
  },
  3: { label: '산업공학과', clusterId: 4, departmentId: 'industrial-eng' },
  4: { label: '경영학과', clusterId: 3, departmentId: 'business' },
  5: { label: '화학공학과', clusterId: 6, departmentId: 'chemical-eng' },
  6: { label: '약학과', clusterId: 7, departmentId: 'pharmacy' },
  7: { label: '생명공학과', clusterId: 6, departmentId: 'biotech' },
};

// ---------------------------------------------------------------------------
// Part 3 [2] 동아리 3안
// ---------------------------------------------------------------------------

export const CLUB_PLAN_META: Record<
  ClubPlan,
  { title: string; description: string }
> = {
  A: {
    title: 'A안 · 여러 계열 가능성',
    description: '진로가 바뀌어도 어디든 연결되는 융합·시사형 동아리',
  },
  B: {
    title: 'B안 · 같은 트랙 안 학과 변경 대비',
    description: '트랙 안 여러 학과에 두루 쓰이는 기초 탐구 동아리',
  },
  C: {
    title: 'C안 · 희망 학과 집중',
    description: '1순위 학과와 바로 연결되는 전공 탐구 동아리',
  },
};

export const CLUB_A_EXAMPLES = [
  '시사·토론 동아리',
  '융합 탐구(STEAM) 동아리',
  '독서·교양 동아리',
];

export const CLUB_B_EXAMPLES: Record<TrackId, string[]> = {
  T1: ['인문사회 탐구 동아리', '모의 국회·모의 UN', '교내 신문·방송부'],
  T2: ['수학 탐구 동아리', '코딩·AI 동아리', '데이터 분석 동아리'],
  T3: ['물리 탐구 동아리', '메이커·로봇 동아리', '공학 설계 동아리'],
  T4: ['화학·생명 실험 동아리', '과학 탐구 동아리', '환경 탐구 동아리'],
};

export const CLUB_C_EXAMPLES: Record<ClusterId, string[]> = {
  1: ['철학·인문학 토론반', '외국어 원서 읽기반', '문예 창작반'],
  2: ['모의 법정·정책 토론반', '심리학 탐구반', '미디어 리터러시반'],
  3: ['경제·경영 탐구반', '모의 투자·창업반', '소비자 경제 연구반'],
  4: ['AI·알고리즘 연구반', '수학 모델링반', '데이터 사이언스반'],
  5: ['로봇·자율주행반', '건축·구조 설계반', '전자회로·아두이노반'],
  6: ['생명공학 실험반', '바이오·의약 탐구반', '환경·화학 분석반'],
  7: ['의생명 탐구반', '보건·의료 봉사반', '약학·신약 탐구반'],
};

// ---------------------------------------------------------------------------
// Part 3 [2] 트랙별 선택과목 표 (MEA 내부 상담 기준 초안 · 대학 공식 요건 아님)
// priority-policy.md(MEA Core 정책) 및 mea-track-taxonomy.md 기반
// ---------------------------------------------------------------------------

export const SUBJECT_TABLE: Record<
  TrackId,
  { general: string[]; career: string[]; fusion: string[]; note: string }
> = {
  T1: {
    general: ['사회와 문화', '세계사', '현대사회와 윤리', '확률과 통계'],
    career: ['정치', '법과 사회', '경제', '윤리와 사상', '주제 탐구 독서'],
    fusion: ['사회문제 탐구', '독서 토론과 글쓰기', '실용 통계'],
    note: '상경 지망은 경제 수학·확률과 통계를 보강하고, 경영·경제는 미적분Ⅱ도 검토해요.',
  },
  T2: {
    general: ['대수', '미적분Ⅰ', '확률과 통계', '물리학(모델링 권장)'],
    career: [
      '미적분Ⅱ',
      '기하',
      '인공지능 수학',
      '인공지능 기초',
      '데이터 과학',
    ],
    fusion: ['실용 통계', '수학과제 탐구'],
    note: '과학 심화는 필수가 아니지만, 컴퓨터·SW는 일부 대학이 물리를 권장해요.',
  },
  T3: {
    general: ['미적분Ⅰ', '물리학', '화학'],
    career: ['미적분Ⅱ', '기하', '역학과 에너지', '전자기와 양자'],
    fusion: ['융합과학 탐구', '수학과제 탐구'],
    note: '기계·건설은 역학과 에너지, 전기전자·반도체는 전자기와 양자가 핵심이에요. 토목은 지구시스템과학도 연결돼요.',
  },
  T4: {
    general: ['미적분Ⅰ', '화학', '생명과학', '확률과 통계'],
    career: [
      '미적분Ⅱ',
      '화학 반응의 세계',
      '세포와 물질대사',
      '생물의 유전',
      '물질과 에너지',
    ],
    fusion: ['실용 통계', '기후변화와 환경생태'],
    note: '의약학은 생명·화학 심화 4개 중 2개 이상, 윤리(현대사회와 윤리·윤리문제 탐구 중 1개)도 함께 고려해요.',
  },
};

// ---------------------------------------------------------------------------
// Part 3 [2] 멘토가 제안하는 첫 탐구 과제 (학과군별 3개)
// ---------------------------------------------------------------------------

export type FirstTask = {
  id: string;
  clusterId: ClusterId;
  title: string;
  description: string;
  source: Source;
};

export const FIRST_TASKS: FirstTask[] = [
  {
    id: 't1-1',
    clusterId: 1,
    title: 'AI 번역 vs 사람 번역 은유 비교',
    description:
      '좋아하는 소설 한 단락을 AI와 사람 번역으로 비교해 사라진 뉘앙스를 찾아요.',
    source: SOURCES.french,
  },
  {
    id: 't1-2',
    clusterId: 1,
    title: '나만의 "아름다움" 정의 세우기',
    description:
      'AI 그림·팬아트·명화를 비교하며 나만의 예술 판단 기준 3가지를 세워요.',
    source: SOURCES.aesthetics,
  },
  {
    id: 't1-3',
    clusterId: 1,
    title: '고전 한 단락 논증 구조 분석',
    description:
      '철학 고전 한 단락을 전제→결론 구조로 그려 보고 반론을 세워요.',
    source: SOURCES.philosophy,
  },
  {
    id: 't2-1',
    clusterId: 2,
    title: '우리 학교 제도 정책 제안서',
    description:
      '교내 규칙 하나를 골라 이해관계자별 영향을 분석하고 개선안을 제안해요.',
    source: SOURCES.freeMajorLaw,
  },
  {
    id: 't2-2',
    clusterId: 2,
    title: '앱 속 다크패턴 수집·분류',
    description:
      '자주 쓰는 앱 3개에서 소비자 선택을 방해하는 장치를 찾아 유형별로 정리해요.',
    source: SOURCES.consumer,
  },
  {
    id: 't2-3',
    clusterId: 2,
    title: '숏폼 비교 심리 미니 설문',
    description:
      '친구들의 숏폼 시청 시간과 자기 비교 감정을 설문해 관계를 살펴봐요.',
    source: SOURCES.psychology,
  },
  {
    id: 't3-1',
    clusterId: 3,
    title: '최저임금과 동네 가게 변화 관찰',
    description:
      '동네 가게의 가격·키오스크·알바 공고 변화를 기록하고 원인을 추론해요.',
    source: SOURCES.business1,
  },
  {
    id: 't3-2',
    clusterId: 3,
    title: '할인 표현 실험',
    description:
      '같은 가격을 "50% 할인"과 "1+1"로 표현했을 때 선호 차이를 조사해요.',
    source: SOURCES.business2,
  },
  {
    id: 't3-3',
    clusterId: 3,
    title: '위기 기업 1쌍 비교',
    description:
      '같은 위기를 겪은 두 기업의 의사결정 차이를 기사·공시로 비교해요.',
    source: SOURCES.freeMajorBiz,
  },
  {
    id: 't4-1',
    clusterId: 4,
    title: '변형 게임 필승 전략 설계',
    description:
      '틱택토·오목 규칙을 바꾸고 이기는 전략을 순서도(알고리즘)로 설계해요.',
    source: SOURCES.computing,
  },
  {
    id: 't4-2',
    clusterId: 4,
    title: 'AI 수학 풀이 검증',
    description:
      '생성형 AI에게 수학 문제를 풀게 하고 틀린 지점을 논리적으로 찾아요.',
    source: SOURCES.computing,
  },
  {
    id: 't4-3',
    clusterId: 4,
    title: '매점 재고 최적화 모델',
    description:
      '매점·급식 데이터를 모아 낭비를 줄이는 주문량 규칙을 만들어요.',
    source: SOURCES.industrial,
  },
  {
    id: 't5-1',
    clusterId: 5,
    title: '학교 건물 구조 추정',
    description:
      '교실 천장·기둥 배치를 관찰해 하중이 어떻게 전달되는지 그려요.',
    source: SOURCES.civil,
  },
  {
    id: 't5-2',
    clusterId: 5,
    title: '동네 배수 시설과 극한호우',
    description: '우리 동네 배수 시설 용량과 최근 폭우 기록을 비교해요.',
    source: SOURCES.civil,
  },
  {
    id: 't5-3',
    clusterId: 5,
    title: '스마트폰 발열 비교 실험',
    description:
      '사용 조건별 스마트폰 온도 변화를 측정하고 원인을 물리로 설명해요.',
    source: DRAFT_SOURCE,
  },
  {
    id: 't6-1',
    clusterId: 6,
    title: '항생제 내성의 진화 설명',
    description:
      '슈퍼박테리아 증가를 자연선택 원리로 설명하는 인포그래픽을 만들어요.',
    source: SOURCES.lifeSci,
  },
  {
    id: 't6-2',
    clusterId: 6,
    title: '효모 발효 조건 실험',
    description: '온도·당 농도에 따른 효모 발효량(기체 발생량)을 비교해요.',
    source: SOURCES.biotechHong,
  },
  {
    id: 't6-3',
    clusterId: 6,
    title: '공개 유전체 데이터 살펴보기',
    description:
      '공개 데이터베이스에서 유전자 발현과 생존율의 관계를 살펴봐요.',
    source: SOURCES.biotechHan,
  },
  {
    id: 't7-1',
    clusterId: 7,
    title: '카페인 반감기 모델',
    description:
      '카페인 반감기로 하루 커피 섭취 시간에 따른 체내 농도 그래프를 그려요.',
    source: SOURCES.pharmacy,
  },
  {
    id: 't7-2',
    clusterId: 7,
    title: '건강 데이터 상관관계 분석',
    description: '수면·운동·집중도 데이터를 모아 상관관계를 분석해요.',
    source: SOURCES.medicineHwang,
  },
  {
    id: 't7-3',
    clusterId: 7,
    title: '"좋은 의료" 기준 세우기',
    description: '연명 치료 결정 사례를 읽고 환자 존중의 기준을 정리해요.',
    source: SOURCES.medicineJo,
  },
];

const TASK_MAP = new Map(FIRST_TASKS.map((task) => [task.id, task]));

export function findTask(id: string | null) {
  return id ? (TASK_MAP.get(id) ?? null) : null;
}
