import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const email = document.getElementById('email');
const password = document.getElementById('password');
const signin = document.getElementById('signin');
const signup = document.getElementById('signup');
const msg = document.getElementById('msg');

signup.onclick = async () => {
  const { user, error } = await supabase.auth.signUp({ email: email.value, password: password.value });
  if(error) msg.textContent = error.message; else msg.textContent = 'تم إرسال رابط التفعيل إلى بريدك (إن وجد).';
};

signin.onclick = async () => {
  const { user, error } = await supabase.auth.signInWithPassword({ email: email.value, password: password.value });
  if(error) msg.textContent = error.message; else {
    msg.textContent = 'تم تسجيل الدخول';
    setTimeout(()=> location.href = 'index.html', 700);
  }
};
