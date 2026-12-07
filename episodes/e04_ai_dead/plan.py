# Plan kadrova za e04 (AI Is Officially DEAD!). Stil e02 v2: prave fotografije, isečci članaka, grafikoni sa pravim cenama.
# Pokretanje: EP_IMG=e04 py -3.12 tools/build_doc.py episodes/e04_ai_dead 1.04
import json, os, datetime as dt
os.environ.setdefault("EP_IMG", "e04")
from planlib import *

_D = os.path.join(os.path.dirname(__file__), "..", "..", "public", "img", "e04")


def _yq(name, every=1):
    r = json.load(open(os.path.join(_D, name)))["chart"]["result"][0]
    ts, c = r["timestamp"], r["indicators"]["quote"][0]["close"]
    pts = [(dt.datetime.fromtimestamp(t, dt.timezone.utc).date(), v) for t, v in zip(ts, c) if v]
    pts = pts[::every] + ([pts[-1]] if (len(pts) - 1) % every else [])
    return [p[0] for p in pts], [round(p[1], 2) for p in pts]


def _ix(dates, y, m, d):
    t = dt.date(y, m, d); return min(range(len(dates)), key=lambda i: abs((dates[i] - t).days))


OD, OV = _yq("yq_ORCL.json", 2)          # Oracle, 12 meseci
NDD, NDV = _yq("yq_NVDA.json", 2)        # Nvidia, 12 meseci
QD, QV = _yq("yq_IXIC.json", 2)          # Nasdaq Composite, 12 meseci
CD, CV = _yq("yq_CSCO2000.json")         # Cisco 2000-2002, nedeljno
OXT = [(_ix(OD, 2026, 1, 2), "JAN"), (_ix(OD, 2026, 4, 1), "APR"), (_ix(OD, 2026, 7, 1), "JUL"), (_ix(OD, 2026, 10, 1), "OCT"), (len(OD) - 1, "DEC 4")]
NXT = [(_ix(NDD, 2026, 1, 2), "JAN"), (_ix(NDD, 2026, 4, 1), "APR"), (_ix(NDD, 2026, 7, 1), "JUL"), (_ix(NDD, 2026, 10, 1), "OCT"), (len(NDD) - 1, "DEC 4")]
QXT = [(_ix(QD, 2026, 1, 2), "JAN"), (_ix(QD, 2026, 4, 1), "APR"), (_ix(QD, 2026, 7, 1), "JUL"), (_ix(QD, 2026, 10, 1), "OCT"), (len(QD) - 1, "DEC 4")]
CXT = [(_ix(CD, 2000, 3, 27), "MAR 2000"), (_ix(CD, 2001, 1, 1), "2001"), (_ix(CD, 2002, 1, 1), "2002"), (len(CD) - 1, "END 2002")]
YF = "Daily close · Yahoo Finance"

