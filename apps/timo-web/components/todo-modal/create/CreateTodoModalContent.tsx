"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { DeleteIcon } from "@repo/timo-design-system/icons";
import { Button, TodoToolbar } from "@repo/timo-design-system/ui";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useController, useForm } from "react-hook-form";

import type { CreateTodoRequest } from "@/schemas/todo/todo-schema";
import type { PriorityLevel } from "@repo/timo-design-system/ui";
import type { FieldErrors } from "react-hook-form";

import { TagLimitToastContainer } from "@/app/[locale]/(main)/(with-time-sidebar)/home/_containers/toast/TagLimitToastContainer";
import { OverlayModal } from "@/components/modal/OverlayModal";
import { AnimatedToast } from "@/components/toast/AnimatedToast";
import { TodoIconField } from "@/components/todo-modal/common/TodoIconField";
import { CreateTodoMemoField } from "@/components/todo-modal/create/CreateTodoMemoField";
import { CreateTodoTaskFields } from "@/components/todo-modal/create/CreateTodoTaskFields";
import { useTagField } from "@/hooks/todo-modal/common/use-tag-field";
import { useIconField } from "@/hooks/todo-modal/create/use-icon-field";
import { useRepeatField } from "@/hooks/todo-modal/create/use-repeat-field";
import { useSubtaskField } from "@/hooks/todo-modal/create/use-subtask-field";
import { useTimeField } from "@/hooks/todo-modal/create/use-time-field";
import { useTitleField } from "@/hooks/todo-modal/create/use-title-field";
import { createTodoRequestSchema } from "@/schemas/todo/todo-schema";
import { formatDateKey, formatShortDateLabel } from "@/utils/date/date";

const createDefaultValues = (defaultDate?: Date): CreateTodoRequest => ({
  icon: null,
  title: "",
  subtasks: [],
  date: formatDateKey(defaultDate ?? new Date()),
  duration: "00:00",
  priority: null,
  tagId: null,
  repeatType: "NONE",
  repeatWeekdays: [],
  repeatDayOfMonth: null,
  memo: null,
});

export interface CreateTodoModalContentProps {
  isOpen: boolean;
  onClose: () => void;
  onExited: () => void;
  defaultDate?: Date;
  onSubmit: (data: CreateTodoRequest) => void;
}

