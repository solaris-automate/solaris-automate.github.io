# Fair, provable attendance for a busy bakery

*A bakery and coffee kitchen in Surabaya. The client's name and data are withheld; the demo
runs on invented data under the name "Surya Bakery".*

## The problem

The bakery runs two teams, baristas and kitchen staff, on morning and afternoon shifts. Some
are part-timers who work an 8-hour day with a break. Others are university students who work 5
hours, often split around their classes.

Attendance ran on trust and memory. Nobody could show who actually arrived when. Breaks drifted
past their half hour without anyone noticing. At the end of every month the owner rebuilt each
person's hours and lateness from chat messages and scraps of paper, then worked out the fines
for being late by hand. It took hours, it was easy to get wrong, and staff had no way to check
the numbers themselves.

The owner wanted something staff would use on their own phones without training, that could
not be cheated by a friend clocking in for someone else, and that would hand over the month's
numbers already worked out.

## What we built

One web app that opens in any phone's browser, with two views: one for staff and one for the
owner.

**For staff**, signing in is just picking your name and typing a 4-digit PIN on a big keypad. No
email, no password to forget. Clocking in takes a photo with the phone's camera, inside the app,
so an old picture from the gallery can't be used. At the same moment the app checks the phone's
location and only allows the clock-in inside a set radius around the shop.

Part-timers start and end their breaks the same way. Students can clock out for a class and clock
back in later the same day, and both stretches count. Anyone off sick or on leave records it
with a short note instead. The week's rota is one tap away from the sign-in screen.

**For the owner**, the app answers the everyday questions straight away:

- **Who is working today?** Staff are listed by team, with a note of anyone who came in late or
  came back late from a break. Any past date can be picked too.
- **How did each person do this month?** A recap shows days present, on leave, sick or absent,
  total hours worked, minutes late and the fine owed. Opening a name shows every day: arrival and
  departure, break times, and the photos and location behind each one.
- **Who works when?** The owner sets the hours each type of employee must work, the length of
  a break, each shift's start time, and who works which shift each weekday.

Every hour, the system also copies the data into the owner's Google Sheet, with a separate
monthly page for each employee, so the familiar spreadsheet stays up to date without anyone
retyping it.

## How the rules work

The rules are applied the same way every time, so nobody has to argue about them:

- **Lateness** is measured against the shift the person was scheduled for. Up to 5 minutes is
  forgiven, 6 to 15 minutes is a fixed fine, and beyond that the fine grows by the minute.
- **Breaks** have an allowance (30 minutes by default). Minutes over it are taken off paid time
  and fined once.
- **Paid hours** are the time between clocking in and out, minus any break overrun.
- **Very short sessions** are caught. Clocking out within the first hour asks whether the
  clock-in was a mistake and offers to cancel it.

## Built to be trusted

Because pay depends on these numbers, we made them hard to tamper with:

- The rules live on the server, not in the phone. The app only displays what the server decided,
  so editing the app cannot change a fine.
- The phone's location is checked on the phone for instant feedback and again on the server, so a
  faked request from elsewhere is refused.
- A double tap on "Clock In" can never create two open shifts. The database itself refuses the
  second one.
- PINs are stored scrambled, so even someone with database access cannot read them. Repeated wrong
  guesses lock that name for 15, then 30, then 60 minutes.
- Attendance photos are private. The owner sees them through links that expire after 60 seconds,
  and photos older than six months are deleted automatically while the attendance record itself
  is kept.

## Results

- Every clock-in, clock-out and break now comes with a photo and a location the owner can check.
- Lateness, break overruns, paid hours and fines are worked out by the system, so the monthly
  recap no longer has to be pieced together by hand.
- The owner's Google Sheet stays current on its own, every hour.
- TODO confirm: how many staff use it daily, and since when.
- TODO confirm: time saved on the monthly recap and payroll.
- TODO confirm: any change in late arrivals since lateness and fines became visible to everyone.

## Try it

The demo opens with a role picker. Browse the owner's month of recaps, shifts and rota, or clock
in as a staff member with a simulated camera, take a break or start a second session. Changes
last until you reload, and every name, time, photo and place is invented.
