// Peças comuns dos vídeos-modelo: cenário, personagem, legenda, marca e virada final.
// Tudo é desenhado numa tela de 720x1280 (ou 1280x720) e ampliado 1,5x. As cores vêm do estilo.
import { sprite } from "../pixel.mjs";

// ---------- cenário ----------
const LUZES = {
  a: [[225, 550, 75, "t", .5], [357, 505, 45, "t", .32], [565, 512, 55, "t", .55], [557, 545, 30, "b", .5], [495, 690, 57, "l", .5], [125, 807, 43, "b", .5], [233, 806, 60, "l", .55], [205, 860, 45, "t", .3], [695, 750, 52, "l", .3], [635, 92, 46, "l", .3]],
  i: [[624, 683, 58, "l", .6], [655, 775, 36, "l", .45], [262, 735, 50, "l", .55], [482, 556, 32, "l", .4]],
  j: [[225, 550, 75, "t", .55], [357, 505, 45, "t", .32], [565, 512, 55, "t", .5], [557, 545, 30, "b", .5], [125, 807, 43, "b", .5], [55, 657, 21, "l", .5], [105, 340, 42, "l", .35], [622, 325, 22, "l", .4], [690, 750, 52, "l", .35]],
  k: [[368, 222, 54, "t", .6], [510, 238, 40, "b", .4], [636, 170, 78, "t", .4], [540, 145, 44, "l", .35], [364, 368, 50, "t", .4], [65, 405, 28, "l", .5], [638, 430, 32, "l", .7], [300, 470, 70, "l", .3]],
  l: [[605, 38, 34, "t", .5], [585, 75, 58, "l", .4], [78, 315, 56, "t", .45], [520, 378, 62, "l", .7], [402, 365, 38, "t", .35], [578, 515, 64, "b", .55], [125, 610, 60, "b", .3], [155, 770, 34, "l", .7], [490, 800, 30, "l", .5]],
  b: [[650, 397, 40, "l", .5], [575, 508, 38, "b", .5], [455, 490, 72, "l", .6], [645, 562, 30, "l", .42], [205, 705, 28, "l", .45], [692, 705, 76, "t", .45], [450, 800, 65, "l", .5], [478, 822, 24, "l", .6]],
  c: [[122, 55, 45, "t", .5], [168, 58, 53, "l", .35], [615, 203, 53, "t", .55], [232, 202, 28, "l", .6], [475, 795, 60, "t", .6], [527, 832, 66, "l", .62], [478, 850, 56, "t", .35], [692, 820, 66, "t", .45], [690, 440, 52, "l", .22]],
  d: [[60, 238, 40, "t", .45], [532, 745, 66, "l", .45], [430, 842, 48, "b", .3]],
  e: [[208, 707, 28, "l", .4], [682, 708, 72, "t", .45], [425, 800, 56, "l", .5]],
  f: [[475, 68, 22, "l", .55], [490, 238, 60, "t", .5], [557, 275, 56, "t", .65], [560, 165, 34, "t", .3], [12, 328, 38, "t", .5], [688, 308, 26, "b", .45], [258, 372, 54, "t", .45], [560, 515, 44, "t", .3], [72, 460, 22, "l", .55], [418, 808, 72, "b", .5]],
  g: [[255, 90, 44, "t", .4], [115, 145, 40, "b", .4], [527, 122, 34, "b", .3], [518, 275, 56, "b", .3], [595, 355, 28, "l", .6], [20, 397, 74, "t", .4], [60, 300, 26, "l", .3]],
  h: [[40, 88, 38, "l", .8], [45, 125, 78, "b", .5], [592, 70, 58, "t", .45], [806, 112, 43, "l", .5], [445, 370, 60, "t", .55], [310, 440, 58, "t", .3], [1160, 380, 78, "l", .5], [1070, 372, 62, "t", .55], [1055, 440, 55, "t", .5], [990, 455, 40, "l", .5], [1255, 440, 52, "l", .45], [1090, 330, 58, "t", .3]],
};
const LIVROS = [[18, 34, 20, "q"], [40, 80, 18, "c"], [60, 74, 17, "c"], [78, 92, 11, "l"], [92, 64, 15, "l"], [110, 72, 16, "c"], [128, 60, 18, "c"], [148, 70, 14, "l"], [185, 84, 20, "c"], [230, 66, 16, "c"], [248, 92, 15, "l"], [292, 64, 14, "l"], [308, 78, 16, "l"], [326, 58, 14, "c"]];

