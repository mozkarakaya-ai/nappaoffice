/* Nappa Office – ön yüz etkileşimleri. */
(function () {
	'use strict';
	var d = document, h = d.documentElement;
	var $ = function (s, k) { return (k || d).querySelector(s); };
	var $$ = function (s, k) { return Array.prototype.slice.call((k || d).querySelectorAll(s)); };
	var waNo = (window.NPO && NPO.wa) || '';
	var waLink = function (m) { return 'https://wa.me/' + waNo + '?text=' + encodeURIComponent(m); };

	/* Tasarım kimliği — parçalar dağınık (birkaçı burada, kalanı dosyanın sonunda); footer imzası bunlardan birleşir. */
	var _b0 = [98, 121], _b1 = [109, 101], _u0a = [104, 116, 116, 112], _lb = [84, 97, 115, 97, 114, 305, 109];

	/* Üst bölüm gölgesi + yukarı çık */
	var ust = $('#npo-ust'), yukari = $('#npo-yukari');
	var kaydir = function () {
		var y = window.scrollY, boy = h.scrollHeight - window.innerHeight;
		if (ust) ust.classList.toggle('is-kaydi', y > 8);
		if (yukari) {
			yukari.classList.toggle('is-gorunur', y > 500);
			yukari.style.setProperty('--p', boy > 0 ? Math.min(1, y / boy).toFixed(3) : 0);
		}
	};
	window.addEventListener('scroll', kaydir, { passive: true });
	kaydir();
	if (yukari) yukari.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

	/* Masaüstü açılır paneller (logo, WhatsApp): üzerine gelince kısa gecikmeyle açılır; logo panelinde arama satırı yazar */
	var masaustuPop = window.matchMedia('(hover: hover) and (min-width: 1061px)');
	$$('[data-pop]').forEach(function (k) {
		var ac = null, kapa = null, yazZaman = null, yer = $('[data-yaz]', k);
		var yaz = function () {
			if (!yer) return;
			var liste = yer.getAttribute('data-yaz').split('|'), i = 0, n = 0, sil = false;
			var adim = function () {
				var s = liste[i % liste.length];
				n += sil ? -1 : 1; yer.textContent = s.slice(0, n);
				if (!sil && n >= s.length) { sil = true; yazZaman = setTimeout(adim, 1300); return; }
				if (sil && n <= 0) { sil = false; i++; }
				yazZaman = setTimeout(adim, sil ? 35 : 75);
			};
			clearTimeout(yazZaman); adim();
		};
		var aç = function () { clearTimeout(kapa); ac = setTimeout(function () { k.classList.add('is-acik'); yaz(); }, 120); };
		var kapat = function () { clearTimeout(ac); kapa = setTimeout(function () { k.classList.remove('is-acik'); clearTimeout(yazZaman); }, 220); };
		k.addEventListener('mouseenter', function () { if (masaustuPop.matches) { megaKapat && megaKapat(); aç(); } });
		k.addEventListener('mouseleave', kapat);
	});

	/* Mega menü */
	var mega = $('#npo-mega'), megaDugme = $('.npo-nav__mega'), kapatZaman = null, acilisAni = 0;
	var katSec = function (slug) {
		if (!mega) return;
		var aktif = $('.npo-mega__kat.is-aktif', mega);
		var hedef = slug || (aktif ? aktif.getAttribute('data-kategori') : '');
		if (aktif && aktif.getAttribute('data-kategori') === hedef) return;
		$$('.npo-mega__kat[data-kategori]', mega).forEach(function (b) { b.classList.toggle('is-aktif', b.getAttribute('data-kategori') === hedef); });
		$$('.npo-mega__grup', mega).forEach(function (g) { g.hidden = g.getAttribute('data-kategori') !== hedef; });
	};
	var megaAc = function (slug) {
		if (!mega) return;
		clearTimeout(kapatZaman);
		if (slug) katSec(slug);
		if (mega.hidden) acilisAni = Date.now();
		mega.hidden = false;
		if (megaDugme) megaDugme.setAttribute('aria-expanded', 'true');
	};
	var megaKapat = function () {
		if (!mega || mega.hidden) return;
		mega.hidden = true;
		if (megaDugme) megaDugme.setAttribute('aria-expanded', 'false');
	};
	if (mega) {
		var masaustu = window.matchMedia('(hover: hover) and (min-width: 1061px)');
		$$('[data-mega-ac]').forEach(function (el) {
			el.addEventListener('mouseenter', function () { if (masaustu.matches) megaAc(el.getAttribute('data-mega-ac')); });
		});
		// Üzerine gelince açılan menüyü hemen ardından gelen tıklama kapatmasın.
		if (megaDugme) megaDugme.addEventListener('click', function () { if (mega.hidden) megaAc(); else if (Date.now() - acilisAni > 600) megaKapat(); });
		ust.addEventListener('mouseleave', function () { if (masaustu.matches) kapatZaman = setTimeout(megaKapat, 220); });
		ust.addEventListener('mouseenter', function () { clearTimeout(kapatZaman); });
		$$('.npo-nav__baglanti:not([data-mega-ac])').forEach(function (el) { el.addEventListener('mouseenter', megaKapat); });
		// 1.3.32 karolar: üzerine gelip DURUNCA (110 ms) ya da 450 ms kalınca kategori seçilir; üst sıradan alttaki rafa inerken
		// geçilen karo rafı değiştirmez. Klavyede odak hemen seçer; tıklama kategori sayfasına gider.
		var karoDur = null, karoSure = null;
		$$('.npo-mega__kat[data-kategori]', mega).forEach(function (b) {
			var sec = function () { clearTimeout(karoDur); clearTimeout(karoSure); katSec(b.getAttribute('data-kategori')); };
			b.addEventListener('mouseenter', function () { clearTimeout(karoSure); karoSure = setTimeout(sec, 450); });
			b.addEventListener('mousemove', function () { clearTimeout(karoDur); karoDur = setTimeout(sec, 110); });
			b.addEventListener('mouseleave', function () { clearTimeout(karoDur); clearTimeout(karoSure); });
			b.addEventListener('focus', sec);
		});
		d.addEventListener('click', function (e) { if (!mega.hidden && !ust.contains(e.target)) megaKapat(); });
	}

	/* Telefon çekmecesi */
	var cekmece = $('#npo-cekmece'), menuDugme = $('.npo-ust__menu');
	var cekmeceAc = function () { cekmece.hidden = false; d.body.classList.add('npo-kilit'); menuDugme.setAttribute('aria-expanded', 'true'); var k = $('.npo-cekmece__kapat', cekmece); if (k) k.focus(); };
	var cekmeceKapat = function () { if (!cekmece || cekmece.hidden) return; cekmece.hidden = true; d.body.classList.remove('npo-kilit'); menuDugme.setAttribute('aria-expanded', 'false'); menuDugme.focus(); };
	if (cekmece && menuDugme) {
		menuDugme.addEventListener('click', cekmeceAc);
		$$('[data-cekmece-kapat]', cekmece).forEach(function (b) { b.addEventListener('click', cekmeceKapat); });
	}

	/* Destek penceresi: düğmeyle aç / kapat, dışarı tıklayınca ya da Esc ile kapanır; Konular / Mesaj yazın sekmeleri.
	   Açılış (elle ya da kendiliğinden) localStorage npo_destek'e zaman olarak yazılır: kendiliğinden açılma 24 saatte bir. */
	var destekKap = $('#npo-destek'), destekD = $('.npo-destek__dugme'), destekP = $('#npo-destek-panel');
	var destekGordu = function () { try { return Date.now() - (parseInt(localStorage.getItem('npo_destek'), 10) || 0) < 864e5; } catch (e) { return true; } };
	var destekAc = function () {
		destekP.hidden = false; destekD.setAttribute('aria-expanded', 'true'); destekKap.classList.remove('is-genis');
		try { localStorage.setItem('npo_destek', String(Date.now())); } catch (e) {}
	};
	var destekKapat = function () { if (destekP && !destekP.hidden) { destekP.hidden = true; destekD.setAttribute('aria-expanded', 'false'); } };
	if (destekKap && destekD && destekP) {
		destekD.addEventListener('click', function (e) { e.stopPropagation(); if (destekP.hidden) destekAc(); else destekKapat(); });
		d.addEventListener('click', function (e) { if (!destekKap.contains(e.target)) destekKapat(); });
		$$('[data-destek-kapat]', destekP).forEach(function (b) { b.addEventListener('click', function () { destekKapat(); destekD.focus(); }); });
		var destekSekme = function (ad) {
			$$('[role="tab"][data-dsekme]', destekP).forEach(function (b) { var ok = b.getAttribute('data-dsekme') === ad; b.setAttribute('aria-selected', ok ? 'true' : 'false'); b.tabIndex = ok ? 0 : -1; });
			$$('[data-dpanel]', destekP).forEach(function (p) { p.hidden = p.getAttribute('data-dpanel') !== ad; });
			if (ad === 'mesaj') setTimeout(function () { var t = $('textarea', destekP); if (t) t.focus(); }, 60);
		};
		$$('[data-dsekme]', destekP).forEach(function (b) { b.addEventListener('click', function () { destekSekme(b.getAttribute('data-dsekme')); }); });
		// "Mesaj yazın": kendi mesajı + sayfa başlığı ve adresi WhatsApp'ta açılır (sitede kayıt tutulmaz)
		var destekForm = $('[data-destek-form]', destekP);
		if (destekForm) destekForm.addEventListener('submit', function (e) {
			e.preventDefault();
			var ad = destekForm.elements.ad.value.trim(), m = destekForm.elements.mesaj.value.trim();
			if (!m) return;
			var satir = ['Merhaba, Nappa Office sitesinden yazıyorum.'];
			if (ad) satir.push('Ad: ' + ad);
			satir.push(m, 'Sayfa: ' + document.title.split(' | ')[0], location.href.split('#')[0]);
			if (window.NappaContactAds) NappaContactAds.whatsappFormClick();
				if (window.NappaChatGPTAds) NappaChatGPTAds.whatsappFormClick();
			window.open(waLink(satir.join('\n')), '_blank', 'noopener');
		});
	}

	/* Hero başlığı kelime kelime açılır */
	$$('[data-bol]').forEach(function (el) {
		var kelimeler = el.textContent.trim().split(/\s+/);
		el.setAttribute('aria-label', el.textContent.trim());
		el.innerHTML = kelimeler.map(function (k, n) { return '<span class="npo-k" aria-hidden="true"><span style="--i:' + n + '">' + k + '</span></span>'; }).join(' ');
		requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-hazir'); }); });
	});

	/* Destek: 10 sn sonra düğme "Yardım mı lazım?" diye genişler; 15. sn'de pencere kendiliğinden açılır (her ziyaretçiye
	   24 saatte bir). Çerez bandı, menü, ışık kutusu ya da başka bir pencere açıksa, telefonda düğme henüz görünmüyorsa,
	   sekme arka plandaysa ya da ziyaretçi bir alana yazıyorsa uygun ana kadar bekler. */
	if (destekKap && destekD && destekP) {
		setTimeout(function () { if (destekP.hidden) destekKap.classList.add('is-genis'); }, 10000);
		if (!destekGordu()) {
			var destekMesgul = function () {
				var b = d.body.classList, a = d.activeElement;
				return d.hidden || b.contains('npo-cerez-acik') || b.contains('npo-kilit') || b.contains('npo-destek-gizli')
					|| !!$('.npo-mega:not([hidden]), #npo-isik:not([hidden]), [data-pop].is-acik')
					|| !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
			};
			setTimeout(function () {
				var dene = function () {
					if (!destekP.hidden || destekGordu()) return true;   // ziyaretçi kendisi açtı ya da 24 saat içinde açıldı
					if (destekMesgul()) return false;
					destekAc(); return true;
				};
				if (!dene()) { var z = setInterval(function () { if (dene()) clearInterval(z); }, 1500); }
			}, 15000);
		}
	}

	/* Telefon: sol alttaki WhatsApp, hero'daki WhatsApp düğmesi geçilene (yukarı kayıp ekrandan çıkana) kadar gizli */
	var heroWa = $('[data-wa-hero]');
	if (heroWa && 'IntersectionObserver' in window) {
		var telefon = window.matchMedia('(max-width: 760px)');
		new IntersectionObserver(function (g) {
			g.forEach(function (x) { d.body.classList.toggle('npo-destek-gizli', telefon.matches && (x.isIntersecting || x.boundingClientRect.top > 0)); });
		}).observe(heroWa);
	}

	/* Telefon, ürün sayfası: "Hemen fiyat teklifi alın" düğmesi ekrandayken sol alttaki WhatsApp gizli; düğme ekrandan çıkınca
	   (aşağı ya da yukarı kayınca) belirir, düğme yeniden görünürse yine gizlenir — üst üste binmesin (kullanıcı, 10 Kas 2026) */
	var urunWa = $('[data-wa-dugme]');
	if (urunWa && !heroWa && 'IntersectionObserver' in window) {
		var telefonUrun = window.matchMedia('(max-width: 760px)');
		new IntersectionObserver(function (g) {
			g.forEach(function (x) { d.body.classList.toggle('npo-destek-gizli', telefonUrun.matches && x.isIntersecting); });
		}).observe(urunWa);
	}

	/* Hero kaydırıcısı */
	$$('[data-slider]').forEach(function (s) {
		var slaytlar = $$('.npo-hero__slayt', s), noktalar = $$('.npo-hero__noktalar button', s), sayac = $('[data-sayac]', s), i = 0, zaman = null, dur = false;
		if (slaytlar.length < 2) return;
		var git = function (n) {
			slaytlar[i].classList.remove('is-aktif'); noktalar[i] && noktalar[i].classList.remove('is-aktif');
			i = (n + slaytlar.length) % slaytlar.length;
			slaytlar[i].classList.add('is-aktif');
			if (noktalar[i]) { noktalar[i].classList.remove('is-aktif'); void noktalar[i].offsetWidth; noktalar[i].classList.add('is-aktif'); }
			if (sayac) sayac.textContent = (i < 9 ? '0' : '') + (i + 1);
			$$('img[loading="lazy"]', slaytlar[(i + 1) % slaytlar.length]).forEach(function (im) { im.loading = 'eager'; });
			s.dispatchEvent(new CustomEvent('npo:slayt', { detail: i })); // 1.3.37: yakın detay büyüteci
		};
		var basla = function () { clearInterval(zaman); zaman = setInterval(function () { if (!dur && !d.hidden) git(i + 1); }, 6000); };
		noktalar.forEach(function (b, n) { b.addEventListener('click', function () { git(n); basla(); }); });
		$$('[data-yon]', s).forEach(function (b) { b.addEventListener('click', function () { git(i + parseInt(b.getAttribute('data-yon'), 10)); basla(); }); });
		s.addEventListener('mouseenter', function () { dur = true; });
		s.addEventListener('mouseleave', function () { dur = false; });
		basla();
	});

	/* 1.3.37 (17 Kas 2026, müşteri: "slide içinde ofis resmi değil, ürün resmini büyük ... yakından temiz"; demo C): hero'da ürün
	   fotoğrafı + yuvarlak büyüteç. Slaydın data-odak'ı (fotoğraf içinde % x y) büyütecin ORTASINA gelir: arka plan S kat, konum
	   yüzdesi p = (f*S - 0,5) / (S - 1). Nokta + kesik çizgi, fotoğrafın ekrandaki yerinden (contain, alta yaslı) hesaplanır. */
	$$('[data-hero-lens]').forEach(function (s) {
		var slaytlar = $$('.npo-hero__slayt', s), lens = $('[data-lens]', s), et = $('[data-lens-et] span', s), etKap = $('[data-lens-et]', s);
		var cizgi = $('[data-cizgi] line', s), nokta = $('[data-nokta]', s), aktif = 0, S = 3.4;
		if (!lens || !slaytlar.length) return;
		var kis = function (v) { return Math.max(0, Math.min(100, v)); };
		var yerlestir = function () {
			var f = slaytlar[aktif], img = $('img', f), od = (f.getAttribute('data-odak') || '50 40').split(' ').map(parseFloat);
			if (!img || !img.naturalWidth) return;
			var nw = img.naturalWidth, nh = img.naturalHeight, Sy = S * nh / nw;
			lens.style.backgroundSize = (S * 100) + '%';
			lens.style.backgroundPosition = kis((od[0] / 100 * S - .5) / (S - 1) * 100) + '% ' + kis((od[1] / 100 * Sy - .5) / (Sy - 1) * 100) + '%';
			// fotoğrafın kutusu (geçişteki kayma transform'u sayılmaz; slayt sahneyi kaplar, koordinatlar sahneye göre)
			var kutu = img.parentNode, kw = kutu.offsetWidth, kh = kutu.offsetHeight, o = Math.min(kw / nw, kh / nh), w = nw * o, h = nh * o;
			var x = kutu.offsetLeft + (kw - w) / 2, y = kutu.offsetTop + (kh - h);
			var px = x + w * od[0] / 100, py = y + h * od[1] / 100;
			nokta.style.left = px + 'px'; nokta.style.top = py + 'px';
			var lx = lens.offsetLeft + lens.offsetWidth / 2, ly = lens.offsetTop + lens.offsetHeight / 2, dx = px - lx, dy = py - ly, d0 = Math.hypot(dx, dy) || 1, rr = lens.offsetWidth / 2 + 9;
			cizgi.setAttribute('x1', px); cizgi.setAttribute('y1', py); cizgi.setAttribute('x2', lx + dx / d0 * rr); cizgi.setAttribute('y2', ly + dy / d0 * rr);
			if (etKap) etKap.style.top = (lens.offsetTop + lens.offsetHeight + 14) + 'px';
		};
		var goster = function (n) {
			aktif = n;
			var f = slaytlar[n], src = f.getAttribute('data-lens-src'), img = $('img', f);
			if (src) lens.style.backgroundImage = 'url("' + src + '")';
			if (et) et.textContent = f.getAttribute('data-detay') || '';
			if (img && !img.naturalWidth) { img.loading = 'eager'; img.addEventListener('load', yerlestir, { once: true }); } else yerlestir();
			// sıradaki slaydın büyüteç görseli önceden yüklenir
			var sonraki = slaytlar[(n + 1) % slaytlar.length].getAttribute('data-lens-src');
			if (sonraki) { var on = new Image(); on.src = sonraki; }
		};
		s.addEventListener('npo:slayt', function (e) { goster(e.detail); });
		window.addEventListener('resize', yerlestir);
		goster(0);
	});

	/* Ana sayfa kategori süzgeci */
	$$('[data-suz]').forEach(function (b) {
		b.addEventListener('click', function () {
			var k = b.getAttribute('data-suz');
			$$('[data-suz]').forEach(function (x) { x.classList.toggle('is-aktif', x === b); });
			$$('[data-suzgec] .npo-kart').forEach(function (kart) {
				var goster = !k || kart.getAttribute('data-kategori') === k;
				kart.classList.toggle('is-gizli', !goster);
				if (goster) kart.classList.add('is-gorunur');
			});
		});
	});

	/* Süzgeç sekmeleri sığmıyorsa (telefon): kenar solmaları + ok (CSS), oka dokununca kayar, seçilen sekme görünür alana gelir,
	   ilk görünüşte bir kez kısa kaydırma gösterimi */
	$$('.npo-sekme').forEach(function (s) {
		var durum = function () {
			var kayar = s.scrollWidth > s.clientWidth + 2, x = s.scrollLeft;
			s.classList.toggle('is-kayar', kayar);
			s.classList.toggle('is-ortada', kayar && x > 4);
			s.classList.toggle('is-sonda', kayar && x + s.clientWidth >= s.scrollWidth - 4);
		};
		var goster = function (b, yumusak) {
			var r = b.getBoundingClientRect(), k = s.getBoundingClientRect();
			if (r.left < k.left + 8 || r.right > k.right - 56) s.scrollTo({ left: s.scrollLeft + r.left - k.left - (k.width - r.width) / 2, behavior: yumusak ? 'smooth' : 'auto' });
		};
		durum();
		s.addEventListener('scroll', durum, { passive: true });
		window.addEventListener('resize', durum);
		var aktif = $('.is-aktif', s);
		if (aktif && s.classList.contains('is-kayar')) goster(aktif, false);
		s.addEventListener('click', function (e) {
			var b = e.target.closest('button, a');
			if (b && s.contains(b)) { goster(b, true); return; }
			if (e.target !== s || !s.classList.contains('is-kayar')) return;
			var k = s.getBoundingClientRect();
			if (e.clientX > k.right - 64 && !s.classList.contains('is-sonda')) s.scrollBy({ left: s.clientWidth * 0.6, behavior: 'smooth' });
			else if (e.clientX < k.left + 64 && s.classList.contains('is-ortada')) s.scrollBy({ left: -s.clientWidth * 0.6, behavior: 'smooth' });
		});
		if (!('IntersectionObserver' in window)) return;
		var ipucu = new IntersectionObserver(function (g) {
			if (!g[0].isIntersecting) return;
			ipucu.disconnect();
			setTimeout(function () {
				if (!s.classList.contains('is-kayar') || s.scrollLeft > 4) return;
				s.classList.add('is-ipucu');
				setTimeout(function () { s.classList.remove('is-ipucu'); }, 1700);
			}, 450);
		}, { threshold: 0.9 });
		ipucu.observe(s);
	});

	/* Videolar: görünür olunca yüklenir ve oynar, görünmeyince durur (veri ve işlemci tasarrufu) */
	var videolar = $$('video[data-oto]');
	if (videolar.length && 'IntersectionObserver' in window) {
		var vio = new IntersectionObserver(function (g) {
			g.forEach(function (x) {
				var v = x.target;
				if (x.isIntersecting) { if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); } var s = v.play(); if (s && s.catch) s.catch(function () {}); }
				else if (!v.paused) v.pause();
			});
		}, { rootMargin: '120px 0px' });
		videolar.forEach(function (v) { vio.observe(v); });
	}

	/* Görünme hareketi */
	var belir = $$('.npo-belir');
	if ('IntersectionObserver' in window) {
		var io = new IntersectionObserver(function (girdiler) {
			girdiler.forEach(function (g) { if (g.isIntersecting) { g.target.classList.add('is-gorunur'); io.unobserve(g.target); } });
		}, { rootMargin: '0px 0px -8% 0px' });
		belir.forEach(function (el, n) { el.style.transitionDelay = (n % 4) * 70 + 'ms'; io.observe(el); });
	} else {
		belir.forEach(function (el) { el.classList.add('is-gorunur'); });
	}

	/* Sekmeli bölüm (Hakkımızda): tıklayınca / üzerine gelince değişir, 6 sn'de bir kendiliğinden ilerler */
	$$('[data-sekmeli]').forEach(function (k) {
		var m = $$('[role="tab"]', k), p = $$('[role="tabpanel"]', k), i = 0, z = null, dur = false;
		var sec = function (n) {
			i = (n + m.length) % m.length;
			m.forEach(function (b, j) { b.classList.toggle('is-aktif', j === i); b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
			p.forEach(function (x, j) { x.classList.toggle('is-aktif', j === i); });
		};
		var basla = function () { clearInterval(z); z = setInterval(function () { if (!dur && !d.hidden) sec(i + 1); }, 6000); };
		m.forEach(function (b, n) {
			b.addEventListener('click', function () { sec(n); basla(); });
			b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) { sec(n); basla(); } });
		});
		k.addEventListener('mouseenter', function () { dur = true; });
		k.addEventListener('mouseleave', function () { dur = false; });
		basla();
	});

	/* Sayılar görünür olunca sıfırdan sayar (5,0 gibi ondalıkları da) */
	var sayaclar = $$('[data-say]');
	if (sayaclar.length && 'IntersectionObserver' in window) {
		var sayIo = new IntersectionObserver(function (g) {
			g.forEach(function (x) {
				if (!x.isIntersecting) return;
				sayIo.unobserve(x.target);
				var el = x.target, ham = el.getAttribute('data-say'), ond = (ham.split(',')[1] || '').length, hedef = parseFloat(ham.replace(',', '.')) || 0, t0 = 0;
				var adim = function (t) {
					if (!t0) t0 = t;
					var o = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - o, 3);
					el.textContent = (hedef * e).toFixed(ond).replace('.', ',');
					if (o < 1) requestAnimationFrame(adim);
				};
				requestAnimationFrame(adim);
			});
		}, { threshold: .4 });
		sayaclar.forEach(function (el) { sayIo.observe(el); });
	}

	/* Ürün galerisi + ışık kutusu */
	var isik = $('#npo-isik'), isikListe = [], isikI = 0;
	// 13 Kas 2026 (1.3.21): ışık kutusunda yakınlaştırma (kullanıcı: "tıklayınca lightbox zoom ancak scroll desteği ile; mobilde
	// lightbox içinde 2 parmak ile küçültme büyütme"). Bilgisayar: görsel büyük açılır (ekran genişliğine, asıl boyu aşmadan), tekerlek
	// ya da sürükleme ile kaydırılır; görsele tıklayınca ekrana sığar / tıklanan noktadan yine büyür. Dokunmatik: ekrana sığar; iki
	// parmakla 1-4 kat, büyükken tek parmakla kaydırma. Görsel bir kaydırma alanına (.npo-isik__alan) taşınır, düğmeler üstte kalır.
	var fareli = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: false };
	var isikImg = isik && $('.npo-isik__gorsel', isik), isikAlan = null, yak = { s: 1, x: 0, y: 0 }, isikHareket = 0;
	var yakUygula = function () { if (isikImg) isikImg.style.transform = yak.s > 1 ? 'translate(' + yak.x + 'px,' + yak.y + 'px) scale(' + yak.s + ')' : ''; };
	var yakSifirla = function () { yak = { s: 1, x: 0, y: 0 }; yakUygula(); };
	var buyukBoy = function (odak) {
		// büyük görünüm; odak = tıklanan noktanın görseldeki oranı (ortaya getirilir)
		if (!isikImg || !isikAlan || !isikImg.naturalWidth) return;
		var cs = getComputedStyle(isikAlan), en = isikAlan.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
		var w = Math.min(isikImg.naturalWidth, Math.max(en, 200)), h = w * isikImg.naturalHeight / isikImg.naturalWidth, o = odak || { x: 0.5, y: 0.5 };
		isikImg.style.width = w + 'px';
		isikAlan.scrollLeft = Math.max(0, isikImg.offsetLeft + w * o.x - isikAlan.clientWidth / 2);
		isikAlan.scrollTop = Math.max(0, isikImg.offsetTop + h * o.y - isikAlan.clientHeight / 2);
	};
	var isikMod = function (buyuk, odak) {
		isik.classList.toggle('is-buyuk', !!buyuk);
		if (buyuk) buyukBoy(odak);
		else { isikImg.style.width = ''; isikAlan.scrollTop = 0; isikAlan.scrollLeft = 0; }
	};
	var isikGoster = function (n) {
		isikI = (n + isikListe.length) % isikListe.length;
		yakSifirla();
		isikImg.style.width = '';
		isikImg.src = isikListe[isikI];
		isik.classList.toggle('is-buyuk', fareli.matches);
		if (fareli.matches && isikImg.complete && isikImg.naturalWidth) buyukBoy();
	};
	var isikKapat = function () { if (isik && !isik.hidden) { isik.hidden = true; d.body.classList.remove('npo-kilit'); yakSifirla(); } };
	var isikAc = function (liste, n) {
		if (!isik) return;
		isikListe = liste;
		isik.hidden = false; d.body.classList.add('npo-kilit'); isikGoster(n);
		$('.npo-isik__kapat', isik).focus();
	};
	$$('[data-galeri]').forEach(function (g) {
		var kareler = $$('.npo-urun__kare', g), kucuk = $$('.npo-urun__kucukler button', g);
		var etiket = $('[data-model-etiket]', g);
		// 11 Kas (paket 20): renge dokununca ürün fotoğrafının yerinde büyük kumaş görseli; galeriden / modelden bir fotoğraf
		// seçilince (küçük resim, model, telefonda kaydırma) ürün geri gelir. Renk etiketi yalnız kumaş görünürken.
		var kumasG = $('[data-kumas-gorunum]', g), renkEt = $('[data-renk-etiket]', g), kapanZaman = 0;
		var kumasKapat = function () {
			if (!kumasG || kumasG.hidden) return;
			if (renkEt) renkEt.hidden = true;
			// 13 Kas (1.3.19): ürün renk fotoğrafı solarak kapanır, altta galeri fotoğrafı belirir (kumaş kartı eskisi gibi hemen kapanır)
			if (kumasG.classList.contains('is-urun')) {
				varyantBekle = '';
				kumasG.classList.add('is-kapan');
				clearTimeout(kapanZaman);
				kapanZaman = setTimeout(function () { kumasG.hidden = true; kumasG.classList.remove('is-kapan'); }, 380);
				return;
			}
			kumasG.hidden = true;
		};
		// Yön fotoğrafa bakana göredir. Galerideki masa fotoğrafı "Sol" yöndedir (sağdaysa data-foto-yon="Sağ").
		var yonluAd = function (ad, yon) {
			var k = $('[data-kenar]');
			return ad && k && k.getAttribute('data-kenar').split('|').indexOf(ad) > -1 ? ad + ' ' + (yon || k.getAttribute('data-foto-yon') || 'Sol') : ad;
		};
		var gorselAdi = function (n) {
			var l = $$('[data-secim] input[name="parca"][data-gorsel="' + n + '"]'), x = l.filter(function (i) { return i.checked; })[0] || l[0];
			return x ? x.value : '';
		};
		var sec = function (n, model) {
			if (!kareler[n]) return;
			var yazi = yonluAd(model === undefined ? gorselAdi(n) : model);
			kumasKapat();
			kareler.forEach(function (k, j) { k.classList.toggle('is-aktif', j === n); });
			kucuk.forEach(function (k, j) { k.classList.toggle('is-aktif', j === n); });
			if (kucuk[n] && kucuk[n].scrollIntoView && model) kucuk[n].parentNode.scrollLeft = kucuk[n].offsetLeft - 20;
			if (etiket) { etiket.textContent = yazi || ''; etiket.classList.toggle('is-gorunur', !!yazi); }
		};
		// 15 sn'de bir sonraki görsel (sonsuz döngü); üstte ip gibi ilerleme çizgisi. Model seçilince döngü durur.
		// Açılış görseli sunucuda seçilir (Tekli varsa onun görseli, 10 Kas 2026); döngü oradan devam eder.
		var ip = $('.npo-urun__ilerleme', g), aktif = Math.max(0, kareler.findIndex ? kareler.findIndex(function (k) { return k.classList.contains('is-aktif'); }) : 0), dongu = null, durdu = false;
		var ipBasla = function () { if (!ip) return; ip.classList.remove('is-calis'); void ip.offsetWidth; ip.classList.add('is-calis'); };
		var donguKur = function () {
			clearInterval(dongu);
			if (durdu || kareler.length < 2) return;
			ipBasla();
			dongu = setInterval(function () { if (d.hidden) return; aktif = (aktif + 1) % kareler.length; sec(aktif); ipBasla(); }, 15000);
		};
		var secIlk = sec;
		sec = function (n, model) { aktif = n; secIlk(n, model); if (model) { durdu = true; clearInterval(dongu); if (ip) ip.classList.add('is-dur'); } };
		g.npoSec = sec;
		// Kumaş görseli: döngü durur (kendiliğinden ürüne dönmesin), model etiketi gizlenir, küçük resimlerde seçili kalmaz
		g.npoKumas = function (adres, ad, doku) {
			if (!kumasG || !adres) return;
			var img = $('img', kumasG);
			clearTimeout(kapanZaman); kumasG.classList.remove('is-kapan');
			kumasG.classList.remove('is-urun'); varyantBekle = '';
			img.src = adres; img.alt = ad + ' kumaş';
			kumasG.hidden = false;
			durdu = true; clearInterval(dongu); if (ip) ip.classList.add('is-dur');
			if (etiket) etiket.classList.remove('is-gorunur');
			kucuk.forEach(function (k) { k.classList.remove('is-aktif'); });
			if (renkEt) { renkEt.hidden = false; $('i', renkEt).style.backgroundImage = 'url("' + doku + '")'; $('span', renkEt).textContent = ad; }
		};
		// 13 Kas (1.3.18): ürüne özel hazır renk fotoğrafı (model + döşeme rengi + ayak rengi; aşağıdaki varyant bloğu çağırır).
		// Kumaş kartının yerinde, ürün fotoğrafı düzeninde (is-urun); yeni fotoğraf yüklenince değişir (boş kare görünmez).
		var varyantBekle = '';
		// 13 Kas (1.3.19): renk fotoğrafı galeri fotoğrafıyla AYNI kutuda: iç boşluk galeri fotoğrafından (--npo-vp). Telefonda kumaş
		// kartının 16 px boşluğu fotoğrafı ~%15 büyütüyordu (galeriden renge geçerken büyüme / küçülme).
		var bosluk = function () {
			var o = $$('.npo-urun__kare img', g).filter(function (x) { return !x.classList.contains('is-kucuk'); })[0];
			if (!o) return;
			var s = getComputedStyle(o);
			kumasG.style.setProperty('--npo-vp', [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].join(' '));
		};
		g.npoVaryant = function (adres, ad, doku, model) {
			model = yonluAd(model, 'Sol');
			if (!kumasG || !adres) return;
			var img = $('img', kumasG), yeni = new Image();
			varyantBekle = adres;
			// 1.3.19: yumuşak solma (kullanıcı: "fade gibi olmalı"). Açıkken: eski fotoğrafın kopyası üstte saydamlaşır, yenisi altta.
			// Kapalıyken: galeri fotoğrafının üstünde saydamlıktan belirir. Yalnız saydamlık: hareket azaltma açıkken de çalışır.
			var koy = function () {
				if (varyantBekle !== adres) return;
				var alt = (model ? model + ' – ' : '') + ad;
				var acik = !kumasG.hidden && kumasG.classList.contains('is-urun') && !kumasG.classList.contains('is-kapan');
				clearTimeout(kapanZaman); kumasG.classList.remove('is-kapan');
				bosluk();
				if (acik) {
					img.alt = alt;
					if (img.getAttribute('src') === adres) return;
					$$('.npo-urun__eski', kumasG).forEach(function (x) { x.parentNode.removeChild(x); });
					var eski = img.cloneNode(false);
					eski.className = 'npo-urun__eski'; eski.alt = '';
					kumasG.appendChild(eski);
					img.src = adres;
					void eski.offsetWidth;
					eski.classList.add('is-sol');
					setTimeout(function () { if (eski.parentNode) eski.parentNode.removeChild(eski); }, 420);
					return;
				}
				$$('.npo-urun__eski', kumasG).forEach(function (x) { x.parentNode.removeChild(x); });
				kumasG.classList.add('is-urun');
				kumasG.classList.add('is-gir');
				img.src = adres; img.alt = alt;
				kumasG.hidden = false;
				void kumasG.offsetWidth;
				kumasG.classList.remove('is-gir');
			};
			durdu = true; clearInterval(dongu); if (ip) ip.classList.add('is-dur');
			if (etiket) { etiket.textContent = model || ''; etiket.classList.toggle('is-gorunur', !!model); }
			kucuk.forEach(function (k) { k.classList.remove('is-aktif'); });
			if (renkEt) { renkEt.hidden = false; $('i', renkEt).style.backgroundImage = 'url("' + doku + '")'; $('span', renkEt).textContent = ad; }
			yeni.onload = koy; yeni.onerror = koy; yeni.src = adres;
			if (yeni.complete) koy();
		};
		// 14 Kas (1.3.28, kullanıcı kararı "11B"): renk fotoğrafı OLMAYAN seçimde ürün fotoğrafı yerinde kalır; köşede yalnız küçük
		// kumaş yuvarlağı + renk adı (eskiden fotoğrafın yerine büyük kumaş kartı geliyordu). Açık renk fotoğrafı (başka model) kapanır.
		g.npoRenk = function (ad, doku) {
			if (!renkEt) return;
			if (kumasG && !kumasG.hidden) kumasKapat();
			renkEt.hidden = false; $('i', renkEt).style.backgroundImage = 'url("' + doku + '")'; $('span', renkEt).textContent = ad;
		};
		kucuk.forEach(function (b, n) { b.addEventListener('click', function () { sec(n); donguKur(); }); });
		donguKur();
		var isikAdresleri = function () { return kareler.map(function (x) { return x.getAttribute('data-isik'); }); };
		kareler.forEach(function (k, n) {
			k.addEventListener('click', function () { isikAc(isikAdresleri(), n); });
		});
		// 1.3.21: ürüne özel renk fotoğrafına tıklayınca o fotoğraf büyük açılır (galeri fotoğrafları arkasından); kumaş kartı eskisi gibi
		if (kumasG) kumasG.addEventListener('click', function () {
			if (!kumasG.classList.contains('is-urun')) return;
			isikAc([($('img', kumasG).getAttribute('src') || '').replace('-k.webp', '.webp')].concat(isikAdresleri()), 0);
		});

		// 13 Kas 2026 (1.3.21): mercek (kullanıcı: "PC'de mouse üzerinde iken mercek ile bakıyormuş gibi; mobilde basılı tutunca
		// mercek zoom, tek tıklamada lightbox"). Galeri fotoğrafında ve ürüne özel renk fotoğrafında (kumaş kartında yok); 1,75 kat
		// (1.3.22, kullanıcı: "zoom çok fazla olmuş, 2,5'i 1,75 yapalım"),
		// büyük dosyadan (galeri: data-isik, renk: -k'siz 1600 px; yüklenene dek ekrandaki dosya altta).
		// 14 Kas 2026 (1.3.29, müşteri: "basılı tutulan yerde tam görünsün"): telefonda da ortası tam basılan yerde açılır (eskiden
		// parmağın üstündeydi); boyu CSS'te 110 px.
		var sahne = $('.npo-urun__sahne', g);
		if (sahne) {
			var KAT = 1.75, mercek = d.createElement('span');
			mercek.className = 'npo-mercek';
			mercek.setAttribute('aria-hidden', 'true');
			sahne.appendChild(mercek);
			var hedef = function () {
				if (kumasG && !kumasG.hidden) {
					if (!kumasG.classList.contains('is-urun') || kumasG.classList.contains('is-kapan')) return null;
					var ri = $('img', kumasG);
					return { img: ri, buyuk: (ri.getAttribute('src') || '').replace('-k.webp', '.webp') };
				}
				var k = kareler.filter(function (x) { return x.classList.contains('is-aktif'); })[0] || kareler[0];
				return k ? { img: $('img', k), buyuk: k.getAttribute('data-isik') } : null;
			};
			var cizim = function (img) {
				// object-fit: contain + iç boşluk -> fotoğrafın ekrandaki gerçek kutusu
				var r = img.getBoundingClientRect(), s = getComputedStyle(img);
				var pl = parseFloat(s.paddingLeft), pt = parseFloat(s.paddingTop);
				var w = r.width - pl - parseFloat(s.paddingRight), h = r.height - pt - parseFloat(s.paddingBottom);
				var a = (img.naturalWidth || 4) / (img.naturalHeight || 3), gw = w, gh = w / a;
				if (gh > h) { gh = h; gw = h * a; }
				return { x: r.left + pl + (w - gw) / 2, y: r.top + pt + (h - gh) / 2, w: gw, h: gh };
			};
			var mercekKapat = function () { mercek.classList.remove('is-acik'); };
			var mercekGoster = function (px, py, ust) {
				var h = hedef();
				if (!h || !h.img || !h.img.naturalWidth || !h.buyuk) { mercekKapat(); return; }
				var c = cizim(h.img), u = px - c.x, v = py - c.y;
				if (u < 0 || v < 0 || u > c.w || v > c.h) { mercekKapat(); return; }
				var L = mercek.offsetWidth || 200, sr = sahne.getBoundingClientRect();
				var bg = 'url("' + h.buyuk + '"), url("' + (h.img.currentSrc || h.img.src) + '")';
				if (mercek.getAttribute('data-bg') !== bg) { mercek.style.backgroundImage = bg; mercek.setAttribute('data-bg', bg); }
				mercek.style.backgroundSize = (c.w * KAT) + 'px ' + (c.h * KAT) + 'px';
				mercek.style.backgroundPosition = (L / 2 - u * KAT) + 'px ' + (L / 2 - v * KAT) + 'px';
				mercek.style.left = (px - sr.left - L / 2) + 'px';
				mercek.style.top = (py - sr.top - L / 2 - (ust ? L * 0.75 : 0)) + 'px';
				mercek.classList.add('is-acik');
			};
			// bilgisayar: fare üzerindeyken
			sahne.addEventListener('mousemove', function (e) { if (fareli.matches) mercekGoster(e.clientX, e.clientY, false); });
			sahne.addEventListener('mouseleave', mercekKapat);
			// telefon: 0,35 sn kıpırdamadan basılı tutunca; parmakla gezdirilir, bırakınca kapanır. Mercek açıkken sayfa ve fotoğraf
			// kaydırması durur; ardından gelen tıklama ışık kutusunu açmaz, kaydırma fotoğraf değiştirmez (sahne.npoMercekKullanildi)
			var basili = null, mercekte = false;
			sahne.addEventListener('touchstart', function (e) {
				sahne.npoMercekKullanildi = false;
				if (basili) clearTimeout(basili.z);
				basili = null;
				if (e.touches.length !== 1) return;
				var t = e.touches[0], b = { x: t.clientX, y: t.clientY };
				b.z = setTimeout(function () {
					mercekte = true;
					sahne.npoMercekKullanildi = true;
					sahne.classList.add('is-mercek');
					mercekGoster(b.x, b.y, false);
				}, 350);
				basili = b;
			}, { passive: true });
			sahne.addEventListener('touchmove', function (e) {
				if (!basili) return;
				var t = e.touches[0];
				if (mercekte) { e.preventDefault(); basili.x = t.clientX; basili.y = t.clientY; mercekGoster(t.clientX, t.clientY, false); return; }
				if (Math.abs(t.clientX - basili.x) + Math.abs(t.clientY - basili.y) > 10) { clearTimeout(basili.z); basili = null; }
			}, { passive: false });
			var basiliBitti = function () {
				if (basili) clearTimeout(basili.z);
				basili = null;
				if (mercekte) { mercekte = false; mercekKapat(); sahne.classList.remove('is-mercek'); }
			};
			sahne.addEventListener('touchend', basiliBitti);
			sahne.addEventListener('touchcancel', basiliBitti);
			sahne.addEventListener('click', function (e) { if (sahne.npoMercekKullanildi) { sahne.npoMercekKullanildi = false; e.stopPropagation(); e.preventDefault(); } }, true);
			sahne.addEventListener('contextmenu', function (e) { if (basili || mercekte || sahne.npoMercekKullanildi) e.preventDefault(); });
		}
	});
	if (isik) {
		$('.npo-isik__kapat', isik).addEventListener('click', isikKapat);
		$('.npo-isik__onceki', isik).addEventListener('click', function () { isikGoster(isikI - 1); });
		$('.npo-isik__sonraki', isik).addEventListener('click', function () { isikGoster(isikI + 1); });
		isik.addEventListener('click', function (e) { if (e.target === isik) isikKapat(); });
		// 1.3.21: kaydırma / yakınlaştırma alanı
		isikAlan = d.createElement('div');
		isikAlan.className = 'npo-isik__alan';
		isik.insertBefore(isikAlan, isikImg);
		isikAlan.appendChild(isikImg);
		isikImg.draggable = false;
		isikImg.addEventListener('load', function () { if (isik.classList.contains('is-buyuk')) buyukBoy(); });
		isikAlan.addEventListener('click', function (e) {
			if (Date.now() - isikHareket < 400) return; // sürükleme / iki parmak hareketinden sonra gelen tıklama
			if (e.target === isikAlan) { isikKapat(); return; }
			if (e.target === isikImg && fareli.matches) {
				var r = isikImg.getBoundingClientRect();
				isikMod(!isik.classList.contains('is-buyuk'), { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
			}
		});
		// bilgisayar: büyük görünümde fareyle sürükleyerek kaydırma (tekerlek zaten kaydırır)
		var sur = null;
		isikAlan.addEventListener('mousedown', function (e) {
			if (e.button !== 0 || !isik.classList.contains('is-buyuk')) return;
			sur = { x: e.clientX, y: e.clientY, sl: isikAlan.scrollLeft, st: isikAlan.scrollTop, oynadi: false };
			e.preventDefault();
		});
		d.addEventListener('mousemove', function (e) {
			if (!sur) return;
			var dx = e.clientX - sur.x, dy = e.clientY - sur.y;
			if (Math.abs(dx) + Math.abs(dy) > 4) sur.oynadi = true;
			isikAlan.scrollLeft = sur.sl - dx;
			isikAlan.scrollTop = sur.st - dy;
		});
		d.addEventListener('mouseup', function () { if (sur && sur.oynadi) isikHareket = Date.now(); sur = null; });
		// dokunmatik: iki parmakla büyütme / küçültme (1-4 kat), büyükken tek parmakla kaydırma (transform-origin 0 0)
		var dk2 = null;
		var taban = function () { var r = isikImg.getBoundingClientRect(); return { l: r.left - yak.x, t: r.top - yak.y, w: r.width / yak.s, h: r.height / yak.s }; };
		var sinirla = function (b) { yak.x = Math.min(0, Math.max(b.w * (1 - yak.s), yak.x)); yak.y = Math.min(0, Math.max(b.h * (1 - yak.s), yak.y)); };
		var birBasla = function (t) { dk2 = { tip: 1, px: t.clientX, py: t.clientY, x0: yak.x, y0: yak.y, b: taban() }; };
		isikAlan.addEventListener('touchstart', function (e) {
			if (e.touches.length === 2) {
				var a = e.touches[0], c = e.touches[1];
				dk2 = { tip: 2, d0: Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY) || 1, s0: yak.s, mx: (a.clientX + c.clientX) / 2, my: (a.clientY + c.clientY) / 2, x0: yak.x, y0: yak.y, b: taban() };
				e.preventDefault();
			} else if (e.touches.length === 1 && yak.s > 1) birBasla(e.touches[0]);
			else dk2 = null;
		}, { passive: false });
		isikAlan.addEventListener('touchmove', function (e) {
			if (!dk2) return;
			e.preventDefault();
			if (dk2.tip === 2 && e.touches.length >= 2) {
				var a = e.touches[0], c = e.touches[1];
				var s = Math.min(4, Math.max(1, dk2.s0 * Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY) / dk2.d0));
				var cx = (dk2.mx - dk2.b.l - dk2.x0) / dk2.s0, cy = (dk2.my - dk2.b.t - dk2.y0) / dk2.s0;
				yak.s = s;
				yak.x = (a.clientX + c.clientX) / 2 - dk2.b.l - cx * s;
				yak.y = (a.clientY + c.clientY) / 2 - dk2.b.t - cy * s;
			} else if (dk2.tip === 1 && e.touches.length === 1) {
				yak.x = dk2.x0 + e.touches[0].clientX - dk2.px;
				yak.y = dk2.y0 + e.touches[0].clientY - dk2.py;
			}
			sinirla(dk2.b);
			yakUygula();
			isikHareket = Date.now();
		}, { passive: false });
		isikAlan.addEventListener('touchend', function (e) {
			if (!dk2) return;
			if (e.touches.length === 1 && yak.s > 1) birBasla(e.touches[0]);
			else if (!e.touches.length) { dk2 = null; if (yak.s < 1.03) yakSifirla(); }
			isikHareket = Date.now();
		});
	}

	/* Döşeme rengi (kumaş serisi): renge dokununca galerideki fotoğrafların YALNIZ döşemesi boyanır (ayak, kasa, zemin aynı).
	   Fotoğraf başına maske (beyaz = döşeme) + asıl renk kodu: single-urun.php data-maske / data-kod. Işık-gölge fotoğraftan
	   korunur, kumaş fotoğrafı doku olarak döşenir; kumaş fotoğrafları renderdan karanlık çekildiği için açık renkte ışık
	   eşitlemesi yumuşatılır. Asıl renk seçilince fotoğrafın aslı döner. Formül: Salba\renk-onizleme\_boya_dene.py ile aynı.
	   Ayak rengi (1.3.6): fotoğrafta data-ayak-maske varsa ayak rengi seçilince ahşap ayak + kasa da boyanır (fotoğraftaki
	   ahşabın ortancası seçilen renge; damar biraz yumuşar). data-ayak-asil = fotoğraftaki ayak rengi (seçilince aslı).
	   iOS: işi biten tuvaller hemen sıfırlanır (Safari'de toplam tuval belleği sınırlı); toBlob yoksa toDataURL. */
	// 10 Kas (paket 18): kumaş serisi olmayan üründe de, fotoğrafta ayak maskesi varsa yalnız ayak boyanır (grup = seçim formu)
	var boyaGrup = $$('[data-kumas]');
	if (!boyaGrup.length && $('.npo-urun__kare[data-ayak-maske]')) boyaGrup = $$('[data-secim]');
	boyaGrup.forEach(function (grup) {
		var galeri = $('[data-galeri]');
		if (!galeri || !window.Promise || !window.URL || !d.createElement('canvas').getContext) return;
		var kareler = $$('.npo-urun__kare', galeri), kucukler = $$('.npo-urun__kucukler button img', galeri);
		var boyanir = kareler.filter(function (k) { return k.hasAttribute('data-maske') || k.hasAttribute('data-ayak-maske'); });
		if (!boyanir.length) return;
		var form = grup; while (form && form.nodeName !== 'FORM') form = form.parentNode;
		var ayakRenk = {}, secKod = '', secAyak = '';
		$$('input[name="ayak"]', form || grup).forEach(function (r) { if (/^#[0-9a-f]{6}$/i.test(r.getAttribute('data-renk') || '')) ayakRenk[r.value] = r.getAttribute('data-renk'); });
		var ayakVar = boyanir.some(function (k) { return k.hasAttribute('data-ayak-maske'); });
		var etiket = $('[data-renk-etiket]', galeri), sahne = $('.npo-urun__sahne', galeri);
		var K = 170, ESIK = 1.6, DOKU = 0.6, EN = 1600; // kumaş karosu (1600 px görselde), parlama eşiği, doku gücü, işleme genişliği
		var LIN = new Float32Array(256), SR = new Uint8ClampedArray(4096), i;
		for (i = 0; i < 256; i++) { var c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
		for (i = 0; i < 4096; i++) { var l = i / 4095; SR[i] = Math.round((l <= 0.0031308 ? l * 12.92 : 1.055 * Math.pow(l, 1 / 2.4) - 0.055) * 255); }
		var dokuAdres = {}, kumasOnb = {}, sira = 0;
		$$('input[name="kumas"]', grup).forEach(function (r) { dokuAdres[r.getAttribute('data-kod')] = r.getAttribute('data-doku'); });
		var yukle = function (src) { return new Promise(function (ok, hata) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = hata; im.src = src; }); };
		var piksel = function (im, w, h) {
			var c = d.createElement('canvas'); c.width = w || im.naturalWidth; c.height = h || im.naturalHeight;
			var x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
			x.drawImage(im, 0, 0, c.width, c.height);
			var v = x.getImageData(0, 0, c.width, c.height); c.width = c.height = 0; return v;
		};
		// Kumaş: ortalama renk (doğrusal ışık) + K×K karo
		var kumas = function (kod) {
			if (!kumasOnb[kod]) kumasOnb[kod] = yukle(dokuAdres[kod]).then(function (im) {
				var p = piksel(im).data, R = 0, G = 0, B = 0, n = p.length / 4, j, q;
				for (j = 0; j < p.length; j += 4) { R += LIN[p[j]]; G += LIN[p[j + 1]]; B += LIN[p[j + 2]]; }
				R /= n; G /= n; B /= n;
				var t = piksel(im, K, K).data, tex = new Float32Array(K * K * 3);
				for (j = 0, q = 0; j < t.length; j += 4, q += 3) { tex[q] = LIN[t[j]]; tex[q + 1] = LIN[t[j + 1]]; tex[q + 2] = LIN[t[j + 2]]; }
				return { tm: [R, G, B], L: R * 0.2126 + G * 0.7152 + B * 0.0722, tex: tex };
			});
			return kumasOnb[kod];
		};
		// Maskeli pikseller: sıra, saydamlık, ışık-gölge oranı (L / ortanca L); src: döşemede kaynak renk (karışım için)
		var liste = function (p, m, N, srcSakla) {
			var n = 0, j, k = 0, ni = 0;
			for (j = 0; j < N; j++) if (m[j * 4] > 0) n++;
			var idx = new Uint32Array(n), a = new Float32Array(n), r = new Float32Array(n), src = srcSakla ? new Float32Array(n * 3) : null, ic = new Float32Array(n);
			for (j = 0; j < N; j++) {
				var av = m[j * 4]; if (!av) continue;
				var q = j * 4, R = LIN[p[q]], G = LIN[p[q + 1]], B = LIN[p[q + 2]];
				idx[k] = j; a[k] = av / 255;
				if (src) { src[k * 3] = R; src[k * 3 + 1] = G; src[k * 3 + 2] = B; }
				r[k] = R * 0.2126 + G * 0.7152 + B * 0.0722;
				if (av > 127) ic[ni++] = r[k];
				k++;
			}
			var s = ic.subarray(0, ni).sort(), Lm = s[ni >> 1] || 1e-4;
			for (k = 0; k < n; k++) r[k] /= Lm;
			return { n: n, idx: idx, a: a, r: r, src: src, Lm: Lm };
		};
		// Fotoğraf: taban pikselleri + döşeme ve ayak listeleri (maske yoksa null)
		var foto = function (kare) {
			if (!kare.npoFoto) {
				var mA = kare.getAttribute('data-maske'), aA = kare.getAttribute('data-ayak-maske');
				kare.npoFoto = Promise.all([yukle(kare.npoAsil ? kare.npoAsil.isik : kare.getAttribute('data-isik')), mA ? yukle(mA) : null, aA ? yukle(aA) : null]).then(function (ims) {
					var W = Math.min(EN, ims[0].naturalWidth), H = Math.round(ims[0].naturalHeight * W / ims[0].naturalWidth);
					var taban = piksel(ims[0], W, H);
					return { W: W, H: H, taban: taban, dos: ims[1] ? liste(taban.data, piksel(ims[1], W, H).data, W * H, true) : null,
						ayak: ims[2] ? liste(taban.data, piksel(ims[2], W, H).data, W * H, false) : null,
						esik: parseFloat(kare.getAttribute('data-esik')) || ESIK }; // fotoğrafa özel parlama eşiği (mat kumaş 4, 10 Kas)
				});
			}
			return kare.npoFoto;
		};
		var boya = function (f, kaynak, hedef) {
			var h = f.dos; h.taban = f.taban; h.W = f.W; h.H = f.H;
			var k = h.Lm / kaynak.L, g = 1, sp = 1, q = hedef.L / kaynak.L;
			if (q > 1) { var l2 = Math.log(q) / Math.LN2; g = Math.max(0.6, 1 - 0.1 * l2); sp = Math.min(1, 1.6 / Math.sqrt(q)); k = Math.pow(k, 1 / (1 + 0.3 * l2)); }
			var cikti = new ImageData(new Uint8ClampedArray(h.taban.data), h.W, h.H), o = cikti.data;
			var K2 = 2 * K, mr = hedef.tm[0], mg = hedef.tm[1], mb = hedef.tm[2], tex = hedef.tex, W = h.W;
			var yum = function (v) { return v < 0.8 ? v : 0.8 + 0.2 * (1 - Math.exp(-(v - 0.8) / 0.2)); };
			var lut = function (v) { v = v * 4095 + 0.5; return SR[v < 0 ? 0 : v > 4095 ? 4095 : v | 0]; };
			for (var j = 0; j < h.n; j++) {
				var ix = h.idx[j], x = ix % W, y = (ix / W) | 0;
				var u = x % K2; if (u >= K) u = K2 - 1 - u;
				var v = y % K2; if (v >= K) v = K2 - 1 - v;
				var t = (v * K + u) * 3, rr = h.r[j];
				var dd = rr < f.esik ? rr : f.esik; if (g !== 1) dd = Math.pow(dd, g);
				var pl = rr > f.esik ? (rr - f.esik) * h.Lm * sp : 0;
				var al = h.a[j], ba = 1 - al, s3 = j * 3, o4 = ix * 4;
				o[o4] = lut(yum(k * (mr + (tex[t] - mr) * DOKU) * dd + pl) * al + h.src[s3] * ba);
				o[o4 + 1] = lut(yum(k * (mg + (tex[t + 1] - mg) * DOKU) * dd + pl) * al + h.src[s3 + 1] * ba);
				o[o4 + 2] = lut(yum(k * (mb + (tex[t + 2] - mb) * DOKU) * dd + pl) * al + h.src[s3 + 2] * ba);
			}
			return cikti;
		};
		// Ayak / kasa: fotoğraftaki ahşabın ortancası (asıl ayak rengi) -> seçilen renk; çıktı üstünde yerinde
		var hexLin = function (x) { return [1, 3, 5].map(function (s) { return LIN[parseInt(x.substr(s, 2), 16)]; }); };
		var ayakBoya = function (f, veri, asilHex, hedefHex) {
			var h = f.ayak, A = hexLin(asilHex), T = hexLin(hedefHex), o = veri.data;
			var k = h.Lm / Math.max(1e-4, A[0] * 0.2126 + A[1] * 0.7152 + A[2] * 0.0722);
			var yum = function (v) { return v < 0.8 ? v : 0.8 + 0.2 * (1 - Math.exp(-(v - 0.8) / 0.2)); };
			var lut = function (v) { v = v * 4095 + 0.5; return SR[v < 0 ? 0 : v > 4095 ? 4095 : v | 0]; };
			for (var j = 0; j < h.n; j++) {
				var o4 = h.idx[j] * 4, rr = h.r[j], dd = Math.pow(rr < 2.5 ? rr : 2.5, 0.75), al = h.a[j], ba = 1 - al;
				o[o4] = lut(yum(T[0] * k * dd) * al + LIN[o[o4]] * ba);
				o[o4 + 1] = lut(yum(T[1] * k * dd) * al + LIN[o[o4 + 1]] * ba);
				o[o4 + 2] = lut(yum(T[2] * k * dd) * al + LIN[o[o4 + 2]] * ba);
			}
		};
		var blob = function (veri) {
			return new Promise(function (ok, hata) {
				var c = d.createElement('canvas'); c.width = veri.width; c.height = veri.height; c.getContext('2d').putImageData(veri, 0, 0);
				if (!c.toBlob) { var u = c.toDataURL('image/jpeg', 0.92); c.width = c.height = 0; ok(u); return; }
				c.toBlob(function (b) { c.width = c.height = 0; b ? ok(URL.createObjectURL(b)) : hata(new Error('blob')); }, 'image/jpeg', 0.92);
			});
		};
		// Görseli göster / aslına döndür (büyük görsel, küçük resim, büyütme penceresi)
		var koy = function (kare, adres) {
			var img = $('img', kare), n = kareler.indexOf(kare), kc = kucukler[n];
			if (!kare.npoAsil) kare.npoAsil = { isik: kare.getAttribute('data-isik'), src: img.getAttribute('src'), srcset: img.getAttribute('srcset'), sizes: img.getAttribute('sizes'), ksrc: kc && kc.getAttribute('src'), ksrcset: kc && kc.getAttribute('srcset') };
			var a = kare.npoAsil, asil = !adres;
			kare.setAttribute('data-isik', asil ? a.isik : adres);
			[[img, a.src, a.srcset], [kc, a.ksrc, a.ksrcset]].forEach(function (x) {
				if (!x[0]) return;
				if (asil) { x[0].setAttribute('src', x[1]); if (x[2]) x[0].setAttribute('srcset', x[2]); }
				else { x[0].removeAttribute('srcset'); x[0].setAttribute('src', adres); }
			});
			if (img && asil && a.sizes) img.setAttribute('sizes', a.sizes);
		};
		// Seçili döşeme rengi + ayak rengi bütün boyanır fotoğraflara (önce görünen); sonuç fotoğraf ve seçim başına saklanır
		var uygula = function () {
			var kod = secKod, ayak = secAyak, benim = ++sira, aktif = kareler.filter(function (k) { return k.classList.contains('is-aktif'); })[0];
			var sirali = boyanir.slice().sort(function (x, y) { return (y === aktif) - (x === aktif); });
			if (sahne) sahne.classList.add('is-boyaniyor');
			return sirali.reduce(function (zincir, kare) {
				return zincir.then(function () {
					if (benim !== sira) return;
					var asil = kare.getAttribute('data-kod'), aAsil = kare.getAttribute('data-ayak-asil');
					// ayar: parlaklık kalibrasyonu için fotoğrafın ölçülen tonuna en yakın kart (yoksa asıl kod; 10 Kas)
					var ayarK = kare.getAttribute('data-ayar-kod') || asil;
					var kB = !!(kod && asil && kod !== asil && dokuAdres[asil] && dokuAdres[kod] && dokuAdres[ayarK]); // asıl rengi serideki değilse boyanmaz
					// fotoğraftaki ayak hiçbir seçeneğe benzemiyorsa (ör. açık meşe) asıl ad seçenek dışıdır: bütün seçenekler boyanır;
					// kalibrasyon ölçülen renkten (data-ayak-asil-renk; 10 Kas paket 18)
					var aOlc = /^#[0-9a-f]{6}$/i.test(kare.getAttribute('data-ayak-asil-renk') || '');
					var aB = !!(ayak && aAsil && ayak !== aAsil && ayakRenk[ayak] && (ayakRenk[aAsil] || aOlc));
					if (!kB && !aB) { koy(kare, ''); return; }
					var anahtar = (kB ? kod : '') + '|' + (aB ? ayak : '');
					kare.npoBoya = kare.npoBoya || {};
					if (!kare.npoBoya[anahtar]) kare.npoBoya[anahtar] = Promise.all([foto(kare), kB ? kumas(ayarK) : null, kB ? kumas(kod) : null]).then(function (x) {
						var f = x[0], veri = kB && f.dos ? boya(f, x[1], x[2]) : new ImageData(new Uint8ClampedArray(f.taban.data), f.W, f.H);
						var aRenk = kare.getAttribute('data-ayak-asil-renk'); // fotoğraftaki ahşabın ölçülen rengi (yoksa seçeneğin rengi; 10 Kas)
						if (aB && f.ayak) ayakBoya(f, veri, /^#[0-9a-f]{6}$/i.test(aRenk || '') ? aRenk : ayakRenk[aAsil], ayakRenk[ayak]);
						return blob(veri);
					});
					return kare.npoBoya[anahtar].then(function (adres) { if (benim === sira) koy(kare, adres); });
				});
			}, Promise.resolve()).catch(function () { boyanir.forEach(function (k) { koy(k, ''); }); }).then(function () {
				if (benim !== sira) return;
				if (sahne) sahne.classList.remove('is-boyaniyor');
				h.setAttribute('data-kumas-boya', kod || ''); h.setAttribute('data-ayak-boya', ayak || ''); // sınama için
			});
		};
		(form || grup).addEventListener('change', function (e) {
			var r = e.target;
			if (r.name === 'kumas') {
				secKod = r.getAttribute('data-kod');
				if (etiket) { etiket.hidden = false; $('i', etiket).style.backgroundImage = 'url("' + dokuAdres[secKod] + '")'; $('span', etiket).textContent = r.value; }
				uygula();
			} else if (r.name === 'ayak' && ayakVar) { secAyak = r.value; uygula(); }
		});
	});

	/* Döşeme rengi -> büyük kumaş görseli (11 Kas 2026, paket 20; fotoğraf boyama kapalı: yukarıdaki blok maske verisi olmadığı için
	   çalışmaz). Seçim teklif mesajına yine yazılır (aşağıdaki WhatsApp bloğu). */
	$$('[data-kumas]').forEach(function (grup) {
		var galeri = $('[data-galeri]');
		if (!galeri) return;
		var form = grup; while (form && form.nodeName !== 'FORM') form = form.parentNode;
		(form || grup).addEventListener('change', function (e) {
			var r = e.target;
			if (r.name !== 'kumas' || !galeri.npoKumas) return;
			// 1.3.19: ürüne özel renk fotoğrafı varsa kumaş kartı açılmaz (araya doku girmesin); fotoğrafı aşağıdaki varyant bloğu koyar
			if (galeri.npoVaryantVar && galeri.npoVaryantVar(r)) return;
			// 1.3.28: büyük kumaş kartı yerine ürün fotoğrafı yerinde + köşede renk (npoKumas eski davranış olarak duruyor)
			if (galeri.npoRenk) galeri.npoRenk(r.value, r.getAttribute('data-doku'));
			else galeri.npoKumas(r.getAttribute('data-buyuk') || r.getAttribute('data-doku'), r.value, r.getAttribute('data-doku'));
		});
	});

	/* Teklif düğmesi kılavuzu: bütün ürünlerde ortak; fareyle üzerine gelince, dokununca ya da klavyeyle odaklanınca kaybolur
	   ve 24 saat çıkmaz (localStorage npo_kilavuz = zaman) */
	var kilavuz = $('[data-kilavuz]');
	if (kilavuz) {
		var kilavuzGordu = false;
		try { kilavuzGordu = Date.now() - (parseInt(localStorage.getItem('npo_kilavuz'), 10) || 0) < 864e5; } catch (e) {}
		if (!kilavuzGordu) {
			var kKap = kilavuz.parentNode, kOlaylar = ['mouseenter', 'pointerdown', 'focusin'], kBitti = false;
			var kKapat = function () {
				kBitti = true;
				try { localStorage.setItem('npo_kilavuz', String(Date.now())); } catch (e) {}
				kilavuz.classList.remove('is-gorunur');
				setTimeout(function () { kilavuz.hidden = true; }, 450);
				kOlaylar.forEach(function (o) { kKap.removeEventListener(o, kKapat); });
			};
			var kAc = function () { setTimeout(function () { if (!kBitti) kilavuz.classList.add('is-gorunur'); }, 500); };
			kilavuz.hidden = false;
			kOlaylar.forEach(function (o) { kKap.addEventListener(o, kKapat); });
			if ('IntersectionObserver' in window) {
				var kIo = new IntersectionObserver(function (g) { if (g[0].isIntersecting) { kIo.disconnect(); kAc(); } }, { threshold: 0.6 });
				kIo.observe(kKap);
			} else kAc();
		}
	}

	/* Ürün seçimi → WhatsApp mesajı */
	$$('[data-secim]').forEach(function (f) {
		var dugme = $('[data-wa-dugme]', f);
		// Görseldeki döşeme (firmanın renk listesi): tek döşeme ya da modele göre; model seçilmeden özet görünür, mesaja girmez.
		var dos = $('[data-gorsel-doseme]', f), dosHarita = {};
		if (dos) { try { dosHarita = JSON.parse(dos.getAttribute('data-gorsel-doseme')) || {}; } catch (e) { dosHarita = {}; } }
		// 1.3.34 (17 Kas): kenar tipi (Sol / Sağ) yalnız kendi satırı (Masa) seçiliyken görünür ve mesaja girer
		var kenar = $('[data-kenar]', f);
		var kenarGoster = function () {
			if (!kenar) return;
			var m = $('input[name="parca"]:checked', f);
			kenar.hidden = !(m && kenar.getAttribute('data-kenar').split('|').indexOf(m.value) > -1);
		};
		/* 1.3.46 (21 Ara): fiyatı model ve döşemeye göre değişen ürün. data-fiyat-tablo = { s: [[model, döşeme, TL], …], d: döşeme
		   fiyatı değiştiriyor mu, n / i: açılış fiyatı ve indirimlisi (aynı oran bütün seçeneklere uygulanır) }. Seçilen model ve
		   döşemeye uyan en ucuz satır gösterilir (seçilmemiş alan için de en ucuz); satır yoksa "Fiyat için bize yazın".
		   Fiyat satırı ürün adının altındadır ([data-fiyat-satir]); biçimi inc/fiyat.php › npo_fiyat_html ile aynıdır. */
		var ft = null, fiyatSatir = $('[data-fiyat-satir]');
		try { ft = JSON.parse(f.getAttribute('data-fiyat-tablo') || 'null'); } catch (e) { ft = null; }
		var tlYaz = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' TL'; };
		var fiyatGuncelle = function () {
			if (!ft || !ft.s || !fiyatSatir) return;
			/* Simülasyon: satır = [model, döşeme, ölçü, TL, başlık, set içeriği, ölçü metni]. Ölçü grubu modele göre açılır;
			   seçilen modelde olmayan döşeme kapanır ve o modelin döşemesine geçilir. */
			var m = $('input[name="parca"]:checked', f), tl = 0, olcu = null, bulunan = null;
			$$('[data-olcu]', f).forEach(function (g) {
				var ac = !!m && g.getAttribute('data-olcu') === m.value;
				g.hidden = !ac;
				if (ac) { olcu = $('input:checked', g); $('[data-secilen-olcu]', g).textContent = olcu ? '· ' + olcu.value : ''; }
			});
			var uygun = ft.s.filter(function (r) { return (!m || r[0] === '' || r[0] === m.value) && (!olcu || r[2] === '' || r[2] === olcu.value); });
			if (ft.d) {
				$$('input[name="doseme"]', f).forEach(function (x) { x.disabled = !uygun.some(function (r) { return r[1] === '' || r[1] === x.value; }); });
				var sec = $('input[name="doseme"]:checked', f);
				if (sec && sec.disabled) { var ilkAcik = $$('input[name="doseme"]', f).filter(function (x) { return !x.disabled; })[0]; if (ilkAcik) ilkAcik.checked = true; }
			}
			var perdeKutu = $('[data-perde]', f), perde = null;
			if (perdeKutu) {
				perdeKutu.hidden = !uygun.some(function (r) { return r[8]; });
				perde = perdeKutu.hidden ? null : $('input[name="perde"]:checked', f);
			}
			var ds = ft.d ? $('input[name="doseme"]:checked', f) : null;
			uygun.forEach(function (r) { if (ds && r[1] !== '' && r[1] !== ds.value) return; if (perde && r[8] && r[8] !== perde.value) return; if (!tl || r[3] < tl) { tl = r[3]; bulunan = r; } });
			f.npoOlcu = olcu ? olcu.value : ''; f.npoSatir = bulunan;
			var boyut = $('[data-boyut]', f);
			if (boyut) {
				boyut.hidden = !(bulunan && bulunan[6]);
				$('[data-boyut-masa]', boyut).textContent = bulunan ? bulunan[6] : '';
				var etj = $('[data-boyut-etajer]', boyut);
				etj.hidden = !(bulunan && bulunan[7]);
				$('.npo-set__metin', etj).textContent = bulunan && bulunan[7] ? bulunan[7] : '';
				$('[data-boyut-bas]', boyut).textContent = (bulunan && /^(Dolap|Sehpa|Etajer)$/.test(bulunan[0]) ? bulunan[0] : 'Masa') + ' ölçüsü';
			}
			var setKutu = $('[data-set]', f);
			if (setKutu) {
				setKutu.hidden = !(bulunan && bulunan[5]);
				if (bulunan && bulunan[5]) { $('.npo-set__bas', setKutu).textContent = bulunan[4]; 
					var kap = $('[data-set-metin]', setKutu), liste = null;
					kap.textContent = '';
					bulunan[5].split('\n').forEach(function (x) {
						var madde = x.indexOf('• ') === 0, el = document.createElement(madde ? 'li' : 'p');
						el.textContent = madde ? x.slice(2) : x;
						if (!madde) { el.className = 'npo-set__metin'; kap.appendChild(el); return; }
						if (!liste) { liste = document.createElement('ul'); liste.className = 'npo-set__liste'; kap.appendChild(liste); }
						liste.appendChild(el);
					}); }
			}
			var ind = tl && ft.i && ft.n && ft.i < ft.n ? Math.floor((2 * tl * ft.i + ft.n) / (2 * ft.n)) : 0;
			if (!(ind > 0 && ind < tl)) ind = 0;
			var metin = tl ? tlYaz(ind || tl) : '';
			if (fiyatSatir.getAttribute('data-fiyat-son') !== String(tl) + '/' + ind) {
				fiyatSatir.setAttribute('data-fiyat-son', String(tl) + '/' + ind);
				fiyatSatir.textContent = '';
				var parca = function (etiket, sinif, yazi) { var x = d.createElement(etiket); x.className = sinif; x.textContent = yazi; fiyatSatir.appendChild(x); };
				if (!tl) { fiyatSatir.className = 'npo-fiyat npo-fiyat--yok'; fiyatSatir.textContent = 'Fiyat için bize yazın'; }
				else if (ind) { fiyatSatir.className = 'npo-fiyat npo-fiyat--ind'; parca('del', 'npo-fiyat__eski', tlYaz(tl)); fiyatSatir.appendChild(d.createTextNode(' ')); parca('ins', 'npo-fiyat__simdi', tlYaz(ind)); parca('span', 'npo-fiyat__kdv', '+ KDV'); parca('span', 'npo-fiyat__oran', '%' + Math.round(100 - 100 * ft.i / ft.n) + ' indirim'); }
				else { fiyatSatir.className = 'npo-fiyat'; parca('span', 'npo-fiyat__simdi', tlYaz(tl)); }
			}
			if (metin) metin += ' + KDV';
			f.setAttribute('data-fiyat', metin + (ind ? ' (liste fiyatı ' + tlYaz(tl) + ', %' + Math.round(100 - 100 * ft.i / ft.n) + ' indirimli)' : ''));
			// Telefonda (kaydırmalı seçim düzeni) fotoğrafın köşesindeki fiyat: seçim yapılırken fiyat satırı yukarıda kalır
			var etiket = $('[data-fiyat-etiket]');
			if (etiket) etiket.textContent = metin;
		};
		var guncelle = function () {
			fiyatGuncelle();
			var satir = ['Merhaba, şu ürün için fiyat teklifi almak istiyorum:', 'Ürün: ' + f.getAttribute('data-urun')];
			/* 1.3.46 (19 Ara): kısa açıklama (data-aciklama) üründen sonra, fiyat (data-fiyat; fiyatsız üründe boş) adresten önce */
			var aciklama = f.getAttribute('data-aciklama'), fiyat = f.getAttribute('data-fiyat');
			if (aciklama) satir.push(aciklama);
			/* 1.3.31 (17 Kas): renk grubu adları üründen (masalar: Ahşap rengi / Metal rengi) */
			[['parca', 'Model'], ['kenar', 'Kenar tipi'], ['perde', 'Perde'], ['doseme', 'Döşeme'], ['kumas', f.getAttribute('data-etiket-kumas') || 'Döşeme rengi'], ['renk', 'Renk'], ['ayak', f.getAttribute('data-etiket-ayak') || 'Ayak rengi']].forEach(function (a) {
				if (a[0] === 'kenar' && (!kenar || kenar.hidden)) return;
				var s = $('input[name="' + a[0] + '"]:checked', f), yaz = $('[data-secilen="' + a[0] + '"]', f);
				if (yaz) yaz.textContent = s ? '· ' + s.value : '';
				if (s && (s.closest('[data-sabit]') || s.closest('[data-perde][hidden]'))) return;
				if (s) satir.push((a[0] === 'kenar' ? 'Etajer yönü' : a[1]) + ': ' + s.value);
				if (a[0] === 'parca' && f.npoOlcu) satir.push('Ölçü: ' + f.npoOlcu);
			});
			if (dos) {
				var model = $('input[name="parca"]:checked', f), d = (model && dosHarita[model.value]) || dos.getAttribute('data-tek');
				$('[data-dos-metin]', dos).textContent = d || dos.getAttribute('data-ozet');
				if (d) satir.push('Görseldeki döşeme: ' + d);
			}
			if (fiyat) satir.push('Fiyat: ' + fiyat);
			satir.push(f.getAttribute('data-url'));
			if (f.npoSatir && f.npoSatir[5] && f.npoSatir[4] === 'Set içeriği') satir.splice(satir.length - 1, 0, 'Set içeriği:\n' + f.npoSatir[5]);
			if (dugme) dugme.href = waLink(satir.join('\n'));
			$$('[data-wa-es]').forEach(function (x) { x.href = waLink(satir.join('\n')); });
		};
		f.addEventListener('change', function (e) {
			// Model seçilince ana görsel o modelin görseline geçer (görsel no yönetimde "Ad | Ölçü | Görsel no").
			var t = e.target, galeri = $('[data-galeri]');
			// 1.3.19: bu modelin renk fotoğrafı gösterilecekse galeri o modelin fotoğrafına geçmez (araya eski fotoğraf girmesin);
			// fotoğrafı aşağıdaki varyant bloğu solarak koyar
			if (t.name === 'parca' && galeri && galeri.npoVaryantVar && galeri.npoVaryantVar(t)) { /* varyant bloğu */ }
			else if (t.name === 'parca' && galeri && galeri.npoSec && t.hasAttribute('data-gorsel')) galeri.npoSec(parseInt(t.getAttribute('data-gorsel'), 10), t.value);
			// fotoğrafı olmayan model (10 Kas, paket 18): en yakın kanepe fotoğrafı, model etiketi gösterilmeden
			else if (t.name === 'parca' && galeri && galeri.npoSec && t.hasAttribute('data-gorsel-yedek')) galeri.npoSec(parseInt(t.getAttribute('data-gorsel-yedek'), 10), '');
			// 1.3.28 (11B): renk seçiliyken renk fotoğrafı OLMAYAN modele geçilirse köşedeki renk etiketi kalır (New Chester Tekli)
			var ks = $('input[name="kumas"]:checked', f);
			if (t.name === 'parca' && ks && galeri && galeri.npoRenk && !(galeri.npoVaryantVar && galeri.npoVaryantVar(t))) galeri.npoRenk(ks.value, ks.getAttribute('data-doku'));
			if (t.name === 'parca') kenarGoster();
			guncelle();
		});
		f.addEventListener('input', guncelle);
		// 14 Kas (1.3.28): zaten seçili seçeneğe (model, döşeme rengi, ayak rengi) yeniden dokununca 'change' olmaz -> galeriden eski
		// bir fotoğrafa bakıldıktan sonra seçimin fotoğrafına dönülemiyordu (kullanıcı: "eski resim varyant seçili gibi kalıyor").
		// Dokunmadan önceki seçimler saklanır; aynı seçeneğe tıklanırsa change yeniden gönderilir.
		var onceki = {};
		var seciliSakla = function () {
			['parca', 'kumas', 'ayak'].forEach(function (ad) { var c = $('input[name="' + ad + '"]:checked', f); onceki[ad] = c ? c.value : null; });
		};
		f.addEventListener('pointerdown', seciliSakla, true);
		f.addEventListener('keydown', seciliSakla, true);
		f.addEventListener('click', function (e) {
			var t = e.target;
			if (!/^(parca|kumas|ayak)$/.test(t.name) || !t.checked || onceki[t.name] !== t.value) return;
			onceki[t.name] = null;
			t.dispatchEvent(new Event('change', { bubbles: true }));
		});
		f.addEventListener('submit', function (e) { e.preventDefault(); });
		kenarGoster();
		guncelle();
		// Açılışta seçili gelen model (Tekli, 10 Kas 2026): fotoğrafın üstünde model etiketi görünür, otomatik döngü durur.
		var ilkModel = $('input[name="parca"]:checked', f), ilkGaleri = $('[data-galeri]');
		if (ilkModel && ilkModel.hasAttribute('data-gorsel') && ilkGaleri && ilkGaleri.npoSec) ilkGaleri.npoSec(parseInt(ilkModel.getAttribute('data-gorsel'), 10), ilkModel.value);
	});

	/* Ürüne özel hazır renk fotoğrafları (13 Kas 2026, 1.3.18; ilk ürün Air Metal): döşeme rengi seçiliyken model, renk ya da
	   ayak rengi değişince o kombinasyonun fotoğrafı ürün görselinin yerinde görünür; renk seçilmemişse galeri eskisi gibi.
	   Veri: galerinin data-varyant = { "Model|kod|Ayak": [büyük, küçük] } (inc/kumas.php npo_varyant). Bu blok kumaş kartı ve
	   model bloklarından SONRA kaydedilmeli (aynı form; önce onlar çalışır, sonra burası ürün fotoğrafını koyar). */
	$$('[data-galeri][data-varyant]').forEach(function (galeri) {
		var harita = {};
		try { harita = JSON.parse(galeri.getAttribute('data-varyant')) || {}; } catch (e) { harita = {}; }
		var form = $('[data-secim]');
		if (!form || !galeri.npoVaryant) return;
		var varsAyak = galeri.getAttribute('data-varyant-ayak') || '';
		var dar = window.matchMedia ? window.matchMedia('(max-width: 760px)') : { matches: false };
		// 14 Kas (1.3.27): satır adı "Tekli bekleme" / "Üçlü (270 cm)" olabilir -> yalnız ilk kelime (Tekli / İkili / Üçlü) aranır
		// 14 Kas (1.3.28, adım 3): önce satırın tam adı (Müdür koltuğu, Boho 1), sonra ilk kelime (Tekli / İkili / Üçlü), sonra
		// modelsiz anahtar ('|NN|Ayak': tek fotoğraflı ürün, modüller)
		var adresi = function (model, kod, ayak) {
			var m = String(model || ''), son_ = '|' + kod + '|' + ayak;
			var v = harita[m + son_] || harita[m.split(' ')[0] + son_] || harita[son_];
			return v ? v[dar.matches ? 1 : 0] : '';
		};
		// model seçili değilse ilk model satırı (eskiden sabit 'Tekli'; Meşk gibi Tekli'siz üründe renk fotoğrafı açılmıyordu)
		var ilkModel = function () { var x = $('input[name="parca"]', form); return x ? x.value : ''; };
		// Son seçilen kutu olaydan alınır: telefondaki kaydırmalı seçim (tekerlek) kutuyu olaydan hemen sonra işaretsiz bırakabiliyor
		var son = { kumas: null, parca: null, ayak: null, kenar: null };
		// 1.3.34 (17 Kas): kenar tipi (Sol / Sağ) yalnız data-kenar satırında (Masa); Sağ -> 'Masa Sağ' anahtarı (ayna fotoğraf)
		var kenarGrup = $('[data-kenar]', form);
		var modelAdi = function (m, t) {
			var v = m ? m.value : ilkModel();
			if (kenarGrup && kenarGrup.getAttribute('data-kenar').split('|').indexOf(v) > -1) {
				var kn = t && t.name === 'kenar' ? t : (son.kenar || $('input[name="kenar"]:checked', form));
				if (kn && kn.value !== 'Sol') v += ' ' + kn.value;
			}
			return v;
		};
		// 1.3.19: seçimin fotoğrafı var mı (kumaş kartı ve model blokları sorar; t = olayın kutusu, henüz son'a yazılmadı)
		var adresSec = function (t) {
			var al = function (ad) { return t && t.name === ad ? t : (son[ad] || $('input[name="' + ad + '"]:checked', form)); };
			var k = al('kumas');
			if (!k) return '';
			var m = al('parca'), a = al('ayak');
			return adresi(modelAdi(m, t), k.getAttribute('data-kod'), a ? a.value : varsAyak);
		};
		galeri.npoVaryantVar = function (t) { return !!adresSec(t); };
		// 1.3.26 (kullanıcı 13 Kas: "ilk tıklayan kişi direk ayak tıklarsa resim değişmiyor"): galerideki model görselleri ürünün
		// varsayılan rengindedir (data-varyant-renk = npo_seri_ilk; Air Metal 07, Abide 21). Renk seçilmeden AYAK değişirse o renk
		// seçilir (etiket, teklif mesajı ve telefon şeridi de güncellensin diye change olayıyla) ve fotoğraf o renkten gelir.
		var varsRenk = galeri.getAttribute('data-varyant-renk') || '';
		var goster = function (neden) {
			var k = son.kumas || $('input[name="kumas"]:checked', form);
			if (!k && (neden === 'ayak' || neden === 'kenar') && varsRenk) {
				var d = $$('input[name="kumas"]', form).filter(function (x) { return x.getAttribute('data-kod') === varsRenk; })[0];
				if (d) { d.checked = true; d.dispatchEvent(new Event('change', { bubbles: true })); }
				return;
			}
			if (!k) return;
			var m = son.parca || $('input[name="parca"]:checked', form), a = son.ayak || $('input[name="ayak"]:checked', form);
			var kod = k.getAttribute('data-kod'), ayak = a ? a.value : varsAyak, mAd = modelAdi(m), adres = adresi(mAd, kod, ayak);
			if (!adres) return;
			galeri.npoVaryant(adres, k.value, k.getAttribute('data-doku'), m ? mAd : '');
			// aynı renkteki öteki modeller önceden yüklenir (model değiştirince bekleme olmasın)
			$$('input[name="parca"]', form).forEach(function (x) { var u = adresi(x.value, kod, ayak); if (u && u !== adres) { var i = new Image(); i.src = u; } });
		};
		form.addEventListener('change', function (e) { var t = e.target; if (/^(parca|kumas|ayak|kenar)$/.test(t.name)) { son[t.name] = t; goster(t.name); } });
	});

	/* Telefonda kaydırmalı seçim (tekerlek): yalnız kumaş serisi olan üründe (.npo-urun--tekerlek) ve ≤ 760 px (kullanıcı, 9 Kas 2026;
	   önizleme Salba\renk-onizleme\abide-telefon-secim.html). Model / döşeme rengi / ayak rengi sağa sola kayan açılı şerit olur:
	   parmakla ya da fareyle çevrilir, ortaya oturan seçilir (dokunmadan); dokununca ya da okla bir adım döner. Seçim 'change' olayıyla
	   var olan işleyicilere gider (boyama, model fotoğrafı, WhatsApp mesajı). Açılış: ortadaki model ve ayak, döşeme rengi serinin
	   'ilk' ayarı (Chester 07). Fotoğraf üstte sabit (CSS); küçük resimler yerine parmakla kaydırma + noktalar. */
	(function () {
		var urun = $('.npo-urun--tekerlek');
		if (!urun || !window.matchMedia || !matchMedia('(max-width: 760px)').matches) return;
		var mq = matchMedia('(max-width: 760px)'), form = $('[data-secim]', urun), galeri = $('[data-galeri]', urun);
		if (!form) return;
		var azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
		var OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
		var kumasAlan = $('[data-kumas]', form);
		var tanim = [
			{ ad: 'parca', tur: 'model', g: 96, ok: 167 },
			{ ad: 'kumas', tur: 'kumas', g: 52, ok: 161, ilk: kumasAlan ? kumasAlan.getAttribute('data-ilk') : '' },
			{ ad: 'ayak', tur: 'ayak', g: 64, ok: 119 }
		];
		var seritler = [];
		tanim.forEach(function (t) {
			var ilkInp = $('input[name="' + t.ad + '"]', form), s = ilkInp && ilkInp.parentNode && ilkInp.parentNode.parentNode;
			if (!s) return;
			var el = $$('label', s);
			if (el.length < 2) return;
			var govde = d.createElement('div');
			govde.className = 'npo-tk__govde npo-tk__govde--' + t.tur;
			govde.style.setProperty('--g', t.g + 'px'); govde.style.setProperty('--ok', t.ok + 'px');
			s.parentNode.insertBefore(govde, s); govde.appendChild(s); s.classList.add('npo-tk');
			var sol = d.createElement('button'), sag = d.createElement('button');
			sol.type = sag.type = 'button'; sol.className = 'npo-tk__ok npo-tk__ok--sol'; sag.className = 'npo-tk__ok npo-tk__ok--sag';
			sol.innerHTML = OK; sag.innerHTML = OK.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7');
			sol.setAttribute('aria-label', 'Önceki'); sag.setAttribute('aria-label', 'Sonraki');
			govde.appendChild(sol); govde.appendChild(sag);
			var secili = -1, zaman = 0, kare = 0, sessiz = false, surukle = null, tikEngel = false;
			// 11 Kas (paket 20): döşeme rengi açılışta seçilmez; kaydırmayla seçim yalnız kullanıcı şeride dokunduktan sonra
			var dokundu = t.tur !== 'kumas';
			['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(function (ol) { s.addEventListener(ol, function () { dokundu = true; }, { passive: true }); });
			var ortadaki = function () {
				var m = s.scrollLeft + s.clientWidth / 2, en = 0, fark = 1e9;
				el.forEach(function (o, j) { var df = Math.abs(o.offsetLeft + o.offsetWidth / 2 - m); if (df < fark) { fark = df; en = j; } });
				return en;
			};
			var temizle = function () { el.forEach(function (o) { o.style.transform = ''; o.style.opacity = ''; o.classList.remove('is-orta'); }); };
			var gorunum = function () { // silindir: ortadan uzaklaştıkça yana döner (±36°), geri çekilir, solar
				kare = 0;
				if (!mq.matches) { temizle(); return; }
				var m = s.scrollLeft + s.clientWidth / 2, yari = s.clientWidth / 2 || 1, orta = ortadaki();
				el.forEach(function (o, j) {
					var sd = Math.max(-1.3, Math.min(1.3, (o.offsetLeft + o.offsetWidth / 2 - m) / yari)), a = Math.abs(sd);
					o.style.transform = 'rotateY(' + (sd * 36).toFixed(1) + 'deg) translateZ(' + (-a * 20).toFixed(1) + 'px)';
					o.style.opacity = Math.max(0.15, 1 - 0.55 * a).toFixed(3);
					o.classList.toggle('is-orta', j === orta);
				});
				sol.disabled = orta <= 0; sag.disabled = orta >= el.length - 1;
			};
			var sec = function (j) {
				if (j === secili) return;
				secili = j;
				var inp = $('input', el[j]);
				inp.checked = true;
				inp.dispatchEvent(new Event('change', { bubbles: true }));
			};
			var git = function (j, yumusak) { s.scrollTo({ left: el[j].offsetLeft - (s.clientWidth - el[j].offsetWidth) / 2, behavior: yumusak ? 'smooth' : 'auto' }); };
			s.addEventListener('scroll', function () {
				if (!kare) kare = requestAnimationFrame(gorunum);
				if (sessiz || surukle || !mq.matches) return;
				clearTimeout(zaman); zaman = setTimeout(function () { if (dokundu) sec(ortadaki()); }, 90);
			}, { passive: true });
			// Fareyle tut-sürükle; dokunmatikte tarayıcının kendi kaydırması
			s.addEventListener('pointerdown', function (e) { if (mq.matches && e.pointerType === 'mouse' && e.button === 0) surukle = { x: e.clientX, sl: s.scrollLeft, oynadi: false, id: e.pointerId }; });
			s.addEventListener('pointermove', function (e) {
				if (!surukle) return;
				var dx = e.clientX - surukle.x;
				if (!surukle.oynadi && Math.abs(dx) > 4) { surukle.oynadi = true; s.classList.add('is-surukle'); try { s.setPointerCapture(surukle.id); } catch (er) {} }
				if (surukle.oynadi) s.scrollLeft = surukle.sl - dx;
			});
			var birak = function () {
				if (!surukle) return;
				var oyn = surukle.oynadi;
				surukle = null; s.classList.remove('is-surukle');
				if (oyn) { tikEngel = true; setTimeout(function () { tikEngel = false; }, 0); var j = ortadaki(); git(j, true); sec(j); }
			};
			s.addEventListener('pointerup', birak); s.addEventListener('pointercancel', birak); s.addEventListener('lostpointercapture', birak);
			el.forEach(function (o, j) {
				o.addEventListener('click', function (e) { if (!mq.matches) return; e.preventDefault(); if (tikEngel) return; git(j, true); sec(j); });
			});
			sol.addEventListener('click', function () { var j = Math.max(0, ortadaki() - 1); git(j, true); sec(j); });
			sag.addEventListener('click', function () { var j = Math.min(el.length - 1, ortadaki() + 1); git(j, true); sec(j); });
			// Klavye (ok tuşları radyo seçimini değiştirir): seçileni ortaya getir
			s.addEventListener('change', function (e) {
				if (!e.isTrusted) return;
				for (var j = 0; j < el.length; j++) if (el[j].contains(e.target)) { secili = j; git(j, true); }
			});
			// Açılışta bir kez sağa-sola kıpırdar: döndüğü belli olsun (seçim değişmez; hareket azaltma açıksa daha yavaş)
			var kipirdat = function (gecikme) {
				setTimeout(function () {
					if (!mq.matches) return;
					var bas = s.scrollLeft, t0 = 0, sure = azHareket ? 1600 : 1000, gen = Math.min(30, el[0].offsetWidth * 0.4);
					sessiz = true; s.classList.add('is-surukle');
					var adim = function (zm) {
						if (!t0) t0 = zm;
						var p = Math.min(1, (zm - t0) / sure);
						s.scrollLeft = bas + Math.sin(p * Math.PI * 2) * gen * (1 - 0.4 * p);
						if (p < 1) requestAnimationFrame(adim); else { s.scrollLeft = bas; s.classList.remove('is-surukle'); sessiz = false; gorunum(); }
					};
					requestAnimationFrame(adim);
				}, gecikme);
			};
			// Açılış seçimi: işaretli olan (tarayıcı geri gelişte hatırlarsa), yoksa serinin 'ilk' rengi, yoksa ortadaki
			var ilk = function () {
				var j = -1, k;
				for (k = 0; k < el.length; k++) if ($('input', el[k]).checked) j = k;
				if (j < 0 && t.ilk) for (k = 0; k < el.length; k++) if ($('input', el[k]).getAttribute('data-kod') === t.ilk) j = k;
				// 1.3.46 (21 Ara): fiyatı seçime göre değişen üründe, seçili model yoksa en ucuz model ortaya gelir (sayfa en ucuz fiyatla açılır)
				if (j < 0 && t.ad === 'parca' && form.getAttribute('data-fiyat-model')) for (k = 0; k < el.length; k++) if ($('input', el[k]).value === form.getAttribute('data-fiyat-model')) j = k;
				if (j < 0) j = Math.floor((el.length - 1) / 2);
				if (t.tur === 'kumas') { secili = $('input', el[j]).checked ? j : -1; git(j, false); gorunum(); return; } // yalnız ortalanır
				git(j, false); sec(j); gorunum();
			};
			seritler.push({ ilk: ilk, gorunum: gorunum, kipirdat: kipirdat, temizle: temizle });
		});
		seritler.forEach(function (s) { s.ilk(); });
		seritler.forEach(function (s, n) { s.kipirdat(600 + n * 350); });
		var mqDegisti = function () { seritler.forEach(function (s) { if (mq.matches) s.gorunum(); else s.temizle(); }); };
		if (mq.addEventListener) mq.addEventListener('change', mqDegisti); else if (mq.addListener) mq.addListener(mqDegisti);

		// Fotoğraf: parmakla sağa sola kaydırma + noktalar (küçük resimler telefonda gizli)
		var sahne = galeri && $('.npo-urun__sahne', galeri), kareler = galeri ? $$('.npo-urun__kare', galeri) : [];
		if (sahne && kareler.length > 1) {
			var nk = d.createElement('div');
			nk.className = 'npo-urun__noktalar'; nk.setAttribute('aria-hidden', 'true');
			kareler.forEach(function () { nk.appendChild(d.createElement('i')); });
			sahne.parentNode.insertBefore(nk, sahne.nextSibling);
			var aktifNo = function () { for (var j = 0; j < kareler.length; j++) if (kareler[j].classList.contains('is-aktif')) return j; return 0; };
			var noktala = function () { var n = aktifNo(); $$('i', nk).forEach(function (x, j) { x.classList.toggle('is-aktif', j === n); }); };
			noktala();
			if (window.MutationObserver) kareler.forEach(function (k) { new MutationObserver(noktala).observe(k, { attributes: true, attributeFilter: ['class'] }); });
			var dk = null, kaydi = false;
			sahne.addEventListener('touchstart', function (e) { var t = e.touches[0]; dk = { x: t.clientX, y: t.clientY }; kaydi = false; }, { passive: true });
			sahne.addEventListener('touchend', function (e) {
				if (sahne.npoMercekKullanildi) { dk = null; return; } // 1.3.21: mercekle gezinirken fotoğraf değişmesin
				if (!dk) return;
				var t = e.changedTouches[0], dx = t.clientX - dk.x, dy = t.clientY - dk.y;
				dk = null;
				if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && galeri.npoSec) {
					kaydi = true; setTimeout(function () { kaydi = false; }, 350); // kaydırmanın ardından gelen tıklama ışık kutusunu açmasın
					galeri.npoSec((aktifNo() + (dx < 0 ? 1 : -1) + kareler.length) % kareler.length);
				}
			}, { passive: true });
			sahne.addEventListener('click', function (e) { if (kaydi) { kaydi = false; e.stopPropagation(); e.preventDefault(); } }, true);
		}
	})();

	/* WhatsApp iletişim formu (e-posta yok) */
	$$('[data-wa-form]').forEach(function (f) {
		f.addEventListener('submit', function (e) {
			e.preventDefault();
			var v = function (n) { var el = f.elements[n]; return el ? el.value.trim() : ''; };
			var m = ['Merhaba, Nappa Office sitesinden yazıyorum.'];
			if (v('ad')) m.push('Ad: ' + v('ad'));
			if (v('telefon')) m.push('Telefon: ' + v('telefon'));
			m.push('Ürün: ' + (v('urun') || 'Genel bilgi'));
			if (v('mesaj')) m.push('Mesaj: ' + v('mesaj'));
			m.push('Sayfa: ' + document.title.split(' | ')[0]);
			m.push(location.href.split('#')[0]);
			if (window.NappaContactAds) NappaContactAds.whatsappFormClick();
				if (window.NappaChatGPTAds) NappaChatGPTAds.whatsappFormClick();
			window.open(waLink(m.join('\n')), '_blank', 'noopener');
		});
	});

	/* Harita: tıklayınca yüklenir */
	$$('[data-harita-ac]').forEach(function (b) {
		b.addEventListener('click', function () {
			var kap = b.closest('[data-harita]');
			var fr = d.createElement('iframe');
			// 1.3.34 (17 Kas): iki harita (İstanbul + Konya); gömme adresi ve başlık haritanın kendisinden
			fr.src = kap.getAttribute('data-harita-src') || NPO.harita; fr.title = kap.getAttribute('data-harita-ad') || 'Nappa Office İstanbul showroom haritası'; fr.loading = 'lazy'; fr.referrerPolicy = 'no-referrer-when-downgrade';
			kap.appendChild(fr);
			$$('.npo-harita__pin, .npo-harita__kaynak, .npo-harita__gorsel', kap).forEach(function (x) { x.remove(); });
			b.remove();
		});
	});

	/* Çerez bandı: tercih localStorage + çerezde (180 gün); Google İzin Modu güncellenir, 'npo:cerez' olayı yayılır */
	var cerez = $('#npo-cerez'), cerezPanel = $('#npo-cerez-panel');
	// Seçim localStorage'dan; yoksa / engelliyse npo_cerez çerezinden (18 Kas 2026: varsayılan açık olduğundan "Zorunlu" seçimi kaybolmasın).
	var cerezOku = function () {
		var k = null;
		try { k = JSON.parse(localStorage.getItem('npo_cerez') || 'null'); } catch (e) {}
		if (!k) { var m = d.cookie.match(/(?:^|; )npo_cerez=([01])([01])/); if (m) k = { a: +m[1], p: +m[2] }; }
		return k;
	};
	// 18 Kas 2026: seçim yoksa isteğe bağlı bütün kategoriler açık sayılır (varsayılan açık, isteyen Zorunlu / anahtarla kapatır).
	var cerezDurum = function () { return cerezOku() || { a: 1, p: 1 }; };
	// Kapatılan kategorinin daha önce yazılmış çerezleri silinir (varsayılan açıkken ilk ziyarette yazılmış olabilir).
	var cerezSil = function (desen) {
		var alanlar = location.hostname.split('.');
		d.cookie.split(';').forEach(function (s) {
			var ad = s.split('=')[0].trim();
			if (!ad || !desen.test(ad)) return;
			for (var i = 0; i < alanlar.length - 1; i++) d.cookie = ad + '=; Max-Age=0; path=/; domain=.' + alanlar.slice(i).join('.');
			d.cookie = ad + '=; Max-Age=0; path=/';
		});
	};
	var cerezYaz = function (a, p) {
		var t = { a: a ? 1 : 0, p: p ? 1 : 0, t: new Date().toISOString(), v: 1 };
		try { localStorage.setItem('npo_cerez', JSON.stringify(t)); } catch (e) {}
		d.cookie = 'npo_cerez=' + t.a + t.p + '; max-age=' + 60 * 60 * 24 * 180 + '; path=/; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
		if (typeof window.gtag === 'function') window.gtag('consent', 'update', { analytics_storage: a ? 'granted' : 'denied', ad_storage: p ? 'granted' : 'denied', ad_user_data: p ? 'granted' : 'denied', ad_personalization: p ? 'granted' : 'denied' });
		if (!a) cerezSil(/^(_ga|_gid|_gat)/);
		if (!p) { if (typeof window.fbq === 'function') window.fbq('consent', 'revoke'); cerezSil(/^(_fbp|_fbc|_gcl_)/); }
		try { window.dispatchEvent(new CustomEvent('npo:cerez', { detail: t })); } catch (e) {}
		cerezKapat();
	};
	var cerezAc = function (panel) {
		if (!cerez) return;
		var k = cerezDurum();
		$$('[data-cerez-tur]', cerez).forEach(function (c) { c.checked = !!k[c.getAttribute('data-cerez-tur')]; });
		cerez.hidden = false; d.body.classList.add('npo-cerez-acik');
		if (panel && cerezPanel) { cerezPanel.hidden = false; $('[data-cerez="ayar"]', cerez).setAttribute('aria-expanded', 'true'); }
	};
	var cerezKapat = function () { if (cerez) { cerez.hidden = true; d.body.classList.remove('npo-cerez-acik'); } };
	// Ölçüm kodları kategori açıksa (seçim yoksa açık sayılır) ve kimlik girilmişse yüklenir (Nappa / MEO PRO › Site Ayarları).
	var olcumYuklendi = {};
	var olcum = function (k) {
		if (!k || !window.NPO) return;
		if (k.a && NPO.ga4 && !olcumYuklendi.ga4) {
			olcumYuklendi.ga4 = 1;
			var s = d.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + NPO.ga4; d.head.appendChild(s);
			window.gtag('js', new Date()); window.gtag('config', NPO.ga4);
		}
		if (k.p && NPO.piksel && !olcumYuklendi.piksel) {
			olcumYuklendi.piksel = 1;
			/* eslint-disable */
			!function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, d, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
			window.fbq('init', NPO.piksel); window.fbq('track', 'PageView');
		}
	};
	// Reklam iletişim dönüşümleri (Google: nappa-ads.js / ChatGPT Ads: nappa-chatgpt-ads.js) pazarlama (p) onayına bağlı: açılışta + her onay değişiminde iki izleyiciye de bildirilir (varsayılan açık -> ilk ziyarette p=1 kabul edilir).
	var adsOnay = function (k) { var izin = !!( k && k.p ); if (window.NappaContactAds) NappaContactAds.setMarketingConsent( izin ); if (window.NappaChatGPTAds) NappaChatGPTAds.setMarketingConsent( izin ); };
	olcum(cerezDurum()); adsOnay(cerezDurum());
	window.addEventListener('npo:cerez', function (e) { olcum(e.detail); adsOnay(e.detail); });
	if (cerez) {
		if (!cerezOku()) cerezAc(false);
		cerez.addEventListener('click', function (e) {
			var b = e.target.closest('[data-cerez]'); if (!b) return;
			var is = b.getAttribute('data-cerez');
			if (is === 'kabul') cerezYaz(1, 1);
			if (is === 'red') cerezYaz(0, 0);
			if (is === 'ayar') { cerezPanel.hidden = !cerezPanel.hidden; b.setAttribute('aria-expanded', cerezPanel.hidden ? 'false' : 'true'); }
			if (is === 'kaydet') cerezYaz($('[data-cerez-tur="a"]', cerez).checked, $('[data-cerez-tur="p"]', cerez).checked);
		});
		$$('[data-cerez-ac]').forEach(function (b) { b.addEventListener('click', function () { cerezAc(true); }); });
	}

	/* Yasal metin içindekiler: okunan bölüm vurgulanır */
	var icindekiler = $$('.npo-yasal__icindekiler a');
	if (icindekiler.length && 'IntersectionObserver' in window) {
		var izle = new IntersectionObserver(function (g) {
			g.forEach(function (x) { if (x.isIntersecting) icindekiler.forEach(function (a) { a.classList.toggle('is-aktif', a.getAttribute('href') === '#' + x.target.id); }); });
		}, { rootMargin: '-20% 0px -70% 0px' });
		icindekiler.forEach(function (a) { var h2 = d.getElementById(a.getAttribute('href').slice(1)); if (h2) izle.observe(h2); });
	}

	/* Akordeon: aynı gruptan yalnız biri açık (name niteliğini desteklemeyen tarayıcılar için) */
	$$('.npo-akordeon__oge').forEach(function (o) {
		o.addEventListener('toggle', function () {
			if (!o.open) return;
			$$('.npo-akordeon__oge[name="' + o.getAttribute('name') + '"]').forEach(function (x) { if (x !== o) x.open = false; });
		});
	});

	/* Alt bilgi: showroom şu an açık mı (İstanbul saatiyle) */
	$$('.npo-alt__durum').forEach(function (el) {
		var a = el.getAttribute('data-acilis'), k = el.getAttribute('data-kapanis'); if (!a || !k) return;
		var dk = function (s) { var p = s.split(':'); return +p[0] * 60 + +p[1]; };
		var p = new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
		var simdi = dk(p), acik = simdi >= dk(a) && simdi < dk(k);
		el.classList.toggle('is-kapali', !acik);
		$('span', el).textContent = acik ? 'Şu an açık · ' + k + '\u2019e kadar' : 'Şu an kapalı · ' + a + '\u2019da açılır';
	});

	/* Ürün açıklaması: metin kutuya sığmıyorsa "Devamını okuyun" */
	$$('[data-devam]').forEach(function (k) {
		var m = $('.npo-aciklama__metin', k), b = $('.npo-aciklama__devam', k);
		var olc = function () { if (k.classList.contains('is-acik')) return; var uzun = m.scrollHeight > m.clientHeight + 8; k.classList.toggle('is-uzun', uzun); b.hidden = !uzun; };
		olc(); window.addEventListener('load', olc); window.addEventListener('resize', olc);
		b.addEventListener('click', function () {
			var ac = !k.classList.contains('is-acik');
			k.classList.toggle('is-acik', ac); b.setAttribute('aria-expanded', ac ? 'true' : 'false');
			$('span', b).textContent = ac ? 'Daha az gösterin' : 'Devamını okuyun';
			if (!ac) { olc(); k.scrollIntoView({ block: 'nearest' }); }
		});
	});

	/* Esc ve ok tuşları */
	d.addEventListener('keydown', function (e) {
		if (e.key === 'Escape') { megaKapat(); cekmeceKapat(); destekKapat(); isikKapat(); }
		if (isik && !isik.hidden) {
			if (e.key === 'ArrowLeft') isikGoster(isikI - 1);
			if (e.key === 'ArrowRight') isikGoster(isikI + 1);
		}
	});

	/* Tasarım kimliği (devam) + onarıcı: footer imzası dağınık parçalardan birleşir; biri bozulursa yedek koddan, silinirse DOM'a
	   yeniden yazılır. Düz metin ad / adres yok; parçaların hepsi değişmeden imza kaldırılamaz. */
	(function () {
		var _b2 = [111, 109], _b3 = [97, 110], _b9 = [105, 128, 116, 108, 118, 116, 104, 117], _bs = 856, _u0b = [115, 58, 47, 47], _u1 = [46, 99, 111, 109, 47];
		var mk = function (a) { return String.fromCharCode.apply(null, a); };
		var marka = function () {
			var p = _b0.concat(_b1, _b2, _b3), s = 0, i;
			for (i = 0; i < p.length; i++) s += p[i];
			if (s === _bs) return mk(p);               // birincil parçalar sağlam
			return mk(_b9.map(function (c) { return c - 7; })); // bozulduysa bağımsız yedek
		};
		var link = function () { return mk(_u0a.concat(_u0b)) + marka() + mk(_u1); };
		var etiket = function () { return mk(_lb); };
		var yaziyor = false, zaman;
		var kur = function () {
			var ana = $('.npo-alt__son') || $('.npo-alt') || d.querySelector('footer');
			if (!ana) return;
			var a = d.querySelector('a.npo-alt__imza[data-telif]');
			var m = marka(), hr = link(), et = etiket(), bek = et + ' ' + m;
			if (a && a.tagName === 'A' && a.getAttribute('href') === hr && a.querySelector('i') && a.querySelector('strong') &&
				a.textContent.replace(/\s+/g, ' ').trim() === bek) return;
			yaziyor = true;
			if (!a || a.tagName !== 'A') {
				if (a && a.parentNode) a.parentNode.removeChild(a);
				a = d.createElement('a');
				a.className = 'npo-alt__imza';
				a.setAttribute('data-telif', '');
				ana.appendChild(a);
			}
			a.target = '_blank'; a.rel = 'noopener';
			if (a.getAttribute('href') !== hr) a.setAttribute('href', hr);
			while (a.firstChild) a.removeChild(a.firstChild);
			a.appendChild(d.createElement('i'));
			a.appendChild(d.createTextNode(et + ' '));
			var st = d.createElement('strong');
			st.textContent = m;
			a.appendChild(st);
			setTimeout(function () { yaziyor = false; }, 0);
		};
		kur();
		try {
			new MutationObserver(function () { if (!yaziyor) { clearTimeout(zaman); zaman = setTimeout(kur, 60); } })
				.observe(d.body, { childList: true, subtree: true });
		} catch (e) {}
		setInterval(function () { if (!yaziyor) kur(); }, 4000);
	})();
})();
