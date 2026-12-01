import { gsap, ScrollTrigger, $, $$, reduceMotion, finePointer } from './motion/core.js';
import { isArriving, openLift } from './motion/chrome.js';
import { toast, scramble } from './motion/interactions.js';

export async function intro() {
  const p = isArriving() ? openLift() : Promise.resolve();
  if (!reduceMotion) {
    const tl = gsap.timeline({ delay: isArriving() ? 0.35 : 0, defaults: { ease: 'expo.out' } });
    tl.from('.site-header', { yPercent: -100, opacity: 0, duration: 1.1, clearProps: 'transform,opacity' }, 0)
      .from('.contact-hero__top', { opacity: 0, x: -20, duration: 0.9 }, 0.1)
      .from('.contact-hero__top .rule', { scaleX: 0, duration: 1.4, ease: 'power3.inOut' }, 0.15)
      .from('.contact-hero__kicker', { opacity: 0, x: -16, duration: 0.9 }, 0.2)
      .from('.contact-hero__title', { yPercent: 40, opacity: 0, rotate: 1.5, transformOrigin: 'left bottom', duration: 1.3 }, 0.2)
      .from('.contact-hero__lead', { y: 24, opacity: 0, duration: 1.1 }, 0.4)
      .from('.dd--ct-star', { scale: 0, rotate: -90, opacity: 0, duration: 1.1, ease: 'back.out(2.2)' }, 0.6)
      .from('.dd--ct-spark', { scale: 0, opacity: 0, duration: 0.9, ease: 'back.out(2.5)' }, 0.8)
      .from('.telemetry-card', { y: 45, opacity: 0, rotate: (i) => (i - 1) * 2.5, duration: 1.1, stagger: 0.1 }, 0.5);
    // lead's cherry rule draws down after the text lands
    tl.fromTo('.contact-hero__lead', { '--rule': 0 }, { '--rule': 1, duration: 1, ease: 'power3.out' }, 0.5);
  }
  return p;
}

export function animate() {
  initForm();
  initCopyActions();
  initFaq();
  initTilt();
  initChipFeedback();

  if (reduceMotion) return;

  // section headings: slide up out of a mask
  gsap.utils.toArray('.contact-steps__head, .dispatch-head, .contact-channels__head').forEach((el) => {
    gsap.from(el.children, {
      y: 40, opacity: 0, duration: 1.2, stagger: 0.09, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%' },
    });
  });

  // steps: cards rise, big numbers slide in, arrows draw
  gsap.from('.step-card', {
    y: 60, opacity: 0, duration: 1.2, stagger: 0.14, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-steps__grid', start: 'top 85%' },
  });
  gsap.from('.step-card__no', {
    xPercent: -40, opacity: 0, duration: 1.2, stagger: 0.14, delay: 0.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-steps__grid', start: 'top 85%' },
  });
  gsap.utils.toArray('.step-card:not(:last-child)').forEach((c, i) => {
    gsap.fromTo(c, { '--arrow': 0 }, { '--arrow': 1, duration: 0.7, delay: 0.6 + i * 0.25, ease: 'back.out(2)',
      scrollTrigger: { trigger: '.contact-steps__grid', start: 'top 85%' } });
  });

  // form: card unfolds, then fields and chips cascade in
  const form = '.dispatch-form';
  gsap.from(form, {
    y: 70, opacity: 0, clipPath: 'inset(0 0 18% 0 round 22px)', duration: 1.4, ease: 'expo.out',
    scrollTrigger: { trigger: form, start: 'top 88%' },
  });
  gsap.from('.dispatch-form .form-group', {
    y: 24, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.25, ease: 'expo.out',
    scrollTrigger: { trigger: form, start: 'top 80%' },
  });
  gsap.from('.chip-toggle', {
    scale: 0.7, opacity: 0, duration: 0.7, stagger: 0.05, delay: 0.6, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.chip-group', start: 'top 90%' },
  });
  gsap.from('.timeline-option', {
    y: 14, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out',
    scrollTrigger: { trigger: '.timeline-group', start: 'top 90%' },
  });
  gsap.from('.dispatch-form__bar', {
    yPercent: -100, duration: 0.9, delay: 0.1, ease: 'expo.out',
    scrollTrigger: { trigger: form, start: 'top 88%' },
  });

  // channels: stagger, with a soft float on the arrows
  gsap.from('.channel-card', {
    y: 55, opacity: 0, rotate: (i) => (i % 2 ? 1.5 : -1.5), duration: 1.1, stagger: 0.1, ease: 'expo.out',
    scrollTrigger: { trigger: '.channels-grid', start: 'top 88%' },
  });

  // faq heading + list (same as about)
  gsap.from('.faq__title', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.faq__title', start: 'top 85%' } });
  gsap.from('.faq .qa', { y: 30, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: '.faq__list', start: 'top 85%' } });

  // closing CTA
  gsap.from('.contact-cta .script, .contact-cta__btns .btn', {
    y: 30, opacity: 0, duration: 1, stagger: 0.12, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact-cta', start: 'top 85%' },
  });

  // hero doodles drift on scroll
  gsap.to('.dd--ct-star', { y: 90, rotate: 40, ease: 'none', scrollTrigger: { trigger: '.contact-hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.dd--ct-spark', { y: 150, ease: 'none', scrollTrigger: { trigger: '.contact-hero', start: 'top top', end: 'bottom top', scrub: true } });
  // hero title drifts slightly slower than the page
  gsap.to('.contact-hero__head', { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.contact-hero', start: 'top top', end: 'bottom top', scrub: true } });
}

/* ───────── Pointer-reactive cards: soft spotlight + gentle tilt ───────── */
function initTilt() {
  if (reduceMotion || !finePointer) return;
  $$('.telemetry-card, .step-card, .channel-card').forEach((card) => {
    const tiltable = card.matches('.telemetry-card, .step-card');
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
      if (tiltable) gsap.to(card, { rotateY: (x - 0.5) * 6, rotateX: (0.5 - y) * 5, duration: 0.5, ease: 'power3.out', transformPerspective: 900, overwrite: 'auto' });
    });
    card.addEventListener('pointerleave', () => {
      if (tiltable) gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'expo.out', overwrite: 'auto' });
    });
  });
}

