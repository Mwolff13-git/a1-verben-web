#!/usr/bin/env python3
"""Offline Voice27 transfer: independently approved exporter stage -> verified chunks -> new stage."""
import argparse
import base64
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
PIN = "a28b2ce1305005dd002b980bb235ed52a60fc10b16faa77aafb11c51076f822b"
# Sorted byte stream is deterministic; MP3 is already compressed.
CHUNK = 480 * 1024
MAX_TOTAL = 100 * 1024 * 1024
MAX_MP3 = 320 * 1024
MAX_REG = 900 * 1024
REG_STANDALONE = "modules/verb-exercise-recordings.js"
REG_EMBEDDED = "embedded/modules/verb-exercise-recordings.js"
REGS = {REG_STANDALONE, REG_EMBEDDED}
SCHEMA = "a1-voice27-byte-transport-v1"
EXPECTED = {"sentence_clips": 2618, "word_clips": 1177, "sentences": 2650, "words": 1197,
            "existingWordAliases": 78}
AUDIO = re.compile(r"audio/([0-9a-f]{24})\.mp3")
ID = re.compile(r"[0-9a-f]{24}")
SHA = re.compile(r"[0-9a-f]{64}")
GIT = re.compile(r"[0-9a-f]{40}")


class Hold(ValueError):
    pass


def check(ok, msg):
    if not ok:
        raise Hold(msg)


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def dump(value):
    return (json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False) + "\n").encode()


def strict(raw):
    def pairs(items):
        obj = {}
        for k, v in items:
            check(k not in obj, "Duplicate JSON field")
            obj[k] = v
        return obj
    def invalid(_):
        raise Hold("Invalid JSON numeric constant")
    return json.loads(raw.decode("utf-8"), object_pairs_hook=pairs, parse_constant=invalid)


def keys(obj, s):
    return type(obj) is dict and set(obj) == set(s.split())


def hex_valid(v, pattern=SHA):
    return type(v) is str and pattern.fullmatch(v) is not None


def no_symlink(path):
    check(not any(p.is_symlink() for p in (path, *path.parents)), "Symlink input/output refused")


def read(path, cap):
    no_symlink(path)
    check(path.is_file() and path.stat().st_size <= cap, f"Missing or oversized regular file: {path.name}")
    with path.open("rb") as f:
        raw = f.read(cap + 1)
    check(len(raw) <= cap, f"Oversized file: {path.name}")
    return raw


def new_output(path):
    no_symlink(path)
    check(path.is_absolute() and path.parent.is_dir() and not path.exists(),
          "Provide an absolute NEW output directory; never unpack over a checkout")


def path_cap(name):
    check(type(name) is str, "Non-string path")
    if AUDIO.fullmatch(name):
        return MAX_MP3
    if name in REGS:
        return MAX_REG
    raise Hold("Noncanonical or nonpublic transport path")


def validate_registries(sa_raw, emb_raw, ids, expected):
    def parse(data):
        prefix, suffix = b"export default ", b";\n"
        check(data.startswith(prefix) and data.endswith(suffix), "Wrong registry JS wrapper")
        value = strict(data[len(prefix):-len(suffix)])
        check(keys(value, "version sentences words existingWordAliases")
              and type(value["version"]) is int and value["version"] == 1, "Invalid registry object")
        check(all(type(value[k]) is dict and len(value[k]) == expected[k]
                  for k in ("sentences", "words", "existingWordAliases")), "Registry key counts mismatch")
        check(data == prefix + dump(value).rstrip(b"\n") + suffix, "Noncanonical registry encoding")
        return value
    a, b = parse(sa_raw), parse(emb_raw)
    legacy = a["existingWordAliases"]
    check(legacy == b["existingWordAliases"] and not set(legacy) & set(a["words"]) and
          all(type(v) is str and v and k != v and k.casefold() == v.casefold() for k, v in legacy.items()),
          "Changed legacy aliases")
    found = {}
    for field, kind in (("sentences", "sentence"), ("words", "word")):
        check(a[field].keys() == b[field].keys(), "Registry keys differ between sites")
        for k, v in a[field].items():
            check(k and keys(v, "text clip voice") and type(v["text"]) is str and v["text"] and
                  type(v["voice"]) is int and v["voice"] == 27 and type(v["clip"]) is str,
                  "Invalid recording row")
            match = AUDIO.fullmatch(v["clip"])
            check(match and match[1] in ids and (kind != "word" or k == v["text"]), "Wrong clip or word alias")
            rid = match[1]
            info = (kind, v["text"] if kind == "sentence" else v["text"].casefold())
            check(found.setdefault(rid, info) == info, "Clip has mismatched text/kind")
            check(b[field][k] == {**v, "clip": "shared-" + v["clip"]}, "Embedded registry is not exact path translation")
    check(set(found) == ids and Counter(x[0] for x in found.values()) ==
          {"sentence": expected["sentence_clips"], "word": expected["word_clips"]}, "Exact clip set/count mismatch")


