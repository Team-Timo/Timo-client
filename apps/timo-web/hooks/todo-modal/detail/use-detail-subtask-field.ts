import { useEffect, useRef, useState } from "react";

import type { DetailTodoSubtaskInput } from "@/components/todo-modal/detail/DetailTodoTaskFields";
import type { TodoSubtask } from "@/schemas/todo/todo-schema";
import type { KeyboardEvent } from "react";

import { syncDetailSubtaskInputs } from "@/utils/todo/detail-subtask-inputs";
import {
  addSubtaskInputOnEnter,
  removeSubtaskInputOnBackspace,
  splitSubtaskInputOnOverflow,
} from "@/utils/todo/subtask-input-list";
import {
  reorderSubtasks,
  restoreMovedSubtask,
} from "@/utils/todo/subtask-order";
import { SUBTASK_MAX_LENGTH } from "@/utils/todo/text-length";

const MAX_DETAIL_SUBTASK_COUNT = 10;

// 서버에 저장된 미완료 하위 태스크만 순서 변경 API로 옮길 수 있다
const isReorderableInput = (input: DetailTodoSubtaskInput) =>
  input.subtaskId !== null && !input.completed;

export interface DetailSubtaskReorder {
  inputId: number;
  previousInputIds: number[];
  subtaskId: number;
  newIndex: number;
}

export interface UseDetailSubtaskFieldParams {
  subtasks: TodoSubtask[];
}

export const useDetailSubtaskField = ({
  subtasks,
}: UseDetailSubtaskFieldParams) => {
  const nextInputId = useRef(0);
  const createInput = (value = ""): DetailTodoSubtaskInput => ({
    id: nextInputId.current++,
    subtaskId: null,
    completed: false,
    value,
  });

  const [subtaskInputs, setSubtaskInputs] = useState<DetailTodoSubtaskInput[]>(
    () =>
      subtasks.length > 0
        ? subtasks.map((subtask) => ({
            id: nextInputId.current++,
            subtaskId: subtask.subtaskId,
            completed: subtask.completed,
            value: subtask.content,
          }))
        : [createInput()],
  );
  const inputRefs = useRef<Array<HTMLTextAreaElement | null>>([]);
  const pendingFocusIndex = useRef<number | null>(null);

  // 자동 저장으로 추가된 하위 태스크도 모달을 닫지 않고 바로 옮길 수 있도록 subtaskId를 연결한다
  useEffect(() => {
    setSubtaskInputs((prev) => syncDetailSubtaskInputs(prev, subtasks));
  }, [subtasks]);

  useEffect(() => {
    if (pendingFocusIndex.current === null) return;

    const index = pendingFocusIndex.current;
    pendingFocusIndex.current = null;

    const element = inputRefs.current[index];
    if (!element) return;

    element.focus();
    const caretPosition = element.value.length;
    element.setSelectionRange(caretPosition, caretPosition);
  }, [subtaskInputs.length]);

  const registerInputRef =
    (index: number) => (element: HTMLTextAreaElement | null) => {
      inputRefs.current[index] = element;
    };

  const focusFirstInput = () => {
    const element = inputRefs.current[0];
    if (!element) return;

    element.focus();
    const caretPosition = element.value.length;
    element.setSelectionRange(caretPosition, caretPosition);
  };

  const handleInputChange = (id: number, value: string) => {
    setSubtaskInputs((prev) => {
      const index = prev.findIndex((subtask) => subtask.id === id);
      if (index === -1) return prev;

      const { entries, focusIndex } = splitSubtaskInputOnOverflow(
        prev,
        index,
        value,
        SUBTASK_MAX_LENGTH,
        createInput,
        MAX_DETAIL_SUBTASK_COUNT,
      );

      if (focusIndex !== null) pendingFocusIndex.current = focusIndex;
      return entries;
    });
  };

  const handleCompletedChange = (id: number, completed: boolean) => {
    setSubtaskInputs((prev) =>
      prev.map((subtask) =>
        subtask.id === id ? { ...subtask, completed } : subtask,
      ),
    );
  };

  const reorderInputs = (
    fromIndex: number,
    toIndex: number,
  ): DetailSubtaskReorder | null => {
    const movedInput = subtaskInputs[fromIndex];
    const result = reorderSubtasks(
      subtaskInputs,
      fromIndex,
      toIndex,
      isReorderableInput,
    );
    if (!result || movedInput?.subtaskId == null) return null;

    setSubtaskInputs(result.items);
    return {
      inputId: movedInput.id,
      previousInputIds: subtaskInputs.map((input) => input.id),
      subtaskId: movedInput.subtaskId,
      newIndex: result.newIndex,
    };
  };

  const restoreInputOrder = ({
    inputId,
    previousInputIds,
  }: Pick<DetailSubtaskReorder, "inputId" | "previousInputIds">) => {
    setSubtaskInputs((prev) =>
      restoreMovedSubtask(prev, inputId, previousInputIds, (input) => input.id),
    );
  };

  const handleInputKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLTextAreaElement>,
  ) => {
    if (event.key === "Enter" && !event.shiftKey) {
      if (event.nativeEvent.isComposing) return;

      event.preventDefault();

      setSubtaskInputs((prev) => {
        const { entries, focusIndex } = addSubtaskInputOnEnter(
          prev,
          index,
          createInput,
          MAX_DETAIL_SUBTASK_COUNT,
        );

        if (focusIndex !== null) pendingFocusIndex.current = focusIndex;
        return entries as DetailTodoSubtaskInput[];
      });
      return;
    }

    if (event.key === "Backspace") {
      const { entries, focusIndex } = removeSubtaskInputOnBackspace(
        subtaskInputs,
        index,
      );

      if (focusIndex !== null) {
        event.preventDefault();
        pendingFocusIndex.current = focusIndex;
        setSubtaskInputs(entries as DetailTodoSubtaskInput[]);
      }
    }
  };

  return {
    subtaskInputs,
    registerInputRef,
    handleInputChange,
    handleCompletedChange,
    handleInputKeyDown,
    focusFirstInput,
    reorderInputs,
    restoreInputOrder,
  };
};
