---
layout: app
app: twocents
section: support
title: Two Cents Support
heading: Support
description: How to get help with Two Cents, answers to common questions, and what you need to run it.
---
## Get help

Found a bug or have an idea? Let us know.

{% include get-help.html data_note="your real budget figures" %}

In your report, say which device and OS version you're using, and the app version from **Settings → About**.

For problems with iCloud, Messages, Apple Wallet or another part of iOS, check [Apple Support](https://support.apple.com/) first.

## Frequently asked questions

### How do I share the budget with my spouse?

Go to **Settings → Invite Spouse** and send the invite in Messages. When your spouse opens it, your budget shows up on their phone. Sharing needs both of you signed in to iCloud.

### My spouse already made a budget of their own. What happens?

That's fine. Opening your invite switches them to the shared budget, and they can delete their old one under **Settings → Budgets** (swipe left). Leaving a shared budget, or deleting one you own, works the same way.

### How do I add Two Cents to our Messages thread?

In your conversation, tap **＋**, then **More**, then **Two Cents**.

### How do I log Apple Pay purchases automatically?

1. Add the [Log Wallet Transaction shortcut](https://www.icloud.com/shortcuts/05c7b5dda1ca43bab69aba12426843d8) (tap the link on your iPhone, then **Add Shortcut**).
2. Open **Shortcuts → Automation → ＋ → Transaction**.
3. Choose the cards to watch, keep **When I Tap**, and pick **Run Immediately**.
4. Add the **Run Shortcut** action, choose **Log Wallet Transaction**, and set its input to **Shortcut Input**.

Apple doesn't allow sharing automations, only shortcuts, so step 2 is always done by hand. Prefer not to use the shared shortcut? In step 4, add Two Cents' own **Log Wallet Transaction** action instead, and set **Amount**, **Merchant**, **Card or Pass** and **Name** from the Shortcut Input. The same steps are in the app under **Settings → Siri, Shortcuts & Apple Wallet**.

### Can I import transactions from Apple Card or my bank?

Yes. Export transactions from Wallet (**Apple Card → Card Balance → Export Transactions → CSV**), or download a CSV from your bank, and share it to Two Cents. A preview shows every purchase with a category already picked before anything is imported. If your bank has no CSV export, share a PDF statement instead.

### Does Two Cents cost anything?

No. Two Cents is free, with no accounts and no ads.

### How do I stop sharing or delete my data?

Stop sharing from **Settings → Invite Spouse → Stop Sharing**. To remove everything, delete the app's data in **Settings → [your name] → iCloud → Manage Storage**. See the [privacy policy](../privacy/) for details.

## Requirements

- iPhone (including iPhone Duo) or iPad with iOS / iPadOS 27 or later
- Apple Watch with watchOS 11 or later (optional)
- Mac with macOS 15 or later (optional)
- iCloud turned on. Sharing needs both people signed in to iCloud.
- Apple Pay logging needs a card in Apple Wallet and a Shortcuts automation.