def emit_pack(files, out, *, source_commit, public_base, raw_digest, review_digest,
              expected=EXPECTED, chunk_size=CHUNK):
    """Internal function takes PUBLIC payload bytes only; production CLI requires real private approval."""
    new_output(out)
    check(hex_valid(source_commit, GIT) and hex_valid(public_base, GIT)
          and hex_valid(raw_digest) and hex_valid(review_digest),
          "Missing exact archive/public base pin or independent audit/review digests")
    check(type(chunk_size) is int and 1 <= chunk_size <= CHUNK, "Invalid chunk size")
    files = sorted(files, key=lambda pair: pair[0])
    names = [k for k, _ in files]
    check(len(set(names)) == len(names) and REGS <= set(names), "Missing registry or duplicate path")
    ids = {m[1] for n in names if (m := AUDIO.fullmatch(n))}
    check(len(ids) == expected["sentence_clips"] + expected["word_clips"], "Incorrect number of MP3s")
    data = dict(files)
    validate_registries(data[REG_STANDALONE], data[REG_EMBEDDED], ids, expected)
    with tempfile.TemporaryDirectory(prefix=".voice27-pack-", dir=out.parent) as temp:
        dest = Path(temp) / "pack"
        dest.mkdir()
        m = {"schema": SCHEMA, "approval_sha256": PIN, "source_commit": source_commit,
             "raw_inventory_sha256": raw_digest, "review_sha256": review_digest, "public_base": public_base,
             "chunk_limit": chunk_size, "total_bytes": 0, "files": [], "chunks": []}
        buffer = bytearray()

        def flush():
            raw = bytes(buffer)
            name = f"chunk-{len(m['chunks']) + 1:04d}.b64"
            (dest / name).write_bytes(base64.b64encode(raw) + b"\n")
            old = m["chunks"][-1] if m["chunks"] else {"offset": 0, "bytes": 0}
            m["chunks"].append({"name": name, "offset": old["offset"] + old["bytes"],
                                "bytes": len(raw), "sha256": sha(raw)})
            buffer.clear()

        for name, raw in files:
            cap = path_cap(name)
            check(type(raw) is bytes and 0 < len(raw) <= cap, "Invalid payload size")
            offset = m["total_bytes"]
            m["total_bytes"] += len(raw)
            check(m["total_bytes"] <= MAX_TOTAL, "Pack too large")
            m["files"].append({"path": name, "offset": offset, "bytes": len(raw), "sha256": sha(raw)})
            mv = memoryview(raw)
            while mv:
                n = chunk_size - len(buffer)
                buffer.extend(mv[:n])
                mv = mv[n:]
                if len(buffer) == chunk_size:
                    flush()
        if buffer:
            flush()
        exact = dump(m)
        (dest / "transport.json").write_bytes(exact)
        new_output(out)
        dest.rename(out)
    return sha(exact), m


