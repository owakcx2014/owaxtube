import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const uploadBtn = document.getElementById('upload-btn');
const fileInput = document.getElementById('file');
const titleInput = document.getElementById('title');
const descInput = document.getElementById('description');
const status = document.getElementById('status');

async function getUser(){
  const { data } = await supabase.auth.getUser();
  return data.user;
}

uploadBtn.onclick = async () => {
  const user = await getUser();
  if(!user){ status.textContent = 'يجب تسجيل الدخول أولاً'; return; }
  const file = fileInput.files[0];
  if(!file){ status.textContent = 'اختر ملف فيديو'; return; }
  const path = `${user.id}/${Date.now()}_${file.name}`;
  status.textContent = 'جاري الرفع...';
  const { data, error: upErr } = await supabase.storage.from('videos').upload(path, file, { cacheControl: '3600', upsert: false });
  if(upErr){ status.textContent = 'فشل في الرفع'; console.error(upErr); return; }

  // سجل في جدول videos
  const { error: dbErr } = await supabase.from('videos').insert([{
    user_id: user.id,
    title: titleInput.value || file.name,
    description: descInput.value || '',
    file_path: path
  }]);
  if(dbErr){ status.textContent = 'فشل في تسجيل الفيديو'; console.error(dbErr); return; }

  status.textContent = 'تم الرفع بنجاح!';
  setTimeout(()=> location.href = 'index.html', 1000);
};
