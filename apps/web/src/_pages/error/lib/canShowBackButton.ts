import { EXCLUDE_SHOW_BACK_BUTTON_STATUS } from "../model";

export function canShowBackButton(status: number) {
  return !EXCLUDE_SHOW_BACK_BUTTON_STATUS.includes(status);
}
