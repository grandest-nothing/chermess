import { choice, F, info, L, mv, only } from '../build';
import type { Goal, Unit } from '../types';

const CASTLE: Goal = { type: 'castle' };
const SHORT: Goal = { type: 'castle', side: 'k' };
const LONG: Goal = { type: 'castle', side: 'q' };
const EP: Goal = { type: 'enpassant' };
const PROMOTE: Goal = { type: 'promote' };

export const unit07: Unit = {
  title: 'Special moves',
  lessons: [
    L(
      'Castling short',
      info('Castling', "Once per game, the king can hop two squares toward a rook, and the rook jumps over to the king's other side. It tucks the king away safely."),
      mv('Castle kingside. Move the king two squares right.', F('Ke1 Rh1 ke8', 'w', 'K'), SHORT, 'King from e1 to g1.'),
      mv('Castle kingside again.', F('Ke1 Rh1 Pf2 Pg2 Ph2 ke8', 'w', 'K'), SHORT, 'The pawns stay put. King to g1.'),
      mv('Black to move. Castle kingside.', F('ke8 rh8 Ke1', 'b', 'k'), SHORT, 'King from e8 to g8.'),
      choice('After castling kingside, where does the white rook land?', ['f1', 'g1', 'e1'], 0, 'It hops next to the king, on the other side.'),
    ),
    L(
      'Castling long',
      mv('Castle queenside. The king goes two squares left.', F('Ke1 Ra1 ke8', 'w', 'Q'), LONG, 'King from e1 to c1.'),
      mv('Black to move. Castle queenside.', F('ke8 ra8 Ke1', 'b', 'q'), LONG, 'King from e8 to c8.'),
      choice('After castling queenside, where does the white rook land?', ['d1', 'c1', 'b1'], 0, 'Right next to the king.'),
      mv('Only one side is possible. Castle.', F('Ke1 Ra1 Rh1 ke8 ba6', 'w', 'KQ'), CASTLE, 'The bishop on a6 watches f1.'),
    ),
    L(
      'When you can castle',
      info('The rules', "You can't castle if the king or that rook has moved, if a piece is in the way, if you're in check, or if the king would pass through or land on an attacked square."),
      choice('Can White castle kingside?', ['Yes', 'No'], 1, 'The bishop on c4 watches f1.', { fen: F('Ke1 Rh1 ke8 bc4', 'w', 'K'), verify: { castle: 'k' } }),
      choice('Can White castle kingside?', ['Yes', 'No'], 1, "You can't castle out of check.", { fen: F('Ke1 Rh1 ke8 re7', 'w', 'K'), verify: { castle: 'k' } }),
      choice('Can White castle kingside?', ['Yes', 'No'], 0, 'Nothing attacks e1, f1 or g1.', { fen: F('Ke1 Rh1 ke8 ra2', 'w', 'K'), verify: { castle: 'k' } }),
      choice('Can White castle queenside?', ['Yes', 'No'], 1, 'The bishop on h6 watches c1.', { fen: F('Ke1 Ra1 ke8 bh6', 'w', 'Q'), verify: { castle: 'q' } }),
      choice('Can White castle kingside?', ['Yes', 'No'], 1, 'Your own knight is in the way.', { fen: F('Ke1 Rh1 Ng1 ke8', 'w', 'K'), verify: { castle: 'k' } }),
    ),
    L(
      'En passant',
      info('En passant', 'If an enemy pawn jumps two squares and lands right next to your pawn, you can capture it as if it had moved one. Only on the very next move.'),
      mv('Black just played d7 to d5. Capture en passant.', F('Ke1 Pe5 ke8 pd5', 'w', '-', 'd6'), EP, 'Your pawn goes to d6 and takes the pawn on d5.'),
      mv('Black just played f7 to f5. Capture en passant.', F('Ke1 Pe5 ke8 pf5', 'w', '-', 'f6'), EP, 'Land on f6.'),
      mv('White just played e2 to e4. Black captures en passant.', F('Ke1 Pe4 ke8 pd4', 'b', '-', 'e3'), EP, 'Black lands on e3.'),
      choice('When can you capture en passant?', ['Only on the very next move', 'Any time later'], 0, 'Wait one move and the chance is gone.'),
    ),
    L(
      'Promotion',
      info('Promotion', 'A pawn that reaches the last rank turns into a queen, rook, bishop or knight. Almost always pick the queen.'),
      mv('Promote your pawn.', F('Kh1 kh8 Pa7'), PROMOTE, 'Push it to a8.'),
      mv('Promote your pawn.', F('Kh1 ka8 Pe7'), PROMOTE, 'One more step.'),
      mv('Black to move. Promote.', F('Ka1 kh8 pc2', 'b'), PROMOTE, 'Black pawns promote on rank 1.'),
      mv('Promote by capturing the rook.', F('Kh1 kh8 Pd7 re8'), only('d7e8q', 'd7e8'), 'Pawns capture diagonally, even while promoting.'),
    ),
    L(
      'Special review',
      choice('How many times per game can you castle?', ['Once', 'Twice', 'As often as you like'], 0, 'Once, and only if the rules allow it.'),
      choice('When a pawn promotes, what do most players choose?', ['A queen', 'A rook', 'A knight'], 0, "She's worth 9."),
      mv('Castle kingside.', F('Ke1 Rh1 Pf2 Pg2 Ph2 ke8', 'w', 'K'), SHORT, 'King to g1.'),
      mv('Capture en passant.', F('Ke1 Pb5 ke8 pa5', 'w', '-', 'a6'), EP, 'Land on a6.'),
    ),
    L(
      'Castle or not?',
      choice('Can Black castle kingside?', ['Yes', 'No'], 1, 'The queen on g4 watches g8.', { fen: F('ke8 rh8 Ke1 Bc4 Qg4', 'b', 'k'), verify: { castle: 'k' } }),
      choice('Can Black castle queenside?', ['Yes', 'No'], 0, 'b8 may be attacked, but the king never passes over it.', { fen: F('ke8 ra8 Ke1 Rb1', 'b', 'q'), verify: { castle: 'q' } }),
      mv('Castle on the safe side.', F('Ke1 Ra1 Rh1 ke8 bg4', 'w', 'KQ'), CASTLE, 'The bishop on g4 watches d1.'),
      choice('Can White castle queenside?', ['Yes', 'No'], 1, 'The bishop on b1 blocks the path.', { fen: F('Ke1 Ra1 Bb1 ke8', 'w', 'Q'), verify: { castle: 'q' } }),
    ),
    L(
      'Pawn power',
      mv('Promote your pawn.', F('Kh1 kd8 Pg7'), PROMOTE, 'Push to g8.'),
      mv('Capture en passant.', F('Ke1 Pg5 ke8 ph5', 'w', '-', 'h6'), EP, 'Land on h6.'),
      choice('Black plays c7 to c5. Can your pawn on b5 take en passant?', ['Yes', 'No'], 0, 'It landed right next to yours.'),
      mv('Black to move. Promote.', F('Kh8 ka1 pf2', 'b'), PROMOTE, 'Push to f1.'),
    ),
    L(
      'Mixed practice',
      mv('Castle queenside.', F('Ke1 Ra1 Pa2 Pb2 Pc2 ke8', 'w', 'Q'), LONG, 'King to c1.'),
      mv('Promote by capturing.', F('Kh1 kh8 Pb7 na8 nb8'), only('b7a8q', 'b7a8'), 'b8 is blocked. Capture on a8.'),
      mv('Capture en passant.', F('Ke1 Pd5 ke8 pc5', 'w', '-', 'c6'), EP, 'Land on c6.'),
      choice('Can White castle kingside?', ['Yes', 'No'], 1, "The king can't land on g1: the knight on h3 attacks it.", { fen: F('Ke1 Rh1 ke8 nh3', 'w', 'K'), verify: { castle: 'k' } }),
    ),
  ],
  test: L(
    'Unit 7 test',
    mv('Castle kingside.', F('Ke1 Rh1 ke8', 'w', 'K'), SHORT, 'King to g1.'),
    mv('Castle queenside.', F('Ke1 Ra1 ke8', 'w', 'Q'), LONG, 'King to c1.'),
    choice('Can White castle kingside?', ['Yes', 'No'], 1, 'The rook on f8 watches f1.', { fen: F('Ke1 Rh1 ka8 rf8', 'w', 'K'), verify: { castle: 'k' } }),
    choice('Can White castle queenside?', ['Yes', 'No'], 0, 'Nothing attacks c1, d1 or e1.', { fen: F('Ke1 Ra1 kh8 rb8', 'w', 'Q'), verify: { castle: 'q' } }),
    mv('Capture en passant.', F('Ke1 Pf5 ke8 pe5', 'w', '-', 'e6'), EP, 'Land on e6.'),
    mv('Black to move. Capture en passant.', F('Ke1 Pc4 ke8 pb4', 'b', '-', 'c3'), EP, 'Land on c3.'),
    mv('Promote your pawn.', F('Ka1 kh8 Pc7'), PROMOTE, 'Push to c8.'),
    mv('Black to move. Promote.', F('Kh1 ka8 pd2', 'b'), PROMOTE, 'Push to d1.'),
    choice('Your king has moved once and come back. Can you still castle?', ['No', 'Yes'], 0, 'Once the king moves, castling is gone for good.'),
    mv('Only one side is possible. Castle.', F('Ke1 Ra1 Rh1 ke8 ba6', 'w', 'KQ'), CASTLE, 'f1 is watched.'),
  ),
};