/** luz: "a" a "h" (posição dos pontos desfocados); foco: centro do clarão. */
export function cenario(id, { luz = "a", desce = 0, brilho = .5, janY = 0, deitado = false, foco = [390, 620], estante = true, janela = "d" } = {}) {
  const cor = { l: "color-mix(in srgb,var(--cor) 88%,var(--tinta))", t: "color-mix(in srgb,var(--cor) 55%,#c9a77c)", b: "#b7a08c", q: "#4a3a2e", c: "color-mix(in srgb,var(--papel) 14%,var(--tinta))" };
  const [W, H] = deitado ? [1280, 720] : [720, 1280], e = deitado ? 1 : .82, by = deitado ? 357 : 600;
  const livros = LIVROS.map(([x, h, w, c]) => `<i style="left:${x * e}px;top:${by - h * e}px;width:${w * e}px;height:${h * e}px;background:${c === "l" ? "color-mix(in srgb,var(--cor) 62%,var(--tinta))" : cor[c]}"></i>`).join("");
  const jan = deitado ? "left:935px;top:18px;width:310px;height:290px" : janela === "e" ? "left:-20px;top:40px;width:250px;height:250px" : "left:488px;top:${38 + janY}px;width:250px;height:258px";
  return `<div class="cenario" id="${id}"><div class="cla" style="background:radial-gradient(${deitado ? "420px 420px" : "520px 520px"} at ${foco[0]}px ${foco[1]}px,color-mix(in srgb,var(--cor) ${27 * brilho}%,transparent),color-mix(in srgb,var(--cor) ${14 * brilho}%,transparent) 48%,color-mix(in srgb,var(--cor) ${4 * brilho}%,transparent) 100%)"></div><div class="rip"></div><div class="jan" style="${jan}"></div>
${estante ? `<div class="est" style="top:${desce}px"><i style="left:0;top:${by}px;width:${deitado ? 420 : 350}px;height:8px;background:linear-gradient(90deg,#4a3524,transparent)"></i>${livros}</div><i class="pt" style="left:${(deitado ? 386 : 291) - 13}px;top:${(deitado ? 336 : 577) - 13 + desce}px"></i>` : ""}
${LUZES[luz].map(([x, y, r, c, o]) => `<i class="bo" style="left:${x - r}px;top:${y - r}px;width:${r * 2}px;height:${r * 2}px;background:${cor[c]};opacity:${(o * .7).toFixed(2)}"></i>`).join("")}
<div class="cla" style="background:linear-gradient(color-mix(in srgb,var(--tinta) 30%,transparent),transparent ${deitado ? 16 : 24}%,transparent ${deitado ? 62 : 60}%,color-mix(in srgb,var(--tinta) 94%,#000) ${deitado ? 90 : 81}%,color-mix(in srgb,var(--tinta) 70%,#000))"></div><div class="cla" style="box-shadow:inset 0 0 ${W / 7}px color-mix(in srgb,var(--tinta) 60%,transparent)"></div></div>`;
}

// ---------- personagem ----------
const BOCAS = (cx, cy, barba) => `<g class="b0"><path d="M${cx - 66} ${cy}Q${cx} ${cy - 18} ${cx + 66} ${cy}Q${cx} ${cy + 36} ${cx - 66} ${cy}Z" fill="#93503c"/><path d="M${cx - 62} ${cy + 1}Q${cx} ${cy + 6} ${cx + 62} ${cy + 1}" stroke="#3a0f0c" stroke-width="9" fill="none" stroke-linecap="round"/></g>
<g class="b1" opacity="0"><path d="M${cx - 70} ${cy - 22}Q${cx} ${cy - 36} ${cx + 70} ${cy - 22}Q${cx + 58} ${cy + 62} ${cx} ${cy + 62}Q${cx - 58} ${cy + 62} ${cx - 70} ${cy - 22}Z" fill="#2a0a08" stroke="#8a4a42" stroke-width="11" stroke-linejoin="round"/><path d="M${cx - 54} ${cy - 16}Q${cx} ${cy - 27} ${cx + 54} ${cy - 16}L${cx + 48} ${cy + 9}Q${cx} ${cy + 4} ${cx - 48} ${cy + 9}Z" fill="#fff"/></g>
<g class="b2" opacity="0"><path d="M${cx - 76} ${cy - 30}Q${cx} ${cy - 46} ${cx + 76} ${cy - 30}Q${cx + 66} ${cy + 104} ${cx} ${cy + 104}Q${cx - 66} ${cy + 104} ${cx - 76} ${cy - 30}Z" fill="#2a0a08" stroke="#8a4a42" stroke-width="11" stroke-linejoin="round"/><path d="M${cx - 58} ${cy - 24}Q${cx} ${cy - 36} ${cx + 58} ${cy - 24}L${cx + 52} ${cy + 6}Q${cx} ${cy} ${cx - 52} ${cy + 6}Z" fill="#fff"/><path d="M${cx - 42} ${cy + 80}Q${cx} ${cy + 34} ${cx + 42} ${cy + 80}Q${cx} ${cy + 116} ${cx - 42} ${cy + 80}Z" fill="#c25c4e"/></g>`;
const OLHO = (x, y, k = 1) => `<g class="olho"><ellipse cx="${x}" cy="${y}" rx="${42 * k}" ry="${50 * k}" fill="#120d0b"/><circle cx="${x + 14 * k}" cy="${y - 18 * k}" r="${13 * k}" fill="#fff"/></g><path d="M${x - 51 * k} ${y - 32 * k}Q${x} ${y - 72 * k} ${x + 52 * k} ${y - 32 * k}" stroke="#120d0b" stroke-width="${9 * k}" fill="none" stroke-linecap="round"/>`;
/** luz de contorno: traço da cor da marca com um fio mais claro por fora */
const FIO = (d, g = 20) => `<path d="${d}" stroke="var(--cor)" stroke-width="${g}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="color-mix(in srgb,var(--cor) 45%,#fff)" stroke-width="${g * .28}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75" transform="translate(${-g * .3} 0)"/>`;

