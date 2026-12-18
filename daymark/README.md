# Daymark

A personal, installable to-do list. All app files are in public. There are no database, API key or build requirements.

## Publish on Vercel

1. Extract the ZIP. Open the daymark folder. It contains public, vercel.json and this guide.
2. From a terminal in that folder, with Node.js and npm installed, run `npx vercel --prod`. Sign in to your personal Vercel account when prompted. Follow the prompts for a new project, use the current folder and keep the included settings.
3. Alternatively, put the contents of daymark in the root of a GitHub repository. Open https://vercel.com/new and import the repository. Choose Other for the framework, leave the build command empty and set the output directory to public. Deploy.
4. Use the stable production domain on your phone. Each different domain has its own task storage. The Hobby plan is for personal, non-commercial use. Review https://vercel.com/docs/plans/hobby for current terms.

## Use on your phone

Open the production URL with an internet connection. In iPhone Safari, use Share, then Add to Home Screen. Enable Open as Web App if offered. In Android Chrome, open the menu and choose Add to Home screen or Install app. Launch it from the icon while online the first time to let the app cache its files. Open the menu and choose Settings to find these instructions again.

## Everyday use

- Choose Clear sample tasks in Settings for a clean start. You can keep the example lists, rename them or delete them.
- Enter a title and tap Add task. The default date is today, or tomorrow in Upcoming. Tap the calendar before adding to set a date, time, list and notes. A time is a label for planning and does not trigger a notification.
- Tap a task to edit. Tap the circle to finish or reopen it. Use the star to include a task in Important. Unfinished overdue tasks remain visible in Today.
- Open the menu and tap the plus next to My lists to create a list. Select a list and tap the pencil to edit it. On a desktop, press / to search.
- Tasks stay in this browser or installed app. There is no automatic sync. Clearing site data, removing an app or using private browsing can lose tasks. Export backups regularly from Settings. Keep JSON backups private. To move a list, export a backup from the original site, transfer the file, then use Restore backup on the destination. Restoring replaces all tasks and lists there.

## Updating

Keep the same domain to retain browser data. Edit files under public and increment the cache name in sw.js when changing the offline files. Keep private backups out of the deployment folder.
