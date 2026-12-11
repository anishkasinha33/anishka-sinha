"""Run `python tools/build_pages.py .` from the portfolio folder after editing index.html.
Builds the inner pages from index.html's shared head/footer/cards."""
import re, sys, pathlib

root = pathlib.Path(sys.argv[1])
index = (root / "index.html").read_text(encoding="utf-8")

head_tpl = re.split(r"<body[^>]*>", index)[0]
footer = index[index.index("<footer>"):]
_c = index.index('<div class="cards" data-stagger>')
cards = index[_c:index.index(chr(10) + '  </div>' + chr(10) + '</section>', _c)]
cards = cards.rstrip()
if cards.endswith("</div>"):
    pass

SITE = "https://anishkasinha.in"

def head(title, desc, path=""):
    h = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", head_tpl)
    h = re.sub(r'<meta name="description" content=".*?" />', f'<meta name="description" content="{desc}" />', h)
    url = SITE + "/" + re.sub(r"(index)?\.html$", "", path)
    robots = '<meta name="robots" content="noindex" />\n' if path == "404.html" else ""
    seo = (f'<!--seo:start-->\n<link rel="canonical" href="{url}" />\n{robots}<meta name="author" content="Anishka Sinha" />\n'
           f'<meta property="og:type" content="website" />\n<meta property="og:site_name" content="Anishka Sinha" />\n'
           f'<meta property="og:title" content="{title}" />\n<meta property="og:description" content="{desc}" />\n'
           f'<meta property="og:url" content="{url}" />\n<meta name="twitter:card" content="summary" />\n<!--seo:end-->')
    h = re.sub(r"<!--seo:start-->.*?<!--seo:end-->", lambda m: seo, h, flags=re.S)
    return h + "<body>\n"

TOPBAR_L = '''  <div class="topbar">
    <a class="brand" href="/" aria-label="Anishka Sinha, home">Anishka Sinha<span>.</span></a>
    <span class="topbar__status"><i></i>Business &amp; Data Analyst · Mumbai · <b>open to roles</b></span>
'''
TOPBAR_R = '''  </div>
'''

def nav(current):
    items = [("/", "Home"), ("/about.html", "About me"), ("/#skills", "Skills"), ("/work.html", "Projects"), ("/contact.html", "Contact")]
    links = "\n".join(
        f'      <a href="{href}"{" aria-current=\"page\"" if label == current else ""}>{label}</a>' for href, label in items)
    return TOPBAR_L + f'    <nav class="nav" aria-label="Primary">\n{links}\n    </nav>\n' + TOPBAR_R

def page(path, title, desc, current, body, hero_class="page-head", hero_inner=""):
    html = head(title, desc, path)
    html += f'<header class="{hero_class}">\n{nav(current)}{hero_inner}</header>\n\n<main>\n{body}\n</main>\n\n{footer}'
    out = root / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html, encoding="utf-8")
    print("wrote", out)

