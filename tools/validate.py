#!/usr/bin/env python3
"""Prüft content/index.json und alle Themen-Dateien.

    python3 tools/validate.py          # nur prüfen (CI)
    python3 tools/validate.py --fix    # zusätzlich "angebot" im Index aktualisieren
"""
import json
import os
import re
import sys
from urllib.parse import urlsplit

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, "content")
TYPES = {"mc", "zahl", "luecke", "zuordnen", "reihenfolge", "offen"}
BLOCKS = {"p", "h", "merke", "achtung", "formel", "liste", "schritte", "tabelle", "beispiel", "bild", "svg", "spalten"}

errors = []


def err(where, msg):
    errors.append(f"{where}: {msg}")


def exists(path):
    return os.path.exists(os.path.join(ROOT, path))


def check_videos(where, videos):
    if not isinstance(videos, list):
        return err(where, "videos muss eine Liste sein")
    for i, video in enumerate(videos):
        if not isinstance(video, dict):
            err(where, f"Video {i + 1}: Eintrag muss ein Objekt sein")
            continue
        if not video.get("titel") or not video.get("anbieter"):
            err(where, f"Video {i + 1}: Titel oder Anbieter fehlt")
        try:
            url = urlsplit(video.get("url", ""))
            if url.scheme != "https" or not url.hostname or url.username or url.password:
                raise ValueError()
        except (ValueError, TypeError):
            err(where, f"Video {i + 1}: gültige HTTPS-URL erforderlich")


def max_punkte(a):
    if "punkte" in a:
        return a["punkte"]
    if a.get("typ") == "offen":
        return sum(k["punkte"] for k in a.get("kriterien", [])) or 1
    return 1


def check_aufgabe(where, a, lz_ids):
    typ = a.get("typ")
    if typ not in TYPES:
        return err(where, f"unbekannter typ {typ!r}")
    if not a.get("id"):
        err(where, "id fehlt")
    if not a.get("frage"):
        err(where, "frage fehlt")
    lz = a.get("lernziel")
    for l in (lz if isinstance(lz, list) else [lz] if lz else []):
        if l not in lz_ids:
            err(where, f"lernziel {l!r} existiert nicht")
    for key in ("bild", "loesungBild"):
        if a.get(key) and not exists(a[key]):
            err(where, f"{key} fehlt: {a[key]}")
    if typ == "mc":
        opts = a.get("optionen", [])
        r = a.get("richtig")
        rs = r if isinstance(r, list) else [r]
        if len(opts) < 2 or any(not isinstance(i, int) or i >= len(opts) for i in rs):
            err(where, "mc: optionen/richtig ungültig")
    elif typ == "zahl":
        if not isinstance(a.get("antwort"), (int, float)):
            err(where, "zahl: antwort muss eine Zahl sein")
    elif typ == "luecke":
        n = len(re.findall(r"\{\{(\d+)\}\}", a.get("text", "")))
        if n == 0 or n != len(a.get("luecken", [])):
            err(where, f"luecke: {n} Platzhalter, aber {len(a.get('luecken', []))} Lösungslisten")
    elif typ == "zuordnen":
        if len(a.get("paare", [])) < 2:
            err(where, "zuordnen: mindestens 2 paare")
        lefts = [p[0] for p in a.get("paare", [])]
        if len(set(lefts)) != len(lefts):
            err(where, "zuordnen: linke Seiten müssen eindeutig sein")
    elif typ == "reihenfolge":
        if len(a.get("items", [])) < 2:
            err(where, "reihenfolge: mindestens 2 items")
    elif typ == "offen":
        if not a.get("musterloesung"):
            err(where, "offen: musterloesung fehlt")


def check_block(where, b):
    if b.get("t") not in BLOCKS:
        err(where, f"unbekannter Block {b.get('t')!r}")
    if b.get("t") == "bild" and not exists(b.get("src", "")):
        err(where, f"Bild fehlt: {b.get('src')}")
    for col in b.get("spalten", []):
        for bb in col:
            check_block(where, bb)


