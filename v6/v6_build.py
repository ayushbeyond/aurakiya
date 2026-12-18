"""V6 = main site. V3 base + first-mock type & colour (heavy condensed italic, steel/bronze rock texture, warm rock + bronze light)
+ the V3 brand film as a full-screen hero (vertical on phones, landscape on desktop), text moved below the film.
Writes v6/index.html (../ paths) and the root index.html (root paths). Old root goes to /v1/."""
import re, os
s = open('/home/claude/aurakiya/v3/index.html').read()


def R(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:100])
    s = s.replace(a, b)


# ── palette: first mock: warm black, rock, tan bronze ──
R('--bg: #141311; --bg-2: #1A1816; --char: #1D1B18; --graph: #26231F;', '--bg: #100E0C; --bg-2: #16130F; --char: #1B1813; --graph: #241F19;')
R('--bz: #8A4E2B; --bz-hi: #B07A52; --bz-lo: #5E3420;', '--bz: #9A6A42; --bz-hi: #C49A6C; --bz-lo: #5E4128; --tan: #C2925F;')
R('--line-bz: rgba(176, 122, 82, 0.38);', '--line-bz: rgba(196, 154, 108, 0.34);')
s = s.replace('rgba(176,122,82', 'rgba(196,154,108').replace('rgba(176, 122, 82', 'rgba(196, 154, 108').replace('#A0663F', '#B08155')
R('color: var(--bone-hi); background: var(--bz);', 'color: #17110B; background: linear-gradient(180deg, #CC9E6C, #B4834F);')
R('.btn:hover { background: #9A5A33; }', '.btn:hover { background: linear-gradient(180deg, #D8AB79, #C08E59); }')
R('.btn-line:hover { background: var(--bz); border-color: var(--bz); color: var(--bone-hi); }', '.btn-line:hover { background: var(--tan); border-color: var(--tan); color: #17110B; }')
s = s.replace('linear-gradient(150deg, #9A5A33, #4E2A17)', 'linear-gradient(150deg, #B4834F, #5E4128)')
s = s.replace('background: var(--bz); color: var(--bone-hi); font: 700 11px var(--display); letter-spacing: 0.18em; text-transform: uppercase; box-shadow',
              'background: linear-gradient(180deg, #CC9E6C, #B4834F); color: #17110B; font: 700 11px var(--display); letter-spacing: 0.18em; text-transform: uppercase; box-shadow')
s = s.replace('background: linear-gradient(135deg, #5E3620, #3E2416 60%, #4E2C1A);', 'background: linear-gradient(135deg, #5E4630, #3B2A1C 60%, #4E3A27);')
s = s.replace("{ finish: 'aged', font: 'montserrat', reg: false, status:", "{ finish: 'bronze', font: 'montserrat', reg: false, status:")
s = s.replace("{ name: shown, number, status: 'Founding member' }, { finish: 'aged',", "{ name: shown, number, status: 'Founding member' }, { finish: 'bronze',")