# ---------------------------------------------------------------- WORK
work_hero = """  <div class="wrap">
    <h1 class="page-head__title">
      <span class="line"><span style="--i:0"><em class="script" style="--i:0">Explore</em> my</span></span>
      <span class="line"><span style="--i:1">projects</span></span>
    </h1>
    <p class="page-head__lead fade-in" style="--delay:.8s">Business questions, real data pipelines, and recommendations I can defend. Open any project for the full breakdown: problem, approach, code and impact.</p>
  </div>
"""
work_body = f"""<section class="section" style="padding-top:40px">
  <div class="wrap">
    {cards}

    <div class="more reveal">
      <h3>More work</h3>
      <div class="more__row">
        <strong>Kraft Heinz: Profitability &amp; Transaction Strategy</strong>
        <span>Diagnosed profitability against Mondelez, General Mills, Conagra and Kellanova from SEC EDGAR filings in Python, then assessed M&amp;A and transaction options.</span>
        <em>Python · Strategy</em>
      </div>
      <a class="more__row" href="https://github.com/anishkasinha33/NETFLIX_DATA_ANALYTICS" target="_blank" rel="noopener">
        <strong>Netflix Catalog Analytics</strong>
        <span>SQL + Power BI on ~8,800 titles: market saturation, runtime trends, content freshness and TV renewal patterns.</span>
        <em>SQL · Power BI ↗</em>
      </a>
      <a class="more__row" href="https://github.com/anishkasinha33/customer_shopping_behavior_analysis" target="_blank" rel="noopener">
        <strong>Customer Shopping Behaviour</strong>
        <span>Retail cohorts, discount sensitivity, seasonality and subscriber loyalty, with an executive Power BI dashboard.</span>
        <em>Python · SQL · Power BI ↗</em>
      </a>
    </div>
  </div>
</section>

<section class="contact-band">
  <div class="wrap reveal">
    <h2>Want the <em class="script">full</em> story?</h2>
    <p>Every project has its notebooks, SQL and dashboards on GitHub — or ask me to walk you through one.</p>
    <a class="pill pill--solid" href="/contact.html">Get in touch <span class="arrow">→</span></a>
  </div>
</section>"""
page("work.html", "Projects · Anishka Sinha", "Analytics projects by Anishka Sinha: Blinkit market entry, HDFC Bank valuation, DeFi liquidity risk and more.", "Projects", work_body, hero_inner=work_hero)

