// Mobile navigation and copyright year.
const menu = document.getElementById('menu');
const links = document.getElementById('links');
function closeMenu(){ links.classList.remove('open'); menu.setAttribute('aria-expanded','false'); }
menu.addEventListener('click', () => { const open = links.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open)); });
links.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if(event.key === 'Escape') closeMenu(); });
document.getElementById('year').textContent = new Date().getFullYear();
