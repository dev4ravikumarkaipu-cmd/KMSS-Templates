const root = document.documentElement;
const THEME_KEY = 'kmss-theme';
function setTheme(mode){
  root.setAttribute('data-theme', mode);
  localStorage.setItem(THEME_KEY, mode);
}
(function initTheme(){
  const saved = localStorage.getItem(THEME_KEY);
  if(saved){ setTheme(saved); }
})();
document.getElementById('themeToggle').addEventListener('click', ()=>{
  const current = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  setTheme(current);
});

const io = new IntersectionObserver((entries)=>{
  entries.forEach((entry)=>{
    if(entry.isIntersecting){
      const el = entry.target;
      const delay = Number(el.getAttribute('data-delay')||0);
      setTimeout(()=>{ el.classList.add('in'); }, delay);
      io.unobserve(el);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.card').forEach(el=> io.observe(el));

// ---- Footer year ----
document.getElementById('year').textContent = new Date().getFullYear();

// ---- Parallax veil ----
const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
if(!mediaQuery.matches){
  const veil = document.querySelector('.veil');
  window.addEventListener('mousemove', (e)=>{
    const dx = (e.clientX / window.innerWidth) - 0.5;
    const dy = (e.clientY / window.innerHeight) - 0.5;
    veil.style.transform = `translate3d(${dx*10}px, ${dy*6}px, 0)`;
  });
}

// ---- Search + Category filtering ----
const searchInput = document.getElementById('searchInput');
const chips = document.getElementById('chips');
let currentFilter = 'all';

function normalize(s){ return (s||'').toLowerCase().trim(); }

function applyFilters(){
  const q = normalize(searchInput.value);
  document.querySelectorAll('#templates .card').forEach(card=>{
    const name = normalize(card.dataset.name);
    const cat  = (card.dataset.category||'').trim();
    const matchText = !q || name.includes(q);
    const matchCat  = currentFilter==='all' || cat === currentFilter;
    card.style.display = (matchText && matchCat) ? '' : 'none';
  });
}

searchInput.addEventListener('input', applyFilters);

// keyboard focus for quick search with "/"
document.addEventListener('keydown', (e)=>{
  if(e.key === '/' && document.activeElement !== searchInput){
    e.preventDefault();
    searchInput.focus();
  }
});

chips.addEventListener('click', (e)=>{
  const btn = e.target.closest('.chip');
  if(!btn) return;
  chips.querySelectorAll('.chip').forEach(c=> c.classList.remove('chip-active'));
  btn.classList.add('chip-active');
  currentFilter = btn.dataset.filter || 'all';
  applyFilters();
});

// ---- Hover / Click Preview Modal ----
const modal = document.getElementById('previewModal');
const modalImg = document.getElementById('previewImage');
const modalTitle = document.getElementById('previewTitle');
const modalLink = document.getElementById('previewLink');
const closeBtn = document.querySelector('.preview-close');

function openPreview({src, title, href}){
  modalImg.src = src;
  modalTitle.textContent = title || 'Preview';
  if(href){ modalLink.href = href; }
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}
function closePreview(){
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  modalImg.src = '';
}

closeBtn.addEventListener('click', closePreview);
modal.querySelector('.preview-backdrop').addEventListener('click', closePreview);
document.addEventListener('keydown', (e)=>{ if(e.key === 'Escape') closePreview(); });

// show on hover and click
document.querySelectorAll('#templates .card').forEach(card=>{
  const img = card.querySelector('img');
  const title = card.querySelector('h3')?.textContent?.trim();
  const href = card.querySelector('.btn')?.getAttribute('href');

  let hoverTimer;
  card.addEventListener('click', ()=>{
    if(!img) return;
    hoverTimer = setTimeout(()=> openPreview({src: img.src, title, href}), 250);
  });
  card.addEventListener('mouseleave', ()=>{
    clearTimeout(hoverTimer);
    // only close if user hasn't hovered the modal
    if(!modal.matches('.open')) return;
    const rect = modal.getBoundingClientRect();
    // if mouse left the card and not over modal, close quickly
    // (simple heuristic)
    setTimeout(()=>{ if(!modal.matches(':hover')) closePreview(); }, 100);
  });

  // click opens immediately
  card.addEventListener('click', (e)=>{
    const isBtn = e.target.closest('.btn');
    if(isBtn) return; // let the link work
    if(!img) return;
    openPreview({src: img.src, title, href});
  });
});

document.getElementById('year').textContent = new Date().getFullYear();
