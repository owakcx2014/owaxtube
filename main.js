import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// theme toggle
const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;
themeToggle.onclick = () => {
  const cur = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', cur === 'dark' ? 'dark' : 'light');
  localStorage.setItem('theme', cur);
};
const saved = localStorage.getItem('theme') || 'light';
root.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');

// load videos
const grid = document.getElementById('videos-grid');

async function loadVideos(){
  const { data, error } = await supabase
    .from('videos')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  if(error){ grid.innerHTML = 'حدث خطأ في جلب الفيديوهات'; console.error(error); return; }
  grid.innerHTML = '';
  for(const v of data){
    const url = `https://OwaxTube.supabase.co/storage/v1/object/public/videos/${encodeURIComponent(v.file_path)}`;
    const card = document.createElement('div');
    card.className = 'card video-card';
    card.innerHTML = `
      <a href="watch.html?id=${v.id}">
        <video width="100%" height="140" src="${url}" preload="metadata"></video>
      </a>
      <div class="meta">
        <div>
          <div><strong>${escapeHtml(v.title)}</strong></div>
          <div class="small">${new Date(v.created_at).toLocaleString()}</div>
        </div>
      </div>
    `;
    grid.appendChild(card);
  }
}
loadVideos();

// helper
function escapeHtml(s){ if(!s) return ''; return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
