// The hero's frames, taken from the side-view drawings one by one and turned into joint angles. 12 a second
// A frame: hip height (2 letters), then lean, chest, head, twist, R arm fwd, out, elbow, L arm, R thigh, knee, L thigh, knee, R foot, L foot
const USED = '1-33 38-65 67-85 87-99 102-119 121-158 160 163-166 168-174 177 179-183 185 191-205 207-210 217-226 229-240', DATA = "2ZBD?A>BN@CKDK@B:?2WCB@@?BM?CEEO>AC>2CG>@@<BW=CFIV=B8<25M;;A=BX?CDLS>ED:1NL=;A>BV?CCLV=I7516N;<A9BM>BUDXFSJ419J?;@7CI>CeJW?M431fL=;@6CODCdKP:H=N1~M<>@7BW;CgJN=S=Q17M;>A<B]=CHITF_6O0nO;=@@B`@CF@PN^0C1BL<>@@B`4CS8HMSL<1VJ@<@?BV@CH?WLQQ<1&M><A8CU>CeKaHUQ42`AC@ABBEBBEBCAC@?2XFC;A;BU@CMFNCF;?2SGE9@>BW?CJGNDG:>2^S;6B9CHACGGKCD=@2WVD1B;CMDCQHMDF<?2[_<1B?CADCMDI@C=?23];5BCBA>CMEQ@H>91/V;4BMBM@CJGYBRB2/tQ;7AZCVBCAT_<P7./?N?IBlBEACAWW3EA/.@LIG@xCAACKVH4JO+0)SFAD>DaBCMOC9SMQ/2UA@BCBBFCOXZKg?B.=T@1AJCB<CO]`Z`>=/<U=8AMBPOC`SbTJ3L/cKB7CKCJDCfRfVTEC0+J?7CGBNBCQQeTVA?1ZFA9BDBQCCHOXML5B2HCC6BCBNACJILGG>A2EJ::A8CWJCAITEJ><1UFA>AQC^BCAZ`;E?72^CDNAhCH@CC^Q5CNQ/kBRH=fDH=CU[H:QQQ.RENLB4BOECKYG>iQ11PEKK@5BHBCOSHFkQ?0eLFJA=BEACUSZQWE;2-I<==AAH?CFJTHM><1NL;CODCWV=ACUMUD91(?;KF7BWK>ANAMU?90}I;B@;HVL>JKVPU6=2EGB2D8DI@C`JSDJE<1pGB2A9CWHCAJVGO>81yGB7AABRBCFHTFN881kF@:BABSBCEHSFP681?@@F?6CU:CNNL@[DL1WAAC@0CMECALXKR5:0|=H7@2CAICAIWLA3L1J=F=B/DHJCKQZMQ<=2';EJ3@BY4B^QFAJQ82P5DOKE>A?CNK?=?O?2_5=NCB>A<GML@@?QA/qOBEW$G^@QX1BURQD1gQCJE5?RYC`;FLI6D27S:O:7DG[BE<AMU<F2&U;1CbIA8AL@IOV8M2+R;2BROI;A]<CS`:D1VR:1FKDADOK9AM[9B2[I;:B>BH?CBIQCE:@2QI;:A=BK>CCHQEG6?2OH;6B=BFBCAGQEH3>2QL:3B;BAACAJSFG9@2KN:1A:BA@CEJNGF=A2_L=1B5CA@CFGLBA<C2_N:1B3CA0CAHOCB<B1rQ:1B4CIBCGKUJO8<0sQ:2A<CI@CJN]LW460LP;3AKC`>COP_MY<50]Q:1CkCZkCZP[NX673kD:KBjCMkCQBP=D277w>@ABpCFpCF=H;EQQ9#=BCAtCDtCD;A;ALE5'A=DBrCErCE>A=AP93OG;A@tCIwCDELAECA2HCC1?aCY}BoGPDI<<10AE;@;B`ACKKYGT:42>E=BA;BS>CCHUDJ8;:39B=BqBAqBAGGFCGM9L;@>ArBArBAFCECOP9Z:AHBqBCqBCDDEEHL9-:E@AuBAuBABADEOL9*??GApCCpCC@ADEOP8lD;FAqCEqCE=ABF;N8zC>?BsBEsBE;AAIK99@F;CAsBBsBB8A?ELD9RH;BBsBDsBD7C>FIA97G;ABtBAtBA7E=GP@9jF=BAsCEsCE8J;EQI9gD>AAsCBsCB8O9DIH9lAA>@sBDsBD9Q8CQK0mL;;?PC^;CLObBZ1A0sI@:A]CGACIR_Ja5D2VPC1?jCA;CTMVMKMN3IR@1@vCBpCBKsKGMO2fQ?1AzCM|CnOOKHHP.%LA1?ICV=CYZeYe76,&T:1AOCG;C[alko69+MX:1APCL<CRdnfq7;,%Z;1BTCE=CTXnfq,>,WZ:1CTCDEC_Wlfp-?.#_;1BXCAAC]Pf`m,>-JUB1BTCDECUQhgq+@/vW@1BNCKHCNLcS[=90;VA1CKCCGCTKfRX;;0iT=6BDCI>CTLdPVA;1~V;1ACCJ=CSK_JL:?2^N<6A=BM>CHFLCC<A2aFC1@@CLBBICEAA?A2UBE3A;CSCBGCMAE5=2.@G4A>CSCBKGSEM@91gD@C@=BVACCKYIQ691_;K7A@CYBCJLHFRE50[8MA>AC[?COMAIXM109:ID??B[=CONAHYN01$5OA?@CZ?CNLBDSK21U5QA?BCZ?CPMJ?OD61:;K@>@C^>CNOPEZ@C1S<IB?>C^=CMMQJ`=?2I@C@A;CWACEINFI<>2[AB@A<BQBCGFKCE<@2>CCE@PBn5BFHG=DB:2ADBIANBn8BLLJAHF;9vAD;AuCGuCGBBAA=Q>*<L9?UCn}CBEICE=Q@a>K1AiCDiCEBCACQNCGE@ABTCn=CmFHBAQQEHMGG@SCTSCTAA?@QQFMW=N@KCaKCaAC@BI4+N^?CBNCdDCRFJ_pCA,D[E=AOCHFBdEa_q7B-M^BAALC_ECSMmLg6N/taD<A[BmWCXTeFX8F0P^CAAaBFTBOR_NfE?19`>?BXBKUBHOaMZ<>2t^>BB]BAVBDISEF5B38]=DCSBDACNEMAA5I25X=1BMCI@CQLWELH:1P?H7?aCK5CgRS=IJ50Y?R1?fCI7B`SS@QA01(AK1>]CL2DARJ;HQ40AO>6BdBC)BESO9IE1/EOA<AjBA/BCVQ7LF,/mN?<@MBo6CHSJ:MJ-0]EG6BFCc:BSMB=OL/0kHD4BBCa6BWQQ>OA01JLD3AVCY5BWPM?LC42#K@1BBCa4B[OKBKL80vCK6BZCN6B_SR=LJ20uCK3BSCA;BcWQ:GF40aDN1A`CM8BVRM?TE@2`AC@ABBEBBEBCAC@?1,O=1@XCL5BNRKDRQ31hID1@]CP5BfPN>IL71JLD3AVCY5BWPM?LC41JLD3AVCY5BWPM?LC40cM;1?ICb:CKLX=N50/_I@:A]CGACIR_Ja5D1SPC1?jCA;CTMLMUC9.QCRO=dCIKBK[J>gQ81EI?;BGCB?CGITFr7F/BHD4BKCCACJO`Ir1K-kK?8DHBAAC^MkIq#K*.IH1CKCABC[mknqC>*:+?EAJVLEXCh_[EAA)x)?AACWECVFfc]CAA-j]C2C?Ca[B[Vge^1G/eYE;A?CaWB`RaS]371@SM2C@C^RBkKUMS7;1%LHF>CCYLBhMVKV861zFN5>GCUPBjIQJN9<22AK9A>BTVBdFNFM8;28?H;@:BTXBcENEL9;2=A?<@5BSZBdBKCJ8:2E>B;@4CTZBeBJCI9;2A=A5?3CO_Bc@HAH:;2.>=7>/CP]BfAKBJ792%7D1B1BNUBiBLBK681|7B2@/CP`BcBNBL582)5?7@/BpVBfCLBK882<5@5A+CK[BcBLBI7:2<FA8IKEn:EXCJFR:928CK1>HBe5BYDKHS:62>F;1-;Fe+PnIM=C=;2;FB1<2DmSM_LH>DK;2`CB@ABCIBCIBCAC@?2^CB@ACCIACI?DCD=@2BCB@AGCI=CI<GHFCC1dCB@AJCI:CI9HLGCE1pCB@AICI;CI9RLLC@2^CB@A<CIHCIR[CDC@2ECB@A9CIKCIUU>CC<1ECB@A:CIJCIPS=N>C2DCB@ADCI@CIGILX?C2_CB@AICI;CIACRX?C2<@A<?ZDEZDEIF>ED;2<?B9<XDDXDDHF>FC:2LAC6<WEDWEDGC?DF<2ABB9@`CB>CcGC=CE;23ACEBYCC9B^HD@HE924@DKAYCC7BVIF?FD927CCH?]DC5BMJH?GD:24DDC@^CC8BHHF@JD82>ED<AbCW7BGHE>FD:2;DBKAaCj6BGHF?GC92HBBKA]Cl2BHGF=FB92<CBL@[Cm4CFHI<GA5";
const list = s => s.split(' ').flatMap(q => { const [a, b = a] = q.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i) }), code = c => (c = DATA.charCodeAt(c)) - (c > 92 ? 36 : 35);
export const FPS = 12, FRAME = {}; list(USED).forEach((f, n) => { const o = n * 18, a = [(code(o) * 91 + code(o + 1)) / 1000 - .5]; for (let i = 2; i < 18; i++) a.push(code(o + i) * .058 - 1.75); FRAME[f] = a });
// name: frames, hip ahead of the root in cm. On a ledge: hip from the lip, hip above the ledge
export const SEQ = {
  stand: ['15'],
  start: ['1-6'],
  run: ['7-14'],
  stop: ['53-56 49-52'],
  skid: ['53-65'],
  turn: ['45-52', [-1, -5, -11, -14, -7, 2, 1, 0]],
  gather: ['16-21', [-12, -14, -12, -19, -3, 23]],
  fly: ['22-26'],
  settle: ['27-33', [-97, -92, -68, -44, -40, -40, -26]],
  leap: ['38-44'],
  step: ['121-132'],
  dip: ['67-77', [-18, -21, -21, -25, -28, -25, -26, -32, -32, -23, -24]],
  up: ['78-80', [17, 30, 28]],
  hop: ['78-79 79 79 79 81-82', [17, 30, 30, 30, 30, 27, 23]],
  drop: ['83-85', [-9, -1, -3]],
  fall: ['102-106'],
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
export const stepped = t => along([0, .04, .1, .18, .3, .45, .62, .76, .87, .94, .98, 1], t * 11), skidded = t => along([0, .15, .3, .42, .57, .75, .77, .88, .95, .97, 1], t * FPS);
// Which frame now? Returns name and place in it. What is left of a move plays out while he stands
const A = { s: 'stand', t: 0, m: '', sp: 0 }, TAIL = new Set(['stop', 'settle', 'turn', 'land', 'hard', 'drop', 'up2', 'step', 'away', 'pick', 'drink']);
export function frameOf(H, dt) {
  const m = H.st === 'dead' ? 'dead' : H.mode, T = H.t * FPS, fresh = m !== A.m, d = dt * FPS, on = (s, t = T) => { A.s = s; A.t = t }, run = s => { if (A.s === s) A.t += d; else on(s, 0) }; A.m = m;
  if (m === 'dead') on(H.how === 'pierced' ? 'spiked' : H.how === 'fall' ? 'flat' : 'die');
  else if (m === 'stand') { if (fresh && (A.s === 'run' || A.s === 'start')) on('stop', 5); else if (A.s === 'climb') on('up2', 0); else if (TAIL.has(A.s)) A.t += d; else on('stand', 0); if (A.t >= SEQ[A.s][0].length) on('stand', 0) }
  else if (m === 'go') {
    if (H.cap <= 2) on('step', Math.min(1, H.t) * 12); else {
      if (fresh) on(A.s === 'leap' || A.s === 'skid' ? 'run' : 'start', A.s === 'skid' ? 6 : 0);
      if (H.sp < A.sp - 1e-3) run('stop'); else if (A.s === 'stop') on('run', 0); else if (A.s === 'start') { if ((A.t += d) >= 6) on('run', 0) } else A.t = (A.t + H.v * dt / 3.47 * 8) % 8 }
  } else if (m === 'crouch') on('gather', H.dur < .3 ? 4 + T : T); else if (m === 'leap') on(H.fly.run ? 'leap' : 'fly', H.t / H.fly.dur * (H.fly.run ? 7 : 5)); else if (m === 'land') on(H.dur < .14 ? 'drop' : H.dur < .2 ? 'settle' : H.dur > 1.5 ? 'hard' : 'land');
  else if (m === 'rise') on('up', H.t / H.dur * 3); else if (m === 'hop') on('hop', H.t / H.dur * 7); else if (m === 'hang') on(H.l.wall ? 'still' : 'hang'); else if (m === 'take') on(H.dur > 2 ? 'pick' : 'drink'); else if (m === 'leave') on('stairs', T < 10 ? T : 4 + (T - 4) % 6);
  else if (m === 'duel') { if (H.stun > 0) on('hurt', (.34 - H.stun) * FPS); else if (H.slash > 0) on('strike', (.67 - H.slash) * FPS); else if (H.parry > 0) on('block', (.38 - H.parry) * FPS); else if (Math.abs(H.pace) > .1) { run(H.pace > 0 ? 'adv' : 'ret'); A.t %= SEQ[A.s][0].length } else if (T < 5) on('draw'); else run('ready') }
  else on(m); // turn, skid, dip, down, climb, fall, away
  A.sp = m === 'go' ? H.sp : 0; return A;
}
