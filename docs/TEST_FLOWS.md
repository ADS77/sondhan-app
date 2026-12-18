# Sondhan test flows

How to test the whole system by hand, with the app on one or more phones and the server on a development computer.
Each flow lists the steps and what you should see. Flows 1 to 5 build on each other, so do them first and in order.

- **Short on time?** Do flows 1 to 5. They cover the main path from sign-up to a confirmed donation.
- **Before a release:** do all flows, on a real Android phone and a real iPhone.
- Fill in the [result sheet](#result-sheet) as you go.

## 1. Setup

### Server

1. Copy `.env.example` to `.env` in the server folder and fill in the values.
2. Start the services: `cd Docker && docker compose --env-file ../.env up -d`
3. Start the server from the server folder: `./mvnw spring-boot:run -DskipTests`
4. After a server update that adds search fields, refresh the donor search once as an admin:
   `POST /sondhan/es/users/reindex`. Donors indexed before then lack ratings, donation counts and checked
   reports until they change.

The server listens on `http://localhost:8088/sondhan`. It starts in development mode unless told otherwise.

### App

1. In the app's `.env`, set the server address:

   | Running on | `EXPO_PUBLIC_API_BASE_URL` |
   |---|---|
   | Android emulator | `http://10.0.2.2:8088/sondhan` |
   | Real phone, same Wi-Fi | `http://<computer's address>:8088/sondhan` |

2. Start the app with `npx expo start`.

### Good to know

- **Email codes:** in development mode the code `123456` always works, once a code was requested. Real codes only arrive if the mail account in the server's `.env` works.
- **Notifications:** push is off by default. Check the notification list inside the app.
- **Photos and files:** the phone must be able to reach the file storage. Its address is `MINIO_ENDPOINT` in the server's `.env`, and by default both the address and the Docker port only work on the computer itself. Change both to test uploads from a phone. You also need a native build that contains the file and photo pickers.
- **Points** appear about 30 seconds after the action. Pull down or reopen the screen.

### Test accounts

Create these four with flow 1. Give them locations within 10 km of each other.

| Name | Blood group | Option at sign-up | Used for |
|---|---|---|---|
| Rita Requester | B+ | Request only | Asks for blood |
| Dan Donor | B+ | I can donate | Main donor |
| Dora Donor | O+ | I can donate | Second donor (can give to B+) |
| Adam Admin | any | Request only | Admin area |

Two phones or emulators make this much easier: one for Rita, one for the donors.

**Make Adam an admin.** Email addresses are stored encrypted, so look the account up by name:

```sql
SELECT id, first_name, last_name FROM app_user WHERE first_name = 'Adam';

INSERT INTO user_roles (user_id, role_id)
SELECT '<Adam''s id>', id FROM roles WHERE name = 'ROLE_SYSTEM_ADMIN';
```

Sign out and in again. **Admin tools** now appears on the profile.

### The 90-day rule

A donor can give only once every 90 days. After a confirmed donation, that account cannot be used as a donor again.
For the next flow, either create a new donor or move the old donation back with the first shortcut in [Time shortcuts](#time-shortcuts).

## 2. Main flows

### Flow 1: Sign up and sign in

| # | Do | Expect |
|---|---|---|
| 1.1 | Open the app, tap **Get started**, try to continue with empty fields | The missing fields are marked |
| 1.2 | Enter a weak password such as `password` | While you type, a line under the field names only the rules still missing, and it disappears once all are met. It turns red when you leave the field too early. It needs 8 to 72 characters with a capital, a small letter, a digit and a special character, and no spaces |
| 1.2a | Tap **Terms of Use** and **Privacy Policy** above the button, then go back | Each page opens. The box stays as it was and the form keeps what you entered. Both pages also open from **Profile → Help & support** |
| 1.2b | Open **District**, search `cumil`, pick **Comilla**. Open **City/Upazila** and scroll to the end | The search finds the district by its official name too. The last row stays above the phone's buttons and can be tapped |
| 1.3 | Fill in everything but leave the 18+ and Terms box empty | The account is not created |
| 1.4 | Tick the box and tap **Create account** | The code screen opens |
| 1.5 | Enter a wrong code | "OTP is incorrect" or a similar message |
| 1.6 | Enter the right code | You are signed in and see Home |
| 1.7 | Close the app completely and open it again | Still signed in |
| 1.8 | Sign out, then sign in with a wrong password | Refused, without saying whether the account exists |
| 1.9 | Sign in with the right password | Home opens |
| 1.10 | Sign out, tap **Forgot password?**, enter the code and a new password | The new password works, the old one does not |
| 1.11 | Sign in on two phones. On one, use **Profile → Security & password → Change password** | The other phone is signed out |

Codes are valid for 3 minutes. Five wrong codes lock the account for 15 minutes, so do that check last, with a spare account.

### Flow 2: Request blood

Signed in as Rita.

| # | Do | Expect |
|---|---|---|
| 2.1 | Tap **Request blood** on Home and choose a date in the past | Refused |
| 2.2 | Choose a date more than 30 days ahead | Refused |
| 2.3 | Fill in a request: within 24 hours, B+, 1 unit, hospital near the donors. Tap **Review request** | All details are shown correctly |
| 2.4 | Go back to the form | Everything you typed is still there |
| 2.5 | Submit, then tap **Yes, notify** | The success screen opens |
| 2.6 | Tap **Track request** | The request is open and has no donor yet |
| 2.7 | As Dan, wait up to a minute and open the notifications | There is an alert for the request |
| 2.8 | As Dan, open the request | Blood group, hospital and time are shown. The patient's name is not |
| 2.9 | As Rita, create two more requests, then a fourth | The fourth is refused: 3 active requests is the limit. Cancel the two extra ones |
| 2.10 | As Rita, create an A+ request | Dora (O+) gets an alert, Dan (B+) does not. On Dan's Home the request is not listed. Keep it for 3.7 |

### Flow 3: Find and invite a donor

| # | Do | Expect |
|---|---|---|
| 3.1 | As Rita, open **Donors**, choose B+ and a 10 km radius | Dan is listed. Rita is not |
| 3.1a | Search again with **Include compatible groups** on, then off | On: Dora (O+) appears under "Other groups that can give to B+", because fewer than 3 B+ donors were found (**Units needed** 1, plus 2). Off: only Dan. The switch is not shown for O−. Opened with **Find donors** from a 2-unit request, **Units needed** shows 2, cannot be changed, and the limit is 4 |
| 3.1b | Open **More filters**, pick **Most donations**, then **3+**, then **Clear filters** | The label counts the choices. With 3+, only donors with at least 3 donations who show their count are found. Cards show stars and donations where known |
| 3.2 | Open Dan's profile | Donations, rating and badges are shown. No phone number or email |
| 3.3 | Send the request to Dan | The profile shows that he was invited |
| 3.4 | As Dan, open **Blood request for you** from the notification and tap **Ask for info** | The question is sent. A second one is not possible until Rita answers |
| 3.5 | As Rita, open **Donor response** and answer | Dan is notified and sees the answer |
| 3.6 | Invite Dora as well. As Dora, tap **Decline** and choose a reason | Rita sees the invitation as declined |
| 3.7 | As Rita, open Dan's profile and send him the A+ request from 2.10 | Refused: "B+ blood cannot be given to a patient who needs A+." Cancel the A+ request |

### Flow 4: Accept, chat and schedule

| # | Do | Expect |
|---|---|---|
| 4.1 | As Dan, tap **Accept request** within 15 minutes of the alert | Accepted. Rita is notified |
| 4.2 | As Dan, open the request | The patient's name is now visible |
| 4.3 | As Rita, search for B+ donors again | Dan is no longer listed, because he is busy |
| 4.4 | As Rita, create a second request. As Dan, try to accept it | "You have already accepted another request…" |
| 4.5 | Open **Chat** on both phones and send messages both ways | Messages appear on both, in order and once |
| 4.5a | Send a message while the other person is on another page | The number appears on the **Activity** tab and on the chat button there. The message is not in the notification list |
| 4.6 | Share a phone number from the chat | The app asks first. The number appears only after **Share number** |
| 4.7 | Turn off Wi-Fi and mobile data, send a message, turn them on again | A clear error or a retry, and no lost or doubled message |
| 4.8 | Tap **Schedule**. Change the time to one within 24 hours | The form starts with the time the requester needs the blood. A later time shows a warning, a past time is refused. Both see the appointment. The reminder arrives within the hour |

### Flow 5: Donate, confirm and rate

| # | Do | Expect |
|---|---|---|
| 5.1 | As Dan, tap **Mark donation complete**, then **Submit as completed** and **Yes, submit** | "Submitted". Rita is notified |
| 5.2 | As Rita, open the request, tap **Confirm donation** and give 5 stars | The request is completed |
| 5.3 | As Dan, open **Donation history** | The donation is listed. Rita's stars are not visible yet |
| 5.4 | As Dan, tap **Rate the requester** and give 5 stars | Both are notified of the rating they received |
| 5.5 | Open the old chat | "This chat is closed. You can still read the messages." |
| 5.6 | As Dan, try to accept Rita's second request from step 4.4 | "Donors need 90 days between two donations…" with a date |
| 5.7 | As Rita, search for B+ donors | Dan is not listed. His profile cannot be opened from a search |
| 5.8 | Check both **Points** screens | See below |

Points for this flow, if neither account had points before. If Dan accepted later than 15 minutes after the first alert or invitation, he gets 20 (within 1 hour) or 10 (within 6 hours) instead of 30. Other actions, such as completing a profile, add more.

| Dan | Points | Rita | Points |
|---|---|---|---|
| Donation | 100 | Request completed | 20 |
| Accepted within 15 minutes | 30 | Answered the claim within 24 hours | 10 |
| Urgent request | 20 | Rated the donor | 5 |
| First donation | 50 | Good rating from the donor | 5 |
| 5 stars | 20 | | |
| **Total** | **220** | **Total** | **40** |

Dan's level is now **Helper**, and **First Donation** is on the Badges screen with a notification.

## 3. Other request flows

### Flow 6: A request for several units

| # | Do | Expect |
|---|---|---|
| 6.1 | As Rita, request 2 units and let the first donor accept | The request shows 1 of 2 donors and keeps searching |
| 6.2 | Let the second donor accept | 2 of 2. No one else can accept |
| 6.3 | Open the chats as Rita | One separate chat per donor |
| 6.4 | Complete and confirm the first donation | The request stays open for the second donor |
| 6.5 | Complete and confirm the second donation | The request is completed |

### Flow 7: Withdraw, cancel and expire

| # | Do | Expect |
|---|---|---|
| 7.1 | As a donor who accepted, tap **Withdraw from request** and choose a reason | Rita is notified. The request searches again. The chat is closed |
| 7.2 | As the same donor, try to accept it again | Refused |
| 7.3 | As Rita, cancel a request that a donor has accepted | The donor is notified and is free to accept another one |
| 7.4 | Let an open request run out ([shortcut](#time-shortcuts)) | Within a minute it is expired and Rita is notified |
| 7.5 | Let an invitation run out ([shortcut](#time-shortcuts)) | Within 15 minutes it is expired and cannot be accepted |

### Flow 8: Repeated alerts

| # | Do | Expect |
|---|---|---|
| 8.1 | Create an emergency request with one donor 8 km away and one 20 km away | The near donor is alerted within a minute, the far one about 15 minutes later |
| 8.2 | Tap **Resend alerts** on the request | A confirmation. A second tap within 30 minutes is refused |
| 8.3 | Switch a donor's availability off and create a new request | That donor gets no alert |

### Flow 9: No answer from the requester

| # | Do | Expect |
|---|---|---|
| 9.1 | A donor submits a donation and Rita does nothing for 3 days ([shortcut](#time-shortcuts)) | At the next full hour it is confirmed automatically |
| 9.2 | Open the donor's points | Only the 100 base points, no extras |
| 9.3 | Rate from one side only and wait until 7 days have passed ([shortcut](#time-shortcuts)) | The rating becomes visible at 20 past the hour |

### Flow 10: A disputed donation

| # | Do | Expect |
|---|---|---|
| 10.1 | A donor submits a donation. As Rita, tap **Report a problem** and choose **Donor never arrived** | The donation is under review. No points yet |
| 10.2 | As Adam, open **Admin tools → Disputed donations** | The case is listed with what Rita reported |
| 10.3 | Tap **Confirm donation** | Both are notified. The donor gets the donation and the points |
| 10.4 | Repeat with a new donor, and reject with a reason | Both are notified. No donation and no points. A request for one unit is closed |

## 4. Profile, points and safety

### Flow 11: Profile and blood report

| # | Do | Expect |
|---|---|---|
| 11.1 | Add a photo, blood group and city | Saved, and still there after restarting the app. 20 points, once only |
| 11.2 | Upload a blood report (PDF, JPG or PNG) | "Waiting for the check" |
| 11.3 | Try a file over 20 MB and a file of another type | Both are refused with a clear message |
| 11.4 | As Adam, open **Check documents**, open the file and reject it with a reason | The donor is notified and sees the reason |
| 11.5 | Upload again and accept it | The report is approved. 150 points |
| 11.5a | As Rita, search for the donor's group with **More filters → Blood group confirmed** | Only donors with an approved report are found, this donor among them, with "Blood group confirmed" on the card |
| 11.6 | Change the blood group | The report is "No longer valid" |

### Flow 12: Levels and badges

| Level | Points | | Badge | Needs |
|---|---|---|---|---|
| Newcomer | 0 | | First Donation | 1 donation |
| Helper | 100 | | Frequent Donor | 5 donations |
| Supporter | 400 | | Life Saver | 10 donations |
| Champion | 1000 | | Hero Donor | 20 donations |
| Guardian | 2000 | | Quick Responder | 3 donations accepted quickly |
| Legend | 4000 | | Reliable | 3 donations, withdrew at most 1 time in 5 |
| | | | Trusted Requester | 3 completed requests |

| # | Do | Expect |
|---|---|---|
| 12.1 | As Adam, add 300 points to a donor with 100 (**Find someone**) | The donor's level is Supporter. The points history shows the entry |
| 12.2 | Open **Badges** | Earned badges stand out. The others show how far along you are |
| 12.3 | Open a donor's profile as someone else | The same earned badges are shown |

### Flow 13: Privacy

Under **Profile → Privacy & blocked people**.

| # | Do | Expect |
|---|---|---|
| 13.1 | Switch off **Let people find me** | The donor is not in searches, gets no alerts and cannot be invited |
| 13.2 | Switch off **Show my name** | Others see "Donor #1234" until the donor accepts their request |
| 13.3 | Switch off **Show my donation count** | Others see neither the count nor the badges |
| 13.4 | Restart the app | The switches are as you left them |

### Flow 14: Block and report

| # | Do | Expect |
|---|---|---|
| 14.1 | Block someone from a chat | Neither can write. They no longer find each other |
| 14.2 | Unblock them under **Privacy & blocked people** | They find each other again |
| 14.3 | Report someone and give a reason | A thank-you message, and the offer to block them too |
| 14.4 | As Adam, open **Reported people** and decide | The report leaves the list |

### Flow 15: Your data and deleting an account

| # | Do | Expect |
|---|---|---|
| 15.1 | Tap **Download my data** | A file with profile, donations, points and badges, and nothing about other people's private details |
| 15.2 | Try to delete an account while one of its donations is waiting for confirmation | Refused with "A donation is still waiting to be confirmed…" |
| 15.3 | Delete an account without open donations | Signed out. Signing in no longer works. The other side keeps the donation, without the name |

## 5. Admin area

Signed in as Adam, under **Profile → Admin tools**. Documents, disputes and reports are covered in flows 10, 11 and 14.

### Flow 16: Points and reward rules

| # | Do | Expect |
|---|---|---|
| 16.1 | Sign in as Rita | **Admin tools** is not on the profile |
| 16.2 | Change the points of a rule under **Reward rules** | New events use the new value. Points already given stay the same. Set it back afterwards |
| 16.3 | Switch a rule off | That event gives no points. Switch it on again |
| 16.4 | Find someone by email, take away points with a reason | Their total changes and the reason is in their history |
| 16.5 | Reverse an entry | The total is back to what it was |
| 16.6 | Let the same donor give to the same requester twice, using the [90-day shortcut](#time-shortcuts) in between. Open **Repeated donations** | The pair is listed. The second donation gave only 100 points |

### Flow 17: Suspend an account

| # | Do | Expect |
|---|---|---|
| 17.1 | Suspend a donor who has accepted a request, with a reason | The donor is signed out and the request searches for another donor |
| 17.2 | Sign in as that donor | "Your account is suspended. Reason: …" |
| 17.3 | Search for that donor | Not listed |
| 17.4 | Lift the suspension under **Suspended accounts** | Signing in works. The accepted request does not come back |
| 17.5 | Try to suspend an admin | Refused |

## 6. Checks on every screen

- [ ] Server stopped: a clear error with a way to try again, no endless loading
- [ ] No internet: the same
- [ ] Empty lists explain what belongs there
- [ ] Tapping a button twice quickly sends it only once
- [ ] The Android back button goes where you expect
- [ ] The keyboard does not cover the field you are typing in
- [ ] With the largest text size, nothing is cut off
- [ ] With TalkBack or VoiceOver, every button is read out with a meaningful name
- [ ] Tapping a notification opens the right screen

## Time shortcuts

These statements let you test long waits in minutes.

> **Only use them on a test database, never on one with real users.** Always include the `WHERE` line.

```sql
-- Let a donor give again (instead of waiting 90 days). Run both:
-- without the second one, the next donation gives 0 points for being too soon
UPDATE app_user SET last_donation_date = last_donation_date - interval '100 days' WHERE id = '<donor id>';
UPDATE donation_record SET donated_at = donated_at - interval '100 days' WHERE donor_id = '<donor id>';

-- Let an open request expire (takes effect within a minute)
UPDATE blood_request SET expires_at = expires_at - interval '40 days' WHERE id = '<request id>';

-- Let an invitation expire (within 15 minutes)
UPDATE invitation SET expires_at = expires_at - interval '3 days' WHERE id = '<invitation id>';

-- Trigger the automatic confirmation (at the next full hour)
UPDATE blood_request SET completion_requested_at = completion_requested_at - interval '4 days' WHERE id = '<request id>';

-- End the 7 days for rating (at 20 past the hour)
UPDATE donation_record SET created_at = created_at - interval '8 days' WHERE blood_request_id = '<request id>';
```

The donor search keeps its own copy of donor data. After changing `app_user`, refresh it as an admin with
`POST /sondhan/es/users/reindex`, otherwise searches may show the old state.

## Time limits

| What | Limit |
|---|---|
| Sign-up and password codes | 3 minutes, at most 10 per hour |
| Open request without a donor | Until the needed time, but at least 72 hours (scheduled), 24 hours (urgent) or 6 hours (emergency) |
| Alerts | Emergency every 15 minutes, urgent every hour, up to 4 rounds at 10, 25, 50 and 80 km. Scheduled: once, 25 km |
| Invitation | 48 hours |
| Appointment reminder | About 24 hours before, checked every hour |
| Automatic confirmation | 3 days after the donor's claim, checked every hour |
| Rating | 7 days after the donation is confirmed |
| Between two donations | 90 days |

## Known gaps

Already known, so no need to report them:

- The Privacy Policy and the Terms are not written yet.
- An accepted request that everyone forgets about never expires.
- The Availability screen says "Record your donation date", but there is nothing there to record it with.
- The Community screen and the contact details under Help contain placeholder content.
- Push notifications have not been set up or tested.

## Automated checks

Run these before testing by hand.

| Where | Command |
|---|---|
| App | `npm run typecheck`, `npm run lint` and `npm test` |
| Server | `./mvnw test` |

## Result sheet

Copy this table for each round. Use **OK**, **Failed** or **Skipped**.
For a failure, note the step number, the account, the time, what you saw and a screenshot.

Tester: ______ Date: ______ Phone and system: ______ App commit: ______ Server commit: ______

| Flow | Result | Notes |
|---|---|---|
| 1 Sign up and sign in | | |
| 2 Request blood | | |
| 3 Find and invite a donor | | |
| 4 Accept, chat and schedule | | |
| 5 Donate, confirm and rate | | |
| 6 Several units | | |
| 7 Withdraw, cancel and expire | | |
| 8 Repeated alerts | | |
| 9 No answer from the requester | | |
| 10 Disputed donation | | |
| 11 Profile and blood report | | |
| 12 Levels and badges | | |
| 13 Privacy | | |
| 14 Block and report | | |
| 15 Your data and deleting an account | | |
| 16 Points and reward rules | | |
| 17 Suspend an account | | |
| Checks on every screen | | |
