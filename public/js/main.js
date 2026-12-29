(function() {
  'use strict';
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ready() {
    root.classList.remove('is-loading');
  }
  if (!window.gsap || !window.SplitText || !window.CustomEase) {
    ready();
    return;
  }
  gsap.registerPlugin(SplitText, CustomEase, window.ScrollTrigger);
  CustomEase.create('ease-transition', '0.22, 1, 0.36, 1');
  CustomEase.create('ease-secondary', '0.31, 0.75, 0.22, 1');
  var DUR = {
    fast: .3,
    normal: .65,
    slow: .95,
    slower: 1.25
  };
  var LINE_STAGGER = .075;
  var lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new Lenis({
      duration: .5,
      smoothWheel: true
    });
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function(time) {
      lenis.raf(time * 1e3);
    });
    gsap.ticker.lagSmoothing(0);
  }
  window.lenis = lenis;
  function heroVideo() {
    var video = document.querySelector('.hero__video');
    if (!video) return;
    if (reduceMotion) {
      video.removeAttribute('autoplay');
      video.pause();
      return;
    }
    function play() {
      var p = video.play();
      if (p && p.catch) p.catch(function() {});
    }
    play();
    if (window.ScrollTrigger) ScrollTrigger.create({
      trigger: '.hero',
      start: 'top bottom',
      end: 'bottom top',
      onToggle: function(self) {
        self.isActive ? play() : video.pause();
      }
    });
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden && ScrollTrigger.isInViewport && ScrollTrigger.isInViewport('.hero')) play();
    });
  }
  function heroIntro() {
    var title = document.querySelector('.hero__title');
    var strike = document.querySelector('.hero__strike');
    var navItems = document.querySelectorAll('[data-reveal="nav"]');
    var button = document.querySelector('[data-reveal="button"]');
    var heroBg = document.querySelector('[data-reveal="hero-bg"]');
    if (reduceMotion) {
      ready();
      return;
    }
    var split = title ? SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'split-line'
    }) : null;
    if (split) gsap.set(split.lines, {
      yPercent: 150
    });
    gsap.set(navItems, {
      yPercent: 100
    });
    if (button) gsap.set(button, {
      yPercent: 150
    });
    if (heroBg) gsap.set(heroBg, {
      autoAlpha: 0,
      scale: 1.08
    });
    if (strike) gsap.set(strike, {
      '--strike': '0%',
      color: getComputedStyle(root).getPropertyValue('--fg').trim()
    });
    ready();
    var tl = gsap.timeline({
      defaults: {
        ease: 'ease-transition'
      },
      onComplete: function() {
        gsap.set([ navItems, button, heroBg ], {
          clearProps: 'transform'
        });
      }
    });
    if (heroBg) tl.to(heroBg, {
      autoAlpha: 1,
      scale: 1,
      duration: 2.2,
      ease: 'ease-transition'
    }, 0);
    if (split) {
      tl.to(split.lines, {
        yPercent: 0,
        duration: DUR.slow,
        stagger: LINE_STAGGER
      }, 0);
    }
    tl.to(navItems, {
      yPercent: 0,
      duration: DUR.slow,
      stagger: .0525,
      rotate: .001
    }, .3);
    if (button) tl.to(button, {
      yPercent: 0,
      duration: DUR.slow
    }, .55);
    if (strike) {
      tl.to(strike, {
        '--strike': '100%',
        duration: DUR.normal,
        ease: 'power2.inOut'
      }, 1.15).to(strike, {
        color: getComputedStyle(root).getPropertyValue('--muted').trim(),
        duration: DUR.normal,
        ease: 'ease-secondary'
      }, '-=0.35');
    }
  }
  function highlightOnScroll() {
    if (!window.ScrollTrigger) return;
    var css = getComputedStyle(root);
    var dim = css.getPropertyValue('--text-dim').trim();
    var lit = css.getPropertyValue('--fg').trim();
    document.querySelectorAll('[data-highlight]').forEach(function(block) {
      SplitText.create(block.querySelectorAll('p'), {
        type: 'lines, words, chars',
        autoSplit: true,
        onSplit: function(self) {
          gsap.set(self.chars, {
            color: lit
          });
          var tl = gsap.timeline({
            scrollTrigger: {
              trigger: block,
              start: 'top 85%',
              end: 'clamp(bottom 45%)',
              scrub: true
            }
          });
          self.lines.forEach(function(line, i) {
            var chars = self.chars.filter(function(c) {
              return line.contains(c);
            });
            tl.from(chars, {
              color: dim,
              stagger: .1,
              ease: 'none',
              duration: 1
            }, i === 0 ? 0 : '-=0.8');
          });
          return tl;
        }
      });
      gsap.fromTo(block, {
        opacity: 1
      }, {
        opacity: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: block,
          start: 'clamp(bottom 45%)',
          end: 'bottom top',
          scrub: true
        }
      });
    });
  }
  var LOGO_SPEED = 32;
  function logoMarquee() {
    document.querySelectorAll('.logos').forEach(function(box) {
      var track = box.querySelector('.logos__track');
      var set = track && track.querySelector('.logos__set');
      if (!set) return;
      if (reduceMotion) return;
      var tween = null;
      function build() {
        track.querySelectorAll('.logos__set[aria-hidden]').forEach(function(n) {
          n.remove();
        });
        var setW = set.getBoundingClientRect().width;
        var copies = Math.max(1, Math.ceil(box.clientWidth * 2 / setW));
        for (var i = 0; i < copies; i++) {
          var clone = set.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          clone.querySelectorAll('img').forEach(function(img) {
            img.alt = '';
          });
          track.appendChild(clone);
        }
        if (tween) tween.kill();
        gsap.set(track, {
          x: 0
        });
        tween = gsap.to(track, {
          x: -setW,
          duration: setW / LOGO_SPEED,
          ease: 'none',
          repeat: -1
        });
      }
      build();
      if (window.ScrollTrigger) {
        ScrollTrigger.create({
          trigger: box,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: function(st) {
            if (tween) st.isActive ? tween.play() : tween.pause();
          }
        });
      }
      var lastW = box.clientWidth;
      window.addEventListener('resize', function() {
        if (box.clientWidth !== lastW) {
          lastW = box.clientWidth;
          build();
        }
      });
    });
  }
  var SHOWCASE_START_W = 344;
  function showcaseOnScroll() {
    if (!window.ScrollTrigger) return;
    document.querySelectorAll('.showcase').forEach(function(section) {
      var stage = section.querySelector('.showcase__stage');
      var frame = section.querySelector('[data-showcase]');
      var screens = frame ? Array.prototype.slice.call(frame.querySelectorAll('.showcase__screen')) : [];
      if (!frame || !screens.length) return;
      function startScale() {
        var endW = frame.offsetWidth || 1;
        return Math.min(SHOWCASE_START_W, endW * .55) / endW;
      }
      function show(i) {
        screens.forEach(function(s, j) {
          s.classList.toggle('is-active', j === i);
        });
      }
      var phoneMQ = window.matchMedia('(max-width: 760px)');
      var PIN_LENGTH = '160%';
      var GROW = .85;
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        end: '+=' + PIN_LENGTH,
        pin: stage
      });
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'top -' + PIN_LENGTH,
          scrub: .6,
          invalidateOnRefresh: true,
          onUpdate: function(st) {
            var SWITCH_FROM = phoneMQ.matches ? .385 : .3;
            var p = gsap.utils.clamp(0, 1, (st.progress - SWITCH_FROM) / (GROW - SWITCH_FROM));
            show(p <= 0 ? 0 : Math.min(screens.length - 1, 1 + Math.floor(p * (screens.length - 1))));
          }
        }
      });
      tl.fromTo(frame, {
        scale: startScale
      }, {
        scale: 1,
        duration: GROW,
        ease: 'power1.inOut',
        force3D: false
      }, 0).to({}, {
        duration: 1 - GROW
      });
    });
  }
  function floatingCta() {
    if (!window.ScrollTrigger) return;
    var source = document.querySelector('[data-cta-source]');
    var button = source && source.querySelector('.button');
    if (!button) return;
    var float = document.createElement('div');
    float.className = 'cta-float';
    var copy = button.cloneNode(true);
    copy.removeAttribute('data-reveal');
    copy.removeAttribute('style');
    float.appendChild(copy);
    document.body.appendChild(float);
    function hiddenY() {
      var pad = parseFloat(getComputedStyle(root).getPropertyValue('--pad')) || 32;
      return float.offsetHeight + pad + 8;
    }
    gsap.set(float, {
      xPercent: -50,
      y: hiddenY,
      autoAlpha: 0
    });
    function show() {
      gsap.to(float, {
        y: 0,
        autoAlpha: 1,
        duration: reduceMotion ? 0 : DUR.slower,
        ease: 'ease-transition',
        overwrite: true
      });
      copy.removeAttribute('tabindex');
    }
    function hide() {
      gsap.to(float, {
        y: hiddenY,
        autoAlpha: 0,
        duration: reduceMotion ? 0 : DUR.normal,
        ease: 'power2.in',
        overwrite: true
      });
      copy.setAttribute('tabindex', '-1');
    }
    copy.setAttribute('tabindex', '-1');
    var pastHero = false, atEnd = false, shown = false;
    function update() {
      var want = pastHero && !atEnd;
      if (want === shown) return;
      shown = want;
      want ? show() : hide();
    }
    ScrollTrigger.create({
      trigger: source,
      start: 'bottom top',
      end: 'max',
      onToggle: function(self) {
        pastHero = self.isActive;
        update();
      }
    });
    var end = document.querySelector('[data-closing]');
    if (end) ScrollTrigger.create({
      trigger: end,
      start: 'top 65%',
      end: 'max',
      refreshPriority: -1,
      onToggle: function(self) {
        atEnd = self.isActive;
        update();
      }
    });
  }
  function replayOnScroll(el, play, reset) {
    reset();
    ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      onEnter: play
    });
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      onLeaveBack: reset
    });
  }
  function revealLinesOnScroll() {
    if (!window.ScrollTrigger || reduceMotion) return;
    document.querySelectorAll('[data-reveal-lines]').forEach(function(el) {
      var split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'split-line'
      });
      var tween = null;
      replayOnScroll(el, function play() {
        if (tween) tween.kill();
        tween = gsap.to(split.lines, {
          yPercent: 0,
          duration: DUR.slow,
          stagger: LINE_STAGGER,
          ease: 'ease-transition'
        });
      }, function reset() {
        if (tween) tween.kill();
        gsap.set(split.lines, {
          yPercent: 150
        });
      });
    });
    var arrow = document.querySelector('.approach__arrow');
    if (arrow) {
      var arrowTween = null;
      replayOnScroll(arrow.closest('h2') || arrow, function play() {
        if (arrowTween) arrowTween.kill();
        arrowTween = gsap.to(arrow, {
          x: 0,
          autoAlpha: 1,
          duration: DUR.slow,
          delay: .45,
          ease: 'ease-transition'
        });
      }, function reset() {
        if (arrowTween) arrowTween.kill();
        gsap.set(arrow, {
          x: -10,
          autoAlpha: 0
        });
      });
    }
  }
  function roomsOnScroll() {
    if (!window.ScrollTrigger) return;
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-rooms] .room'));
    if (!rows.length) return;
    function setActive(i) {
      rows.forEach(function(r, k) {
        r.classList.toggle('is-active', k === i);
      });
    }
    rows.forEach(function(row, i) {
      if (i === 0) return;
      ScrollTrigger.create({
        trigger: row,
        start: 'top 65%',
        onEnter: function() {
          setActive(i);
        },
        onLeaveBack: function() {
          setActive(i - 1);
        }
      });
    });
    if (reduceMotion) return;
    document.querySelectorAll('[data-reveal-items]').forEach(function(list) {
      var items = list.children;
      var tween = null;
      replayOnScroll(list, function play() {
        if (tween) tween.kill();
        tween = gsap.to(items, {
          y: 0,
          autoAlpha: 1,
          duration: DUR.normal,
          stagger: .06,
          delay: .15,
          ease: 'ease-transition'
        });
      }, function reset() {
        if (tween) tween.kill();
        gsap.set(items, {
          y: 14,
          autoAlpha: 0
        });
      });
    });
  }
  function closingOnScroll() {
    if (!window.ScrollTrigger || reduceMotion) return;
    var section = document.querySelector('[data-closing]');
    if (!section) return;
    var bg = section.querySelector('.closing__bg');
    var img = bg.querySelector('img');
    gsap.fromTo(img, {
      scale: 1.15,
      yPercent: -6
    }, {
      scale: 1,
      yPercent: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'top top',
        scrub: .6
      }
    });
    gsap.fromTo(bg, {
      '--dim': .75
    }, {
      '--dim': 0,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: section,
        start: 'top 90%',
        end: 'top 10%',
        scrub: .6
      }
    });
    var button = section.querySelector('[data-closing-button]');
    if (button) {
      var tween = null;
      replayOnScroll(button, function play() {
        if (tween) tween.kill();
        tween = gsap.to(button, {
          yPercent: 0,
          duration: DUR.slow,
          delay: .35,
          ease: 'ease-transition',
          onComplete: function() {
            gsap.set(button, {
              clearProps: 'transform'
            });
          }
        });
      }, function reset() {
        if (tween) tween.kill();
        gsap.set(button, {
          yPercent: 150
        });
      });
    }
  }
  var HOME_TZ = 'Asia/Tbilisi';
  function footerDate() {
    var el = document.querySelector('[data-local-date]');
    if (!el || !window.Intl) return;
    function render() {
      var now = new Date;
      var date, offset = '';
      try {
        date = new Intl.DateTimeFormat('en-US', {
          timeZone: HOME_TZ,
          weekday: 'long',
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        }).format(now);
        var name = new Intl.DateTimeFormat('en-US', {
          timeZone: HOME_TZ,
          timeZoneName: 'shortOffset'
        }).formatToParts(now).filter(function(p) {
          return p.type === 'timeZoneName';
        })[0];
        var m = name && /GMT([+-])(\d{1,2})(?::(\d\d))?/.exec(name.value);
        if (m) offset = ' (GMT ' + m[1] + ('0' + m[2]).slice(-2) + (m[3] ? ':' + m[3] : '') + ')';
      } catch (e) {
        return;
      }
      el.textContent = date + offset;
      var ymd = new Intl.DateTimeFormat('en-CA', {
        timeZone: HOME_TZ
      }).format(now);
      el.setAttribute('datetime', ymd);
    }
    render();
    setInterval(render, 60 * 1e3);
  }
  function inPageLinks() {
    document.addEventListener('click', function(e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-about-open')) return;
      var id = a.getAttribute('href').slice(1);
      var target = id && document.getElementById(id);
      e.preventDefault();
      if (!target) return;
      if (lenis) lenis.scrollTo(id === 'home' ? 0 : target, {
        duration: 1.6,
        easing: function(t) {
          return 1 - Math.pow(1 - t, 4);
        }
      }); else target.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth'
      });
    });
  }
  CustomEase.create('ease-panel-out', '0.65, 0, 0.35, 1');
  function aboutPanel() {
    var panel = document.getElementById('about');
    var backdrop = document.querySelector('.about-backdrop');
    if (!panel || !backdrop) return;
    var closeBtn = panel.querySelector('.about__close');
    var photo = panel.querySelector('[data-about-photo]');
    var photoImg = photo && photo.querySelector('img');
    var line = panel.querySelector('[data-about-line]');
    var blocks = Array.prototype.slice.call(panel.querySelectorAll('[data-about-lines]'));
    var outside = Array.prototype.slice.call(document.querySelectorAll('header.nav, main, footer, .cta-float'));
    var isOpen = false, lastFocus = null, tl = null, splits = null, io = null;
    var shown = new WeakSet;
    function setInert(on) {
      outside.forEach(function(el) {
        on ? el.setAttribute('inert', '') : el.removeAttribute('inert');
      });
    }
    function ensureSplit() {
      if (splits || reduceMotion) return;
      splits = blocks.map(function(el) {
        return SplitText.create(el, {
          type: 'lines',
          mask: 'lines',
          linesClass: 'about-line',
          autoSplit: true,
          onSplit: function(self) {
            gsap.set(self.lines, {
              yPercent: shown.has(el) ? 0 : 150
            });
          }
        });
      });
    }
    function revealBlock(el, delay) {
      if (shown.has(el)) return;
      shown.add(el);
      var lines = el.querySelectorAll('.about-line');
      gsap.to(lines, {
        yPercent: 0,
        duration: DUR.slow,
        stagger: LINE_STAGGER,
        delay: delay || 0,
        ease: 'ease-transition',
        overwrite: true
      });
    }
    function resetContent() {
      if (reduceMotion) return;
      blocks.forEach(function(el) {
        shown.delete(el);
        gsap.set(el.querySelectorAll('.about-line'), {
          yPercent: 150
        });
      });
      if (photo) {
        gsap.set(photo, {
          clipPath: 'inset(100% 0% 0% 0%)'
        });
        gsap.set(photoImg, {
          scale: 1.15
        });
      }
      if (line) gsap.set(line, {
        scaleX: 0
      });
    }
    function watchScroll() {
      if (reduceMotion || !('IntersectionObserver' in window)) return;
      io = new IntersectionObserver(function(entries) {
        entries.forEach(function(en) {
          var el = en.target;
          var passed = !en.isIntersecting && en.rootBounds && en.boundingClientRect.bottom < en.rootBounds.top;
          if (passed) {
            shown.add(el);
            if (el === photo) {
              gsap.set(photo, {
                clipPath: 'inset(0% 0% 0% 0%)'
              });
              gsap.set(photoImg, {
                scale: 1
              });
            } else if (el === line) gsap.set(line, {
              scaleX: 1
            }); else gsap.set(el.querySelectorAll('.about-line'), {
              yPercent: 0
            });
            io.unobserve(el);
            return;
          }
          if (!en.isIntersecting) return;
          if (el === photo) {
            gsap.to(photo, {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: DUR.slower,
              ease: 'ease-transition'
            });
            gsap.to(photoImg, {
              scale: 1,
              duration: 1.6,
              ease: 'ease-transition'
            });
          } else if (el === line) {
            gsap.to(line, {
              scaleX: 1,
              duration: DUR.slower,
              ease: 'ease-transition'
            });
          } else revealBlock(el);
          io.unobserve(el);
        });
      }, {
        root: panel,
        rootMargin: '0px 0px -8% 0px'
      });
      blocks.concat([ photo, line ]).forEach(function(el) {
        if (el) io.observe(el);
      });
    }
    function open(fromHistory) {
      if (isOpen) return;
      isOpen = true;
      lastFocus = document.activeElement;
      panel.hidden = false;
      backdrop.hidden = false;
      panel.scrollTop = 0;
      root.classList.add('about-open');
      if (window.sfx) window.sfx('open');
      if (lenis) lenis.stop();
      setInert(true);
      if (!fromHistory && location.hash !== '#about') history.pushState({
        about: true
      }, '', '#about');
      ensureSplit();
      resetContent();
      if (tl) tl.kill();
      if (reduceMotion) {
        gsap.set(backdrop, {
          opacity: .6
        });
        gsap.set(panel, {
          xPercent: 0
        });
      } else {
        tl = gsap.timeline().fromTo(backdrop, {
          opacity: 0
        }, {
          opacity: .6,
          duration: DUR.slow,
          ease: 'ease-transition'
        }, 0).fromTo(panel, {
          xPercent: 100
        }, {
          xPercent: 0,
          duration: 1.1,
          ease: 'ease-transition'
        }, 0).fromTo(closeBtn, {
          opacity: 0,
          y: -8
        }, {
          opacity: 1,
          y: 0,
          duration: DUR.normal,
          ease: 'ease-transition'
        }, .45);
        panel.querySelectorAll('.about__intro [data-about-lines]').forEach(function(el, i) {
          revealBlock(el, .35 + i * .12);
        });
        gsap.delayedCall(.55, function() {
          if (isOpen) watchScroll();
        });
      }
      closeBtn.focus({
        preventScroll: true
      });
    }
    function close(fromHistory) {
      if (!isOpen) return;
      isOpen = false;
      if (window.sfx) window.sfx('close');
      if (io) {
        io.disconnect();
        io = null;
      }
      if (!fromHistory && history.state && history.state.about) {
        history.back();
        return finish();
      }
      if (!fromHistory && location.hash === '#about') history.replaceState(null, '', location.pathname + location.search);
      finish();
    }
    function finish() {
      if (tl) tl.kill();
      function done() {
        panel.hidden = true;
        backdrop.hidden = true;
        root.classList.remove('about-open');
        setInert(false);
        if (lenis) lenis.start();
        if (lastFocus && lastFocus.focus) lastFocus.focus({
          preventScroll: true
        });
      }
      if (reduceMotion) return done();
      tl = gsap.timeline({
        onComplete: done
      }).to(panel, {
        xPercent: 100,
        duration: .8,
        ease: 'ease-panel-out'
      }, 0).to(backdrop, {
        opacity: 0,
        duration: .7,
        ease: 'ease-panel-out'
      }, .05);
    }
    document.addEventListener('click', function(e) {
      var opener = e.target.closest && e.target.closest('[data-about-open]');
      if (opener) {
        e.preventDefault();
        open();
        return;
      }
      if (e.target.closest && e.target.closest('[data-about-close]')) {
        e.preventDefault();
        close();
      }
    });
    document.addEventListener('keydown', function(e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        closeBtn.focus();
      }
    });
    window.addEventListener('popstate', function() {
      location.hash === '#about' ? open(true) : close(true);
    });
    if (location.hash === '#about') open(true);
  }
  function photoWarp() {
    var box = document.querySelector('[data-about-photo]');
    var img = box && box.querySelector('img');
    if (!img || reduceMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var canvas = null, gl = null, prog = null, tex = null, loc = {}, ready = false, raf = 0;
    var state = {
      s: 0
    };
    var mouse = {
      x: .5,
      y: .5
    }, target = {
      x: .5,
      y: .5
    };
    var t0 = performance.now();
    var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    var FS = [ 'precision mediump float;', 'uniform sampler2D t;uniform vec2 m;uniform float s;uniform float k;uniform float time;varying vec2 v;', 'void main(){', '  vec2 d=v-m; d.x*=k;', '  float f=smoothstep(.42,0.,length(d));', '  vec2 uv=v-(v-m)*f*s*.16;', '  uv+=vec2(sin(v.y*14.+time*1.6),cos(v.x*12.+time*1.4))*.004*s*f;', '  gl_FragColor=texture2D(t,clamp(uv,0.,1.));', '}' ].join('\n');
    function setup() {
      canvas = document.createElement('canvas');
      canvas.className = 'about__warp';
      canvas.setAttribute('aria-hidden', 'true');
      box.appendChild(canvas);
      gl = canvas.getContext('webgl', {
        premultipliedAlpha: true,
        alpha: true,
        antialias: false
      });
      if (!gl) return false;
      function sh(type, src) {
        var o = gl.createShader(type);
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return o;
      }
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([ -1, -1, 1, -1, -1, 1, 1, 1 ]), gl.STATIC_DRAW);
      var p = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(p);
      gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
      [ 'm', 's', 'k', 'time', 't' ].forEach(function(n) {
        loc[n] = gl.getUniformLocation(prog, n);
      });
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(loc.t, 0);
      return true;
    }
    function size() {
      var r = box.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform1f(loc.k, r.width / r.height);
    }
    function frame() {
      mouse.x += (target.x - mouse.x) * .12;
      mouse.y += (target.y - mouse.y) * .12;
      gl.uniform2f(loc.m, mouse.x, mouse.y);
      gl.uniform1f(loc.s, state.s);
      gl.uniform1f(loc.time, (performance.now() - t0) / 1e3);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = state.s > .001 ? requestAnimationFrame(frame) : 0;
      if (!raf) canvas.classList.remove('is-on');
    }
    function point(e) {
      var r = box.getBoundingClientRect();
      target.x = (e.clientX - r.left) / r.width;
      target.y = 1 - (e.clientY - r.top) / r.height;
    }
    box.addEventListener('mouseenter', function(e) {
      if (!img.complete || !img.naturalWidth) return;
      if (!ready) {
        ready = setup();
        if (!ready) return;
      }
      point(e);
      mouse.x = target.x;
      mouse.y = target.y;
      size();
      canvas.classList.add('is-on');
      gsap.to(state, {
        s: 1,
        duration: 1.1,
        ease: 'ease-transition',
        overwrite: true
      });
      if (!raf) raf = requestAnimationFrame(frame);
    });
    box.addEventListener('mousemove', point);
    box.addEventListener('mouseleave', function() {
      if (!ready) return;
      gsap.to(state, {
        s: 0,
        duration: .9,
        ease: 'ease-transition',
        overwrite: true
      });
    });
  }
  function footerReveal() {
    if (!window.ScrollTrigger || reduceMotion) return;
    var foot = document.querySelector('[data-foot]');
    if (!foot) return;
    var items = foot.querySelectorAll('[data-foot-item]');
    var line = foot.querySelector('[data-foot-line]');
    var tl = null;
    replayOnScroll(foot, function play() {
      if (tl) tl.kill();
      tl = gsap.timeline().to(items, {
        yPercent: 0,
        duration: DUR.slow,
        stagger: .05,
        ease: 'ease-transition'
      }, 0).to(line, {
        scaleX: 1,
        duration: DUR.slower,
        ease: 'ease-transition'
      }, .15).add(function() {
        gsap.set(items, {
          clearProps: 'transform'
        });
      });
    }, function reset() {
      if (tl) tl.kill();
      gsap.set(items, {
        yPercent: 110
      });
      gsap.set(line, {
        scaleX: 0
      });
    });
  }
  function projectsOnScroll() {
    if (!window.ScrollTrigger) return;
    var cases = document.querySelectorAll('[data-case]');
    if (!cases.length) return;
    function scrollMode() {
      return true;
    }
    cases.forEach(function(c, ci) {
      var video = c.querySelector('[data-case-video]');
      if (video) {
        ScrollTrigger.create({
          trigger: c,
          start: 'top bottom+=100%',
          once: true,
          onEnter: function() {
            video.querySelectorAll('source[data-src]').forEach(function(src) {
              src.src = src.getAttribute('data-src');
              src.removeAttribute('data-src');
            });
            video.load();
          }
        });
      }
      ScrollTrigger.create({
        trigger: c,
        start: 'top center',
        end: 'bottom center',
        onToggle: function(self) {
          c.classList.toggle('is-hover', self.isActive);
          if (self.isActive && window.sfx) window.sfx('card', ci);
          if (!video || reduceMotion) return;
          if (self.isActive) {
            try { video.currentTime = 0; } catch (e) {}
            var pr = video.play();
            if (pr && pr.catch) pr.catch(function() {});
          } else {
            video.pause();
          }
        }
      });
    });
    var SLIDE_EVERY = 800;
    cases.forEach(function(c, i) {
      var box = c.querySelector('[data-case-slides]');
      if (!box) return;
      var slides = box.querySelectorAll('.case__slide');
      var media = c.querySelector('[data-case-media]');
      var cur = 0, timer = null, resetTimer = null, on = false;
      function show(n) {
        slides[cur].classList.remove('is-current');
        cur = n;
        slides[cur].classList.add('is-current');
      }
      function start() {
        if (on) return;
        on = true;
        clearTimeout(resetTimer);
        clearInterval(timer);
        timer = setInterval(function() {
          show((cur + 1) % slides.length);
        }, SLIDE_EVERY);
      }
      function stop() {
        if (!on) return;
        on = false;
        clearInterval(timer);
        resetTimer = setTimeout(function() {
          if (!on) show(0);
        }, 900);
      }
      media.addEventListener('mouseenter', function() {
        if (!scrollMode()) start();
      });
      media.addEventListener('mouseleave', function() {
        if (!scrollMode()) stop();
      });
      new MutationObserver(function() {
        if (!scrollMode()) return;
        c.classList.contains('is-hover') ? start() : stop();
      }).observe(c, {
        attributes: true,
        attributeFilter: [ 'class' ]
      });
    });
    if (reduceMotion) return;
    cases.forEach(function(c) {
      var media = c.querySelector('[data-case-media]');
      var bg = media.querySelector('.case__bg');
      var tl = null;
      replayOnScroll(media, function play() {
        if (tl) tl.kill();
        tl = gsap.timeline().to(media, {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: DUR.slower,
          ease: 'ease-transition'
        }, 0).to(bg, {
          scale: 1,
          duration: 1.6,
          ease: 'ease-transition',
          onComplete: function() {
            gsap.set(bg, {
              clearProps: 'transform'
            });
          }
        }, 0).add(function() {
          gsap.set(media, {
            clearProps: 'clipPath'
          });
        });
      }, function reset() {
        if (tl) tl.kill();
        gsap.set(media, {
          clipPath: 'inset(100% 0% 0% 0%)'
        });
        gsap.set(bg, {
          scale: 1.15
        });
      });
    });
  }
  function lazyScreens() {
    var imgs = Array.prototype.slice.call(document.querySelectorAll('img[data-src]'));
    if (!imgs.length) return;
    var done = false;
    function load() {
      if (done) return;
      done = true;
      imgs.forEach(function(img) {
        if (img.dataset.srcset) img.srcset = img.dataset.srcset;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.removeAttribute('data-srcset');
      });
    }
    if (window.ScrollTrigger) ScrollTrigger.create({
      trigger: '.showcase',
      start: 'top bottom+=20%',
      once: true,
      onEnter: load
    }); else load();
    var video = document.querySelector('.hero__video');
    var pageLoaded = document.readyState === 'complete';
    var videoReady = !video || video.readyState >= 4 || reduceMotion;
    function maybe() {
      if (pageLoaded && videoReady) (window.requestIdleCallback || function(f) {
        setTimeout(f, 500);
      })(load);
    }
    if (!pageLoaded) window.addEventListener('load', function() {
      pageLoaded = true;
      maybe();
    });
    if (!videoReady) {
      video.addEventListener('canplaythrough', function() {
        videoReady = true;
        maybe();
      }, {
        once: true
      });
      setTimeout(function() {
        videoReady = true;
        maybe();
      }, 1e4);
    }
    maybe();
  }
  function countUpOnScroll() {
    if (!window.ScrollTrigger || reduceMotion) return;
    document.querySelectorAll('[data-count]').forEach(function(el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var pre = el.getAttribute('data-prefix') || '';
      var post = el.getAttribute('data-suffix') || '';
      if (!isFinite(end)) return;
      var state = {
        v: 0
      };
      var tween = null;
      function render() {
        el.textContent = pre + Math.round(state.v) + post;
      }
      replayOnScroll(el, function play() {
        if (tween) tween.kill();
        state.v = 0;
        render();
        tween = gsap.to(state, {
          v: end,
          duration: 1.6,
          delay: .1,
          ease: 'power3.out',
          onUpdate: render
        });
      }, function reset() {
        if (tween) tween.kill();
        state.v = 0;
        render();
      });
    });
  }
  function themeSwitch() {
    if (!window.ScrollTrigger) return;
    document.querySelectorAll('[data-theme="light"]').forEach(function(section) {
      ScrollTrigger.create({
        trigger: section,
        start: 'top top+=50',
        end: 'bottom top+=50',
        toggleClass: {
          targets: root,
          className: 'on-light'
        }
      });
      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom-=55',
        end: 'bottom bottom-=55',
        toggleClass: {
          targets: root,
          className: 'cta-on-light'
        }
      });
    });
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function() {
    footerDate();
    inPageLinks();
    lazyScreens();
    heroVideo();
    heroIntro();
    floatingCta();
    highlightOnScroll();
    logoMarquee();
    if (!reduceMotion) {
      root.classList.add('has-motion');
      showcaseOnScroll();
    }
    revealLinesOnScroll();
    countUpOnScroll();
    projectsOnScroll();
    roomsOnScroll();
    closingOnScroll();
    footerReveal();
    themeSwitch();
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    aboutPanel();
    photoWarp();
  }).catch(ready);
})();