PLAN = [
    # 0 HOOK
    [P(None, "alt1.jpg", lines=["AI IS", R("OFFICIALLY DEAD")], size=120, label="SAM ALTMAN, OPENAI", credit="Photo: Wikimedia Commons, CC BY 2.0", pos="50% 30%"),
     P("For three years", "dc1.jpg", lines=[L("3 YEARS"), L("THE BIGGEST", "biggest"), L("MONEY MACHINE", "money", "green")], label="AI DATA CENTER"),
     P("But last week", "open_nasdaq.jpg", lines=[L("LAST WEEK"), L("IT STOPPED", "stopped", "red")], label="NASDAQ, NEW YORK", move="out")],
    # 1
    [P(None, "openai.jpg", lines=[L("OPENAI"), L("$50 BILLION", "fifty", "green"), L("A YEAR", "year", "muted")], label="OPENAI HQ · SAN FRANCISCO"),
     SN("According to The Wall", "s_wsj1", "almost twenty", "target.", bg="openai.jpg", site="cnbc.com", page="Citing The Wall Street Journal · Dec 4, 2026"),
     ST("Worse", 0, "GROWTH SINCE SEPTEMBER", "The Wall Street Journal · Dec 3, 2026", suffix="%", color="red", bg="openai_w.jpg")],
    # 2
    [CHART(None, NDV, NXT, title="NVIDIA STOCK", sub="Last 12 months · " + YF, drawCue="eight percent.", min=100, max=220, step=40, tick="usd"),
     P("The Nasdaq dropped", "tsq1.jpg", lines=[L("NASDAQ"), L("-2.4%", "two", "red")], label="NASDAQ MARKETSITE, TIMES SQUARE"),
     P("Oracle crashed", "oracle_hq.jpg", lines=[L("ORACLE"), L("LOWEST POINT", "lowest", "red"), L("OF THE YEAR", "year.", "muted")], label="ORACLE CAMPUS · AUSTIN, TEXAS"),
     P("Why Oracle", "ellison.png", "right", "LARRY ELLISON", "Co-founder, Oracle · " + WC, lines=[L("WHY"), L("ORACLE?", "Oracle?", "red"), L("$300B", "three", "green"), L("OPENAI CONTRACT", "contract.", "muted")])],
    # 3
    [P(None, "nyse.jpg", lines=[L("IS THE AI BOOM"), L("REALLY DEAD?", "dead?", "red")], label="NEW YORK STOCK EXCHANGE"),
     P("Or is this exactly", "dotcom.png", lines=[L("OR IS THIS"), L("THE YEAR 2000", "before", "green"), L("ALL OVER AGAIN?", "world?", "muted")], label="NASDAQ COMPOSITE, 1995–2002", contain=True),
     P("Let's find out", "alt2.jpg", lines=[L("LET'S"), L("FIND OUT", "find", "green")], label="SAM ALTMAN · TED", credit="Photo: Wikimedia Commons, CC BY 2.0")],
    # 4 CH1
    [CH("CHAPTER 1", "THE MONEY MACHINE", "dcm1.jpg"),
     P("In November twenty", "anthropic.jpg", lines=[L("NOVEMBER 2022"), L("SAN FRANCISCO", "San", "muted"), L("CHATGPT", "ChatGPT.", "green")], label="SAN FRANCISCO"),
     ST("It reached", 100, "MILLION USERS IN ~2 MONTHS", "Faster than any app before it", suffix="M", color="green", bg="openai_w.jpg")],
    # 5
    [ST(None, 1.2, "BILLION PEOPLE EVERY WEEK", "OpenAI · December 2026", suffix="B", decimals=1, color="green", bg="openai.jpg"),
     P("But users were never", "ws1.jpg", lines=[L("THE REAL STORY:"), L("THE MONEY", "money.", "green")], label="WALL STREET, NEW YORK")],
    # 6
    [P(None, "jhc4.jpg", "left", "JENSEN HUANG", "CEO, Nvidia · " + WC, lines=[L("NVIDIA"), L("ONE OF THE MOST", "most"), L("VALUABLE EVER", "history.", "green")]),
     P("OpenAI itself", "altman.jpg", "right", "SAM ALTMAN", "CEO, OpenAI · " + WC, lines=[L("VALUATION:"), L("$1 TRILLION+", "trillion", "green"), L("ZERO PROFIT", "profit.", "red")])],
    # 7
    [P(None, "srv3.jpg", lines=[L("OPENAI"), L("WENT SHOPPING", "shopping.", "green")], label="AI DATA CENTER"),
     SN("According to the Financial", "s_trillion", "one trillion", "power.", bg="dc1.jpg", site="pymnts.com", page="Citing the Financial Times · Oct 7, 2025"),
     P("Oracle alone", "oracle_hq.jpg", lines=[L("ORACLE ALONE"), L("$300 BILLION", "three", "red")], label="ORACLE CAMPUS · AUSTIN, TEXAS")],
    # 8
    [COL(None, CI("trump.jpg", "President,", label="THE PRESIDENT"), CI("altman2.jpg", "Altman", label="SAM ALTMAN"),
         CI("ellison.png", "Ellison,", label="LARRY ELLISON"), CI("son.jpg", "Masayoshi", label="MASAYOSHI SON"), title="THE WHITE HOUSE · JAN 21, 2025"),
     SN("They announced Stargate", "s_stargate", "five hundred", "America.", bg="white_house.jpg", site="openai.com", page="Announcing The Stargate Project · Jan 21, 2025")],
    # 9
    [P(None, "nvidia_hq.jpg", lines=[L("THE STRANGE"), L("PART", "part.", "red")], label="NVIDIA HQ · SANTA CLARA"),
     BOARD("Nvidia agreed", [BI("nvidia_hq.jpg", "NVIDIA", "Nvidia"), BI("openai.jpg", "OPENAI", "OpenAI."), BI("dc1.jpg", "DATA CENTERS", "build"),
                             BI("gpu_card.png", "NVIDIA CHIPS", "filled")],
           [LINK(0, 1, "invest", "$100B"), LINK(1, 2, "build", "builds"), LINK(2, 3, "filled", "buys"), LINK(3, 0, "chips.", "back to Nvidia")], title="FOLLOW THE MONEY")],
    # 10
    [K(None, L("IT'S A"), L("CIRCLE", "circle.", "red"), bg="srv3.jpg", sub="Critics of the AI deals"),
     K("The same dollars", L("THE SAME DOLLARS"), L("= \"GROWTH\"", "growth.", "red"), bg="srv4.jpg"),
     TALK("One analyst", CARD("Gil Luria", "ws3.jpg", "Gil", "no position", "OpenAI is in no position to make any of these commitments.", kicker="Analyst, D.A. Davidson", c="red", hl=["position"], plain=True))],
    # 11
    [P(None, "alt2.jpg", lines=[L("EVEN"), L("SAM ALTMAN", "Altman", "green"), L("SAW IT", "saw", "muted")], label="SAM ALTMAN · TED", credit="Photo: Wikimedia Commons, CC BY 2.0"),
     SN("In August", "s_altman", "investors as", "AI.", bg="alt1.jpg", site="cnbc.com", page="Aug 18, 2025"),
     SN("That same month", "s_mit", "ninety-five", "return.", bg="mitb1.jpg", site="fortune.com", page="Aug 18, 2025")],
    # 12
    [P(None, "srv2.jpg", lines=[L("THE CIRCLE"), L("KEEPS SPINNING", "spinning,"), L("EVERYBODY WINS", "wins.", "green")], label="AI SERVERS"),
     K("But every circle", L("SOMEONE HAS"), L("TO PAY", "pays.", "red"), bg="ws2.jpg"),
     P("That someone", "altman.jpg", "right", "SAM ALTMAN", "CEO, OpenAI · " + WC, lines=[L("THAT SOMEONE:"), L("OPENAI", "OpenAI.", "red"), L("STOPS GROWING?", "growing?", "muted")])],
    # 13 CH2
    [CH("CHAPTER 2", "THE CRACK", "openai.jpg"),
     P("On the evening", "ws2.jpg", lines=[L("DECEMBER 3"), L("THE REPORT", "report"), L("NOBODY WANTED", "nobody", "red")], label="WALL STREET, NEW YORK"),
     K("OpenAI's revenue", L("OPENAI'S REVENUE"), L("STOPPED GROWING", "stopped", "red"), bg="openai.jpg")],
    # 14
    [ST(None, 50, "SEPTEMBER · ANNUALIZED", "OpenAI revenue run rate", prefix="$", suffix="B", color="white", bg="openai_w.jpg"),
     ST("Two months later", 50, "NOVEMBER · STILL", "The Wall Street Journal · Dec 3, 2026", prefix="$", suffix="B", color="red", bg="openai.jpg"),
     SN("OpenAI's own plan", "s_wsj2", "own plan", "higher.", bg="openai_w.jpg", site="cnbc.com", page="Citing The Wall Street Journal · Dec 4, 2026")],
    # 15
    [SN(None, "s_gpt62", "newest model", "two.", bg="openai.jpg", site="cnbc.com", page="Dec 4, 2026"),
     P("This time", "chatgpt_pg.png", lines=[L("NEW MODEL"), L("NO NEW", "didn't", "red"), L("CUSTOMERS", "customers", "red")], contain=True, textTop=560)],
    # 16
    [ST(None, 20, "NEW FUNDRAISING GOAL", "Down from $30B · Financial Times", prefix="$", suffix="B", color="red", bg="alt3.jpg"),
     SN("Even that round", "s_fund", "hard", "fill.", bg="alt1.jpg", site="thenextweb.com", page="Citing the Financial Times · Dec 1, 2026")],
    # 17
    [P(None, "srv3.jpg", lines=[L("THE BILLS"), L("KEEP COMING", "coming.", "red")], label="AI DATA CENTER"),
     ST("Bloomberg has reported", 45, "COULD BURN THIS YEAR", "As reported by Bloomberg", prefix="$", suffix="B", color="red", bg="srv4.jpg"),
     PAN("A company bringing", [("openai.jpg", "IN: ~$50B A YEAR", "bringing", None, "green"), ("srv4.jpg", "BURNING TENS OF BILLIONS", "burning", None, "red"),
                                ("dcm1.jpg", "PROMISED: $1 TRILLION", "trillion", None, "red")])],
    # 18
    [K(None, L("OPENAI'S"), L("PROBLEM?", "problem.", "muted"), bg="openai.jpg"),
     BOARD("But OpenAI is not alone", [BI("openai.jpg", "OPENAI", "OpenAI"), BI("nvidia_hq.jpg", "NVIDIA", "alone"), BI("oracle_hq.jpg", "ORACLE", "alone"),
                                       BI("microsoft.jpg", "MICROSOFT", "circle.")],
           [LINK(0, 1, "alone"), LINK(0, 2, "alone"), LINK(0, 3, "circle.")], title="NOT ALONE")],
    # 19 CH3
    [CH("CHAPTER 3", "THE DOMINOES", "ws3.jpg"),
     SN("On Friday morning", "s_bs", "selling", "started.", bg="tsq2.jpg", site="business-standard.com", page="Bloomberg · Dec 4, 2026"),
     ST("Nvidia fell", 7.7, "NVIDIA IN ONE DAY", "Dec 4, 2026 · one of its worst days of the year", prefix="-", suffix="%", decimals=1, color="red", bg="nvidia_hq.jpg"),
     P("That same day", "nvidia_w.jpg", lines=[L("QUARTERLY FILING:"), L("LATE?", "miss", "red")], label="NVIDIA HQ · SANTA CLARA")],
    # 20
    [CHART(None, QV, QXT, title="NASDAQ COMPOSITE", sub="Last 12 months · " + YF, drawCue="percent.", min=16000, max=28000, step=4000, tick="k"),
     ST("CoreWeave", 12, "COREWEAVE IN ONE DAY", "Rents out AI chips · Dec 4, 2026", prefix="-", suffix="%", color="red", bg="cw1.jpg")],
    # 21
    [P(None, "oracle.jpg", lines=[L("EVERYONE WAS"), L("WATCHING ORACLE", "Oracle.", "red")], label="ORACLE · REDWOOD CITY"),
     CHART("Its shares fell", OV, OXT, title="ORACLE STOCK", sub="Last 12 months · " + YF, drawCue="sharply,", min=80, max=360, step=70, tick="usd"),
     SN("Since January", "s_burry2", "almost half", "value.", bg="oracle_hq.jpg", site="247wallst.com", page="Dec 4, 2026")],
    # 22
    [P(None, "ellison.png", "left", "LARRY ELLISON", "Co-founder, Oracle · " + WC, lines=[L("ORACLE"), L("BORROWED", "borrowed", "red"), L("FOR OPENAI", "OpenAI.", "muted")]),
     ST("Its debt", 169, "ORACLE DEBT", "As of Aug 31, 2026 · more than doubled", prefix="$", suffix="B", color="red", bg="oracle_hq.jpg"),
     K("The cost of insuring", L("DEFAULT INSURANCE"), L("RECORD HIGH", "record.", "red"), bg="ws3.jpg", sub="Oracle credit default swaps")],
    # 23
    [K(None, L("A NAME THAT MAKES"), L("WALL STREET", "Street"), L("NERVOUS", "nervous.", "red"), bg="ws1.jpg"),
     TALK("Michael Burry", CARD("Michael Burry", "ws2.jpg", "Michael", "predicted", "Predicted the 2008 housing crash.", kicker="The Big Short", c="red", hl=["2008"], plain=True))],
    # 24
    [SN(None, "s_burry", "icon", "fraud.", bg="oracle.jpg", site="tikr.com", page="Quoting Michael Burry on X"),
     K("He was clear", L("NOT FRAUD."), L("THE MONEY.", "money.", "red"), bg="oracle_hq.jpg", sub="Burry: \"Oracle is not committing fraud.\"")],
    # 25
    [P(None, "ebbers.jpg", "left", "BERNARD EBBERS", "CEO of WorldCom · " + WC, lines=[L("WORLDCOM"), L("COLLAPSED", "collapsed", "red"), L("2002", "two", "muted")]),
     K("Oracle isn't the only", L("NOT THE ONLY ONE"), L("BORROWING", "borrowing", "red"), bg="ws2.jpg"),
     ST("According to Reuters", 220, "IN BONDS · ONE YEAR", "Reuters · Sept 2026", prefix="$", suffix="B", color="red", bg="dcm1.jpg"),
     GR("Alphabet", [("lg_google.png", "ALPHABET", None, "Alphabet,"), ("lg_amazon.png", "AMAZON", None, "Amazon,"), ("lg_microsoft.png", "MICROSOFT", None, "Microsoft,"),
                     ("lg_oracle.png", "ORACLE", None, "Oracle.")], title="ALL OF IT FOR DATA CENTERS")],
    # 26
    [P(None, "bond.jpg", lines=[L("WHO HOLDS"), L("THE DEBT?", "debt", "red")], label="A BOND, 1622 · " + WC, contain=True),
     LST("Bonds like these", [("Pension funds", "pension", "dot"), ("Insurance companies", "insurance", "dot"), ("Retirement accounts", "retirement", "dot")],
         title="NOT JUST BILLIONAIRES", img="pension.jpg")],
    # 27
    [LST(None, [("Huge debt", "debt,", "x"), ("Endless hype", "hype,", "x"), ("A few giants holding up the market", "giant", "x")], title="SOUND FAMILIAR?", img="ws1.jpg"),
     P("If this sounds familiar", "dotcom.png", lines=[L("WE'VE SEEN"), L("THIS BEFORE", "before.", "red")], label="NASDAQ, DOT-COM BUBBLE", contain=True)],
    # 28 CH4
    [CH("CHAPTER 4", "THE GHOST OF 2000", "csco1.jpg"),
     P("The internet was going", "csco3.jpg", lines=[L("2000"), L("CISCO", "Cisco,", "green"), L("SUPERSTAR", "superstar.", "muted")], label="CISCO HQ · SAN JOSE"),
     SN("For a few days", "s_cisco", "most valuable", "dollars.", bg="csco1.jpg", site="en.wikipedia.org", page="Cisco")],
    # 29
    [K(None, L("WHAT HAPPENED"), L("NEXT?", "next?", "red"), bg="csco2.jpg"),
     CHART("Two and a half", CV, CXT, title="CISCO STOCK · 2000–2002", sub="Weekly close · Yahoo Finance", drawCue="ninety", min=0, max=90, step=15, tick="usd"),
     ST("It took Cisco", 25, "YEARS TO GET BACK", "Cisco's 2000 peak was finally beaten in Dec 2025", color="white", bg="csco1.jpg")],
    # 30
    [P(None, "pets1.jpg", "right", "PETS.COM SOCK PUPPET", WC, lines=[L("PETS.COM"), L("FEB 2000", "February"), L("WENT PUBLIC", "public", "green")]),
     K("Its sock puppet", L("A SUPER BOWL AD", "Super"), L("STAR", "starred", "green"), bg="pets1.jpg"),
     SN("By November", "s_pets", "November", "gone.", bg="pets1.jpg", site="en.wikipedia.org", page="Pets.com")],
    # 31
    [P(None, "bezos.jpg", "left", "JEFF BEZOS", "Founder, Amazon · " + WC, lines=[L("EVEN AMAZON"), L("WASN'T SAFE", "safe.", "red")]),
     PAN("Its stock fell", [("amazon_w.jpg", "1999: $100+ A SHARE", "fell", None, "green"), ("bezos.jpg", "2001: ~$6 A SHARE", "six.", None, "red")]),
     ST("It lost more", 90, "OF AMAZON'S VALUE · GONE", "Dot-com crash", prefix="-", suffix="%", color="red", bg="amazon_w.jpg")],
    # 32
    [K(None, L("WHAT MOST PEOPLE"), L("FORGET", "forget.", "green"), bg="tsq3.jpg"),
     P("The internet didn't die", "dcm1.jpg", lines=[L("THE INTERNET"), L("DIDN'T DIE", "die.", "green")], label="DATA CENTER"),
     P("The bubble popped", "google.jpg", lines=[L("BUBBLE: POPPED", "popped,", "red"), L("INTERNET: WON", "world.", "green")], label="GOOGLE HQ · MOUNTAIN VIEW")],
    # 33
    [PAN(None, [("dc1.jpg", "RIGHT ABOUT THE TECH", "technology.", None, "green"), ("pets1.jpg", "WRONG ABOUT WHO WINS", "wrong#2", None, "red")]),
     P("So is AI the internet", "srv2.jpg", lines=[L("IS AI"), L("THE INTERNET", "internet"), L("IN 2000?", "two", "red")], label="AI SERVERS"),
     K("To answer that", L("FOLLOW"), L("THE MONEY", "money", "green"), bg="ws1.jpg")],
    # 34 CH5
    [CH("CHAPTER 5", "THE TWIST", "anthropic.jpg"),
     P("Anthropic, the maker", "amodei.jpg", "left", "DARIO AMODEI", "CEO, Anthropic · " + WC, lines=[L("ANTHROPIC"), L("$65B A YEAR", "sixty-five", "green"), L("BY JULY", "July.", "muted")])],
    # 35
    [ST(None, 80, "RUN RATE · OCTOBER", "Anthropic IPO filing", prefix="$", suffix="B+", color="green", bg="anthropic.jpg"),
     SN("Last month", "s_anthipo", "public", "dollars.", bg="anthropic.jpg", site="cnbc.com", page="Dec 4, 2026"),
     K("A run rate is", L("A PROJECTION,"), L("NOT CASH", "money", "muted"), L("BUT THE DIRECTION", "direction", "green"), bg="anthropic.jpg")],
    # 36
    [ST(None, 100, "CHATGPT PAID SUBSCRIPTIONS", "OpenAI briefing · Dec 2, 2026", suffix="M", color="green", bg="openai_w.jpg"),
     K("People are not leaving", L("NOT LEAVING AI"), L("PAYING FOR IT", "paying", "green"), bg="chatgpt_pg.png")],
    # 37
    [P(None, "srv3.jpg", lines=[L("THE TECHNOLOGY"), L("ISN'T DYING", "dying.", "green")], label="AI DATA CENTER"),
     K("Something else", L("THE MONEY"), L("IS CHOOSING", "choosing.", "green"), bg="ws2.jpg"),
     K("On Wall Street", L("DEFLATING,", "deflating,", "muted"), L("NOT BURSTING", "bursting.", "green"), bg="nyse.jpg", sub="Wall Street's new phrase")],
    # 38
    [P(None, "dotcom.png", lines=[L("JUST LIKE"), L("2000", "two", "green")], label="NASDAQ, DOT-COM BUBBLE", contain=True),
     PAN("The technology survived", [("dcm1.jpg", "THE TECH: SURVIVED", "survived,", None, "green"), ("pets1.jpg", "WEAKEST BETS: GONE", "weakest", None, "red")]),
     PAN("The question is", [("amazon_w.jpg", "THE NEXT AMAZON?", "Amazon,", None, "green"), ("pets1.jpg", "THE NEXT PETS.COM?", "Pets", None, "red")]),
     K("The next few weeks", L("THE NEXT"), L("FEW WEEKS", "weeks", "red"), bg="tsq1.jpg")],
    # 39 CH6
    [CH("CHAPTER 6", "WHAT COMES NEXT", "tsq2.jpg"),
     LST("On December ninth", [("Dec 9 · Broadcom results", "ninth,", "num"), ("Mid-December · Oracle results", "reports", "num"), ("December · the Federal Reserve", "results.", "num")],
         title="THREE DATES", img="broadcom.jpg"),
     P("Broadcom builds", "hocktan.png", "right", "HOCK TAN", "CEO, Broadcom · " + WC, lines=[L("CUSTOM AI CHIPS"), L("FOR OPENAI", "OpenAI.", "green"), L("IF IT SLIPS...", "slip,", "red")])],
    # 40
    [P(None, "oracle_hq.jpg", lines=[L("MID-DECEMBER"), L("ORACLE REPORTS", "reports.", "red")], label="ORACLE CAMPUS · AUSTIN, TEXAS"),
     K("Every analyst", L("HOW MUCH DEPENDS ON"), L("OPENAI PAYING?", "paying", "red"), bg="oracle.jpg")],
    # 41
    [P(None, "powell.jpg", "left", "JEROME POWELL", "Chair, Federal Reserve · " + WC, lines=[L("THE FED"), L("MEETS", "meets"), L("THIS MONTH", "month.", "muted")]),
     P("Higher interest rates", "eccles.jpg", lines=[L("HIGHER RATES"), L("= PRICIER DEBT", "expensive.", "red")], label="FEDERAL RESERVE · WASHINGTON")],
    # 42
    [K(None, L("THE BIGGEST TEST"), L("OF ALL", "all.", "red"), bg="tsq3.jpg"),
     P("OpenAI is reportedly", "openai_w.jpg", lines=[L("OPENAI IPO"), L("2027?", "twenty-seven.", "green")], label="OPENAI HQ · SAN FRANCISCO"),
     P("But if its growth", "alt1.jpg", lines=[L("WHO BUYS"), L("AT $1 TRILLION?", "trillion", "red")], label="SAM ALTMAN", credit="Photo: Wikimedia Commons, CC BY 2.0")],
    # 43
    [K(None, L("WHY SHOULD"), L("YOU CARE?", "care,", "red"), bg="ws1.jpg"),
     LST("If you own", [("Index fund", "index", "check"), ("Retirement account", "retirement", "check")], title="THIS MATTERS TO YOU", img="pension.jpg"),
     P("A handful of tech giants", "mag7.png", lines=[L("A HANDFUL OF GIANTS"), L("= THE MARKET", "market.", "red")], label="10 LARGEST COMPANIES BY VALUE · " + WC, contain=True, white=True, textTop=620),
     K("When they fall", L("EVERYONE"), L("FEELS IT", "feels", "red"), bg="nyse.jpg")],
    # 44
    [P(None, "alt1.jpg", lines=[L("IS AI"), L("OFFICIALLY DEAD?", "dead?", "red")], size=120, label="SAM ALTMAN", credit="Photo: Wikimedia Commons, CC BY 2.0"),
     P("Not even close", "dc1.jpg", lines=[L("NOT EVEN"), L("CLOSE", "close,", "green"), L("USED MORE THAN EVER", "ever.", "muted")], label="AI DATA CENTER"),
     K("What may be dying", L("WHAT'S DYING:"), L("\"AI = $1 TRILLION\"", "trillion", "red"), bg="ws2.jpg")],
    # 45
    [P(None, "dotcom.png", lines=[L("2000:"), L("THE INTERNET SURVIVED", "survived", "green")], label="NASDAQ, DOT-COM BUBBLE", contain=True),
     K("The question is", L("WHO SURVIVES"), L("THIS ONE?", "one.", "red"), bg="tsq1.jpg"),
     PAN("Tell me", [("openai.jpg", "OPENAI: THE NEXT AMAZON?", "Amazon,", None, "green"), ("pets1.jpg", "...OR THE NEXT PETS.COM?", "Pets", None, "red")], title="TELL ME IN THE COMMENTS"),
    ],
]


# "što manje AI kartica" (korisnik): kinetic sa pozadinom postaje prava fotografija preko celog ekrana, iste linije na reč.
for _i, _sc in enumerate(PLAN):
    for _j, _sh in enumerate(_sc):
        if _sh["type"] != "kinetic" or not _sh.get("bg"):
            continue
        _new = dict(type="photo", at=_sh["at"], src=_sh["bg"], layout="full", lines=_sh["lines"], size=min(_sh.get("size") or 120, 130),
                    move=["out", "left", "right", "in"][(_i + _j) % 4], label=None, credit=None, textTop=280)
        if _sh.get("sub"):
            _new["lt"] = {"name": _sh["sub"]}
        _sc[_j] = _new
