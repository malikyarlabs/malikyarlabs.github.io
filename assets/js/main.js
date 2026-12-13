'use strict';
document.documentElement.classList.add('js');
const toggle = document.querySelector('.menu-toggle');
const menu = document.querySelector('#nav-links');
const sectionLinks = [...menu.querySelectorAll('a[href^="#"]')];
toggle.hidden = false;
function closeMenu() {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}
toggle.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
sectionLinks.forEach(link => link.addEventListener('click', () => {
  closeMenu();
  if (window.matchMedia('(max-width: 790px)').matches) toggle.focus({preventScroll:true});
}));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) { closeMenu(); toggle.focus(); }
});
window.matchMedia('(max-width: 790px)').addEventListener('change', closeMenu);
function updateActive() {
  const offset = document.querySelector('.site-header').offsetHeight + 90;
  let current = 'home';
  document.querySelectorAll('main section[id]').forEach(section => {
    if (section.getBoundingClientRect().top <= offset) current = section.id;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4 && window.scrollY > 10) current = 'contact';
  sectionLinks.forEach(link => {
    const active = link.hash === `#${current}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
}
// Coalesce scroll and resize updates into one animation frame.
let framePending = false;
const progressBar = document.querySelector('.scroll-progress span');
const topLink = document.querySelector('.floating-top');
function updateScrollUI() {
  framePending = false;
  updateActive();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0})`;
  if (window.scrollY > 750) topLink.hidden = false;
  else if (document.activeElement !== topLink) topLink.hidden = true;
}
function queueScrollUI() {
  if (!framePending) { framePending = true; requestAnimationFrame(updateScrollUI); }
}
window.addEventListener('scroll', queueScrollUI, {passive:true});
window.addEventListener('resize', queueScrollUI);
if ('ResizeObserver' in window) new ResizeObserver(queueScrollUI).observe(document.querySelector('main'));
topLink.addEventListener('blur', queueScrollUI);
updateScrollUI();
updateActive();
document.querySelector('#year').textContent = new Date().getFullYear();

// Step 6 — accessible project filtering
const projectFilters = document.querySelector('.project-filters');
if (projectFilters) {
  const projectButtons = [...projectFilters.querySelectorAll('button[data-filter]')];
  const projectCards = [...document.querySelectorAll('.project-card')];
  const projectInvite = document.querySelector('.project-invite');
  const projectCount = document.querySelector('.project-count');
  projectFilters.hidden = false;
  projectButtons.forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    projectButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    projectCards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
      if (!card.hidden) count++;
    });
    projectInvite.hidden = filter !== 'all';
    projectCount.textContent = `${count} ${count === 1 ? 'project or initiative' : 'projects & initiatives'}`;
    updateActive();
  }));
}

// Step 7 — local enquiry preparation. No remote submission or storage.
const contactForm = document.querySelector('#contact-form');
const messageField = document.querySelector('#contact-message');
const draftPanel = document.querySelector('#contact-draft');
const draftText = document.querySelector('#draft-text');
const contactStatus = document.querySelector('#contact-status');
contactForm.hidden = false;
messageField.addEventListener('input', () => {
  document.querySelector('#message-count').textContent = `${messageField.value.length} / 2000 characters`;
});
contactForm.addEventListener('input', () => {
  draftPanel.hidden = true;
  draftText.value = '';
  contactStatus.textContent = '';
});
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const value = id => document.getElementById(id).value.trim();
  if (['contact-name','contact-subject','contact-message'].some(id => !value(id))) {
    contactStatus.textContent = 'Please enter a name, subject and project details, not only spaces.';
    return;
  }
  draftText.value = `Project enquiry — ${value('contact-subject')}\n\nName: ${value('contact-name')}\nEmail: ${value('contact-email')}\nProject type: ${value('contact-type')}\n\n${value('contact-message')}`;
  draftPanel.hidden = false;
  contactStatus.textContent = 'Draft prepared. Nothing has been sent. Copy or download it for later use.';
  draftText.focus();
});
document.querySelector('#copy-draft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftText.value);
    contactStatus.textContent = 'Draft copied. Nothing has been sent.';
  } catch {
    draftText.focus(); draftText.select();
    contactStatus.textContent = 'Clipboard access unavailable. Press Ctrl+C or use your device’s Copy command.';
  }
});
document.querySelector('#download-draft').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([draftText.value], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'malikyar-labs-enquiry.txt';
  document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  contactStatus.textContent = 'Text download requested. Nothing has been sent.';
});
const privacyDialog = document.querySelector('#privacy-dialog');
let privacyTrigger;
document.querySelectorAll('[data-privacy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => { privacyTrigger = button; privacyDialog.showModal(); });
});
privacyDialog.addEventListener('close', () => privacyTrigger?.focus());

// Step 8 — entrance motion is optional; content remains visible without JS.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('section-enter');
        reveal.unobserve(entry.target);
      }
    });
  }, {threshold: 0.08});
  document.querySelectorAll('.next-sections > section .section-heading, .about-panel, .mobile-roadmap').forEach(el => reveal.observe(el));
}
