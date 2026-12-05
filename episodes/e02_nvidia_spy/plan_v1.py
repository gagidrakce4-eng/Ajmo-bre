# Plan kadrova za e02 (Nvidia / Alice Huang). Svaka scena = lista kadrova; "at" je reč/fraza iz teksta scene
# gde kadar počinje (None = početak scene). Marker na isečku ide od "mark[0]" do kraja "mark[1]".
I = lambda n: f"img/e02/{n}"
WC = "Photo: Wikimedia Commons"
W = ("en.wikipedia.org", "")


def P(at, src, layout="full", label=None, credit=WC, lines=None, **k):
    return dict(type="photo", at=at, src=I(src), layout=layout, label=label, credit=credit if label else None,
                lines=[{"t": l} if isinstance(l, str) else l for l in (lines or [])] or None, **k)


def R(t):  # crvena linija
    return {"t": t, "c": "red"}


def G(t):
    return {"t": t, "c": "green"}


def SN(at, sid, m0, m1, bg=None, site="en.wikipedia.org", page="Jensen Huang scandal", tag=None, **k):
    return dict(type="snap", at=at, id=sid, mark=[m0, m1], bg=I(bg) if bg else None, site=site, page=page, tag=tag, **k)


def K(at, *lines, bg=None, sub=None, size=None, align=None, tag=None):
    return dict(type="kinetic", at=at, lines=[{"t": l} if isinstance(l, str) else l for l in lines], bg=I(bg) if bg else None,
                sub=sub, size=size, align=align, tag=tag)


def ST(at, value, label, sub=None, prefix="", suffix="", decimals=0, color="green", bg=None, over=None, tag=None, size=None):
    return dict(type="stat", at=at, value=value, label=label, sub=sub, prefix=prefix, suffix=suffix, decimals=decimals,
                color=color, bg=I(bg) if bg else None, over=over, tag=tag, size=size)


def Q(at, text, who, role, img, credit=None, hl=None, tag=None, size=None):
    return dict(type="quote", at=at, text=text, who=who, role=role, img=I(img), credit=credit, hl=hl, tag=tag, size=size)


def CH(num, title, bg, pos=None):
    return dict(type="chapter", at=None, num=num, title=title, bg=I(bg), pos=pos)


def GR(at, items, title=None, bg=None, tag=None):
    return dict(type="grid", at=at, title=title, bg=I(bg) if bg else None, tag=tag,
                items=[dict(img=I(i[0]), label=i[1], sub=(i[2] if len(i) > 2 else None), atCue=(i[3] if len(i) > 3 else None)) for i in items])


def TL(at, items, title=None, tag=None):
    return dict(type="timeline", at=at, title=title, tag=tag, items=[dict(d=i[0], t=i[1], c=(i[2] if len(i) > 2 else None), atCue=(i[3] if len(i) > 3 else None)) for i in items])


def FL(at, nodes, title=None, note=None, dashed=None, bg=None, tag=None):
    return dict(type="flow", at=at, title=title, note=note, dashed=dashed or [], bg=I(bg) if bg else None, tag=tag,
                nodes=[dict(t=n[0], sub=n[1], img=I(n[2]) if n[2] else None, c=(n[3] if len(n) > 3 else None)) for n in nodes])


def VS(at, a, b, second=None, tag=None):
    fix = lambda d: {**d, "img": I(d["img"]) if d.get("img") else None}
    return dict(type="versus", at=at, a=fix(a), b=fix(b), secondCue=second, tag=tag)


def DV(at, stamp, stampCue=None, note="ILLUSTRATION · GENERIC DEVICES"):
    return dict(type="devices", at=at, imgs=[I("smartphone.jpg"), I("laptop.jpg")], stamp=stamp, stampCue=stampCue, note=note)


def DS(at, name, rows, stamp=None, kicker="PROOF MODE FILE", photoNote="", bg=None, img="alice.jpg"):
    return dict(type="dossier", at=at, name=name, rows=rows, stamp=stamp, kicker=kicker, photoNote=photoNote, bg=I(bg) if bg else None, img=I(img) if img else None)


