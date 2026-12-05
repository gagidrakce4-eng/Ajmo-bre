# Plan kadrova za e02 (Nvidia / Alice Huang), verzija 2 (2026-12-05): nešto novo na svake 2-3 s, vezano za izgovorenu reč.
# Kartice razgovora (TALK/CARD), mapa (MAPV), kolaž (COL), zum na detalj (FOC), liste (LST), paneli (PAN), linije na reč (L).
# Stara verzija: plan_v1.py.  Pokretanje: EP_IMG=e02 py -3.12 tools/build_doc.py episodes/e02_nvidia_spy 1.04
import os
os.environ.setdefault("EP_IMG", "e02")
from planlib import *

TEC = dict(site="techpolicy.press", page="Transcript: Senate Banking hearing, Dec 3")
NYT = "logo_nyt.png"; WSJ = "logo_wsj.png"; RTR = "logo_reuters.png"; BBG = "logo_bbg.png"
SC = [-121.95, 37.35]; SG = [103.82, 1.35]; JH = [103.76, 1.6]; BJ = [116.4, 39.9]; DC = [-77.0, 38.9]; SZ = [114.06, 22.54]

PLAN = [
    # 0 HOOK
    [P(None, "jhg2.jpg", lines=[L("DID SHE GET INSIDE"), L("HIS PHONE?", "phone", "red"), L("AI'S MOST POWERFUL MAN", "powerful", "muted")], label="JENSEN HUANG · DEC 2, 2026", pos="50% 25%"),
     P("And is China", "shenzhen.jpg", lines=[L("IS CHINA BUILDING"), L("ITS OWN NVIDIA?", "own", "red"), L("WITH WHAT SHE FOUND?", "found", "muted")], label="SHENZHEN, CHINA", move="left")],
    # 1
    [P(None, "jh2.jpg", "left", "JENSEN HUANG", "CEO, Nvidia · " + WC, lines=[L("THIS IS"), L("JENSEN", "Jensen"), L("HUANG", "Huang", "green")]),
     P("The man in the leather", "jhc4.jpg", lines=[L("THE LEATHER JACKET", "leather"), L("WHO RUNS NVIDIA", "runs", "green")], label="JENSEN HUANG · " + WC, move="right"),
     PAN("the company whose", [("nvidia_hq.jpg", "NVIDIA", "company", "Santa Clara, California"), ("gpu_card.png", "THE CHIPS", "chips"), ("srv3.jpg", "EVERY SERIOUS AI", "serious", None, "green")])],
    # 2
    [P(None, "alice.jpg", "left", "ALICE HUANG", None, lines=[L("AND THIS IS"), L("ALICE HUANG", "Alice", "red"), L("NOT RELATED", "not related", "muted")], pos="50% 25%"),
     DS("A Chinese executive", "ALICE HUANG", [ROW("WHO", "Chinese executive", "Chinese"), ROW("COMPANY", "Megaspeed (Singapore)", "company"),
                                              ROW("BOUGHT", "Billions in Nvidia hardware", "billions")], bg="shanghai.jpg"),
     TALK("According to The New York", CARD("The New York Times", NYT, "New", "suspected", "American officials suspected she had been recruited by China's Ministry of State Security.",
                                             kicker="Reported", c="red", hl=["recruited", "ministry", "security."], plain=True))],
    # 3
    [SN(None, "s_affair", "The two", "affair.", bg="jensen.jpg"),
     P("And according to a congressional", "rayburn.jpg", lines=[L("ACCORDING TO"), L("CONGRESS", "congressional", "green")], label="U.S. HOUSE OF REPRESENTATIVES", move="out"),
     DV("at least once", "UNMONITORED ACCESS", "unmonitored"),
     K("in China, while", L("IN CHINA,"), L("WHILE THEY HELD", "while"), L("SECRET NVIDIA INFO", "secret", "red"), bg="nvidia_hq.jpg", sub="According to the House Foreign Affairs Committee")],
    # 4
    [PAN(None, [("tencent.jpg", "TENCENT", "biggest"), ("alibaba.jpg", "ALIBABA", "companies"), ("bytedance.jpg", "BYTEDANCE", "moving")], title="MOVING BILLIONS AWAY FROM NVIDIA"),
     P("toward chips built", "zgc.jpg", lines=[L("TOWARD CHIPS"), L("BUILT AT HOME", "home", "red")], label="ZHONGGUANCUN, BEIJING"),
     K("A lot of people", L("COINCIDENCE?", "coincidence", "red"), size=170, bg="shenzhen.jpg", sub="A lot of people online don't think so")],
    # 5
    [MAPV(None, [(-175, 32, 1.15), (116, 36, 2.4, "Beijing")], title="THE SECRETS",
          pins=[PIN("Nvidia", SC, "secrets", "green", "Santa Clara", "nvidia_hq.jpg"), PIN("Beijing", BJ, "Beijing", "red", lx=-30, ly=-90)],
          routes=[ROUTE(0, 1, "end up", "red", dash=True, bend=0.12)]),
     K("Let's find", L("LET'S FIND OUT."), size=140, bg="beijing.jpg")],
    # 6 CH1
    [CH("CHAPTER 1", "THE AI EMPIRE", "nvidia_hq.jpg"),
     P("In 1993", "dennys.png", "right", "DENNY'S", "Where Nvidia's founders met", lines=[L("1993", "1993", "green"), L("3 ENGINEERS", "three"), L("A DENNY'S", "Denny's"), L("SAN JOSE", "San", "muted")],
       contain=True, white=True, h=420, textTop=300),
     PAN("and sketched out", [("nv1.jpg", "A CHIP COMPANY", "company", "Nvidia's first chip, 1995"), ("geforce256.jpg", "GRAPHICS CHIPS", "graphics"), ("video_games.jpg", "FOR VIDEO GAMES", "video", None, "green")])],
    # 7
    [P(None, "h100c2.png", lines=[L("THOUSANDS OF"), L("TINY CALCULATIONS", "tiny"), L("AT THE SAME TIME", "same", "green")], label="NVIDIA H100"),
     K("That turned out", L("EXACTLY WHAT"), L("AI NEEDS", "artificial", "green"), bg="srv2.jpg"),
     P("When the AI boom", "jhc1.jpg", "left", "JENSEN HUANG", "Computex, Taipei · " + WC, lines=[L("THE AI BOOM", "boom"), L("ONLY NVIDIA", "only", "green"), L("WAS READY", "ready", "green")])],
    # 8
    [P(None, "gpu_card.png", "right", "NVIDIA GPU", "GeForce RTX · " + WC, lines=[L("GPUs"), L("+ SOFTWARE", "software"), L("= THE ENGINE", "engine", "green")], contain=True, white=True, h=440),
     GR("Chatbots", [("chatgpt.png", "CHATBOTS", None, "Chatbots"), ("waymo.png", "SELF-DRIVING", None, "self-driving"), ("srv3.jpg", "DATA CENTERS", None, "giant")]),
     K("Almost all of it", L("ALMOST ALL OF IT"), L("RUNS ON NVIDIA", "runs", "green"), bg="dcm1.jpg")],
    # 9
    [K(None, L("OCTOBER 2026"), L("ONE OF THE MOST", "most"), L("VALUABLE COMPANIES", "valuable"), L("IN HISTORY", "history", "green"), bg="nasdaq.jpg", size=110),
     K("And because whoever", L("THE BEST CHIPS", "best"), L("WIN THE AI RACE", "wins", "green"), bg="gb1.jpg"),
     P("those chips became", "pentagon.jpg", lines=[L("NATIONAL", "national"), L("SECURITY", "security", "red")], label="THE PENTAGON", move="out")],
    # 10
    [MAPV(None, [(-150, 34, 1.25)], title="THE EXPORT BAN", hl=[("China", "China", "red")],
          pins=[PIN("Washington", DC, "Washington", "green", "Export controls"), PIN("China", BJ, "China", "red", "Most advanced chips banned")],
          routes=[ROUTE(0, 1, "export", "red", "BANNED", dash=True, bend=0.1)]),
     P("And at the center", "jhg3.jpg", lines=[L("ONE MAN", "one man"), L("AGAINST THE BAN", "against", "red"), L("JENSEN HUANG", "Jensen", "green")], label="JENSEN HUANG · DEC 2, 2026")],
    # 11 CH2
    [CH("CHAPTER 2", "THE WOMAN", "shanghai.jpg"),
     MAPV("She was born", [(108, 30, 2.2), (112, 28, 4.5, "1982")], title="WHERE SHE CAME FROM", hl=[("China", "born", "red")],
          pins=[PIN("Hunan province", [112.9, 27.6], "Hunan", "red", "Born 1982"), PIN("Shanghai", [121.47, 31.23], "Reporters", "white", "Business")]),
     SN("as a dealmaker", "a_network", "formidable networking", "contract.", page="Alice Huang (executive)", bg="shanghai.jpg")],
    # 12
    [P(None, "sgcbd1.jpg", lines=[L("EARLY 2023"), L("A SMALL SINGAPORE FIRM", "small", "muted"), L("EX-VIDEO GAME COMPANY", "video", "muted")], label="SINGAPORE"),
     K("They renamed", L("MEGASPEED", "Megaspeed", "green"), size=180, sub="Megaspeed International Pte. Ltd. · Singapore", bg="sgcbd2.jpg")],
    # 13
    [P(None, "srv4.jpg", lines=[L("RENTING OUT"), L("AI POWER", "computing", "green")], label="DATA CENTER (FILE PHOTO)"),
     P("Its biggest customer", "alibaba.jpg", "left", "ALIBABA", "Xixi campus, Hangzhou · " + WC, lines=[L("BIGGEST"), L("CUSTOMER:", "customer"), L("ALIBABA", "Alibaba", "red")]),
     SN("And in October", "s_partner", "four days", "Cloud Partner.", bg="nvidia_hq.jpg")],
    # 14
    [TALK(None, CARD("The Wall Street Journal", WSJ, "Wall", "introduced", "Alice was introduced to Jensen by her own husband.", kicker="Reported", plain=True, hl=["husband."]),
          CARD("Kang Wei", None, "Kang", "known", "Chinese businessman. Known to Jensen for a decade.", kicker="Her husband", c="red", plain=True)),
     K("The Journal reported that Kang", L("HER HUSBAND"), L("ACCEPTED IT?", "accept", "red"), sub="According to The Wall Street Journal", bg="shanghai.jpg")],
    # 15
    [P(None, "mbs.jpg", lines=[L("DECEMBER 2023"), L("PHOTOGRAPHED", "photographed"), L("TOGETHER", "together", "green")], label="SINGAPORE", move="right"),
     TL("In June 2024", [("DEC 2023", "Restaurant, Singapore", None, None), ("JUN 2024", "Seen together again", None, "June"), ("MAY 2025", "Same car, Taipei", "red", "May")], title="SEEN TOGETHER"),
     P("they left a group", "taipei.jpg", lines=[L("TAIPEI, MAY 2025"), L("THE SAME CAR", "same", "red")], label="TAIPEI", move="left")],
    # 16
    [P(None, "shanghai.jpg", lines=[L("THE PITCH", "pitched"), L("INVESTORS IN SHANGHAI", "Shanghai", "muted")], label="SHANGHAI", lt=LT("The New York Times", "Reporting", "New")),
     FOC("they claimed", "s_guarantee", [("mark", "guarantee", "GUARANTEED CHIPS?")], site="en.wikipedia.org")],
    # 17
    [TALK(None, CARD("Jensen Huang", "jh1.jpg", "Jensen", "never", "Never believed she was a spy.", kicker="Says", plain=True)),
     K("But by then", L("U.S. INTELLIGENCE", "intelligence"), L("WAS WATCHING HER", "watching", "red"), bg="capn1.jpg")],
    # 18 CH3
    [CH("CHAPTER 3", "THE MONEY", "datacenter.jpg"),
     ST("One hundred and ten", 110, "CONTRACT APPROVALS", "Internal Megaspeed records · Reuters, Dec 1, 2026", color="white", bg="srv4.jpg"),
     ST("Thirteen point", 13.3, "IN NVIDIA HARDWARE DEALS", "Reuters", prefix="$", suffix="B", decimals=1, color="red", bg="gb2.png"),
     SN("in deals for Nvidia", "m_133", "in deals", "China.", page="Megaspeed", bg="gb1.jpg")],
    # 19
    [ST(None, 2.1, "ONE DEPOSIT", "The biggest single line · Reuters", prefix="$", suffix="B", decimals=1, color="green", bg="alibaba.jpg"),
     FOC("from Apex", "m_apex", [("mark", "subsidiary", "ALIBABA SUBSIDIARY")], site="en.wikipedia.org"),
     ST("for six hundred", 615, "COMPUTING SYSTEMS", "Reuters", color="white", bg="srv1.jpg"),
     P("Another order", "gb2.png", lines=[L("$1.5 BILLION", "half", "green"), L("BLACKWELL SYSTEMS", "Blackwell")], label="NVIDIA GB200 (BLACKWELL)")],
    # 20
    [K(None, L("THE"), L("LOOPHOLE", "trick", "red"), size=170, bg="dcm2.jpg"),
     K("A Chinese company", L("THE CHIPS DON'T"), L("NEED TO BE IN CHINA", "China", "red"), bg="port_sg.jpg"),
     P("It can simply rent", "srv3.jpg", lines=[L("RENT THEM.", "rent"), L("DON'T BUY THEM.", "them", "green")], label="DATA CENTER (FILE PHOTO)"),
     MAPV("The servers sit", [(108, 12, 3.6)], title="RENT, DON'T SHIP",
          pins=[PIN("Malaysia", JH, "Malaysia", "green", "The servers", ly=12), PIN("China", SZ, "customer", "red", "The customer")],
          routes=[ROUTE(1, 0, "internet", "white", "OVER THE INTERNET", dash=True, bend=0.25)])],
    # 21
    [P(None, "malay2.jpg", lines=[L("JOHOR,", "Johor"), L("MALAYSIA", "Malaysia", "green")], label="JOHOR BAHRU, MALAYSIA", lt=LT("The New York Times", "Reporting", "New")),
     SN("where a Megaspeed", "s_johor", "a Megaspeed", "Alibaba.", bg="malay2.jpg", tag="The New York Times · via Wikipedia")],
    # 22
    [P(None, "dcm2.jpg", lines=[L("NOT EVERYTHING"), L("STAYED", "stayed", "red")], label="DATA CENTER (FILE PHOTO)"),
     SN("When an American", "s_boxes", "the Nvidia", "boxes.", bg="srv4.jpg"),
     K("As if it was", L("PASSING"), L("THROUGH?", "through", "red"), size=150, bg="port_sg.jpg")],
    # 23
    [COL(None, CI("m_133", "Reuters", label="REUTERS · DEC 1"), CI("s_400", "New", label="NYT · SAME DAY"), title="THE SAME DAY"),
     ST("nearly four hundred", 400, "SERVERS WITH NVIDIA CHIPS IN CHINA", "The New York Times", prefix="~", color="red", bg="shanghai.jpg"),
     FOC("at companies in China", "s_400", [("mark", "ties", "TIES TO ALICE HUANG'S FAMILY")], site="en.wikipedia.org"),
     P("Some of them had Blackwell", "kush1.jpg", lines=[L("BLACKWELL"), L("IN CHINA", "exported", "red")], label="NVIDIA B200 (BLACKWELL)")],
    # 24
    [TALK(None, CARD("Reuters", RTR, "Reuters", "documents", "Its documents do not show the hardware reaching China.", kicker="Notes", plain=True),
          CARD("Megaspeed", "srv4.jpg", "Megaspeed", "not supported", "Not supported by verifiable evidence.", kicker="Says", c="red")),
     P("But by now", "capitol.jpg", lines=[L("NOT JUST THE CHIPS", "chips"), L("IT WAS WATCHING HER", "It was", "red")], label="U.S. CAPITOL")],
    # 25 CH4
    [CH("CHAPTER 4", "THE SPY", "capn1.jpg"),
     SN("American officials", "s_asset", "had concluded", "intelligence asset.", bg="mss.png", tag="The New York Times · Oct 29, 2026"),
     FOC("And surveillance", "s_spyplot", [("mark", "revealed", "SURVEILLANCE REVEALED IT")], site="en.wikipedia.org")],
    # 26
    [P(None, "state_dept.jpg", lines=[L("THE DETAILS"), L("A CLASSIFIED MEMO", "classified", "red")], label="STATE DEPARTMENT, WASHINGTON"),
     P("written by", "rubio.jpg", "left", "MARCO RUBIO", "Secretary of State · Official portrait", lines=[L("MARCH 2026", "March"), L("WARNED", "warned", "red"), L("TOP OFFICIALS", "officials")]),
     MAPV("A few weeks later", [(-165, 33, 1.15)], title="A FEW WEEKS LATER",
          pins=[PIN("Washington", DC, "few", "green"), PIN("China", BJ, "China", "red", "With the President")],
          routes=[ROUTE(0, 1, "flew", "white", "AIR FORCE ONE", bend=0.12)]),
     SN("According to the Times", "s_af1", "Rubio even", "Air Force One.", bg="airforceone.jpg"),
     P("The White House disputed", "white_house.jpg", lines=[L("WHITE HOUSE:"), L("DISPUTED", "disputed", "red")], label="THE WHITE HOUSE")],
    # 27
    [P(None, "mss.png", "right", "MINISTRY OF STATE SECURITY", "China's intelligence agency", lines=[L("TOLD CONGRESS", "Congress"), L("IN CONTACT", "contact", "red"), L("WITH THE MSS", "Ministry", "red")], contain=True, h=520),
     TL("from the spring", [("SPRING 2025", "Contact with an MSS officer begins", "red", "spring"), ("FALL 2026", "Contact reported until", "red", "fall")], title="ACCORDING TO U.S. INTELLIGENCE"),
     SN("The officials did not", "s_dispute", "did not", "agency.", bg="mss.png")],
    # 28
    [COL(None, CI("logo_nyt.png", "Times", label="THE TIMES", ar=0.3, pos="50% 50%", w=760), CI("logo_wsj.png", "Journal", label="THE JOURNAL", ar=0.3, pos="50% 50%", w=760), title="HER HUSBAND, KANG WEI"),
     SN("was described", "s_kangmss", "was described", "ministry.", bg="mss.png", tag="The New York Times & The Wall Street Journal")],
    # 29
    [K(None, L("SOMETHING"), L("EVEN BIGGER", "bigger", "red"), bg="beijing.jpg", lt=LT("The New York Times", "Reporting", "Times")),
     LST("For at least two years", [("2+ years", "two years"), ("Get AI chips into China", "advanced"), ("Spy on the chip industry", "collect")], title="THE CAMPAIGN (REPORTED)", img="beijing.jpg")],
    # 30
    [TALK(None, CARD("China", "china_flag.png", "China", "groundless", "Groundless speculation. An attempt to smear China.", kicker="Foreign Ministry", c="red", plain=True)),
     TALK("The FBI", CARD("FBI", "fbi.png", "FBI", "did not prove", "The intelligence did not prove she was an asset.", kicker="Reportedly found", plain=True),
          CARD("CIA", "cia.png", "CIA", "door", "Left the door open.", kicker="But", c="red", plain=True))],
    # 31
    [K(None, L("THE INTERNET"), L("DECIDED", "mind", "red"), bg="shenzhen.jpg"),
     FOC("Within days", "s_weibo", [("mark", "number", "#1 TRENDING ON WEIBO")], site="en.wikipedia.org"),
     K("And one theory", L("ONE"), L("THEORY", "theory", "green"), size=180, bg="jhg2.jpg")],
    # 32 CH5
    [CH("CHAPTER 5", "THE THEORY", "wafer.png"),
     K("She only needed", L("JUST"), L("BE CLOSE", "close", "red"), size=170, bg="jensen.jpg"),
     LST("Close enough", [("The phone", "phone"), ("The laptop", "laptop"), ("The roadmap", "roadmap", "x")], title="CLOSE ENOUGH TO SEE", img="jhg2.jpg")],
    # 33
    [P(None, "semiconductor.png", lines=[L("MORE THAN"), L("CHIP DESIGNS", "designs", "green")], label="CHIP FACTORY (FILE)"),
     LST("Future products", [("Future products", "Future"), ("Factory partners", "factory"), ("Prices", "prices"), ("Who gets chips first", "which")], title="WHAT NVIDIA GUARDS", img="nvidia_hq.jpg"),
     K("For a country", L("WHERE THE LEADER"), L("IS GOING", "going", "green"), L("= THE MAP", "map", "red"), bg="beijing.jpg")],
    # 34
    [K(None, L("THE PART THAT"), L("MAKES PEOPLE"), L("NERVOUS", "nervous", "red"), bg="shenzhen.jpg"),
     PAN("Reuters reported", [("tencent.jpg", "TENCENT", "Tencent"), ("alibaba.jpg", "ALIBABA", "Alibaba"), ("bytedance.jpg", "BYTEDANCE", "ByteDance"),
                              ("zgc.jpg", "→ CHINESE CHIPS", "Chinese", "Reuters", "green")]),
     TALK("A Bloomberg", CARD("Bloomberg Intelligence", BBG, "Bloomberg", "almost", "Almost half of AI chip budgets will go to homegrown hardware.", kicker="Survey", plain=True, hl=["half", "homegrown"]))],
    # 35
    [ST(None, 812000, "HUAWEI AI CHIPS SHIPPED IN 2025", "Tom's Hardware", color="red", bg="zgc.jpg"),
     P("Alibaba is designing", "alibaba.jpg", "left", "ALIBABA", WC, lines=[L("ALIBABA"), L("ITS OWN CHIPS", "own", "green")]),
     ST("Cambricon", 500000, "CAMBRICON ACCELERATORS EXPECTED", "Tom's Hardware", color="white", bg="shenzhen.jpg"),
     K("To believers", L("NVIDIA"), L("COPIES?", "copies", "red"), size=180, bg="shenzhen.jpg", sub="Built with Nvidia's secrets?")],
    # 36
    [P(None, "jhg2.jpg", lines=[L("IS ANY OF IT"), L("TRUE?", "true", "red")], label="JENSEN HUANG · DEC 2, 2026"),
     P("Let's see", "capitol.jpg", lines=[L("UNDER OATH", "oath", "green")], label="U.S. CAPITOL", move="out")],
    # 37 CH6
    [CH("CHAPTER 6", "UNDER OATH", "capitol.jpg"),
     ST("for about eleven", 11, "HOURS BEHIND CLOSED DOORS", "House committees · Dec 1, 2026", color="white", over="DECEMBER 1", bg="rayburn.jpg"),
     TALK("In a prepared", CARD("Jensen Huang", "jh1.jpg", "prepared", "did not believe", "Did not believe she was a Chinese intelligence asset or a spy. Never gave her sensitive information.",
                              kicker="Prepared statement", plain=True, hl=["never"]))],
    # 38
    [TALK(None, CARD("Jensen Huang", "jh1.jpg", None, None, "Never gave her sensitive information.", kicker="Said", plain=True),
          CARD("House Foreign Affairs", "mast.jpg", "House", "At least", "Alice Huang had unmonitored access to his devices in China, including a smartphone and a PC.",
               kicker="Committee", c="red", hl=["unmonitored"])),
     DV("which held sensitive", "NONPUBLIC NVIDIA INFO", "nonpublic")],
    # 39
    [TALK(None, CARD("Brian Mast", "mast.jpg", "Brian", "called", "A very willful blindness.", role="Chair, House Foreign Affairs Committee", kicker="Says", c="red", hl=["willful", "blindness."])),
     LST("According to the committee", [("How many chips?", "how many", "x"), ("What checks?", "checks", "x"), ("Why sales stopped?", "why", "x"),
                                        ("Security clearance?", "security", "x")], title="COULD NOT RECALL", img="jhc3.jpg")],
    # 40
    [TALK(None, CARD("Tim Teter", "logo_nvidia.png", "Tim", None, None, role="Nvidia general counsel", kicker="Testified"),
          CARD("Brian Mast", "mast.jpg", "Mast", "absolutely", "His testimony absolutely contradicted what Jensen had told them.", kicker="Says", c="red", plain=True, hl=["contradicted"])),
     K("And it revealed", L("ONE MORE DETAIL"), L("SHE WANTED", "wanted"), L("A JOB AT NVIDIA", "job", "red"), bg="nvidia_hq.jpg")],
    # 41
    [P(None, "hart.jpg", lines=[L("IN THE SENATE"), L("HE CONFIRMED IT", "confirmed", "green")], label="HART SENATE OFFICE BUILDING"),
     TALK("He said she asked", CARD("Jensen Huang", "jhg2.jpg", "He said", "because", "And she thought that Nvidia's position in China really needed to be enhanced.", kicker="Senate testimony", hl=["china"])),
     K("He said the company", L("DECIDED", "decided"), L("NOT TO HIRE HER", "hire", "green"), size=130, sub="Jensen Huang, Senate testimony")],
    # 42
    [K(None, L("THINK ABOUT"), L("THAT", "that", "red"), size=150),
     P("A woman whose", "alice.jpg", "left", "ALICE HUANG", None, lines=[L("UNDER INVESTIGATION", "investigation", "red"), L("ASKING FOR A JOB", "asking"), L("AT NVIDIA", "representing", "green")], pos="50% 25%")],
    # 43 CH7
    [CH("CHAPTER 7", "THE SHOWDOWN", "dirksen.jpg"),
     P("for nearly four", "senate1.jpg", lines=[L("SENATE BANKING"), L("NEARLY 4 HOURS", "four", "green")], label="SENATE HEARING ROOM (FILE PHOTO)"),
     TALK("Chairman Tim Scott", CARD("Tim Scott", "tim_scott.jpg", "Tim", "Our national", "Our national security was jeopardized.", role="Chairman, Senate Banking", kicker="Opening line", c="red", hl=["jeopardized."]))],
    # 44
    [TALK(None, CARD("The Senate", "senate_banking.png", "asked", "whether", "Did he give Alice unsupervised access to his phone and computer?", kicker="Asked", plain=True),
          CARD("Jensen Huang", "jh1.jpg", "He denied", "denied", "No.", kicker="Answer", c="red", plain=True, stamp="DENIED", stampAt="it.")),
     SN("Two days earlier", "s_devices", "Jensen admitted", "with her.", bg="mast.jpg")],
    # 45
    [P(None, "warren.jpg", "left", "SEN. ELIZABETH WARREN", "Ranking member, Senate Banking · " + WC, lines=[L("WARREN'S"), L("TURN", "turn", "green")]),
     TALK("In 2025", CARD("Jensen, in 2025", "jhc3.jpg", "2025", "no evidence", "There's no evidence of any chip diversion.", kicker="Not under oath"),
          CARD("Jensen, under oath", "jh1.jpg", "under", "Regretfully", "Regretfully, I do believe that computers are being smuggled with our chips in it.", kicker="Dec 3, 2026", c="red", hl=["smuggled"]))],
    # 46
    [SN(None, "t_warren", "and lied", "Chinese spy.", bg="warren.jpg", **TEC),
     TALK("After the hearing", CARD("Elizabeth Warren", "warren.jpg", "After", "demonstrably", "He demonstrably lied to Congress. That is a felony.", kicker="After the hearing",
                                    c="red", plain=True, hl=["lied", "felony."], stamp="FELONY?", stampAt="felony."))],
    # 47
    [TALK(None, CARD("Elizabeth Warren", "warren.jpg", None, None, "He demonstrably lied to Congress.", kicker="Said", c="red", plain=True),
          CARD("Jensen Huang", "jhc3.jpg", "Jensen", "truthful", "My statements were truthful. Megaspeed did not divert chips to China.", kicker="Insists", plain=True))],
    # 48
    [TALK(None, CARD("Catherine Cortez Masto", "cortez.jpg", "Catherine", "asked", "Why didn't you report the relationship to the government?", kicker="Asked", c="red", plain=True),
          CARD("Jensen Huang", "jh2.jpg", "His answer", "attorneys", "I had a conversation with my attorneys, and they had advised me so.", kicker="Answer", hl=["attorneys,"]))],
    # 49
    [P(None, "tim_scott.jpg", "left", "SEN. TIM SCOTT", "Chairman, Senate Banking · Official portrait", lines=[L("WHAT WASHINGTON"), L("FEARS MOST", "fears", "red")]),
     K("First they let", L("LET YOU IN.", "let"), L("COPY YOUR STUFF.", "copy"), L("REPLACE YOU.", "replace", "red"), size=110, sub="Sen. Tim Scott")],
    # 50 CH8
    [CH("CHAPTER 8", "COPIES?", "shenzhen.jpg"),
     TL("Huawei unveiled", [("2019", "Huawei unveils its Ascend 910 AI chip", "green", "Huawei"), ("2023", "Jensen meets Alice", "red", "years")], title="THE TIMELINE")],
    # 51
    [P(None, "tsmc.jpg", lines=[L("FAR MORE THAN"), L("A STOLEN FILE", "stolen", "green")], label="TSMC, TAIWAN"),
     LST("You need factories", [("Nanometer factories", "factories"), ("High bandwidth memory", "high"), ("Advanced packaging", "packaging"), ("Software", "software"),
                                ("Thousands of engineers", "thousands")], title="WHAT A CHIP NEEDS", img="hbmx1.jpg"),
     K("China is still short", L("CHINA IS STILL"), L("SHORT", "short", "red"), size=150, bg="zgc.jpg")],
    # 52
    [K(None, L("NO BLUEPRINT"), L("JUST A HEAD START", "head", "green"), bg="wafer.png"),
     GR("Knowing what", [("blackwell.png", "WHAT'S NEXT", None, "plans"), ("dgx.jpg", "WHO BUYS", None, "sells"), ("h100c3.png", "HOW MANY", None, "how many")]),
     K("could save a rival", L("YEARS.", "years"), L("BILLIONS.", "billions", "red"), size=170)],
    # 53
    [K(None, L("THE LEAK"), L("NOBODY DISPUTES", "nobody", "red"), bg="dcm1.jpg"),
     ST("According to Bloomberg", 136000, "NVIDIA GPUs IMPORTED BY MEGASPEED", "Bloomberg · via Wikipedia", prefix="~", color="green", bg="gb1.jpg"),
     FOC("more than half", "m_136", [("mark", "Blackwell", "MORE THAN HALF: BLACKWELL")], site="en.wikipedia.org"),
     K("Where all of them", L("WHERE ARE"), L("THEY NOW?", "today", "red"), size=150, bg="port_sg.jpg")],
    # 54
    [P(None, "jhg3.jpg", lines=[L("EVEN JENSEN"), L("ADMITS IT", "admits", "red")], label="JENSEN HUANG · DEC 2, 2026"),
     K("The question", L("NOT WHETHER", "whether"), L("HOW MUCH?", "how much"), L("WHO HELPED?", "helped", "red"), size=130)],
    # 55 CH9
    [CH("CHAPTER 9", "NOT OVER", "nasdaq.jpg"),
     K("would miss", L("MISSED"), L("FILING DEADLINE", "deadline", "red"), sub="Quarterly 10-Q report · Dec 4, 2026", bg="sec.png"),
     ST("The stock fell", 7.7, "NVIDIA STOCK, IN ONE DAY", "Benzinga, Dec 4, 2026", prefix="-", suffix="%", decimals=1, color="red", bg="nasdaq.jpg"),
     ST("wiping out", 280, "WIPED OUT", "Roughly · Dec 4, 2026", prefix="$", suffix="B", color="red", bg="nasdaq.jpg")],
    # 56
    [FOC(None, "s_entity", [("mark", "Entity", "THE ENTITY LIST")], site="en.wikipedia.org"),
     GR("The Justice Department", [("doj.png", "CRIMINAL INQUIRY", "Justice Department", "Justice"), ("bonta.jpg", "SUBPOENA", "California's attorney general", "California's"),
                                    ("warren.jpg", "CRIMINAL REFERRAL?", "Sen. Elizabeth Warren", "Warren")])],
    # 57
    [COL(None, CI("s_resign", "forced", label="FORCED OUT"), CI("s_reinstate", "back", label="11 DAYS LATER")),
     P("after the President", "trump.jpg", "right", "PRESIDENT DONALD TRUMP", "Official portrait", lines=[L("THE PRESIDENT"), L("PUSHED THE BOARD", "pushed", "green")]),
     MAPV("Alice Huang is banned", [(112, 14, 2.8)], title="BANNED", hl=[("Taiwan", "Taiwan", "red")],
          pins=[PIN("Singapore", SG, "Singapore", "red", "Banned"), PIN("Taiwan", [121, 23.7], "Taiwan", "red", "Banned")]),
     DS("And she has never", "ALICE HUANG", [ROW("STATUS", "Banned: Singapore, Taiwan", None), ROW("ALLEGATIONS", "Never answered in public", "answered")],
        stamp="SILENT", stampAt="public.", bg="shanghai.jpg")],
    # 58
    [K(None, L("THEORY #2"), L("THE EXACT OPPOSITE", "opposite", "green"), bg="jhg2.jpg"),
     K("Some of Silicon", L("HE WAS"), L("SET UP?", "set", "red"), size=160, bg="jhg2.jpg", sub="Some of Silicon Valley's biggest names"),
     TALK("Shopify's CEO", CARD("Tobi Lütke", "lutke.jpg", "Shopify's", "choreographed", "The sequence of allegations was choreographed.", kicker="Shopify CEO", plain=True, hl=["choreographed."]),
          CARD("SemiAnalysis", "srv1.jpg", "SemiAnalysis", "best", "Their best conspiracy theory take.", kicker="Research firm", c="red", plain=True))],
    # 59
    [TALK(None, CARD("Donald Trump", "trump.jpg", "President", "We spy", "We spy on China. They spy on us.", kicker="The President", c="red", hl=["spy"]))],
    # 60
    [COL(None, CI("alice.jpg", "suspected", label="A SUSPECTED SPY"), CI("jhg2.jpg", "affair", label="AN AFFAIR"), CI("gb1.jpg", "Thirteen", label="$13B IN DEALS"),
         CI("smartphone.jpg", "Unmonitored", label="HIS PHONE"), CI("shenzhen.jpg", "China", label="CHINA'S OWN CHIPS"))],
    # 61
    [TALK(None, CARD("Theory #1", "alice.jpg", "Did", "hand", "She handed Nvidia's secrets to China.", kicker="A spy?", c="red", plain=True),
          CARD("Theory #2", "jhg2.jpg", "Or is", "witch", "The biggest witch hunt in tech history.", kicker="A setup?", plain=True)),
     K("Tell me", L("WHAT DO"), L("YOU THINK?", "comments", "green"), size=150, sub="Tell me in the comments")],
]


# Korisnik 2026-12-05: "što manje AI kartica" -> tekst ide preko PRAVE fotografije (ne preko zamućene pozadine).
# Svaki kinetic kadar postaje fotografija preko celog ekrana sa istim linijama (na reč); podnaslov ide u natpis dole levo.
_NOBG = {42: "alice.jpg", 49: "capitol.jpg", 52: "zgc.jpg", 54: "port_sg.jpg", 41: "nvidia_hq.jpg", 61: "beijing.jpg"}
for _i, _sc in enumerate(PLAN):
    for _j, _sh in enumerate(_sc):
        if _sh["type"] != "kinetic":
            continue
        _bg = _sh.get("bg") or (I(_NOBG[_i]) if _i in _NOBG else None)
        if not _bg:
            continue
        _new = dict(type="photo", at=_sh["at"], src=_bg, layout="full", lines=_sh["lines"], size=min(_sh.get("size") or 120, 130),
                    move=["out", "left", "right", "in"][(_i + _j) % 4], label=None, credit=None, textTop=280)
        if _sh.get("sub"):
            _new["lt"] = {"name": _sh["sub"]}
        if _sh.get("lt"):
            _new["lt"] = _sh["lt"]
        _sc[_j] = _new
