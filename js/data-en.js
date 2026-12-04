/* English content overlay. Arabic stays the source in data.js; every string here mirrors it. */
window.ACADEMY_EN = {
  italian: {
    summary: 'The oldest documented opening still played at the top: rapid development and a bishop aimed at f7.',
    history: 'Recorded in 15th-century manuscripts and played by Gioachino Greco in the 17th century. It returned to elite events in the last decade through the quiet 4.d3 as an alternative to the Ruy Lopez.',
    ideas: ['The c4 bishop eyes the weak f7 square before Black castles.', 'The classical plan c3 then d4 builds a two-pawn centre.', 'In the quiet version d4 is delayed and the knight travels d2–f1–g3.'],
    plans: ['Castle early, then Re1 and h3 to stop Bg4.', 'Reroute the b1 knight to g3 via d2 and f1.', 'Expand on the queenside with a4 and b4 when useful.'],
    mistakes: ['An early Ng5 without preparation wastes time against correct defence.', 'Pushing d4 before c3 allows exchanges that free Black.', 'Forgetting that ...Bxf2+ is available while the king stays in the centre.'],
    games: [{ t: 'Anderssen vs Dufresne, Berlin 1852', d: 'The "Evergreen Game": a classic example of the Evans Gambit and a direct sacrificial attack.' }],
    lines: {
      giuoco: { name: 'Giuoco Piano: open centre', notes: { 5: 'Black mirrors the bishop and targets f2 in turn.', 6: 'c3 prepares d4 for a full centre.', 8: 'The central strike: White challenges e5 at once.', 11: 'An annoying check that forces White to trade.', 15: 'Black hits the centre before White can play e5.' } },
      pianissimo: { name: 'Giuoco Pianissimo (4.d3)', notes: { 6: 'The quiet choice of elite players: long manoeuvring instead of an early clash.', 12: 'The rook on e1 supports e4 and prepares Nbd2–f1.', 13: 'a6 keeps a7 available for the bishop if White plays b4.' } },
      twoknights: { name: 'Two Knights: the Ng5 attack', notes: { 6: 'White attacks f7 directly.', 7: 'The only good reply: block the bishop’s diagonal.', 9: 'Black gives a pawn for time and activity.', 17: 'Black kicks the knight and gains space.' } },
      evans: { name: 'Evans Gambit', notes: { 6: 'A pawn sacrifice to gain time for c3 and d4.', 12: 'White castles and leaves the pawn: development matters more here.' } },
      fried: { name: 'Fried Liver: punishing 5...Nxd5?', notes: { 9: 'A natural recapture, but it leaves f7 without enough defenders.', 10: 'The knight sacrifice drags the king into the open.', 12: 'Check with gain of time; the king must step forward.', 14: 'More pressure on the pinned d5 knight; White’s attack is worth more than the piece.' } },
      shilling: { name: 'Blackburne Shilling: do not take e5', notes: { 5: 'A dubious move that sets a trap.', 6: 'The mistake: grabbing e5 walks into a queen attack.', 7: 'The queen hits the knight and g2 together.', 13: 'Smothered-style mate. The right answer to 3...Nd4 is 4.Nxd4 or simply O-O.' } }
    }
  },
  ruy: {
    summary: 'The deepest 1.e4 e5 opening: slow pressure on the e5 defender and a long strategic fight.',
    history: 'Named after the Spanish priest Ruy López de Segura, who analysed it in 1561. For over a century it was the main test of 1...e5 in world championship matches.',
    ideas: ['Bb5 attacks the knight that defends e5, indirectly.', 'White builds a centre with c3 and d4 while keeping the bishop via Bb3–c2.', 'The Nbd2–f1–g3 manoeuvre is a key idea of the closed lines.'],
    plans: ['h3 to stop Bg4, then d4.', 'Bring the knight to g3 or e3 to support a kingside attack.', 'In the Berlin: an early endgame where the kingside majority can be converted.'],
    mistakes: ['Taking e5 early after Bxc6 before castling (the pawn is not really won because of ...Qd4).', 'Neglecting a4 against ...b5 and giving Black the queenside.', 'Rushing d4 before h3 allows an annoying ...Bg4.'],
    games: [{ t: 'Capablanca vs Marshall, New York 1918', d: 'The game where the Marshall Attack first appeared, and Capablanca defended it successfully.' }],
    lines: {
      closed: { name: 'Closed Ruy Lopez', notes: { 4: 'The bishop pressures the e5 defender.', 5: 'Morphy Defence: Black asks the bishop its intentions.', 8: 'Castle first; e4 is not really threatened yet.', 11: 'b5 drives the bishop back and gains space.', 16: 'h3 is a key prophylactic move, stopping Bg4 before d4.' } },
      berlin: { name: 'Berlin Defence', notes: { 5: 'The "Berlin Wall" revived by Kramnik against Kasparov in 2000.', 7: 'Black takes the pawn temporarily.', 15: 'An early endgame: Black lost castling rights but keeps the bishop pair.' } },
      exchange: { name: 'Exchange Variation', notes: { 6: 'White gives the bishop to damage Black’s pawn structure.', 9: 'f6 defends e5 firmly.', 16: 'Endgame: White’s kingside majority can be converted.' } },
      marshall: { name: 'Marshall Attack', notes: { 15: 'Marshall’s sacrifice: a pawn for a long attack on the king.', 21: 'c6 supports the knight and prepares ...Bd6 and ...Qh4.' } },
      noah: { name: 'Noah’s Ark Trap', notes: { 14: 'The mistake: the queen grabs d4 and walks into ...c5.', 15: 'c5 attacks the queen and prepares to trap the b3 bishop.', 21: 'c4 shuts the bishop in for good. White loses a piece.' } }
    }
  },
  najdorf: {
    summary: 'Black’s most famous sharp answer to 1.e4: asymmetrical play and winning chances for both sides.',
    history: 'Named after Miguel Najdorf, it became the weapon of Fischer and then Kasparov in world championship matches. It is still the most studied Sicilian.',
    ideas: ['5...a6 is flexible: it stops Nb5 and Bb5 and prepares ...e5 or ...e6.', 'Black fights on the queenside along the open c-file.', 'The d6–e5 structure controls d4 at the cost of a hole on d5.'],
    plans: ['...b5 and ...Bb7 to pressure e4.', 'Rook to c8; the exchange sacrifice on c3 is a recurring idea.', 'Control d5 with a knight or the e6 bishop.'],
    mistakes: ['Giving White the d5 square for nothing.', 'Castling too late against a g4–g5 pawn storm.', 'Trading on d4 without reason, which strengthens White’s centre.'],
    games: [],
    lines: {
      english: { name: 'English Attack (6.Be3)', notes: { 9: 'The Najdorf move.', 11: 'Black kicks the knight and controls d4.', 13: 'The bishop controls d5 and prepares ...b5.', 18: 'Opposite-side castling: a race of attacks.' } },
      bg5: { name: 'Old main line (6.Bg5)', notes: { 11: 'e6 rules out sacrifices on d5 and frees the bishop.', 15: 'The queen on c7 eyes c3 and watches e5.' } },
      be2: { name: 'Classical (6.Be2)', notes: { 11: 'Against quiet play Black takes the centre with ...e5.', 17: 'The e6 bishop controls d5, the key square of this structure.' } },
      alapin: { name: 'Against the Alapin (2.c3)', notes: { 3: 'Hitting e4 at once stops White from building d4 calmly.', 11: 'Black challenges the advanced e5 pawn.' } }
    }
  },
  french: {
    summary: 'A solid defence: less space in exchange for an organised counterattack on White’s centre.',
    history: 'Named after a correspondence match between London and Paris in 1834. Botvinnik, Korchnoi and Yusupov played it throughout their careers.',
    ideas: ['The d5–e6 chain faces e5–d4: Black hits the base d4 with ...c5.', 'The light-squared bishop on c8 is the traditional French problem.', '...f6 is a second strike at the head of the chain.'],
    plans: ['...c5, ...Nc6 and ...Qb6 to pressure d4.', 'Develop the c8 bishop via ...b6 and ...Ba6 or ...Bd7–e8–h5.', 'In the Winawer: damage White’s structure in exchange for the dark bishop.'],
    mistakes: ['Delaying ...c5 lets White support the centre undisturbed.', 'Castling short early into Bd3 and Qg4.', 'Taking on d4 when it opens lines for White’s pieces.'],
    games: [],
    lines: {
      advance: { name: 'Advance Variation', notes: { 5: 'The natural strike at the base of the chain.', 9: 'The queen hits d4 and b2 together.', 11: 'c4 closes the queenside and prevents b4.' } },
      winawer: { name: 'Winawer', notes: { 5: 'The bishop pins the knight and threatens e4.', 9: 'Black gives the bishop to wreck White’s pawns.', 12: 'Qg4 attacks g7 directly.' } },
      tarrasch: { name: 'Tarrasch (3.Nd2)', notes: { 5: 'The most direct answer: hit the centre at once.', 7: 'The queen recaptures; the d2 knight cannot harass it quickly.' } },
      exchange: { name: 'Exchange Variation', notes: { 5: 'Symmetrical structure; the c8 bishop is freed at once.', 11: 'The fight will be about piece placement, not structure.' } },
      frenchtrap: { name: 'Advance trap: 8...Qxd4??', notes: { 13: 'Black wins a pawn, but the d4 pawn is defended by a trick.', 15: 'The mistake: the queen takes on d4.', 16: 'Bb5+ uncovers the d1 queen on d4. Black loses the queen.' } }
    }
  },
  caro: {
    summary: 'A sturdy defence: ...c6 supports ...d5 and the c8 bishop comes out before the chain closes.',
    history: 'Named after Horatio Caro and Marcus Kann, who analysed it in the 1880s. Capablanca, Botvinnik and Karpov played it, and many elite players love it today.',
    ideas: ['c6 supports d5 without blocking the c8 bishop.', 'The bishop comes out to f5 or g4 before ...e6.', 'Solid endgames, because Black’s structure has no obvious weakness.'],
    plans: ['...Bf5 then ...e6 and ...c5 in the Advance.', 'In the Classical: ...Nd7, ...Ngf6, ...e6 and sometimes long castling.', 'In the Panov: play against the isolated d4 pawn.'],
    mistakes: ['Playing ...e6 before developing the c8 bishop turns it into a bad French.', 'Being late with ...c5 against the Advance.', 'Allowing h5 to trap the bishop without a response.'],
    games: [],
    lines: {
      advance: { name: 'Advance Variation', notes: { 5: 'The bishop comes out before ...e6 closes the chain.', 9: 'Strike d4 once development is secure.' } },
      classical: { name: 'Classical', notes: { 7: 'The bishop develops with tempo on the knight.', 10: 'h4 threatens h5 to trap the bishop.', 11: 'h6 gives the bishop a retreat on h7.' } },
      exch: { name: 'Exchange Variation', notes: { 11: 'The bishop gets out actively before ...e6.', 13: 'The queen defends b7 indirectly.' } },
      panov: { name: 'Panov Attack', notes: { 6: 'White heads for an isolated-pawn structure.', 13: 'The knight on d5 is the ideal blockader of the isolated pawn.' } },
      carotrap: { name: 'Smothered-mate trap: 5...Ngf6??', notes: { 8: 'Qe2 looks harmless but sets a famous trap.', 9: 'The mistake: the natural knight move blocks the king’s last square.', 10: 'Nd6 is smothered mate. Play 5...Ndf6 instead.' } }
    }
  },
  qgd: {
    summary: 'The mother opening of 1.d4: calm central pressure and clear plans every serious player learns.',
    history: 'Mentioned in the Göttingen manuscript around 1490. It was the main battleground of most world championship matches in the first half of the 20th century.',
    ideas: ['c4 attacks d5 to undermine Black’s centre.', 'Not a real sacrifice: the pawn is usually regained easily.', 'Pressure on the c-file and the b4–b5 minority attack in the Exchange.'],
    plans: ['Bg5 pins the f6 knight and adds pressure on d5.', 'The minority attack b4–b5 to create a weakness on c6.', 'In the Accepted: regain the pawn with e3 and Bxc4.'],
    mistakes: ['Trying to keep the c4 pawn as Black with ...b5 is usually costly.', 'Neglecting the c1 bishop before e3.', 'Needless central exchanges that free Black.'],
    games: [],
    lines: {
      'qgd-main': { name: 'Declined: Tartakower line', notes: { 2: 'The offer: a wing pawn for the centre.', 3: 'Black declines and supports d5.', 6: 'The pin adds pressure on d5.', 13: 'b6 prepares ...Bb7 to solve the bishop problem.' } },
      'qgd-exch': { name: 'Exchange Variation', notes: { 6: 'The exchange fixes the structure early; the minority attack becomes available.', 16: 'Nge2 keeps the f3 and e4 plan open.' } },
      qga: { name: 'Queen’s Gambit Accepted', notes: { 3: 'Black takes temporarily to free the game.', 8: 'White has regained the pawn with development.', 9: 'The natural strike at White’s centre.' } },
      slav: { name: 'Slav Defence', notes: { 3: 'c6 supports d5 while keeping the c8 bishop free.', 8: 'a4 stops ...b5, which would protect the extra pawn.' } },
      elephant: { name: 'Elephant Trap: 6.Nxd5??', notes: { 7: 'Nbd7 looks like it leaves d5 hanging.', 10: 'The mistake: White takes d5 believing the f6 knight is pinned.', 11: 'Black ignores the "pin" and gives up the queen.', 13: 'Bb4+ wins the material back with interest.', 17: 'Black ends up a knight ahead.' } }
    }
  },
  kid: {
    summary: 'An attacking defence: Black concedes the centre, then strikes it and storms the kingside.',
    history: 'Long considered dubious until Soviet players proved it in the 1940s; later the weapon of Fischer and Kasparov.',
    ideas: ['The g7 bishop is the heart of the defence along the long diagonal.', '...e5 or ...c5 to hit White’s centre.', 'After d5 closes the centre, Black attacks with ...f5.'],
    plans: ['...Ne7 and ...Nd7, then ...f5, ...f4 and ...g5.', 'White attacks on the queenside with c5: a race of attacks.', 'In the Sämisch: ...c5 or ...c6 to open the queenside.'],
    mistakes: ['Being slow with ...f5 lets White’s attack arrive first.', 'Trading the g7 bishop for nothing.', 'Opening the centre when White’s pieces are more active.'],
    games: [],
    lines: {
      classical: { name: 'Classical: Mar del Plata', notes: { 11: 'The classical central strike.', 14: 'The centre locks: White attacks on the queenside, Black on the kingside.', 17: 'The knight clears the way for ...f5.' } },
      saemisch: { name: 'Sämisch', notes: { 8: 'f3 supports e4 and prepares g4 and a kingside attack.', 13: 'The knight prepares ...f5 at once.' } },
      fourpawns: { name: 'Four Pawns Attack', notes: { 8: 'Maximum central ambition: four pawns in the centre.', 11: 'The strongest reply: hit d4 before development is complete.' } },
      fianch: { name: 'Fianchetto Variation', notes: { 6: 'White meets the bishop with a bishop on the same diagonal.', 13: 'The usual central strike once development is complete.' } }
    }
  },
  london: {
    summary: 'A fixed set-up that works against most defences: d4, Bf4, e3 and c3 in a sturdy triangle.',
    history: 'Seen at London 1922, then revived by Carlsen and many elite players in the last decade for its flexibility.',
    ideas: ['The bishop goes to f4 before e3 so it is not locked in.', 'The c3–d4–e3 pyramid gives a solid centre.', 'Kingside attack via Ne5 and sometimes h4.'],
    plans: ['Nbd2 and Bd3, then castle short.', 'Ne5 with f4 in a Stonewall-like structure.', 'Bg3 to avoid a ...Bd6 trade on Black’s terms.'],
    mistakes: ['Leaving b2 undefended against ...Qb6.', 'Delaying Bf4 until after e3 locks the bishop in.', 'Playing on autopilot without regard to Black’s plan.'],
    games: [],
    lines: {
      main: { name: 'Main line against ...d5', notes: { 2: 'The bishop comes out before e3.', 8: 'c3 supports d4 against pressure on the c-file.', 12: 'Bg3 keeps the bishop and avoids damaged pawns.' } },
      vsg6: { name: 'Against the Indian set-up (...g6)', notes: { 10: 'h3 gives the bishop a retreat and stops ...Nh5 or ...Bg4.' } },
      vsqb6: { name: 'Against ...c5 and ...Qb6', notes: { 7: 'Black attacks b2 early.', 8: 'Qb3 offers a queen trade and defends b2.', 12: 'The queen returns to guard b2 and the bishop.' } }
    }
  },
  english: {
    summary: 'A flank opening: White controls d5 from the side and keeps the centre flexible.',
    history: 'Named after Howard Staunton, who played it in his 1843 match against Saint-Amant. Botvinnik, Kasparov and Carlsen all used it.',
    ideas: ['c4 fights for d5 without committing the central pawns.', 'The g2 bishop pressures the long diagonal and b7.', 'Against ...e5 White plays a reversed Sicilian with an extra tempo.'],
    plans: ['g3, Bg2, Nc3 and Nf3, then a timely d4 or b4.', 'Queenside expansion with a3, b4 and Rb1.', 'Against the Symmetrical: open the centre with d4 at the right moment.'],
    mistakes: ['Playing d4 too early and transposing into lines you did not prepare.', 'Neglecting central control and letting Black build a big centre for free.', 'Leaving the g2 bishop blocked by its own pawns.'],
    games: [],
    lines: {
      reversed: { name: 'Reversed Sicilian (1...e5)', notes: { 6: 'g3 prepares the fianchetto against Black’s centre.', 8: 'The Sicilian structure with colours reversed and an extra tempo.', 10: 'The g2 bishop eyes the d5 knight and b7.' } },
      symmetrical: { name: 'Symmetrical (1...c5)', notes: { 3: 'Black copies White’s set-up.', 12: 'd4 opens the centre at the right moment.' } },
      mikenas: { name: 'Mikenas–Carls (1...Nf6 2...e6 3.e4)', notes: { 4: 'White grabs the centre at once.', 6: 'e5 drives the f6 knight away.', 8: 'A forcing sequence with mutual captures.', 17: 'A sharp position with open lines for both sides.' } },
      qgd: { name: 'Transposition to the Queen’s Gambit (1...e6 2...d5)', notes: { 4: 'd4 transposes to Queen’s Gambit structures.', 8: 'Bg5 pins and keeps the initiative.' } }
    }
  }
};
window.PUZZLES_EN = {
  p1: { theme: 'Back-rank mate', goal: 'White to play and mate in one.', explain: 'Black’s own pawns trap the king on the back rank, and the rook reaches d8 unopposed.' },
  p2: { theme: 'Scholar’s mate', goal: 'White to play and mate in one.', explain: 'Queen and bishop meet on f7, a square only the king defends.' },
  p3: { theme: 'Smothered mate', goal: 'White to play and mate in one.', explain: 'The king is surrounded by its own pieces, and the knight checks from f7 where it cannot be taken or blocked.' },
  p4: { theme: 'Queen and bishop on the long diagonal', goal: 'White to play and mate in one.', explain: 'The b2 bishop covers g7 and h8, so the queen only needs to close the back rank.' },
  p5: { theme: 'King and queen', goal: 'White to play and mate in one. More than one move works.', explain: 'The white king protects the queen and covers the flight squares, so the right queen check ends the game.' },
  p6: { theme: 'Back rank: forcing the block', goal: 'White to play and mate in two.', explain: 'After Rd8+ Black can only block with ...Re8, and the white rook takes with mate.' },
  p7: { theme: 'Smothered mate with a sacrifice', goal: 'White to play and mate in two.', explain: 'The queen sacrifices itself on g8, the rook must take, and the knight checks from f7 with the king boxed in by its own pieces.' },
  p8: { theme: 'Rook ladder', goal: 'White to play and mate in two.', explain: 'One rook cuts the king off on the back rank and the other comes down to mate, like rungs of a ladder.' },
  p9: { theme: 'Corridor mate', goal: 'White to play and mate in one.', explain: 'The king is stuck behind its pawns in the corner and the rook seals the back rank.' },
  t1: { theme: 'Knight fork', goal: 'White to play and win the queen.', explain: 'Ne7+ checks the king and attacks the queen on c8 at the same time. After the king moves, Nxc8.' },
  t2: { theme: 'Queen double attack', goal: 'White to play and win the rook.', explain: 'Qd5+ checks along the diagonal to g8 and attacks the a8 rook along the other diagonal.' },
  t3: { theme: 'Bishop skewer', goal: 'White to play and win the queen.', explain: 'Bc4+ checks the king on d5; once it steps off the diagonal, the bishop takes the queen behind it on g8.' },
  t4: { theme: 'Discovered check', goal: 'White to play and win the queen.', explain: 'Moving the knight uncovers check from the e1 rook while the knight attacks the queen on b6.' },
  t5: { theme: 'Pin against the king', goal: 'White to play and win the queen.', explain: 'Be4 pins the queen to the king on a8. Defended by the e1 rook, the bishop wins the queen next move.' },
  t6: { theme: 'Back-rank defence', goal: 'White to play: stop the threat of ...Re1#.', explain: 'A luft move such as h3 or g3, or Kf1, gives the king room. Ignoring the threat loses at once.' },
  t7: { theme: 'Defending f7', goal: 'Black to play: defend against Qxf7#.', explain: 'g6 or Qe7 covers f7. The tempting ...Nf6?? allows mate.' },
  t8: { theme: 'Rook skewer', goal: 'White to play and win the queen.', explain: 'Rh5+ checks along the fifth rank; when the king leaves, the rook takes the queen on a5.' }
};