# ---------------------------------------------------------------- ABOUT
about_hero = """  <div class="wrap">
    <p class="eyebrow fade-in" style="--delay:.1s;margin-top:56px">Behind the queries... it's me · Mumbai, India</p>
    <h1 class="page-head__title" style="margin-top:18px">
      <span class="line"><span style="--i:0">Confident, curious,</span></span>
      <span class="line"><span style="--i:1"><em class="script" style="--i:1">business</em>-minded</span></span>
    </h1>
  </div>
"""
about_body = """<section class="about-main">
  <div class="wrap">
    <div class="about-home__grid">
      <div class="reveal">
        <p class="bio">I'm Anishka, a Mumbai-based business and data analyst who turns messy data into <span class="mark">decisions a business can act on.</span> I work across SQL, Python, Power BI and Excel, read business case studies for fun, and look for <span class="mark">the gap between what the numbers say and what a company is doing.</span></p>
        <p class="bio-plain">I'm just as comfortable presenting the answer as finding it. Leading corporate relations for our E-Cell meant pitching to sponsors, inviting speakers and running the flagship Case Study Competition two years in a row: framing a problem, defending a number and getting a room to a decision.</p>
        <p style="margin-top:28px"><a class="pill" href="/resume.pdf" download>Download resume <span class="arrow">↓</span></a></p>
      </div>
      <dl class="facts reveal" style="--d:1">
        <div><dt>Based in</dt><dd>Mumbai, India</dd></div>
        <div><dt>Studying</dt><dd>B.Tech, Electronics &amp; Computer Engg., KJSCE</dd></div>
        <div><dt>Schooling</dt><dd>Delhi Public School, Navi Mumbai</dd></div>
        <div><dt>Focus</dt><dd>Business &amp; data analysis</dd></div>
        <div><dt>Strengths</dt><dd>Public speaking, critical thinking, business problem solving</dd></div>
        <div><dt>Open to</dt><dd>Analyst internships &amp; roles</dd></div>
      </dl>
    </div>

    <div class="about-sec">
      <div class="sec-head reveal"><span class="sec-head__num">01</span><h2>Experience</h2></div>
        <div class="timeline">
          <div class="tl-item reveal">
            <h3>BloomBox (E-Cell), KJSCE</h3>
            <p class="tl-meta">Corporate Relations Member &amp; First Year Rep · Aug 2024 – May 2026</p>
            <ul>
              <li>Conceptualised and ran the flagship Case Study Competition at two E-Summits (2025 and 2026).</li>
              <li>Helped secure Gaurav Taneja, co-founder of BeastLife, as E-Summit keynote speaker.</li>
              <li>Organised Summit MUN 2026 — branding, delegate brochures and promotional content — coordinating a small team.</li>
              <li>Led E-Cell corporate relations and event management for 2025–26.</li>
            </ul>
          </div>
          <div class="tl-item reveal">
            <h3>Reliance Jio, Navi Mumbai</h3>
            <p class="tl-meta">Intern · Jun – Jul 2025</p>
            <ul>
              <li>Contributed to the Networking Instrumental Platform, integrating electronics with software infrastructure in C, C++, Java and JavaScript.</li>
            </ul>
            <a href="https://drive.google.com/file/d/1DbCtQWt6-Cjjxk87V0mJsB3hbEJzjivs/view?usp=sharing" target="_blank" rel="noopener">View certificate ↗</a>
          </div>
        </div>
    </div>

    <div class="about-sec">
      <div class="sec-head reveal"><span class="sec-head__num">02</span><h2>Education</h2></div>
      <div class="creds" data-stagger>
        <div class="cred"><div><b>B.Tech, Electronics &amp; Computer Engineering</b><br><span>K. J. Somaiya College of Engineering, Mumbai · 2024 – 2028</span></div><span class="tnum">CGPA 8.10 / 10</span></div>
        <div class="cred"><div><b>Schooling</b><br><span>Delhi Public School, Navi Mumbai</span></div></div>
      </div>
    </div>

    <div class="about-sec" id="certificate">
      <div class="sec-head reveal"><span class="sec-head__num">03</span><h2>Certification</h2><a class="sec-head__link" href="/#certificate">All 8 courses <span class="arrow">→</span></a></div>
      <div class="creds" data-stagger>
        <div class="cred"><div><b>Google Data Analytics Professional Certificate</b><br><span>Google · Coursera · 8 courses · Jun – Sep 2026</span></div>
          <div class="cred__links"><a href="https://coursera.org/verify/0SCPR85VCTVS" target="_blank" rel="noopener">Verify ↗</a></div></div>
        <div class="cred"><div><b>Internship certificate, Reliance Jio</b><br><span>Jun – Jul 2025</span></div>
          <a href="https://drive.google.com/file/d/1DbCtQWt6-Cjjxk87V0mJsB3hbEJzjivs/view?usp=sharing" target="_blank" rel="noopener">View ↗</a></div>
      </div>
    </div>
  </div>
</section>

<section class="contact-band">
  <div class="wrap reveal">
    <h2>Let's build something <em class="script">clear</em></h2>
    <a class="pill pill--solid" href="/contact.html">Get in touch <span class="arrow">→</span></a>
  </div>
</section>"""
page("about.html", "About · Anishka Sinha", "About Anishka Sinha: business and data analyst, KJSCE engineering student, E-Cell corporate relations lead.", "About me", about_body, hero_inner=about_hero)

# ---------------------------------------------------------------- CONTACT
contact_hero = """  <div class="wrap">
    <h1 class="page-head__title">
      <span class="line"><span style="--i:0">Let's <em class="script" style="--i:0">talk</em></span></span>
    </h1>
    <p class="page-head__lead fade-in" style="--delay:.7s">Roles, internships, or a dataset you're curious about — I usually reply within a day.</p>
  </div>
"""
contact_body = """<section>
  <div class="wrap contact-grid">
    <div class="reveal">
      <h2>Find me here</h2>
      <div class="quick">
        <a href="mailto:anishkasinha50432@gmail.com">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          <span>Email<small>anishkasinha50432@gmail.com</small></span><span class="arrow">↗</span></a>
        <a href="https://linkedin.com/in/anishka-sinha-b93b08320" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/></svg>
          <span>LinkedIn<small>anishka-sinha</small></span><span class="arrow">↗</span></a>
        <a href="https://wa.me/918779760213" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>
          <span>WhatsApp<small>+91 87797 60213</small></span><span class="arrow">↗</span></a>
        <a href="https://github.com/anishkasinha33" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>
          <span>GitHub<small>anishkasinha33</small></span><span class="arrow">↗</span></a>
        <a href="/resume.pdf" download>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M12 12v6M9 15l3 3 3-3"/></svg>
          <span>Resume<small>PDF, one page</small></span><span class="arrow">↓</span></a>
      </div>
      <p class="status"><i></i>Mumbai-based · open to analyst internships &amp; roles · on-site, hybrid or remote</p>
    </div>

    <div class="reveal" style="--d:2">
      <h2>Send a message</h2>
      <!-- No backend: the form composes an email in the visitor's mail app -->
      <form class="form" id="contact-form">
        <label>Your name<input name="name" required autocomplete="name" /></label>
        <label>What's this about?
          <select name="topic">
            <option>Analyst role / internship</option>
            <option>Project collaboration</option>
            <option>Just saying hi</option>
          </select>
        </label>
        <label>Message<textarea name="message" required></textarea></label>
        <button class="pill" type="submit">Send message <span class="arrow">→</span></button>
        <small>Opens your email app with the message filled in.</small>
      </form>
    </div>
  </div>
</section>"""
page("contact.html", "Contact · Anishka Sinha", "Get in touch with Anishka Sinha about analyst roles, internships or projects.", "Contact", contact_body, hero_inner=contact_hero)

