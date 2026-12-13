import type { ImageSourcePropType } from 'react-native';

// Learn page background images, in the Herm reference style (docs/HERM_STYLE.md).
// Key is the unit index (0 to 9) followed by a or b. A scene without an entry keeps its vector drawing.
// Add a line once the file is in assets/images/learn, for example:
//   '0a': require('../../assets/images/learn/unit-01-a.png'),
//   '0b': require('../../assets/images/learn/unit-01-b.png'),
export const learnImages: Record<string, ImageSourcePropType> = {};
