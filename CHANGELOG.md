# Changes

## 1.1.0

Five new parts, now 21:

- **Continue on Your Phone** shows the page as a QR code on computers.
- **Keep My Draft** brings back what somebody wrote in a form. It never keeps passwords, codes or card numbers.
- **Swipe Row** is a list row with buttons behind it.
- **What's New** tells people once after an update what they can do now.
- **Settings Screen** is the whole settings page of an app in one element.

Better:

- **Install Button:** in Chrome and Edge from version 158 on computers it is there from the start, stays after a "no", and says "Open the App" once the app was installed. Your manifest needs an `id` for this.
- New functions for your own design: `checkForUpdate()`, `allowDirectInstall()` and `clearDrafts()`.
- The demo is online: https://pwalive.github.io/pwa-ui/. It has a list of all parts with an icon for each one, and shows where you are.

Nothing that worked in 1.0.0 has to be changed.

## 1.0.0

First version: 16 parts, 11 languages, React components and hooks, shadcn registry.
