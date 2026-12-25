// What stands in for the extension: a script that Vite bundles and
// with-questions.ts runs in a world of its own in the page, where it
// starts `screen` and this module. No test imports it.
import { start } from '@/lifecycle';
import { questions } from '@/questions';
import { screen } from '@/screen';

start((life) => {
  screen(life, new URL(location.href));
  questions(life, new URL(location.href));
});
