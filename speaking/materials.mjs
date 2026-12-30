// Selected entries from the teacher's nine handouts. Do not assign an entry
// just because its topic matches the name of an activity.
import {entries as hobby} from './ideas-hobby.mjs?v=7';
import {entries as goals} from './ideas-goals.mjs?v=7';
import {entries as company} from './ideas-company.mjs?v=7';
export const materials=[...hobby,...goals,...company];
export const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d')
  .replace(/['’‘]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
