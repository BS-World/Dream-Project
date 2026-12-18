import csv

totals = {}
skipped = 0
with open("scores.csv", encoding="utf-8-sig", newline="") as source:
    for row in csv.DictReader(source):
        track = (row.get("track") or "").strip().lower()
        try:
            score = int(row.get("score") or "")
        except ValueError:
            skipped += 1
            continue
        if not track or not 0 <= score <= 10:
            skipped += 1
            continue
        totals[track] = totals.get(track, 0) + score

for track in sorted(totals):
    print(track, totals[track])
print("skipped", skipped)
