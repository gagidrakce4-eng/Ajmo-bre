"""Glavna slika Wikipedia članka (Wikimedia Commons) -> fajl.
Upotreba: python tools/fetch_img.py "Jensen_Huang" public/img/jensen.jpg [širina=1600]
"""
import json, sys, urllib.request, urllib.parse, os

title, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
UA = {"User-Agent": "ProofModeVideoTool/1.0 (educational documentary; contact via channel)"}
api = ("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=pageimages&piprop=thumbnail|name&pithumbsize=%d&titles=%s"
       % (width, urllib.parse.quote(title)))
data = json.load(urllib.request.urlopen(urllib.request.Request(api, headers=UA)))
page = next(iter(data["query"]["pages"].values()))
src = page["thumbnail"]["source"]
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, "wb").write(urllib.request.urlopen(urllib.request.Request(src, headers=UA)).read())
print("OK", out, src, "| fajl:", page.get("pageimage"))
