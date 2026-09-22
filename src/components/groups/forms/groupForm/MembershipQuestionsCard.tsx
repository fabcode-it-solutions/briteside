'use client';

import { DraftQuestion, QuestionMeta } from '@/types/group';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { GripVertical, HelpCircle, Plus, Trash2, X } from 'lucide-react';
import { useRef, useState } from 'react';

const QUESTION_TYPES: { value: QuestionMeta['type']; label: string }[] = [
  { value: 'text', label: 'Text answer' },
  { value: 'yes_no', label: 'Yes / No' },
  { value: 'single_choice', label: 'Single choice' },
  { value: 'multi_choice', label: 'Multiple choice' },
];

function buildDefaultMeta(type: QuestionMeta['type']): QuestionMeta {
  if (type === 'single_choice' || type === 'multi_choice') return { type, options: [''] };
  if (type === 'text') return { type };
  return { type: 'yes_no' };
}

interface QuestionRowProps {
  question: DraftQuestion;
  index: number;
  disabled: boolean;
  onUpdate: (localId: string, patch: Partial<Omit<DraftQuestion, 'localId'>>) => void;
  onRemove: (localId: string) => void;
  onDragStart: (index: number) => void;
  onDragOver: (index: number) => void;
  onDragEnd: () => void;
  dragOver: boolean;
}

