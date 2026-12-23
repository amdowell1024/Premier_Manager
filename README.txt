PREMIER MANAGER 26/27 - put it on your iPhone (works on iOS 18)

You do this once: put the 9 game files on a free web address, then add
that address to your Home Screen. Afterwards it opens like an app, works
offline, and saves your career on the phone.

1. UNZIP
   In the Files app, tap the zip. You get a "premier-manager" folder with
   9 files: index.html, data.js, engine.js, ui.js, sw.js,
   manifest.webmanifest, icon-180.png, icon-192.png, icon-512.png

2. MAKE A FREE GITHUB ACCOUNT
   In Safari, go to github.com and sign up.

3. CREATE A REPOSITORY
   Tap + then "New repository". Name it premier-manager, choose Public,
   tick "Add a README file", then tap "Create repository".

4. UPLOAD THE GAME FILES
   In the repository, tap "Add file" then "Upload files".
   (If you can't see it: tap aA in the address bar, then
   "Request Desktop Website".)
   Choose files, open the premier-manager folder, tap Select, select all
   9 files, then tap Open and "Commit changes".

5. TURN ON GITHUB PAGES
   Settings > Pages. Under "Build and deployment", set Source to
   "Deploy from a branch", Branch to "main", folder "/ (root)", then Save.
   After a minute or two your game is live at:
       https://YOUR-USERNAME.github.io/premier-manager/

6. ADD IT TO YOUR HOME SCREEN
   Open that address in Safari. Tap Share, then "Add to Home Screen",
   then Add. Open the game from the new icon once while you're online.
   After that it works offline.

SAVES
- Your career saves automatically on the phone.
- Clearing Safari's website data, or deleting the Home Screen app, wipes
  the save. Back it up from More > Save & backup > Copy backup code, and
  paste the code into Notes. "Restore from code" brings it back on any
  device.

UPDATING LATER
Upload new versions of the files to the same repository, overwriting the
old ones. The app picks up the update the next time it opens online.
