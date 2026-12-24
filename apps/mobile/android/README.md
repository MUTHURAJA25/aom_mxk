# BankingApp

FinTrace — Expo / React Native app built with Expo Router.

## Run

```bash
npm install
npx expo start
```

## Screens

- `/` — Login (static credentials in `src/dummydata/credentials.json`)
- `/otp` — OTP verification with resend (static code in `src/dummydata/otp.json`)
- `/sign-out` — Sign out confirmation (reached from the Account tab)
- `/home` — Home tab (stats and bank coverage from `src/dummydata/home.json`, user name from `src/dummydata/login-response.json`); Account tab shows the user from `src/dummydata/account.json`; Requests and Alerts tabs are placeholders
- `/forgot-password` — Reset password info screen
