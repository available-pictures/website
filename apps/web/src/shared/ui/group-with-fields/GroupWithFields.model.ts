import * as React from "react";

import { GROUP_WITH_FIELDS_TYPES } from "./GroupWithFields.constants";

type BaseItem = {
  id: string;
};

export type SeparatorItem = {
  id?: string;
  title?: React.ReactNode;
  type: (typeof GROUP_WITH_FIELDS_TYPES)["SEPARATOR"];
};

export type DefaultItem = BaseItem & {
  title: React.ReactNode;
  description?: React.ReactNode;
  type?: (typeof GROUP_WITH_FIELDS_TYPES)["DEFAULT"];
};

export type GroupItem = DefaultItem | SeparatorItem;

export type GroupWithFieldsType =
  (typeof GROUP_WITH_FIELDS_TYPES)[keyof typeof GROUP_WITH_FIELDS_TYPES];

export const isSeparatorType = (type: string): type is typeof GROUP_WITH_FIELDS_TYPES.SEPARATOR =>
  type === GROUP_WITH_FIELDS_TYPES.SEPARATOR;

export const isSeparatorItem = (item: GroupItem): item is SeparatorItem =>
  !!item.type && isSeparatorType(item.type);

export const isDefaultType = (type?: string): type is typeof GROUP_WITH_FIELDS_TYPES.DEFAULT =>
  type === GROUP_WITH_FIELDS_TYPES.DEFAULT || !type;

export const isDefaultItem = (item: GroupItem): item is DefaultItem => isDefaultType(item.type);
