# Setting up Kids Accounts

Steps 1 to 6 get the app running. Step 7 (notifications) is optional and can wait. Firebase moves its menus around now and then, so a name may differ slightly.

## 1. Make a new Firebase project

Go to https://console.firebase.google.com and create a project just for this app. **Don't reuse an existing one.** Step 3 replaces the project's database rules, which could break another app.

## 2. Create the two parent sign-ins

1. Open **Authentication**, click **Get started**, and turn on **Email/Password**.
2. On the **Users** tab, click **Add user** for each parent. Use a real email and a strong password.
3. Copy the **User UID** next to each parent. You need both in the next step.

Don't add the kids here. You'll do that inside the app.

## 3. Create the database and its rules

1. Open **Firestore Database** and click **Create database**. Choose production mode and a location near you.
2. Open the **Rules** tab and delete what's there.
3. Paste in everything from `firestore.rules`.
4. Replace `PASTE_FIRST_PARENT_UID` and `PASTE_SECOND_PARENT_UID` with the two UIDs. Keep the quote marks.
5. Click **Publish**.

These rules are what keep the money and pictures private, so don't skip this step or use "test mode."

## 4. Connect the app

1. In **Project settings > General**, under **Your apps**, click the web icon (`</>`) and register an app. Skip Firebase Hosting.
2. Firebase shows a block called `firebaseConfig`. Copy each value into `config.js`, between the quotes.

It's normal for these values to be public. They only say which project to talk to.

## 5. Put it on GitHub

1. Create a new **public** repository, such as `kids-accounts`.
2. Click **Add file > Upload files** and drag in everything from inside this folder, including the `functions` folder. `index.html` should sit at the top level.
3. Go to **Settings > Pages**. Choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute or two, the app is at `https://YOUR-NAME.github.io/kids-accounts/`.

Never put the kids' names, passcodes or your password in these files. All of that lives in Firebase.

## 6. Set up each phone

1. Open the link on the phone and **add it to the Home Screen first**. On iPhone, tap Share, then **Add to Home Screen**. On Android, open the Chrome menu, then **Add to Home screen**.
2. Open it from the new icon and sign in as a parent. The first time, it asks what your kids call you.
3. Under **Accounts**, add each child with a 4-number passcode.
4. On a child's own phone, go to **Settings > Wallets on this phone** and uncheck their sibling.
5. Tap **Lock**. The phone now shows the wallets.

A parent has to sign in once on every phone. Don't check "Keep me signed in" on a phone the kids use.

**Try this before adding real balances:** sign in as a child, record a small purchase with a picture, and ask to use savings. Approve it from your phone, then delete the test entries.

## 7. Notifications (optional)

This needs the pay-as-you-go plan. A family's use should fall within the free allowance, but setting a small budget alert in Google Cloud billing is a good idea.

1. In **Project settings > Cloud Messaging**, find **Web Push certificates** and click **Generate key pair**.
2. Paste the long key into `vapidKey` in `config.js`, and update that file on GitHub.
3. In the Firebase console, open **Cloud Shell** from the toolbar. It's a command window in your browser, so there's nothing to install.
4. Run these one at a time, with your own GitHub name and Firebase project ID:

```
git clone https://github.com/YOUR-NAME/kids-accounts.git
cd kids-accounts/functions
npm install
cd ..
firebase deploy --only functions --project YOUR-PROJECT-ID
```

5. If the first try fails with a permissions message, wait five minutes and run the last line again. New projects often need that.
6. If it asks how long to keep container images, press Enter to accept the default.
7. On each parent's phone, open the app from the Home Screen and go to **Settings > Turn on notifications**. Kids get a "Tell me when they answer" button after they send a request.

## If something goes wrong

- **"This account isn't listed as a parent":** the UID in the rules doesn't match. Check step 3, and click Publish again.
- **"That wasn't allowed":** the rules weren't pasted or published completely.
- **No wallets on a phone:** a parent needs to sign in there once, from the Home Screen icon.
- **A forgotten kid passcode:** go to Accounts, tap Edit next to the child, and you'll see it.
- **A forgotten parent password:** tap "Forgot password?" on the sign-in screen.
