# Rulrr - React Native Mobile App

A mobile application build with React Native provisioned via Expo.

## Prerequisites

- Set up virtual devices using the React Native documentation - https://reactnative.dev/docs/environment-setup (React Native CLI Quickstart tab)

**Android Note:** When setting up a virtual device, make sure to enter the advanced settings, the Memory and Storage section and adjust the Internal Storage property (proposition: set it to 2 GB) in order to avoid problems with running Expo (the problem: Failure [INSTALL_FAILED_INSUFFICIENT_STORAGE]).

## Installation

```shell
yarn
```

## Configuration

This project is using `.env` file containing environmental variables. Create a new `.env` file using `.env.template` file as an initial point.

How to use env variables:

```typescript
import envProvider from './(../)utils/envProvider';

const key = envProvider.stripePublishableKey;
```

To add a new environmental variable to the project, you need:

- add variable to `.env.template`
- add secret on the Expo site for the app (remember about adding variables for different envs - dev and production - by adding appropriate postfix)
- update docs

### Build time

Environment variables are injected by the EAS during the build time on Expo servers.
Variables (called Secrets) can be managed on the expo.dev site - currently, we are using only app-specific secrets.

### Envs list

Every env listed contains also appropriate version for different env (dev) by appended postfix (`_DEV`).

- `STRIPE_PUBLISHABLE_KEY` - Stripe access token (can be retrieved from the Stripe dashboard, from the Developers section)
- `AWS_PROJECT_REGION` - this env (and some below) is used to configure AWS Amplify, can be accesed from the CloudFormation exports
- `AWS_COGNITO_IDENTITY_POOL_ID`
- `AWS_COGNITO_REGION`
- `AWS_USER_POOLS_ID`
- `AWS_USER_POOLS_WEB_CLIENT_ID`
- `AWS_APPSYNC_GRAPHQL_ENDPOINT`
- `AWS_APPSYNC_REGION`
- `AWS_OAUTH_DOMAIN`
- `SQUARE_CLIENT_ID`
- `SQUARE_CONNECT_URL`
- `API_DOMAIN`
- `GOOGLE_PLACES_API_KEY`
- `APPS_FLYER_DEV_KEY`
- `APPS_FLYER_APP_ID`
- `CLOVER_CONNECT_URL_DEV`
- `CLOVER_APP_ID_DEV`

Additionally used envs (not listed in the `envProvider`):

- `APP_ENV` - current application environment (`production`, `development`) - added in `eas.json`
- `FB_PLUGIN_APP_ID` - Facebook App ID
- `FB_PLUGIN_CLIENT_TOKEN` - Facebook App client token

## Running

**Before the first start you should run `expo prebuild` in order to generate the native source code.**

### iOS

```shell
yarn start // after that choose 'i' to start the iOS simulator
yarn run ios
```

### Android

```shell
yarn start // after that choose 'a' to start the Android emulator
yarn run android
```

When encountering the following problem:

<img src="./docs/android-run-1.png" width="300">

- click on "Reload"
- fetch development servers
- choose the development server from the top

## Testing

Unit tests can be started by:

```
yarn test
yarn run test:watch
```

## Deployment

