# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro (static output), TypeScript, no client framework, deployed to GitHub Pages by GitHub Actions. Chosen by the user in the brief.

## Users

Owners of Indonesian small and medium businesses (cafés and bakeries, studios, tutoring centres, shops) who run their day on WhatsApp threads, paper registers and spreadsheets, and are deciding whether to hire Solaris to build software for them. Mostly reading on a phone, often between other work. Not technical: they judge by whether they recognise their own problem and whether the thing visibly works.

## Product Purpose

The Solaris portfolio site shows real projects as case studies with a working demo of each, so an owner can try the software as their staff, their customers or themselves before they get in touch. Success: the visitor recognises their own business in a project, tries a demo, and emails Solaris.

## Positioning

Every project comes with a live demo of the real software running on invented sample data, one button per role (owner, front desk, staff, parent, customer). A competitor's portfolio shows screenshots; this one lets the visitor use the thing.

## Operating Context

- Pitch: "We build the software that runs your business: bookings, staff, payments and reports, on any phone."
- Services sold: custom web apps, and business automation (for example syncing to Google Sheets, scheduled jobs and reports). Nothing else is offered on the site.
- Contact: email `solaris.automate@gmail.com` (mailto). No form, no backend.
- Languages: English (default, at `/`) and Bahasa Indonesia (at `/id/`).
- Projects arrive as export folders (project.json, CASE_STUDY.md, demo/, screenshots/, assets/, EXPORT_NOTES.md). The export format is the contract: a new project is a dropped-in folder and a rebuild.

## Capabilities and Constraints

- Static site on GitHub Pages at `https://solaris-automate.github.io/` (base `/`). Demos live at `/demos/<slug>/`.
- No tracking, no cookies, no third-party requests.
- Demos are never edited; a broken demo is reported as a problem with its export.
- Clients are anonymised. Client names, internal product names and real data never appear.
- Legacy pages `privacy.html`, `terms.html`, `data-deletion.html`, `onboarding.html` stay at their URLs unchanged (registered with Meta for the WhatsApp Business service).
- Outcome lines marked "TODO confirm" are hidden until confirmed.
- Undecided: an About text beyond what the exports prove (team size, location, founding year are unknown and must not be invented).

## Brand Commitments

- Name: Solaris. No logo exists; a wordmark is set in type.
- From the brief: "let the work be the colour". A restrained neutral base and strong type, with generous screenshots. Each project page is tinted by that project's colours from project.json. Dark mode ships.

## Evidence on Hand

- Three case studies with screenshots, project colours and working demos: staff attendance for a bakery (`fnb-staff-attendance`), a tutoring centre scheduling app (`hitung-ceria`), a yoga studio booking and back office (`yoga-studio-booking`).
- No testimonials, client logos, metrics or press. Do not fabricate any. Outcomes marked TODO are not evidence.

## Product Principles

1. Show, then tell: a working demo beats a paragraph.
2. Speak the owner's language: name the chore the software removed, not the technology.
3. The work carries the colour; Solaris carries the type.
4. Honest by default: sample data is labelled as sample data, unconfirmed results are not shown.

## Accessibility & Inclusion

WCAG 2.2 AA, keyboard navigable, alt text from screenshot captions, responsive down to 360px, touch targets at least 44px, plain language for non-technical readers, Lighthouse 95+ in every category on home and project pages.