def stage_to_pack(stage, out, config, pilot_dir, pilot_scope, receipt, receipt_pin, source_commit, public_base):
    # No source or runtime dependency on the private exporter for PUBLIC unpack.
    sys.path.insert(0, str(ROOT / "export-prep"))
    import voice27_export as ex
    audit = strict(read(stage / "private-audit.json", 8 * 1024 * 1024))
    check(audit.get("schema") == "a1-voice27-export-audit-v1", "Wrong private export audit")
    inv, stats = audit["raw_inventory"], audit["mp3"]
    check(audit["review_sha256"] == receipt_pin and sha(dump(inv)) == audit["raw_inventory_sha256"],
          "Staged export/review/raw inventory do not match")
    ex.review(read(receipt, 1024 * 1024), receipt_pin, inv)
    ap, slots, pilots, lookup = ex.load_frozen(config, pilot_dir, pilot_scope)
    frozen = {r["id"]: {**r, "source": slot["slot"]} for slot in slots for r in slot["items"]}
    frozen.update({r["id"]: {**r, "source": "pilot"} for r in pilots})
    check(inv["corpus_sha256"] == ap["corpus_sha256"] and inv["approval_sha256"] == PIN
          and audit["intentional_holds"] == lookup["held"] and len(lookup["held"]) == 153
          and len(inv["items"]) == len(frozen) == 3795
          and {r["id"] for r in inv["items"]} == set(stats) == set(frozen), "Not the exact approved batch")
    for r in inv["items"]:
        check(all(r[k] == frozen[r["id"]][k] for k in ("kind", "text", "aliases", "source")),
              "Export inventory differs from frozen IDs/text")
    audio = stage / "stage-to-standalone" / "audio"
    no_symlink(audio)
    check({p.name for p in audio.iterdir()} == {rid + ".mp3" for rid in frozen}, "Missing or extra audio payload")
    check(all(type(meta) is dict and type(meta.get("bytes")) is int
              and 0 < meta["bytes"] <= MAX_MP3 and hex_valid(meta.get("sha256"))
              for meta in stats.values())
          and sum(m["bytes"] for m in stats.values()) <= MAX_TOTAL - 2 * MAX_REG,
          "Staged audio byte limits or metadata invalid")
    files = []
    for rid, meta in sorted(stats.items()):
        raw = read(audio / (rid + ".mp3"), MAX_MP3)
        check(sha(raw) == meta["sha256"] and len(raw) == meta["bytes"], "Transcoded MP3 changed after audit")
        files.append(("audio/" + rid + ".mp3", raw))
    regs = ex.registries({i: (None, row) for i, row in frozen.items()}, lookup)
    for side, dest in (("standalone", REG_STANDALONE), ("embedded", REG_EMBEDDED)):
        raw = read(stage / ("stage-to-" + side) / "verb-exercise-recordings.js", MAX_REG)
        check(raw == b"export default " + dump(regs[side]).rstrip(b"\n") + b";\n",
              "Staged registry changed from independently scoped export")
        files.append((dest, raw))
    return emit_pack(files, out, source_commit=source_commit, public_base=public_base,
                     raw_digest=audit["raw_inventory_sha256"], review_digest=receipt_pin)


