'use client';

import { LoaderCircle, Save } from 'lucide-react';
import { type FormEvent, type KeyboardEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { formatKoreanDateTime } from '@/lib/date-time';
import type { StudentDocument } from '@/lib/student-info/types';
import { cn } from '@/lib/utils';

import {
  charLength,
  createSaveKeeper,
  errorMessage,
  isErrorCode,
  studentInfoApi,
  trimSpaces,
} from '../_lib/api';
import {
  fromKstInputValue,
  KST_INPUT_MIN,
  toKstInputValue,
} from '../_lib/kst-input';

import { MarkdownView } from './MarkdownView';

type Draft = {
  title: string;
  content: string;
  recordedAt: string;
  week: string;
  topic: string;
};

type ViewMode = 'write' | 'preview' | 'split';

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_RECORDED_AT = Date.parse('2000-01-01T00:00:00Z');

function draftFrom(doc: StudentDocument | null): Draft {
  return doc
    ? {
        title: doc.title,
        content: doc.content,
        recordedAt: toKstInputValue(doc.recorded_at),
        week: doc.week_number === null ? '' : String(doc.week_number),
        topic: doc.topic ?? '',
      }
    : {
        title: '',
        content: '',
        recordedAt: toKstInputValue(new Date()),
        week: '',
        topic: '',
      };
}

const sameDraft = (a: Draft, b: Draft) =>
  a.title === b.title &&
  a.content === b.content &&
  a.recordedAt === b.recordedAt &&
  a.week === b.week &&
  a.topic === b.topic;

type DocumentEditorProps = {
  studentId: string;
  /** null이면 새 문서 */
  doc: StudentDocument | null;
  onSaved: (doc: StudentDocument) => void;
  onCancel: () => void;
  onDirtyChange: (dirty: boolean) => void;
};

export function DocumentEditor({
  studentId,
  doc,
  onSaved,
  onCancel,
  onDirtyChange,
}: DocumentEditorProps) {
  const [base, setBase] = useState<StudentDocument | null>(doc);
  // 새 문서의 기준 시점 상한 계산용(편집기를 연 시각). DB 상한은 생성 시각 + 1일이다.
  const [openedAt] = useState(() => Date.now());
  const [initial, setInitial] = useState(() => draftFrom(doc));
  const [draft, setDraft] = useState(initial);
  const [view, setView] = useState<ViewMode>('write');
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState<{
    latest: StudentDocument | null;
    loading: boolean;
  } | null>(null);
  const saveKeeper = useRef(createSaveKeeper());
  const createId = useRef<string | null>(null);

  function change(patch: Partial<Draft>) {
    const next = { ...draft, ...patch };
    setDraft(next);
    onDirtyChange(!sameDraft(next, initial));
  }

  // ---- 검증 (서버 schemas.ts와 같은 기준) ----
  const title = trimSpaces(draft.title);
  const topic = trimSpaces(draft.topic);
  const weekNumber = draft.week.trim() === '' ? null : Number(draft.week);
  const recordedAtIso =
    base && draft.recordedAt === toKstInputValue(base.recorded_at)
      ? // 기준 시점을 바꾸지 않았다면 원본 문자열(정밀도 포함)을 그대로 보낸다.
        base.recorded_at
      : fromKstInputValue(draft.recordedAt);
  const recordedAtLimit =
    (base ? Date.parse(base.created_at) : openedAt) + DAY_MS;

  const errors = {
    title:
      charLength(title) < 1
        ? '제목을 입력해 주세요.'
        : charLength(title) > 200
          ? '제목은 200자 이내로 입력해 주세요.'
          : null,
    content: !/\S/u.test(draft.content)
      ? '본문을 입력해 주세요.'
      : charLength(draft.content) > 100000
        ? '본문은 100,000자 이내로 입력해 주세요.'
        : null,
    recordedAt:
      recordedAtIso === null
        ? '기준 시점을 입력해 주세요.'
        : Date.parse(recordedAtIso) < MIN_RECORDED_AT
          ? '2000년 1월 1일 이후 시점만 입력할 수 있어요.'
          : Date.parse(recordedAtIso) > recordedAtLimit
            ? base
              ? '기준 시점은 문서 최초 작성 후 하루 이내까지만 지정할 수 있어요. 더 이후 기록은 새 문서로 작성해 주세요.'
              : '기준 시점은 현재로부터 하루 이후로 지정할 수 없어요.'
            : null,
    week:
      weekNumber !== null &&
      (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 520)
        ? '주차는 1~520 사이 숫자로 입력해 주세요.'
        : null,
    topic:
      charLength(topic) > 100 ? '주제는 100자 이내로 입력해 주세요.' : null,
  };
  const hasError = Object.values(errors).some(Boolean);
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : null);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    setSubmitted(true);
    if (pending || hasError || recordedAtIso === null) return;
    setPending(true);
    setError(null);

    const fields = {
      title,
      content: draft.content,
      recorded_at: recordedAtIso,
      week_number: weekNumber,
      topic: topic || null,
    };
    try {
      let saved: StudentDocument;
      if (base) {
        const payload = {
          ...fields,
          student_id: studentId,
          expected_revision: base.revision,
        };
        saved = await studentInfoApi.updateDocument(base.id, {
          ...payload,
          save_id: saveKeeper.current.saveIdFor({ id: base.id, ...payload }),
        });
      } else {
        createId.current ??= crypto.randomUUID();
        const payload = { ...fields, id: createId.current };
        saved = await studentInfoApi.createDocument(studentId, {
          ...payload,
          save_id: saveKeeper.current.saveIdFor(payload),
        });
      }
      saveKeeper.current.reset();
      onDirtyChange(false);
      toast.add({
        type: 'success',
        title: base ? '문서를 저장했어요.' : '새 문서를 저장했어요.',
        timeout: 3000,
      });
      onSaved(saved);
    } catch (cause) {
      // 충돌은 자동 재시도하지 않는다. 통신 실패·5xx는 같은 내용으로 다시 저장하면 같은 save_id로 재시도된다.
      setError(errorMessage(cause, '저장하지 못했어요.'));
      if (isErrorCode(cause, 'REVISION_CONFLICT') && base)
        setConflict({ latest: null, loading: false });
    } finally {
      setPending(false);
    }
  }

  async function loadLatest() {
    if (!base) return;
    setConflict({ latest: null, loading: true });
    try {
      const latest = await studentInfoApi.getDocument(base.id);
      setConflict({ latest, loading: false });
    } catch (cause) {
      setConflict({ latest: null, loading: false });
      setError(errorMessage(cause, '최신본을 불러오지 못했어요.'));
    }
  }

  function restartFromLatest(latest: StudentDocument) {
    const next = draftFrom(latest);
    setBase(latest);
    setInitial(next);
    setDraft(next);
    setConflict(null);
    setError(null);
    setSubmitted(false);
    onDirtyChange(false);
  }

  function keepMine(latest: StudentDocument) {
    setBase(latest);
    setConflict(null);
    setError(
      '최신 버전을 기준으로 내 작성 내용을 저장할 수 있어요. 최신본과 비교한 뒤 저장을 눌러 주세요.',
    );
    onDirtyChange(true);
  }

  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      void submit();
    }
  }

  const dirty = !sameDraft(draft, initial);
  const latestDeleted = conflict?.latest?.deleted_at;

  return (
    <form
      onSubmit={submit}
      onKeyDown={onKeyDown}
      noValidate
      className="mx-auto grid w-full max-w-5xl gap-5"
      aria-label={base ? '문서 수정' : '새 문서 작성'}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">
          {base ? '문서 수정' : '새 문서 작성'}
        </h2>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={onCancel}
          >
            취소
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : (
              <Save aria-hidden="true" />
            )}
            {pending ? '저장 중' : '저장'}
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="grid gap-3 rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
        >
          <p className="text-destructive">{error}</p>
          {conflict ? (
            conflict.latest ? (
              <div className="grid gap-3">
                <div className="rounded-md border bg-background p-3">
                  <p className="text-xs text-muted-foreground">
                    최신본 · 최종 수정{' '}
                    {formatKoreanDateTime(conflict.latest.updated_at)}
                    {latestDeleted ? ' · 휴지통에 있음' : ''}
                  </p>
                  <p className="mt-1 font-medium">{conflict.latest.title}</p>
                  <pre className="mt-2 max-h-56 overflow-auto font-mono text-xs leading-5 whitespace-pre-wrap">
                    {conflict.latest.content}
                  </pre>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => restartFromLatest(conflict.latest!)}
                  >
                    최신본으로 다시 편집
                  </Button>
                  {!latestDeleted ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => keepMine(conflict.latest!)}
                    >
                      내 작성 내용 유지
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-fit"
                disabled={conflict.loading}
                onClick={() => void loadLatest()}
              >
                {conflict.loading ? (
                  <LoaderCircle className="animate-spin" aria-hidden="true" />
                ) : null}
                최신본 불러오기
              </Button>
            )
          ) : null}
        </div>
      ) : null}

      <div className="grid gap-2">
        <Label htmlFor="doc-title">
          제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="doc-title"
          value={draft.title}
          onChange={(event) => change({ title: event.target.value })}
          placeholder="예: 3주차 관심 분야 정리"
          autoComplete="off"
          aria-invalid={show('title') ? true : undefined}
          className="h-11 text-base font-medium"
        />
        {show('title') ? (
          <p className="text-xs text-destructive">{errors.title}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_minmax(0,7rem)_minmax(0,1fr)]">
        <div className="grid content-start gap-2">
          <Label htmlFor="doc-recorded-at">
            기준 시점 (한국 시간) <span className="text-destructive">*</span>
          </Label>
          <Input
            id="doc-recorded-at"
            type="datetime-local"
            value={draft.recordedAt}
            min={KST_INPUT_MIN}
            onChange={(event) => change({ recordedAt: event.target.value })}
            aria-invalid={show('recordedAt') ? true : undefined}
            aria-describedby="doc-recorded-at-help"
          />
          <p
            id="doc-recorded-at-help"
            className="text-xs text-muted-foreground"
          >
            과거 날짜·시각으로 소급할 수 있어요.
          </p>
          {show('recordedAt') ? (
            <p className="text-xs text-destructive">{errors.recordedAt}</p>
          ) : null}
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="doc-week">주차</Label>
          <Input
            id="doc-week"
            value={draft.week}
            onChange={(event) =>
              change({ week: event.target.value.replace(/\D/g, '') })
            }
            inputMode="numeric"
            maxLength={3}
            placeholder="선택"
            aria-invalid={show('week') ? true : undefined}
          />
          {show('week') ? (
            <p className="text-xs text-destructive">{errors.week}</p>
          ) : null}
        </div>
        <div className="grid content-start gap-2">
          <Label htmlFor="doc-topic">주제</Label>
          <Input
            id="doc-topic"
            value={draft.topic}
            onChange={(event) => change({ topic: event.target.value })}
            placeholder="선택 (예: 진로, 학습 습관)"
            autoComplete="off"
            aria-invalid={show('topic') ? true : undefined}
          />
          {show('topic') ? (
            <p className="text-xs text-destructive">{errors.topic}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="doc-content">
            본문 (마크다운) <span className="text-destructive">*</span>
          </Label>
          <div
            role="group"
            aria-label="편집 화면 보기"
            className="inline-flex rounded-md bg-muted p-0.5"
          >
            {(
              [
                ['write', '작성'],
                ['preview', '미리보기'],
                ['split', '분할'],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                type="button"
                size="xs"
                variant="filter"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className={
                  value === 'split' ? 'hidden md:inline-flex' : undefined
                }
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className={cn('grid gap-4', view === 'split' && 'md:grid-cols-2')}>
          <div className={cn(view === 'preview' && 'hidden')}>
            <Textarea
              id="doc-content"
              value={draft.content}
              onChange={(event) => change({ content: event.target.value })}
              placeholder={'# 제목\n\n- 내용을 마크다운으로 작성하세요.'}
              spellCheck={false}
              aria-invalid={show('content') ? true : undefined}
              className="min-h-[55vh] font-mono text-[13px] leading-6 md:text-[13px]"
            />
          </div>
          <div
            className={cn(
              'min-h-[55vh] rounded-md border px-5 py-4',
              view === 'write' && 'hidden',
              view === 'split' && 'hidden md:block',
            )}
            aria-label="미리보기"
          >
            {draft.content.trim() ? (
              <MarkdownView content={draft.content} />
            ) : (
              <p className="text-sm text-muted-foreground">
                작성한 내용이 여기에 표시돼요.
              </p>
            )}
          </div>
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {show('content') ? (
              <span className="text-destructive">{errors.content}</span>
            ) : (
              'HTML 태그는 실행되지 않고, 외부 이미지는 링크로만 표시돼요. ⌘/Ctrl + S로 저장할 수 있어요.'
            )}
          </span>
          <span className="tabular-nums">
            {charLength(draft.content).toLocaleString('ko-KR')} / 100,000자
            {dirty ? ' · 저장되지 않은 변경 있음' : ''}
          </span>
        </div>
      </div>
    </form>
  );
}
