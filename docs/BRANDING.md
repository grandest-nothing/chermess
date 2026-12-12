# Branding

## Logo
A knight-horse head over a helmet-and-flame mark, in two flat tones on a rounded square.

- Background: #2F2659
- Mark: #7A72BC
- Corner radius: about 27 percent of the width
- In code: src/assets/logo.ts (vector path) and src/components/brand/Logo.tsx. Use `<Logo size={150} />`, or `<Logo background={false} />` for the mark alone.

The supplied SVG wraps a raster image, so the vector in src/assets/logo.ts was traced from its transparency mask to get a true, scalable shape.

## App icon files
The image files are binary, so they are added by hand to assets/images:

| File | Use | Size |
|---|---|---|
| icon.png | iOS and general app icon, full-bleed square | 1024 x 1024 |
| adaptive-icon.png | Android adaptive icon foreground, mark centered in the safe zone on transparent | 1024 x 1024 |
| splash-icon.png | Splash screen mark on transparent | 1024 x 1024 |
| favicon.png | Web favicon | 48 x 48 |

Then wire them in app.json:

```json
{
  "expo": {
    "icon": "./assets/images/icon.png",
    "android": {
      "package": "com.chermess.app",
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#2F2659"
      }
    },
    "web": { "bundler": "metro", "output": "single", "favicon": "./assets/images/favicon.png" },
    "plugins": [
      "expo-router",
      ["expo-splash-screen", { "image": "./assets/images/splash-icon.png", "backgroundColor": "#2F2659", "imageWidth": 200 }]
    ]
  }
}
```

## Rules
- Keep clear space around the mark equal to the width of the horse head.
- Never recolor outside the two tones above, except a single-color version on solid backgrounds.
- Minimum size on screen is 32 px.
