// Fast alpha-beta chess engine (0x88 board). Pure TypeScript with no dependencies, so it runs in the app and in Node tests.
// chess.js stays the source of truth for the game itself; the engine only reads a FEN and returns a move in UCI form.

const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
const VALUE = [0, 100, 320, 330, 500, 900, 0];
const MATE = 100000;

// Piece-square tables from White's side, rank 8 first.
const T: number[][] = [
  [],
  [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
];
const KING_END = [-50,-40,-30,-20,-20,-30,-40,-50,-30,-20,-10,0,0,-10,-20,-30,-30,-10,20,30,30,20,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,30,40,40,30,-10,-30,-30,-10,20,30,30,20,-10,-30,-30,-30,0,0,0,0,-30,-30,-50,-30,-30,-30,-30,-30,-30,-50];

const KN = [33, 31, 18, 14, -33, -31, -18, -14];
const KG = [1, -1, 16, -16, 17, 15, -17, -15];
const DIAG = [17, 15, -17, -15];
const ORTH = [1, -1, 16, -16];

export type EMove = { from: number; to: number; piece: number; cap: number; promo: number; flag: number };
// flag: 0 normal, 1 double pawn push, 2 en passant, 3 castle

type Undo = { m: EMove; castle: number; ep: number; half: number };

export class Position {
  b = new Int8Array(128);
  side = 1;
  castle = 0;
  ep = -1;
  half = 0;
  king = [0, 0]; // [white, black]
  stack: Undo[] = [];

  static fromFen(fen: string): Position {
    const p = new Position();
    const [rows, turn, cas, ep, half] = fen.trim().split(/\s+/);
    const map: Record<string, number> = { p: P, n: N, b: B, r: R, q: Q, k: K };
    let rank = 7, file = 0;
    for (const ch of rows) {
      if (ch === '/') { rank--; file = 0; continue; }
      if (ch >= '1' && ch <= '8') { file += Number(ch); continue; }
      const t = map[ch.toLowerCase()];
      const white = ch !== ch.toLowerCase();
      const sq = rank * 16 + file;
      p.b[sq] = white ? t : -t;
      if (t === K) p.king[white ? 0 : 1] = sq;
      file++;
    }
    p.side = turn === 'b' ? -1 : 1;
    p.castle = (cas?.includes('K') ? 1 : 0) | (cas?.includes('Q') ? 2 : 0) | (cas?.includes('k') ? 4 : 0) | (cas?.includes('q') ? 8 : 0);
    p.ep = ep && ep !== '-' ? sqFromName(ep) : -1;
    p.half = Number(half) || 0;
    return p;
  }

  attacked(sq: number, by: number): boolean {
    const b = this.b;
    // pawns
    const pd = by === 1 ? -16 : 16;
    for (const d of [pd + 1, pd - 1]) {
      const s = sq + d;
      if (!(s & 0x88) && b[s] === by * P) return true;
    }
    for (const d of KN) {
      const s = sq + d;
      if (!(s & 0x88) && b[s] === by * N) return true;
    }
    for (const d of KG) {
      const s = sq + d;
      if (!(s & 0x88) && b[s] === by * K) return true;
    }
    for (const d of DIAG) {
      let s = sq + d;
      while (!(s & 0x88)) {
        const v = b[s];
        if (v) { if (v === by * B || v === by * Q) return true; break; }
        s += d;
      }
    }
    for (const d of ORTH) {
      let s = sq + d;
      while (!(s & 0x88)) {
        const v = b[s];
        if (v) { if (v === by * R || v === by * Q) return true; break; }
        s += d;
      }
    }
    return false;
  }

  inCheck(): boolean {
    return this.attacked(this.king[this.side === 1 ? 0 : 1], -this.side);
  }

  pseudo(capturesOnly = false): EMove[] {
    const out: EMove[] = [];
    const b = this.b, us = this.side;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const v = b[sq];
      if (!v || Math.sign(v) !== us) continue;
      const t = Math.abs(v);
      if (t === P) {
        const fwd = us === 1 ? 16 : -16;
        const startRank = us === 1 ? 1 : 6;
        const lastRank = us === 1 ? 7 : 0;
        const one = sq + fwd;
        if (!(one & 0x88) && !b[one]) {
          if (one >> 4 === lastRank) for (const pr of [Q, N, R, B]) out.push({ from: sq, to: one, piece: P, cap: 0, promo: pr, flag: 0 });
          else if (!capturesOnly) {
            out.push({ from: sq, to: one, piece: P, cap: 0, promo: 0, flag: 0 });
            const two = one + fwd;
            if (sq >> 4 === startRank && !b[two]) out.push({ from: sq, to: two, piece: P, cap: 0, promo: 0, flag: 1 });
          }
        }
        for (const d of [fwd + 1, fwd - 1]) {
          const s = sq + d;
          if (s & 0x88) continue;
          if (b[s] && Math.sign(b[s]) === -us) {
            const cap = Math.abs(b[s]);
            if (s >> 4 === lastRank) for (const pr of [Q, N, R, B]) out.push({ from: sq, to: s, piece: P, cap, promo: pr, flag: 0 });
            else out.push({ from: sq, to: s, piece: P, cap, promo: 0, flag: 0 });
          } else if (s === this.ep) out.push({ from: sq, to: s, piece: P, cap: P, promo: 0, flag: 2 });
        }
        continue;
      }
      const dirs = t === N ? KN : t === B ? DIAG : t === R ? ORTH : KG;
      const slide = t === B || t === R || t === Q;
      for (const d of t === Q ? KG : dirs) {
        let s = sq + d;
        while (!(s & 0x88)) {
          const w = b[s];
          if (w) {
            if (Math.sign(w) === -us) out.push({ from: sq, to: s, piece: t, cap: Math.abs(w), promo: 0, flag: 0 });
            break;
          }
          if (!capturesOnly) out.push({ from: sq, to: s, piece: t, cap: 0, promo: 0, flag: 0 });
          if (!slide) break;
          s += d;
        }
      }
      if (t === K && !capturesOnly) {
        const home = us === 1 ? 4 : 116;
        if (sq === home && !this.attacked(home, -us)) {
          const ks = us === 1 ? 1 : 4, qs = us === 1 ? 2 : 8;
          if (this.castle & ks && !b[home + 1] && !b[home + 2] && b[home + 3] === us * R && !this.attacked(home + 1, -us))
            out.push({ from: home, to: home + 2, piece: K, cap: 0, promo: 0, flag: 3 });
          if (this.castle & qs && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === us * R && !this.attacked(home - 1, -us))
            out.push({ from: home, to: home - 2, piece: K, cap: 0, promo: 0, flag: 3 });
        }
      }
    }
    return out;
  }

  make(m: EMove): boolean {
    const b = this.b, us = this.side;
    this.stack.push({ m, castle: this.castle, ep: this.ep, half: this.half });
    b[m.to] = m.promo ? us * m.promo : b[m.from];
    b[m.from] = 0;
    if (m.flag === 2) b[m.to - (us === 1 ? 16 : -16)] = 0;
    if (m.flag === 3) {
      if (m.to > m.from) { b[m.to - 1] = b[m.to + 1]; b[m.to + 1] = 0; }
      else { b[m.to + 1] = b[m.to - 2]; b[m.to - 2] = 0; }
    }
    if (m.piece === K) this.king[us === 1 ? 0 : 1] = m.to;
    this.ep = m.flag === 1 ? (m.from + m.to) >> 1 : -1;
    this.half = m.piece === P || m.cap ? 0 : this.half + 1;
    for (const s of [m.from, m.to]) {
      if (s === 4) this.castle &= ~3;
      if (s === 116) this.castle &= ~12;
      if (s === 7) this.castle &= ~1;
      if (s === 0) this.castle &= ~2;
      if (s === 119) this.castle &= ~4;
      if (s === 112) this.castle &= ~8;
    }
    this.side = -us;
    if (this.attacked(this.king[us === 1 ? 0 : 1], -us)) { this.unmake(); return false; }
    return true;
  }

  unmake() {
    const u = this.stack.pop()!;
    const m = u.m, b = this.b;
    this.side = -this.side;
    const us = this.side;
    b[m.from] = us * m.piece;
    b[m.to] = m.cap && m.flag !== 2 ? -us * m.cap : 0;
    if (m.flag === 2) b[m.to - (us === 1 ? 16 : -16)] = -us * P;
    if (m.flag === 3) {
      if (m.to > m.from) { b[m.to + 1] = b[m.to - 1]; b[m.to - 1] = 0; }
      else { b[m.to - 2] = b[m.to + 1]; b[m.to + 1] = 0; }
    }
    if (m.piece === K) this.king[us === 1 ? 0 : 1] = m.from;
    this.castle = u.castle;
    this.ep = u.ep;
    this.half = u.half;
  }

  legal(): EMove[] {
    const out: EMove[] = [];
    for (const m of this.pseudo()) if (this.make(m)) { this.unmake(); out.push(m); }
    return out;
  }

  // Score from the side to move's point of view.
  evaluate(): number {
    const b = this.b;
    let heavy = 0;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const t = Math.abs(b[sq]);
      if (t > P && t < K) heavy += VALUE[t];
    }
    const endgame = heavy <= 1300;
    let score = 0;
    for (let sq = 0; sq < 128; sq++) {
      if (sq & 0x88) { sq += 7; continue; }
      const v = b[sq];
      if (!v) continue;
      const t = Math.abs(v);
      const r = sq >> 4, f = sq & 7;
      const idx = v > 0 ? (7 - r) * 8 + f : r * 8 + f;
      const table = t === K && endgame ? KING_END : T[t];
      const s = VALUE[t] + table[idx];
      score += v > 0 ? s : -s;
    }
    return score * this.side;
  }
}