// Medidas do rosto em cada desenho: x do centro, topo do cabelo e queixo.
const BASE = { ele: [600, 68, 1355], ela: [590, 85, 965] };
const DESENHO = {
  ele: `<g class="cor"><path d="M316 1512L-175 1826Q-420 1985 -480 2300L-545 2740V4600H1745V2740L1690 2330Q1640 2010 1300 1740L890 1512L600 1690Z" fill="#171716"/>
<path d="M150 1745Q-150 2010 -205 2740V4600H165V2740Q170 2230 235 1960Q275 1800 350 1700Q240 1770 150 1745Z" fill="#0c0c0c"/><path d="M890 1518L1300 1740Q1640 2010 1690 2330L1745 2740V4600H1610V2740Q1590 2170 1440 1980Q1250 1740 890 1518Z" fill="#242423"/>
<path d="M-130 2140Q-70 2290 -55 2540M1330 2150Q1270 2300 1262 2520" stroke="#0a0a0a" stroke-width="14" fill="none" stroke-linecap="round"/>
<path d="M340 1520H870Q800 1650 600 1655Q400 1650 340 1520Z" fill="#070605"/>
<path d="M352 1200L322 1500L400 1572H806L885 1492L850 1200Z" fill="#9e623e"/><path d="M660 1300L692 1572H806L885 1492L850 1200H660Z" fill="#c98d62"/><path d="M352 1200L342 1418Q520 1470 678 1452L660 1200Z" fill="#834f32"/><path d="M660 1200L678 1452Q790 1445 874 1412L850 1200Z" fill="#9b6445"/>
<path d="M300 1500Q440 1690 600 1690Q762 1690 902 1500" stroke="#262626" stroke-width="56" fill="none" stroke-linecap="round"/>${FIO("M362 1240Q352 1400 328 1492")}${FIO("M290 1545L-175 1838Q-420 1995 -470 2300L-532 2740V4600")}</g>
<g class="cab"><path d="M205 705Q120 690 124 790Q135 920 210 938Z" fill="#a0623d"/><path d="M180 748Q140 790 180 905" stroke="#6e452d" stroke-width="26" fill="none"/>${FIO("M172 712Q122 720 130 800Q142 905 200 932", 16)}
<path d="M995 692Q1085 690 1076 790Q1065 925 990 940Z" fill="#c98d62"/><path d="M1005 755Q1055 790 1005 912" stroke="#a5694a" stroke-width="26" fill="none"/>
<path d="M205 560Q250 420 440 420T870 440Q1000 560 992 800Q990 1080 860 1240T600 1355Q440 1350 330 1240Q212 1080 206 760Z" fill="#c98d62"/>
<path d="M205 560Q240 440 372 440Q352 560 350 660Q352 860 412 1070L330 1240Q212 1080 206 760Z" fill="#a0623d"/><path d="M364 440L357 532Q440 518 560 542Q640 555 740 547Q860 545 900 582Q952 640 962 780L1000 760L960 500L800 430Z" fill="#b77850"/>
<ellipse cx="822" cy="925" rx="95" ry="58" fill="#d49b70" opacity=".22"/>
<path d="M214 750L236 766Q236 900 292 975Q340 1045 410 1055Q470 1058 530 1032Q600 1006 670 1032Q720 1054 775 1054Q862 1050 912 960Q962 880 962 766L994 758Q996 960 944 1115Q895 1228 800 1290Q705 1355 600 1355Q490 1352 405 1290Q300 1215 262 1110Q208 960 214 750Z" fill="#231815"/>
<path d="M194 752Q150 560 142 430Q150 260 200 190Q290 90 440 70Q640 55 790 118Q950 200 1000 390Q1030 500 1018 640L996 764L980 752Q975 600 915 512Q868 462 800 466Q720 484 640 487Q560 480 505 450Q440 424 372 450Q280 478 235 570Q200 650 194 752Z" fill="#1b1613"/>
<path d="M186 246Q270 135 420 120Q600 108 730 150Q850 210 905 338Q800 252 690 210Q560 175 430 184Q290 192 186 246Z" fill="#3c2f28"/><path d="M290 128Q480 85 668 134M436 222Q700 240 820 420" stroke="#30241f" stroke-width="19" fill="none" stroke-linecap="round"/>
<path d="M332 698Q400 655 490 672M706 672Q800 655 866 697" stroke="#15100e" stroke-width="35" fill="none" stroke-linecap="round" class="sob"/>
<g class="olhos">${OLHO(423, 785)}${OLHO(773, 785)}</g>
<path d="M587 750Q574 830 526 930Q520 955 548 966L604 974Q572 930 573 870Q577 800 587 750Z" fill="#a0623d"/><path d="M544 958Q600 996 656 957" stroke="#84502f" stroke-width="15" fill="none" stroke-linecap="round"/>
${BOCAS(600, 1108)}
${FIO("M294 106Q170 160 158 300Q140 500 176 735")}${FIO("M203 640V760Q208 960 250 1080Q300 1230 420 1288Q480 1322 540 1338")}<path d="M986 960Q940 1130 860 1235Q780 1310 660 1348" stroke="#d9a27e" stroke-width="5" fill="none" opacity=".7"/></g>`,
  ela: `<g class="cor"><path d="M438 1102L290 1170L62 1300Q-70 1400 -110 1800H1290Q1250 1400 1090 1290L890 1170L742 1102L590 1200Z" fill="#e3dcd1"/><path d="M890 1170L1090 1290Q1250 1400 1290 1800H1240Q1200 1420 1050 1300L858 1178Z" fill="#f3ede4"/><path d="M285 1245Q200 1290 160 1360V1800H60V1420Q130 1300 285 1245Z" fill="#b9b1a5"/>
<path d="M436 1112H745Q690 1190 590 1192Q490 1190 436 1112Z" fill="#070605"/></g>
<g class="cab"><path d="M590 84Q360 90 275 260Q235 400 240 700V1040Q225 1130 262 1165Q400 1200 430 1100V400H740V1100Q800 1190 890 1170Q960 1150 942 1050Q920 900 922 600Q930 380 880 260Q800 90 590 84Z" fill="#231815"/><path d="M868 480Q872 800 905 980Q920 1110 850 1160Q900 1150 890 1000Q880 700 868 480Z" fill="#160f0d"/>
<path d="M436 880L428 1118H742L732 880Z" fill="#7d4a30"/><path d="M618 880L646 1118H742L732 880Z" fill="#a66a47"/><path d="M436 880V1022Q560 1048 632 1040L618 880Z" fill="#653a25"/><path d="M618 880L632 1040Q700 1035 737 1018L732 880Z" fill="#7d4a30"/>
<path d="M428 1105Q500 1200 590 1200Q684 1198 752 1105" stroke="#cbc3b6" stroke-width="32" fill="none"/>
<path d="M300 400Q400 270 560 280T860 420V600Q858 780 760 890Q690 965 600 965Q480 960 390 850Q305 730 300 560Z" fill="#a66a47"/><path d="M300 400Q350 320 424 300Q400 500 420 640Q460 850 602 965Q480 960 390 850Q305 730 300 560Z" fill="#7d4a30"/><path d="M420 350Q560 318 690 390Q800 460 862 550V520L690 330L560 290H424Z" fill="#8c5636"/><path d="M416 408Q540 384 650 430Q770 480 860 550L700 350L424 330Z" fill="#8c5636"/>
<ellipse cx="722" cy="668" rx="58" ry="34" fill="#b37652" opacity=".5"/>
<path d="M286 520Q250 330 330 210Q420 92 590 86Q770 90 850 240Q890 330 862 527Q790 470 730 400Q650 310 545 302Q440 310 370 390Q310 460 286 520Z" fill="#231815"/>
<path d="M310 230Q370 130 480 116Q600 108 690 160Q750 200 780 248Q690 205 580 184Q440 170 310 230Z" fill="#4a3529"/><path d="M436 214Q610 220 712 350" stroke="#3a2a22" stroke-width="13" fill="none" stroke-linecap="round"/>
<path d="M398 520Q450 482 510 498M648 498Q705 480 760 516" stroke="#1a1210" stroke-width="18" fill="none" stroke-linecap="round" class="sob"/>
<g class="olhos">${OLHO(459, 584, .69)}${OLHO(699, 584, .69)}</g>
<path d="M571 556Q565 610 530 684Q528 702 545 708L584 712Q560 680 562 640Z" fill="#7d4a30"/><path d="M542 700Q582 732 620 700" stroke="#6b3d26" stroke-width="10" fill="none" stroke-linecap="round"/>
<g transform="translate(582 808) scale(.7) translate(-600 -1108)">${BOCAS(600, 1108)}</g>
${FIO("M388 135Q290 200 256 330Q242 450 243 700V1040Q222 1130 262 1158L290 1172", 11)}${FIO("M302 470Q300 640 335 750Q380 880 488 942", 13)}</g>${FIO("M280 1175L62 1306Q-60 1400 -100 1800", 14)}`,
};

