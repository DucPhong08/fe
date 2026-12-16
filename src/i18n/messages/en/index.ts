import type vi from '../vi';
import common from './common.json';
import auth from './auth.json';
import dashboard from './dashboard.json';
import validation from './validation.json';
import users from './users.json';
import settings from './settings.json';
import showcase from './showcase.json';
import table from './table.json';

const messages = {
  common,
  auth,
  dashboard,
  validation,
  users,
  settings,
  showcase,
  table,
} satisfies typeof vi;
export default messages;