export function sqFromName(n: string): number {
  return (Number(n[1]) - 1) * 16 + (n.charCodeAt(0) - 97);
}
export function sqName(s: number): string {
  return String.fromCharCode(97 + (s & 7)) + ((s >> 4) + 1);
}
export function toUci(m: EMove): string {
  return sqName(m.from) + sqName(m.to) + (m.promo ? ' nbrq'[m.promo - 1] : '');
}

function orderKey(m: EMove): number {
  return (m.cap ? 10 * VALUE[m.cap] - VALUE[m.piece] + 1000 : 0) + (m.promo ? VALUE[m.promo] : 0);
}

type Ctx = { nodes: number; deadline: number; stopped: boolean };

function quiesce(p: Position, alpha: number, beta: number, ctx: Ctx, depth: number): number {
  ctx.nodes++;
  const stand = p.evaluate();
  if (stand >= beta) return beta;
  if (stand > alpha) alpha = stand;
  if (depth <= 0) return alpha;
  const moves = p.pseudo(true).sort((a, b) => orderKey(b) - orderKey(a));
  for (const m of moves) {
    if (!p.make(m)) continue;
    const s = -quiesce(p, -beta, -alpha, ctx, depth - 1);
    p.unmake();
    if (s >= beta) return beta;
    if (s > alpha) alpha = s;
  }
  return alpha;
}

