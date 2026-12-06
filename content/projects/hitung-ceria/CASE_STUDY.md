# Hitung Ceria: a scheduling app for a busy tutoring centre

*A children's math tutoring centre in Surabaya. The client's name and data are withheld; the demo
runs on invented data under the name "Hitung Ceria".*

## The problem

The centre teaches math to children from playgroup to grade 6, in Indonesian and English. Families
prepay a month of lessons (8 hours) and choose when to come. Before this project, all of that ran
through WhatsApp and a paper register.

Every booking or change was a chat message that the front desk had to read, check against the
register and answer. Each family's remaining hours lived in a spreadsheet that drifted from
reality. Two people could book the same full hour. At the end of each month nobody was quite
sure who had paid, who had hours left over, and which lessons had really happened. Parents
heard how their child was doing only when they asked a teacher in person.

The owner wanted something families would actually use on their phones, that teachers could run
between lessons, and that the front desk could trust.

## What we built

One web app, installable on a phone like a normal app, with a different view for each person.

**Parents** see their child's hours as a simple bar: how many are already scheduled and how many
are still free to book. They can set a fixed weekly time or pick single lessons, and they see
how many seats are left in each hour. They can cancel until the day before and move a lesson
themselves. When a teacher writes a note after a lesson, the parent gets a notification on their
phone. Children earn points for each book they finish, and parents can see them grow.

**Teachers** open the day's roster, grouped by start time. For each child they tap present,
no-show or excused, and write a short note, which is required when the child attended. If two
teachers mark the same child at once, the second one sees what the first saved instead of quietly
overwriting it. They can also see each student's current book and the books they've finished.

**The front desk** starts from a dashboard: today's number of lessons, the busiest hour, and a list
of what needs doing, each item one tap from the screen where it gets done. That covers lessons not
yet marked, students running low on hours, families who haven't paid, and families with
notifications turned off. From there they record payments, give a month off (which cancels that
month's lessons and returns the hours), book makeup lessons, shorten or move lessons, add
closures, and manage the teacher rota and opening hours.

Two small tools save the front desk real time every day. One copies the day's schedule as text,
in the exact format the staff chat already used. The other builds a family's payment form as a
picture, ready to paste into their chat.

The centre also hands out physical workbooks. The app tracks copies on the shelf, which child is
on which book, and forecasts how many to reorder before anyone runs out.

## How it holds up

A booking app for money and children's time has to be right, not just pretty. A few choices made
the difference:

- **Hours are a ledger, not a number.** Every hour added, used, returned or corrected is its own
  entry that is never edited. Any balance can be explained line by line.
- **The rules live on the server.** The 24-hour booking notice, per-hour capacity, the midday break
  and the month-off rules are enforced in one tested layer. The screens mirror them but can't
  bypass them.
- **Nothing happens twice.** A booking or payment retried on a weak connection carries a key, so a
  second tap can't book a second schedule.
- **Each family sees only its own children.** The database itself enforces it, not just the code
  in front of it.
- **Bilingual and phone-first.** Every screen works in Indonesian and English and was designed for a
  parent's phone first.

Behind it is a single server with automatic deploys once the test suite passes (over 300 automated
tests). Backups run nightly and are encrypted before an off-site copy is stored.

## Results

The front desk no longer retypes the schedule, rebuilds the register or chases hours in a
spreadsheet. Families book and change lessons at any hour within the centre's rules, and they hear
about progress after every lesson instead of at the end of the term.

*TODO confirm with the client: number of active families and students, time saved per week at
the front desk, and any change in missed payments or double bookings since launch.*

## Our role

End to end, over about three months: planning the product with the owner, UX and visual design,
front end, API, database, hosting, backups, and ongoing support as the centre's rules evolve.

**Stack:** React and TypeScript, Node.js and Express, PostgreSQL with row-level security, Docker on
a single VPS, GitHub Actions, Web Push.
