#!/usr/bin/env python3
"""
Connect a custom domain to Therootx in one command.

Usage:
  python3 tools/set-domain.py therootx.in
  python3 tools/set-domain.py www.therootx.in
  python3 tools/set-domain.py therootx.in --dry-run
  python3 tools/set-domain.py --check
  python3 tools/set-domain.py therootx.in --check

What it does:
  1. Replaces the old hardcoded base URL (auto-detected from index.html's
     canonical link, e.g. https://<user>.github.io/<repo>/) with
     https://<your-domain>/ in every public page + sitemap + robots + docs.
     This covers rel=canonical, og:url, og:image, twitter:image, JSON-LD,
     sitemap.xml <loc> entries and the robots.txt Sitemap line.
  2. Writes the CNAME file at the repo root (unless --no-cname).
  3. Prints the remaining manual steps (DNS records, GitHub Pages settings,
     Search Console, Supabase Auth URLs, optional analytics).

Options:
  --old URL     Previous base URL to replace (default: auto-detected from index.html)
  --dry-run     Show what would change; write nothing
  --check       Verify the domain is wired everywhere (never writes)
  --no-cname    Do not write/require the CNAME file
  --root DIR    Repo root folder (default: parent of this script)

Run it from the repo root, commit the changes and push. See README.md section 8.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

DEFAULT_OLD_BASE = "https://riyanxx960-ops.github.io/therootx/"
GITHUB_PAGES_IPS = [
    "185.199.108.153",
    "185.199.109.153",
    "185.199.110.153",
    "185.199.111.153",
]
GITHUB_DNS_TARGET = "riyanxx960-ops.github.io"
PLACEHOLDER_HOSTS = {
    "example.com",
    "www.example.com",
    "your-domain.com",
    "www.your-domain.com",
    "domain.com",
    "www.domain.com",
    "yourdomain.com",
    "www.yourdomain.com",
}
TARGET_EXTENSIONS = {".html", ".xml", ".txt", ".md"}
SKIP_DIRS = {".git", "vendor", "assets", "node_modules", "supabase"}


class DomainError(ValueError):
    pass


def normalize_domain(raw: str) -> str:
    """Accepts 'example.in', 'www.example.in', 'https://example.in/' -> hostname."""
    value = (raw or "").strip()
    if not value:
        raise DomainError("Please pass your domain, e.g. `therootx.in` or `www.therootx.in`.")
    if "://" not in value:
        value = "https://" + value
    parts = urlsplit(value)
    if parts.scheme not in ("http", "https"):
        raise DomainError("Only http/https domains are supported.")
    if parts.query or parts.fragment:
        raise DomainError("Pass only the domain name (no query string or #fragment).")
    if parts.path not in ("", "/"):
        raise DomainError(
            "Pass only the domain name — no folder or path, e.g. `therootx.in` (not `therootx.in/foo`)."
        )
    host = (parts.hostname or "").strip().lower().rstrip(".")
    if not host:
        raise DomainError("Could not read a domain name from that value.")
    try:
        host = host.encode("idna").decode("ascii")
    except UnicodeError as exc:
        raise DomainError("That domain contains characters that cannot be used in DNS.") from exc
    if host == "github.io" or host.endswith(".github.io"):
        raise DomainError(
            "That is a GitHub Pages address, not a custom domain. Pass the domain you bought "
            "(e.g. `therootx.in`)."
        )
    if host in PLACEHOLDER_HOSTS or host.endswith(".example"):
        raise DomainError("That looks like an example/placeholder domain. Pass your real domain.")
    labels = host.split(".")
    if len(labels) < 2:
        raise DomainError("That does not look like a domain (it needs a dot, e.g. `therootx.in`).")
    for label in labels:
        if not 1 <= len(label) <= 63:
            raise DomainError("Each part of a domain must be 1-63 characters long.")
        if not re.fullmatch(r"[a-z0-9](?:[a-z0-9-]*[a-z0-9])?", label):
            raise DomainError(
                f"`{label}` is not a valid domain part (use letters, digits and hyphens only)."
            )
    if len(labels[-1]) < 2 or labels[-1].isdigit():
        raise DomainError("The ending after the dot (.com, .in, …) looks invalid.")
    if len(host) > 253:
        raise DomainError("That domain is too long.")
    return host


def target_files(root: Path) -> list[Path]:
    """Public pages + sitemap/robots + docs at the repo root, plus demos/*.html."""
    files: list[Path] = []
    for path in sorted(root.iterdir()):
        if path.is_file() and path.suffix.lower() in TARGET_EXTENSIONS:
            if path.name == "CNAME":
                continue
            files.append(path)
    demos = root / "demos"
    if demos.is_dir():
        for path in sorted(demos.glob("*.html")):
            if path.is_file():
                files.append(path)
    return files


def detect_base_from_index(root: Path) -> str | None:
    index = root / "index.html"
    if not index.is_file():
        return None
    html = index.read_text(encoding="utf-8", errors="replace")
    match = re.search(
        r'<link\b(?=[^>]*\brel=["\']canonical["\'])[^>]*\bhref=["\'](https?://[^"\']+)["\']',
        html,
        re.IGNORECASE,
    )
    if not match:
        match = re.search(
            r'<link\b(?=[^>]*\bhref=["\'](https?://[^"\']+)["\'])[^>]*\brel=["\']canonical["\']',
            html,
            re.IGNORECASE,
        )
    if not match:
        return None
    href = match.group(1).strip()
    if not href.endswith("/"):
        href += "/"
    return href


def replace_base(text: str, old_base: str, new_base: str) -> tuple[str, int]:
    """Replace old_base (with trailing slash, and bare if followed by delimiter)."""
    old_slash = old_base if old_base.endswith("/") else old_base + "/"
    new_slash = new_base if new_base.endswith("/") else new_base + "/"
    count = text.count(old_slash)
    text = text.replace(old_slash, new_slash)
    old_bare = old_slash.rstrip("/")
    new_bare = new_slash.rstrip("/")
    pattern = re.compile(re.escape(old_bare) + r'(?=["\'#<\s])')
    text, extra = pattern.subn(new_bare, text)
    return text, count + extra


def read_cname(root: Path) -> str | None:
    cname = root / "CNAME"
    if not cname.is_file():
        return None
    text = cname.read_text(encoding="utf-8").strip()
    return text.splitlines()[0].strip() if text else ""


def check_site(root: Path, host: str, old_base: str | None, cname_required: bool) -> list[str]:
    problems: list[str] = []
    base = f"https://{host}/"
    pages = {
        "index.html": base,
        "home.html": base + "home.html",
        "terms.html": base + "terms.html",
    }
    for name, expected_url in pages.items():
        path = root / name
        if not path.is_file():
            problems.append(f"{name}: file missing")
            continue
        html = path.read_text(encoding="utf-8")
        canonical = re.search(r'<link\b[^>]*\brel=["\']canonical["\'][^>]*\bhref=["\']([^"\']+)["\']', html) or re.search(
            r'<link\b[^>]*\bhref=["\']([^"\']+)["\'][^>]*\brel=["\']canonical["\']', html
        )
        og_url = re.search(r'<meta\b[^>]*\bproperty=["\']og:url["\'][^>]*\bcontent=["\']([^"\']+)["\']', html) or re.search(
            r'<meta\b[^>]*\bcontent=["\']([^"\']+)["\'][^>]*\bproperty=["\']og:url["\']', html
        )
        if not canonical or canonical.group(1) != expected_url:
            problems.append(f"{name}: canonical is {canonical.group(1) if canonical else 'missing'!r}, expected {expected_url!r}")
        if not og_url or og_url.group(1) != expected_url:
            problems.append(f"{name}: og:url is {og_url.group(1) if og_url else 'missing'!r}, expected {expected_url!r}")
        if base not in html:
            problems.append(f"{name}: no absolute URLs use {base}")
    for name in ("index.html", "home.html", "terms.html"):
        path = root / name
        if path.is_file():
            html = path.read_text(encoding="utf-8")
            og_img = re.search(
                r'<meta\b[^>]*\bproperty=["\']og:image["\'][^>]*\bcontent=["\']([^"\']+)["\']', html
            ) or re.search(
                r'<meta\b[^>]*\bcontent=["\']([^"\']+)["\'][^>]*\bproperty=["\']og:image["\']', html
            )
            if not og_img or not og_img.group(1).startswith(base):
                problems.append(f"{name}: og:image is not under {base}")

    robots = (root / "robots.txt").read_text(encoding="utf-8") if (root / "robots.txt").is_file() else ""
    if f"Sitemap: {base}sitemap.xml" not in robots:
        problems.append(f"robots.txt: expected 'Sitemap: {base}sitemap.xml'")

    sitemap_path = root / "sitemap.xml"
    sitemap = sitemap_path.read_text(encoding="utf-8") if sitemap_path.is_file() else ""
    locs = re.findall(r"<loc>(.*?)</loc>", sitemap)
    if not locs:
        problems.append("sitemap.xml: no <loc> entries found")
    elif not all(loc.startswith(base) for loc in locs):
        bad = [loc for loc in locs if not loc.startswith(base)][:3]
        problems.append(f"sitemap.xml: {len(bad)}+ URLs not under {base} (e.g. {bad[0]})")

    if cname_required:
        cname = read_cname(root)
        if cname != host:
            problems.append(f"CNAME: {'missing' if cname is None else repr(cname)}, expected {host!r}")
    else:
        cname = read_cname(root)
        if cname and cname != host:
            problems.append(f"CNAME: contains {cname!r} but the site URLs use {host!r}")

    # Nothing anywhere should still point at an old base.
    old_bases = {DEFAULT_OLD_BASE}
    if old_base:
        old_bases.add(old_base if old_base.endswith("/") else old_base + "/")
    for path in target_files(root):
        text = path.read_text(encoding="utf-8", errors="replace")
        for old in sorted(old_bases):
            old_bare = old.rstrip("/")
            if old in text or re.search(re.escape(old_bare) + r'(?=["\'#<\s])', text):
                rel = path.relative_to(root)
                problems.append(f"{rel}: still contains old URL {old}")
                break
    return problems


def print_next_steps(host: str) -> None:
    base = f"https://{host}/"
    apex = host[4:] if host.startswith("www.") else host
    www = host if host.startswith("www.") else "www." + host
    print("\nNext steps (manual — accounts/DNS are not touched by this script):")
    print("\n1) DNS at your registrar (DNS settings / zone editor):")
    print("   A record      @        " + GITHUB_PAGES_IPS[0])
    for ip in GITHUB_PAGES_IPS[1:]:
        print("   A record      @        " + ip)
    print(f"   CNAME record  www      {GITHUB_DNS_TARGET}")
    print(f"   (If you use Cloudflare DNS, set these records to DNS-only / grey cloud while verifying.)")
    print("\n2) GitHub: repo → Settings → Pages → Custom domain → enter")
    print(f"   {host}")
    print("   → Save → wait for the DNS check ✓ → tick Enforce HTTPS.")
    print(f"   The CNAME file at the repo root already contains: {host}")
    print("\n3) Commit and push everything (pages, sitemap.xml, robots.txt, CNAME):")
    print('   git add -A && git commit -m "Connect custom domain ' + host + '" && git push')
    print("\n4) Verify after ~5-15 minutes (DNS can take longer):")
    print(f"   dig +short {host} A")
    print(f"   dig +short {www} CNAME")
    print(f"   curl -sI {base} | head -5")
    print("\n5) Google Search Console (after HTTPS works):")
    print("   Add a property for the new domain, verify it (put the HTML tag value in")
    print("   config.js → googleSiteVerification), then submit:")
    print(f"   {base}sitemap.xml")
    print("\n6) Only if you later turn on client login (loginEnabled: true) — Supabase →")
    print("   Authentication → URL Configuration:")
    print(f"   Site URL:      {base}")
    print(f"   Redirect URLs: {base}**, {base}auth.html?mode=login, {base}auth.html?mode=reset")
    print("\n7) Optional analytics (config.js):")
    print(f"   analytics.plausibleDomain = \"{apex}\"  (Plausible) or analytics.ga4 = \"G-XXXXXXXXXX\" (GA4).")
    print("   Leave both blank for no tracking. Details: README.md section 8.")
    print(f"\nThe old GitHub Pages URL will redirect to {base} once the custom domain is verified.")


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(
        description="Point Therootx at a custom domain (updates all hardcoded URLs + writes CNAME).",
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    parser.add_argument("domain", nargs="?", help="Custom domain, e.g. therootx.in or www.therootx.in")
    parser.add_argument("--old", help="Previous base URL to replace (default: auto-detected from index.html)")
    parser.add_argument("--dry-run", action="store_true", help="Show what would change; write nothing")
    parser.add_argument("--check", action="store_true", help="Verify the domain is wired everywhere (no writes)")
    parser.add_argument("--no-cname", action="store_true", help="Do not write/require the CNAME file")
    parser.add_argument("--root", help="Repo root folder (default: parent of this script)")
    args = parser.parse_args(argv)

    root = Path(args.root).resolve() if args.root else Path(__file__).resolve().parent.parent
    if not (root / "index.html").is_file():
        print(f"error: {root} does not look like the Therootx repo root (index.html missing).", file=sys.stderr)
        return 2

    try:
        if args.check and not args.domain:
            cname = read_cname(root)
            if not cname and not args.no_cname:
                print("error: no domain given and no CNAME file found. Pass your domain: `python3 tools/set-domain.py yourdomain.in`", file=sys.stderr)
                return 2
            host = normalize_domain(cname or (detect_base_from_index(root) or ""))
        else:
            if not args.domain:
                parser.print_usage(sys.stderr)
                print("error: pass your domain, e.g. `python3 tools/set-domain.py therootx.in`", file=sys.stderr)
                return 2
            host = normalize_domain(args.domain)
    except DomainError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 2

    new_base = f"https://{host}/"
    old_base = args.old or detect_base_from_index(root) or DEFAULT_OLD_BASE
    if not old_base.endswith("/"):
        old_base += "/"

    # ---------------- --check ----------------
    if args.check:
        # When already migrated, old_base == new_base: only scan for the legacy GitHub URL
        # (check_site always checks DEFAULT_OLD_BASE), never for the new base itself.
        old_for_check = None if old_base == new_base else old_base
        problems = check_site(root, host, old_for_check, cname_required=not args.no_cname)
        print(f"Checking custom domain wiring for {host} (base: {new_base}) ...")
        if problems:
            print(f"FAILED — {len(problems)} problem(s):")
            for item in problems:
                print("  - " + item)
            return 1
        print("OK — canonical, og:url, og:image, sitemap.xml, robots.txt and CNAME all match.")
        if old_base == new_base:
            print("Note: no legacy GitHub Pages URLs remain in the public pages or docs.")
        return 0

    # ---------------- migrate / dry-run ----------------
    if old_base == new_base:
        print(f"Site URLs already point to {new_base} — checking files and CNAME only.")
    files = target_files(root)
    changes: list[tuple[Path, int]] = []
    for path in files:
        text = path.read_text(encoding="utf-8")
        updated, count = replace_base(text, old_base, new_base)
        if count:
            changes.append((path, count))
            if not args.dry_run:
                path.write_text(updated, encoding="utf-8")

    cname_path = root / "CNAME"
    cname_before = read_cname(root)
    cname_needed = not args.no_cname and cname_before != host
    if cname_needed and not args.dry_run:
        cname_path.write_text(host + "\n", encoding="utf-8")

    mode = "DRY RUN — nothing written" if args.dry_run else "Updated"
    print(f"{mode}: {old_base}  →  {new_base}")
    if not changes:
        print("  No files needed a URL change.")
    for path, count in changes:
        rel = path.relative_to(root)
        print(f"  {rel}: {count} URL replacement{'s' if count != 1 else ''}")
    if args.no_cname:
        print("  CNAME: skipped (--no-cname)")
    elif cname_needed:
        action = "would write" if args.dry_run else "wrote"
        print(f"  CNAME: {action} {host!r}" + (f" (was {cname_before!r})" if cname_before else ""))
    else:
        print(f"  CNAME: already {host!r} — unchanged")

    if args.dry_run:
        print("\nDry run complete. Re-run without --dry-run to apply.")
        return 0

    # Safety net: verify the result immediately (unless --no-cname was used).
    problems = check_site(root, host, old_base if old_base != new_base else None, cname_required=not args.no_cname)
    if problems:
        print(f"\nWarning — {len(problems)} item(s) still need attention:")
        for item in problems:
            print("  - " + item)
        print("\nFix these before pushing (or run with --check after editing).")
        return 1

    print_next_steps(host)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
