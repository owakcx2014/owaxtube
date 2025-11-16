import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const params = new URLSearchParams(location.search);
const vid = params.get('id');
const videoSection = document.getElementById('video-section');
const commentsList = document.getElementById('comments-list');
const commentBtn = document.getElementById('comment-btn');
const commentInput = document.getElementById('comment-input');

async function fetchVideo(){
  const { data } = await supabase.from('videos').select('*').eq('id', vid).single();
  if(!data){ videoSection.innerHTML = 'الفيديو غير موجود'; return; }
  const url = `https://YOUR_SUPABASE_PROJECT.supabase.co/storage/v1/object/public/videos/${encodeURIComponent(data.file_path)}`;
  videoSection.innerHTML = `
    <h2>${escapeHtml(data.title)}</h2>
    <video controls width="100%" src="${url}"></video>
    <p>${escapeHtml(data.description || '')}</p>
    <div>
      <button id="like-btn" class="btn">لايك</button>
      <button id="dislike-btn" class="btn">ديسلايك</button>
      <span id="likes-count" class="small"></span>
    </div>
  `;

  document.getElementById('like-btn').onclick = () => vote(1);
  document.getElementById('dislike-btn').onclick = () => vote(-1);
  loadCounts();
  loadComments();
}

async function loadCounts(){
  const { data } = await supabase.rpc('vote_counts', { vid: vid }).catch(()=>null);
  // If you didn't create rpc, do manual count:
  const likes = await supabase.from('likes').select('value').eq('video_id', vid);
  if(likes.error) return;
  let sum = (likes.data||[]).reduce((a,b)=>a+(b.value||0),0);
  document.getElementById('likes-count').textContent = `صافي الأصوات: ${sum}`;
}

async function vote(value){
  const user = (await supabase.auth.getUser()).data.user;
  if(!user){ alert('سجل دخول أولاً'); return; }
  // try insert or update
  const existing = await supabase.from('likes').select('*').eq('video_id', vid).eq('user_id', user.id).single();
  if(existing.error && existing.error.code !== 'PGRST116') {
    // ignore
  }
  if(existing.data){
    if(existing.data.value === value){
      // حذف التصويت (toggle off)
      await supabase.from('likes').delete().eq('id', existing.data.id);
    } else {
      await supabase.from('likes').update({ value }).eq('id', existing.data.id);
    }
  } else {
    await supabase.from('likes').insert([{ video_id: vid, user_id: user.id, value }]);
  }
  loadCounts();
}

async function loadComments(){
  const { data } = await supabase.from('comments').select('*').eq('video_id', vid).order('created_at', { ascending: false });
  commentsList.innerHTML = '';
  for(const c of data || []){
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `<div class="small">${new Date(c.created_at).toLocaleString()}</div><div>${escapeHtml(c.body)}</div>`;
    commentsList.appendChild(div);
  }
}

commentBtn.onclick = async () => {
  const user = (await supabase.auth.getUser()).data.user;
  if(!user) { alert('سجل دخول أولاً'); return; }
  const body = commentInput.value.trim();
  if(!body) return;
  await supabase.from('comments').insert([{ video_id: vid, user_id: user.id, body }]);
  commentInput.value = '';
  loadComments();
};

fetchVideo();
function escapeHtml(s){ if(!s) return ''; return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