TEC = dict(site="techpolicy.press", page="Transcript: Senate Banking hearing, Dec 3")

PLAN = [
    # 0 HOOK
    [P(None, "jhg2.jpg", lines=["DID SHE GET", R("INSIDE HIS PHONE?")], label="JENSEN HUANG · DEC 2, 2026", pos="50% 25%"),
     P("And is China", "shenzhen.jpg", lines=["CHINA'S", R("OWN NVIDIA?")], label="SHENZHEN, CHINA")],
    # 1
    [P(None, "jh2.jpg", "left", "JENSEN HUANG", "CEO, Nvidia · " + WC, lines=["JENSEN", G("HUANG")]),
     P("the company whose chips", "nvidia_hq.jpg", lines=["NVIDIA", {"t": "THE CHIPS BEHIND AI", "c": "muted"}], label="NVIDIA HQ, SANTA CLARA")],
    # 2
    [DS(None, "ALICE HUANG", [["BORN", "1982 · Hunan, China"], ["COMPANY", "Megaspeed (Singapore)"], ["BOUGHT", "Billions in Nvidia hardware"],
                             ["SUSPECTED", "Recruited by China's MSS (reported)"]], stamp="PERSON OF INTEREST", bg="shanghai.jpg"),
     SN("According to The New York", "s_recruited", "suspected she", "State Security.", bg="mss.png", tag="The New York Times · via Wikipedia")],
    # 3
    [SN(None, "s_affair", "The two", "affair.", bg="jensen.jpg"),
     DV("according to a congressional", "UNMONITORED ACCESS", "unmonitored"),
     K("while they held", "SECRET", R("NVIDIA BUSINESS INFO"), bg="nvidia_hq.jpg", sub="According to the House Foreign Affairs Committee")],
    # 4
    [GR(None, [("tencent.jpg", "TENCENT"), ("alibaba.jpg", "ALIBABA"), ("bytedance.jpg", "BYTEDANCE")], title="MOVING AWAY FROM NVIDIA"),
     K("A lot of people", R("COINCIDENCE?"), size=170, bg="shenzhen.jpg")],
    # 5 robot
    [P(None, "beijing.jpg", lines=["NVIDIA'S SECRETS", R("IN BEIJING?")], label="BEIJING, CHINA")],
    # 6 CH1
    [CH("CHAPTER 1", "THE AI EMPIRE", "nvidia_hq.jpg"),
     P("In 1993", "dennys.png", "right", "DENNY'S", "Where Nvidia's founders met", lines=[G("1993"), "A DENNY'S", "IN SAN JOSE"], contain=True, white=True, h=420, textTop=300),
     P("graphics chips", "geforce.png", lines=["GRAPHICS CHIPS", {"t": "FOR VIDEO GAMES", "c": "muted"}], label="NVIDIA GEFORCE")],
    # 7
    [P(None, "h100c2.png", lines=["THOUSANDS OF", "CALCULATIONS", G("AT ONCE")], label="NVIDIA H100"),
     P("When the AI boom", "jhc1.jpg", "left", "JENSEN HUANG", "Computex, Taipei · " + WC, lines=["THE ONLY ONE", G("READY")])],
    # 8
    [P(None, "cuda.jpg", "right", "CUDA", "Nvidia's software platform", lines=["GPUs + CUDA", G("THE ENGINE")], contain=True, h=460),
     GR("Chatbots", [("gb1.jpg", "AI SERVERS", None, "Chatbots"), ("waymo.png", "SELF-DRIVING", None, "self-driving"), ("srv3.jpg", "DATA CENTERS", None, "giant data")]),
     K("Almost all of it", "ALMOST ALL OF IT", G("RUNS ON NVIDIA"), bg="dcm1.jpg")],
    # 9
    [K(None, "ONE OF THE MOST", "VALUABLE COMPANIES", G("IN HISTORY"), bg="nasdaq.jpg"),
     P("And because whoever", "pentagon.jpg", lines=["NATIONAL", R("SECURITY")], label="THE PENTAGON")],
    # 10
    [FL(None, [("USA", "Export controls", "us_flag.png"), ("CHINA", "Most advanced chips banned", "china_flag.png", "red")], title="THE EXPORT BAN", dashed=[0],
        note="Nvidia's most advanced AI chips cannot be sold to China"),
     P("And at the center", "jhg3.jpg", lines=["THE MAN WHO", R("FOUGHT THE BAN")], label="JENSEN HUANG · DEC 2, 2026"),
     SN("who had argued", "s_bannon", "against those", "Jensen Huang.", bg="jhg2.jpg", tag="What his critics called him")],
    # 11 CH2
    [CH("CHAPTER 2", "THE WOMAN", "shanghai.jpg"),
     P("She was born", "hunan.jpg", lines=["BORN 1982", G("HUNAN, CHINA")], label="HUNAN PROVINCE"),
     SN("Reporters describe", "a_network", "formidable networking", "contract.", page="Alice Huang (executive)", bg="shanghai.jpg")],
    # 12
    [P(None, "sgcbd1.jpg", lines=["EARLY 2023", {"t": "A SMALL SINGAPORE COMPANY", "c": "muted"}], label="SINGAPORE"),
     K("They renamed", G("MEGASPEED"), size=180, sub="Megaspeed International Pte. Ltd. · Singapore", bg="sgcbd2.jpg")],
    # 13
    [P(None, "srv4.jpg", lines=["RENTING OUT", G("AI POWER")], label="DATA CENTER (FILE PHOTO)"),
     P("Its biggest customer", "alibaba.jpg", "left", "ALIBABA", "Xixi campus, Hangzhou · " + WC, lines=["BIGGEST", "CUSTOMER:", R("ALIBABA")]),
     SN("And in October", "s_partner", "four days", "Cloud Partner.", bg="nvidia_hq.jpg")],
    # 14
    [SN(None, "s_kang", "Alice was", "Kang Wei,", bg="shanghai.jpg", tag="The Wall Street Journal · via Wikipedia"),
     K("The Journal reported that Kang", "HER HUSBAND", R("ACCEPTED IT?"), sub="According to The Wall Street Journal", bg="shanghai.jpg")],
    # 15
    [SN(None, "s_photo", "the two", "Singapore.", bg="sgcbd1.jpg"),
     TL("In June 2024", [("DEC 2023", "Photographed together, Singapore", None, None), ("JUN 2024", "Seen together again", None, "June"),
                          ("MAY 2025", "Same car, Taipei", "red", "May")], title="SEEN TOGETHER")],
    # 16
    [P(None, "shanghai.jpg", lines=["THE PITCH", {"t": "TO INVESTORS IN SHANGHAI", "c": "muted"}], label="SHANGHAI"),
     SN("they claimed", "s_guarantee", "Jensen Huang", "chips.", bg="jh1.jpg")],
    # 17
    [P(None, "jh1.jpg", "right", "JENSEN HUANG", WC, lines=["\"I NEVER", "BELIEVED SHE", R("WAS A SPY\"")]),
     K("But by then", "ALREADY", R("WATCHING HER"), bg="capn1.jpg")],
    # 18 CH3
    [CH("CHAPTER 3", "THE MONEY", "datacenter.jpg"),
     ST("One hundred and ten", 110, "CONTRACT APPROVALS", "Internal Megaspeed records · Reuters, Dec 1, 2026", color="white", bg="srv4.jpg"),
     ST("Thirteen point", 13.3, "IN NVIDIA HARDWARE DEALS", "Reuters", prefix="$", suffix="B", decimals=1, color="red", bg="gb2.png"),
     SN("in deals for Nvidia", "m_133", "in deals", "China.", page="Megaspeed", bg="gb1.jpg")],
    # 19
    [ST(None, 2.1, "DEPOSIT FROM AN ALIBABA SUBSIDIARY", "For 615 computing systems · Reuters", prefix="$", suffix="B", decimals=1, color="green", bg="alibaba.jpg"),
     SN("a Singapore subsidiary", "m_apex", "a Singapore", "computing systems.", page="Megaspeed", bg="alibaba.jpg"),
     P("Another order", "gb2.png", lines=[G("$1.5B"), "BLACKWELL SYSTEMS"], label="NVIDIA GB200 (BLACKWELL)")],
    # 20
    [K(None, "THE", R("LOOPHOLE"), size=170, bg="dcm2.jpg"),
     P("It can simply rent", "srv3.jpg", lines=["RENT IT.", G("DON'T BUY IT.")], label="DATA CENTER (FILE PHOTO)"),
     FL("The servers sit", [("NVIDIA CHIPS", "Bought legally", "gb1.jpg"), ("DATA CENTER", "Malaysia", "dcm1.jpg"), ("CUSTOMER", "In China, remote", "shenzhen.jpg", "red")],
        dashed=[1], note="The chips never cross the border. Only the computing power does.")],
    # 21
    [P(None, "malay2.jpg", lines=["JOHOR,", G("MALAYSIA")], label="JOHOR BAHRU, MALAYSIA"),
     SN("where a Megaspeed", "s_johor", "a Megaspeed", "Alibaba.", bg="malay2.jpg", tag="The New York Times · via Wikipedia")],
    # 22
    [P(None, "dcm2.jpg", lines=["NOT EVERYTHING", R("STAYED")], label="DATA CENTER (FILE PHOTO)"),
     SN("When an American", "s_boxes", "the Nvidia", "boxes.", bg="srv4.jpg"),
     K("As if it was", "PASSING", R("THROUGH?"), size=150, bg="dcm2.jpg")],
    # 23
    [ST(None, 400, "SERVERS WITH NVIDIA CHIPS IN CHINA", "Tied to Alice Huang's family · The New York Times", prefix="~", color="red", bg="shanghai.jpg"),
     SN("at companies in China", "s_400", "at companies", "family.", bg="shanghai.jpg"),
     P("Some of them had Blackwell", "kush1.jpg", lines=["BLACKWELL", R("IN CHINA")], label="NVIDIA B200 (BLACKWELL)")],
    # 24
    [VS(None, {"head": "REUTERS", "text": "Documents do not show the hardware reaching China"},
        {"head": "MEGASPEED", "text": "\"Not supported by verifiable evidence\"", "c": "red"}, second="and Megaspeed"),
     P("But by now", "capitol.jpg", lines=["WASHINGTON WAS", R("WATCHING HER")], label="U.S. CAPITOL")],
    # 25 CH4
    [CH("CHAPTER 4", "THE SPY", "capn1.jpg"),
     SN("American officials", "s_asset", "had concluded", "intelligence asset.", bg="mss.png", tag="The New York Times · Oct 29, 2026"),
     SN("And surveillance", "s_spyplot", "And surveillance", "Jensen Huang.", bg="jensen.jpg")],
    # 26
    [P(None, "rubio.jpg", "left", "MARCO RUBIO", "Secretary of State · Official portrait", lines=["A CLASSIFIED", R("MEMO")]),
     SN("warned top officials", "s_memo", "warned top", "relationship.", bg="rubio.jpg"),
     P("A few weeks later", "airforceone.jpg", lines=["TO CHINA,", G("WITH THE PRESIDENT")], label="AIR FORCE ONE"),
     SN("Rubio even briefed", "s_af1", "Rubio even", "Air Force One.", bg="airforceone.jpg"),
     P("The White House disputed", "trump.jpg", "right", "PRESIDENT DONALD TRUMP", "Official portrait", lines=["WHITE HOUSE:", R("DISPUTED")])],
    # 27
    [P(None, "mss.png", "right", "MINISTRY OF STATE SECURITY", "China's intelligence agency", lines=["IN CONTACT", R("WITH THE MSS")], contain=True, h=520),
     TL("from the spring", [("SPRING 2025", "Contact with an MSS officer begins", "red", "spring"), ("FALL 2026", "Contact reported until", "red", "fall")], title="ACCORDING TO U.S. INTELLIGENCE"),
     SN("The officials did not", "s_dispute", "did not", "agency.", bg="mss.png")],
    # 28
    [SN(None, "s_kangmss", "was described", "ministry.", bg="mss.png", tag="The New York Times & The Wall Street Journal")],
    # 29
    [K(None, "SOMETHING", R("EVEN BIGGER"), bg="beijing.jpg"),
     SN("For at least two years", "s_campaign", "running a campaign", "into China,", bg="beijing.jpg")],
    # 30
    [SN(None, "s_groundless", "groundless", "smear China.", bg="china_flag.png", tag="China's Ministry of Foreign Affairs"),
     VS("The FBI", {"head": "FBI", "img": "fbi.png", "text": "Intelligence did not show she was an asset"},
        {"head": "CIA", "img": "cia.png", "text": "New evidence may still emerge", "c": "red"}, second="The CIA", tag="Reuters, Nov 25, 2026")],
    # 31
    [K(None, "THE INTERNET", R("DECIDED"), bg="shenzhen.jpg"),
     SN("Within days", "s_weibo", "the scandal", "Weibo.", bg="shenzhen.jpg"),
     K("And one theory", "ONE", G("THEORY"), size=180, bg="jhg2.jpg")],
    # 32 CH5
    [CH("CHAPTER 5", "THE THEORY", "wafer.png"),
     K("She did not need", "NO BLUEPRINT", G("NEEDED"), bg="wafer.png"),
     K("She only needed", "JUST", R("BE CLOSE"), size=170, bg="jensen.jpg"),
     DV("Close enough", "THE ROADMAP", "roadmap", note="THE THEORY · ILLUSTRATION")],
    # 33
    [P(None, "semiconductor.png", lines=["MORE THAN", G("CHIP DESIGNS")], label="CHIP FACTORY (FILE)"),
     GR("Future products", [("blackwell.png", "FUTURE PRODUCTS", None, "Future"), ("wafer.png", "FACTORY PARTNERS", None, "factory"),
                             ("nasdaq.jpg", "PRICES", None, "prices,"), ("dgx.jpg", "WHO GETS CHIPS FIRST", None, "which customers")]),
     K("For a country", "WHERE THE LEADER", G("IS GOING"), bg="beijing.jpg")],
    # 34
    [K(None, "THE PART THAT", "MAKES PEOPLE", R("NERVOUS"), bg="shenzhen.jpg"),
     GR("Reuters reported", [("tencent.jpg", "TENCENT", None, "Tencent,"), ("alibaba.jpg", "ALIBABA", None, "Alibaba and"), ("bytedance.jpg", "BYTEDANCE", None, "ByteDance")],
        title="BUYING CHINESE CHIPS", tag="Reuters"),
     ST("A Bloomberg", 46, "OF AI CHIP BUDGETS → CHINESE CHIPS", "Bloomberg Intelligence survey, 2026 · up from 30%", suffix="%", color="green", bg="shenzhen.jpg")],
    # 35
    [ST(None, 812000, "HUAWEI AI CHIPS SHIPPED IN 2025", "Tom's Hardware", color="red", bg="huawei.png"),
     P("Alibaba is designing", "alibaba.jpg", "left", "ALIBABA", WC, lines=["ITS OWN", G("AI CHIPS")]),
     ST("Cambricon", 500000, "CAMBRICON ACCELERATORS EXPECTED", "Tom's Hardware", color="white", bg="shenzhen.jpg"),
     K("To believers", "NVIDIA", R("COPIES?"), size=180, bg="huawei.png")],
    # 36 robot
    [P(None, "jhg2.jpg", lines=["IS ANY OF IT", R("TRUE?")], label="JENSEN HUANG · DEC 2, 2026")],
    # 37 CH6
    [CH("CHAPTER 6", "UNDER OATH", "capitol.jpg"),
     ST("for about eleven", 11, "HOURS BEHIND CLOSED DOORS", "House committees · Dec 1, 2026", suffix="", color="white", over="DECEMBER 1"),
     SN("In a prepared", "s_statement", "he did", "spy,", bg="jh1.jpg")],
    # 38
    [P(None, "house_fa.png", "left", "HOUSE FOREIGN AFFAIRS COMMITTEE", None, lines=["A DIFFERENT", R("STORY")], contain=True, white=False, h=560),
     Q("At least once", "At least once, Alice Huang had unmonitored access to his devices in China, including a smartphone and PC.",
       "BRIAN MAST", "HOUSE FOREIGN AFFAIRS COMMITTEE · SUMMARY, DEC 1, 2026", "mast.jpg", credit="Committee chair", hl=["unmonitored", "smartphone", "pc."]),
     DV("which held sensitive", "NONPUBLIC NVIDIA INFO", "nonpublic")],
    # 39
    [P(None, "mast.jpg", "left", "REP. BRIAN MAST", "Chair, House Foreign Affairs · Official portrait", lines=["\"A VERY WILLFUL", R("BLINDNESS\"")]),
     K("According to the committee", "HOW MANY CHIPS?", "WHAT CHECKS?", "WHY IT STOPPED?", size=96, sub="Most common answers: \"I do not recall\" · \"I don't know\""),
     K("He did not even recall", "SECURITY", R("CLEARANCE?"), size=150, sub="He did not recall whether it was still active")],
    # 40
    [K(None, "TIM TETER", {"t": "NVIDIA'S GENERAL COUNSEL", "c": "muted"}, size=120, bg="nvidia_hq.jpg"),
     SN("Mast said", "s_teter", "absolutely", "told them.", bg="mast.jpg"),
     K("Alice Huang had wanted", "SHE WANTED", R("A JOB AT NVIDIA"), bg="nvidia_hq.jpg")],
    # 41
    [Q(None, "And she thought that Nvidia's position in China really needed to be enhanced.", "JENSEN HUANG",
       "SENATE TESTIMONY · DEC 3, 2026 (VIA CBS NEWS)", "jhg2.jpg", hl=["china"]),
     K("He said the company", "\"WE DECIDED", G("NOT TO.\""), size=140, sub="Jensen Huang, Senate testimony")],
    # 42
    [K(None, "THINK ABOUT", "THAT", size=140),
     FL("A woman whose", [("MEGASPEED", "Under U.S. investigation", "srv4.jpg", "red"), ("ALICE HUANG", "Asks for a job", None), ("NVIDIA", "Representing it in China", "nvidia_hq.jpg")])],
    # 43 CH7
    [CH("CHAPTER 7", "THE SHOWDOWN", "dirksen.jpg"),
     P("The Senate Banking", "senate1.jpg", lines=["SENATE BANKING", "COMMITTEE", G("NEARLY 4 HOURS")], label="SENATE HEARING ROOM (FILE PHOTO)"),
     P("Chairman Tim Scott", "tim_scott.jpg", "left", "SEN. TIM SCOTT", "Chairman, Senate Banking · Official portrait", lines=["THE OPENING", G("LINE")]),
     SN("Our national", "t_scott", "Our national", "jeopardized.", bg="tim_scott.jpg", **TEC)],
    # 44
    [DV(None, "DENIED", "denied it.", note="ILLUSTRATION · GENERIC DEVICES"),
     SN("Two days earlier", "s_devices", "Jensen admitted", "with her.", bg="mast.jpg")],
    # 45
    [P(None, "warren.jpg", "left", "SEN. ELIZABETH WARREN", "Ranking member, Senate Banking · " + WC, lines=["WARREN'S", G("TURN")]),
     Q("In 2025", "There's no evidence of any chip diversion.", "JENSEN HUANG, 2025", "MAY 2025 · NOT UNDER OATH (QUOTED BY SEN. WARREN)", "jhc3.jpg"),
     SN("Regretfully", "t_smuggled", "Regretfully", "in it.", bg="senate1.jpg", **TEC)],
    # 46
    [SN(None, "t_warren", "and lied", "Chinese spy.", bg="warren.jpg", **TEC),
     SN("After the hearing", "tc_head", "demonstrably", "felony.", bg="warren.jpg", site="techcrunch.com", page="Dec 3, 2026")],
    # 47
    [P(None, "jhc3.jpg", "right", "JENSEN HUANG", "Senate testimony, Dec 3 · photo: " + WC, lines=["\"MY STATEMENTS", G("WERE TRUTHFUL\"")])],
    # 48
    [P(None, "cortez.jpg", "left", "SEN. CATHERINE CORTEZ MASTO", "Senate Banking · Official portrait", lines=["WHY DIDN'T", R("YOU REPORT IT?")]),
     Q("His attorneys", "I had a conversation with my attorneys, and they had advised me so.", "JENSEN HUANG",
       "SENATE TESTIMONY · DEC 3, 2026 (VIA CBS NEWS)", "jh2.jpg", hl=["attorneys,", "advised"])],
    # 49
    [SN(None, "t_copy", "Then they", "stuff.", bg="tim_scott.jpg", **TEC),
     K("And then, they replace", "LET YOU IN.", "COPY YOUR STUFF.", R("REPLACE YOU."), size=110)],
    # 50 CH8
    [CH("CHAPTER 8", "COPIES?", "shenzhen.jpg"),
     TL("Huawei unveiled", [("2019", "Huawei unveils its Ascend 910 AI chip", "green", "Huawei"), ("2023", "Jensen meets Alice", "red", "years before")], title="THE TIMELINE")],
    # 51
    [P(None, "semiconductor.png", lines=["MORE THAN", G("A STOLEN FILE")], label="CHIP FACTORY (FILE)"),
     GR("You need factories", [("wafer.png", "FACTORIES", None, "factories"), ("gb2.png", "MEMORY & PACKAGING", None, "high"), ("cuda.jpg", "SOFTWARE", None, "software,"),
                                ("jh4.jpg", "ENGINEERS", None, "thousands")]),
     K("China is still short", "CHINA IS STILL", R("SHORT"), size=150, bg="wafer.png")],
    # 52
    [K(None, "IT ONLY NEEDS", G("A HEAD START"), bg="wafer.png"),
     GR("Knowing what", [("blackwell.png", "WHAT'S NEXT", None, "Knowing"), ("dgx.jpg", "WHO BUYS", None, "who it"), ("h100c3.png", "HOW MANY", None, "how many")]),
     K("could save a rival", "YEARS.", R("BILLIONS."), size=170)],
    # 53
    [K(None, "THE LEAK", R("NOBODY DISPUTES"), bg="dcm1.jpg"),
     ST("According to Bloomberg", 136000, "NVIDIA GPUs IMPORTED BY MEGASPEED", "Bloomberg · via Wikipedia", prefix="~", color="green", bg="gb1.jpg"),
     SN("more than half", "m_136", "one hundred", "Blackwell.", page="Megaspeed", bg="gb1.jpg"),
     K("Where all of them", "WHERE ARE", R("THEY NOW?"), size=150, bg="dcm1.jpg")],
    # 54
    [P(None, "jhg3.jpg", lines=["EVEN JENSEN", R("ADMITS IT")], label="JENSEN HUANG · DEC 2, 2026"),
     K("The question", "HOW MUCH?", R("WHO HELPED?"), size=150)],
    # 55 CH9
    [CH("CHAPTER 9", "NOT OVER", "nasdaq.jpg"),
     K("On December fourth", "MISSED", R("FILING DEADLINE"), sub="Quarterly 10-Q report · Dec 4, 2026", bg="sec.png"),
     ST("The stock fell", 7.7, "NVIDIA STOCK, IN ONE DAY", "≈ $281 billion wiped out · Benzinga, Dec 4, 2026", prefix="-", suffix="%", decimals=1, color="red", bg="nasdaq.jpg")],
    # 56
    [SN(None, "s_entity", "Megaspeed is", "Entity List.", bg="bis.png", tag="Bureau of Industry and Security · Nov 23, 2026"),
     GR("The Justice Department", [("doj.png", "CRIMINAL INQUIRY", "Justice Department", "The Justice"), ("bonta.jpg", "SUBPOENA", "California's attorney general", "California's"),
                                    ("warren.jpg", "CRIMINAL REFERRAL?", "Sen. Elizabeth Warren", "And Warren")])],
    # 57
    [TL(None, [("NOV 12", "Resigns as Nvidia CEO", "red", "forced out"), ("NOV 23", "Reinstated by the board", "green", "back,")], title="11 DAYS"),
     P("after the President", "trump.jpg", "right", "PRESIDENT DONALD TRUMP", "Official portrait", lines=["THE PRESIDENT", G("PUSHED")]),
     GR("Alice Huang is banned", [("singapore.png", "SINGAPORE", "Barred from re-entry", "Singapore"), ("taiwan.png", "TAIWAN", "Entry permit revoked", "Taiwan.")]),
     DS("And she has never", "ALICE HUANG", [["STATUS", "Banned from Singapore and Taiwan"], ["INVESTIGATED", "Part of U.S. chip-smuggling inquiries (reported)"],
                                             ["PUBLIC STATEMENT", "None"]], stamp="SILENT", bg="shanghai.jpg")],
    # 58
    [K(None, "THEORY #2:", R("HE WAS SET UP"), bg="jhg2.jpg"),
     P("Shopify's CEO", "lutke.jpg", "left", "TOBI LÜTKE", "CEO, Shopify · " + WC, lines=["\"CHOREOGRAPHED\"", {"t": "\"TOO ORGANIZED\"", "c": "muted"}]),
     SN("The research firm", "s_theory", "and called", "take.", bg="jhg2.jpg")],
    # 59
    [P(None, "trump.jpg", "left", "PRESIDENT DONALD TRUMP", "Official portrait", lines=["THE PRESIDENT", G("WEIGHED IN")]),
     SN("We spy", "s_spyus", "We spy", "on us.", bg="trump.jpg")],
    # 60
    [P(None, "jhg2.jpg", lines=[R("A SUSPECTED SPY.")], label="JENSEN HUANG"),
     K("An affair", "AN AFFAIR WITH", G("THE KING OF AI"), bg="jensen.jpg"),
     ST("Thirteen billion", 13, "IN CHIP DEALS", prefix="$", suffix="B", color="red", bg="gb2.png"),
     DV("Unmonitored access", "UNMONITORED ACCESS", "Unmonitored"),
     P("And a China", "shenzhen.jpg", lines=["CHINA'S", R("OWN CHIPS")], label="SHENZHEN, CHINA")],
    # 61 robot
    [K(None, "DID SHE HAND OVER", R("NVIDIA'S SECRETS?"), align="left", bg="beijing.jpg"),
     K("Or is this", "OR IS IT THE", G("BIGGEST WITCH HUNT"), "IN TECH HISTORY?", align="left", bg="jhg2.jpg"),
     K("Tell me", "WHAT DO", G("YOU THINK?"), align="left", size=150, sub="Tell us in the comments")],
]

ROBOT = {5: "Let's find out.", 36: "Let's see.", 61: "What do you think?"}
ROBOT_SAY_AT = {5: "Let's find", 36: "Let's see", 61: "Tell me"}