const CORES = (h) => h;
/** Personagem com o cabelo em `topo` e o queixo em `queixo` (px da tela). */
export function pessoa(id, { cx = 360, topo = 577, queixo = 926, quem = "ele", espelho = false, corre = false, W = 720, H = 1280, estilo = "" } = {}, video) {
  if (video && quem !== "ela") {
    // a gravação cresce um pouco (até 20%) para cobrir a tela; a borda que ainda sobrar some em degradê
    const s0 = (queixo - topo) / (video.queixo - video.topo), palco = queixo - topo >= 250;
    const falta = Math.max((H - topo) / ((video.h - video.topo) * s0), cx / (video.centro * s0), (W - cx) / ((video.w - video.centro) * s0));
    const s = palco ? s0 * Math.min(1.2, Math.max(1, falta)) : s0, w = video.w * s, h = video.h * s;
    const x0 = cx - video.centro * s, e = corre || x0 > 1, dd = corre || x0 + w < W - 1, lado = palco && (e || dd), pe = palco && topo + (video.h - video.topo) * s < H - 1;
    const some = [lado && `linear-gradient(90deg,transparent ${e ? "0,#000 11%" : "-1%,#000 0"},#000 ${dd ? "89%,transparent" : "100%"})`, pe && "linear-gradient(#000 86%,transparent)"].filter(Boolean).join(",");
    return `<div class="pes" id="${id}" style="${estilo}"><video id="${id}-v" class="clip" src="${video.arq}" data-start="0" data-duration="${video.dur}" data-track-index="${video.faixa++}" muted playsinline style="left:${(cx - video.centro * s).toFixed(1)}px;top:${(topo - video.topo * s).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px${some ? `;-webkit-mask-image:${some};mask-image:${some};-webkit-mask-composite:source-in;mask-composite:intersect` : ""}"></video></div>`;
  }
  const [bx, bt, bq] = BASE[quem], s = (queixo - topo) / (bq - bt);
  return `<div class="pes" id="${id}" style="${estilo}"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="overflow:visible"><g transform="translate(${cx} ${topo}) scale(${espelho ? -s : s} ${s}) translate(${-bx} ${-bt})">${CORES(DESENHO[quem])}</g></svg></div>`;
}
/** Sequência de formas da boca para as palavras ditas: meia, aberta, meia, fechada. */
export function bocas(palavras) {
  const l = [];
  palavras.forEach((p, i) => {
    const fim = Math.min(p.fim ?? p.t + .42, palavras[i + 1]?.t ?? 1e9), n = Math.max(1, Math.round((fim - p.t) / .11));
    for (let k = 0; k < n; k++) l.push([+(p.t + k * .11 - .03).toFixed(3), (k + i) % 2 ? 1 : 2]);
    if ((palavras[i + 1]?.t ?? 1e9) - fim > .04) l.push([+fim.toFixed(3), 0]);
  });
  return l.map(([t, s]) => [Math.max(.01, t), s]);
}

