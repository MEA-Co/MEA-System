import { emptyInput } from './storage';
import type { WeeklyInput } from './types';

/**
 * 내부 점검용 가상 샘플 학생. 실제 학생 정보가 아니다.
 * 생명·약학 사이에서 고민하는 '복수 학과 고민형' 시나리오로,
 * 1·2순위가 다른 학과군(6·7)이라 Part 2 개별 전개와 3순위 🟡 전이를 함께 점검할 수 있다.
 */
export function sampleInput(): WeeklyInput {
  const base = emptyInput();
  return {
    ...base,
    updatedAt: new Date().toISOString(),
    step: 5,
    step0: { timing: 'sem1_mid', viewedMonth: 4 },
    step1: {
      interests: [
        { label: '생명공학과', departmentId: 'biotech', clusterId: 6 },
        { label: '약학과', departmentId: 'pharmacy', clusterId: 7 },
      ],
      interestUnsure: false,
      families: ['natural', 'medical'],
      familyUnsure: false,
      confidence: 3,
      parent: 'different',
      parentNote: '부모님은 의대 쪽을 더 권하세요.',
    },
    step2: {
      picks: ['C16', 'C18', 'C20', 'C17', 'C11'],
      excludes: ['C07', 'C13', 'C04'],
      favorite: 'C16',
      favoriteReason:
        '암세포만 골라 없애는 방법이 있다는 게 신기했고, 맞춤형 치료를 직접 설계해 보고 싶어요.',
    },
    step3: {
      reactions: {
        M6a: 'worried',
        M6b: 'fine',
        M7a: 'worried',
        M7b: 'fine',
        M7c: 'fine',
      },
      affordability: {
        'chembio-calc': 'challenge',
        'chembio-deep': 'ok',
        'chembio-memo': 'ok',
      },
      strengths: ['science', 'english'],
      burdens: ['math'],
      strengthReason: '과학 개념을 이야기로 연결해서 외우는 게 재미있어요.',
      teaching: 'none',
    },
    step4: {
      main: {
        type: 'video',
        title: '유전자 가위(CRISPR) 치료를 다룬 과학 다큐멘터리',
        why: '희귀병 아이를 위해 한 사람만을 위한 치료를 만든다는 장면이 오래 남았어요.',
      },
      extrasOpen: true,
      extras: [
        {
          type: 'class',
          title: '중3 과학 시간 세포 분열 관찰 실험',
          why: '현미경 속에서 실제로 세포가 나뉘는 걸 처음 봤어요.',
        },
      ],
      aptitude: {
        name: '중3 진로적성검사',
        result: '탐구형·사회형 높음',
        agreement: 4,
      },
      parentView: {
        content: '궁금한 게 생기면 끝까지 찾아보는 모습이 제일 신나 보였대요.',
        agreement: 5,
      },
    },
    step5: {
      tracks: ['T4'],
      choices: [
        {
          label: '생명공학과',
          clusterId: 6,
          departmentId: 'biotech',
          reason: '맞춤형 치료제를 실제로 만드는 과정이 가장 궁금해요.',
        },
        {
          label: '약학과',
          clusterId: 7,
          departmentId: 'pharmacy',
          reason: '환자마다 약효가 다른 이유를 알고 싶어요.',
        },
        {
          label: '데이터사이언스학과',
          clusterId: 4,
          departmentId: 'data-science',
          reason: '유전체 데이터 분석도 재미있어 보여요.',
        },
      ],
      confidenceType: null,
      noteToConsultant:
        '부모님 희망(의대)과 제 관심(생명공학) 사이에서 어떻게 정리하면 좋을지 궁금해요.',
    },
  };
}
