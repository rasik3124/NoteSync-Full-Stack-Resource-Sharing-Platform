# NoteSync App Assets

## Generated Assets

Two image assets have been created for the NoteSync mobile app:

1. **notesync-logo.png** - App logo/icon (square format, suitable for app icons)
2. **notesync-cover.png** - Cover page/splash screen (portrait format for mobile)

## Location

The images are saved at:
```
C:\Users\RASIK RAJA\.cursor\projects\c-Personal-Rasik-Hackathon-Team-Neural-Hackathon-notesync\assets\
```

## How to Use

### 1. Copy Images to Project

Copy both images to your React Native project:

**Option A: Create assets folder in project**
```bash
mkdir notesync-mobile/assets
copy "C:\Users\RASIK RAJA\.cursor\projects\c-Personal-Rasik-Hackathon-Team-Neural-Hackathon-notesync\assets\notesync-logo.png" notesync-mobile\assets\
copy "C:\Users\RASIK RAJA\.cursor\projects\c-Personal-Rasik-Hackathon-Team-Neural-Hackathon-notesync\assets\notesync-cover.png" notesync-mobile\assets\
```

**Option B: Use absolute path**
The images are already accessible, but you may want to copy them into your project for easier deployment.

### 2. App Icon Setup

#### Android
1. Place `notesync-logo.png` in different sizes:
   - `android/app/src/main/res/mipmap-mdpi/ic_launcher.png` (48x48)
   - `android/app/src/main/res/mipmap-hdpi/ic_launcher.png` (72x72)
   - `android/app/src/main/res/mipmap-xhdpi/ic_launcher.png` (96x96)
   - `android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png` (144x144)
   - `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png` (192x192)

2. Or use Android Studio's Image Asset Studio to generate all sizes automatically.

#### iOS
1. Add `notesync-logo.png` to Xcode project
2. In Xcode: Select project → General → App Icons and Launch Images
3. Drag the logo into the appropriate icon slots
4. Or use Asset Catalog to manage icons

### 3. Splash Screen

The `SplashScreen` component is already created and integrated. To use the cover image:

1. Copy `notesync-cover.png` to `notesync-mobile/assets/`
2. Uncomment the Image component in `src/components/common/SplashScreen.js`:
   ```javascript
   <Image
     source={require('../../../assets/notesync-cover.png')}
     style={styles.coverImage}
     resizeMode="cover"
   />
   ```

### 4. Alternative: Use React Native Splash Screen Library

For a native splash screen, install:
```bash
npm install react-native-splash-screen
```

Then configure native splash screens in Android and iOS projects.

## Design Details

- **Logo**: Modern, minimalist design with indigo/purple gradient
- **Cover**: Full-screen gradient background with app branding
- **Colors**: Matches app theme (indigo #4F46E5, purple #7C3AED)
- **Style**: Clean, professional, educational theme

## Notes

- The current `SplashScreen` component uses a simple animated design
- You can replace it with the cover image by uncommenting the Image component
- For production, consider using `react-native-splash-screen` for native splash screens