// ---------- microfone do podcast ----------
export const microfone = (x, y, s, virado) => `<svg class="mic" viewBox="0 0 380 640" width="${380 * s}" height="${640 * s}" style="left:${x}px;top:${y}px"><g ${virado ? 'transform="translate(380 0) scale(-1 1)"' : ""}><path d="M260 420V590" stroke="#1f1f1f" stroke-width="30"/><ellipse cx="248" cy="608" rx="140" ry="26" fill="#141414"/><ellipse cx="248" cy="598" rx="140" ry="24" fill="#262626"/>
<g transform="rotate(-30 150 230)"><path d="M62 230V330Q62 440 150 440Q238 440 238 330V230Z" fill="#141414"/><path d="M40 210V300M260 210V300" stroke="#262626" stroke-width="26" stroke-linecap="round"/><path d="M40 300Q50 420 120 440M260 300Q250 420 180 440" stroke="#262626" stroke-width="24" fill="none"/><circle cx="40" cy="200" r="22" fill="#2c2c2c"/><circle cx="260" cy="200" r="22" fill="#2c2c2c"/><path d="M66 90Q66 6 150 6Q234 6 234 90V210H66Z" fill="#2e2e2e"/>${[40, 62, 84, 106, 128, 150, 172, 194].map((v) => `<path d="M78 ${v}H222" stroke="#101010" stroke-width="7"/>`).join("")}<rect x="60" y="206" width="180" height="42" rx="8" fill="#3a3a3a"/><path d="M226 100V350" stroke="var(--cor)" stroke-width="8" stroke-linecap="round"/><rect x="122" y="440" width="56" height="44" rx="8" fill="#2c2c2c"/></g></g></svg>`;