export const CreateTodoModalContent = ({
  isOpen,
  onClose,
  onExited,
  defaultDate,
  onSubmit,
}: CreateTodoModalContentProps) => {
  const t = useTranslations("Home");
  const tCommon = useTranslations("Common");
  const tToast = useTranslations("Toast");
  const [isRepeatDayErrorToastOpen, setIsRepeatDayErrorToastOpen] =
    useState(false);

  const { control, handleSubmit, reset, formState } =
    useForm<CreateTodoRequest>({
      resolver: zodResolver(createTodoRequestSchema),
      defaultValues: createDefaultValues(defaultDate),
    });

  const { field: dateField } = useController({ name: "date", control });
  const { field: memoField } = useController({ name: "memo", control });
  const { field: priorityField } = useController({
    name: "priority",
    control,
  });

  const iconField = useIconField({ control });
  const tagField = useTagField({ control });
  const timeField = useTimeField({ control });
  const repeatField = useRepeatField({ control });
  const subtaskField = useSubtaskField({ control });
  const titleField = useTitleField({ control });

  const dateValue = dateField.value
    ? new Date(`${dateField.value}T00:00:00`)
    : undefined;

  const handleFormSubmit = (data: CreateTodoRequest) => {
    onSubmit(data);

    reset(createDefaultValues(defaultDate));
    subtaskField.reset();
    timeField.resetTime();
    onClose();
  };

  const handleFormInvalid = (errors: FieldErrors<CreateTodoRequest>) => {
    if (errors.repeatDayOfMonth) {
      setIsRepeatDayErrorToastOpen(true);
    }
  };

  return (
    <>
      <OverlayModal
        isOpen={isOpen}
        onClose={onClose}
        onExited={onExited}
        ariaLabel={t("createModal.title")}
        className="m-1 w-[490px] items-center gap-2.5 px-5 py-3 md:m-0 md:px-6 md:py-4"
        feedback={
          <AnimatedToast
            isOpen={isRepeatDayErrorToastOpen}
            onClose={() => setIsRepeatDayErrorToastOpen(false)}
            message={tToast("repeatDayInvalid")}
          />
        }
      >
        <div className="flex w-full items-center justify-between">
          <p className="typo-body-sb-12 text-timo-blue-300">
            {t("createModal.title")}
          </p>
          <button
            type="button"
            aria-label={tCommon("close")}
            onClick={onClose}
            className="shrink-0"
          >
            <DeleteIcon />
          </button>
        </div>

        <div className="flex w-full flex-col items-start gap-3.5">
          <div className="flex w-full flex-col items-start gap-2">
            <TodoIconField
              icon={iconField.icon}
              isIconPanelOpen={iconField.isIconPanelOpen}
              addIconLabel={t("createModal.addIcon")}
              removeIconLabel={t("createModal.removeIcon")}
              iconLabels={{
                ICON_1: t("createModal.iconLabelDaily"),
                ICON_2: t("createModal.iconLabelDefault"),
                ICON_3: t("createModal.iconLabelEtc"),
                ICON_4: t("createModal.iconLabelRelationship"),
                ICON_5: t("createModal.iconLabelRest"),
                ICON_6: t("createModal.iconLabelTask"),
                ICON_7: t("createModal.iconLabelWork"),
                ICON_8: t("createModal.iconLabelStudy"),
              }}
              onOpenPanel={iconField.openIconPanel}
              onTogglePanel={iconField.toggleIconPanel}
              onSelectIcon={iconField.selectIcon}
              onRemoveIcon={iconField.removeIcon}
            />

            <CreateTodoTaskFields
              titleValue={titleField.title}
              titlePlaceholder={t("createModal.titlePlaceholder")}
              onTitleChange={titleField.handleTitleChange}
              onTitleEnter={subtaskField.focusFirstInput}
              subtaskInputs={subtaskField.subtaskInputs}
              subtaskPlaceholder={t("createModal.subtaskPlaceholder")}
              registerSubtaskInputRef={subtaskField.registerInputRef}
              onSubtaskInputChange={subtaskField.handleInputChange}
              onSubtaskInputKeyDown={subtaskField.handleInputKeyDown}
            />
          </div>

          <CreateTodoMemoField
            value={memoField.value ?? ""}
            placeholder={t("createModal.notePlaceholder")}
            onChange={memoField.onChange}
          />
        </div>

        <div className="flex w-full items-center justify-between">
          <TodoToolbar
            dateLabel={
              dateValue
                ? formatShortDateLabel(dateValue)
                : t("createModal.dateLabel")
            }
            date={dateValue}
            onDateChange={(next) => dateField.onChange(formatDateKey(next))}
            timeLabel={timeField.timeDisplay}
            timeOptions={timeField.timeOptions}
            time={timeField.duration}
            isTimeActive={Boolean(formState.dirtyFields.duration)}
            onTimeChange={timeField.handleDurationInputChange}
            selectedTime={timeField.selectedTime}
            onSelectTime={timeField.handleSelectTime}
            onTimeOpen={timeField.handleTimeSelectorOpen}
            aiRecommendedLabel={t("createModal.aiRecommended")}
            priority={priorityField.value ?? undefined}
            priorityLabels={{
              VERY_HIGH: tCommon("priority.VERY_HIGH"),
              HIGH: tCommon("priority.HIGH"),
              MEDIUM: tCommon("priority.MEDIUM"),
              LOW: tCommon("priority.LOW"),
            }}
            onSelectPriority={(level: PriorityLevel) =>
              priorityField.onChange(level)
            }
            tagLabel={tagField.selectedTagLabel ?? t("createModal.tagLabel")}
            tags={tagField.tagLabels}
            selectedTag={tagField.selectedTagLabel}
            addTagLabel={t("createModal.addTag")}
            onSelectTag={tagField.handleSelectTag}
            onAddTagClick={tagField.handleAddTagClick}
            hasMemo={(memoField.value ?? "").trim().length > 0}
            isRepeatActive={repeatField.isRepeatEffective}
            repeat={{
              frequencyHeading: t("createModal.repeatFrequencyHeading"),
              detailHeading: t("createModal.repeatDetailHeading"),
              options: [
                { frequency: "DAILY", label: t("createModal.repeatDaily") },
                { frequency: "WEEKLY", label: t("createModal.repeatWeekly") },
                {
                  frequency: "MONTHLY",
                  label: t("createModal.repeatMonthly"),
                },
              ],
              frequency: repeatField.uiRepeatFrequency,
              onFrequencyChange: repeatField.handleFrequencyChange,
              weekly: {
                weekdays: repeatField.weekdays,
                selectedWeekdayIds: repeatField.repeatWeekdays,
                onWeekdaysChange: repeatField.handleWeekdaysChange,
              },
              monthly: {
                repeatDayLabel: t("createModal.repeatDayUnit"),
                repeatDay: repeatField.repeatDay,
                onRepeatDayChange: repeatField.handleRepeatDayChange,
              },
            }}
          />

          <Button
            variant="primary"
            appearance="fill"
            size="m"
            className="w-auto shrink-0 px-4"
            disabled={!titleField.title.trim()}
            onClick={handleSubmit(handleFormSubmit, handleFormInvalid)}
          >
            {t("createModal.create")}
          </Button>
        </div>
      </OverlayModal>

      {tagField.isTagLimitToastOpen && (
        <TagLimitToastContainer onClose={tagField.closeTagLimitToast} />
      )}

      <AnimatedToast
        isOpen={timeField.isAiDurationErrorToastOpen}
        onClose={timeField.closeAiDurationErrorToast}
        message={tToast("aiDurationRecommendFailed")}
      />

      <AnimatedToast
        isOpen={tagField.isCreateTagErrorToastOpen}
        onClose={tagField.closeCreateTagErrorToast}
        message={tToast("tagCreateFailed")}
      />
    </>
  );
};