function QuestionRow({
  question,
  index,
  disabled,
  onUpdate,
  onRemove,
  onDragStart,
  onDragOver,
  onDragEnd,
  dragOver,
}: QuestionRowProps) {
  const [optionInput, setOptionInput] = useState('');

  const handleTypeChange = (type: QuestionMeta['type']) => {
    onUpdate(question.localId, { meta: buildDefaultMeta(type) });
  };

  const handleAddOption = () => {
    const trimmed = optionInput.trim();
    if (!trimmed) return;
    const meta = question.meta;
    if (meta.type !== 'single_choice' && meta.type !== 'multi_choice') return;
    const existing = meta.options ?? [];
    if (existing.includes(trimmed)) return;
    onUpdate(question.localId, { meta: { ...meta, options: [...existing, trimmed] } });
    setOptionInput('');
  };

  const handleRemoveOption = (opt: string) => {
    const meta = question.meta;
    if (meta.type !== 'single_choice' && meta.type !== 'multi_choice') return;
    onUpdate(question.localId, {
      meta: { ...meta, options: meta.options.filter(o => o !== opt) },
    });
  };

  const inputClass =
    'flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:border-green-500 disabled:opacity-50 disabled:cursor-not-allowed';

  return (
    <div
      draggable={!disabled}
      onDragStart={() => onDragStart(index)}
      onDragOver={e => {
        e.preventDefault();
        onDragOver(index);
      }}
      onDragEnd={onDragEnd}
      className={`rounded-lg border border-border bg-card p-3 space-y-3 transition-all ${dragOver ? 'border-green-500 bg-green-500/5' : ''}`}
    >
      {/* Row header */}
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-1 cursor-grab text-muted-foreground hover:text-foreground disabled:cursor-default"
          disabled={disabled}
          aria-label="Drag to reorder"
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <div className="flex-1 space-y-2">
          <input
            type="text"
            placeholder="Question text…"
            value={question.questionText}
            disabled={disabled}
            onChange={e => onUpdate(question.localId, { questionText: e.target.value })}
            className={inputClass}
          />

          <select
            value={question.meta.type}
            disabled={disabled}
            onChange={e => handleTypeChange(e.target.value as QuestionMeta['type'])}
            className={`${inputClass} pr-8`}
          >
            {QUESTION_TYPES.map(t => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>

          {question.meta.type === 'text' && (
            <input
              type="text"
              placeholder="Placeholder hint (optional)"
              value={(question.meta as { type: 'text'; placeholder?: string }).placeholder ?? ''}
              disabled={disabled}
              onChange={e =>
                onUpdate(question.localId, {
                  meta: { type: 'text', placeholder: e.target.value || undefined },
                })
              }
              className={inputClass}
            />
          )}

          {(question.meta.type === 'single_choice' || question.meta.type === 'multi_choice') && (
            <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {(question.meta as { type: string; options: string[] }).options.map(opt => (
                  <span
                    key={opt}
                    className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium"
                  >
                    {opt}
                    {!disabled && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(opt)}
                        className="text-muted-foreground hover:text-destructive"
                        aria-label={`Remove option ${opt}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add option…"
                  value={optionInput}
                  disabled={disabled}
                  onChange={e => setOptionInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleAddOption())}
                  className={inputClass}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled || !optionInput.trim()}
                  onClick={handleAddOption}
                >
                  Add
                </Button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onRemove(question.localId)}
          className="mt-1 text-muted-foreground hover:text-destructive disabled:opacity-40"
          aria-label="Remove question"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Active toggle */}
      <div className="flex items-center gap-2 pl-6">
        <button
          type="button"
          disabled={disabled}
          role="switch"
          aria-checked={question.isActive}
          onClick={() => onUpdate(question.localId, { isActive: !question.isActive })}
          className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${question.isActive ? 'bg-green-500' : 'bg-muted'}`}
        >
          <span
            className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${question.isActive ? 'translate-x-4' : 'translate-x-0'}`}
          />
        </button>
        <span className="text-xs text-muted-foreground">
          {question.isActive ? 'Active' : 'Inactive'}
        </span>
      </div>
    </div>
  );
}

export interface MembershipQuestionsCardProps {
  questions: DraftQuestion[];
  disabled?: boolean;
  onChange: (questions: DraftQuestion[]) => void;
}

export function MembershipQuestionsCard({
  questions,
  disabled = false,
  onChange,
}: MembershipQuestionsCardProps) {
  const dragIndexRef = useRef<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const addQuestion = () => {
    const next: DraftQuestion = {
      localId: crypto.randomUUID(),
      questionText: '',
      sortOrder: questions.length,
      isActive: true,
      meta: { type: 'text' },
    };
    onChange([...questions, next]);
  };

  const updateQuestion = (localId: string, patch: Partial<Omit<DraftQuestion, 'localId'>>) => {
    onChange(questions.map(q => (q.localId === localId ? { ...q, ...patch } : q)));
  };

  const removeQuestion = (localId: string) => {
    onChange(questions.filter(q => q.localId !== localId).map((q, i) => ({ ...q, sortOrder: i })));
  };

  const handleDragStart = (index: number) => {
    dragIndexRef.current = index;
  };

  const handleDragOver = (index: number) => {
    setDragOverIndex(index);
  };

  const handleDragEnd = () => {
    if (dragIndexRef.current !== null && dragOverIndex !== null) {
      const from = dragIndexRef.current;
      const to = dragOverIndex;
      if (from !== to) {
        const reordered = [...questions];
        const [moved] = reordered.splice(from, 1);
        reordered.splice(to, 0, moved);
        onChange(reordered.map((q, i) => ({ ...q, sortOrder: i })));
      }
    }
    dragIndexRef.current = null;
    setDragOverIndex(null);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base">Membership Questions</CardTitle>
            {questions.length > 0 && (
              <Badge variant="outline" className="text-xs">
                {questions.filter(q => q.isActive).length} active
              </Badge>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Prospective members will answer these questions before joining or subscribing.
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {questions.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-6 text-center text-muted-foreground">
            <HelpCircle className="h-8 w-8 opacity-30" />
            <p className="text-sm">No questions yet. Add one below.</p>
          </div>
        ) : (
          questions.map((q, i) => (
            <QuestionRow
              key={q.localId}
              question={q}
              index={i}
              disabled={disabled}
              onUpdate={updateQuestion}
              onRemove={removeQuestion}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragEnd={handleDragEnd}
              dragOver={dragOverIndex === i}
            />
          ))
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={addQuestion}
          className="w-full border-dashed"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Question
        </Button>
      </CardContent>
    </Card>
  );
}
