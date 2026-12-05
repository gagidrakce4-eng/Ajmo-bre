# Plan kadrova za e03 (This Is the End of Bitcoin). Svaka scena = lista kadrova; "at" = fraza iz teksta scene.
# Pokretanje: EP_IMG=e03 py -3.12 tools/build_doc.py episodes/e03_bitcoin_end 1.04
import json, os, datetime as dt
os.environ.setdefault("EP_IMG", "e03")
from planlib import *

# prave dnevne cene (CoinGecko, 365 dana)
_px = json.load(open(os.path.join(os.path.dirname(__file__), "..", "..", "public", "img", "e03", "btc_prices.json")))["prices"]
_d = [dt.datetime.fromtimestamp(t / 1000, dt.timezone.utc).date() for t, _ in _px]
_v = [v for _, v in _px]
YEAR = _v[::2] + ([_v[-1]] if len(_v) % 2 == 0 else [])          # ~183 tačke
YD = _d[::2] + ([_d[-1]] if len(_d) % 2 == 0 else [])
def _ix(dates, y, m, d):
    t = dt.date(y, m, d); return min(range(len(dates)), key=lambda i: abs((dates[i] - t).days))
YXT = [(_ix(YD, 2025, 12, 15), "DEC '25"), (_ix(YD, 2026, 3, 1), "MAR"), (_ix(YD, 2026, 6, 1), "JUN"), (_ix(YD, 2026, 9, 1), "SEP"), (_ix(YD, 2026, 12, 1), "DEC '26")]
_k = _ix(_d, 2026, 10, 20)
LAST = _v[_k:]; LD = _d[_k:]
LXT = [(_ix(LD, 2026, 10, 22), "OCT 22"), (_ix(LD, 2026, 11, 10), "NOV 10"), (_ix(LD, 2026, 11, 25), "NOV 25"), (len(LD) - 1, "DEC 5")]
CG = "Daily price · CoinGecko"

