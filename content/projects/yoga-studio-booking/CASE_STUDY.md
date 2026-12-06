# Sanggar Yoga Surabaya: booking, front desk and finance in one place

*A small yoga studio swaps WhatsApp threads, paper lists and a spreadsheet for one web app its customers, front desk and owner all use every day.*

## The problem

Sanggar Yoga Surabaya is a one-room studio with a dozen mats, a weekly timetable and a loyal group of regulars. Before this project, the whole studio ran on WhatsApp.

A customer would message to ask if there was space in Thursday's evening class. The desk would scroll back through the chat to count who had said yes, then wait for a photo of a bank transfer. Class packages were tracked by hand, so "how many classes do I have left?" meant opening a notebook. People booked and didn't pay, or paid and were forgotten.

The owner had the hardest view of all. To know whether a month had been good, she had to add up transfers, cash, rent and coach pay from three different places. Coach pay itself was worked out from the attendance list at the end of each month, a slow job that was easy to get wrong.

The studio wanted something simple for regulars, quick for a busy desk, and honest enough about money that the owner could trust the numbers.

## What we built

We designed and built one web app with three doors: one for customers, one for the front desk and one for the owner. It opens in any phone browser, with nothing to install, and works in Indonesian or English.

The rules that matter most live in the database rather than in the screens. A class can never take more people than it has mats, even if two people tap "book" for the last mat in the same second. A package credit can never be spent twice. Every change to someone's credits is written down with a reason. These guarantees are covered by 39 sets of automated tests.

Payments follow how the studio already worked: a local bank transfer. When a customer books, their seat is held for a set time. They transfer, tap "I have paid", and the desk confirms it. If nobody pays, the hold runs out by itself and the seat opens up again.

Messages still go through WhatsApp, because that's where the customers are. Instead of typing, the desk taps a button and a ready-written reminder, confirmation or payment request opens in WhatsApp.

## How each person uses it

### Customers

A customer opens the studio's website and sees this week's timetable: each class, its coach and level, and how many mats are left. They pick a class and either pay for that one class or use a credit from their package.

Their own page shows what matters at a glance: upcoming classes, credits left and the date their package expires. They can cancel, buy a package, use a voucher, or ask for a private one-to-one class with a coach they like. Signing in uses their WhatsApp number and a short PIN, with no email or password to remember.

### The front desk

The desk starts the day on one page, "Needs attention". It lists the transfers waiting to be checked, new private-class requests, members whose package runs out in the next few days, and tomorrow's classes that still need reminders.

Checking payments takes a tap: approve and the booking or package goes live, or reject with a reason. The timetable for the coming weeks comes from a weekly template, so nobody types classes in by hand. During class the desk marks who came, and if a class has to be cancelled, the app shows everyone affected so they can be moved or refunded.

### The owner

The owner has everything the desk has, plus a private finance area written in plain language.

The overview shows each month's income, costs and profit. It answers two questions that sound alike but aren't: how much money came in this month, and how much this month's classes earned.

The cash book lists every payment, refund and expense, with filters and an Excel export for the accountant. Coach pay is worked out from real attendance: the owner sets pay tiers (more people in class, more pay), adds a bonus or correction when needed, and the month's payroll is ready in minutes. Prices, packages, vouchers and booking rules are changed without a developer.

## Results

The platform went from first commit to launch in about four weeks and opened to customers with an opening voucher *(TODO confirm launch date and promo)*. Booking, payment checks and attendance moved out of WhatsApp threads and paper into one place *(TODO confirm)*. Because seat limits are enforced by the database, overbooking is no longer possible *(TODO confirm: no overbooked classes since launch)*. The owner now gets the monthly profit report and coach pay from the system instead of building them by hand *(TODO confirm)*.

The studio didn't have to change how it works: customers still pay by bank transfer and talk to the studio on WhatsApp. The app takes the counting, checking and chasing off the desk's hands, so the people at the desk have more time for the people on the mats.

*The names, numbers and records in the demo and screenshots are invented. The studio's real name and details have been changed.*
