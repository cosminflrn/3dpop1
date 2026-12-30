// The hero's frames, taken from the side-view drawings one by one and turned into joint angles. 12 a second
// A frame: hip height (2 letters), then lean, chest, head, twist, R arm fwd, out, elbow, L arm, R thigh, knee, L thigh, knee, R foot, L foot
const USED = '15-33 39-65 67-85 87-99 102-105 107-119 133-158 160 163-166 168-174 177 179-183 185 191-205 207-210 217-226 229-240', DATA = "2`AC@ABBEBBEBCAC@?2XFC;A;BU@CMFNCF;?2SGE9@>BW?CJGNDG:>2^S;6B9CHACGGKCD=@2WVD1B;CMDCQHMDF<?2[_<1B?CADCMDI@C=?23];5BCBA>CMEQ@H>91/V;4BMBM@CJGYBRB2/tQ;7AZCVBCAT_<P7./?N?IBlBEACAWW3EA/.@LIG@xCAACKVH4JO+0)SFAD>DaBCMOC9SMQ/2UA@BCBBFCOXZKg?B.=T@1AJCB<CO]`Z`>=/<U=8AMBPOC`SbTJ3L/cKB7CKCJDCfRfVTEC0+J?7CGBNBCQQeTVA?1ZFA9BDBQCCHOXML5B2HCC6BCBNACJILGG>A1UFA>AQC^BCAZ`;E?72^CDNAhCH@CC^Q5CNQ/kBRH=fDH=CU[H:QQQ.RENLB4BOECKYG>iQ11PEKK@5BHBCOSHFkQ?0eLFJA=BEACUSZQWE;2-I<==AAH?CFJTHM><1NL;CODCWV=ACUMUD91(?;KF7BWK>ANAMU?90}I;B@;HVL>JKVPU6=2EGB2D8DI@C`JSDJE<1pGB2A9CWHCAJVGO>81yGB7AABRBCFHTFN881kF@:BABSBCEHSFP681?@@F?6CU:CNNL@[DL1WAAC@0CMECALXKR5:0|=H7@2CAICAIWLA3L1J=F=B/DHJCKQZMQ<=2';EJ3@BY4B^QFAJQ82P5DOKE>A?CNK?=?O?2_5=NCB>A<GML@@?QA/qOBEW$G^@QX1BURQD1gQCJE5?RYC`;FLI6D27S:O:7DG[BE<AMU<F2&U;1CbIA8AL@IOV8M2+R;2BROI;A]<CS`:D1VR:1FKDADOK9AM[9B2[I;:B>BH?CBIQCE:@2QI;:A=BK>CCHQEG6?2OH;6B=BFBCAGQEH3>2QL:3B;BAACAJSFG9@2KN:1A:BA@CEJNGF=A2_L=1B5CA@CFGLBA<C2_N:1B3CA0CAHOCB<B1rQ:1B4CIBCGKUJO8<0sQ:2A<CI@CJN]LW460LP;3AKC`>COP_MY<50]Q:1CkCZkCZP[NX673kD:KBjCMkCQBP=D277w>@ABpCFpCF=H;EQQ9#=BCAtCDtCD;A;ALE5'A=DBrCErCE>A=AP93OG;A@tCIwCDELAECA2HCC1?aCY}BoGPDI<<10AE;@;B`ACKKYGT:42>E=BA;BS>CCHUDJ8;:39B=BqBAqBAGGFCGM9L;@>ArBArBAFCECOP9Z:AHBqBCqBCDDEEHL9-:E@AuBAuBABADEOL9*??GApCCpCC@ADEOP8lD;FAqCEqCE=ABF;N8zC>?BsBEsBE;AAIK99@F;CAsBBsBB8A?ELD9RH;BBsBDsBD7C>FIA97G;ABtBAtBA7E=GP@9jF=BAsCEsCE8J;EQI9gD>AAsCBsCB8O9DIH9lAA>@sBDsBD9Q8CQK0mL;;?PC^;CLObBZ1A0sI@:A]CGACIR_Ja5D2VPC1?jCA;CTMVMKMN3IR@1@vCBpCBKsKGMO.%LA1?ICV=CYZeYe76,&T:1AOCG;C[alko69+MX:1APCL<CRdnfq7;,%Z;1BTCE=CTXnfq,>,WZ:1CTCDEC_Wlfp-?.#_;1BXCAAC]Pf`m,>-JUB1BTCDECUQhgq+@/vW@1BNCKHCNLcS[=90;VA1CKCCGCTKfRX;;0iT=6BDCI>CTLdPVA;1~V;1ACCJ=CSK_JL:?2^N<6A=BM>CHFLCC<A2aFC1@@CLBBICEAA?A2>CCE@PBn5BFHG=DB:2ADBIANBn8BLLJAHF;9vAD;AuCGuCGBBAA=Q>*<L9?UCn}CBEICE=Q@a>K1AiCDiCEBCACQNCGE@ABTCn=CmFHBAQQEHMGG@SCTSCTAA?@QQFMW=N@KCaKCaAC@BI4+N^?CBNCdDCRFJ_pCA,D[E=AOCHFBdEa_q7B-M^BAALC_ECSMmLg6N/taD<A[BmWCXTeFX8F0P^CAAaBFTBOR_NfE?19`>?BXBKUBHOaMZ<>2t^>BB]BAVBDISEF5B38]=DCSBDACNEMAA5I25X=1BMCI@CQLWELH:1P?H7?aCK5CgRS=IJ50Y?R1?fCI7B`SS@QA01(AK1>]CL2DARJ;HQ40AO>6BdBC)BESO9IE1/EOA<AjBA/BCVQ7LF,/mN?<@MBo6CHSJ:MJ-0]EG6BFCc:BSMB=OL/0kHD4BBCa6BWQQ>OA01JLD3AVCY5BWPM?LC42#K@1BBCa4B[OKBKL80vCK6BZCN6B_SR=LJ20uCK3BSCA;BcWQ:GF40aDN1A`CM8BVRM?TE@2`AC@ABBEBBEBCAC@?1,O=1@XCL5BNRKDRQ31hID1@]CP5BfPN>IL71JLD3AVCY5BWPM?LC41JLD3AVCY5BWPM?LC40cM;1?ICb:CKLX=N50/_I@:A]CGACIR_Ja5D1SPC1?jCA;CTMLMUC9.QCRO=dCIKBK[J>gQ81EI?;BGCB?CGITFr7F/BHD4BKCCACJO`Ir1K-kK?8DHBAAC^MkIq#K*.IH1CKCABC[mknqC>*:+?EAJVLEXCh_[EAA)x)?AACWECVFfc]CAA-j]C2C?Ca[B[Vge^1G/eYE;A?CaWB`RaS]371@SM2C@C^RBkKUMS7;1%LHF>CCYLBhMVKV861zFN5>GCUPBjIQJN9<22AK9A>BTVBdFNFM8;28?H;@:BTXBcENEL9;2=A?<@5BSZBdBKCJ8:2E>B;@4CTZBeBJCI9;2A=A5?3CO_Bc@HAH:;2.>=7>/CP]BfAKBJ792%7D1B1BNUBiBLBK681|7B2@/CP`BcBNBL582)5?7@/BpVBfCLBK882<5@5A+CK[BcBLBI7:2<FA8IKEn:EXCJFR:928CK1>HBe5BYDKHS:62>F;1-;Fe+PnIM=C=;2;FB1<2DmSM_LH>DK;2`CB@ABCIBCIBCAC@?2^CB@ACCIACI?DCD=@2BCB@AGCI=CI<GHFCC1dCB@AJCI:CI9HLGCE1pCB@AICI;CI9RLLC@2^CB@A<CIHCIR[CDC@2ECB@A9CIKCIUU>CC<1ECB@A:CIJCIPS=N>C2DCB@ADCI@CIGILX?C2_CB@AICI;CIACRX?C2<@A<?ZDEZDEIF>ED;2<?B9<XDDXDDHF>FC:2LAC6<WEDWEDGC?DF<2ABB9@`CB>CcGC=CE;23ACEBYCC9B^HD@HE924@DKAYCC7BVIF?FD927CCH?]DC5BMJH?GD:24DDC@^CC8BHHF@JD82>ED<AbCW7BGHE>FD:2;DBKAaCj6BGHF?GC92HBBKA]Cl2BHGF=FB92<CBL@[Cm4CFHI<GA5";
const list = s => s.split(' ').flatMap(q => { const [a, b = a] = q.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i) }), code = c => (c = DATA.charCodeAt(c)) - (c > 92 ? 36 : 35);
const FPS = 12, FRAME = {}; list(USED).forEach((f, n) => { const o = n * 18, a = [(code(o) * 91 + code(o + 1)) / 1000 - .5]; for (let i = 2; i < 18; i++) a.push(code(o + i) * .058 - 1.75); FRAME[f] = a });
// name: frames, hip ahead of the root in cm. On a ledge: hip from the lip, hip above the ledge
export const SEQ = {
  stand: ['15'],
  run: ['15'],
  skid: ['53-65'],
  turn: ['45-52', [-1, -5, -11, -14, -7, 2, 1, 0]],
  gather: ['16-21', [-12, -14, -12, -19, -3, 23]],
  fly: ['22-26'],
  settle: ['27-33', [-97, -92, -68, -44, -40, -40, -26]],
  leap: ['39-44'],
  dip: ['67-77', [-18, -21, -21, -25, -28, -25, -26, -32, -32, -23, -24]],
  up: ['78-80', [17, 30, 28]],
  hop: ['78-79 79 79 79 81-82', [17, 30, 30, 30, 30, 27, 23]],
  drop: ['83-85', [-9, -1, -3]],
  fall: ['102-105'],
  land: ['107-119', [-26, -15, -16, -11, -14, -8, -10, -4, 0, -3, -8, -6, -3]],
  hard: ['108-109 109 109 109 109 109 109 109 109 109 109 109-110 110 110-119', [-12, -12, -13, -14, -15, -16, -17, -19, -20, -21, -22, -23, -24, -17, -18, -19, -21, -15, -16, -9, -4, -6, -10, -7, -3]],
  up2: ['118-119'],
  draw: ['207-210 158', [-14, -33, -31, -49, -45]],
  ready: ['158 170-171', [0, 0, 0]],
  adv: ['163-165', [-4, -8, -5]],
  ret: ['160 157', [1, 12]],
  strike: ['168 151-157', [-2, 9, 17, 28, 45, 39, 26, 12]],
  block: ['169 150 150', [-5, 0, 0]],
  hurt: ['172-174', [20, 5, -3]],
  die: ['179-183 185', [0, -3, -14, -29, -30, -40]],
  flat: ['185'],
  spiked: ['177'],
  drink: ['191-205 205 205 205 205 201 198', [-26, -26, -20, -16, -13, -9, -4, 0, -1, 8, 4, 7, 4, 0, 2, 2, 2, 2, 2, 4, 0]],
  pick: ['107-109 229 229 229 229 229 229-240 133 133-134 134', [-24, -9, -8, 8, 9, 10, 10, 11, 12, 13, 8, 13, -29, -21, -24, -20, -12, -13, -10, -13, -14, -13, -22, -22]],
  away: ['234 236 238 240 134', [-2, 8, 23, 33, 32]],
  guard: ['166'],
  stairs: ['217-226'],
  hang: ['91 90 89 88 87 87 87-99 97 96 95 94 93 92 91 90 89 88 87-96 95 94 93 92 91', [0, 11, 16, 26, 28, 28, 28, 26, 16, 11, 0, -10, -16, -26, -31, -33, -28, -28, -18, -28, -33, -31, -26, -16, -10, 0, 11, 16, 26, 28, 26, 16, 11, 0, -10, -16, -26, -31, -33, -31, -26, -16, -10, 0], [-114, -114, -109, -110, -104, -104, -104, -110, -109, -114, -114, -116, -115, -112, -110, -112, -107, -108, -107, -107, -112, -110, -112, -115, -116, -114, -114, -109, -110, -104, -110, -109, -114, -114, -116, -115, -112, -110, -112, -110, -112, -115, -116, -114]],
  still: ['92-93 93 92 92 91', [-10, -16, -16, -10, -10, 0], [-116, -115, -115, -116, -116, -114]],
  climb: ['135-149', [-13, -17, -18, -12, -11, -9, -6, 3, 1, 3, 15, 10, 8, 18, 21], [-106, -68, -45, -20, -2, 8, 27, 35, 45, 67, 73, 80, 94, 98, 88]],
  down: ['148 145 144 143 142 141 140 138 136 91', [18, 15, 3, 1, 3, -6, -9, -12, -17, 0], [98, 73, 67, 45, 35, 27, 8, -20, -68, -114]]
}; for (const k in SEQ) SEQ[k][0] = list(SEQ[k][0]);
// Tilt of the blade from upright, by frame. Hidden while the hand is at the sash
const TILT = { 209: -1.5, 210: -.95, 229: .1, 230: .1, 231: .1, 232: .1, 233: .05, 234: -.5, 235: -1.2, 236: -1.9, 237: -2.6, 238: -2.4, 239: -2.35, 240: -2.3, 150: .45, 161: .5, 162: .3, 169: .9, 151: 1.1, 152: 1.35, 153: 1.6, 154: 1.57, 155: 1.5, 166: 2.5, 107: 1.9, 108: 1.9, 109: 1.7 };
export const tilt = f => TILT[f] ?? 1.3, bare = f => f === 207 || f === 208 || f === 133 || f === 134;
// Yaw through the turns, degrees left to go
const along = (a, t) => { const i = Math.max(0, Math.min(a.length - 1, t)), k = i | 0; return a[k] + ((a[k + 1] ?? a[k]) - a[k]) * (i - k) };
export const turning = t => along([165, 120, 85, 45, 12, 0], t * FPS) * Math.PI / 180, skidding = t => along([0, 0, 0, 0, 10, 25, 45, 110, 140, 160, 175, 180], t * FPS) * Math.PI / 180;
export const skidded = t => along([0, .15, .3, .42, .57, .75, .77, .88, .95, .97, 1], t * FPS);
// A careful tile: ease in, walk, ease out
export const stepped = t => { const r = .25, v = 1 / (1 - r); return t < r ? v * t * t / 2 / r : t < 1 - r ? v * (t - r / 2) : 1 - v * (1 - t) ** 2 / 2 / r };
// Between the drawings: a smooth curve through the time of the move, not from picture to picture. Quick moves keep their edge
const EDGE = { strike: .8, leap: .5, fly: .5, block: .8 };
export function sample(s, t) {
  const [fr, ahead, up] = SEQ[s], n = fr.length, loop = s === 'adv' || s === 'ret' || s === 'stairs', i = Math.floor(t), u = t - i, w = (1 - u) ** 3 / 6, e = EDGE[s] || .25, u2 = u * u, u3 = u2 * u, at = k => loop ? (s === 'stairs' ? k < 0 ? 0 : k < 10 ? k : 4 + (k - 4) % 6 : (k + n) % n) : Math.max(0, Math.min(n - 1, k)),
    B = [w, (3 * u3 - 6 * u2 + 4) / 6, (-3 * u3 + 3 * u2 + 3 * u + 1) / 6, u3 / 6], K = [(-u3 + 2 * u2 - u) / 2, (3 * u3 - 5 * u2 + 2) / 2, (-3 * u3 + 4 * u2 + u) / 2, (u3 - u2) / 2], c = new Array(18).fill(0);
  for (let j = 0; j < 4; j++) { const k = at(i + j - 1), f = FRAME[fr[k]], q = B[j] + (K[j] - B[j]) * e; for (let m = 0; m < 17; m++) c[m] += q * (m || !up ? f[m] : up[k] / 100); c[17] += q * (ahead?.[k] || 0) / 100 } return c;
}
// Running and walking are worked out, not drawn: the foot on the floor travels exactly as fast as the floor
const { sin, cos, PI, min, max } = Math, mix = (a, b, k) => a + (b - a) * k, ease = k => (k = max(0, min(1, k)), k * k * (3 - 2 * k)), brisk = v => ease((v - 1.4) / 2.8);
export const cycle = v => .75 + .46 * v; const span = v => { const k = brisk(v), a = mix(.27, .37, k), b = mix(.3, .43, k), L = cycle(v), d = min(.6, (a + b) / L); return [d, d * L * a / (a + b), d * L * b / (a + b), L] };
export const planted = (p, v) => (p % 1 + 1) % 1 < span(v)[0];
export function stride(t, v) {
  const k = brisk(v), g = min(1, v / 1.2), [d, a, b, L] = span(v), hy = mix(.915, .855, k) + cos(4 * PI * (t - d / 2)) * mix(.012, -.034, k) * g, c = new Array(18).fill(0);
  const leg = p => { p = (p % 1 + 1) % 1; let z, y, n; if (p < d) { const u = p / d; z = a - (a + b) * u; y = 0; n = mix(-.12, 0, ease(u * 5)) + mix(.75, 1.05, k) * ease((u - .45) / .55) } else { const u = (p - d) / (1 - d), m = -L * (1 - d) * .55, u2 = u * u, u3 = u2 * u; z = (2 * u3 - 3 * u2 + 1) * -b + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * a + (u3 - u2) * m; y = mix(.05, .36, k) * g * sin(PI * u ** .75) ** 1.25; n = u < .3 ? mix(mix(.75, 1.05, k), mix(.8, 1.5, k), ease(u / .3)) : mix(mix(.8, 1.5, k), -.12, ease((u - .3) / .62)) }
    const ay = y + .066 * cos(n) + .1 * sin(n), az = z + .066 * sin(n) - .1 * cos(n), h = hy - ay, r = max(.15, min(.8495, Math.hypot(h, az))), kn = PI - Math.acos(max(-1, min(1, (.3613 - r * r) / .3612))), th = Math.atan2(az, h) + Math.acos(max(-1, min(1, (r * r + .0085) / (.86 * r)))); return [th, kn, n + th - kn] };
  const [rt, rk, ro] = leg(t), [lt, lk, lo] = leg(t + .5), S = cos(2 * PI * (t + .06)), A = mix(.34, .78, k) * g, m = mix(.02, -.12, k), e = mix(.35, 1.45, k);
  c[0] = hy; c[1] = mix(.03, .17, k); c[2] = mix(.03, .08, k) + .02 * k * cos(4 * PI * t); c[3] = mix(-.03, -.14, k); c[4] = -mix(.12, .3, k) * S * g; c[5] = m - S * A; c[6] = c[9] = mix(.08, .16, k); c[7] = e - S * mix(.1, .3, k) * g; c[8] = m + S * A; c[10] = e + S * mix(.1, .3, k) * g; c[11] = rt; c[12] = rk; c[13] = lt; c[14] = lk; c[15] = ro; c[16] = lo; return c;
}
// In the air: arms out for balance, legs hang and search, then reach for the floor
const DROP = [.95, .1, .06, .12, 0, 1.75, .5, .5, 1.35, .6, .6, .5, .75, .12, .5, .45, .5, 0];
export function fallen(c, clock, t, brace) { const k = ease((t - .5) / 3.5), w = sin(clock * 8), q = cos(clock * 6.3); for (let i = 0; i < 17; i++) c[i] = mix(c[i], DROP[i], k); c[5] += w * .28 * k; c[8] += q * .3 * k; c[6] += q * .12 * k; c[9] -= w * .12 * k; c[11] += w * .16 * k; c[13] -= w * .16 * k; c[12] += q * .14 * k; c[14] -= q * .12 * k; c[4] += q * .08 * k; const b = ease(brace); for (const [i, v] of [[5, .9], [8, .75], [11, .42], [12, .5], [13, .3], [14, .45], [15, .1], [16, .15], [1, .22], [3, .25]]) c[i] = mix(c[i], v, b) }
// Which frame now? Returns name and place in it. What is left of a move plays out while he stands
const A = { s: 'stand', t: 0, m: '' }, TAIL = new Set(['settle', 'turn', 'land', 'hard', 'drop', 'up2', 'step', 'away', 'pick', 'drink']);
export function frameOf(H, dt) {
  const m = H.st === 'dead' ? 'dead' : H.mode, T = H.t * FPS, fresh = m !== A.m, d = dt * FPS, on = (s, t = T) => { A.s = s; A.t = t }, run = s => { if (A.s === s) A.t += d; else on(s, 0) }; A.m = m;
  if (m === 'dead') on(H.how === 'pierced' ? 'spiked' : H.how === 'fall' ? 'flat' : 'die');
  else if (m === 'stand') { if (A.s === 'climb') on('up2', 0); else if (TAIL.has(A.s)) A.t += d; else run('stand'); if (A.s !== 'stand' && A.t >= SEQ[A.s][0].length - .5) on('stand', 0) }
  else if (m === 'go') { if (A.s !== 'run') on('run', A.s === 'skid' ? .3 : A.s === 'leap' ? .02 : .78); A.t = (A.t + H.v * dt / cycle(H.v)) % 1
  } else if (m === 'crouch') on('gather', H.dur < .3 ? 4 + T : T); else if (m === 'leap') on(H.fly.run ? 'leap' : 'fly', H.t / H.fly.dur * (H.fly.run ? 5.5 : 4.5)); else if (m === 'land') on(H.dur < .14 ? 'drop' : H.dur < .2 ? 'settle' : H.dur > 1.5 ? 'hard' : 'land');
  else if (m === 'rise') on('up', H.t / H.dur * 3); else if (m === 'hop') on('hop', H.t / H.dur * 7); else if (m === 'hang') on(H.l.wall ? 'still' : 'hang'); else if (m === 'take') on(H.dur > 2 ? 'pick' : 'drink'); else if (m === 'leave') on('stairs');
  else if (m === 'duel') { if (H.stun > 0) on('hurt', (.34 - H.stun) * FPS); else if (H.slash > 0) on('strike', (.67 - H.slash) * FPS); else if (H.parry > 0) on('block', (.38 - H.parry) * FPS); else if (Math.abs(H.pace) > .1) { run(H.pace > 0 ? 'adv' : 'ret') } else if (T < 5) on('draw'); else run('ready') }
  else on(m); // turn, skid, dip, down, climb, fall, away
  return A;
}