For the building process we are using [EAS (Expo Application Services)](https://expo.dev/eas) and GitHub Actions.

Build profiles and options are placed inside the `eas.json` file.

In order to prepare a production release we need to prepare a new tag starting with `v` on the `main` branch - this will trigger the appropriate action (e.g. `v1.0.3`).
Production builds are targeting stores, but if we want to prepare a build that can be installed directly on the Android device (`.apk`) or used inside the Simulator, we can create a tag with `-preview` postfix (e.g. `v1.0.3-preview`).

### Versioning

The building process utilizes some automation regarding app versioning - every build for the `production` env causes `versionCode`|`buildNumber` increase.

Preview and development builds don't increase any version, as we are not uploading them anywhere (e.g. Testflight).

For the production release, we should manually increment version in `app.json` and `package.json`.

### Development builds

A development build can be created only manually for now. That development build can be later used to test mostly all changes, as it will hor reload every code change (think of it as of Expo Go client). If adding a module using a native code to the project, a new development build should be generated.

You can prepare a new build with changes from you computer - simply run `eas build --profile development` (`development` build will require locally running server) and from the interactive terminal choose platforms.
You can always specify the platform using flag `--platform`.

The development build can be accessed from the expo.dev site:

- Android - simply download the `.apk` file and install directly on the phone
- iOS - you can use the camera on your phone and scan the QR code - that should download the build (remember to have your device configured on the Apple Developer - you can do that by running `eas device:create` and choosing one of the options to integrate - by website is the quickest one. After adding a device, a new build must be triggered).

#### Development Facebook Key Hash

In order to enable communication between the Rulrr app and the Facebook (e.g. connecting social account), the Facebook app requires Key Hash to be provided.
This Key Hash differs between development machines, thus building the Rulrr app from new computer requires setting this up.

To do so:

- go to the project directory
- run `eas credentials`
- choose "Android" and "development" and copy "SHA1 Fingerprint"
- convert the "SHA1 Fingerprint" to base64 (e.g. by using https://base64.guru/converter/encode/hex)
- copy encoded fingerprint and paste it under the Android section of Facebook's app [basic options.](https://developers.facebook.com/apps/1036436363685668/settings/basic/?business_id=173983083598607)

You may find some more info here: https://docs.expo.dev/versions/v45.0.0/sdk/facebook/#android-standalone-app but have in mind that we are using a newer Expo SDK, that doesn't support this Facebook module anymore.
But some info may be still helpful.

## Translations - i18n

This app is using `expo-localization` and `i18n-js` packages to handle localization of app's texts/messages. The i18n configuration is placed in `App.tsx`, and translation files can be found in `/src/translations`. The defaule language is `en`, so the TypeScript is taking corresponding `.json` file in order to prepare types (`/src/types/translations.ts`).

## Navigation

The `react-navigation` is used for navigation between different screens, and we are using nested navigators in order to separate different flows (like signing up, resetting a password or creating a campaign).
The dashboard is also using another navigator.

Currently, we have 2 types of navigators:

- Native Stack Navigator
- Bottom Tabs Navigator

### Adding new screens in navigation

In order to add a new screen:

- Add a component inside the `/src/screens` directory following the separation based on domains.
  ❗️**Important note:** Remember to wrap this new component using `withSafeAreaView` (which adds default background color and handles top and bottom paddings for different screens/notches etc.)
- Specify the new screen's name and props in the Stack definition (`/src/types/navigation.ts`) - use existing Stack or create a new one and update corresponding types
- Inside the given navigator component (e.g. `AppNavigator.tsx`) specify the new screen

# E2E tests

### Setup

- install applesimutils

```
  brew tap wix/brew
  brew install applesimutils
```

- generate iOS and Android source files via command `expo prebuild` (see troubleshooting below for Apple Silicon instructions)

- setup a Android device with a name `Pixel_API_31`

### Running

If you want to build and test up, run `yarn run e2e:<ios|android>`. If you have a build ready, `yarn run e2e:<ios|android>:test` should be sufficient.

### Mocking

Metro will prioritise files with extension `*.e2e-mock.ts`, so if you want to mock some files for e2e tests, just use this format.

### Troubleshooting

#### **Android: java.lang.OutOfMemoryError**

Go to /android/gradle.properties and add/edit those lines:

```
org.gradle.jvmargs=-Xmx4096m -XX:MaxPermSize=4096m -XX:+HeapDumpOnOutOfMemoryError
org.gradle.daemon=true
org.gradle.configureondemand=true
org.gradle.parallel=true
```

#### **Android: Tests are not executing, emulator hangs on main screen**

For some unknown reasons, detox doesn't react to emulator waking up. If your tests got stuck, and android is showing just a "desktop", stop and rerun tests **without** closing emulator. We should fix it in the future.


### Running Android simulator issues:
### Error: could not connect to TCP port 5562: Connection refused  ?
``` adb devices -l```
List of devices attached:
emulator-5562          offline transport_id:1
```lsof | grep 5563```
NTKDaemon  389  tim   19u     IPv4 0x8d889cdf67e44dd9        0t0     TCP localhost:5563 (LISTEN)
```kill -9 389```
```adb devices -l```
```yarn start + a```


#### **iOS: CocoaPods installation failure**

For a Macs with Apple Silicon processor you have to run `expo prebuild` command within the terminal in a Rosetta mode.

More [here](https://medium.com/codex/simple-way-to-use-cocoapods-on-m1-ac9e22cf7e1c).

TL;DR

- run terminal in the Rosetta mode
- `sudo gem install ffi`
- `sudo gem install cocoapods`
- unchecked Rosetta mode for terminal
- `expo prebuild`
- 


**Pods Installation Failed?**
- Check Ruby Installation Guide bellow.
- For Mac with M1 / M2 chip check in terminal: ```arch``` = arm64  - **don't brew cocoapods!!** .
- Use ```gem install cocoapod cocoapods```.
- Verify Xcode Installation  ```xcode-select -p```  .
You should see the following: ```Library/Developer/CommandLineTools``` .

## Assets

### Updating assets

Any changes in the assets directory must be followed by command npx `expo-optimize`. Results from `.expo-shared` should be then commited into the repository

____
### [Ruby Installation Guide](https://www.moncefbelyamani.com/how-to-install-xcode-homebrew-git-rvm-ruby-on-mac/)
[React native 0.71, check Ruby version.](https://reactnative.dev/docs/environment-setup?package-manager=npm&guide=native)

Then run ```ruby -v```.  It will probably say 2.6.10 (or older), which is the Ruby that came preinstalled on mcOS 13 (Ventura)

#### Install Ruby with chruby
- ```brew install chruby ruby-install```
- ```chruby install 2.7.6``` ***(For React-Native 0.71)***
----
### For Xcode 14 trying to install ruby versions older than 3.1.3, 3.0.5, or 2.7.7
```ruby-install 2.7.6 — —enable-shared``` (***Notice your version)***

Otherwise, if you’re on an Intel Mac, or an Apple Silicon Mac with Xcode less than 14,
install Ruby normally:  
```ruby-install 2.7.8``` ***(Notice your version)***

### For versions 3.1.x and higher, it’s best to use OpenSSL 3 brew install openssl@3

#### And then install Ruby like this:

```ruby-install 2.7.6 -- --with-opt-dir=$(brew --prefix openssl@3):$(brew --prefix readline):$(brew --prefix libyaml):$(brew --prefix gdbm)``` (***Notice your version)***

#### Ruby shell config:
- ```echo "source $(brew --prefix)/opt/chruby/share/chruby/chruby.sh" >> ~/.zshrc```
- ```echo "source $(brew --prefix)/opt/chruby/share/chruby/auto.sh" >> ~/.zshrc```
- ```echo "chruby ruby-2.7.6” >> ~/.zshrc```  (***Notice your version)***

**Ruby Location:** ```which -a ruby```.

**Install ruby gems for swift.** ```sudo gem install cocoapods```.