/* ───────── Tactile feedback on chips and timeline options ───────── */
function initChipFeedback() {
  if (reduceMotion) return;
  $$('.chip-toggle, .timeline-option').forEach((el) => {
    el.addEventListener('click', () => {
      gsap.fromTo(el, { scale: 0.92 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1.1, 0.45)', overwrite: 'auto' });
    });
  });
  $$('.form-input, .form-textarea').forEach((el) => {
    el.addEventListener('focus', () => {
      gsap.fromTo(el, { y: 0 }, { y: -2, duration: 0.35, ease: 'power3.out' });
    });
    el.addEventListener('blur', () => gsap.to(el, { y: 0, duration: 0.4, ease: 'power3.out' }));
  });
}

/* ───────── Dispatch brief interactive builder ───────── */
function initForm() {
  const form = $('#dispatch-form');
  if (!form) return;

  // Interactive chip selector
  const chips = $$('.chip-toggle', form);
  chips.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.classList.toggle('is-selected');
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  });

  // Interactive timeline options (single select radio group)
  const timelineBtns = $$('.timeline-option', form);
  const pick = (btn) => {
    timelineBtns.forEach((b) => {
      b.classList.remove('is-selected');
      b.setAttribute('aria-checked', 'false');
      b.tabIndex = -1;
    });
    btn.classList.add('is-selected');
    btn.setAttribute('aria-checked', 'true');
    btn.tabIndex = 0;
  };
  timelineBtns.forEach((btn, i) => {
    btn.tabIndex = btn.classList.contains('is-selected') ? 0 : -1;
    btn.addEventListener('click', () => pick(btn));
    btn.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      const next = timelineBtns[(i + d + timelineBtns.length) % timelineBtns.length];
      pick(next);
      next.focus();
    });
  });

  const nameEl = $('#sender-name');
  const emailEl = $('#sender-email');
  const submitBtn = $('#dispatch-submit');
  const setError = (input, id, msg) => {
    const el = $('#' + id);
    if (!input || !el) return;
    el.textContent = msg || '';
    el.classList.toggle('is-on', !!msg);
    if (msg) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };
  nameEl?.addEventListener('input', () => setError(nameEl, 'err-name', ''));
  emailEl?.addEventListener('input', () => setError(emailEl, 'err-email', ''));

  const copyReceiptBtn = $('#receipt-copy-btn');
  let currentBrief = '';
  copyReceiptBtn?.addEventListener('click', () => {
    navigator.clipboard.writeText(currentBrief)
      .then(() => toast('<span>copied!</span> brief copied to clipboard'))
      .catch(() => toast('<span>couldn’t copy</span> select the text and copy it manually'));
  });

  let sending = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    // Honeypot: bots fill the hidden field. Pretend success, send nothing.
    if ($('#sender-website')?.value) return;

    const name = (nameEl?.value || '').trim();
    const brand = ($('#sender-brand')?.value || '').trim();
    const email = (emailEl?.value || '').trim();
    const message = ($('#sender-brief')?.value || '').trim();

    setError(nameEl, 'err-name', name ? '' : 'please tell me your name');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    setError(emailEl, 'err-email', !email ? 'I need an email to reply to' : emailOk ? '' : 'that email doesn’t look right');
    const bad = !name ? nameEl : !emailOk ? emailEl : null;
    if (bad) {
      if (!reduceMotion) gsap.fromTo(bad, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1.2, 0.3)' });
      bad.focus();
      return;
    }

    const selectedServices = $$('.chip-toggle.is-selected', form)
      .map((c) => c.dataset.service || c.textContent.trim().replace(/\+$/, ''))
      .join(', ') || 'General Marketing & Strategy';
    const selectedTimeline = $('.timeline-option.is-selected', form)?.textContent.trim() || 'Flexible / In Discussion';

    currentBrief = [
      `Sender: ${name}${brand ? ` (${brand})` : ''}`,
      `Reply to: ${email}`,
      `Services: ${selectedServices}`,
      `Timeline: ${selectedTimeline}`,
      '',
      'Brief Overview:',
      message || '(Brief to be discussed on call)',
    ].join('\n');

    const subject = `Brief for Ankita: ${name}${brand ? ` — ${brand}` : ''}`;
    const mailtoUrl = `mailto:ankitashah.work@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(currentBrief)}`;

    sending = true;
    submitBtn?.setAttribute('disabled', '');
    const label = $('span', submitBtn);
    const oldLabel = label?.textContent;
    if (label) label.textContent = 'sending…';

    let saved = false;
    try {
      const res = await fetch('/api/briefs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, brand, email, services: selectedServices, timeline: selectedTimeline, message, website: $('#sender-website')?.value || '' }),
        signal: AbortSignal.timeout(8000),
      });
      saved = res.ok;
    } catch {}

    sending = false;
    submitBtn?.removeAttribute('disabled');
    if (label) label.textContent = oldLabel;

    const receipt = $('#dispatch-receipt');
    const preview = $('#receipt-preview');
    if (receipt && preview) {
      preview.textContent = currentBrief;
      receipt.classList.toggle('is-error', !saved);
      $('#receipt-title').textContent = saved ? 'your brief is in' : 'brief not saved';
      $('#receipt-stamp').textContent = saved ? 'saved' : 'not sent';
      $('#receipt-status').textContent = saved
        ? 'Got it. I’ll reply within 24–48 hours. Your mail app is opening with a copy.'
        : 'Something went wrong saving it. Please email it to me directly: copy the text below or open your mail app.';
      receipt.classList.add('is-visible');
      if (!reduceMotion) {
        gsap.from('#receipt-stamp', { scale: 2.4, rotate: 18, opacity: 0, duration: 0.5, delay: 0.35, ease: 'power4.in' });
        gsap.from('.dispatch-receipt__preview', { clipPath: 'inset(0 0 100% 0)', duration: 1, delay: 0.3, ease: 'power2.out' });
      }
      ScrollTrigger.refresh();
      receipt.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
    }

    toast(saved ? '<span>brief saved!</span> opening your mail client...' : '<span>couldn’t save</span> please send it by email');
    try { window.location.href = mailtoUrl; } catch {}
  });
}

/* ───────── One-click copy email buttons ───────── */
function initCopyActions() {
  $$('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const mail = btn.dataset.copyEmail || 'ankitashah.work@gmail.com';
      navigator.clipboard.writeText(mail).then(() => {
        toast(`<span>copied!</span> ${mail} copied to clipboard`);
      }).catch(() => {
        window.location.href = `mailto:${mail}`;
      });
    });
  });
}

/* ───────── FAQ accordions (same behaviour as about page) ───────── */
function initFaq() {
  $$('.faq .qa').forEach((d) => {
    const summary = $('summary', d);
    const body = $('.qa__a', d);
    const q = $('.qa__q', d);
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      if (reduceMotion) { d.open = !d.open; return; }
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: 0.6, ease: 'expo.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else {
        $$('.faq .qa[open]').forEach((o) => o !== d && $('summary', o).click());
        d.open = true;
        scramble(q, q.dataset.text || q.textContent, 1.2);
        gsap.from(body, { height: 0, opacity: 0, duration: 0.8, ease: 'expo.inOut', onComplete: () => { gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      }
    });
  });
}