# ---------------------------------------------------------------- 404
nf_hero = """  <div class="wrap">
    <h1 class="page-head__title"><span class="line"><span style="--i:0">This query</span></span><span class="line"><span style="--i:1">returned <em class="script" style="--i:1">0 rows</em></span></span></h1>
    <p class="page-head__lead fade-in" style="--delay:.7s">The page you're looking for doesn't exist.</p>
    <p class="fade-in" style="--delay:.9s;margin-top:28px;position:relative;z-index:2"><a class="pill pill--solid" href="/">Back home <span class="arrow">→</span></a></p>
  </div>
"""
page("404.html", "Not found · Anishka Sinha", "Page not found.", "", "", hero_inner=nf_hero)

# ---------------------------------------------------------------- CASE STUDIES
CASES = [
  dict(slug="blinkit", eyebrow="Market entry · Unit economics",
       title="Blinkit Tier-2/3 <em class=\"script\">Expansion</em>",
       plain="Blinkit Tier-2/3 Expansion",
       lead="Should Blinkit take its quick-commerce dark-store model beyond the metros — and if so, how?",
       meta=[("Type","Market-entry strategy"),("Tools","Python · PostgreSQL · Power BI"),("Data","Public filings + simulated stores")],
       problem="Blinkit built its category lead almost entirely on metro-city density. Is the Tier-2/3 quick-commerce opportunity large enough, and are the unit economics sound enough, to justify expanding there — and under what operating model?",
       steps=[
         "<strong>Benchmarked</strong> real financials for Eternal, Swiggy, DMart and Nykaa (FY2018–26) from screener.in, cleaned in pandas: operating-profit turnaround, YoY growth and leverage.",
         "<strong>Simulated</strong> five dark stores across three city tiers in PostgreSQL to model order value, contribution margin, break-even volume and rider drops per hour.",
         "<strong>Sized</strong> the Tier-2/3 market bottom-up (TAM/SAM/SOM) under conservative, base and optimistic scenarios, bridged against store-level economics.",
         "<strong>Visualised</strong> everything in an interactive Power BI dashboard and wrote it up as a consulting-style memo: situation, complication, question, answer."],
       file="final_analysis_blinkit.sql",
       code="""<span class="c">-- Break-even orders/day: how many orders a store needs just to cover rent</span>
<span class="k">SELECT</span> s.store_id, c.city_name, c.tier, s.monthly_rent,
  <span class="k">ROUND</span>(<span class="k">AVG</span>(o.order_value - o.cogs - o.delivery_fee_charged), 2)
      <span class="k">AS</span> avg_contribution_per_order,
  <span class="k">ROUND</span>(s.monthly_rent / <span class="k">NULLIF</span>(<span class="k">AVG</span>(o.order_value - o.cogs
      - o.delivery_fee_charged), 0) / 30, 1) <span class="k">AS</span> breakeven_orders_per_day
<span class="k">FROM</span> dark_stores s
<span class="k">JOIN</span> cities c <span class="k">ON</span> s.city_id = c.city_id
<span class="k">JOIN</span> orders o <span class="k">ON</span> o.store_id = s.store_id
<span class="k">GROUP BY</span> s.store_id, c.city_name, c.tier, s.monthly_rent;""",
       kpis=[("₹35 vs ₹100","margin per order, Tier-3 vs Tier-1"),("₹10.7–25k cr","Tier-2/3 opportunity per year"),("~20,500","dark stores needed on Tier-3 economics alone")],
       chart=dict(caption="Modelled contribution margin per order (₹). Unit economics are simulated from stated assumptions; peer benchmarks use real filings.", bars=[("Tier-1",100),("Tier-3",35)], max=110, prefix="₹"),
       impact=[
         "Tier-3 stores keep <strong>~₹35 per order vs ~₹100 in Tier-1</strong> — about a third of the cushion, despite cheaper rent.",
         "Every simulated store clears break-even; the <strong>margin gap, not store viability</strong>, is the real constraint on scaling.",
         "The opportunity is real at <strong>₹10,700–25,000 crore a year</strong>, but capturing it on Tier-3 economics alone would need ~20,500 dark stores.",
         "Recommendation: <strong>Tier-2 density-led expansion</strong>, with a selective hub-and-spoke approach to Tier-3."],
       repo="https://github.com/anishkasinha33/blinkit-tier23-expansion"),
  dict(slug="hdfc", eyebrow="Equity research · Valuation",
       title="HDFC Bank <em class=\"script\">Valuation</em>",
       plain="HDFC Bank Valuation",
       lead="What is India's largest private bank worth — and did its landmark 2023 merger actually help shareholders?",
       meta=[("Type","Valuation &amp; M&amp;A"),("Tools","Python · PostgreSQL · Power BI"),("Data","yfinance market data, FY2023 financials")],
       problem="What is HDFC Bank worth on fundamentals, and was its 2023 amalgamation with HDFC Ltd. — the largest transaction in Indian banking history — accretive or dilutive to existing shareholders?",
       steps=[
         "<strong>Pulled</strong> market data and fundamentals for HDFC, ICICI, Axis and Kotak with yfinance; transposed, typed and audited them in pandas.",
         "<strong>Valued</strong> the bank three ways — P/E and P/B trading comps against three peers plus a two-stage Dividend Discount Model.",
         "<strong>Wrote the maths in SQL</strong>, not a spreadsheet: CTEs, window functions and <code>generate_series()</code> for cash-flow projection, so every number is queryable and auditable.",
         "<strong>Rebuilt the merger pro forma</strong> at the real 42:25 exchange ratio and surfaced it all in a 9-visual Power BI dashboard connected live to PostgreSQL."],
       file="hdfc_sql_analysis_code.sql",
       code="""<span class="c">-- Stage 1 of the DDM: project dividends 5 years at 10% growth,</span>
<span class="c">-- then discount each back to today at a 12% cost of equity</span>
<span class="k">CREATE TABLE</span> hdfc_projected_dividends <span class="k">AS</span>
<span class="k">SELECT</span> gs.year_num,
  (<span class="k">SELECT</span> current_dividend_per_share <span class="k">FROM</span> hdfc_dividend_base)
    * <span class="k">POWER</span>(1.10, gs.year_num) <span class="k">AS</span> dividend_in_year
<span class="k">FROM</span> <span class="k">generate_series</span>(1, 5) <span class="k">AS</span> gs(year_num);

<span class="k">SELECT</span> year_num, dividend_in_year,
  dividend_in_year / <span class="k">POWER</span>(1.12, year_num) <span class="k">AS</span> pv_of_dividend
<span class="k">FROM</span> hdfc_projected_dividends;""",
       kpis=[("₹771–839","implied price from peer multiples"),("6–15%","above the ₹729 market price"),("−1.16%","merger EPS impact, standalone basis")],
       chart=dict(caption="Implied value per share (₹) by method vs the ₹729 market price (Sep 2026 data).", bars=[("P/B comps",839),("P/E comps",771),("Market",729),("Dividend model",237)], max=900, prefix="₹", highlight="Market"),
       impact=[
         "Peer multiples imply <strong>₹771–839 per share, 6–15% above</strong> the ₹729 market price.",
         "The dividend model gives just <strong>₹237</strong> — flagged, not hidden: a bank paying out under 2% of earnings is badly served by a dividend-only view.",
         "On a like-for-like standalone basis the merger was <strong>marginally EPS-dilutive (−1.16%)</strong>: the 55% jump in share count outpaced the added earnings.",
         "That standalone-vs-consolidated divergence is itself the key finding — methodology matters more than a single headline number."],
       repo="https://github.com/anishkasinha33/hdfc_bank_valuation_analysis"),
  dict(slug="defi", eyebrow="Risk analytics · Time series",
       title="DeFi Liquidity <em class=\"script\">Risk</em> Monitor",
       plain="DeFi Liquidity Risk Monitor",
       lead="A single, comparable liquidity-risk score for DeFi protocols — built from raw on-chain data alone.",
       meta=[("Type","Risk analytics"),("Tools","Python · SQL · Excel"),("Data","DeFiLlama API, ~9,800 daily records")],
       problem="DeFi protocols differ hugely in how stable their liquidity is and how exposed they are to sudden mass withdrawals — a proxy for exploits, bank runs and confidence shocks. But there's no standard way to compare them. Can one be built from raw data, end to end?",
       steps=[
         "<strong>Ingested</strong> full daily Total Value Locked (TVL) histories for four protocols straight from the public DeFiLlama API — no pre-packaged datasets — keeping raw pulls immutable.",
         "<strong>Cleaned</strong> ~9,800 records in pandas: epoch timestamps to datetimes, one structural null imputed rather than dropped, duplicates removed.",
         "<strong>Switched to day-over-day % change</strong> so protocols of very different sizes compare fairly — absolute TVL is dominated by size.",
         "<strong>Scored</strong> rolling volatility and large-withdrawal frequency, combined into a min-max normalised composite index, presented in a slicer-driven Excel dashboard."],
       file="defiriskmonitor_analysis.sql",
       code="""<span class="c">-- How jumpy is liquidity? High STDDEV = unstable</span>
<span class="k">SELECT STDDEV</span>(day_over_day_change_pct) <span class="k">AS</span> volatility
<span class="k">FROM</span> tvl_history_sushiswap;

<span class="c">-- Large withdrawal days: TVL fell more than 5% in a day</span>
<span class="k">SELECT COUNT</span>(*) <span class="k">AS</span> large_withdrawal_days
<span class="k">FROM</span> tvl_history_sushiswap
<span class="k">WHERE</span> day_over_day_change_pct &lt; -5;""",
       kpis=[("7.0%","of days with a 5%+ TVL drop at SushiSwap"),("3.3%","the same measure for Curve"),("~9,800","daily records analysed")],
       chart=dict(caption="Share of days with a TVL drop greater than 5%, across each protocol's full history.", bars=[("SushiSwap",7.0),("Curve",3.3)], max=8, suffix="%"),
       impact=[
         "<strong>SushiSwap</strong> had the most frequent large withdrawals: 5%+ daily drops on <strong>7.0% of days</strong>, vs Curve's 3.3%.",
         "The index is <strong>protocol-agnostic</strong>: any protocol with a TVL history can be scored without changing the pipeline.",
         "Results are framed as <strong>relative rankings</strong>, not absolute risk probabilities — the −5% threshold is a tunable parameter, and that's stated up front."],
       repo="https://github.com/anishkasinha33/defi-liquidity-risk-monitor"),
]

