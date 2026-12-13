import { choice, F, info, L, MATE, mv, only, play, START } from '../build';
import type { Goal, Unit } from '../types';

const CASTLE: Goal = { type: 'castle' };
// 1.e4 e5
const E4E5 = 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2';
// 1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5
const ITALIAN = 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4';
// 1.e4 e5 2.Bc4 Nc6 3.Qh5, Black to defend f7
const SCHOLAR_THREAT = 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3';
// 1.e4 e5 2.Qh5 Nc6 3.Bc4 Nf6??, White to mate
const SCHOLAR_MATE = 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4';
// 1.f3 e5 2.g4, Black to mate
const FOOLS_MATE = 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2';

export const unit10: Unit = {
  title: 'Your first match',
  lessons: [
    L(
      'Take the center',
      info('The center', 'The four middle squares are the best seats on the board. Pieces there reach more squares.'),
      mv('Make a strong first move: put a pawn in the center.', START, only('e2e4', 'd2d4'), 'e4 or d4.'),
      choice('Which squares are the center?', ['d4, e4, d5, e5', 'a1, h1, a8, h8', 'a4, h4, a5, h5'], 0, 'The four in the middle.'),
      mv('Black to move. Answer in the center.', 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1', only('e7e5', 'd7d5', 'c7c5', 'e7e6'), 'Fight for the middle too.'),
      choice('Why do pieces like the center?', ['They reach more squares', "They're safer from checks"], 0, 'A knight in the middle hits 8 squares, in the corner only 2.'),
    ),
    L(
      'Develop your pieces',
      info('Development', 'Get your knights and bishops off the back rank early. Move each piece once before moving one twice.'),
      mv('Develop a knight toward the center.', E4E5, only('g1f3', 'b1c3'), 'f3 or c3.'),
      choice('Early in the game, what should you move first?', ['Knights and bishops', 'The queen', 'Rook pawns'], 0, "An early queen gets chased around."),
      mv('Develop your bishop to an active square.', 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', only('f1c4', 'f1b5'), 'c4 or b5.'),
      choice('Should you move the same piece many times in the opening?', ['No', 'Yes'], 0, 'Bring everyone out first.'),
    ),
    L(
      'Castle early',
      mv('Your pieces are out. Castle to keep your king safe.', ITALIAN, CASTLE, 'Kingside is ready.'),
      choice('Where is the king safest in the opening?', ['Castled, behind pawns', 'In the center', 'Out in front'], 0, 'Tuck him away.'),
      choice('You still have to move your bishop before castling kingside. Why?', ['It sits between the king and the rook', 'Bishops have to move first by rule'], 0, 'The path has to be clear.'),
      choice('After castling, which piece often joins the game?', ['The rook', 'The king'], 0, 'The rook moves toward the center.'),
    ),
    L(
      'Reading moves',
      info('Notation', 'Each move is written with a letter for the piece and the square it lands on. K king, Q queen, R rook, B bishop, N knight. Pawns get no letter.'),
      choice('What does Nf3 mean?', ['A knight moves to f3', 'A pawn moves to f3'], 0, 'N is the knight.'),
      choice('What does e4 mean?', ['A pawn moves to e4', 'The king moves to e4'], 0, 'No letter means a pawn.'),
      choice('What does Bxc6 mean?', ['A bishop captures on c6', 'A bishop moves past c6'], 0, 'x means a capture.'),
      choice('What does O-O mean?', ['Castling kingside', 'Castling queenside', 'A draw'], 0, 'O-O-O is the long one.'),
      choice('What does a + after a move mean?', ['Check', 'Checkmate', 'A good move'], 0, '# means checkmate.'),
    ),
    L(
      'Quick traps',
      info("Scholar's mate", 'The queen and bishop team up on f7, the weakest square near the black king. Know it so it never happens to you.'),
      mv('Black to move. Stop the mate on f7.', SCHOLAR_THREAT, only('g7g6', 'd8e7', 'd8f6'), 'Block the queen or guard f7.'),
      mv('Black blundered. Checkmate.', SCHOLAR_MATE, MATE, 'f7.'),
      choice("Which square does Scholar's mate attack?", ['f7', 'e5', 'h7'], 0, 'f7 is guarded only by the king.'),
      mv("Black to move. Fool's mate.", FOOLS_MATE, MATE, 'The queen to h4.'),
    ),
    L(
      'Good manners',
      choice('What do players do before and after a game?', ['Shake hands or say good game', 'Leave without a word'], 0, 'Respect, win or lose.'),
      choice('Touch-move rule: you touch one of your pieces. Then...', ['You must move it, if it can move', 'You can pick another'], 0, "Think first, touch second."),
      choice('Your opponent is thinking. What should you do?', ['Stay quiet', 'Talk to help them'], 0, 'Let them focus.'),
      choice('In a game with clocks, you run out of time. What happens?', ["You lose, unless they can't mate", 'Nothing'], 0, 'Watch the clock.'),
    ),
    L(
      'Opening review',
      mv('Develop a knight.', E4E5, only('g1f3', 'b1c3'), 'Toward the center.'),
      mv('Castle.', ITALIAN, CASTLE, 'King to g1.'),
      mv('Black to move. Guard f7.', SCHOLAR_THREAT, only('g7g6', 'd8e7', 'd8f6'), 'Queen to e7 or f6, or pawn to g6.'),
      choice('Good opening plan?', ['Center, develop, castle', 'Queen out, attack fast'], 0, 'In that order.'),
    ),
    L(
      'Practice game',
      info('Your first game', "Play a whole game against Wobbly Pawn. Win or draw, it counts. Use everything you've learned."),
      choice('You win a piece early. What next?', ['Trade pieces and keep it simple', 'Attack with everything, no matter what'], 0, 'Ahead in material, trades help you.'),
      play('Play a full game against Wobbly Pawn.', START, 1, 'Center, develop, castle, then look for free pieces.', { need: 'result', maxMoves: 150 }),
    ),
    L(
      'One more game',
      play('Play a full game against Curious Knight.', START, 2, 'Check for hanging pieces before every move.', { need: 'result', maxMoves: 150 }),
      choice('Before every move, ask yourself...', ["What's my opponent threatening?", 'Which piece looks nicest?'], 0, 'Look at their last move first.'),
    ),
  ],
  test: L(
    'Final exam',
    choice('How many points is a rook worth?', ['5', '3', '9'], 0, 'Rooks are worth 5.'),
    mv('Checkmate in one move.', F('Kg6 Ra1 kg8'), MATE, 'Back rank.'),
    mv('Fork the king and rook.', F('Kg1 Nb5 ke8 ra8 ph7'), only('b5c7'), 'c7.'),
    mv('Castle kingside.', F('Ke1 Rh1 ke8', 'w', 'K'), { type: 'castle', side: 'k' }, 'King to g1.'),
    mv('Capture en passant.', F('Ke1 Pe5 ke8 pd5', 'w', '-', 'd6'), { type: 'enpassant' }, 'd6.'),
    mv('Promote your pawn.', F('Kh1 kh8 Pa7'), { type: 'promote' }, 'a8.'),
    mv('Win the queen.', F('Kg1 Rd1 kg8 qd6 pf7 pg7 ph7'), only('d1d6'), 'Free piece.'),
    mv('Checkmate without stalemating.', F('Kf6 Qg1 kh8'), MATE, 'g7.'),
    mv('Black blundered. Checkmate.', SCHOLAR_MATE, MATE, 'f7.'),
    play('Final game: beat or hold Curious Knight.', START, 2, 'Everything you know.', { need: 'result', maxMoves: 150 }),
  ),
};
