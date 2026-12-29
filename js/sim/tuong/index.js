// DANH SÁCH TƯỚNG. Mỗi tướng một file: số liệu, luật riêng, nhánh, lệnh, cách mua đồ của máy, cách máy đánh.
// Thêm tướng: viết js/sim/tuong/<id>.js và js/view/tuong/<id>.js rồi khai vào hai file index.
import { TUONG } from '../data.js';
import { CAN } from '../canbang.js';
import { NHANH, LENH_RIENG, DO_MAY } from '../do.js';
import { VAI, VAI_TUONG } from '../vaitro.js';
import ryoma from './ryoma.js';
import vesper from './vesper.js';
import ignatius from './ignatius.js';
import roxie from './roxie.js';
import theron from './theron.js';
import florian from './florian.js';
import gideon from './gideon.js';
import koda from './koda.js';
import borg from './borg.js';
import death from './death.js';
import boran from './boran.js';
import wukong from './wukong.js';
import ariston from './ariston.js';
import ratok from './ratok.js';
import kazuki from './kazuki.js';
import tsukiyo from './tsukiyo.js';
import zero from './zero.js';
import percy from './percy.js';
import raven from './raven.js';
import vector from './vector.js';
import jack from './jack.js';
import clint from './clint.js';
import alice from './alice.js';
import mirage from './mirage.js';
import luca from './luca.js';
import dahlia from './dahlia.js';
import joker from './joker.js';
import kip from './kip.js';
import lyra from './lyra.js';
import phong from './phong.js';
import bachdiep from './bachdiep.js';
import caelus from './caelus.js';
import justus from './justus.js';
import olivia from './olivia.js';
import aria from './aria.js';
import victoria from './victoria.js';
import chrono from './chrono.js';
import galo from './galo.js';
import harika from './harika.js';
import hakari from './hakari.js';
import mira from './mira.js';
import seren from './seren.js';
import rinne from './rinne.js';
import aurelia from './aurelia.js';
import kurena from './kurena.js';
import mochi from './mochi.js';
import dracula from './dracula.js';
import batter from './batter.js';
import tesla from './tesla.js';
import loiminh from './loiminh.js';
import rannata from './rannata.js';
import july from './july.js';
import sniper from './sniper.js';
import aurum from './aurum.js';
import classic from './classic.js';
import helsa from './helsa.js';
import gorm from './gorm.js';
import regina from './regina.js';
import khan from './khan.js';
import lan from './lan.js';
import yuki from './yuki.js';
import minh from './minh.js';
import antony from './antony.js';
import augustus from './augustus.js';
import livor from './livor.js';
import yamada from './yamada.js';
import pactum from './pactum.js';
import euclid from './euclid.js';
import cresia from './cresia.js';
import kestrel from './kestrel.js';
import zafir from './zafir.js';
import lazarus from './lazarus.js';
import arthur from './arthur.js';
import belphegor from './belphegor.js';
import aurelion from './aurelion.js';
import cassia from './cassia.js';
import so7 from './so7.js';
import lucy from './lucy.js';
import grimm from './grimm.js';
export const MA = {};
export function khai(...ds) { for (const t of ds) { TUONG[t.id] = t.so; NHANH[t.id] = t.nhanh; LENH_RIENG[t.id] = t.lenh; DO_MAY[t.id] = t.may; MA[t.id] = t; } }
khai(ryoma, vesper, ignatius, roxie);
khai(theron, florian, gideon, koda, borg, death);                                      // DOT_2
khai(boran, wukong, ariston, ratok, kazuki, tsukiyo);                                  // DOT_3
khai(zero, percy, raven, vector, jack, clint);                                        // DOT_4
khai(alice, mirage, luca, dahlia, joker, kip);                                        // DOT_5
khai(lyra, phong, bachdiep, caelus, justus, olivia);                              // DOT_6
khai(aria, victoria, chrono, galo, harika, hakari);                                   // DOT_7
khai(mira, seren, rinne, aurelia, kurena, mochi);                                      // DOT_8: thiếu nữ phép thuật và phù thủy
khai(dracula, batter, tesla, loiminh, rannata, july);                                  // DOT_9
khai(sniper, aurum, classic);                                                          // DOT_10
khai(helsa, gorm, regina);                                                             // DOT_11
khai(aurelion, cassia);                                                                  // DOT_13
khai(antony, augustus, livor, yamada, pactum, euclid, cresia, kestrel, zafir);                                                                            // DOT_16
khai(khan, lan, yuki, minh);                                                                // DOT_12
khai(lazarus, arthur, belphegor);                                                      // DOT_17
khai(so7, lucy, grimm);                                                                             // DOT_18
for (const id in TUONG) { TUONG[id].can = CAN[id] || null; TUONG[id].vai = VAI[VAI_TUONG[id]].ten; }