def check_topic_placement(where, topic, index):
    paths = {p["id"]: p for p in index.get("bildungswege", [])}
    path_id = topic.get("bildungsweg", "volksschule")
    if path_id == "volksschule":
        if not isinstance(topic.get("klasse"), int) or isinstance(topic.get("klasse"), bool) or not 1 <= topic["klasse"] <= 9:
            err(where, "klasse muss für die Volksschule 1–9 sein")
        return
    path = paths.get(path_id)
    if not path or path_id not in ("kanti", "bm"):
        return err(where, "unbekannter Bildungsweg")
    if "klasse" in topic or topic.get("stufen"):
        err(where, "Sekundarstufe II verwendet jahr statt klasse und keine Bez/Sek/Real-Stufen")
    year = topic.get("jahr")
    if year is not None and (not isinstance(year, int) or isinstance(year, bool) or year not in path["jahre"]):
        err(where, "ungültiges Ausbildungsjahr")
    if topic.get("fach") not in path.get("faecher", []):
        err(where, "Fach ist für diesen Bildungsweg nicht konfiguriert")
    for key, configured in (("ausrichtungen", path.get("ausrichtungen", [])), ("modelle", path.get("modelle", []))):
        values = topic.get(key, [])
        if not isinstance(values, list) or any(value not in {v["id"] for v in configured} for value in values):
            err(where, f"unbekannte {key}")
    focuses = topic.get("schwerpunkte", [])
    if not isinstance(focuses, list) or any(not isinstance(value, str) or not value.strip() for value in focuses) or (focuses and path_id != "kanti"):
        err(where, "ungültige Schwerpunktfach-Zuordnung")


