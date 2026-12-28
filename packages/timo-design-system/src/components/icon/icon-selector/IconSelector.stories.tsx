import { useState } from "react";

import { IconSelector } from "./IconSelector";

import type { IconSelectorProps, TodoIconValue } from "./IconSelector";
import type { Meta, StoryObj } from "@storybook/react";

const ICON_LABELS: Record<TodoIconValue, string> = {
  ICON_1: "Daily",
  ICON_2: "Default",
  ICON_3: "Etc",
  ICON_4: "Relationship",
  ICON_5: "Rest",
  ICON_6: "Task",
  ICON_7: "Work",
  ICON_8: "Study",
};

const InteractiveDemo = (args: IconSelectorProps) => {
  const [selected, setSelected] = useState<TodoIconValue | null>(
    args.selected ?? null,
  );

  return (
    <IconSelector
      selected={selected}
      iconLabels={ICON_LABELS}
      removeLabel="Remove icon"
      onSelect={setSelected}
      onRemove={() => setSelected(null)}
    />
  );
};

const meta = {
  title: "Components/Icon/IconSelector",
  component: IconSelector,
  parameters: {
    layout: "centered",
    backgrounds: {
      default: "light-gray",
      values: [
        { name: "light-gray", value: "#F5F5F5" },
        { name: "white", value: "#FFFFFF" },
      ],
    },
  },
  argTypes: {
    selected: {
      control: "select",
      options: [
        "ICON_1",
        "ICON_2",
        "ICON_3",
        "ICON_4",
        "ICON_5",
        "ICON_6",
        "ICON_7",
        "ICON_8",
      ],
    },
  },
} satisfies Meta<typeof IconSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    selected: null,
    iconLabels: ICON_LABELS,
    removeLabel: "Remove icon",
    onSelect: () => {},
    onRemove: () => {},
  },
};

export const 선택됨: Story = {
  args: {
    selected: "ICON_1",
    iconLabels: ICON_LABELS,
    removeLabel: "Remove icon",
    onSelect: () => {},
    onRemove: () => {},
  },
};

export const Interactive: Story = {
  args: {
    selected: null,
    iconLabels: ICON_LABELS,
    removeLabel: "Remove icon",
    onSelect: () => {},
    onRemove: () => {},
  },
  render: (args) => <InteractiveDemo {...args} />,
};
