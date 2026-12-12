import { Text, View } from 'react-native';
import { colors } from '@/theme/colors';

const GLYPH: Record<string, string> = {
  k: '\u265A\uFE0E',
  q: '\u265B\uFE0E',
  r: '\u265C\uFE0E',
  b: '\u265D\uFE0E',
  n: '\u265E\uFE0E',
  p: '\u265F\uFE0E',
};

export function MiniBoard({ fen, size = 220 }: { fen: string; size?: number }) {
  const rows = fen.split(' ')[0].split('/');
  const cell = size / 8;
  return (
    <View style={{ width: size, height: size, borderRadius: 14, overflow: 'hidden' }}>
      {rows.map((row, r) => {
        const cells: (string | null)[] = [];
        for (const ch of row) {
          if (/\d/.test(ch)) for (let i = 0; i < Number(ch); i++) cells.push(null);
          else cells.push(ch);
        }
        return (
          <View key={r} style={{ flexDirection: 'row', height: cell }}>
            {cells.map((ch, c) => {
              const white = ch ? ch === ch.toUpperCase() : false;
              return (
                <View
                  key={c}
                  style={{
                    width: cell,
                    height: cell,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: (r + c) % 2 === 0 ? colors.boardLight : colors.boardDark,
                  }}
                >
                  {ch ? (
                    <Text
                      style={{
                        fontSize: cell * 0.78,
                        lineHeight: cell,
                        color: white ? colors.pieceLight : colors.pieceDark,
                        textShadowColor: white ? colors.pieceLightShade : colors.pieceDarkEdge,
                        textShadowRadius: 1.5,
                      }}
                    >
                      {GLYPH[ch.toLowerCase()]}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}