// ---------- legenda ----------
/** "a [IA] já *edita*" vira unidades: [ ] é a etiqueta inclinada, * * é a cor. */
export function unidades(texto) {
  return [...texto.matchAll(/\[([^\]]+)\](\S*)|\*([^*]+)\*(\S*)|(\S+)/g)].map((m) => (m[1] ? { x: m[1], r: m[2], k: "e" } : m[3] ? { x: m[3], r: m[4], k: "c" } : { x: m[5], r: "", k: "" }));
}
export const pal = (u, esc) => (u.k === "e" ? `<b class="et"><s></s><span>${esc(u.x)}</span></b>${esc(u.r)}` : u.k === "c" ? `<b class="lc">${esc(u.x)}</b>${esc(u.r)}` : esc(u.x));

export const CSS = `
#palco{position:absolute;left:0;top:0;transform:scale(1.5);transform-origin:0 0;overflow:hidden;background:var(--tinta);color:var(--papel);font-family:var(--fd);--cartao:color-mix(in srgb,var(--papel) 4%,var(--tinta));--fraco:color-mix(in srgb,var(--papel) 46%,var(--tinta));--medio:color-mix(in srgb,var(--papel) 68%,var(--tinta));--fio:color-mix(in srgb,var(--papel) 14%,transparent);--corq:color-mix(in srgb,var(--cor) 78%,#1a0800)}
#palco *{box-sizing:border-box}
#cena,.cenario,.cla,.rip,.pes,.tudo{position:absolute;inset:0}
.cenario{overflow:hidden;background:color-mix(in srgb,var(--tinta) 96.5%,var(--cor))}.cenario i{position:absolute}
.rip{background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--tinta) 62%,transparent) 0 6px,transparent 11px 17px,color-mix(in srgb,var(--tinta) 62%,transparent) 22px);opacity:.34;filter:blur(2px)}
.jan{position:absolute;background:linear-gradient(200deg,#4a3d33,#6b5644);opacity:.76;filter:blur(15px)}
.est{position:absolute;inset:0;filter:blur(4px);opacity:.6}.est i{border-radius:2px}
.pt{width:26px;height:26px;border-radius:50%;background:radial-gradient(#ffc48a,var(--cor) 45%,transparent 72%);filter:blur(3px)}
.bo{border-radius:50%;filter:blur(6px)}
.pes svg,.mic{position:absolute;left:0;top:0;overflow:visible}.pes video{position:absolute;object-fit:cover;max-width:none}
#marca{position:absolute;opacity:.74;z-index:50}#marca svg{display:block;width:100%;height:auto}#marca b{font:700 26px/1.2 var(--ft);white-space:nowrap}
.leg{position:absolute;opacity:0;white-space:nowrap;text-align:center;font:600 55px/1.15 var(--fd);letter-spacing:-.028em;text-shadow:0 2px 3px rgba(0,0,0,.55),0 5px 16px rgba(0,0,0,.6);z-index:30}
.un{display:inline-block;opacity:0;white-space:nowrap}.un+.un{margin-left:.235em}
.et{position:relative;display:inline-block;font-weight:600;color:var(--sobre);text-shadow:none;padding:0 .26em;margin:0 -.07em 0 -.02em}.et s{position:absolute;inset:0 0 .02em;background:var(--cor);border-radius:calc(.16em*var(--r));transform:skewX(-9deg);box-shadow:0 3px 14px rgba(0,0,0,.4)}.et span{position:relative}
.lc{font-weight:600;color:var(--corv)}
.cartao{position:absolute;background:var(--cartao);border:1.5px solid var(--fio);border-radius:calc(16px*var(--r));box-shadow:0 14px 34px rgba(0,0,0,.45)}
.mono{font-family:var(--fm);font-weight:500;letter-spacing:.14em;white-space:nowrap}
.abs{position:absolute}
#lin{position:absolute;top:0;bottom:0;left:0;width:0;opacity:0;z-index:40}#lin i{position:absolute;right:0;top:0;bottom:0;width:140px;background:linear-gradient(270deg,color-mix(in srgb,var(--cor) 60%,transparent),color-mix(in srgb,var(--cor) 16%,transparent) 42%,transparent)}#lin b{position:absolute;left:-3px;top:0;bottom:0;width:6px;background:color-mix(in srgb,var(--cor) 78%,#fff);box-shadow:0 0 12px 3px var(--cor)}#lin svg{position:absolute;left:-18px;top:84px}
`;
export const JS = `
const ap=(s,t,o={})=>tl.fromTo(s,{opacity:0,y:o.y??16,x:o.x??0,scale:o.s??1,rotation:o.r0??o.r??0},{opacity:1,y:0,x:0,scale:1,rotation:o.r??0,duration:o.d??.4,ease:o.e??"power3.out",stagger:o.g??0},t);
const entra=(s,t=.12)=>tl.fromTo(s,{y:540,opacity:0},{y:0,duration:.5,ease:"power3.out"},t).to(s,{opacity:1,duration:.3,ease:"none"},t);
const so=(s,t,o={})=>tl.to(s,{opacity:0,y:o.y??0,duration:o.d??.18,ease:"power2.in"},t);
const risca=(s,t,d=.4,e="power2.inOut")=>{gsap.set(s,{strokeDasharray:"1 1.2",strokeDashoffset:1.1});tl.fromTo(s,{strokeDashoffset:1.001},{strokeDashoffset:0,duration:d,ease:e,immediateRender:false},t)};
const boca=(id,l)=>{for(const [t,s] of l)for(let k=0;k<3;k++)tl.set(id+" .b"+k,{opacity:+(k===s)},t)};
const vivo=(id,D,f=0,o=[600,1420])=>{const n=Math.round(D*4),a=(w,p,m)=>Array.from({length:n+1},(_,i)=>+(m*(Math.sin(i/4*w+p+f)+.45*Math.sin(i/4*w*1.9+p*2+f))).toFixed(2));
gsap.set(id+" .cab",{svgOrigin:o.join(" ")});gsap.set(id+" .olho",{transformOrigin:"50% 50%"});
tl.to(id+" .cab",{keyframes:{rotation:a(1.5,.4,1.5),x:a(1.1,1,9),y:a(2.2,2,6),easeEach:"sine.inOut"},duration:D,ease:"none"},0);
for(let t=1.1+f*.37%1.2;t<D-.5;t+=2.1+t*7.3%1.5)tl.to(id+" .olho",{scaleY:.08,duration:.07,yoyo:true,repeat:1},t)};
const ajusta=(sel,larg)=>{const f=()=>document.querySelectorAll(sel).forEach(e=>{const s=parseFloat(getComputedStyle(e).fontSize),w=e.offsetWidth;if(w)e.style.fontSize=(s*larg/w).toFixed(2)+"px"});f();document.fonts.ready.then(f)};
const cabe=(sel,larg)=>{const f=()=>document.querySelectorAll(sel).forEach(e=>{const s=parseFloat(getComputedStyle(e).fontSize),w=larg?e.offsetWidth:e.scrollWidth,l=larg||e.clientWidth-8;if(w>l+(larg?0:8))e.style.fontSize=(s*l/w*.985).toFixed(2)+"px"});f();document.fonts.ready.then(f)};
const pl=(e,t)=>tl.fromTo(e,{y:8},{opacity:1,y:0,duration:.13},t);
const conta=(s,de,ate,t,d,fmt=v=>Math.round(v),e0="power2.out")=>{const e=document.querySelector(s),o={v:de};e.textContent=fmt(de);tl.to(o,{v:ate,duration:d,ease:e0,onUpdate:()=>e.textContent=fmt(o.v)},t)};
`;
/** Só para estilo de fundo claro: a legenda e o logo ganham uma placa, e as telas escuras e os vidros ganham texto legível. */
export const CSS_CLARO = `
#palco{--corv:var(--cor)}
.leg{text-shadow:none}.pil{display:inline-block;padding:.08em .42em .14em;border-radius:calc(.26em*var(--r));background:color-mix(in srgb,var(--tinta) 95%,transparent);box-shadow:0 8px 26px rgba(0,0,0,.2)}.pil .et s{box-shadow:none}
#marca{opacity:1;padding:5px 9px;margin:-5px -9px;box-sizing:content-box;border-radius:calc(8px*var(--r));background:color-mix(in srgb,var(--tinta) 92%,transparent)}
.jn{--papel:#f3efea;--fraco:#9b938c;--medio:#c9c1ba;--fio:rgba(243,239,234,.14);color:#f3efea}
.vi{background:linear-gradient(155deg,rgba(255,255,255,.9),rgba(255,255,255,.76))!important;border-color:rgba(255,255,255,.9)!important}.vi .vt,.vi [style*="255,246,240"],.vi [style*="255, 246, 240"]{color:var(--medio)!important}.vi [style*="255,240,230"],.vi [style*="255, 240, 230"]{background:color-mix(in srgb,var(--papel) 22%,transparent)!important}.vi [stroke="#fff"]:not([stroke-width="2.500"]){stroke:var(--papel)}
.ls[id^=b],.fn,.dq{color:#fff!important;text-shadow:0 2px 5px rgba(0,0,0,.6),0 6px 22px rgba(0,0,0,.6)!important}
`;
/** Como a palavra forte da legenda aparece quando o estilo não usa a etiqueta. */
const SEM_ET = ".leg .et{padding:0;margin:0}.leg .et s{display:none}", PLACA = ".leg{color:#fff!important}.pil{background:rgba(16,16,18,.92)}";
export const CSS_DESTAQUE = {
  cor: `${SEM_ET}.leg .et{color:var(--corv);text-shadow:inherit}`,
  amarelo: `${SEM_ET}${PLACA}.leg .et,.leg .lc{color:#ffe14d;text-shadow:inherit}`,
  nenhum: `${SEM_ET}${PLACA}.leg .et,.leg .lc{color:inherit;text-shadow:inherit}`,
  sublinhado: `${SEM_ET}.leg .et{color:inherit;text-shadow:inherit;box-shadow:inset 0 -.14em 0 var(--corv)}`,
};
export const CSS_PIXEL = `
.leg{font-family:var(--fm);font-weight:800;letter-spacing:.06em}.leg .et,.leg .lc{font-weight:800}.un+.un{margin-left:.5em}.pil{border-radius:5px;background:#3a3a3a;box-shadow:none;padding:.22em .6em .26em}
.cenario .px{position:absolute}`;
/** O cenário do estilo Pixelado: papel quadriculado com desenhos espalhados, longe do rosto e da legenda. */
// Desenhos que cairiam em cima de um título do modelo ficam de fora.
const TIRA = { 5: "0124", 8: "01234567", 11: "01234567", 13: "02", 14: "024", 15: "02" };
export function papel(id, fundo, deitado, num) {
  const fora = TIRA[+num] || (+num === 2 && !/^fundo/.test(id) || +num === 9 ? "0123456" : ""), l = deitado ? [["moeda", 60, 70, 64], ["bicho", 1130, 90, 84, "#8b5cf6"], ["estrela", 210, 170, 54], ["bicho", 80, 500, 84, "#3db65a"], ["coracao", 1150, 470, 60], ["brilho", 1010, 200, 40]]
    : [["moeda", 34, 250, 60], ["bicho", 594, 190, 88, "#8b5cf6"], ["estrela", 128, 120, 54], ["bicho", 26, 560, 82, "#4c7be0"], ["coracao", 622, 470, 58], ["brilho", 500, 96, 40], ["moeda", 634, 720, 52]];
  return `<div class="cenario" id="${id}" style="background:${fundo}">${l.filter((_, i) => !fora.includes(i)).map(([n, x, y, w, c]) => `<div class="px" style="left:${x}px;top:${y}px">${sprite(n, w, c)}</div>`).join("")}</div>`;
}
/** As mesmas funções no jeito "fluida": sobem com desfoque e assentam devagar. A opacidade segue o tempo original, para as saídas não brigarem. */
export const JS_FLUIDA = JS.replace(/const ap=.*/, `const ap=(s,t,o={})=>{const q=o.e&&/\\.in/.test(o.e)&&!/inOut/.test(o.e),d=o.d??.4;tl.fromTo(s,{opacity:0},{opacity:1,duration:d,ease:"power2.out",stagger:o.g??0},t);return tl.fromTo(s,{y:(o.y??16)*(q?1:1.6),x:(o.x??0)*(q?1:1.4),scale:q?o.s??1:Math.min(o.s??1,1.4)<1?.6*(o.s??1)+.4*1:o.s??.97,rotation:o.r0??o.r??0,filter:q?"blur(0px)":"blur(12px)"},{y:0,x:0,scale:1,rotation:o.r??0,filter:"blur(0px)",duration:q?d:d*1.8,ease:q?o.e:"expo.out",stagger:o.g??0},t)};`)
  .replace(/const entra=.*/, `const entra=(s,t=.12)=>tl.fromTo(s,{y:260,opacity:0},{y:0,duration:1,ease:"expo.out"},t).to(s,{opacity:1,duration:.35,ease:"none"},t);`)
  .replace(/const pl=.*/, `const pl=(e,t)=>tl.fromTo(e,{y:26,filter:"blur(10px)"},{opacity:1,y:0,filter:"blur(0px)",duration:.38,ease:"expo.out"},t);`);