# ── type: heavy condensed italic (first mock), film easing ──
R('family=Montserrat:wght@400;500;600;700;800&family=Inter', 'family=Barlow+Condensed:ital,wght@1,700;1,800&family=Montserrat:wght@400;500;600;700;800&family=Inter')
R("--ease: cubic-bezier(0.16, 1, 0.3, 1);", "--ease: cubic-bezier(0.22, 1, 0.36, 1); --head: 'Barlow Condensed', 'Arial Narrow', Impact, sans-serif;")
R(".display { font-family: var(--display); font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; line-height: 0.98; color: var(--bone-hi); }",
  """.display { font-family: var(--head); font-weight: 800; font-style: italic; text-transform: uppercase; letter-spacing: 0.004em; line-height: 0.9; color: var(--bone-hi); }
    /* textured metal type: brushed steel and rock-cast bronze, as in the first storefront mock */
    .steel, .tex { display: inline; -webkit-box-decoration-break: clone; box-decoration-break: clone; padding: 0 0.1em 0.04em 0.02em; margin-right: -0.08em; -webkit-background-clip: text; background-clip: text; color: transparent;
      background-blend-mode: overlay, normal; filter: drop-shadow(0 2px 0 rgba(0,0,0,0.45)) drop-shadow(0 10px 18px rgba(0,0,0,0.35)); }
    .steel { background-image: url('../img/basalt.jpg'), linear-gradient(180deg, #F6F1E8 0%, #DCD5C9 34%, #9E978B 58%, #C9C2B6 80%, #EDE7DC 100%); background-size: 140% auto, 100% 100%; background-position: 30% 40%, 0 0; }
    .steel.dim { background-image: url('../img/basalt.jpg'), linear-gradient(180deg, #A8A194 0%, #7E786E 55%, #5F5A52 100%); }
    .tex { background-image: url('../img/basalt.jpg'), linear-gradient(180deg, #F6D7A6 0%, #D3A06A 32%, #A06C3E 60%, #7A4C28 78%, #D6A473 100%); background-size: 140% auto, 100% 100%; background-position: 60% 50%, 0 0; }""")
R('.h1 { font-size: clamp(2.9rem, min(7vw, 10.4vh), 6rem); line-height: 0.9; letter-spacing: -0.03em; margin-bottom: 26px; }',
  '.h1 { font-size: clamp(3.9rem, min(10vw, 14vh), 8.4rem); line-height: 0.86; letter-spacing: 0; margin-bottom: 26px; }')
s = s.replace('h2.display', 'h2.display')  # no-op marker

# headlines: wrap in textured spans
R('<span class="ln"><span>Strength</span></span>', '<span class="ln"><span><span class="steel">Strength</span></span></span>')
R('<span class="ln"><span>deserves</span></span>', '<span class="ln"><span><span class="steel">deserves</span></span></span>')
R('<span class="ln"><span class="bz">care.</span></span>', '<span class="ln"><span><span class="tex">care.</span></span></span>')
R('<h2 class="display rv">For the men who carry more<br /><span class="dim">than they show.</span></h2>',
  '<h2 class="display rv"><span class="steel">For the men who</span><br /><span class="steel">carry more</span><br /><span class="steel dim">than they show.</span></h2>')
R('<h2 class="display rv">The <span class="bz">ritual.</span></h2>', '<h2 class="display rv"><span class="steel">The</span> <span class="tex">ritual.</span></h2>')
R('<h2 class="display rv d2">The first <span class="bz">circle.</span></h2>', '<h2 class="display rv d2"><span class="steel">The first</span> <span class="tex">circle.</span></h2>')
R('<h2 class="display rv">Your place<br /><span class="bz">starts here.</span></h2>', '<h2 class="display rv"><span class="steel">Your place</span><br /><span class="tex">starts here.</span></h2>')
R('<h2 class="display rv">Questions</h2>', '<h2 class="display rv"><span class="steel">Questions</span></h2>')

# ── hero: the film, full screen; the copy moves below it ──
i = s.index('    <section class="hero">'); j = s.index('<div class="wrap hero-in">', i)
s = s[:i] + '''    <section class="film" id="film" aria-label="AURAKIYA brand film">
      <video id="hero-film" muted playsinline loop preload="metadata" aria-hidden="true"></video>
      <div class="film-shade" aria-hidden="true"></div>
      <div class="wrap film-foot">
        <button class="watch" type="button" id="watch" aria-label="Watch the AURAKIYA film with sound"><i aria-hidden="true"></i><span class="label">Watch the film</span><span class="label dim">0:34</span></button>
        <a class="scroll-cue label" href="#intro"><i aria-hidden="true"></i>Scroll</a>
      </div>
    </section>

    <section class="hero" id="intro">
      ''' + s[j:]