def main():
    fix = "--fix" in sys.argv
    with open(os.path.join(CONTENT, "index.json"), encoding="utf-8") as f:
        index = json.load(f)
    faecher = {f["id"] for f in index["faecher"]}
    stufen = {s["id"] for s in index["stufen"]}
    paths = index.get("bildungswege", [])
    if paths:
        if {p.get("id") for p in paths} != {"volksschule", "kanti", "bm"} or len(paths) != 3:
            err("bildungswege", "Volksschule, Kanti und BM genau einmal konfigurieren")
        for path in paths:
            if not path.get("label") or not path.get("jahre"):
                err("bildungswege", "Bezeichnung und Ausbildungsjahre erforderlich")
            if any(fach not in faecher for fach in path.get("faecher", [])):
                err("bildungswege", "unbekanntes Fach")
    seen = set()
    total = {"themen": 0, "geplant": 0, "uebungen": 0, "pruefungen": 0}
    for t in index["themen"]:
        w = f"index/{t.get('id')}"
        if t["id"] in seen:
            err(w, "doppelte id")
        seen.add(t["id"])
        if t["fach"] not in faecher:
            err(w, f"fach {t['fach']!r} unbekannt")
        check_topic_placement(w, t, index)
        for s in t.get("stufen", []):
            if s not in stufen:
                err(w, f"stufe {s!r} unbekannt")
        if t.get("status") not in (None, "bereit", "geplant"):
            err(w, "unbekannter Themenstatus")
        if t.get("status") == "geplant":
            if t.get("datei"):
                err(w, "geplante Themen haben noch keine Inhaltsdatei")
            if fix:
                t["angebot"] = ["Geplant"]
            total["geplant"] += 1
            continue
        path = os.path.join(CONTENT, t["datei"])
        try:
            with open(path, encoding="utf-8") as f:
                topic = json.load(f)
        except Exception as e:  # noqa: BLE001
            err(w, f"Datei {t['datei']} nicht lesbar: {e}")
            continue
        lz_ids = {lz["id"] for lz in topic.get("lernziele", [])}
        for lz in topic.get("lernziele", []):
            if "videos" in lz:
                check_videos(f"{w}/lernziel/{lz['id']}", lz["videos"])
        for q in topic.get("quellen", []):
            if not exists(q["datei"]):
                err(w, f"Quelle fehlt: {q['datei']}")
        for k in topic.get("lernen", []):
            for b in k.get("bloecke", []):
                check_block(f"{w}/lernen/{k['id']}", b)
            for l in k.get("lernziele", []):
                if l not in lz_ids:
                    err(f"{w}/lernen/{k['id']}", f"lernziel {l!r} existiert nicht")
        for medium in topic.get("medien", []):
            src = medium.get("src", "")
            typ = medium.get("typ")
            extensions = {"lesen": ".html", "audio": ".m4a", "video": ".mp4"}
            if not medium.get("titel") or typ not in extensions:
                err(w, "medien: Titel und unterstützter Typ erforderlich")
            if not isinstance(src, str) or not re.fullmatch(r"material/[a-zA-Z0-9_./-]+", src) or ".." in src.split("/") or not exists(src):
                err(w, "medien: vorhandene lokale Materialdatei erforderlich")
            elif typ in extensions and not src.endswith(extensions[typ]):
                err(w, "medien: Dateityp passt nicht zur Wiedergabe")
            for l in medium.get("lernziele", []):
                if l not in lz_ids:
                    err(w, f"medien: unbekanntes Lernziel {l}")
        ids = set()
        for a in topic.get("uebungen", []):
            check_aufgabe(f"{w}/uebungen/{a.get('id')}", a, lz_ids)
            if a.get("id") in ids:
                err(w, f"doppelte Aufgaben-id {a.get('id')}")
            ids.add(a.get("id"))
        game = topic.get("lernspiel")
        if game and game.get("typ") == "wortschatz":
            if not game.get("titel") or not game.get("lehrmittel") or game.get("sprache") not in ("en", "fr"):
                err(w, "lernspiel: Worttrainer braucht Titel, Lehrmittel und Sprache en/fr")
            packs = game.get("pakete", [])
            if not packs:
                err(w, "lernspiel: Wortpakete fehlen")
            unit_ids = set()
            for unit in game.get("units", []):
                if not unit.get("id") or unit["id"] in unit_ids or not all(unit.get(k) for k in ("nummer", "titel", "thema", "beschreibung")):
                    err(w, "lernspiel: eindeutige Unit-ID, Nummer, Titel und Themenbeschreibung erforderlich")
                unit_ids.add(unit.get("id"))
            if unit_ids and not game.get("unitQuelle", {}).get("url", "").startswith("https://"):
                err(w, "lernspiel: Quelle der Unit-Übersicht fehlt")
            pack_ids = set()
            for pack in packs:
                if any(unit_id not in unit_ids for unit_id in pack.get("unitIds", [])):
                    err(w, "lernspiel: Wortpaket verweist auf unbekannte Unit")
                if not pack.get("id") or pack.get("id") in pack_ids or not pack.get("title"):
                    err(w, "lernspiel: eindeutige Paket-ID und Titel erforderlich")
                pack_ids.add(pack.get("id"))
                words = pack.get("words", [])
                word_ids = set()
                if not 2 <= len(words) <= 200:
                    err(w, "lernspiel: Wortpaket braucht 2 bis 200 Wörter")
                for word in words:
                    if not word.get("id") or word.get("id") in word_ids or not all(isinstance(word.get(k), str) and word[k].strip() for k in ("de", "foreign")):
                        err(w, "lernspiel: eindeutige Wort-ID, Deutsch und Fremdsprache erforderlich")
                    word_ids.add(word.get("id"))
                    if not all(isinstance(v, str) and v.strip() for v in word.get("alternatives", [])):
                        err(w, "lernspiel: ungültige Alternativübersetzung")
                    if not isinstance(word.get("deAlternatives", []), list) or not all(isinstance(v, str) and v.strip() for v in word.get("deAlternatives", [])):
                        err(w, "lernspiel: ungültige deutsche Alternativübersetzung")
        elif game and game.get("typ") == "recheninsel":
            legacy_games = ["schatz", "mauer", "sprung"]
            if not game.get("titel") or game.get("spiele") not in (legacy_games, ["bruecke", "waage", *legacy_games]):
                err(w, "lernspiel: Recheninsel braucht einen Titel und eine gültige Spieleliste")
        elif game:
            if not game.get("titel") or not game.get("aufgaben"):
                err(w, "lernspiel: Titel und Aufgaben erforderlich")
            for a in game.get("aufgaben", []):
                check_aufgabe(f"{w}/lernspiel/{a.get('id')}", a, lz_ids)
                if a.get("typ") not in ("mc", "zahl", "reihenfolge"):
                    err(w, "lernspiel: unterstützt mc, zahl und reihenfolge")
                if not a.get("station") or not a.get("erklaerung"):
                    err(w, "lernspiel: Station und Erklärung erforderlich")
        active = topic.get("aktiv")
        if active and active.get("typ") == "pythagoras":
            if not active.get("titel"):
                err(w, "aktiv: Titel erforderlich")
            routes = active.get("zielRouten", {})
            supported = {"dreieck", "flaechen", "thales", "rechnen", "alltag", "koordinaten", "raum", "fehler"}
            if not isinstance(routes, dict) or set(routes) != lz_ids:
                err(w, "aktiv: Simulator-Zuordnung für jedes Lernziel erforderlich")
            elif any(route not in supported for route in routes.values()):
                err(w, "aktiv: unbekannter Pythagoras-Simulator")
        elif active and active.get("typ") == "plus-minus-1000":
            if not active.get("titel"):
                err(w, "aktiv: Titel erforderlich")
            routes = active.get("zielRouten", {})
            if not isinstance(routes, dict) or set(routes) != lz_ids:
                err(w, "aktiv: Trainer-Zuordnung für jedes Lernziel erforderlich")
            elif any(route not in {"plus", "minus", "mauer"} for route in routes.values()):
                err(w, "aktiv: unbekannter Plus-Minus-Trainer")
        elif active:
            if not active.get("titel"):
                err(w, "aktiv: Titel erforderlich")
            for kind in ("startcheck", "fehler"):
                active_ids = set()
                tasks = active.get(kind, [])
                if not tasks:
                    err(w, f"aktiv/{kind}: Aufgaben fehlen")
                for a in tasks:
                    check_aufgabe(f"{w}/aktiv/{kind}/{a.get('id')}", a, lz_ids)
                    if a.get("id") in active_ids:
                        err(w, f"aktiv/{kind}: doppelte Aufgaben-id")
                    active_ids.add(a.get("id"))
                    if a.get("typ") not in ("mc", "zahl") or not a.get("erklaerung"):
                        err(w, f"aktiv/{kind}: mc/zahl mit Erklärung erforderlich")
            for card in active.get("erklaeren", []):
                if card.get("lernziel") not in lz_ids or not all(card.get(k) for k in ("id", "szene", "titel", "frage", "woerter", "kriterien", "muster")):
                    err(w, "aktiv/erklaeren: unvollständige Bildaufgabe")
                if card.get("szene") not in ("planeten", "mond", "gezeiten", "rotation", "jahreszeiten"):
                    err(w, "aktiv/erklaeren: unbekannte Szene")
        for ex in topic.get("pruefungen", []):
            pts = 0
            for a in ex.get("aufgaben", []):
                check_aufgabe(f"{w}/pruefung/{ex['id']}/{a.get('id')}", a, lz_ids)
                pts += max_punkte(a)
            print(f"  {t['id']} · {ex['titel']}: {len(ex['aufgaben'])} Aufgaben, {pts:g} Punkte, {ex.get('richtzeit')} Min.")
        angebot = [
            f"{len(topic.get('lernen', []))} Kapitel",
            f"{len(topic.get('uebungen', []))} Übungen",
            f"{len(topic.get('pruefungen', []))} Prüfung{'en' if len(topic.get('pruefungen', [])) != 1 else ''}",
        ]
        if game and game.get("typ") == "wortschatz":
            packs = game.get("pakete", [])
            angebot = ([f"{len(game['units'])} Units"] if game.get("units") else []) + [f"{sum(len(p.get('words', [])) for p in packs)} Wörter", f"{len(packs)} Wortpakete", "4 Spielarten"]
        if fix:
            t["angebot"] = angebot
        total["themen"] += 1
        total["uebungen"] += len(topic.get("uebungen", []))
        total["pruefungen"] += len(topic.get("pruefungen", []))
    if fix:
        with open(os.path.join(CONTENT, "index.json"), "w", encoding="utf-8") as f:
            json.dump(index, f, ensure_ascii=False, indent=2)
            f.write("\n")
    if errors:
        print("\n".join(f"✗ {e}" for e in errors))
        sys.exit(1)
    print(f"✓ {total['themen']} ausgearbeitete Themen, {total['geplant']} geplant, {total['uebungen']} Übungen, {total['pruefungen']} Prüfungen OK")


if __name__ == "__main__":
    main()

