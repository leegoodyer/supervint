const CWS_URL = 'https://chromewebstore.google.com/detail/supervint/aaogigmdemlphihidefipnckmmpoakpo';

export const metadata = {
  title: 'Set Up Supervint — Notifications, Sleep & Sign-in (4 Steps)',
  description: 'Set up Supervint in 4 quick steps: turn on notifications, sign in to Vinted, keep Chrome open, and stop your computer sleeping. Skip anything you like — works on Mac and Windows.',
  alternates: {
    canonical: '/setup',
  },
  openGraph: {
    title: 'Set Up Supervint — Notifications, Sleep & Sign-in (4 Steps)',
    description: 'Set up Supervint in 4 quick steps so your Vinted alerts work around the clock. Mac and Windows instructions, every step optional.',
    url: 'https://supervint.com/setup',
    type: 'website',
  },
};

function Step({ no, icon, title, children }) {
  return (
    <div className="how-step">
      <span className="how-no">{no}</span>
      <h3>{icon} {title}</h3>
      {children}
    </div>
  );
}

function OsBlock({ os, label, items }) {
  return (
    <div className="feature-card" style={{ textAlign: 'left', marginTop: '0.6rem' }}>
      <h3 style={{ fontSize: '0.95rem' }}>{label}</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: '0.5rem 0 0', fontSize: '0.9rem', lineHeight: 1.7 }}>
        {items.map((it, i) => (
          <li key={i} style={{ paddingLeft: '1.1rem', position: 'relative', marginBottom: '0.4rem' }}>
            <span style={{ position: 'absolute', left: 0, color: 'var(--green)' }}>→</span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SetupPage() {
  return (
    <main>
      <header className="nav">
        <div className="nav-inner">
          <a href="/" className="logo"><span className="logo-mark"></span>Supervint</a>
          <div className="nav-right">
            <nav className="nav-links">
              <a href="/help">Help</a>
              <a href="/guides">Guides</a>
              <a href="/#pricing">Pricing</a>
            </nav>
            <a href={CWS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
              Get Supervint
            </a>
          </div>
        </div>
      </header>

      <section style={{ textAlign: 'center', paddingBottom: '1rem' }}>
        <p className="eyebrow">Setup guide</p>
        <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', lineHeight: 1.15, maxWidth: '40rem', margin: '0 auto 1rem' }}>
          Four quick steps so your alerts never miss a deal.
        </h1>
        <p className="hero-sub">
          Supervint only needs three things to work around the clock: <b>Chrome open</b>, you <b>signed in to Vinted</b>, and your <b>computer awake</b>. These steps get all three sorted — and you can skip any you don't want.
        </p>
      </section>

      <section className="section-alt">
        <div className="sec-head">
          <p className="eyebrow">The checklist</p>
          <h2>Steps 1–4</h2>
        </div>
        <div className="how-steps">

          <Step no="1" icon="🔔" title="Turn on notifications">
            <p>Get a desktop pop-up the instant a new listing matches. Fire a test alert from the extension — if nothing appears, your browser or OS is blocking Chrome's notifications.</p>
            <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: '0.4rem' }}>
              <OsBlock os="mac" label="🍎 Mac" items={[
                <>Open <b>System Settings</b> → <b>Notifications</b></>,
                <>Scroll to <b>Google Chrome</b></>,
                <>Turn on <b>Allow Notifications</b></>,
              ]} />
              <OsBlock os="win" label="🪟 Windows" items={[
                <>Open <b>Settings</b> → <b>System</b> → <b>Notifications</b></>,
                <>Find <b>Google Chrome</b> in the list</>,
                <>Turn notifications <b>On</b></>,
              ]} />
            </div>
          </Step>

          <Step no="2" icon="🛍️" title="Sign in to Vinted">
            <p>Supervint watches <b>your</b> Vinted account, so it needs you logged in — on <a href="https://www.vinted.co.uk" target="_blank" rel="noopener noreferrer">vinted.co.uk</a> or your country's Vinted site (fr, de, es, it, nl…). No Vinted tab needs to stay open afterwards.</p>
            <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: '0.4rem' }}>
              <OsBlock os="mac" label="🍎 & 🪟 Both" items={[
                <>Open your country's <b>Vinted</b> and sign in</>,
                <>Keep the same browser profile you installed Supervint on</>,
                <>That's it — Supervint reads your existing session</>,
              ]} />
              <div className="feature-card" style={{ textAlign: 'left', marginTop: '0.6rem' }}>
                <h3 style={{ fontSize: '0.95rem' }}>Why?</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, marginTop: '0.5rem' }}>
                  Supervint is <b>alert-only</b> — it never logs in as you, never buys, never posts. It just checks the same search results you'd see when signed in, and pings you when something new appears.
                </p>
              </div>
            </div>
          </Step>

          <Step no="3" icon="🧷" title="Keep Chrome open">
            <p>Alerts run in the background, but <b>Chrome has to stay open</b> — any tab is fine, minimised is fine, just don't fully quit Chrome.</p>
            <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: '0.4rem' }}>
              <OsBlock os="mac" label="🍎 & 🪟 Both" items={[
                <>Click the <b>puzzle piece 🧩</b> in the toolbar</>,
                <>Tap the <b>pin 📌</b> next to Supervint</>,
                <>You can close the popup and any tab — it keeps watching</>,
              ]} />
              <div className="feature-card" style={{ textAlign: 'left', marginTop: '0.6rem' }}>
                <h3 style={{ fontSize: '0.95rem' }}>Good to know</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.7, marginTop: '0.5rem' }}>
                  No Vinted tab required. Supervint checks your searches in the background on its own, as long as Chrome is running.
                </p>
              </div>
            </div>
          </Step>

          <Step no="4" icon="🛏️" title="Stop your computer sleeping">
            <p>If your machine sleeps, the alerts pause — this is the #1 silent killer. Supervint's <b>Keep computer awake</b> toggle (on by default) holds it awake while you have active searches, or set your power settings so it never sleeps on mains power.</p>
            <div className="feature-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginTop: '0.4rem' }}>
              <OsBlock os="mac" label="🍎 Mac" items={[
                <>Open <b>System Settings</b> → <b>Battery</b></>,
                <>Click <b>Options…</b></>,
                <>Tick <b>"Prevent automatic sleeping when the display is off"</b></>,
                <>Turn <b>Low Power Mode</b> off while you want alerts running</>,
              ]} />
              <OsBlock os="win" label="🪟 Windows" items={[
                <>Open <b>Settings</b> → <b>System</b> → <b>Power &amp; battery</b></>,
                <>Under <b>Screen and sleep</b>, set <b>"When plugged in, put my device to sleep after"</b> to <b>Never</b></>,
                <>Turn off <b>Battery saver</b> while you want alerts running</>,
              ]} />
            </div>
          </Step>

        </div>
      </section>

      <section style={{ textAlign: 'center', paddingBottom: '4rem' }}>
        <p style={{ fontSize: '0.95rem', color: 'var(--gray)', marginBottom: '1rem' }}>
          Every step is optional — skip anything you don't want and Supervint still works, just with a pause whenever your computer dozes.
        </p>
        <a href={CWS_URL} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          Install Supervint — it's free →
        </a>
      </section>

      <footer className="footer">
        <div className="footer-inner">
          <span>Supervint</span>
          <div className="footer-links">
            <a href="/#how">How it works</a>
            <a href="/#pricing">Pricing</a>
            <a href="/privacy">Privacy Policy</a>
            <a href="/terms">Terms of Service</a>
          </div>
          <span>© 2026 Supervint. All rights reserved.</span>
        </div>
      </footer>
    </main>
  );
}
