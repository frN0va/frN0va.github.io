// Privacy-friendly visit counter shared by n0va.tech and Marquee.
// No cookies; visits are counted by the JMU Football Tracker's server.
// Add ?nostats to any page once to stop counting your own visits in that browser.
(function () {
	var API = 'https://jmu-football-tracker-188fd6dfae1f.herokuapp.com/api/hit';
	var me = document.currentScript;
	var site = (me && me.getAttribute('data-site')) || 'n0va';
	var KEY = 'skipStats';
	var store = {
		get: function () { try { return localStorage.getItem(KEY); } catch (e) { return null; } },
		set: function () { try { localStorage.setItem(KEY, '1'); } catch (e) {} },
	};

	var params = new URLSearchParams(location.search);
	if (params.has('nostats')) store.set();
	// Read before any app code rewrites the address bar.
	var arrivalRef = params.get('ref') || params.get('utm_source') || document.referrer || '';

	function off() {
		return navigator.doNotTrack === '1' || navigator.globalPrivacyControl || store.get();
	}

	function send(kind, target) {
		if (off()) return;
		try {
			fetch(API, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					site: site,
					kind: kind,
					target: target,
					ref: kind === 'view' ? arrivalRef : '',
					mobile: matchMedia('(max-width: 700px)').matches,
				}),
				keepalive: true,
			}).catch(function () {});
		} catch (e) { /* never get in the way of the page */ }
	}

	function pageName() {
		var name = location.pathname.replace(/\.html$/, '').replace(/(^|\/)index$/, '').replace(/^\/+|\/+$/g, '').toLowerCase();
		name = name.replace(/[^a-z0-9_-]+/g, '-').slice(0, 30);
		return 'page/' + (name || 'home');
	}

	function linkTarget(href) {
		var url;
		try { url = new URL(href, location.href); } catch (e) { return ''; }
		if (url.protocol === 'mailto:') return 'email';
		var host = url.hostname.replace(/^www\./, '');
		if (/\.pdf$/i.test(url.pathname) && /resume/i.test(url.pathname)) return 'resume';
		if (host === location.hostname.replace(/^www\./, '')) {
			return /jmu-football-tracker/.test(url.pathname) ? 'tracker' : '';
		}
		if (host === 'marquee.n0va.tech') return 'marquee';
		if (/herokuapp\.com$/.test(host)) return 'tracker';
		if (host === 'n0va.tech') return /jmu-football-tracker/.test(url.pathname) ? 'tracker' : 'n0va';
		if (host === 'github.com') return 'github';
		if (/linkedin\.com$/.test(host)) return 'linkedin';
		if (host === 'x.com' || host === 'twitter.com') return 'x';
		if (/substack\.com$/.test(host)) return 'newsletter';
		if (/ko-fi\.com$/.test(host)) return 'ko-fi';
		return 'other';
	}

	document.addEventListener('click', function (event) {
		var link = event.target.closest && event.target.closest('a[href]');
		var target = link && linkTarget(link.getAttribute('href'));
		if (target) send('out', target);
	});

	// Single-page apps (Marquee) change pages without reloading.
	var last = '';
	function view() {
		var page = pageName();
		if (page === last) return;
		last = page;
		send('view', page);
	}
	view();
	var push = history.pushState;
	history.pushState = function () { push.apply(this, arguments); setTimeout(view, 0); };
	addEventListener('popstate', view);
})();
