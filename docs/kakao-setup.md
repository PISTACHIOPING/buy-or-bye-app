# Kakao 네이티브 SDK 설정 가이드

이 문서는 Expo bare 워크플로 기준으로 Kakao Share를 연동하기 위한 절차를 정리합니다.

## 1. Expo bare 워크플로 전환

```bash
cd C:\Users\UserK\ab\buy-or-bye-app
npx expo prebuild
```

> **주의**: prebuild 이후에는 `ios/`, `android/`가 생성되며, 네이티브 의존성은 이 폴더에서 관리합니다.

## 2. 의존성 설치

prebuild가 완료되면 다음 패키지를 설치합니다.

```bash
npm install
npm install @react-native-seoul/kakao-login @react-native-seoul/kakao-share-link
```

설치가 끝나면 iOS/Android 네이티브 프로젝트에 자동으로 링크됩니다.

## 3. Kakao 개발자 콘솔 설정

1. [developers.kakao.com](https://developers.kakao.com)에 접속해 애플리케이션을 생성합니다.
2. **네이티브 앱 키**를 확인하고 `app.json` → `expo.extra.kakaoNativeAppKey`에 복사합니다.
3. iOS/Android 설정 탭에서 다음 값을 등록합니다.
   - iOS Bundle ID: `com.yourcompany.buyorbye` (실제 번들 ID에 맞게 변경)
   - Android 패키지명: `com.yourcompany.buyorbye`
   - URL 스킴(커스텀): `buyorbye`
4. **카카오톡 링크** 권한을 활성화합니다.

## 4. iOS 설정 추가

`ios/BuyOrBye/AppDelegate.mm` (또는 Swift 프로젝트라면 `AppDelegate.swift`)에 Kakao SDK가 제공하는 가이드를 따라 URL 스킴 핸들러를 추가합니다.

`Info.plist`에도 다음 항목을 확인합니다.

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>buyorbye</string>
    </array>
  </dict>
</array>
```

## 5. Android 설정 추가

`android/app/src/main/AndroidManifest.xml`에 Kakao에서 요구하는 intent filter를 추가합니다.

```xml
<intent-filter>
  <action android:name="android.intent.action.VIEW" />
  <category android:name="android.intent.category.DEFAULT" />
  <category android:name="android.intent.category.BROWSABLE" />
  <data android:scheme="kakao${KAKAO_NATIVE_APP_KEY}" />
</intent-filter>
```

또한 `android/app/build.gradle`의 `defaultConfig`에 `manifestPlaceholders`를 설정합니다.

```groovy
manifestPlaceholders = [
  KAKAO_NATIVE_APP_KEY: "${kakaoNativeAppKey}"
]
```

(실제 키는 `gradle.properties` 또는 `.env`에서 주입하도록 권장합니다.)

## 6. 초기화 및 테스트

- `app/_layout.tsx`에서 `ensureKakaoInitialized()`가 호출됩니다. 앱을 실행하면 콘솔에 초기화 경고가 없는지 확인하세요.
- 결과 화면에서 "카카오톡으로 공유하기" 버튼을 눌러 실제 공유 템플릿이 뜨는지 테스트합니다.
- 문제가 발생하면 `adb logcat` 또는 Xcode 로그를 확인하고, Kakao 콘솔의 앱 키/퍼미션 설정을 다시 검토하세요.

## 7. 배포 전 체크리스트

- 스토어 심사용 번들 ID/패키지명을 Kakao 콘솔에 모두 등록했는지 확인합니다.
- 개인정보 처리방침 등에 Kakao SDK 사용을 명시합니다.
- Expo OTA 업데이트(EAS Update)를 사용할 경우, Kakao SDK 버전과 빌드 버전이 일치하는지 확인합니다.

이 문서를 기반으로 Kakao 연동을 진행한 뒤, 필요 시 추가 스크린 네이티브화 작업을 이어가면 됩니다.
