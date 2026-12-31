(function () {
	var T = function (s) { return (window.thI18n && window.thI18n[s]) || s; };
	// Анімації в обидва боки: блок програє появу щоразу, коли заходить в екран, і з того боку, звідки прийшов
	var lastY = window.scrollY, goingUp = false;
	window.addEventListener('scroll', function () { goingUp = window.scrollY < lastY; lastY = window.scrollY; }, { passive: true });
	var watchIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
		es.forEach(function (e) {
			var el = e.target;
			if (e.isIntersecting && e.intersectionRatio >= 0.12) {
				if (el.classList.contains('is-in')) return;
				el.setAttribute('data-from', goingUp ? 'top' : 'bottom');
				if (el._onIn) el._onIn(goingUp);
				el.classList.add('is-in');
			} else if (!e.isIntersecting) {
				el.classList.remove('is-in');
			}
		});
	}, { threshold: [0, 0.12] }) : null;
	var watch = function (el) { if (watchIO) watchIO.observe(el); else el.classList.add('is-in'); };
	// Мобільне меню
	var t = document.querySelector('.nav-toggle'), n = document.getElementById('site-nav');
	var closeNav = function () { if (!n) return; n.classList.remove('is-open'); if (t) t.setAttribute('aria-expanded', 'false'); };
	if (t && n) {
		t.addEventListener('click', function () {
			var open = n.classList.toggle('is-open');
			t.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
		n.addEventListener('click', function (e) { if (e.target.closest('a[href], [data-lead]')) closeNav(); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });
		document.addEventListener('click', function (e) { if (n.classList.contains('is-open') && !n.contains(e.target) && !t.contains(e.target)) closeNav(); });
	}

	// Фільтр каталогу на телефоні згорнутий, поки нічого не обрано
	var ft = document.querySelector('.filter-toggle'), ff = document.getElementById('catalog-filter');
	if (ft && ff) {
		if (ft.dataset.active === '0') ff.classList.add('is-collapsed'); else ft.setAttribute('aria-expanded', 'true');
		ft.addEventListener('click', function () {
			var open = ff.classList.toggle('is-collapsed') === false;
			ft.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	}

	// Галерея будинку
	document.querySelectorAll('[data-gallery]').forEach(function (g) {
		var main = g.querySelector('.gallery__img');
		g.querySelectorAll('.gallery__thumb').forEach(function (b) {
			b.addEventListener('click', function () {
				if (!main || !b.dataset.full) return;
				main.removeAttribute('srcset');
				main.src = b.dataset.full;
				g.querySelectorAll('.gallery__thumb').forEach(function (x) { x.classList.remove('is-active'); });
				b.classList.add('is-active');
			});
		});
	});

	// Оголошення: показуємо один раз, поки його не змінять в адмінці
	var a = document.querySelector('.announce');
	if (a) {
		var key = a.dataset.key, seen = false;
		try { seen = localStorage.getItem(key) === '1'; } catch (e) {}
		if (!seen) {
			// Плашка не налазить на повідомлення про cookies: чекаємо, поки його закриють
			var ck = document.getElementById('cookie-banner');
			var show = function () { setTimeout(function () { a.hidden = false; }, 1200); };
			var noConsent = true; try { noConsent = !localStorage.getItem('th_cookie'); } catch (e) {}
			if (a.classList.contains('announce--note') && ck && noConsent) {
				var mo = new MutationObserver(function () { if (ck.hidden) { mo.disconnect(); show(); } });
				mo.observe(ck, { attributes: true, attributeFilter: ['hidden'] });
			} else show();
			var close = function () {
				try { localStorage.setItem(key, '1'); } catch (e) {}
				if (a.classList.contains('announce--note')) { a.classList.add('is-out'); setTimeout(function () { a.hidden = true; }, 350); }
				else a.hidden = true;
			};
			a.querySelector('.announce__close').addEventListener('click', close);
			a.addEventListener('click', function (e) { if (e.target === a) close(); });
			document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
		}
	}
	// Генплан: підказка, мітки з кількістю вільних будинків, тап на телефоні
	document.querySelectorAll('[data-genplan]').forEach(function (gp) {
		var canvas = gp.querySelector('.gp__canvas'), svg = gp.querySelector('.gp__svg'),
			tip = gp.querySelector('.gp__tip'), pins = gp.querySelector('.gp__pins');
		if (!canvas || !svg || !tip) return;
		var vb = svg.viewBox.baseVal, touch = window.matchMedia('(hover: none)').matches, active = null;
		if (touch) gp.classList.add('is-touch');
		var zones = [].slice.call(gp.querySelectorAll('.gp__zone'));
		var focus = gp.classList.contains('gp--focus'), placed = [];

		zones.forEach(function (z) {
			var n = +z.dataset.free || 0, future = z.classList.contains('is-future');
			if (focus ? !z.classList.contains('is-focus') : (!n && !future)) return;
			var b = z.querySelector('path').getBBox(), p = document.createElement('span');
			p.className = 'gp__pin' + (n ? '' : ' gp__pin--future');
			p.textContent = n ? n : T('незабаром');
			if (focus && !n) p.textContent = z.dataset.name;
			var px = (b.x + b.width / 2 - vb.x) / vb.width * 100, py = (b.y + b.height / 2 - vb.y) / vb.height * 100;
			// Сусідні майбутні черги показуємо однією міткою
			if (!n && placed.some(function (q) { return q.f && Math.abs(q.x - px) < 6 && Math.abs(q.y - py) < 8; })) return;
			placed.push({ x: px, y: py, f: !n });
			p.style.left = px + '%';
			p.style.top = py + '%';
			pins.appendChild(p);
			z._pin = p;
		});

		function set(cls, v) { var el = tip.querySelector(cls); if (el) el.textContent = v || ''; }
		function place(x, y) {
			var k = gp._k || 1, r = canvas.getBoundingClientRect(), w = tip.offsetWidth / k, h = tip.offsetHeight / k;
			var lx = Math.max(w / 2 + 10 / k, Math.min(r.width / k - w / 2 - 10 / k, (x - r.left) / k)), ly = (y - r.top) / k;
			tip.classList.toggle('is-below', ly < h + 30 / k);
			tip.style.left = lx + 'px';
			tip.style.top = ly + 'px';
		}
		function show(z, x, y) {
			if (active && active !== z) { active.classList.remove('is-active'); if (active._pin) active._pin.classList.remove('is-active'); }
			active = z;
			z.classList.add('is-active');
			if (z._pin) z._pin.classList.add('is-active');
			set('.gp__tip-name', z.dataset.name);
			set('.gp__tip-state', z.dataset.state);
			set('.gp__tip-price', z.dataset.price);
			set('.gp__tip-completion', z.dataset.completion);
			tip.querySelector('.gp__tip-link').href = z.dataset.catalog || z.getAttribute('href');
			tip.hidden = false;
			place(x, y);
		}
		function hide() {
			if (active) { active.classList.remove('is-active'); if (active._pin) active._pin.classList.remove('is-active'); }
			active = null;
			tip.hidden = true;
		}
		function center(z) { var b = z.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height * 0.35]; }

		zones.forEach(function (z) {
			z.addEventListener('mousemove', function (e) {
				if (touch) return;
				if (active !== z) show(z, e.clientX, e.clientY); else place(e.clientX, e.clientY);
			});
			z.addEventListener('mouseleave', function () { if (!touch) hide(); });
			z.addEventListener('focus', function () { var c = center(z); show(z, c[0], c[1]); });
			z.addEventListener('blur', function () { if (!touch) hide(); });
			z.addEventListener('click', function (e) {
				if (touch && active !== z) { e.preventDefault(); var c = center(z); show(z, c[0], c[1]); }
			});
		});
		document.addEventListener('click', function (e) {
			if (touch && active && !e.target.closest('.gp__zone') && !e.target.closest('.gp__tip')) hide();
		});

		// Сторінка черги: плавно наближаємо план до своєї черги
		var fz = focus && gp.querySelector('.gp__zone.is-focus');
		if (fz && window.matchMedia('(min-width: 821px)').matches) {
			var fb = fz.querySelector('path').getBBox();
			var ox = (fb.x + fb.width / 2 - vb.x) / vb.width * 100, oy = (fb.y + fb.height / 2 - vb.y) / vb.height * 100;
			var k = Math.max(1.4, Math.min(2.4, 0.45 * vb.width / Math.max(fb.width, fb.height * 1.48)));
			canvas.style.transformOrigin = ox + '% ' + oy + '%';
			gp._k = k;
			gp.style.setProperty('--s', (1 / k).toFixed(3));
			requestAnimationFrame(function () { requestAnimationFrame(function () { canvas.style.transform = 'scale(' + k + ')'; }); });
		}

		var sc = gp.querySelector('.gp__scroll');
		if (sc && sc.scrollWidth > sc.clientWidth) {
			var target = focus && gp.querySelector('.gp__zone.is-focus');
			if (target) {
				var b = target.querySelector('path').getBBox();
				sc.scrollLeft = (b.x + b.width / 2) / vb.width * sc.scrollWidth - sc.clientWidth / 2;
			} else {
				sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
			}
		}
	});
	// Google Analytics після згоди на cookies
	function loadGA() {
		if (!window.thGA || window._thGA) return;
		window._thGA = true;
		var sc = document.createElement('script');
		sc.async = true;
		sc.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(window.thGA);
		document.head.appendChild(sc);
		window.dataLayer = window.dataLayer || [];
		window.gtag = function () { window.dataLayer.push(arguments); };
		window.gtag('js', new Date());
		window.gtag('config', window.thGA, { anonymize_ip: true });
	}
	function getConsent() { try { return localStorage.getItem('th_cookie'); } catch (e) { return null; } }
	var banner = document.getElementById('cookie-banner');
	if (getConsent() === 'all') loadGA();
	if (banner) {
		if (!getConsent()) setTimeout(function () { banner.hidden = false; }, 900);
		banner.querySelectorAll('[data-cookie]').forEach(function (b) {
			b.addEventListener('click', function () {
				try { localStorage.setItem('th_cookie', b.dataset.cookie); } catch (e) {}
				banner.hidden = true;
				if (b.dataset.cookie === 'all') loadGA();
			});
		});
		document.querySelectorAll('[data-cookie-open]').forEach(function (b) {
			b.addEventListener('click', function () { banner.hidden = false; });
		});
	}

	// Вікно «Замовити дзвінок»
	var modal = document.getElementById('lead-modal'), lastFocus = null;
	var leadTitle = modal && modal.querySelector('#lead-modal-title'), leadTitle0 = leadTitle ? leadTitle.textContent : '';
	function openLead(subject, house, title) {
		if (!modal) return false;
		lastFocus = document.activeElement;
		var f = modal.querySelector('form');
		// Заголовок вікна такий самий, як кнопка, яку натиснули
		var tt = (title || '').replace(/\s+/g, ' ').trim();
		if (tt.length > 40 || tt.length < 4) tt = '';
		if (leadTitle) leadTitle.textContent = tt || leadTitle0;
		var srcIn = f && f.querySelector('[name="source"]');
		if (srcIn) { if (!srcIn.dataset.base) srcIn.dataset.base = srcIn.value; srcIn.value = tt ? srcIn.dataset.base.replace(leadTitle0, tt) : srcIn.dataset.base; }
		var subj = modal.querySelector('[data-lead-subject]');
		if (subj) subj.textContent = subject || T('Залиште номер, і менеджер зателефонує, щоб домовитися про перегляд.');
		if (f) {
			f.querySelector('[data-lead-house]').value = house || 0;
			f.classList.remove('is-done');
			f.querySelector('.lead-form__done').hidden = true;
		}
		modal.hidden = false;
		document.documentElement.classList.add('is-locked');
		setTimeout(function () { var i = modal.querySelector('input[name="name"]'); if (i) i.focus(); }, 50);
		return true;
	}
	function closeLead() {
		if (!modal || modal.hidden) return;
		modal.hidden = true;
		document.documentElement.classList.remove('is-locked');
		if (lastFocus) lastFocus.focus();
	}
	document.querySelectorAll('[data-lead]').forEach(function (b) {
		b.addEventListener('click', function (e) {
			if (openLead(b.dataset.subject, b.dataset.house, b.textContent)) e.preventDefault();
		});
	});
	if (modal) {
		modal.querySelector('.lead-modal__close').addEventListener('click', closeLead);
		modal.addEventListener('click', function (e) { if (e.target === modal) closeLead(); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLead(); });
	}

	// Відправка форм заявки без перезавантаження
	document.querySelectorAll('[data-lead-form]').forEach(function (f) {
		var err = f.querySelector('.lead-form__error'), btn = f.querySelector('.lead-form__submit');
		function showErr(m) { err.textContent = m; err.hidden = !m; }
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var phone = f.querySelector('[name="phone"]'), consent = f.querySelector('[name="consent"]');
			if ((phone.value.replace(/\D+/g, '')).length < 10) { showErr(T('Вкажіть номер телефону повністю, наприклад 067 123 45 67.')); phone.focus(); return; }
			if (!consent.checked) { showErr(T('Потрібна згода на обробку персональних даних.')); consent.focus(); return; }
			showErr('');
			btn.disabled = true;
			var data = new FormData(f);
			data.append('ajax', '1');
			fetch(f.getAttribute('action'), { method: 'POST', body: data, credentials: 'same-origin' })
				.then(function (r) { return r.json().catch(function () { return { success: false }; }); })
				.then(function (r) {
					btn.disabled = false;
					if (!r.success) { showErr((r.data && r.data.message) || T('Не вдалося надіслати. Зателефонуйте нам, будь ласка.')); return; }
					f.classList.add('is-done');
					f.querySelector('.lead-form__done').hidden = false;
					f.reset();
					if (window.gtag) window.gtag('event', 'generate_lead', { form: data.get('source') });
				})
				.catch(function () { btn.disabled = false; showErr(T('Немає зв\'язку. Спробуйте ще раз або зателефонуйте нам.')); });
		});
	});
	if (/[?&]lead=ok/.test(location.search)) {
		var f0 = document.querySelector('[data-lead-form]');
		if (f0) { f0.classList.add('is-done'); f0.querySelector('.lead-form__done').hidden = false; }
	}
	// Контакти: інтерактивна карта завантажується лише за кліком
	document.querySelectorAll('[data-map]').forEach(function (box) {
		var b = box.querySelector('.contacts-map__load');
		if (!b) return;
		b.addEventListener('click', function () {
			var f = document.createElement('iframe');
			f.src = box.dataset.map;
			f.title = 'Карта: Таунхауси у П\'ятихатках';
			f.loading = 'lazy';
			f.referrerPolicy = 'no-referrer-when-downgrade';
			box.innerHTML = '';
			box.appendChild(f);
		});
	});
	// Внутрішні сторінки: поява блоків, лічильники, лінія технології
	var motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var body = document.querySelector('.page-body__text');
	if (body && motion && 'IntersectionObserver' in window) {
		document.documentElement.classList.add('js-rv');
		var groups = ['.th-facts > div', '.th-dist li', '.th-cards .th-card', '.th-steps li', '.th-check li', '.th-badges li', '.th-layers li', '.th-note', '.th-figure', '.page-body__text > h2', '.route-scheme'];
		var io = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (!e.isIntersecting) return;
				e.target.classList.add('is-in');
				io.unobserve(e.target);
			});
		}, { rootMargin: '0px 0px -8% 0px' });
		groups.forEach(function (sel) {
			body.querySelectorAll(sel).forEach(function (el, i) {
				el.classList.add('rv');
				el.style.transitionDelay = (Math.min(i, 8) * 70) + 'ms';
				watch(el);
			});
		});

		// Лічильники в цифрах: «300 м», «15 хв»
		var co = new IntersectionObserver(function (es) {
			es.forEach(function (e) {
				if (!e.isIntersecting) return;
				co.unobserve(e.target);
				var el = e.target, m = el.textContent.match(/^(\d+)(.*)$/);
				if (!m) return;
				var to = +m[1], rest = m[2], t0 = null;
				function step(t) {
					if (!t0) t0 = t;
					var k = Math.min(1, (t - t0) / 1200), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
					el.textContent = v + rest;
					if (k < 1) requestAnimationFrame(step);
				}
				el.textContent = '0' + rest;
				requestAnimationFrame(step);
			});
		}, { threshold: .6 });
		body.querySelectorAll('.th-facts b').forEach(function (b) { co.observe(b); });
	}
	var layers = document.querySelector('.th-layers');
	if (layers) {
		var items = layers.querySelectorAll('li');
		var onScroll = function () {
			var r = layers.getBoundingClientRect(), mid = window.innerHeight * 0.6;
			var p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
			layers.style.setProperty('--p', p.toFixed(3));
			items.forEach(function (li) { li.classList.toggle('is-on', li.getBoundingClientRect().top < mid); });
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		onScroll();
	}

	// Тема: сонце і півмісяць, вибір запам'ятовуємо
	var root = document.documentElement;
	document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
		var sync = function () {
			var dark = root.getAttribute('data-theme') === 'dark';
			var l = dark ? T('Світла тема') : T('Темна тема');
			b.setAttribute('aria-label', l); b.title = l;
			b.setAttribute('aria-pressed', dark ? 'true' : 'false');
		};
		sync();
		b.addEventListener('click', function () {
			var dark = root.getAttribute('data-theme') !== 'dark';
			var apply = function () {
				if (dark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
				try { localStorage.setItem('th_theme', dark ? 'dark' : 'light'); } catch (e) {}
				sync();
				document.dispatchEvent(new CustomEvent('th:theme', { detail: dark }));
			};
			var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			if (!document.startViewTransition || still || document.visibilityState !== 'visible') { apply(); return; }
			// Ніч накриває сайт колом від кнопки, ранок так само
			var r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
			var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
			var vt = document.startViewTransition(apply);
			vt.ready.then(function () {
				root.animate({ clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
					{ duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' });
			}).catch(function () {});
			vt.finished.catch(function () {});
		});
	});

	// «Контакти» в меню: панель з телефоном, адресою і соцмережами
	var nav = document.getElementById('site-nav'), tpl = document.getElementById('nav-contacts');
	if (nav && tpl && nav.dataset.contactsUrl) {
		var norm = function (u) { return (u || '').replace(/^https?:\/\/[^/]+/, '').replace(/\/+$/, ''); };
		var cu = norm(nav.dataset.contactsUrl);
		[].slice.call(nav.querySelectorAll('a')).some(function (a) {
			if (norm(a.getAttribute('href')) !== cu) return false;
			var li = a.parentNode;
			li.classList.add('has-contacts');
			li.appendChild(tpl.content.cloneNode(true));
			li.querySelectorAll('.nav-contacts [data-lead]').forEach(function (b) {
				b.addEventListener('click', function (e) { if (openLead()) e.preventDefault(); });
			});
			return true;
		});
	}

	// Ярлички тягнуться до курсора
	if (motion && window.matchMedia('(hover: hover)').matches) {
		document.querySelectorAll('[data-magnet]').forEach(function (el) {
			el.addEventListener('mousemove', function (e) {
				var r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
				el.style.transform = 'translate(' + (dx * 0.18).toFixed(1) + 'px,' + (dy * 0.25).toFixed(1) + 'px)';
			});
			el.addEventListener('mouseleave', function () { el.style.transform = ''; });
		});
	}

	// Головна: дизайни злітаються з боків, схема проїзду заїжджає при прокрутці
	var fx = document.querySelectorAll('[data-fly],[data-slide]');
	if (fx.length && motion && 'IntersectionObserver' in window) {
		root.classList.add('js-fx');
		document.querySelectorAll('[data-fly]').forEach(function (box) {
			var items = box.children, n = items.length;
			[].forEach.call(items, function (el, i) {
				// Верхній ряд з двох, нижній з чотирьох: ліві летять зліва, праві справа
				var left = n === 6 ? [true, false, true, true, false, false][i] : i % 2 === 0;
				el.style.setProperty('--fx', (left ? -1 : 1) * (160 + (i % 3) * 40) + 'px');
				el.style.setProperty('--fy', (i < 2 ? -30 : 40) + 'px');
				el.style.setProperty('--d', (i * 0.06).toFixed(2) + 's');
			});
		});
		document.querySelectorAll('[data-fly]').forEach(function (box) {
			box._onIn = function (up) {
				[].forEach.call(box.children, function (el, i) { el.style.setProperty('--fy', (up ? -1 : 1) * (i < 2 ? 30 : 50) + 'px'); });
			};
		});
		fx.forEach(watch);
	}

	// Прев'ю при наведенні на посилання: фото розгортається біля курсора
	var hoverDev = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	var peekLinks = document.querySelectorAll('[data-preview]');
	if (motion && hoverDev && peekLinks.length) {
		var peek = document.createElement('div'), pimg = document.createElement('img');
		peek.className = 'hover-peek'; peek.setAttribute('aria-hidden', 'true');
		pimg.alt = ''; peek.appendChild(pimg); document.body.appendChild(peek);
		var tx = 0, ty = 0, cx = 0, cy = 0, vx = 0, raf = 0, on = false;
		var loop = function () {
			var nx = cx + (tx - cx) * 0.18, ny = cy + (ty - cy) * 0.18;
			vx = nx - cx; cx = nx; cy = ny;
			peek.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px) rotate(' + Math.max(-8, Math.min(8, vx * 0.6)).toFixed(2) + 'deg)';
			if (on || Math.abs(tx - cx) > 0.5) raf = requestAnimationFrame(loop); else raf = 0;
		};
		var cur = null;
		var target = function (e) {
			var w = peek.offsetWidth, h = peek.offsetHeight;
			var x = e.clientX + 28, y = e.clientY + 24;
			var sub = cur && cur.closest('.sub-menu');
			if (sub) { x = sub.getBoundingClientRect().right + 18; y = e.clientY - h / 2; }
			if (x + w > innerWidth - 12) x = e.clientX - w - 28;
			if (y + h > innerHeight - 12) y = e.clientY - h - 24;
			tx = x; ty = y;
		};
		peekLinks.forEach(function (a) {
			if (a.closest('.has-contacts') || a.parentNode.classList.contains('menu-item-has-children')) return;
			var src = a.getAttribute('data-preview');
			a.addEventListener('mouseenter', function (e) {
				cur = a;
				if (pimg.getAttribute('src') !== src) pimg.src = src;
				target(e);
				if (!on) { cx = tx; cy = ty; }
				on = true; peek.classList.add('is-on');
				if (!raf) raf = requestAnimationFrame(loop);
			});
			a.addEventListener('mousemove', target);
			a.addEventListener('mouseleave', function () { on = false; peek.classList.remove('is-on'); });
			a.addEventListener('click', function () { on = false; peek.classList.remove('is-on'); });
		});
		window.addEventListener('scroll', function () { if (on) { on = false; peek.classList.remove('is-on'); } }, { passive: true });
	}

	// Головні кнопки тягнуться до курсора
	if (motion && hoverDev) {
		document.querySelectorAll('.btn--sun:not([data-magnet]), .btn--pine').forEach(function (el) {
			el.addEventListener('mousemove', function (e) {
				var r = el.getBoundingClientRect();
				el.style.translate = ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + 'px';
			});
			el.addEventListener('mouseleave', function () { el.style.translate = ''; });
		});
	}

	// Заголовки секцій на головній з'являються по словах; картки будинків розгортаються
	if (motion && 'IntersectionObserver' in window && document.body.classList.contains('home')) {
		root.classList.add('js-fx');
		var heads = [].slice.call(document.querySelectorAll('.site-main .section-title, .cta__title')).filter(function (h) {
			return !h.closest('.build, .family, .guests') && !h.children.length;
		});
		heads.forEach(function (h) {
			var words = h.textContent.trim().split(/\s+/);
			h.textContent = '';
			words.forEach(function (w, i) {
				var o = document.createElement('span'), inner = document.createElement('span');
				o.className = 'tw-w'; inner.textContent = w; inner.style.setProperty('--i', i);
				o.appendChild(inner); h.appendChild(o);
				if (i < words.length - 1) h.appendChild(document.createTextNode(' '));
			});
			h.classList.add('tw');
		});
		document.querySelectorAll('[data-unfold]').forEach(function (g) {
			[].forEach.call(g.children, function (c, i) { c.style.setProperty('--d', (i % 3 * 0.09 + Math.floor(i / 3) * 0.05).toFixed(2) + 's'); });
		});
		heads.concat([].slice.call(document.querySelectorAll('[data-unfold],[data-rise]'))).forEach(watch);
	}

	// Ніч: світлячки над галявиною і зорі над лісом у нижньому блоці
	function nightSky(host, opt) {
		var c = document.createElement('canvas'), ctx = c.getContext('2d');
		c.className = 'night-sky'; c.setAttribute('aria-hidden', 'true');
		host.insertBefore(c, host.firstChild);
		var W = 0, H = 0, dpr = Math.min(2, window.devicePixelRatio || 1), parts = [], stars = [], shoot = null, run = false, vis = false, mx = -9999, my = -9999, t0 = 0;
		var sprite = document.createElement('canvas'); sprite.width = sprite.height = 64;
		var sg = sprite.getContext('2d'), gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
		gr.addColorStop(0, 'rgba(255,248,190,1)'); gr.addColorStop(.25, 'rgba(240,230,120,.55)'); gr.addColorStop(1, 'rgba(220,240,120,0)');
		sg.fillStyle = gr; sg.fillRect(0, 0, 64, 64);
		function size() {
			W = host.offsetWidth; H = host.offsetHeight;
			c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			parts = []; stars = [];
			for (var i = 0; i < (opt.flies || 0); i++) parts.push({ x: Math.random() * W, y: H * (.2 + Math.random() * .8), a: Math.random() * 6.28, v: .2 + Math.random() * .45, r: 7 + Math.random() * 9, ph: Math.random() * 6.28, f: .6 + Math.random() * 1.4 });
			for (var j = 0; j < (opt.stars || 0); j++) stars.push({ x: Math.random() * W, y: Math.random() * H * .75, r: Math.random() * 1.3 + .3, ph: Math.random() * 6.28, f: .5 + Math.random() * 2 });
		}
		function frame(t) {
			if (!run) return;
			var dt = Math.min(50, t - (t0 || t)); t0 = t;
			ctx.clearRect(0, 0, W, H);
			stars.forEach(function (s) {
				var a = .35 + .65 * Math.pow(Math.sin(t / 1000 * s.f + s.ph) * .5 + .5, 2);
				ctx.fillStyle = 'rgba(230,238,255,' + a.toFixed(2) + ')';
				ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
			});
			if (opt.stars) {
				if (!shoot && Math.random() < .0025) shoot = { x: Math.random() * W * .7, y: Math.random() * H * .3, l: 0 };
				if (shoot) {
					shoot.l += dt * .9;
					var sx = shoot.x + shoot.l, sy = shoot.y + shoot.l * .38, g = ctx.createLinearGradient(sx - 120, sy - 46, sx, sy);
					g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.9)');
					ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx - 120, sy - 46); ctx.lineTo(sx, sy); ctx.stroke();
					if (shoot.l > W * .5) shoot = null;
				}
			}
			ctx.globalCompositeOperation = 'lighter';
			parts.forEach(function (p) {
				p.a += (Math.random() - .5) * .25;
				var dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy);
				// Світлячки цікаві: тягнуться до курсора, але не ближче ніж на 40 px
				if (d < 220 && d > 40) { p.x += dx / d * .55; p.y += dy / d * .55; }
				else if (d <= 40) { p.x -= dx / d * 1.2; p.y -= dy / d * 1.2; }
				p.x += Math.cos(p.a) * p.v * dt / 16; p.y += Math.sin(p.a) * p.v * dt / 16;
				if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y < H * .1) p.a = 1.57; if (p.y > H + 20) p.y = H * .3;
				var a = Math.pow(Math.sin(t / 1000 * p.f + p.ph) * .5 + .5, 3);
				ctx.globalAlpha = .15 + a * .85;
				ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
			});
			ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
			requestAnimationFrame(frame);
		}
		function update() {
			var want = vis && root.getAttribute('data-theme') === 'dark';
			if (want && !run) { if (!W) size(); run = true; t0 = 0; requestAnimationFrame(frame); }
			if (!want) run = false;
		}
		new IntersectionObserver(function (es) { vis = es[0].isIntersecting; update(); }).observe(host);
		document.addEventListener('th:theme', update);
		window.addEventListener('resize', function () { if (W) size(); });
		host.addEventListener('mousemove', function (e) { var r = host.getBoundingClientRect(), k = r.width ? W / r.width : 1; mx = (e.clientX - r.left) * k; my = (e.clientY - r.top) * k; });
		host.addEventListener('mouseleave', function () { mx = my = -9999; });
		// Клік розганяє світлячків
		host.addEventListener('click', function (e) {
			var r = host.getBoundingClientRect(), k = r.width ? W / r.width : 1, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k;
			parts.forEach(function (p) { var d = Math.hypot(p.x - x, p.y - y); if (d < 260) { p.a = Math.atan2(p.y - y, p.x - x); p.v = 2.4; setTimeout(function () { p.v = .2 + Math.random() * .45; }, 700); } });
		});
	}
	if (motion && 'IntersectionObserver' in window) {
		var hero = document.querySelector('.aerial'), ctaBox = document.querySelector('.cta');
		if (hero) nightSky(hero, { flies: 46, stars: 0 });
		if (ctaBox) nightSky(ctaBox, { flies: 12, stars: 140 });
		document.querySelectorAll('.gp__canvas').forEach(function (gc) { nightSky(gc, { flies: 18, stars: 0 }); });
	}

	// Перший екран рухається за курсором: фото в один бік, плашка в інший
	var aer = document.querySelector('.aerial');
	if (aer && motion && hoverDev) {
		var am = aer.querySelector('.aerial__media'), ap = aer.querySelector('.aerial__panel');
		aer.addEventListener('mousemove', function (e) {
			var kx = e.clientX / innerWidth - .5, ky = e.clientY / innerHeight - .5;
			if (am) am.style.translate = (kx * -22).toFixed(1) + 'px ' + (ky * -14).toFixed(1) + 'px';
			if (ap) ap.style.translate = (kx * 10).toFixed(1) + 'px ' + (ky * 6).toFixed(1) + 'px';
		});
		aer.addEventListener('mouseleave', function () { if (am) am.style.translate = ''; if (ap) ap.style.translate = ''; });
	}

	// Картки нахиляються за курсором, по них біжить відблиск
	if (motion && hoverDev) {
		document.querySelectorAll('.design, .house-card').forEach(function (cd) {
			cd.addEventListener('mousemove', function (e) {
				var r = cd.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
				cd.style.setProperty('--ry', ((px - .5) * 10).toFixed(2) + 'deg');
				cd.style.setProperty('--rx', ((.5 - py) * 8).toFixed(2) + 'deg');
				cd.style.setProperty('--gx', (px * 100).toFixed(0) + '%');
				cd.style.setProperty('--gy', (py * 100).toFixed(0) + '%');
			});
			cd.addEventListener('mouseleave', function () { ['--rx', '--ry'].forEach(function (k) { cd.style.removeProperty(k); }); });
		});
	}

	// Лінія прогресу прокрутки
	var bar = document.createElement('div');
	bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
	var onProg = function () { var h = document.documentElement.scrollHeight - innerHeight; bar.style.setProperty('--p', h > 0 ? (window.scrollY / h).toFixed(4) : 0); };
	window.addEventListener('scroll', onProg, { passive: true }); onProg();

	// Мітки генплану вистрибують по черзі
	document.querySelectorAll('[data-rise]').forEach(function (w) {
		w._onIn = function () { w.querySelectorAll('.gp__pin').forEach(function (p, i) { p.style.setProperty('--k', i); }); };
	});

	// Ціну на першому екрані навмисно не анімуємо: скриншот посеред лічильника показав би неправильну ціну

})();
