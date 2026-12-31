#!/usr/bin/env python3
"""
Supervint — FULL (paginated) GSC pull for cluster analysis.

Supersedes the rowLimit cap in scripts/gsc-report.py: the 90-day query set is now
>5,000 rows and the API returns rows sorted clicks-desc, so a single 5,000-row pull
silently drops exactly the zero-click long-tail that cluster sums depend on.
This loops startRow until exhausted and writes every row to one JSON file.

Usage:
  /usr/bin/python3 scripts/gsc-full.py [days]            # default 90
  -> /Users/leeandrew/.hermes/cache/scratch/gsc_full.json  (queries / pages / date)

Needs /usr/bin/python3 (the repo default python3 lacks the google module).
"""
import json, sys, datetime, urllib.request, urllib.parse
from google.oauth2 import service_account
import google.auth.transport.requests

KEY = "/Users/leeandrew/.hermes/supervint-gsc-key.json"
SITE = "sc-domain:supervint.com"
SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"]


def creds():
    c = service_account.Credentials.from_service_account_file(KEY, scopes=SCOPES)
    c.refresh(google.auth.transport.requests.Request())
    return c


def q(c, start, end, dims, row_limit=25000, start_row=0):
    body = {"startDate": start, "endDate": end, "dimensions": dims,
            "rowLimit": row_limit, "startRow": start_row}
    url = ("https://searchconsole.googleapis.com/webmasters/v3/sites/"
           + urllib.parse.quote(SITE, safe="") + "/searchAnalytics/query")
    r = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST")
    r.add_header("Authorization", f"Bearer {c.token}")
    r.add_header("Content-Type", "application/json")
    return json.loads(urllib.request.urlopen(r, timeout=120).read()).get("rows", [])


def paginate(c, start, end, dims):
    out, sr = [], 0
    while True:
        rows = q(c, start, end, dims, 25000, sr)
        out.extend(rows)
        if len(rows) < 25000:
            break
        sr += 25000
    return out


def main():
    days = int(sys.argv[1]) if len(sys.argv) > 1 else 90
    end = datetime.date.today()
    start = end - datetime.timedelta(days=days)
    c = creds()
    data = {
        "start": start.isoformat(), "end": end.isoformat(),
        "queries": paginate(c, start.isoformat(), end.isoformat(), ["query"]),
        "pages": paginate(c, start.isoformat(), end.isoformat(), ["page"]),
        "date": paginate(c, start.isoformat(), end.isoformat(), ["date"]),
    }
    out = "/Users/leeandrew/.hermes/cache/scratch/gsc_full.json"
    json.dump(data, open(out, "w"))
    d = data["date"]
    cl = sum(r["clicks"] for r in d); im = sum(r["impressions"] for r in d)
    print(f"{data['start']}..{data['end']}  clicks {cl} | impr {im:,} | CTR {cl/im*100:.2f}% | "
          f"rows q={len(data['queries'])} p={len(data['pages'])} active_days={len(d)}")


if __name__ == "__main__":
    main()
