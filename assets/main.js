/* Gallery TY · TY A&C — shared behaviour for every page */
(function () {
  var body = document.body,
      header = document.getElementById('siteHeader'),
      toggle = document.getElementById('navToggle'),
      menu = document.getElementById('menu'),
      reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header state */
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    if (toggle) toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open && menu) {
      var first = menu.querySelector('a');
      if (first) first.focus();
    }
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(!body.classList.contains('menu-open'));
    });
  }
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('menu-open')) {
      setMenu(false);
      if (toggle) toggle.focus();
    }
  });

  /* reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* newsletter subscribe → Google Form */
  var nlForm = document.querySelector('[data-newsletter]');
  if (nlForm) {
    var nlMsg = nlForm.querySelector('.nl-msg'),
        nlBtn = nlForm.querySelector('.nl-btn'),
        nlEmail = nlForm.querySelector('input[type="email"]'),
        nlConsent = nlForm.querySelector('input[type="checkbox"]'),
        nlBusy = false;

    function nlShow(text, kind) {
      if (!nlMsg) return;
      nlMsg.textContent = text;
      nlMsg.className = 'nl-msg' + (kind ? ' is-' + kind : '');
    }

    nlForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (nlBusy) return;

      var email = (nlEmail && nlEmail.value || '').trim(),
          action = nlForm.getAttribute('data-form-action'),
          entryEmail = nlForm.getAttribute('data-entry-email'),
          entryConsent = nlForm.getAttribute('data-entry-consent'),
          consentValue = nlForm.getAttribute('data-consent-value') || '동의';

      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) {
        nlShow('이메일 주소를 정확히 입력해 주세요.', 'err');
        if (nlEmail) nlEmail.focus();
        return;
      }
      if (nlConsent && !nlConsent.checked) {
        nlShow('개인정보 수집·이용에 동의해 주셔야 구독할 수 있습니다.', 'err');
        nlConsent.focus();
        return;
      }
      if (!action || !entryEmail) {
        nlShow('지금은 구독 신청을 받을 수 없습니다. official@tyanc.net으로 연락 주세요.', 'err');
        return;
      }

      nlBusy = true;
      nlBtn.disabled = true;
      nlShow('신청 중…');

      var body = new URLSearchParams();
      body.append(entryEmail, email);
      if (entryConsent) body.append(entryConsent, consentValue);

      fetch(action, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString()
      }).then(function () {
        nlShow('구독 신청이 완료되었습니다. 새 소식이 준비되면 메일로 전해드릴게요.', 'ok');
        nlForm.reset();
      }).catch(function () {
        nlShow('신청을 마치지 못했습니다. 잠시 후 다시 시도해 주세요.', 'err');
      }).finally(function () {
        nlBusy = false;
        nlBtn.disabled = false;
      });
    });
  }
})();
