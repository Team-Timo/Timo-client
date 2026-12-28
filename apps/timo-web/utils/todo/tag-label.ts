export const TAG_LABEL_KEYS = [
  "dailyLife",
  "work",
  "exercise",
  "assignment",
  "additional",
] as const;

export type TagLabelKey = (typeof TAG_LABEL_KEYS)[number];

/**
 * 기본 태그 5종은 서버 tagId가 고정값으로 내려오므로,
 * 이름 문자열이 아닌 tagId로 매핑해 프론트에서 next-intl로 렌더링한다.
 */
const DEFAULT_TAG_ID_TO_LABEL_KEY: Record<number, TagLabelKey> = {
  1: "dailyLife",
  2: "work",
  3: "exercise",
  4: "assignment",
  5: "additional",
};

/**
 * tagId 매핑이 환경마다 어긋날 경우를 대비한 보조 수단.
 * 기본 태그는 모든 사용자가 공유하는 값이라 서버가 내려주는 한글 이름이 고정적이다.
 */
const DEFAULT_TAG_NAME_TO_LABEL_KEY: Record<string, TagLabelKey> = {
  일상: "dailyLife",
  업무: "work",
  운동: "exercise",
  과제: "assignment",
  기타: "additional",
};

export const getDefaultTagLabelKey = (tag: {
  tagId: number;
  name: string;
}): TagLabelKey | undefined =>
  DEFAULT_TAG_ID_TO_LABEL_KEY[tag.tagId] ??
  DEFAULT_TAG_NAME_TO_LABEL_KEY[tag.name];

export const isDefaultTagId = (tag: { tagId: number; name: string }): boolean =>
  getDefaultTagLabelKey(tag) !== undefined;