def bar_chart(c):
    rowH, labelW, w = 46, 120, 560
    h = len(c["bars"]) * rowH + 8
    out = []
    for i, (label, v) in enumerate(c["bars"]):
        y = i * rowH + 8
        bw = v / c["max"] * (w - labelW - 70)
        fill = "#1C1B1A" if label == c.get("highlight") else "#F5B8C8"
        out.append(f'<text x="0" y="{y+19}" font-size="13" fill="#5E5A55" font-family="Archivo, sans-serif">{label}</text>'
                   f'<rect class="grow-x" style="--b:{i}" x="{labelW}" y="{y+4}" width="{bw:.1f}" height="24" rx="2" fill="{fill}" stroke="#1C1B1A"/>'
                   f'<text class="pop" style="--b:{i}" x="{labelW+bw+10:.1f}" y="{y+21}" font-size="15" fill="#1C1B1A" font-family="Anton, sans-serif">{c.get("prefix","")}{v:g}{c.get("suffix","")}</text>')
    return f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="Bar chart" class="anim">{"".join(out)}</svg>'

for i, c in enumerate(CASES):
    prev_c, next_c = CASES[i - 1], CASES[(i + 1) % len(CASES)]
    meta = "".join(f"<div><dt>{k}</dt><dd>{v}</dd></div>" for k, v in c["meta"])
    hero = f"""  <div class="progress" aria-hidden="true"></div>
  <div class="wrap">
    <a class="back fade-in" style="--delay:.1s" href="/work.html"><span>←</span> All projects</a>
    <p class="eyebrow fade-in" style="--delay:.2s;margin-top:28px;color:var(--ink)">{c["eyebrow"]}</p>
    <h1><span class="line"><span style="--i:0">{c["title"].replace('class="script"', 'class="script" style="--i:0"')}</span></span></h1>
    <p class="lead fade-in" style="--delay:.7s">{c["lead"]}</p>
    <dl class="meta fade-in" style="--delay:.9s">{meta}</dl>
  </div>
"""
    steps = "".join(f"<li><span>{s}</span></li>" for s in c["steps"])
    kpis = "".join(f'<div class="kpi"><b>{a}</b><span>{b}</span></div>' for a, b in c["kpis"])
    impact = "".join(f"<li>{s}</li>" for s in c["impact"])
    body = f"""<div class="case-body">
  <div class="wrap">
    <section class="case-section">
      <h2 class="reveal"><i>01</i>Problem</h2>
      <div class="reveal" style="--d:1"><p class="big">{c["problem"]}</p></div>
    </section>
    <section class="case-section">
      <h2 class="reveal"><i>02</i>Approach</h2>
      <ol class="steps" data-stagger>{steps}</ol>
    </section>
    <section class="case-section">
      <h2 class="reveal"><i>03</i>From the code</h2>
      <div class="reveal" style="--d:1">
        <div class="code-head"><span class="dots"><i></i><i></i><i></i></span><span>{c["file"]}</span></div>
        <pre class="code"><code>{c["code"]}</code></pre>
      </div>
    </section>
    <section class="case-section">
      <h2 class="reveal"><i>04</i>Business impact</h2>
      <div>
        <div class="kpis" data-stagger>{kpis}</div>
        <figure class="chart-box reveal">{bar_chart(c["chart"])}<figcaption>{c["chart"]["caption"]}</figcaption></figure>
        <ul class="impact-list reveal">{impact}</ul>
        <div class="case-links reveal">
          <a class="pill pill--blush" href="{c["repo"]}" target="_blank" rel="noopener">View on GitHub <span class="arrow">↗</span></a>
          <a class="pill" href="/contact.html">Discuss this project <span class="arrow">→</span></a>
        </div>
      </div>
    </section>
  </div>
</div>

<nav class="next" aria-label="More projects">
  <a href="/work/{prev_c["slug"]}.html"><small>← Previous</small><strong>{prev_c["plain"]}</strong></a>
  <a href="/work/{next_c["slug"]}.html"><small>Next →</small><strong>{next_c["plain"]}</strong></a>
</nav>"""
    page(f"work/{c['slug']}.html", f"{c['plain']} · Anishka Sinha", c["lead"], "Projects", body,
         hero_class="case-hero", hero_inner=hero)