R('<link rel="preload" as="image" href="../img/hero.webp" type="image/webp" />', '<link rel="preload" as="image" href="../video/v6/hero-h.jpg" media="(min-aspect-ratio: 4/5)" />\n  <link rel="preload" as="image" href="../video/v6/hero-v.jpg" media="(max-aspect-ratio: 4/5)" />')
R('content="https://aurakiya-ochre.vercel.app/img/hero.jpg"', 'content="https://aurakiya-ochre.vercel.app/video/v6/hero-h.jpg"')

i = s.index('    .hero-img { position: absolute; inset: 0; }'); j = s.index('    .hero-in {', i)
s = s[:i] + '''    /* ── film hero: full-screen loop of the brand film (black-and-white day, colour arrives with care) ── */
    .film { position: relative; height: 100svh; min-height: 540px; overflow: hidden; background: #0B0A09 center / cover no-repeat; }
    .film video { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1.2s var(--slow); }
    .film video.on { opacity: 1; }
    .film-shade { position: absolute; inset: 0; pointer-events: none; background:
      linear-gradient(180deg, rgba(16,14,12,0.55) 0%, rgba(16,14,12,0) 18%, rgba(16,14,12,0) 62%, rgba(16,14,12,0.85) 92%, #100E0C 100%); }
    .film-foot { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: calc(28px + env(safe-area-inset-bottom)); }
    .watch { display: inline-flex; align-items: center; gap: 14px; background: none; border: 0; cursor: pointer; color: var(--bone); padding: 8px 0; }
    .watch i { position: relative; width: 46px; height: 46px; border: 1px solid rgba(230,216,192,0.5); border-radius: 50%; transition: border-color .4s, background .4s; }
    .watch i::after { content: ''; position: absolute; left: 18px; top: 15px; border-left: 12px solid var(--bone); border-top: 8px solid transparent; border-bottom: 8px solid transparent; }
    .watch:hover i { background: var(--tan); border-color: var(--tan); } .watch:hover i::after { border-left-color: #17110B; }
    .watch .dim { color: var(--dim); }
    .film .scroll-cue { color: var(--bone); }
    /* the copy: warm rock, bronze light from the right (the first mock) */
    .hero { background: radial-gradient(55% 70% at 88% 26%, rgba(196,154,108,0.26), rgba(16,14,12,0) 62%), linear-gradient(180deg, #100E0C 0%, rgba(16,14,12,0.55) 22%, rgba(16,14,12,0.7) 78%, #100E0C 100%), url('../img/mineral.jpg') center / cover; }
    .hero::before { display: none; }
    .hero-in { padding-top: 56px !important; padding-bottom: 72px !important; }
    @media (min-width: 1000px) { .hero-in { padding-top: 40px !important; } }
''' + s[j:]
R('.hero { position: relative; min-height: 100svh; display: flex; align-items: flex-end; overflow: hidden; background: linear-gradient(160deg, #2A1A10, #141311 60%); }',
  '.hero { position: relative; display: flex; align-items: flex-end; overflow: hidden; }')
R('<div class="hero-foot label rv d4"><span class="scroll-cue"><i aria-hidden="true"></i>The first circle is open</span><span>Edition 001</span></div>',
  '<div class="hero-foot label rv d4"><span>The first circle is open</span><span>Edition 001</span></div>')

# ── big-type band from the film: they build · they provide · they show up ──
R('    <!-- 03 · The ritual -->', '''    <div class="band" aria-hidden="true"><div class="band-in">
      <span class="steel">They build.</span><span class="tex">They provide.</span><span class="steel">They show up.</span><span class="steel">They build.</span><span class="tex">They provide.</span><span class="steel">They show up.</span>
    </div></div>

    <!-- 03 · The ritual -->''')
