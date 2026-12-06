import { Dictionary } from '../i18n.types';
import { AUTH_DICT } from './auth';
import { COMMON_DICT } from './common';
import { DISCHARGE_DICT } from './discharge';
import { HISFIX_A_DICT } from './hisfix-a';
import { HISFIX_B_DICT } from './hisfix-b';
import { LAYOUT_DICT } from './layout';
import { MISC_DICT } from './misc';
import { REPORTS_DICT } from './reports';
import { TICKETS_DICT } from './tickets';

// One file per feature area so keys stay grouped; keys are prefixed with the area name.
export const DICTIONARY: Dictionary = {
  ...COMMON_DICT,
  ...LAYOUT_DICT,
  ...AUTH_DICT,
  ...REPORTS_DICT,
  ...DISCHARGE_DICT,
  ...TICKETS_DICT,
  ...MISC_DICT,
  ...HISFIX_A_DICT,
  ...HISFIX_B_DICT
};