function negamax(p: Position, depth: number, alpha: number, beta: number, ply: number, ctx: Ctx, q: boolean): number {
  if ((++ctx.nodes & 1023) === 0 && Date.now() > ctx.deadline) ctx.stopped = true;
  if (ctx.stopped) return 0;
  if (p.half >= 100) return 0;
  const check = p.inCheck();
  if (check) depth++; // look one move further when in check
  if (depth <= 0) return q ? quiesce(p, alpha, beta, ctx, 6) : p.evaluate();
  const moves = p.pseudo().sort((a, b) => orderKey(b) - orderKey(a));
  let any = false;
  let best = -Infinity;
  for (const m of moves) {
    if (!p.make(m)) continue;
    any = true;
    const s = -negamax(p, depth - 1, -beta, -alpha, ply + 1, ctx, q);
    p.unmake();
    if (s > best) best = s;
    if (s > alpha) alpha = s;
    if (alpha >= beta) break;
  }
  if (!any) return check ? -MATE + ply : 0;
  return best;
}

export type Scored = { uci: string; move: EMove; score: number };

// Scores every root move with iterative deepening until the time budget runs out.
export function scoreMoves(fen: string, maxDepth: number, budgetMs: number, quiescence = true, exact = false): Scored[] {
  const p = Position.fromFen(fen);
  const ctx: Ctx = { nodes: 0, deadline: Date.now() + budgetMs, stopped: false };
  let result: Scored[] = p
    .legal()
    .sort((a, b) => orderKey(b) - orderKey(a))
    .map((move) => ({ uci: toUci(move), move, score: 0 }));
  for (let depth = 1; depth <= maxDepth; depth++) {
    const round: Scored[] = [];
    let alpha = -Infinity;
    for (const r of result) {
      p.make(r.move);
      // exact: full window, so every move gets a true score (weaker bots choose among near-best moves).
      // Otherwise moves that can't beat the best so far are only bounded, which is much faster.
      const s = -negamax(p, depth - 1, -Infinity, exact ? Infinity : -alpha + 1, 1, ctx, quiescence);
      p.unmake();
      if (ctx.stopped) break;
      if (s > alpha) alpha = s;
      round.push({ ...r, score: s });
    }
    if (ctx.stopped) {
      if (round.length) {
        // Keep what this depth finished, ranked ahead of the rest.
        const done = new Set(round.map((r) => r.uci));
        result = [...round.sort((a, b) => b.score - a.score), ...result.filter((r) => !done.has(r.uci))];
      }
      break;
    }
    result = round.sort((a, b) => b.score - a.score);
    if (result[0] && Math.abs(result[0].score) > MATE - 100) break;
  }
  return result;
}

export function perft(p: Position, depth: number): number {
  if (depth === 0) return 1;
  let n = 0;
  for (const m of p.pseudo()) {
    if (!p.make(m)) continue;
    n += perft(p, depth - 1);
    p.unmake();
  }
  return n;
}

export { MATE };
