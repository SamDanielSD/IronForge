"use client";

import { useEffect, useRef, useCallback } from "react";

/* ─────────────────────────────────────────
   CURSOR LOGIC
   Shows only when a real pointer (mouse /
   trackpad) is detected. Hides on touch-
   only devices (phones & tablets with no
   mouse connected).

   Detection strategy:
   1. On mount, check media query
      (pointer: fine) — true for a mouse /
      trackpad; false for touch-only.
   2. Also listen for the first `mousemove`
      event to confirm pointer presence.
   3. If a `touchstart` fires and no mouse
      has ever been confirmed, keep cursor
      hidden.
   4. If a mouse IS later connected to a
      touch device (hybrid), we enable it.
───────────────────────────────────────── */

export default function IronForgeGym() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const followerRef = useRef<HTMLDivElement>(null);
  const mousePos = useRef({ x: 0, y: 0 });
  const followerPos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  const mouseConfirmed = useRef(false);

  /* ── Smooth follower animation loop ── */
  const animateFollower = useCallback(() => {
    const f = followerRef.current;
    if (f) {
      followerPos.current.x +=
        (mousePos.current.x - followerPos.current.x) * 0.12;
      followerPos.current.y +=
        (mousePos.current.y - followerPos.current.y) * 0.12;
      f.style.left = `${followerPos.current.x}px`;
      f.style.top = `${followerPos.current.y}px`;
    }
    rafRef.current = requestAnimationFrame(animateFollower);
  }, []);

  /* ── Enable mouse cursor ── */
  const enableMouse = useCallback(() => {
    if (mouseConfirmed.current) return;
    mouseConfirmed.current = true;
    document.body.classList.add("has-mouse");
    rafRef.current = requestAnimationFrame(animateFollower);
  }, [animateFollower]);

  useEffect(() => {
    /* 1. Check pointer media query immediately */
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (hasFinePointer) enableMouse();

    /* 2. Also confirm on first real mousemove
          (covers late-connected mice on tablets) */
    const onMouseMove = (e: MouseEvent) => {
      enableMouse();
      mousePos.current = { x: e.clientX, y: e.clientY };
      const c = cursorRef.current;
      if (c) {
        c.style.left = `${e.clientX}px`;
        c.style.top = `${e.clientY}px`;
      }
    };

    /* 3. If pointer media query changes (mouse
          plugged in / unplugged at runtime) */
    const mql = window.matchMedia("(pointer: fine)");
    const onPointerChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        enableMouse();
      } else {
        mouseConfirmed.current = false;
        document.body.classList.remove("has-mouse");
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    mql.addEventListener("change", onPointerChange);

    /* ── Navbar scroll ── */
    const navbar = document.getElementById("navbar");
    const onScroll = () => {
      navbar?.classList.toggle("scrolled", window.scrollY > 60);
    };
    window.addEventListener("scroll", onScroll);

    /* ── Scroll reveal ── */
    const reveals = document.querySelectorAll<HTMLElement>(".reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("visible");
        });
      },
      { threshold: 0.12 },
    );
    reveals.forEach((r) => observer.observe(r));

    /* ── Cursor hover states ── */
    const interactables = document.querySelectorAll<HTMLElement>(
      "a, button, .class-card, .trainer-card, .price-card",
    );
    const onEnter = () => {
      cursorRef.current?.classList.add("hovering");
      followerRef.current?.classList.add("hovering");
    };
    const onLeave = () => {
      cursorRef.current?.classList.remove("hovering");
      followerRef.current?.classList.remove("hovering");
    };
    interactables.forEach((el) => {
      el.addEventListener("mouseenter", onEnter);
      el.addEventListener("mouseleave", onLeave);
    });

    /* ── Parallax hero ── */
    const onParallax = (e: MouseEvent) => {
      const hero = document.querySelector<HTMLElement>(".hero-right");
      if (!hero) return;
      const xf = (e.clientX / window.innerWidth - 0.5) * 20;
      const yf = (e.clientY / window.innerHeight - 0.5) * 10;
      hero.style.transform = `translate(${xf * 0.3}px, ${yf * 0.3}px)`;
    };
    window.addEventListener("mousemove", onParallax);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousemove", onParallax);
      window.removeEventListener("scroll", onScroll);
      mql.removeEventListener("change", onPointerChange);
      observer.disconnect();
      interactables.forEach((el) => {
        el.removeEventListener("mouseenter", onEnter);
        el.removeEventListener("mouseleave", onLeave);
      });
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [enableMouse]);

  return (
    <>
      {/* ─── CUSTOM CURSOR ─── */}
      <div className="cursor" ref={cursorRef} aria-hidden="true" />
      <div className="cursor-follower" ref={followerRef} aria-hidden="true" />

      {/* ─── NAV ─── */}
      <nav className="navbar" id="navbar">
        <a href="#" className="logo">
          IRON<span>FORGE</span>
        </a>
        <ul className="nav-links">
          <li>
            <a href="#about">About</a>
          </li>
          <li>
            <a href="#classes">Classes</a>
          </li>
          <li>
            <a href="#trainers">Trainers</a>
          </li>
          <li>
            <a href="#pricing">Pricing</a>
          </li>
          <li>
            <a href="#location">Location</a>
          </li>
        </ul>
        <a href="#cta-banner" className="nav-cta">
          Join Now
        </a>
      </nav>

      {/* ─── HERO ─── */}
      <section className="hero" id="hero">
        <img
          src="https://imgs.search.brave.com/C_MWsHJg5rX7s7Kp8j8BjtwLodqilqiPBOs20Bfz3io/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly93YWxs/cGFwZXJjYXZlLmNv/bS93cC93cDkzOTcw/OTEuanBn"
          style={{ height: "100%", width: "100%", objectFit: "cover" }}
          className="absolute opacity-20 "
        />
        <div className="hero-bg-noise" aria-hidden="true" />
        <div className="hero-left lg:ml-20 back">
          <p className="hero-tag">Est. 2019 — Erode, Tamil Nadu</p>
          <h1 className="hero-title">
            FORGE
            <span className="highlight">YOUR</span>
            LEGEND
          </h1>
          <p className="hero-subtitle">
            No shortcuts. No excuses. Just iron, sweat, and results. Tamil
            Nadu&apos;s most serious training ground is waiting for you.
          </p>
          <div className="hero-actions">
            <a href="#pricing" className="btn-primary">
              Start Training →
            </a>
            <a href="#classes" className="btn-outline">
              Explore Classes
            </a>
          </div>
          <div className="hero-stats">
            <div>
              <div className="stat-num">
                1200<span style={{ color: "var(--yellow)" }}>+</span>
              </div>
              <div className="stat-label">Active Members</div>
            </div>
            <div>
              <div className="stat-num">8</div>
              <div className="stat-label">Expert Coaches</div>
            </div>
            <div>
              <div className="stat-num">6</div>
              <div className="stat-label">Years Strong</div>
            </div>
          </div>
        </div>

        <div className="hero-scroll-hint" aria-hidden="true">
          Scroll Down
        </div>
        <div className="hero-diagonal" aria-hidden="true" />
      </section>

      {/* ─── MARQUEE 1 ─── */}
      <div className="marquee-section" aria-hidden="true">
        <div className="marquee-track">
          {[...Array(2)].map((_, i) => (
            <span key={i} style={{ display: "contents" }}>
              {[
                "TRAIN HARD",
                "STAY CONSISTENT",
                "IRONFORGE GYM",
                "ERODE TN",
                "FORGE YOUR LEGEND",
                "NO EXCUSES",
                "REAL RESULTS",
              ].map((t) => (
                <div className="marquee-item" key={t + i}>
                  {t}
                </div>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ─── ABOUT ─── */}
      <section className="about-section" id="about">
        <div>
          <p className="section-label reveal">Who We Are</p>
          <h2 className="section-title reveal reveal-delay-1">
            WE DON&apos;T DO
            <br />
            <span className="accent">AVERAGE.</span>
          </h2>
          <p className="about-text reveal reveal-delay-2">
            IronForge was built for the serious ones. Nestled in the heart of
            Erode, we&apos;ve been the toughest, most no-BS training facility
            since 2019. No Instagram fluff — just heavy weights, real coaching,
            and a community that pulls each other forward.
          </p>
          <p className="about-text reveal reveal-delay-2">
            Whether you&apos;re a beginner with zero experience or a competitive
            athlete, we train you with purpose. Every session is designed to
            push you closer to the version of yourself you keep putting off.
          </p>
          <div className="about-feats">
            {[
              {
                icon: "💪",
                title: "Expert Coaches",
                desc: "Certified trainers who've been in the game for years, not months.",
              },
              {
                icon: "🔥",
                title: "High-Intensity Programs",
                desc: "Structured programs that produce real, measurable results.",
              },
              {
                icon: "🏆",
                title: "Goal-Driven Training",
                desc: "We train with a plan, not vibes. Every session has a purpose.",
              },
              {
                icon: "⚡",
                title: "Modern Equipment",
                desc: "2500+ sq ft of premium gear, maintained and upgraded regularly.",
              },
            ].map((f, i) => (
              <div
                className={`feat-item reveal reveal-delay-${i + 1}`}
                key={f.title}
              >
                <div className="feat-icon">{f.icon}</div>
                <div>
                  <div className="feat-title">{f.title}</div>
                  <div className="feat-desc">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="about-visual reveal">
          <div className="about-img-card">
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(ellipse at 30% 70%, rgba(255,208,0,0.15) 0%, transparent 60%)",
              }}
            />
            <svg
              width="70%"
              height="70%"
              viewBox="0 0 300 320"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="40"
                y="148"
                width="220"
                height="8"
                fill="rgba(255,208,0,0.6)"
                rx="2"
              />
              <rect
                x="20"
                y="118"
                width="30"
                height="68"
                fill="rgba(255,208,0,0.8)"
                rx="4"
              />
              <rect
                x="18"
                y="128"
                width="6"
                height="48"
                fill="rgba(255,208,0,0.4)"
                rx="2"
              />
              <rect
                x="250"
                y="118"
                width="30"
                height="68"
                fill="rgba(255,208,0,0.8)"
                rx="4"
              />
              <rect
                x="276"
                y="128"
                width="6"
                height="48"
                fill="rgba(255,208,0,0.4)"
                rx="2"
              />
              <rect
                x="55"
                y="126"
                width="22"
                height="52"
                fill="rgba(255,208,0,0.5)"
                rx="3"
              />
              <rect
                x="223"
                y="126"
                width="22"
                height="52"
                fill="rgba(255,208,0,0.5)"
                rx="3"
              />
              <text
                x="150"
                y="240"
                textAnchor="middle"
                fontFamily="'Bebas Neue',sans-serif"
                fontSize="32"
                fill="rgba(255,208,0,0.15)"
                letterSpacing="6"
              >
                IRONFORGE
              </text>
              <text
                x="150"
                y="265"
                textAnchor="middle"
                fontFamily="'Barlow Condensed',sans-serif"
                fontSize="11"
                fill="rgba(255,255,255,0.2)"
                letterSpacing="4"
              >
                ERODE, TAMIL NADU
              </text>
              <line
                x1="100"
                y1="285"
                x2="200"
                y2="285"
                stroke="rgba(255,208,0,0.2)"
                strokeWidth="1"
              />
              <circle
                cx="150"
                cy="152"
                r="16"
                stroke="rgba(255,208,0,0.3)"
                strokeWidth="1"
                fill="none"
              />
              <circle cx="150" cy="152" r="6" fill="rgba(255,208,0,0.5)" />
              <rect
                x="10"
                y="10"
                width="40"
                height="2"
                fill="rgba(255,208,0,0.3)"
              />
              <rect
                x="10"
                y="10"
                width="2"
                height="40"
                fill="rgba(255,208,0,0.3)"
              />
              <rect
                x="250"
                y="10"
                width="40"
                height="2"
                fill="rgba(255,208,0,0.3)"
              />
              <rect
                x="288"
                y="10"
                width="2"
                height="40"
                fill="rgba(255,208,0,0.3)"
              />
            </svg>
            <div className="about-img-num">6</div>
          </div>
          <div className="about-badge">
            <span>6</span>
            Years of
            <br />
            Excellence
          </div>
        </div>
      </section>

      {/* ─── MARQUEE 2 (reverse / dark) ─── */}
      <div className="marquee-section dark" aria-hidden="true">
        <div className="marquee-track reverse">
          {[...Array(2)].map((_, i) => (
            <span key={i} style={{ display: "contents" }}>
              {[
                "STRENGTH TRAINING",
                "CARDIO BLAST",
                "FUNCTIONAL FITNESS",
                "MARTIAL ARTS",
                "CROSSFIT",
                "YOGA & MOBILITY",
                "PERSONAL TRAINING",
              ].map((t) => (
                <div className="marquee-item" key={t + i}>
                  {t}
                </div>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* ─── CLASSES ─── */}
      <section className="classes-section" id="classes">
        <div className="classes-header">
          <div>
            <p className="section-label reveal">What We Offer</p>
            <h2 className="section-title reveal reveal-delay-1">
              PICK YOUR
              <br />
              <span className="accent">BATTLEGROUND.</span>
            </h2>
          </div>
          <p className="classes-header-sub reveal">
            From raw strength to explosive cardio — we&apos;ve got a class for
            every goal and zero tolerance for skipping leg day.
          </p>
        </div>
        <div className="classes-grid reveal">
          {[
            {
              num: "01",
              name: "POWERLIFTING",
              desc: "Squat. Bench. Deadlift. Build brute strength the right way with our certified coaches.",
              emoji: "🏋️",
              cls: "class-c1",
            },
            {
              num: "02",
              name: "HIIT SURGE",
              desc: "45 minutes. Full body. Maximum burn. Your heart will thank you later.",
              emoji: "⚡",
              cls: "class-c2",
            },
            {
              num: "03",
              name: "KOMBAT",
              desc: "Boxing, MMA, Kalaripayattu-inspired combat training. Not just cardio — it&apos;s a skill.",
              emoji: "🥊",
              cls: "class-c3",
            },
            {
              num: "04",
              name: "FLOW STATE",
              desc: "Mobility, breath work, and strength yoga. Recovering properly is also training.",
              emoji: "🧘",
              cls: "class-c4",
            },
          ].map((c) => (
            <div className={`class-card ${c.cls}`} key={c.name}>
              <div className="class-card-bg">
                <span style={{ fontSize: "6rem", opacity: 0.3 }}>
                  {c.emoji}
                </span>
              </div>
              <div className="class-card-overlay">
                <div className="class-num">{c.num}</div>
                <div className="class-name">{c.name}</div>
                <div className="class-desc">{c.desc}</div>
              </div>
              <div className="class-arrow">→</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── TRAINERS ─── */}
      <section className="trainers-section" id="trainers">
        <div className="trainers-intro">
          <p className="section-label reveal">Our Coaches</p>
          <h2 className="section-title reveal reveal-delay-1">
            TRAINED BY
            <br />
            <span className="accent">THE BEST.</span>
          </h2>
          <p className="about-text reveal reveal-delay-2">
            Not influencers. Not part-timers. Our coaches are full-time athletes
            and certified professionals who&apos;ve put in the reps themselves.
          </p>
        </div>
        <div className="trainers-grid">
          {[
            {
              emoji: "💪",
              name: "ARUN SELVAN",
              role: "Head Coach — Strength & Conditioning",
              bio: "National-level powerlifter. 10 years coaching experience. If Arun says your form is wrong, it's wrong. No debate.",
              yrs: "10",
              clients: "300+",
            },
            {
              emoji: "🥊",
              name: "KAVITHA RAJAN",
              role: "Combat & HIIT Specialist",
              bio: "Former state-level boxer. Kavitha runs the most feared HIIT class in Erode. People have walked out. Returned. Got stronger.",
              yrs: "7",
              clients: "180+",
            },
            {
              emoji: "🏃",
              name: "DINESH KUMAR",
              role: "Functional & Athletic Training",
              bio: "Sports science graduate. Dinesh specialises in performance for athletes and working professionals who refuse to slow down.",
              yrs: "6",
              clients: "220+",
            },
            {
              emoji: "🧘",
              name: "PRIYA MUTHUSAMY",
              role: "Yoga, Mobility & Recovery",
              bio: "Certified in therapeutic yoga and sports massage. Priya makes sure you recover as hard as you train.",
              yrs: "8",
              clients: "150+",
            },
          ].map((t, i) => (
            <div
              className={`trainer-card reveal reveal-delay-${i}`}
              key={t.name}
            >
              <div className="trainer-glow" aria-hidden="true" />
              <div className="trainer-avatar">{t.emoji}</div>
              <div className="trainer-name">{t.name}</div>
              <div className="trainer-role">{t.role}</div>
              <div className="trainer-bio">{t.bio}</div>
              <div className="trainer-stat">
                <div>
                  <div className="t-stat-val">{t.yrs}</div>
                  <div className="t-stat-key">Yrs Exp</div>
                </div>
                <div>
                  <div className="t-stat-val">{t.clients}</div>
                  <div className="t-stat-key">Clients</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── PRICING ─── */}
      <section className="pricing-section" id="pricing">
        <p className="section-label reveal">Membership Plans</p>
        <h2 className="section-title reveal reveal-delay-1">
          PLANS THAT FIT
          <br />
          <span className="accent">YOUR HUSTLE.</span>
        </h2>
        <div className="pricing-grid">
          {[
            {
              tier: "Starter",
              amount: "999",
              featured: false,
              badge: false,
              features: [
                "Full access to all group classes",
                "Open gym during staffed hours",
                "One free fitness assessment",
                "Locker & shower access",
                "5% discount on supplements",
              ],
            },
            {
              tier: "Pro",
              amount: "1799",
              featured: true,
              badge: true,
              features: [
                "Everything in Starter Plan",
                "2 Personal Training sessions/month",
                "Priority class booking",
                "Free monthly body composition scan",
                "10% discount on supplements & merch",
                "Nutrition guidance session",
              ],
            },
            {
              tier: "Elite",
              amount: "2999",
              featured: false,
              badge: false,
              features: [
                "Everything in Pro Plan",
                "Unlimited personal training",
                "Premium private locker",
                "Early access to events & challenges",
                "20% off all products",
                "Dedicated recovery sessions",
                "Annual performance review",
              ],
            },
          ].map((p, i) => (
            <div
              className={`price-card reveal reveal-delay-${i + 1}${p.featured ? " featured" : ""}`}
              key={p.tier}
            >
              {p.badge && <div className="price-badge">Most Popular</div>}
              <div className="price-tier">{p.tier}</div>
              <div className="price-amount">
                <sup>₹</sup>
                {p.amount}
              </div>
              <div className="price-period">per month</div>
              <div className="price-divider" />
              <ul className="price-features">
                {p.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <a href="#cta-banner" className="price-cta">
                Get Started
              </a>
              <div className="price-bg-num">{p.tier[0]}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <section className="testi-section" id="testimonials">
        <p className="section-label reveal">Real Results</p>
        <h2 className="section-title reveal reveal-delay-1">
          THEY SHOWED UP.
          <br />
          <span className="accent">THEY CHANGED.</span>
        </h2>
        <div className="testi-grid">
          {[
            {
              emoji: "💪",
              stars: "★★★★★",
              text: "Joined IronForge weighing 96 kg with zero gym experience. 8 months later, down 22 kg and deadlifting 120 kg. Coach Arun didn't let me make excuses, and now I don't need to.",
              name: "MURUGESAN K.",
              meta: "Textile businessman, Erode · 34",
            },
            {
              emoji: "⚡",
              stars: "★★★★★",
              text: "I work 12-hour shifts at the mill. Everyone told me I wouldn't have the energy for the gym. Two years in, the gym is the only thing keeping me sane. The HIIT classes at IronForge are brutal in the best way possible.",
              name: "SUBASHREE V.",
              meta: "Production Manager · 29",
            },
            {
              emoji: "🏆",
              stars: "★★★★★",
              text: "I've trained in Chennai and Coimbatore. IronForge is the best facility I've been to in Tamil Nadu, full stop. The equipment is top-tier, the coaches are elite-level, and the atmosphere keeps you honest.",
              name: "AAKASH SRINIVASAN",
              meta: "Software Engineer · 26",
            },
          ].map((t, i) => (
            <div
              className={`testi-card reveal reveal-delay-${i + 1}`}
              key={t.name}
            >
              <div className="testi-quote">&ldquo;</div>
              <div className="testi-stars">{t.stars}</div>
              <div className="testi-text">{t.text}</div>
              <div className="testi-person">
                <div className="testi-avatar">{t.emoji}</div>
                <div>
                  <div className="testi-name">{t.name}</div>
                  <div className="testi-meta">{t.meta}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── LOCATION ─── */}
      <section className="location-section" id="location">
        <p className="section-label reveal">Find Us</p>
        <h2 className="section-title reveal reveal-delay-1">
          WE&apos;RE RIGHT
          <br />
          <span className="accent">HERE.</span>
        </h2>
        <div className="location-grid reveal">
          <div className="location-info">
            {[
              {
                icon: "📍",
                label: "Address",
                value: (
                  <>
                    14/2, Brough Road, Near Collectorate,
                    <br />
                    Erode – 638001, Tamil Nadu
                  </>
                ),
              },
              { icon: "📞", label: "Phone", value: "+91 98765 43210" },
              { icon: "✉️", label: "Email", value: "train@ironforgerode.com" },
            ].map((l) => (
              <div className="loc-item" key={l.label}>
                <div className="loc-icon">{l.icon}</div>
                <div>
                  <div className="loc-label">{l.label}</div>
                  <div className="loc-value">{l.value}</div>
                </div>
              </div>
            ))}
            <div className="hours-grid">
              {[
                { day: "Monday – Friday", time: "5:00 AM – 10:00 PM" },
                { day: "Saturday", time: "5:30 AM – 9:00 PM" },
                { day: "Sunday", time: "6:00 AM – 8:00 PM" },
                { day: "Free Trial", time: "First Week Free", highlight: true },
              ].map((h) => (
                <div
                  className={`hour-item${h.highlight ? " highlight" : ""}`}
                  key={h.day}
                >
                  <div className="hour-day">{h.day}</div>
                  <div className="hour-time">{h.time}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="location-map">
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(ellipse at 50% 50%, rgba(255,208,0,0.06) 0%, transparent 70%)",
              }}
            />
            <svg
              width="80%"
              height="80%"
              viewBox="0 0 400 400"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Grid */}
              {[100, 200, 300].map((v) => (
                <g key={v}>
                  <line
                    x1="0"
                    y1={v}
                    x2="400"
                    y2={v}
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="1"
                  />
                  <line
                    x1={v}
                    y1="0"
                    x2={v}
                    y2="400"
                    stroke="rgba(255,255,255,0.04)"
                    strokeWidth="1"
                  />
                </g>
              ))}
              {/* Roads */}
              <path
                d="M 0 200 L 400 200"
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="8"
              />
              <path
                d="M 200 0 L 200 400"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="5"
              />
              <path
                d="M 60 0 L 140 400"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="3"
              />
              <path
                d="M 300 0 L 260 400"
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="3"
              />
              {/* Pin */}
              <circle cx="200" cy="200" r="30" fill="rgba(255,208,0,0.15)" />
              <circle cx="200" cy="200" r="18" fill="rgba(255,208,0,0.3)" />
              <circle cx="200" cy="200" r="8" fill="#FFD000" />
              <circle
                cx="200"
                cy="200"
                r="45"
                stroke="rgba(255,208,0,0.3)"
                strokeWidth="1"
                fill="none"
                strokeDasharray="4 4"
              />
              {/* Labels */}
              <text
                x="200"
                y="270"
                textAnchor="middle"
                fontFamily="'Bebas Neue',sans-serif"
                fontSize="14"
                fill="rgba(255,208,0,0.6)"
                letterSpacing="3"
              >
                IRONFORGE GYM
              </text>
              <text
                x="200"
                y="288"
                textAnchor="middle"
                fontFamily="'Barlow Condensed',sans-serif"
                fontSize="10"
                fill="rgba(255,255,255,0.3)"
                letterSpacing="2"
              >
                ERODE, TAMIL NADU
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* ─── CTA BANNER ─── */}
      <section className="cta-banner" id="cta-banner">
        <h2 className="cta-title">
          READY TO
          <br />
          START?
        </h2>
        <p className="cta-sub">
          First week is free. No contracts. No fine print. Just show up and
          work.
        </p>
        <a href="tel:+919876543210" className="btn-dark">
          Call to Join → +91 98765 43210
        </a>
      </section>

      {/* ─── FOOTER ─── */}
      <footer>
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#" className="logo">
              IRON<span>FORGE</span>
            </a>
            <p className="footer-tagline">
              Tamil Nadu&apos;s most serious training ground. Built for those
              who train with purpose, not excuses.
            </p>
            <div className="footer-social">
              {["IG", "YT", "FB", "WA"].map((s) => (
                <a href="#" className="social-btn" key={s}>
                  {s}
                </a>
              ))}
            </div>
          </div>
          <div>
            <div className="footer-col-title">Navigation</div>
            <ul className="footer-links">
              {[
                ["#about", "About Us"],
                ["#classes", "Classes"],
                ["#trainers", "Trainers"],
                ["#pricing", "Membership"],
                ["#location", "Location"],
              ].map(([href, label]) => (
                <li key={label}>
                  <a href={href}>{label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Classes</div>
            <ul className="footer-links">
              {[
                "Powerlifting",
                "HIIT Surge",
                "Kombat",
                "Flow State",
                "Personal Training",
              ].map((c) => (
                <li key={c}>
                  <a href="#classes">{c}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="footer-col-title">Contact</div>
            <ul className="footer-links">
              <li>
                <a href="tel:+919876543210">+91 98765 43210</a>
              </li>
              <li>
                <a href="mailto:train@ironforgerode.com">
                  train@ironforgerode.com
                </a>
              </li>
              <li>
                <a href="#location">14/2, Brough Road, Erode</a>
              </li>
              <li>
                <a href="#location">Tamil Nadu – 638001</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="footer-copy">
            © 2025 IronForge Gym, Erode. All rights reserved.
          </div>
          <div className="footer-bottom-right">
            FORGED IN TAMIL NADU ✦ EST. 2019
          </div>
        </div>
      </footer>
    </>
  );
}