def unpack(pack, out, index_pin, *, source_commit, public_base, expected=EXPECTED):
    new_output(out)
    exact = read(pack / "transport.json", 2 * 1024 * 1024)
    check(hex_valid(index_pin) and sha(exact) == index_pin, "Transport manifest differs from independently pinned SHA-256")
    m = strict(exact)
    check(keys(m, "schema approval_sha256 source_commit raw_inventory_sha256 review_sha256 public_base chunk_limit total_bytes files chunks")
          and exact == dump(m) and m["schema"] == SCHEMA and m["approval_sha256"] == PIN and
          hex_valid(public_base, GIT) and m["public_base"] == public_base
          and hex_valid(source_commit, GIT) and m["source_commit"] == source_commit
          and all(hex_valid(m[v]) for v in ("raw_inventory_sha256", "review_sha256"))
          and type(m["total_bytes"]) is int and 0 < m["total_bytes"] <= MAX_TOTAL
          and type(m["chunk_limit"]) is int and 1 <= m["chunk_limit"] <= CHUNK
          and type(m["files"]) is list and type(m["chunks"]) is list, "Invalid or unpinned transport scope")
    want = expected["sentence_clips"] + expected["word_clips"]
    check(len(m["files"]) == want + 2 and len(m["chunks"]) ==
          (m["total_bytes"] + m["chunk_limit"] - 1) // m["chunk_limit"] <= 1024, "Transport counts mismatch")
    nextoff, paths = 0, []
    for row in m["files"]:
        check(keys(row, "path offset bytes sha256") and type(row["offset"]) is int and row["offset"] == nextoff
              and type(row["bytes"]) is int and 0 < row["bytes"] <= path_cap(row["path"])
              and hex_valid(row["sha256"]), "Noncanonical file entry")
        paths.append(row["path"])
        nextoff += row["bytes"]
    check(nextoff == m["total_bytes"] and paths == sorted(set(paths)) and REGS <= set(paths), "Conflicting file paths/sizes")
    check({p.name for p in pack.iterdir()} == {"transport.json", *(f"chunk-{i:04d}.b64"
          for i in range(1, len(m["chunks"]) + 1))}, "Missing or unexpected transport file")
    with tempfile.TemporaryDirectory(prefix=".voice27-unpack-", dir=out.parent) as tmp:
        dest = Path(tmp) / "stage"
        dest.mkdir()
        off = 0
        with (Path(tmp) / "verified.bytes").open("w+b") as stream:
            for i, row in enumerate(m["chunks"], 1):
                limit = min(m["chunk_limit"], m["total_bytes"] - off)
                name = f"chunk-{i:04d}.b64"
                check(keys(row, "name offset bytes sha256") and row["name"] == name and
                      type(row["offset"]) is int and row["offset"] == off and
                      type(row["bytes"]) is int and row["bytes"] == limit and
                      hex_valid(row["sha256"]), "Noncanonical chunk entry")
                encoded = read(pack / name, 4 * ((limit + 2) // 3) + 1)
                raw = base64.b64decode(encoded.rstrip(b"\n"), validate=True)
                check(len(raw) == limit and encoded == base64.b64encode(raw) + b"\n"
                      and sha(raw) == row["sha256"], "Invalid chunk size/hash/encoding")
                stream.write(raw)
                off += len(raw)
            check(off == m["total_bytes"], "Incorrect total chunk size")
            stream.seek(0)
            regs, ids = {}, set()
            for row in m["files"]:
                raw = stream.read(row["bytes"])
                name = row["path"]
                check(len(raw) == row["bytes"] and sha(raw) == row["sha256"], "Transport payload hash mismatch")
                if name in REGS:
                    regs[name] = raw
                else:
                    ids.add(AUDIO.fullmatch(name)[1])
                place = dest / name
                place.parent.mkdir(parents=True, exist_ok=True)
                with place.open("xb") as f:
                    f.write(raw)
            check(not stream.read(1), "Trailing bytes")
            validate_registries(regs[REG_STANDALONE], regs[REG_EMBEDDED], ids, expected)
        new_output(out)
        dest.rename(out)
    return m


def main():
    sys.dont_write_bytecode = True
    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="mode", required=True)
    p = sub.add_parser("pack")
    p.add_argument("--stage", type=Path, required=True)
    p.add_argument("--config", type=Path, default=ROOT / "rollout-prep/rollout")
    p.add_argument("--pilot", type=Path, default=ROOT / "pilot-runner/qa/voice27/pilot-output")
    p.add_argument("--pilot-scope", type=Path, default=ROOT / "pilot-runner/qa/voice27/synthesis-slot.json")
    p.add_argument("--review", type=Path, required=True)
    p.add_argument("--review-sha256", required=True)
    u = sub.add_parser("unpack")
    u.add_argument("--pack", type=Path, required=True)
    u.add_argument("--transport-sha256", required=True)
    for x in (p, u):
        x.add_argument("--source-commit", required=True)
        x.add_argument("--public-base-sha", required=True, help="Independently verified exact public main SHA")
        x.add_argument("--out", type=Path, required=True)
    a = ap.parse_args()
    if a.mode == "pack":
        digest, m = stage_to_pack(a.stage, a.out, a.config, a.pilot, a.pilot_scope,
                                  a.review, a.review_sha256, a.source_commit, a.public_base_sha)
    else:
        digest = a.transport_sha256
        m = unpack(a.pack, a.out, digest, source_commit=a.source_commit, public_base=a.public_base_sha)
    print(json.dumps({"transport_sha256": digest, "files": len(m["files"]), "chunks": len(m["chunks"]),
                      "bytes": m["total_bytes"], "published": False}))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, KeyError, TypeError, AttributeError, RuntimeError) as err:
        print(f"STOP: {err}", file=sys.stderr)
        raise SystemExit(1)
