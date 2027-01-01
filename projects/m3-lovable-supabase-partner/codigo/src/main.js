import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error('Faltan VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY');
const supabase = createClient(url, key);
const $ = (id) => document.getElementById(id);

async function load() {
  const { data } = await supabase.from('todos').select('task').order('id');
  $('list').replaceChildren(...(data ?? []).map((t) => Object.assign(document.createElement('li'), { textContent: t.task })));
}
async function run(fn) {
  const { error } = await fn();
  $('msg').textContent = error ? error.message : '';
  await load();
}
const credentials = () => ({ email: $('email').value, password: $('pass').value });
$('signup').onclick = () => run(() => supabase.auth.signUp(credentials()));
$('login').onclick = () => run(() => supabase.auth.signInWithPassword(credentials()));
$('logout').onclick = () => run(() => supabase.auth.signOut());
$('add').onclick = () => run(() => supabase.from('todos').insert({ task: $('task').value }));
load();