R('    /* header */', '''    /* big-type band (from the film's type cards) */
    .band { overflow: hidden; padding: 34px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: radial-gradient(40% 120% at 50% 50%, rgba(196,154,108,0.1), transparent 70%); }
    .band-in { display: flex; gap: 0.5em; width: max-content; font: italic 800 clamp(3.4rem, 9vw, 7.5rem)/0.95 var(--head); text-transform: uppercase; animation: band 38s linear infinite; }
    @keyframes band { to { transform: translateX(-50%); } }
    @media (prefers-reduced-motion: reduce) { .band-in { animation: none; } }

    /* film modal */
    .reel-modal { position: fixed; inset: 0; z-index: 120; display: none; align-items: center; justify-content: center; background: rgba(8,7,6,0.94); }
    .reel-modal.on { display: flex; animation: fi 0.5s var(--ease) both; }
    .reel-modal video { max-width: min(100vw, 1280px); max-height: 100svh; width: 100%; background: #000; }
    .reel-modal .x { position: absolute; top: calc(14px + env(safe-area-inset-top)); right: 16px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--line-bz); background: rgba(16,14,12,0.7); color: var(--bone); font-size: 22px; cursor: pointer; z-index: 2; }

    /* header */''')
R('  <a href="#join" class="sticky-cta"', '''  <div class="reel-modal" id="reel-modal" role="dialog" aria-modal="true" aria-label="AURAKIYA film">
    <button class="x" type="button" aria-label="Close film">×</button>
    <video controls playsinline preload="none"></video>
  </div>
  <a href="#join" class="sticky-cta"''')

# ── script: hero film source per screen shape, pause off-screen, modal with sound ──
R("    /* welcome: personalised card the moment he joins */", """    /* hero film: vertical cut on tall screens, landscape on wide; poster only for reduced motion / data saver */
    (function film() {
      const box = document.getElementById('film'), v = document.getElementById('hero-film'); if (!box || !v) return;
      const tall = matchMedia('(max-aspect-ratio: 4/5)');
      const saveData = navigator.connection && navigator.connection.saveData;
      let shape = '';
      function load() {
        const k = tall.matches ? 'v' : 'h'; if (k === shape) return; shape = k;
        box.style.backgroundImage = `url(../video/v6/hero-${k}.jpg)`;
        if (reduce || saveData) return;
        v.classList.remove('on'); v.poster = `../video/v6/hero-${k}.jpg`; v.src = `../video/v6/hero-${k}.mp4`; v.load();
        v.oncanplay = () => { v.oncanplay = null; v.play().then(() => v.classList.add('on')).catch(() => {}); };
      }
      load(); tall.addEventListener ? tall.addEventListener('change', load) : tall.addListener(load);
      if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { if (!v.src) return; e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(box);
      const m = document.getElementById('reel-modal'), mv = m.querySelector('video');
      const close = () => { mv.pause(); m.classList.remove('on'); document.documentElement.style.overflow = ''; if (!reduce) v.play().catch(() => {}); };
      document.getElementById('watch').addEventListener('click', () => {
        const k = tall.matches ? 'vertical' : 'horizontal';
        if (!mv.src.includes(k)) mv.src = `../video/v6/AURAKIYA-film-${k}.mp4`;
        m.classList.add('on'); document.documentElement.style.overflow = 'hidden'; v.pause(); mv.currentTime = 0; mv.play().catch(() => {});
        track('film_play', { format: k });
      });
      m.querySelector('.x').addEventListener('click', close);
      m.addEventListener('click', (e) => { if (e.target === m) close(); });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('on')) close(); });
      mv.addEventListener('ended', () => track('film_complete', {}));
    })();

    /* welcome: personalised card the moment he joins */""")

assert 'hero-photo' not in s
os.makedirs('/home/claude/aurakiya/v6', exist_ok=True)
open('/home/claude/aurakiya/v6/index.html', 'w').write(s.replace('<title>AURAKIYA — Strength Deserves Care</title>', '<title>AURAKIYA — Strength Deserves Care</title>\n  <meta name="robots" content="noindex" />'))
root = s.replace('../', '')
assert '../' not in root
open('/home/claude/aurakiya/index.html', 'w').write(root)
print('ok', len(s))
