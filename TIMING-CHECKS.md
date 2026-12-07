# 20 timing checks

Rule: walk there, wait, do the activity, walk back, add the buffer. It must end by the return time.
Check each row by hand and tick it. Data is made up.

| # | Place | Arrive | Back by | Buffer | Expected | Working | Checked |
|---|---|---|---|---|---|---|---|
| 1 | anyaman | 10:00 | 14:00 | 30 | fits | ends 12:00 + 12 back + 30 = 12:42 | ☐ |
| 2 | anyaman | 10:00 | 12:42 | 30 | fits | ends exactly at the deadline 12:42 | ☐ |
| 3 | anyaman | 10:00 | 12:41 | 30 | late-return | 12:42 is 1 min after 12:41 | ☐ |
| 4 | anyaman | 10:18 | 14:00 | 30 | fits | 10:18 + 12 = 10:30, just in time | ☐ |
| 5 | anyaman | 10:19 | 14:00 | 30 | missed-start | 10:19 + 12 = 10:31, starts 10:30 | ☐ |
| 6 | anyaman | 10:00 | 12:30 | 15 | fits | 12:00 + 12 + 15 = 12:27 | ☐ |
| 7 | tanahliat | 10:00 | 14:00 | 30 | fits | 13:00 + 15 + 30 = 13:45 | ☐ |
| 8 | tanahliat | 10:00 | 13:30 | 30 | late-return | 13:45 is after 13:30 | ☐ |
| 9 | tanahliat | 11:16 | 15:00 | 30 | missed-start | 11:16 + 15 = 11:31, starts 11:30 | ☐ |
| 10 | makteh | 10:00 | 11:08 | 30 | late-return | 10:08 to 10:38, + 8 + 30 = 11:16, after 11:08 | ☐ |
| 11 | makteh | 10:00 | 11:16 | 30 | fits | 10:38 + 8 + 30 = 11:16 | ☐ |
| 12 | makteh | 14:22 | 17:00 | 30 | fits | 14:30 to 15:00, closes 15:00 | ☐ |
| 13 | makteh | 14:23 | 17:00 | 30 | closed | 14:31 + 30 = 15:01, after closing | ☐ |
| 14 | makteh | 06:00 | 09:00 | 30 | fits | waits until 7:00, ends 7:30, + 8 + 30 = 8:08 | ☐ |
| 15 | mural | 10:00 | 11:10 | 30 | fits | 10:10 to 10:30, + 10 + 30 = 11:10 | ☐ |
| 16 | mural | 10:00 | 11:09 | 30 | late-return | 11:10 is after 11:09 | ☐ |
| 17 | ladang | 10:00 | 14:00 | 30 | late-return | 13:30 + 20 ride + 30 = 14:20 | ☐ |
| 18 | ladang | 10:00 | 14:20 | 30 | fits | 13:30 + 20 + 30 = 14:20 | ☐ |
| 19 | ladang | 12:11 | 16:00 | 30 | missed-start | 12:11 + 20 = 12:31, starts 12:30 | ☐ |
| 20 | kopilorong | 10:00 | 18:00 | 30 | unconfirmed | hours not confirmed, whatever the time | ☐ |