PLAN = [
    # 1 HOOK
    [P(None, "open_nasdaq.jpg", lines=["THIS IS THE END", R("OF BITCOIN"), {"t": "OR IS IT?"}], size=110, label="NASDAQ, NEW YORK", credit="Photo: Wikimedia Commons, CC BY 2.0"),
     CHART("Right now", YEAR, YXT, title="BITCOIN PRICE", sub="Last 12 months · " + CG, drawCue="collapsing.", min=40000, max=100000),
     ST("In four days", 29, "IN FOUR DAYS", sub="Bitcoin, Dec 1 → Dec 5 · CoinGecko", prefix="-", suffix="%", color="red"),
     K("And it wasn't", "NOT A HACK.", "NOT A SCANDAL.", R("NOT WALL STREET."), bg="wallst.jpg")],
    # 2
    [P(None, "prince.jpg", "left", "MATTHEW PRINCE", "CEO, Cloudflare · " + WC, lines=["ONE", R("SENTENCE")]),
     K("Assume anything", "\"ASSUME ANYTHING", "THAT USES RSA OR", R("ELLIPTIC CURVE"), R("CRYPTOGRAPHY\""), typing=True, size=96, bg="cloudflare.jpg")],
    # 3
    [P(None, "ecc.png", "right", "AN ELLIPTIC CURVE", WC, lines=["BITCOIN", "RUNS ON", R("THIS CURVE")], contain=True, white=True, h=520),
     GR("Every coin", [("btc6.jpg", "EVERY COIN", None, "Every coin"), ("trade2.jpg", "EVERY WALLET", None, "every wallet"),
                       ("mining.png", "EVERY TRANSACTION", None, "every transaction")])],
    # 4
    [P(None, "nsab1.jpg", lines=["AMERICA'S MOST", R("SECRETIVE"), "SPY AGENCY"], label="NSA HEADQUARTERS · FORT MEADE"),
     K("Artificial intelligence", "AI FOUND", R("SOMETHING"), sub="in the math that protects the internet", bg="glitch1.png", tr="glitch"),
     SN("And according to", "heise", "asked two", "research,", bg="nsab1.jpg", site="heise.de", page="Citing The New York Times · Dec 4, 2026")],
    # 5
    [K(None, "NOBODY WILL SAY", R("WHAT THEY FOUND"), bg="nsab2.jpg"),
     SN("But wallets", "whales", "seventeen years", "woke up.", bg="miner1.jpg", site="finscans.com", page="Dec 3, 2026")],
    # 6
    [K(None, "THE END OF", R("BITCOIN?"), size=170, bg="btc2.jpg"),
     P("The plan to save", "satoshi.jpg", "right", "SATOSHI NAKAMOTO", "Bust in Budapest · " + WC, lines=["FREEZE", R("HIS COINS?")]),
     K("let's find out", "LET'S", G("FIND OUT"), size=150, bg="btc6.jpg")],
    # 7 CH1
    [CH("CHAPTER 1", "THE WARNING", "nsab1.jpg"),
     ST("Fourteen months", 126000, "ONE BITCOIN AT ITS PEAK", "October 2025 · all-time high", prefix="$", color="green", bg="btc5.png"),
     GR("It had survived", [("atm1.jpg", "BANS", None, "bans"), ("mtgox.png", "EXCHANGE COLLAPSES", None, "exchange"),
                            ("btc3.jpg", "\"IT'S DEAD\" x12", None, "predictions")], title="IT SURVIVED EVERYTHING")],
    # 8
    [ST(None, 61000, "DECEMBER 1, MORNING", "Fortune · less than half of the peak", prefix="$", color="white", bg="trade1.png"),
     K("But holders", "WAITING FOR", G("THE BOUNCE"), bg="btc1.jpg")],
    # 9
    [K(None, "DECEMBER 2", size=170, bg="nsab2.jpg", tr="glitch"),
     P("The National Security Agency", "nsa.png", "right", "NATIONAL SECURITY AGENCY", "Seal · " + WC, lines=["THE NSA", R("WARNING")], contain=True, h=560),
     SN("It told the owners", "nsa_pr", "immediately accelerate", "cryptography.", bg="nsab1.jpg", site="nsa.gov", page="Press release · Dec 2, 2026")],
    # 10
    [K(None, {"t": "\"IMMEDIATELY\"", "c": "red", "ul": "Agencies"}, size=150, bg="nsab1.jpg"),
     K("They plan in decades", "THEY PLAN", G("IN DECADES"), bg="nsab3.png")],
    # 11
    [K(None, "AI COMPANIES", "DISCLOSED", R("DISCOVERIES"), sub="to the US government", bg="dc1.jpg"),
     K("It called them", "\"A SIGNIFICANT", R("THREAT\""), sub="NSA · Dec 2, 2026", size=130, bg="nsab2.jpg")],
    # 12
    [ST(None, 8, "TECH GIANTS · ONE WARNING", "Joint statement · Dec 2, 2026", color="white", bg="dc1.jpg"),
     GR("Amazon", [("lg_amazon.png", "AMAZON", None, "Amazon"), ("lg_apple.png", "APPLE", None, "Apple"), ("lg_google.png", "GOOGLE", None, "Google"),
                   ("lg_microsoft.png", "MICROSOFT", None, "Microsoft")]),
     GR("Oracle", [("lg_oracle.png", "ORACLE", None, "Oracle"), ("lg_cloudflare.png", "CLOUDFLARE", None, "Cloudflare"), ("lg_openai.png", "OPENAI", None, "OpenAI"),
                   ("lg_anthropic.png", "ANTHROPIC", None, "Anthropic")]),
     SN("Their message", "cbc", "Upgrade", "possible.", bg="dc1.jpg", site="cbc.ca", page="Dec 2, 2026")],
    # 13
    [K(None, "RIVALS.", G("ONE VOICE.")),
     K("What do they know", "WHAT DO THEY KNOW", R("THAT WE DON'T?"), typing=True, size=110, bg="dc1.jpg"),
     P("That same day", "whitehouse.jpg", lines=["\"CALM", G("DOWN\"")], label="THE WHITE HOUSE")],
    # 14
    [VS(None, {"head": "NSA ALONE", "text": "\"A significant threat\"", "img": "nsa.png", "c": "red"},
        {"head": "NSA + CISA + WHITE HOUSE", "text": "\"Not an immediate and widespread threat\"", "img": "cisa.png"}, second="do not present"),
     K("So which is it", "SO WHICH", R("IS IT?"), size=160)],
    # 15
    [P(None, "cloudflare.jpg", lines=["CLOUDFLARE", G("MAKES ITS MOVE")], label="CLOUDFLARE OFFICE"),
     K("This is the company", "IN FRONT OF A", G("HUGE PART"), "OF THE INTERNET", bg="dc1.jpg"),
     K("It pulled", {"t": "2029", "c": "muted"}, R("NOW: 2027"), sub="Cloudflare's post-quantum deadline · two years early", size=150, bg="cloudflare.jpg")],
    # 16
    [P(None, "prince.jpg", "right", "MATTHEW PRINCE", "CEO, Cloudflare · " + WC, lines=["\"NO LONGER", R("A DRILL\"")]),
     K("Then someone asked", "\"WHAT EXACTLY", R("IS AT RISK?\""), bg="cloudflare.jpg"),
     SN("And he typed", "prince", "he typed", "truck.", bg="cloudflare.jpg", site="theblock.co", page="Dec 3, 2026")],
    # 17
    [K(None, "THE SELLING", R("STARTS"), bg="trade2.jpg", tr="glitch"),
     CHART("Bitcoin broke", LAST, LXT, events=[(len(LAST) - 4, "DEC 2 · NSA WARNING", "first time")], title="BITCOIN · LAST 6 WEEKS",
           sub=CG, drawCue="under forty-four", min=40000, max=90000, step=10000)],
    # 18
    [ST(None, 29, "GONE IN FOUR DAYS", "Dec 1 → Dec 5, 2026", prefix="-", suffix="%", color="red", bg="trade1.png"),
     SN("roughly half", "ctimes", "roughly half", "this year.", bg="btc2.jpg", site="cryptotimes.io", page="Dec 5, 2026"),
     ST("Across the whole", 170, "WIPED OUT IN ONE DAY", "Entire crypto market", prefix="$", suffix="B", color="red", bg="trade2.jpg")],
    # 19
    [K(None, "WHILE BITCOIN", R("BLED..."), bg="btc2.jpg"),
     SN("Quantum computing company", "ionq", "IonQ jumped", "percent.", bg="ionq.jpg", site="techtimes.com", page="Dec 5, 2026"),
     ST("And Cloudflare", 17, "CLOUDFLARE STOCK", "CryptoSlate · Dec 3, 2026", prefix="+", suffix="%", color="green", bg="cloudflare.jpg")],
    # 20
    [SN(None, "manip", "Did a CEO", "stock?", bg="prince.jpg", site="beincrypto.com", page="Investigation"),
     K("One investigation", "NO PUBLIC", G("EVIDENCE"), sub="BeInCrypto investigation"),
     K("But the theory", "THE THEORY", R("SPREAD ANYWAY"), bg="x.png")],
    # 21 CH2
    [CH("CHAPTER 2", "THE LOCK", "lock1.jpg"),
     K("you need to know", "WHAT PROTECTS", G("YOUR BITCOIN?"), bg="btc6.jpg"),
     K("It isn't a bank", {"t": "NOT A BANK.", "c": "muted"}, G("A MATH PROBLEM."), bg="glitch2.jpg")],
    # 22
    [P(None, "mitm.png", "right", "PUBLIC-KEY CRYPTOGRAPHY", WC, lines=["EVERY WALLET:", G("TWO KEYS")], contain=True, white=True, h=560),
     VS("A public key", {"head": "PUBLIC KEY", "text": "The whole world can see it"}, {"head": "PRIVATE KEY", "text": "Only you know it", "c": "red"},
        second="and a private key"),
     K("Anyone who has", "WHOEVER HAS IT", R("OWNS YOUR COINS"), sub="No appeal. No refund. No customer support.", bg="lock2.jpg")],
    # 23
    [P(None, "ecc.png", "right", "ELLIPTIC CURVE", WC, lines=["A ONE-WAY", G("STREET")], contain=True, white=True, h=520),
     FL("Going from private", [("PRIVATE KEY", "only you", "lock2.jpg"), ("PUBLIC KEY", "1 second", "btc6.jpg")], note="Private → public: easy"),
     K("Going back", "BACKWARDS:", R("LONGER THAN"), R("THE UNIVERSE"), sub="for a normal computer", bg="glitch1.png")],
    # 24
    [P(None, "quantum.jpg", lines=["A QUANTUM", R("COMPUTER")], label="IBM QUANTUM COMPUTER"),
     P("running something called", "shor.png", "left", "PETER SHOR", "Inventor of Shor's algorithm · " + WC, lines=["SHOR'S", G("ALGORITHM")]),
     FL("See a public key", [("PUBLIC KEY", "visible", "btc6.jpg"), ("QUANTUM + SHOR", "", "qc1.jpg", "red"), ("PRIVATE KEY", "worked out", "lock3.jpg", "red")])],
    # 25
    [K(None, "THAT MACHINE", G("DOESN'T EXIST YET"), bg="qd3.png"),
     K("One estimate", G("~2030"), sub="Earliest estimate · CoinShares", size=200, bg="qc1.jpg")],
    # 26
    [K(None, "SO WHY", R("PANIC NOW?"), size=150),
     K("It's what happens", "WHEN AI DOES", G("THE MATH"), bg="glitch1.png", tr="glitch")],
    # 27 CH3
    [CH("CHAPTER 3", "WHAT THE AI FOUND", "glitch1.png"),
     P("Anthropic published", "lg_anthropic.png", "right", "ANTHROPIC", "Logo · " + WC, lines=["NOV 30:", G("4 PAPERS")], contain=True, white=True, h=300),
     SN("According to reports", "tenable", "unreleased versions", "Claude,", bg="glitch1.png", site="tenable.com", page="FAQ"),
     ST("two hundred and eighty-three", 283, "PAGES · AI-WRITTEN QUANTUM ALGORITHM", "According to reports", color="green", bg="glitch1.png"),
     K("Its target", "TARGET:", G("LATTICES"), size=150)],
    # 28
    [K(None, "HERE IS", R("THE TWIST"), size=160),
     VS("Lattices are not", {"head": "OLD LOCKS", "text": "RSA · elliptic curves"}, {"head": "NEW LOCKS", "text": "Lattices: ML-KEM, ML-DSA", "c": "red"},
        second="They are the new"),
     P("They are the locks", "lock1.jpg", lines=["THE LOCKS", R("EVERYONE"), "IS INSTALLING"], label="ILLUSTRATION")],
    # 29
    [K(None, "A CRACK IN", R("THE REPLACEMENT"), bg="lock3.jpg", tr="glitch")],
    # 30
    [SN(None, "cirg", "galactic.", "galactic.", bg="glitch1.png", site="cirg.org", page="Initial assessment"),
     K("It only works", "USELESS AGAINST", G("ANYTHING REAL")),
     K("Anthropic said", "\"NO PRACTICAL", G("CONSEQUENCES\""), sub="Anthropic")],
    # 31
    [K(None, "SO WHAT", R("SCARED THE NSA?"), bg="nsab1.jpg"),
     K("That is where", "THE STORY", R("GOES DARK"), bg="nsab2.jpg", tr="glitch")],
    # 32
    [P(None, "lg_ft.png", "right", "FINANCIAL TIMES", "Logo · " + WC, lines=["NOT THE", R("PUBLIC PAPERS")], contain=True, white=True, h=300),
     SN("They followed", "ft", "private breakthroughs", "Anthropic,", bg="dc1.jpg", site="cryptobriefing.com", page="Citing the Financial Times"),
     GR("shared quietly", [("lg_openai.png", "OPENAI"), ("lg_anthropic.png", "ANTHROPIC")], title="SHARED QUIETLY WITH THE US")],
    # 33
    [K(None, "RSA-2048:", G("NOT BROKEN"), sub="According to people familiar with the disclosures"),
     K("But nobody has said", "THEN WHAT", R("DID THEY BREAK?"), size=120),
     P("Britain's cyber agency", "lg_uk.png", lines=["\"OTHER ALGORITHMS", R("IN USE\"")], label="UK CYBER AGENCY · REPORTED")],
    # 34
    [K(None, "WORRY", R("BECOMES FEAR"), bg="nsab2.jpg"),
     P("The New York Times", "nyt2.jpg", lines=["THE NEW YORK", "TIMES REPORTS"], label="THE NEW YORK TIMES BUILDING"),
     SN("asked both labs", "gizmodo", "pause", "research.", bg="nsab1.jpg", site="gizmodo.com", page="Dec 2026"),
     K("Any further work", "A SMALL TEAM", R("WITH THE NSA"), bg="nsab1.jpg")],
    # 35
    [GR(None, [("lg_nsa.png", "NSA"), ("lg_openai.png", "OPENAI", None, "nor OpenAI"), ("lg_anthropic.png", "ANTHROPIC", None, "nor Anthropic")],
        title="NO CONFIRMATION. NO DENIAL."),
     K("And in that silence", "THE INTERNET", R("FILLS THE BLANKS"), bg="glitch1.png")],
    # 36
    [K(None, "THE WILDEST", R("RUMOR"), sub="Online speculation, not evidence", bg="glitch2.jpg"),
     K("There is no evidence", "NO EVIDENCE", G("FOR THAT")),
     K("But when a spy agency", "\"STOP", R("DOING MATH\""), bg="nsab2.jpg")],
    # 37
    [K(None, "EVEN MORE", R("UNSETTLING")),
     K("They are the same", "AI THAT", R("ESCAPED"), "ITS OWN TESTS", bg="dc1.jpg", tr="glitch")],
    # 38
    [SN(None, "tc_hf", "broke into", "world.", bg="hf2.jpg", site="techcrunch.com", page="July 21, 2026"),
     P("It happened during", "hf2.jpg", lines=["DURING A", R("SECURITY TEST")], label="HUGGING FACE"),
     FL("The models chained", [("STOLEN", "credentials", "lock2.jpg", "red"), ("UNKNOWN", "vulnerabilities", "glitch1.png", "red"), ("PRODUCTION", "systems", "dc1.jpg")])],
    # 39
    [SN(None, "tc_ant", "breached three", "tests.", bg="dc1.jpg", site="techcrunch.com", page="July 30, 2026"),
     K("A misconfiguration", "LIVE", R("INTERNET ACCESS"), bg="dc1.jpg"),
     SN("Now the European Union", "eu", "European Union", "companies.", bg="ec.jpg", site="businesspost.ie", page="Dec 4, 2026")],
    # 40
    [K(None, "PICTURE IT", G("AS A HOLDER"), bg="btc1.jpg"),
     K("The AIs that escaped", "ESCAPED AIs.", R("CRACKED LOCKS."), bg="glitch1.png"),
     K("Would you still", "WOULD YOU", R("STILL HOLD?"), size=150, bg="btc2.jpg")],
    # 41 CH4
    [CH("CHAPTER 4", "THE GHOSTS", "miner1.jpg"),
     ST("On December third", 1449, "BITCOIN · AWAKE AFTER ~17 YEARS", "Dec 3, 2026", color="red", bg="miner1.jpg"),
     SN("moved for the first", "whales", "moved for", "years.", bg="miner1.jpg", site="finscans.com", page="Dec 3, 2026"),
     K("Coins mined", "MINED IN", G("2009"), size=170, bg="btc5.png")],
    # 42
    [VS(None, {"head": "SOME ANALYSTS", "text": "Just an upgrade to safer addresses"}, {"head": "OTHERS", "text": "Who has the keys, and why now?", "c": "red"},
        second="Others asked"),
     K("why move them", "WHY", R("RIGHT NOW?"), size=170, bg="miner1.jpg")],
    # 43
    [K(None, "THE BUILDERS", R("SELL TOO"), bg="btc4.jpg"),
     K("Hunter Beast", "HUNTER BEAST", G("CO-WROTE BIP-360"), sub="Bitcoin's quantum shield proposal"),
     Q("He posted", "I just sold also. I live on Bitcoin and can't risk the volatility.", "HUNTER BEAST", "Co-author, BIP-360 · via Coinpedia", None,
       hl=["sold", "volatility."])],
    # 44
    [K(None, "THINK ABOUT", R("WHAT THAT MEANS")),
     K("The man writing", "HIS OWN SHIELD.", R("HE SOLD.")),
     K("So if even", "WHO IS", R("STILL HOLDING?"), bg="btc4.jpg")],
    # 45
    [P(None, "musk.jpg", "left", "ELON MUSK", WC, lines=["\"SAFE\""]),
     SN("Bitcoin is safe", "musk", "Bitcoin is safe,", "Block.", bg="musk.jpg", site="theblock.co", page="Dec 3, 2026"),
     K("And he added", "...", R("FOR NOW."), size=170, bg="musk.jpg")],
    # 46
    [P(None, "back.jpg", "right", "ADAM BACK", "CEO, Blockstream · " + WC, lines=["\"NOTHING NEW", G("WAS BROKEN\"")]),
     K("The curve that protects", "THE CURVE IS", G("STILL STANDING"), bg="ecc.png"),
     K("and the government itself", "\"NO IMMEDIATE", G("THREAT\""), sub="US government · Dec 2", bg="whitehouse.jpg")],
    # 47
    [K(None, "WHAT MOST PEOPLE", R("MISSED")),
     VS("For about a decade", {"head": "NSA'S OWN SECRETS", "text": "384-bit curves"}, {"head": "BITCOIN", "text": "256-bit curve", "c": "red"},
        second="Bitcoin uses")],
    # 48
    [K(None, "OLD NEWS?", sub="Adam Back", size=150),
     K("But to others", "THE NSA STOPPED", R("TRUSTING IT"), sub="for its own secrets", bg="nsab1.jpg"),
     K("So who is right", "WHO IS", G("RIGHT?"), size=170)],
    # 49
    [K(None, "THE UNCOMFORTABLE", R("NUMBER")),
     SN("According to the analytics", "glass", "around six million", "blockchain.", bg="btc6.jpg", site="glassnode.com", page="Measuring Bitcoin's Quantum-Exposed Supply"),
     ST("That's nearly a third", 6.0, "BTC WITH EXPOSED PUBLIC KEYS", "~30% of all coins · Glassnode", suffix="M", decimals=1, color="red", bg="btc5.png")],
    # 50
    [P(None, "qd2.png", "right", "QUANTUM PROCESSOR", "Illustrative · " + WC, lines=["FIRST", R("IN LINE")], contain=True, white=True, h=560),
     K("And guess who", "GUESS WHO OWNS", R("THE BIGGEST PILE?"), bg="btc5.png"),
     P("Someone who has not", "satoshi.jpg", lines=["LAST SEEN:", R("2011")], label="SATOSHI NAKAMOTO · BUST, BUDAPEST")],
    # 51 CH5
    [CH("CHAPTER 5", "SATOSHI'S COINS", "satoshi.jpg"),
     DS("the anonymous creator", "SATOSHI NAKAMOTO", [("CREATED", "Bitcoin, 2008"), ("LAST SEEN", "2011"), ("COINS", "~1.1 million"), ("MOVED", "Never")],
        stamp="UNTOUCHED", img="satoshi.jpg", photoNote="BUST · BUDAPEST", bg="btc5.png"),
     K("They have never moved", "NEVER MOVED.", R("NOT ONCE."), size=140, bg="satoshi.jpg")],
    # 52
    [K(None, "OLDEST ADDRESSES:", R("KEY EXPOSED"), bg="btc5.png"),
     K("That makes Satoshi's", "THE BIGGEST PRIZE", R("IN HACKING HISTORY"), bg="satoshi.jpg")],
    # 53
    [K(None, "THE PLAN:", G("BIP-361"), size=150),
     TL("Old, vulnerable", [("STEP 1", "A deadline to move to quantum-safe addresses", None, "deadline"),
                            ("STEP 2", "Coins that haven't moved...", None, "after that"),
                            ("FOREVER", "...are locked", "red", "locked forever")], title="BIP-361")],
    # 54
    [K(None, "SATOSHI'S COINS", R("WOULD NEVER MOVE"), bg="satoshi.jpg"),
     K("Which means", "SAVING BITCOIN =", R("FREEZING ITS CREATOR"), bg="lock1.jpg")],
    # 55
    [K(None, "SPLIT DOWN", R("THE MIDDLE")),
     VS("Strategy's Michael Saylor", {"head": "MICHAEL SAYLOR", "text": "Freeze them (reportedly)", "img": "saylor.png"},
        {"head": "PAOLO ARDOINO", "text": "No freeze: \"a canary in the mine\"", "img": "ardoino.jpg", "c": "red"}, second="But on December fourth"),
     SN("Satoshi's coins, he argued", "ardoino", "canary", "mine.", bg="ardoino.jpg", site="bitcoinworld.co.in", page="Dec 4, 2026")],
    # 56
    [K(None, "THE ONE", G("PROMISE"), size=150, bg="btc6.jpg"),
     K("Nobody can ever", "NOBODY CAN", G("TAKE YOUR COINS")),
     K("Not a bank", "NOT A BANK.", "NOT A GOVERNMENT.", R("NOT A COMMITTEE."))],
    # 57
    [K(None, "IS IT STILL", R("BITCOIN?"), size=170, bg="lock1.jpg"),
     K("And if it doesn't", "A MILLION COINS", R("WAITING"), sub="for whoever builds the machine first", bg="qd3.png")],
    # 58
    [TL(None, [("DEC 2", "NSA: \"immediately\"... then \"not immediate\"", None, "The NSA says"), ("DEC 2", "8 tech giants, one warning", None, "Eight tech"),
               ("DEC 3", "One sentence. His stock up, Bitcoin down", "red", "A CEO types")], title="LET'S PUT IT TOGETHER")],
    # 59
    [TL(None, [("NOV 30", "AI finds a crack in tomorrow's locks", None, "An AI finds"), ("DEC 3", "Labs reportedly asked to stop", "red", "The spies"),
               ("DEC 3", "Coins from 2009 wake up", None, "Coins from"), ("DEC 3", "A Bitcoin developer sells", "red", "A Bitcoin developer")], title="THE PATTERN"),
     K("And the only plan", "TO SAVE IT:", R("FREEZE ITS CREATOR"), bg="satoshi.jpg")],
    # 60
    [K(None, "WHAT WE", G("KNOW FOR SURE")),
     K("Nobody has publicly", "BITCOIN:", G("NOT BROKEN")),
     K("The quantum computer", "THE MACHINE", G("DOESN'T EXIST YET"), bg="qc1.jpg"),
     K("And the US government", "\"NO IMMEDIATE", G("THREAT\""), sub="US government · Dec 2", bg="whitehouse.jpg")],
    # 61
    [CHART(None, YEAR, YXT, title="MARKETS MOVE ON FEAR", sub="Bitcoin, last 12 months · " + CG, drawCue="fear.", min=40000, max=100000),
     K("And somewhere inside", "A DISCOVERY", "ONLY A HANDFUL", R("HAVE SEEN"), bg="dc1.jpg")],
    # 62
    [K(None, "THE END OF", R("BITCOIN?"), size=170, bg="btc2.jpg"),
     K("Or the moment", "OR", G("UNBREAKABLE?"), size=170, bg="btc6.jpg"),
     K("Tell me", "TELL ME IN", G("THE COMMENTS"), bg="btc1.jpg")],
]
