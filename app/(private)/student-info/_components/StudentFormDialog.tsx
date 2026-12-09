'use client';

import { LoaderCircle } from 'lucide-react';
import { type FormEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { STUDENT_PERIODS } from '@/lib/profile';
import type { Student, StudentSummary } from '@/lib/student-info/types';

import {
  charLength,
  createSaveKeeper,
  errorMessage,
  isErrorCode,
  studentInfoApi,
  trimSpaces,
} from '../_lib/api';

const NONE = '__none__';

type Base = Pick<
  StudentSummary,
  'id' | 'name' | 'student_period' | 'memo' | 'profile_id' | 'revision'
>;

type StudentFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** 없으면 새 학생 추가 */
  student?: Base | null;
  onSaved: (student: Student) => void;
};

export function StudentFormDialog(props: StudentFormDialogProps) {
  const [busy, setBusy] = useState(false);
  // 열 때마다 폼 상태를 새로 만든다. 저장 중에는 닫지 않는다.
  return (
    <Dialog
      open={props.open}
      onOpenChange={(next) => {
        if (!next && !busy) props.onOpenChange(false);
      }}
    >
      {props.open ? (
        <StudentForm
          key={props.student?.id ?? 'new'}
          {...props}
          onBusyChange={setBusy}
        />
      ) : null}
    </Dialog>
  );
}

function StudentForm({
  onOpenChange,
  student,
  onSaved,
  onBusyChange,
}: StudentFormDialogProps & { onBusyChange: (busy: boolean) => void }) {
  const isEdit = Boolean(student);
  const [base, setBase] = useState<Base | null>(student ?? null);
  const [name, setName] = useState(student?.name ?? '');
  const [period, setPeriod] = useState<string>(student?.student_period ?? NONE);
  const [memo, setMemo] = useState(student?.memo ?? '');
  const [pending, setPendingState] = useState(false);
  const setPending = (value: boolean) => {
    setPendingState(value);
    onBusyChange(value);
  };
  const [error, setError] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [touched, setTouched] = useState(false);
  const saveKeeper = useRef(createSaveKeeper());
  const createId = useRef<string | null>(null);

  const trimmedName = trimSpaces(name);
  const nameError =
    charLength(trimmedName) < 1
      ? '이름을 입력해 주세요.'
      : charLength(trimmedName) > 50
        ? '이름은 50자 이내로 입력해 주세요.'
        : null;
  const memoError =
    charLength(trimSpaces(memo)) > 200
      ? '메모는 200자 이내로 입력해 주세요.'
      : null;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    if (pending || nameError || memoError) return;
    setPending(true);
    setError(null);
    setConflict(false);

    const fields = {
      name: trimmedName,
      student_period: period === NONE ? null : period,
      memo: trimSpaces(memo) || null,
      // 1차에서는 계정 연결 UI가 없으므로 기존 값을 그대로 보존한다.
      profile_id: base?.profile_id ?? null,
    };
    try {
      let saved: Student;
      if (base) {
        const payload = { ...fields, expected_revision: base.revision };
        saved = await studentInfoApi.updateStudent(base.id, {
          ...payload,
          save_id: saveKeeper.current.saveIdFor({ id: base.id, ...payload }),
        });
      } else {
        createId.current ??= crypto.randomUUID();
        const payload = { ...fields, id: createId.current };
        saved = await studentInfoApi.createStudent({
          ...payload,
          save_id: saveKeeper.current.saveIdFor(payload),
        });
      }
      saveKeeper.current.reset();
      toast.add({
        type: 'success',
        title: isEdit ? '학생 정보를 수정했어요.' : '학생을 추가했어요.',
        timeout: 3000,
      });
      onSaved(saved);
      onOpenChange(false);
    } catch (cause) {
      setError(errorMessage(cause, '저장하지 못했어요.'));
      setConflict(isErrorCode(cause, 'REVISION_CONFLICT'));
    } finally {
      setPending(false);
    }
  }

  async function reloadLatest() {
    if (!base || pending) return;
    setPending(true);
    try {
      const latest = await studentInfoApi.getStudent(base.id);
      setBase(latest);
      setName(latest.name);
      setPeriod(latest.student_period ?? NONE);
      setMemo(latest.memo ?? '');
      setConflict(false);
      setError(
        '최신 정보를 불러왔어요. 변경할 내용을 다시 입력한 뒤 저장해 주세요.',
      );
    } catch (cause) {
      setError(errorMessage(cause, '최신 정보를 불러오지 못했어요.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <DialogContent showCloseButton={!pending}>
      <form onSubmit={submit} className="grid gap-6" noValidate>
        <DialogHeader>
          <DialogTitle>
            {isEdit ? '학생 정보 수정' : '새 학생 추가'}
          </DialogTitle>
          <DialogDescription>
            동명이인은 구분 메모로 구별할 수 있어요.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="student-name">
              이름 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="student-name"
              value={name}
              autoFocus
              maxLength={60}
              autoComplete="off"
              aria-invalid={touched && nameError ? true : undefined}
              onChange={(event) => setName(event.target.value)}
            />
            {touched && nameError ? (
              <p className="text-xs text-destructive">{nameError}</p>
            ) : null}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="student-period">학년·시기</Label>
            <Select
              value={period}
              onValueChange={(value) =>
                setPeriod((value as string | null) ?? NONE)
              }
            >
              <SelectTrigger id="student-period" className="w-full">
                <SelectValue>
                  {(value: string) => (value === NONE ? '선택 안 함' : value)}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>선택 안 함</SelectItem>
                {STUDENT_PERIODS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="student-memo">구분 메모</Label>
            <Input
              id="student-memo"
              value={memo}
              placeholder="예: OO고 / 2026 겨울 상담"
              autoComplete="off"
              aria-invalid={memoError ? true : undefined}
              onChange={(event) => setMemo(event.target.value)}
            />
            <p
              className={
                memoError
                  ? 'text-xs text-destructive'
                  : 'text-xs text-muted-foreground'
              }
            >
              {memoError ?? `${charLength(trimSpaces(memo))}/200`}
            </p>
          </div>
        </div>

        {error ? (
          <div role="alert" className="grid gap-2 text-sm text-destructive">
            <p>{error}</p>
            {conflict ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit"
                disabled={pending}
                onClick={reloadLatest}
              >
                최신 정보 불러오기
              </Button>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            취소
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? (
              <LoaderCircle className="animate-spin" aria-hidden="true" />
            ) : null}
            {pending ? '저장 중' : isEdit ? '저장' : '추가'}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
