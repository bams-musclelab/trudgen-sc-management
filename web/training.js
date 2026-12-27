/* Trudgen SC — session planning. Original coaching worksheet, not an official AIS prescription. */
const TRAINING_LEVELS={beginner:'Pemula / Reguler A–B',advanced:'Lanjutan',performance:'Prestasi'};
const TRAINING_PHASES={skill:'Pembentukan keterampilan',general:'Persiapan umum',specific:'Persiapan khusus',race:'Pra pertandingan',taper:'Pertandingan utama / persiapan akhir',recovery:'Pemulihan'};
const TRAINING_STAGES={warmup:'Pemanasan · Warm Up',main:'Set Utama · Main Set',cooldown:'Pendinginan · Cool Down'};
const TRAINING_ZONES={
 TEK:{name:'Teknik / skill',desc:'Penguasaan gerak, koordinasi dan umpan balik.'},
 REC:{name:'Recovery',desc:'Gerak nyaman, pemulihan dan kualitas gerak.'},
 A1:{name:'Aerobik ringan',desc:'Ritme nyaman; dasar kebugaran aerobik.'},
 A2:{name:'Aerobik stabil',desc:'Daya tahan dengan ritme terkendali.'},
 A3:{name:'Pengembangan aerobik',desc:'Perencanaan aerobik lanjutan; pelatih menetapkan beban.'},
 AT:{name:'Threshold (LT/AT)',desc:'Kerja di sekitar ambang individu, berdasarkan evaluasi pelatih.'},
 RP:{name:'Race pace',desc:'Target ritme nomor lomba; bukan sistem energi tersendiri.'},
 VO2:{name:'Aerobik daya tinggi (VO₂)',desc:'Kategori perencanaan prestasi, tanpa resep otomatis.'},
 AN:{name:'Anaerobik glikolitik',desc:'Kategori perencanaan prestasi; dosis dan pemulihan hanya ditentukan pelatih.'},
 SP:{name:'Kecepatan / ATP-PC',desc:'Kategori perencanaan kecepatan, tanpa resep otomatis.'}
};
const TRAINING_MAIN_STROKES=['Campuran','Gaya dada','Gaya bebas','Gaya punggung','Gaya kupu-kupu'];
const TRAINING_PATTERNS={technique:'Drill / teknik',easy:'Easy swim',even:'Even pace',build:'Build (dalam repetisi)',descend:'Descend (antar repetisi)',negative:'Negative split',race:'Race pace (target pelatih)'};
const TRAINING_INTERVALS={ready:'Sesuai kesiapan',rest:'Rest interval',sendoff:'Send-off (target + rest)',manual:'Send-off manual',text:'Catatan manual / lama'};
const TRAINING_METHODS={technique:'Fokus kualitas gerakan.',easy:'Renang nyaman.',even:'Ritme relatif konstan.',build:'Ritme naik bertahap di dalam satu repetisi.',descend:'Waktu repetisi berkurang bertahap antar repetisi.',negative:'Bagian kedua lebih cepat dari bagian pertama.',race:'Ritme nomor lomba yang ditinjau pelatih.'};
const TRAINING_STROKES=['Campuran','Gaya dada','Gaya bebas','Gaya punggung','Gaya kupu-kupu','Adaptasi / teknik dasar','Di darat'];
const TRAINING_SAFETY='Pelatih memilih dosis sesuai kemampuan, kondisi, pemulihan, dan pengawasan di area kolam yang aman. Prioritaskan teknik; jangan memaksakan jarak atau ritme. Semua sesi perlu ditinjau pelatih. Tidak ada instruksi tahan napas atau hipoksia.';
const TRAINING_HIGH=['A3','AT','RP','VO2','AN','SP'];
const TRAINING_TEMPLATES={
 b1:{level:'beginner',title:'Adaptasi air & streamline',phase:'skill',focus:'Adaptasi · posisi tubuh',goal:'Membangun rasa nyaman, kemampuan bergerak di air, dan posisi tubuh yang terarah.',rows:m=>[
  rowT('warmup','Orientasi kolam dan gerak ringan','Adaptasi / teknik dasar','TEK',null,null,5,'Sesuai kesiapan','Area aman, kenali aturan sesi'),
  rowT('main','Bermain air dengan pendampingan','Adaptasi / teknik dasar','TEK',null,null,5,'Sesuai kesiapan','Tingkatkan rasa nyaman secara bertahap'),
  rowT('main','Streamline dan meluncur pendek dengan bantuan','Adaptasi / teknik dasar','TEK',2,5,null,'Istirahat sampai nyaman','Tubuh lurus; langsung ke permukaan dengan nyaman'),
  rowT('main','Gerak kaki dengan papan atau bantuan pelatih','Campuran','TEK',2,5,null,'Sesuai kesiapan','Arah gerak kaki dan posisi tubuh'),
  rowT('cooldown','Gerakan santai dan refleksi sesi','Campuran','REC',null,null,4,'','Tinjau keterampilan yang sudah nyaman')
 ]},
 b2:{level:'beginner',title:'Dada & bebas — kaki, tangan, koordinasi',phase:'skill',focus:'Gaya dada dan gaya bebas',goal:'Mengenalkan urutan gerak kaki, tangan, dan koordinasi melalui variasi tugas sederhana.',rows:m=>[
  rowT('warmup','Gerak ringan dan adaptasi air','Campuran','TEK',null,null,5,'','Pelatih mengamati posisi tubuh'),
  rowT('main','Gerak kaki dada dengan bantuan papan','Gaya dada','TEK',2,5,null,'Sesuai kesiapan','Arah telapak dan gerak simetris'),
  rowT('main','Gerak tangan dada secara terpisah','Gaya dada','TEK',null,null,4,'Sesuai kesiapan','Gerakan ringkas dan terarah'),
  rowT('main','Kaki bebas dengan alat bantu','Gaya bebas','TEK',2,5,null,'Sesuai kesiapan','Gerak kecil dan stabil'),
  rowT('main','Koordinasi sederhana dengan umpan balik','Campuran','TEK',null,null,5,'Sesuai kesiapan','Pola gerak nyaman, bukan kecepatan'),
  rowT('cooldown','Gerak ringan dan ringkasan teknik','Campuran','REC',null,null,4,'','Akhiri dengan nyaman')
 ]},
 b3:{level:'beginner',title:'Punggung & kupu-kupu — pengenalan',phase:'skill',focus:'Gaya punggung dan kupu-kupu',goal:'Mengenalkan keseimbangan dan variasi gerak dasar secara bertahap.',rows:m=>[
  rowT('warmup','Adaptasi dan keseimbangan dengan bantuan','Adaptasi / teknik dasar','TEK',null,null,5,'','Pelatih mendampingi sesuai kesiapan'),
  rowT('main','Posisi punggung dengan dukungan pelatih','Gaya punggung','TEK',null,null,5,'Sesuai kesiapan','Rasa nyaman dan posisi kepala'),
  rowT('main','Gerak kaki punggung pendek dengan bantuan','Gaya punggung','TEK',2,5,null,'Sesuai kesiapan','Keseimbangan, gerakan terkontrol'),
  rowT('main','Pengenalan gelombang tubuh dengan dukungan','Gaya kupu-kupu','TEK',null,null,4,'Sesuai kesiapan','Pengenalan pola, bukan repetisi berat'),
  rowT('cooldown','Gerak santai dan evaluasi sederhana','Campuran','REC',null,null,4,'','Umpan balik positif')
 ]},
 l1:{level:'advanced',title:'Drill teknik & daya tahan aerobik',phase:'general',focus:'Efisiensi gerak · A1/A2',goal:'Memperbaiki posisi tubuh dan efisiensi teknik, kemudian mempertahankan ritme aerobik yang nyaman.',rows:m=>[
  rowT('warmup','Renang mudah dengan pilihan gaya','Campuran','A1',2,m,null,'Jeda cukup','Ritme nyaman dan teknik stabil'),
  rowT('main','Drill kaki / posisi tubuh dengan alat bantu','Campuran','TEK',2,m,null,'Jeda cukup','Satu fokus teknik tiap pengulangan'),
  rowT('main','Drill tangan bergantian dan renang utuh','Gaya bebas','TEK',2,m,null,'Jeda cukup','Transfer drill ke koordinasi'),
  rowT('main','Aerobik stabil — variasi gaya yang dikuasai','Campuran','A2',2,m,null,'Pelatih menyesuaikan','Pertahankan kualitas gerak'),
  rowT('cooldown','Renang mudah dan evaluasi teknik','Campuran','REC',2,m,null,'','Ritme nyaman')
 ]},
 l2:{level:'advanced',title:'Drill & rencana pengembangan threshold',phase:'specific',focus:'Teknik · A2 · AT',goal:'Menghubungkan teknik efisien dengan kemampuan mempertahankan ritme. Dosis threshold ditetapkan pelatih setelah evaluasi kesiapan.',rows:m=>[
  rowT('warmup','Renang mudah dan pengenalan fokus teknik','Campuran','A1',2,m,null,'Jeda cukup','Kualitas gerak'),
  rowT('main','Drill koordinasi dan renang utuh','Gaya bebas','TEK',2,m,null,'Jeda cukup','Teknik tetap stabil'),
  rowT('main','Renang aerobik terkendali','Campuran','A2',2,m,null,'Jeda cukup','Amati keseragaman ritme'),
  rowT('main','Blok threshold (rencana pelatih)','Campuran','AT',null,null,null,'','Isi setelah evaluasi kesiapan', ''),
  rowT('cooldown','Renang nyaman dan umpan balik','Campuran','REC',2,m,null,'','Pemulihan')
 ]},
 l3:{level:'advanced',title:'Drill & pengenalan race pace',phase:'specific',focus:'Ritme lomba · kualitas teknik',goal:'Mengenalkan konsistensi ritme dan evaluasi teknik pada kecepatan nomor lomba yang ditentukan pelatih.',rows:m=>[
  rowT('warmup','Renang ringan dan posisi tubuh','Campuran','A1',2,m,null,'Jeda cukup','Awali dengan nyaman'),
  rowT('main','Drill koordinasi dengan variasi gerakan tangan','Campuran','TEK',2,m,null,'Jeda cukup','Tentukan satu fokus teknik'),
  rowT('main','Latihan ritme dengan fokus teknik','Campuran','A2',2,m,null,'Jeda cukup','Evaluasi konsistensi'),
  rowT('main','Blok race pace (rencana pelatih)','Campuran','RP',null,null,null,'','Target nomor lomba ditetapkan pelatih',''),
  rowT('cooldown','Renang ringan dan catatan hasil','Campuran','REC',2,m,null,'','Pemulihan')
 ]},
 p1:{level:'performance',title:'Persiapan umum · aerobik & efisiensi',phase:'general',focus:'A1, A2, pengembangan A3',goal:'Merencanakan fondasi aerobik dan mempertahankan kualitas mekanika gaya sesuai fase pembinaan.',rows:m=>[
  rowT('warmup','Renang mudah dan mobilisasi teknik','Campuran','A1',2,m,null,'Jeda cukup','Posisi tubuh stabil'),
  rowT('main','Drill teknik gaya utama dan gaya pelengkap','Campuran','TEK',2,m,null,'Jeda cukup','Umpan balik kualitas gerak'),
  rowT('main','Aerobik stabil — set pembuka','Campuran','A2',2,m,null,'Jeda cukup','Ritme konsisten'),
  rowT('main','Blok pengembangan aerobik (rencana pelatih)','Campuran','A3',null,null,null,'','Isi dosis dan ritme sesuai hasil evaluasi',''),
  rowT('cooldown','Renang mudah dan evaluasi','Campuran','REC',2,m,null,'','Kembali nyaman')
 ]},
 p2:{level:'performance',title:'Persiapan khusus · rencana threshold',phase:'specific',focus:'AT / LT · efisiensi',goal:'Merencanakan kerja threshold sesuai evaluasi individual sambil menjaga teknik dan pemulihan.',rows:m=>[
  rowT('warmup','Renang mudah, drill pemantapan teknik','Campuran','A1',2,m,null,'Jeda cukup','Evaluasi kesiapan'),
  rowT('main','Drill transfer ke renang utuh','Campuran','TEK',2,m,null,'Jeda cukup','Pertahankan pola teknik'),
  rowT('main','Blok threshold (rencana pelatih)','Campuran','AT',null,null,null,'','Target dan dosis berdasarkan evaluasi',''),
  rowT('main','Renang mudah / evaluasi teknik','Campuran','A1',2,m,null,'Jeda cukup','Hindari mengejar volume'),
  rowT('cooldown','Renang nyaman dan pencatatan respon','Campuran','REC',2,m,null,'','Pemulihan')
 ]},
 p3:{level:'performance',title:'Persiapan lomba · rencana race pace',phase:'race',focus:'RP · ritme nomor lomba',goal:'Merencanakan ritme lomba dan evaluasi teknik spesifik nomor, dengan target dan jeda ditentukan pelatih.',rows:m=>[
  rowT('warmup','Renang mudah dan kesiapan teknik','Campuran','A1',2,m,null,'Jeda cukup','Cek kesiapan'),
  rowT('main','Drill kualitas koordinasi','Campuran','TEK',2,m,null,'Jeda cukup','Kualitas gerak'),
  rowT('main','Blok race pace (rencana pelatih)','Campuran','RP',null,null,null,'','Target ritme dan dosis individu',''),
  rowT('main','Catatan teknis nomor utama','Campuran','TEK',null,null,5,'Sesuai kesiapan','Tinjau catatan waktu dan teknik bersama pelatih'),
  rowT('cooldown','Renang ringan dan evaluasi','Campuran','REC',2,m,null,'','Pemulihan')
 ]},
 p4:{level:'performance',title:'Pemulihan & evaluasi teknik',phase:'recovery',focus:'REC, A1, teknik',goal:'Merencanakan sesi ringan untuk pemulihan dan peninjauan kualitas gerak tanpa target kecepatan.',rows:m=>[
  rowT('warmup','Renang mudah sesuai kesiapan','Campuran','A1',2,m,null,'Sesuai kesiapan','Gerak nyaman'),
  rowT('main','Drill ringan dengan umpan balik','Campuran','TEK',2,m,null,'Jeda cukup','Kualitas teknik lebih penting dari jarak'),
  rowT('main','Renang santai pilihan gaya','Campuran','REC',2,m,null,'Sesuai kesiapan','Ritme nyaman'),
  rowT('cooldown','Refleksi dan catatan pemulihan','Campuran','REC',null,null,5,'','Evaluasi kenyamanan')
 ]}
};
function rowT(stage,activity,stroke,zone,reps=null,distance=null,minutes=null,interval='',cue='',target=''){return {stage,activity,stroke,zone,reps,distance,minutes,interval,cue,target,pattern:zone==='TEK'?'technique':zone==='REC'||zone==='A1'?'easy':'even',mode:interval?'text':'ready',rest_seconds:null,sendoff_seconds:null,target_time_cs:null}}
let trainingDraft=null,trainingFilter='all';
function trainingLevelForPlan(p){return curriculumForPlan(p)==='regular'?'beginner':curriculumForPlan(p)}
function trainingZonesFor(level,stage){let z=level==='beginner'?['TEK','REC','A1']:level==='advanced'?['TEK','REC','A1','A2','A3','AT','RP']:Object.keys(TRAINING_ZONES);if(stage==='warmup')z=z.filter(k=>['TEK','REC','A1','A2'].includes(k));if(stage==='cooldown')z=z.filter(k=>['TEK','REC','A1'].includes(k));return z}
function trainingDefaultTemplate(level){return Object.keys(TRAINING_TEMPLATES).find(k=>TRAINING_TEMPLATES[k].level===level)}
function trainingTemplateData(key,pool){let t=TRAINING_TEMPLATES[key];if(!t)throw Error('Pilih template program.');let m=[12,25,50].includes(Number(pool))?Number(pool):25;
 let sets=t.rows(m).map(r=>{if(t.level!=='beginner'&&TRAINING_HIGH.includes(r.zone)){r.reps=2;r.distance=m;r.interval='';r.mode='rest';r.rest_seconds=null;r.pattern=r.zone==='RP'?'race':'even';}else if(t.level!=='beginner'&&trainingSetDistance(r)){r.mode='rest';r.rest_seconds=30;r.interval='';if(r.stage==='warmup'||(r.stage==='main'&&r.zone==='TEK'))r.reps=3;else if(r.stage==='main'&&r.zone==='A2')r.reps=4;r.pattern=r.zone==='TEK'?'technique':r.zone==='REC'||r.zone==='A1'?'easy':'even';}return r});
 if(key==='l1'||key==='p1'){let x=sets.find(r=>r.zone==='A2');if(x){x.pattern='build';x.cue+='; peningkatan ritme ringan, tetap terkontrol.'}}return {title:t.title,phase:t.phase,focus:t.focus,goal:t.goal,sets}}
function trainingOptions(obj,v){return Object.entries(obj).map(([k,n])=>'<option value="'+esc(k)+'" '+(v===k?'selected':'')+'>'+esc(n)+'</option>').join('')}
function trainingTemplateOptions(level,v){return Object.entries(TRAINING_TEMPLATES).filter(([k,t])=>t.level===level).map(([k,t])=>'<option value="'+k+'" '+(v===k?'selected':'')+'>'+esc(t.title)+'</option>').join('')}
function trainingPlanOptions(branchId,level,v){return '<option value="">Semua kelompok pada tingkat ini</option>'+db.plans.filter(p=>p.branch_id===branchId&&p.active&&trainingLevelForPlan(p)===level).map(p=>'<option value="'+p.id+'" '+(v===p.id?'selected':'')+'>'+esc(p.name)+'</option>').join('')}
function trainingCoachOptions(branchId,v){return '<option value="">Pelatih belum ditetapkan</option>'+db.coaches.filter(c=>c.branch_id===branchId&&c.active).map(c=>'<option value="'+c.id+'" '+(v===c.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')}
function trainingNum(v){if(v===null||v===undefined||v==='')return null;let n=Number(v);return Number.isInteger(n)&&n>0?n:NaN}
function trainingSetDistance(r){let reps=trainingNum(r.reps),meters=trainingNum(r.distance);return reps&&meters?reps*meters:null}
function trainingTotals(rows){let meters=0,minutes=0,missing=0,timed=0,stage={},zones={};for(let k of Object.keys(TRAINING_STAGES))stage[k]={meters:0,minutes:0,missing:0,timed:0};for(let r of rows||[]){let d=trainingSetDistance(r),t=trainingNum(r.minutes),s=stage[r.stage];if(!s)continue;if(d){meters+=d;s.meters+=d;zones[r.zone]=(zones[r.zone]||0)+d}if(t){minutes+=t;s.minutes+=t}if(!d&&t){timed++;s.timed++}if(!d&&!t){missing++;s.missing++}}return {meters,minutes,missing,timed,stage,zones}}
function trainingFormatM(v){return Number(v||0).toLocaleString('id-ID')+' m'}
function trainingNeedsVolume(p){return ['advanced','performance'].includes(p?.level)&&!!p.generator_meta?.duration&&!p.generator_meta?.volume_target_m&&!(p.status==='ready'&&p.sets?.some(r=>trainingSetDistance(r)))}
function trainingVolumeNotice(p){if(!trainingNeedsVolume(p))return '';let t=trainingTotals(p.sets),cap=typeof trQuickCeilingFromNotes==='function'?trQuickCeilingFromNotes(p.notes):0;return '<div class="tr-volume-pending"><b>'+(cap?'Batas sesi: '+trainingFormatM(cap)+' · dosis perlu ditinjau':'Volume sesi belum ditetapkan')+'</b>'+(t.meters?'Jarak '+trainingFormatM(t.meters)+' adalah dosis contoh lama, bukan target sesi. ':'')+'Tinjau atau isi dosis sesi bersama pelatih. Durasi saja tidak menentukan jarak.</div>'}
function trainingStatus(p){if(trainingNeedsVolume(p))return '<span class="pill amber">Draf · dosis perlu ditinjau</span>';return '<span class="pill '+(p.status==='ready'?'':'amber')+'">'+(p.status==='ready'?'Siap digunakan':'Draf')+'</span>'}
function trainingZoneChip(z){return '<span class="training-zone zone-'+esc(z||'TEK')+'">'+esc(z||'—')+'</span>'}
function trainingZoneLegend(level){let z=trainingZonesFor(level,'main');return '<div class="zone-legend">'+z.map(k=>'<div>'+trainingZoneChip(k)+'<strong>'+esc(TRAINING_ZONES[k].name)+'</strong><small>'+esc(TRAINING_ZONES[k].desc)+'</small></div>').join('')+'</div>'}
function trainingDose(r){let d=trainingSetDistance(r),t=trainingNum(r.minutes);if(TRAINING_HIGH.includes(r.zone)&&!d)return 'Perlu penetapan pelatih'+(t?' · alokasi '+t+' mnt':'');return d?esc(r.reps)+' × '+esc(r.distance)+' m'+(t?' · '+t+' mnt':''):t?t+' menit':'Ditetapkan pelatih'}
function trainingPage(){
 let rows=(db.training_sessions||[]).filter(p=>selected(p)&&months(p.session_date)===month&&(trainingFilter==='all'||p.level===trainingFilter)).sort((a,b)=>b.session_date.localeCompare(a.session_date)||b.updated_at.localeCompare(a.updated_at));
 return heading('Program Latihan','Pilih tujuan, volume dan jadwal; tinjau serta cetak hasil.',button('+ Buat Program','trPeriodForm()','primary')+button('+ Sesi Tunggal',"trPeriodForm('beginner',true)")+button('Sesi manual','openTraining()'))+
 '<div class="training-intro"><div><h2>Generator program latihan</h2><p>Buat satu sesi atau kalender hingga kompetisi.</p></div><div class="training-stage-key"><span>01 Pemanasan</span><span>02 Set utama</span><span>03 Pendinginan</span></div></div>'+
 '<div class="grid3">'+Object.entries(TRAINING_LEVELS).map(([k,n])=>'<div class="card training-level-card"><h2>'+esc(n)+'</h2><p class="muted">'+esc(k==='beginner'?'Adaptasi air, variasi drill dan penguasaan teknik secara bertahap.':k==='advanced'?'Variasi drill, efisiensi gerak, aerobik dan pengenalan threshold/race pace.':'Pengembangan aerobik, rencana kerja spesifik, race pace dan pemulihan.')+'</p>'+button('Buat periode',"trPeriodForm('"+k+"')",'small primary')+button('Sesi tunggal',"trPeriodForm('"+k+"',true)",'small')+'</div>').join('')+'</div>'+
 trPeriodCards()+'<div class="card"><div class="cardhead"><h2>Daftar sesi per bulan</h2><div class="actions"><input type="month" value="'+esc(month)+'" onchange="setMonth(this.value)"><select onchange="trainingFilter=this.value;render()"><option value="all">Semua tingkat</option>'+trainingOptions(TRAINING_LEVELS,trainingFilter)+'</select></div></div>'+
 table(['Tanggal / sesi','Cabang / kelompok','Pelatih','Jarak terukur','Status','Tindakan'],rows.map(r=>{let t=trainingTotals(r.sets);return '<tr><td class="name">'+esc(r.title)+'<br><small>'+(r.series_id?'Periode · ': '')+dateFmt(r.session_date)+' · '+esc(TRAINING_PHASES[r.phase])+'</small></td><td>'+esc(bname(r.branch_id))+'<br><small>'+esc(r.plan_name||TRAINING_LEVELS[r.level])+'</small></td><td>'+esc(r.coach_name||'Belum ditetapkan')+'</td><td>'+(trainingNeedsVolume(r)?'Belum ditetapkan':trainingFormatM(t.meters))+(r.generator_meta?.duration?'<br><small>Rencana '+r.generator_meta.duration+' menit</small>':'')+(t.missing?'<br><small>'+t.missing+' set belum diisi</small>':'')+(t.timed?'<br><small>'+t.timed+' set berdasarkan menit</small>':'')+'</td><td>'+trainingStatus(r)+'</td><td><div class="actions">'+button('Lihat',"viewTraining('"+r.id+"')",'small')+button('Edit',"openTraining('"+r.id+"')",'small')+button('Duplikat',"duplicateTraining('"+r.id+"')",'small')+button('Cetak PDF',"printTraining('"+r.id+"')",'small primary')+button('Hapus',"deleteTraining('"+r.id+"')",'small danger')+'</div></td></tr>'}))+'</div>'+
 '<details class="card tq-optional"><summary>Referensi metode dan zona latihan</summary>'+trainingMethodLegend()+'</details>';
}
function trainingDraftNew(level,seed=null,duplicate=false){let b=seed?byId('branches',seed.branch_id):db.branches.find(x=>x.active&&(branch==='all'||x.id===branch));if(!b?.active)return null;let pool=seed?.pool_length??25,t=trainingTemplateData(trainingDefaultTemplate(level),pool);return {id:seed&&!duplicate?seed.id:null,branch_id:b.id,plan_id:seed?.plan_id||'',coach_id:seed?.coach_id||'',level:seed?.level||level,session_date:duplicate?dateNow():seed?.session_date||dateNow(),pool_length:pool,title:duplicate?('Salinan · '+seed.title).slice(0,120):seed?.title||t.title,goal:seed?.goal??t.goal,focus:seed?.focus??t.focus,phase:seed?.phase??t.phase,main_stroke:seed?.main_stroke||'Campuran',pb_records:(seed?.pb_records||[]).map(x=>({...x,time_raw:formatSwimTime(x.time_cs)})),generator_meta:seed?.generator_meta||{},configDirty:false,sets:JSON.parse(JSON.stringify(seed?.sets||[])).map(r=>({...r,pattern:r.pattern||(r.zone==='TEK'?'technique':r.zone==='REC'||r.zone==='A1'?'easy':'even'),mode:r.mode||(r.interval?'text':'ready'),target_time_raw:r.target_time_cs?formatSwimTime(r.target_time_cs):'',rest_seconds:r.rest_seconds??null,sendoff_seconds:r.sendoff_seconds??null})),notes:seed?.notes??'',status:duplicate?'draft':seed?.status||'draft'}}
function openTraining(id='',level='beginner',dup=false){
 let seed=id?byId('training_sessions',id):null;if(id&&!seed)return toast('Program tidak ditemukan.',true);
 level=seed?.level||level;let d=trainingDraftNew(level,seed,dup);if(!d)return toast('Pilih cabang aktif.',true);trainingDraft=d;
 let meta=d.generator_meta||{},energy=meta.energy||trainingGeneratorDefault(level,d.phase),duration=meta.duration||(d.level==='performance'?90:60),variation=meta.variation||'balanced';
 let fields=(seed?.series_id&&!dup?'<div class="span2 tr-coach-note">Periode: '+esc(byId('training_periods',seed.series_id)?.title||'Program periode')+' · Sesi '+seed.series_no+'. Perubahan hanya berlaku pada sesi ini. '+(trPeriodGate(byId('training_periods',seed.series_id),seed)?'':'Evaluasi fase sebelumnya diperlukan sebelum sesi siap.')+'</div>':'')+'<section class="span2 tr-config"><div class="tr-config-heading"><h3>Parameter program</h3><p>Sesuaikan parameter dan rincian sesi. Gunakan Buat Program untuk menyusun kalender dengan cepat.</p></div><div class="tr-config-grid">'+
 field('Cabang','<select id="trBranch" name="branch" required '+(d.id?'disabled':'')+' onchange="trainingChangeBranch(this.value)">'+branchOptions(d.branch_id,false,true)+'</select>')+
 field('Tingkat','<select id="trLevel" name="level" required onchange="trainingGeneratorLevelChanged(this.value)">'+trainingOptions(TRAINING_LEVELS,d.level)+'</select>')+
 field('Kelas / kelompok','<select id="trPlan" name="plan" onchange="trSmartScopeChanged(&quot;tr&quot;)">'+trainingPlanOptions(d.branch_id,d.level,d.plan_id)+'</select>')+
 field('Pelatih','<select id="trCoach" name="coach">'+trainingCoachOptions(d.branch_id,d.coach_id)+'</select>')+
 field('Tanggal sesi',inp('date',d.session_date,'id="trDate" type="date" required onchange="trainingBudgetChanged()"'))+
 field('Panjang kolam','<select id="trPool" name="pool" onchange="trainingGeneratorConfigChanged()">'+[12,25,50,0].map(n=>'<option value="'+n+'" '+(d.pool_length===n?'selected':'')+'>'+(n?n+' meter':'Area belajar')+'</option>').join('')+'</select>')+
 field('Durasi rencana sesi','<select id="trDuration" onchange="trainingGeneratorConfigChanged()">'+TR_GENERATOR_DURATIONS.map(n=>'<option value="'+n+'" '+(duration===n?'selected':'')+'>'+n+' menit</option>').join('')+'</select>')+
 field('Fase pembinaan','<select id="trPhase" name="phase" onchange="trainingGeneratorConfigChanged()">'+trainingOptions(TRAINING_PHASES,d.phase)+'</select>')+
 field('Spesialisasi nomor','<select id="trEvent" onchange="trSmartScopeChanged(&quot;tr&quot;)">'+trainingOptions(TR_SMART_EVENTS,trSmartEventFromNotes(d.notes))+'</select>')+
 field('Fokus gaya Main Set','<select id="trMainStroke" name="main_stroke" onchange="trainingGeneratorConfigChanged()">'+trainingOptions(Object.fromEntries(TRAINING_MAIN_STROKES.map(x=>[x,x])),d.main_stroke)+'</select>')+
 field('Fokus zona / sistem energi','<select id="trEnergy" onchange="trainingGeneratorConfigChanged()">'+trainingGeneratorZoneOptions(d.level,d.phase,energy)+'</select>')+
 field('Variasi drill','<select id="trVariation" onchange="trainingGeneratorConfigChanged()">'+trainingOptions(TR_GENERATOR_VARIATIONS,variation)+'</select>')+
 '</div><details class="tr-templates"><summary>Acuan fase tersimpan (opsional)</summary><div id="trSmart"></div></details><div id="trBudget">'+trainingBudgetFields(d)+'</div><div id="trPB">'+trainingPBHTML()+'</div><div class="tr-generate-bar"><div><b>Susun sesi otomatis</b><small>Durasi mencakup instruksi, jeda dan aktivitas. PB adalah referensi; target volume tidak ditentukan dari PB atau durasi saja.</small></div><button class="primary" type="button" onclick="trainingGenerateFromForm()">Generate Program</button></div></section>'+
 '<section class="span2 tr-output"><div class="tr-config-heading"><h3>Rancangan latihan</h3><p id="trConfigNotice"></p></div><div id="trTotals"></div><div id="trPreview">'+trainingCompactPlan(d)+'</div><details id="trDetail"><summary>Edit rincian latihan</summary><div id="trRows">'+trainingRowsHTML()+'</div></details>'+
 '<details class="tr-templates"><summary>Alternatif: gunakan template lama</summary><div class="training-template-picker">'+field('Template sesi','<select id="trTemplate">'+trainingTemplateOptions(d.level,trainingDefaultTemplate(d.level))+'</select>')+'<button class="small" type="button" onclick="trainingGeneratorManualTemplate()">Muat template</button></div></details></section>'+
 field('Judul program',inp('title',seed?d.title:'','id="trTitle" required maxlength="120" placeholder="Diisi oleh generator"'),'span2')+
 field('Tujuan sesi','<textarea name="goal" id="trGoal" rows="2" maxlength="800">'+esc(seed?d.goal:'')+'</textarea>','span2')+
 field('Fokus sesi',inp('focus',seed?d.focus:'','id="trFocus" maxlength="120"'),'span2')+
 field('Catatan pelatih / evaluasi','<textarea name="notes" rows="2" maxlength="1500">'+esc(d.notes)+'</textarea>','span2')+
 field('Status','<select name="status"><option value="draft" '+(d.status==='draft'?'selected':'')+'>Draf · untuk ditinjau</option><option value="ready" '+(d.status==='ready'?'selected':'')+'>Siap digunakan · ditinjau pelatih</option></select>','span2')+
 '<div class="span2 tr-coach-note">'+esc(TRAINING_SAFETY)+'</div>';
 form(d.id?'Edit program latihan':dup?'Duplikat program latihan':'Generator Program Latihan',fields,async f=>{
  if(trainingDraft.configDirty)throw Error('Parameter berubah. Klik Generate Program untuk memperbarui rancangan.');
  if(!trainingDraft.sets.length)throw Error('Buat rancangan dengan Generate Program terlebih dahulu.');
  let obj={p_id:trainingDraft.id,p_branch:trainingDraft.branch_id,p_plan:f.get('plan')||null,p_coach:f.get('coach')||null,p_level:f.get('level'),p_date:f.get('date'),p_pool:Number(f.get('pool')),p_title:f.get('title').trim(),p_goal:f.get('goal').trim(),p_focus:f.get('focus').trim(),p_phase:f.get('phase'),p_main_stroke:trainingDraft.main_stroke,p_pb:cleanTrainingPB(trainingDraft),p_sets:cleanTrainingSets(trainingDraft.sets),p_notes:f.get('notes').trim(),p_status:f.get('status'),p_generator:trainingDraft.generator_meta||{}};
  validateTrainingPayload(obj,db);if(seed?.series_id&&!dup&&obj.p_status==='ready'&&!trPeriodGate(byId('training_periods',seed.series_id),seed))throw Error('Evaluasi fase sebelumnya belum disetujui.');await rpc('save_training_session_v210',obj);month=months(obj.p_date);trainingFilter='all';trainingDraft=null;
 },'Simpan program');
 $('dialog').classList?.add('training-modal');trSmartRender('tr');trainingRefreshBudgetHint();trainingUpdateTotals();
}
function trainingChangeBranch(v){if(!trainingDraft||trainingDraft.id||!v)return;trainingDraft.branch_id=v;$('trPlan').innerHTML=trainingPlanOptions(v,trainingDraft.level,'');$('trCoach').innerHTML=trainingCoachOptions(v,'');trSmartScopeChanged('tr')}
function trainingChangeLevel(v){if(!trainingDraft||!TRAINING_LEVELS[v]||v===trainingDraft.level)return;if(!confirm('Ubah tingkat? Susunan set akan diisi ulang dengan template tingkat baru.')){$('trLevel').value=trainingDraft.level;return}trainingDraft.level=v;if(v==='beginner')trainingDraft.pb_records=[];trainingRenderPB();$('trPlan').innerHTML=trainingPlanOptions(trainingDraft.branch_id,v,'');$('trTemplate').innerHTML=trainingTemplateOptions(v,trainingDefaultTemplate(v));trainingApplyTemplate(true)}
function trainingApplyTemplate(force=false){if(!trainingDraft)return false;let k=$('trTemplate').value,t=TRAINING_TEMPLATES[k];if(!t||t.level!==trainingDraft.level)return false;if(!force&&!confirm('Ganti susunan set, judul, tujuan, fokus, dan fase dengan template ini?'))return false;
 let data=trainingTemplateData(k,Number($('trPool').value));trainingDraft.sets=data.sets;trainingDraft.pool_length=Number($('trPool').value);if(trainingDraft.level!=='beginner'&&trainingDraft.main_stroke!=='Campuran')trainingFocusRows(true);$('trTitle').value=data.title;$('trGoal').value=data.goal;$('trFocus').value=data.focus;$('trPhase').value=data.phase;trainingDraft.phase=data.phase;trainingRenderRows();return true}
function trainingSetRow(index,key,value){let r=trainingDraft?.sets[index];if(!r||!['activity','stroke','zone','reps','distance','minutes','interval','target','cue','pattern','mode','rest_seconds','sendoff_seconds','target_time_raw','rpe_target','rpe_actual','hr_observed'].includes(key))return;r[key]=value;if(key==='mode')trainingRenderRows();else trainingUpdateTotals()}
function trainingAddRow(stage){if(!trainingDraft||!TRAINING_STAGES[stage]||trainingDraft.sets.length>=30)return toast('Maksimal 30 set.',true);let r=rowT(stage,'',stage==='main'?trainingDraft.main_stroke:'Campuran',stage==='cooldown'?'REC':'TEK');trainingDraft.sets.push(r);trainingRenderRows()}
function trainingRemoveRow(i){if(!trainingDraft?.sets[i])return;trainingDraft.sets.splice(i,1);trainingRenderRows()}
function trainingMoveRow(i,step){let a=trainingDraft?.sets;if(!a?.[i])return;let ids=a.map((r,idx)=>r.stage===a[i].stage?idx:-1).filter(idx=>idx>=0),pos=ids.indexOf(i),j=ids[pos+step];if(j===undefined)return;[a[i],a[j]]=[a[j],a[i]];trainingRenderRows()}
function trainingRenderRows(){let el=$('trRows');if(el)el.innerHTML=trainingRowsHTML();trainingUpdateTotals()}
function trainingInputAt(i,key,value,attrs=''){return '<input value="'+esc(value??'')+'" '+attrs+' oninput="trainingSetRow('+i+',\''+key+'\',this.value)">'}
function trainingRowsHTML(){let d=trainingDraft;if(!d)return '';return Object.keys(TRAINING_STAGES).map((stage,n)=>{
 let items=d.sets.map((r,i)=>({r,i})).filter(x=>x.r.stage===stage);return '<section class="training-stage stage-'+stage+'"><div class="stage-title"><h3>'+esc(TRAINING_STAGES[stage])+'</h3><button type="button" class="small" onclick="trainingAddRow(\''+stage+'\')">'+(stage==='main'?'+ Set':'+ Latihan')+'</button></div><div class="training-stage-body">'+(items.length?items.map(({r,i},j)=>{
 let zones=trainingZonesFor(d.level,stage);return '<div class="training-row"><div class="training-row-head"><strong>'+(stage==='main'?'Set '+(j+1):'Rincian latihan')+'</strong><div class="actions"><button type="button" class="small" '+(j===0?'disabled':'')+' onclick="trainingMoveRow('+i+',-1)">↑</button><button type="button" class="small" '+(j===items.length-1?'disabled':'')+' onclick="trainingMoveRow('+i+',1)">↓</button><button type="button" class="small danger" onclick="trainingRemoveRow('+i+')">'+(stage==='main'?'Hapus set':'Hapus latihan')+'</button></div></div><div class="training-set-grid">'+
 field('Latihan / drill',trainingInputAt(i,'activity',r.activity,'maxlength="240" placeholder="Nama latihan"'),'set-activity')+
 field('Gaya / fokus','<select onchange="trainingSetRow('+i+',\'stroke\',this.value)">'+TRAINING_STROKES.map(st=>'<option '+(r.stroke===st?'selected':'')+'>'+esc(st)+'</option>').join('')+'</select>')+
 field('Zona','<select onchange="trainingSetRow('+i+',\'zone\',this.value)">'+zones.map(z=>'<option value="'+z+'" '+(r.zone===z?'selected':'')+'>'+z+' · '+esc(TRAINING_ZONES[z].name)+'</option>').join('')+'</select>')+
 field('Repetisi',trainingInputAt(i,'reps',r.reps,'type="number" min="1" max="100" placeholder="—"'))+
 field('Jarak / repetisi (m)',trainingInputAt(i,'distance',r.distance,'type="number" min="1" max="3000" placeholder="—"'))+
 field('Alokasi waktu (menit)',trainingInputAt(i,'minutes',r.minutes,'type="number" min="1" max="180" placeholder="Opsional"'))+
 field('Metode / pola', '<select onchange="trainingSetRow('+i+',\'pattern\',this.value)">'+trainingOptions(TRAINING_PATTERNS,r.pattern||'technique')+'</select>')+
 field('Pengaturan interval','<select onchange="trainingSetRow('+i+',\'mode\',this.value)">'+trainingOptions(TRAINING_INTERVALS,r.mode||'ready')+'</select>')+
 field('Target waktu / repetisi',trainingInputAt(i,'target_time_raw',r.target_time_raw??(r.target_time_cs?formatSwimTime(r.target_time_cs):''),'placeholder="mm:ss.ss atau detik"'))+
 ((r.mode==='rest'||r.mode==='sendoff')?field('Rest (detik)',trainingInputAt(i,'rest_seconds',r.rest_seconds,'type="number" min="1" max="1800" placeholder="Isi jeda"')):r.mode==='manual'?field('Send-off (detik)',trainingInputAt(i,'sendoff_seconds',r.sendoff_seconds,'type="number" min="1" max="3600" placeholder="Isi interval"')):'')+
 field('Catatan interval',trainingInputAt(i,'interval',r.interval,'maxlength="120" placeholder="Opsional / adaptasi pelatih"'))+
 field('Target ritme / waktu',trainingInputAt(i,'target',r.target,'maxlength="120" placeholder="Opsional / sesuai evaluasi"'))+
 field('RPE target (0–10, pelatih)',trainingInputAt(i,'rpe_target',r.rpe_target,'type="number" min="0" max="10" step="0.1" placeholder="Opsional"'))+
 field('RPE tercatat (0–10)',trainingInputAt(i,'rpe_actual',r.rpe_actual,'type="number" min="0" max="10" step="0.1" placeholder="Setelah latihan"'))+
 field('HR tercatat (bpm)',trainingInputAt(i,'hr_observed',r.hr_observed,'type="number" min="1" max="300" placeholder="Jika diukur"'))+
 field('Cue teknik / catatan',trainingInputAt(i,'cue',r.cue,'maxlength="300" placeholder="Indikator gerakan"'),'set-activity')+'</div><small class="tr-row-volume" id="trVolume'+i+'">'+(trainingSetDistance(r)?'Jarak set: '+trainingFormatM(trainingSetDistance(r)):trainingNum(r.minutes)?'Set berbasis menit':'Dosis belum ditetapkan')+'</small><div class="tr-pace-preview" id="trPace'+i+'">'+trainingPreview(r,d)+'</div></div>'
 }).join(''):empty('Tambahkan set untuk bagian ini.'))+'</div></section>'}).join('')}
function trainingUpdateTotals(){let d=trainingDraft,el=$('trTotals');if(!d||!el)return;let t=trainingTotals(d.sets),plan=d.generator_meta?.duration;
 el.innerHTML=d.sets.length?'<div class="training-total"><div><small>'+(trainingNeedsVolume(d)?'Volume sesi':'Volume terukur')+'</small><strong>'+(trainingNeedsVolume(d)?'Belum ditetapkan':trainingFormatM(t.meters))+'</strong></div><div><small>Alokasi waktu</small><strong>'+t.minutes+' menit</strong></div><div><small>Dosis belum diisi</small><strong>'+t.missing+'</strong></div></div>':'';
 let msg=$('trConfigNotice');if(msg)msg.textContent=d.configDirty?'Parameter telah berubah. Klik Generate Program untuk menyusun ulang.':plan&&t.minutes!==plan?'Alokasi waktu sekarang '+t.minutes+' menit, berbeda dari rencana '+plan+' menit. Tinjau kembali.':d.sets.length?'Tinjau tabel ringkas. Gunakan Edit rincian latihan bila perlu mengubah dosis, target atau interval.':'Klik Generate Program untuk menampilkan hasil.';
 let preview=$('trPreview');if(preview)preview.innerHTML=trainingVolumeNotice(d)+(d.smartReason?'<div class="tr-smart-caption">'+esc(d.smartReason)+'</div>':'')+trainingCompactPlan(d)+(d.sets.length?trainingBudgetSummary(d)+trainingZoneSummary(d):'');
 d.sets.forEach((r,i)=>{let e=$('trVolume'+i);if(e)e.textContent=trainingSetDistance(r)?'Jarak: '+trainingFormatM(trainingSetDistance(r)):trainingNum(r.minutes)?'Aktivitas berbasis waktu':'Dosis belum ditetapkan';let p=$('trPace'+i);if(p)p.innerHTML=trainingPreview(r,d)})
}
function cleanTrainingSets(list){return Object.keys(TRAINING_STAGES).flatMap(st=>list.filter(r=>r.stage===st).map(r=>({stage:st,activity:String(r.activity||'').trim(),stroke:String(r.stroke||'').trim(),zone:r.zone,reps:trainingNum(r.reps),distance:trainingNum(r.distance),minutes:trainingNum(r.minutes),interval:String(r.interval||'').trim(),target:String(r.target||'').trim(),cue:String(r.cue||'').trim(),pattern:r.pattern||'technique',mode:r.mode||'ready',target_time_cs:parseSwimTime(r.target_time_raw??(r.target_time_cs?formatSwimTime(r.target_time_cs):'')),rest_seconds:['rest','sendoff'].includes(r.mode)?trainingNum(r.rest_seconds):null,sendoff_seconds:r.mode==='manual'?trainingNum(r.sendoff_seconds):null,rpe_target:trainingRPE(r.rpe_target),rpe_actual:trainingRPE(r.rpe_actual),hr_observed:trainingNum(r.hr_observed)})))}
function validateTrainingPayload(a,d){
 if(!d.branches.some(b=>b.id===a.p_branch&&b.active)||!TRAINING_LEVELS[a.p_level]||!validISODate(a.p_date)||![0,12,25,50].includes(a.p_pool)||!a.p_title||a.p_title.length>120||!TRAINING_PHASES[a.p_phase]||!['draft','ready'].includes(a.p_status))throw Error('Lengkapi identitas program yang valid.');
 if(!TRAINING_MAIN_STROKES.includes(a.p_main_stroke||'Campuran'))throw Error('Fokus gaya tidak valid.');validateTrainingPB(a.p_pb||[],a.p_level);trainingGeneratorMetaValid(a.p_generator||{},a.p_level,a.p_phase,a.p_pool);if(Object.keys(a.p_generator||{}).length&&a.p_level!=='beginner'&&!a.p_pool)throw Error('Pilih panjang kolam untuk generator.');
 if(a.p_goal.length>800||a.p_focus.length>120||a.p_notes.length>1500)throw Error('Tujuan, fokus atau catatan terlalu panjang.');
 if(a.p_plan&&!d.plans.some(p=>p.id===a.p_plan&&p.branch_id===a.p_branch&&p.active&&trainingLevelForPlan(p)===a.p_level))throw Error('Kelas tidak sesuai tingkat atau cabang.');
 if(a.p_coach&&!d.coaches.some(p=>p.id===a.p_coach&&p.branch_id===a.p_branch&&p.active))throw Error('Pelatih tidak aktif atau berbeda cabang.');
 if(a.p_status==='ready'&&(!a.p_coach||!a.p_goal))throw Error('Tentukan pelatih dan tujuan sebelum menandai program siap digunakan.');
 if(!Array.isArray(a.p_sets)||a.p_sets.length<3||a.p_sets.length>30||!Object.keys(TRAINING_STAGES).every(st=>a.p_sets.some(r=>r.stage===st)))throw Error('Program harus memuat pemanasan, set utama, dan pendinginan (3–30 set).');
 for(let r of a.p_sets){
  if(!r.activity||r.activity.length>240||!TRAINING_STAGES[r.stage]||!trainingZonesFor(a.p_level,r.stage).includes(r.zone)||String(r.stroke||'').length>60||r.interval.length>120||r.target.length>120||r.cue.length>300)throw Error('Isi nama latihan, zona dan keterangan set secara valid.');
  for(let [k,max] of [['reps',100],['distance',3000],['minutes',180]])if(r[k]!==null&&(!Number.isInteger(r[k])||r[k]<1||r[k]>max))throw Error('Jumlah, jarak atau durasi set tidak valid.');
  if(a.p_status==='ready'&&!trainingSetDistance(r)&&!trainingNum(r.minutes))throw Error('Lengkapi repetisi × jarak atau durasi tiap set sebelum siap digunakan.');
  validateTrainingTiming(r,a.p_status);trainingValidateIntensity(r);if(a.p_status==='ready'&&TRAINING_HIGH.includes(r.zone)&&a.p_generator?.duration&&!trainingSetDistance(r))throw Error('Rincikan repetisi dan jarak zona khusus terlebih dahulu.');
  if(a.p_status==='ready'&&TRAINING_HIGH.includes(r.zone)&&(!(r.target||r.target_time_cs)||!trainingHasInterval(r)))throw Error('Set '+r.zone+' membutuhkan target dan interval yang ditetapkan pelatih.');
 }
 if(a.p_status==='ready'&&trainingNeedsVolume({level:a.p_level,generator_meta:a.p_generator}))throw Error('Tetapkan acuan volume yang ditinjau pelatih dan Generate Program sebelum menandai siap digunakan.');
 trainingValidateBudgetReady(a);
}
function trainingDoc(p){
 let t=trainingTotals(p.sets),zoneKeys=Object.keys(t.zones).filter(z=>t.zones[z]>0);
 return '<div class="training-doc"><div class="training-doc-hero"><div><small>RENCANA SESI LATIHAN</small><h2>'+esc(p.title)+'</h2><p>'+esc(p.goal||'Tujuan belum diisi')+'</p></div>'+trainingStatus(p)+'</div><div class="doc-meta training-meta">'+[...(p.series_id?[['Periode',byId('training_periods',p.series_id)?.title||'Program periode'],['Nomor sesi','Sesi '+p.series_no]]:[]),['Tanggal',dateFmt(p.session_date)],['Cabang',bname(p.branch_id)],['Kelas / kelompok',p.plan_name||TRAINING_LEVELS[p.level]],['Pelatih',p.coach_name||'Belum ditetapkan'],['Fase',TRAINING_PHASES[p.phase]],['Panjang kolam',p.pool_length?p.pool_length+' m':'Area belajar / lainnya'],['Fokus',p.focus||'—'],['Fokus gaya Main Set',p.main_stroke||'Campuran'],['Rencana durasi',p.generator_meta?.duration?p.generator_meta.duration+' menit':'—'],['Zona fokus',p.generator_meta?.energy||'—']].map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'+trainingPBPrint(p)+trainingQuickWorkoutHeader(p)+trainingVolumeNotice(p)+trainingBudgetSummary(p)+
 '<div class="training-total"><div><small>'+(trainingNeedsVolume(p)?'Volume sesi':'Jarak terukur')+'</small><strong>'+(trainingNeedsVolume(p)?'Belum ditetapkan':trainingFormatM(t.meters))+'</strong></div><div><small>Alokasi waktu tercatat</small><strong>'+t.minutes+' menit</strong></div><div><small>Dosis belum ditetapkan</small><strong>'+t.missing+' set</strong></div></div><p class="subtle">'+(p.status==='draft'?'DRAF — perlu tinjauan pelatih sebelum digunakan. ':'')+'Alokasi waktu mencakup kegiatan, instruksi dan jeda; bukan perkiraan waktu renang aktif. '+t.timed+' set berbasis menit tanpa jarak.</p>'+
 Object.keys(TRAINING_STAGES).map((st,n)=>{let rows=p.sets.filter(r=>r.stage===st);return '<section class="training-print-stage stage-'+st+'"><div class="stage-title"><h3>'+esc(TRAINING_STAGES[st])+'</h3><strong>'+(trainingNeedsVolume(p)?'Volume belum ditetapkan':trainingFormatM(t.stage[st].meters))+' · '+t.stage[st].minutes+' menit</strong></div><div class="table-wrap"><table class="table training-print-table"><thead><tr><th>Latihan / teknik</th><th>Dosis / jarak</th><th>Zona / intensitas</th><th>Jeda & target</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><strong>'+(st==='main'?'Set '+(i+1)+' · ':'')+esc(r.activity)+'</strong><small>'+esc(r.stroke||'')+'</small>'+(r.cue?'<small class="training-cue">Cue: '+esc(r.cue)+'</small>':'')+'</td><td>'+trainingDose(r)+(trainingSetDistance(r)?'<small>'+trainingFormatM(trainingSetDistance(r))+'</small>':'')+'</td><td>'+trainingZoneChip(r.zone)+trainingIntensityHTML(r)+'</td><td>'+esc(TRAINING_PATTERNS[r.pattern]||'—')+'<small>'+esc(trainingTimingLabel(r))+'</small>'+(r.interval?'<small>'+esc(r.interval)+'</small>':'')+(r.target_time_cs?'<small>Target: '+formatSwimTime(r.target_time_cs)+'</small>':'')+(r.target?'<small>Target: '+esc(r.target)+'</small>':'')+trainingPBSetPrint(r,p)+'</td></tr>').join('')+'</tbody></table></div></section>'}).join('')+
 trainingZoneSummary(p)+
 '<div class="training-note"><h3>Catatan pelatih / evaluasi</h3><p>'+esc(p.notes||'—')+'</p><small>'+esc(TRAINING_SAFETY)+'</small></div><div class="signatures"><div><small>Disusun / ditinjau pelatih</small><div class="sign-space"></div><b>'+esc(p.coach_name||'________________')+'</b></div><div><small>Pengelola / penanggung jawab</small><div class="sign-space"></div><b>________________</b></div></div></div>';
}
function viewTraining(id){let p=byId('training_sessions',id);if(!p)return;openModal('Program latihan','<div class="modal-body">'+kopHTML()+trainingDoc(p)+'<footer>'+button('Edit',"openTraining('"+id+"')")+button('Cetak / simpan PDF',"printTraining('"+id+"')",'primary')+'</footer></div>');$('dialog').classList?.add('training-modal')}
function printTraining(id){let p=byId('training_sessions',id);if(p)printDoc('Program Latihan Renang',trainingDoc(p),TRAINING_LEVELS[p.level]+' · '+dateFmt(p.session_date))}
function duplicateTraining(id){openTraining(id,'beginner',true)}
async function deleteTraining(id){let p=byId('training_sessions',id);if(!p||!confirm('Hapus program '+p.title+'?'))return;try{await rpc('delete_training_session',{p_id:id});await refresh();toast('Program dihapus.')}catch(e){fail(e)}}
/* V2.8 – PB reference and structured timing; no automatic intensity prescription */
function trainingPoolChanged(v){let d=trainingDraft;if(!d)return;let old=d.pool_length,next=Number(v);d.pool_length=next;let status=$('dialog')?.querySelector?.('[name=status]');if(status)status.value='draft';if(old&&next&&old!==next&&confirm('Sesuaikan jarak set yang merupakan kelipatan utuh kolam lama ke jumlah lintasan yang sama? Tinjau kembali dosis setelah perubahan.')){for(let r of d.sets){let x=trainingNum(r.distance);if(x&&x%old===0){r.distance=x/old*next;r.target_time_raw='';r.target_time_cs=null;r.target='';if(r.mode==='manual')r.sendoff_seconds=null;}}trainingRenderRows()}else trainingUpdateTotals();trainingRenderPB()}
function trainingFocusRows(applyDrills=false){let d=trainingDraft;if(!d)return;let idx=0,drills={
 'Gaya bebas':['Side kick dengan papan / bantuan','Catch-up drill dan renang utuh'],
 'Gaya dada':['Kick dada dengan alat bantu','Pull–kick–glide dengan ritme nyaman'],
 'Gaya punggung':['Kick punggung dengan posisi stabil','Single-arm backstroke dan koordinasi'],
 'Gaya kupu-kupu':['Pengenalan gerak gelombang dengan kontrol','Single-arm butterfly dengan bantuan bila diperlukan']
 };for(let r of d.sets)if(r.stage==='main'&&!['Di darat','Adaptasi / teknik dasar'].includes(r.stroke)){r.stroke=d.main_stroke;if(applyDrills&&r.zone==='TEK'&&drills[d.main_stroke]&&r.distance){r.activity=drills[d.main_stroke][idx++%2];r.cue='Pertahankan kontrol dan kualitas teknik; umpan balik pelatih.';}r.target_time_raw='';r.target_time_cs=null;r.target='';if(r.mode==='manual')r.sendoff_seconds=null;}}
function trainingApplyFocus(){if(!trainingDraft||!confirm('Terapkan pilihan gaya ke set utama dan ganti contoh drill teknis sesuai gaya? Target waktu lama akan dikosongkan.'))return;trainingFocusRows(true);let status=$('dialog')?.querySelector?.('[name=status]');if(status)status.value='draft';trainingRenderRows()}
function trainingPBHTML(){let d=trainingDraft;if(!d||d.level==='beginner')return '';let items=d.pb_records||[];return '<section class="training-pb"><div class="cardhead"><div><h3>Personal Best (PB) / catatan waktu</h3><p class="muted">Masukkan PB kelompok atau atlet sebagai referensi matematis; tidak menetapkan zona intensitas atau target individual otomatis. Kolam 12 m adalah catatan latihan, bukan standar lomba.</p></div><button type="button" class="small primary" onclick="trainingAddPB()">+ PB</button></div>'+
 (items.length?items.map((p,i)=>'<div class="tr-pb-row">'+field('Gaya','<select onchange="trainingPBChange('+i+',\'stroke\',this.value)">'+trainingOptions(Object.fromEntries(TRAINING_MAIN_STROKES.slice(1).map(k=>[k,k])),p.stroke)+'</select>')+field('Jarak (m)','<input type="number" min="1" max="1500" value="'+esc(p.distance)+'" oninput="trainingPBChange('+i+',\'distance\',this.value)">')+field('Kolam PB','<select onchange="trainingPBChange('+i+',\'course\',this.value)">'+[12,25,50].map(n=>'<option value="'+n+'" '+(Number(p.course)===n?'selected':'')+'>'+n+' m</option>').join('')+'</select>')+field('Waktu terbaik','<input placeholder="01:30.00" value="'+esc(p.time_raw??'')+'" oninput="trainingPBChange('+i+',\'time_raw\',this.value)">')+'<button type="button" class="small danger" onclick="trainingRemovePB('+i+')">Hapus</button><div class="tr-pb-summary" id="trPBRef'+i+'">'+trainingPBRefText(p,d.pool_length)+'</div></div>').join(''):'<p class="muted">Belum ada catatan PB. Tambah jika digunakan sebagai referensi.</p>')+'</section>'}
function trainingAddPB(){let d=trainingDraft;if(!d||d.level==='beginner'||d.pb_records.length>=20)return toast('Maksimal 20 PB.',true);d.pb_records.push({stroke:d.main_stroke==='Campuran'?'Gaya bebas':d.main_stroke,distance:d.pool_length===12?48:100,course:d.pool_length||25,time_raw:''});trainingRenderPB()}
function trainingRemovePB(i){trainingDraft?.pb_records.splice(i,1);trainingRenderPB()}
function trainingPBChange(i,k,v){let p=trainingDraft?.pb_records[i];if(!p||!['stroke','distance','course','time_raw'].includes(k))return;p[k]=v;let e=$('trPBRef'+i);if(e)e.innerHTML=trainingPBRefText(p,trainingDraft.pool_length);trainingUpdateTotals()}
function trainingRenderPB(){let el=$('trPB');if(el)el.innerHTML=trainingPBHTML();trainingUpdateTotals()}
function cleanTrainingPB(d){if(d.level==='beginner')return [];return (d.pb_records||[]).map(p=>({stroke:p.stroke,distance:trainingNum(p.distance),course:Number(p.course),time_cs:parseSwimTime(p.time_raw??(p.time_cs?formatSwimTime(p.time_cs):''))}))}
function validateTrainingPB(a,level){if(!Array.isArray(a)||a.length>20||(level==='beginner'&&a.length))throw Error('Daftar PB tidak valid.');let seen=new Set();for(let p of a){if(!p||!TRAINING_MAIN_STROKES.slice(1).includes(p.stroke)||![12,25,50].includes(p.course)||!Number.isInteger(p.distance)||p.distance<1||p.distance>1500||(p.course===12?p.distance%12!==0:p.distance%25!==0)||!Number.isInteger(p.time_cs)||p.time_cs<=0||p.time_cs>360000)throw Error('PB harus memiliki gaya, jarak valid, kolam dan waktu. Kolam 12 m: kelipatan 12; kolam 25/50 m: kelipatan 25.');let k=[p.stroke,p.course,p.distance].join('|');if(seen.has(k))throw Error('PB gaya, jarak, dan kolam yang sama hanya boleh satu.');seen.add(k)}}
function trainingPBValue(p){try{let t=parseSwimTime(p.time_raw??(p.time_cs?formatSwimTime(p.time_cs):''));let d=trainingNum(p.distance);return t&&d?{time:t,distance:d}:null}catch{return null}}
function trainingPace(p,distance){let x=trainingPBValue(p);return x&&distance>0?Math.round(x.time*distance/x.distance):null}
function trainingPBRefText(p,pool){let v=trainingPBValue(p);if(!v)return 'Isi waktu dan jarak untuk melihat referensi.';if(Number(p.course)!==Number(pool)||!pool)return 'Kolam berbeda — referensi tidak dikonversi.';return 'Rata-rata PB per '+pool+' m: <b>'+esc(formatSwimTime(trainingPace(p,pool)))+'</b> · bukan split aktual atau target latihan.'}
function trainingPBPrint(p){if(!p.pb_records?.length)return '';return '<div class="training-pb-print"><h3>Referensi PB (Personal Best)</h3><div class="tr-pb-print-grid">'+p.pb_records.map(x=>'<div><b>'+esc(x.stroke)+' '+x.distance+' m</b><small>Kolam '+x.course+' m · '+formatSwimTime(x.time_cs)+'</small><small>'+trainingPBRefText(x,p.pool_length)+'</small></div>').join('')+'</div></div>'}
function trainingTargetCS(r){try{return parseSwimTime(r.target_time_raw??(r.target_time_cs?formatSwimTime(r.target_time_cs):''))}catch{return null}}
function trainingTimingLabel(r){let m=r.mode||'text',t=trainingTargetCS(r),rest=trainingNum(r.rest_seconds),send=trainingNum(r.sendoff_seconds);if(m==='rest')return rest?'Rest '+rest+' detik (sesudah sentuh)':'Rest belum ditentukan';if(m==='sendoff')return t&&rest?'Send-off @ '+formatSwimTime(t+rest*100)+' (target '+formatSwimTime(t)+' + rest '+rest+' dtk)':'Send-off: isi target & rest';if(m==='manual')return send?'Send-off @ '+formatSwimTime(send*100)+(t?' · rest estimasi '+((send*100-t)/100).toFixed(2)+' dtk':''):'Send-off belum ditentukan';return m==='ready'?'Jeda sesuai kesiapan':r.interval||'Jeda belum ditentukan'}
function trainingHasInterval(r){let m=r.mode||'text';return m==='rest'?!!trainingNum(r.rest_seconds):m==='sendoff'?!!(trainingNum(r.rest_seconds)&&trainingTargetCS(r)):m==='manual'?!!(trainingNum(r.sendoff_seconds)&&trainingTargetCS(r)&&trainingNum(r.sendoff_seconds)*100>trainingTargetCS(r)):m==='text'?!!r.interval?.trim():false}
function validateTrainingTiming(r,status){let m=r.mode||'text',pattern=r.pattern||'technique';if(!TRAINING_INTERVALS[m]||!TRAINING_PATTERNS[pattern])throw Error('Metode latihan atau interval tidak valid.');for(let [k,max] of [['target_time_cs',360000],['rest_seconds',1800],['sendoff_seconds',3600]])if(r[k]!=null&&(!Number.isInteger(r[k])||r[k]<1||r[k]>max))throw Error('Nilai waktu interval tidak valid.');let target=trainingTargetCS(r),send=trainingNum(r.sendoff_seconds);if(m==='manual'&&target&&send&&send*100<=target)throw Error('Send-off harus lebih panjang dari target renang agar tersedia waktu istirahat.');if(m==='sendoff'&&target&&trainingNum(r.rest_seconds)&&target+trainingNum(r.rest_seconds)*100>360000)throw Error('Send-off maksimal 60 menit.');if(status==='ready'&&['rest','sendoff','manual'].includes(m)&&!trainingHasInterval(r))throw Error('Lengkapi target / rest / send-off yang dipilih.')}
function trainingPreview(r,d){let lines=[esc(TRAINING_METHODS[r.pattern]||''),esc(trainingIntensityText(r)),'<b>'+esc(trainingTimingLabel(r))+'</b>'];let distance=trainingNum(r.distance);if(d.level!=='beginner'&&r.stage==='main'&&distance&&d.pool_length){let matches=(d.pb_records||[]).filter(p=>p.stroke===r.stroke&&Number(p.course)===Number(d.pool_length)&&trainingPBValue(p));if(matches.length)lines.push('Referensi rata-rata PB, bukan target: '+matches.map(p=>esc(p.distance+' m → '+formatSwimTime(trainingPace(p,distance))+' / '+distance+' m')).join(' · '));}if(distance&&d.pool_length&&distance%d.pool_length!==0)lines.push('Jarak bukan kelipatan kolam; tandai area drill atau tinjau jarak.');if(trainingNum(r.minutes)&&trainingKnownSeconds(r)>Number(r.minutes)*60)lines.push('Alokasi waktu perlu ditinjau: target dan jeda yang diketahui melebihi durasi.');if(TRAINING_HIGH.includes(r.zone)&&!trainingHasInterval(r))lines.push('Draf set khusus: pelatih menentukan target dan pemulihan setelah penilaian.');return lines.filter(Boolean).join(' <span aria-hidden="true">·</span> ')}
function trainingMethodLegend(){return '<div class="card"><h2>Metode dan interval latihan</h2><div class="zone-legend">'+Object.entries(TRAINING_METHODS).map(([k,v])=>'<div><strong>'+esc(TRAINING_PATTERNS[k])+'</strong><small>'+esc(v)+'</small></div>').join('')+'<div><strong>Send-off</strong><small>Waktu mulai ke mulai; target renang + rest.</small></div><div><strong>Rest interval</strong><small>Jeda tetap dihitung setelah menyentuh dinding.</small></div></div><div class="training-refs"><a href="https://www.usms.org/workout-library/glossary-of-swimming-terms" target="_blank" rel="noopener noreferrer">USMS · Glosarium latihan</a><a href="https://www.usms.org/fitness-and-training/articles-and-videos/articles/how-to-maximize-your-time-on-the-wall" target="_blank" rel="noopener noreferrer">USMS · Send-off dan rest interval</a></div></div>'}

function trainingPBSetPrint(r,p){let d=trainingNum(r.distance);if(!d||r.stage!=='main'||!p.pool_length)return '';let values=(p.pb_records||[]).filter(x=>x.stroke===r.stroke&&Number(x.course)===Number(p.pool_length)&&trainingPBValue(x));return values.length?'<small>Ref. rata-rata PB: '+values.map(x=>esc(x.distance+'m → '+formatSwimTime(trainingPace(x,d)))).join('; ')+' / '+d+'m</small>':''}

/* V2.9: generator worksheet, explicit coach review, compact three-stage preview. */
const TR_GENERATOR_DURATIONS=[30,45,60,75,90];
const TR_GENERATOR_VARIATIONS={balanced:'Variasi seimbang',kick:'Fokus gerakan kaki',pull:'Fokus gerakan tangan',coordination:'Fokus koordinasi'};
const TR_GENERATOR_DRILLS={
 'Gaya dada':{kick:['Kick dada dengan papan / bantuan','Orientasi telapak kaki gaya dada'],pull:['Tarikan tangan dada dengan kontrol','Tarikan dada dan pemulihan tangan'],coordination:['Koordinasi pull–kick–glide dengan ritme nyaman','Renang dada utuh dengan umpan balik']},
 'Gaya bebas':{kick:['Side kick dengan alat bantu','Kick bebas dengan posisi tubuh stabil'],pull:['Single-arm freestyle','Catch-up drill dengan kontrol'],coordination:['Renang bebas utuh dan koordinasi napas','Drill rotasi tubuh dan renang utuh']},
 'Gaya punggung':{kick:['Kick punggung dengan dukungan bila perlu','Kick punggung dengan posisi stabil'],pull:['Single-arm backstroke','Gerakan tangan punggung bergantian'],coordination:['Koordinasi renang punggung','Rotasi tubuh dalam renang punggung']},
 'Gaya kupu-kupu':{kick:['Gerak gelombang tubuh dengan kontrol','Kick kupu-kupu dengan bantuan bila perlu'],pull:['Single-arm butterfly dengan kontrol','Pengenalan gerakan tangan kupu-kupu'],coordination:['Koordinasi kupu-kupu secara bertahap','Pola gerak kupu-kupu dengan umpan balik']},
 'Campuran':{kick:['Variasi gerakan kaki gaya yang dikuasai','Kick dengan posisi tubuh stabil'],pull:['Drill tangan gaya pilihan','Variasi tarikan tangan dengan kontrol'],coordination:['Drill ke renang utuh','Koordinasi gaya yang dikuasai']}
};
function trainingGeneratorZones(level,phase){
 let z=trainingZonesFor(level,'main');if(phase==='recovery'||phase==='taper'||phase==='skill')z=z.filter(k=>['TEK','REC','A1'].includes(k));return z;
}
function trainingGeneratorZoneOptions(level,phase,chosen){return trainingOptions(Object.fromEntries(trainingGeneratorZones(level,phase).map(k=>[k,k+' · '+TRAINING_ZONES[k].name])),chosen)}
function trainingGeneratorDefault(level,phase){let z=trainingGeneratorZones(level,phase);let preferred={general:'A1',specific:'A2',race:'TEK',taper:'REC',recovery:'REC',skill:'TEK'}[phase];return z.includes(preferred)?preferred:z.includes('TEK')?'TEK':z[0]}
function trainingAllocMinutes(total,rows){
 let groups=Object.keys(TRAINING_STAGES).map(s=>rows.filter(r=>r.stage===s));
 let w=Math.round(total*.2),c=Math.round(total*.2),alloc=[w,total-w-c,c];
 groups.forEach((group,i)=>{let base=Math.floor(alloc[i]/group.length),remainder=alloc[i]%group.length;group.forEach((r,j)=>r.minutes=base+(j<remainder?1:0))});
}
function trainingGeneratePlan(input){
 let {level,phase,energy,stroke,variation,duration,pool}=input;
 if(!TRAINING_LEVELS[level]||!TRAINING_PHASES[phase]||!trainingGeneratorZones(level,phase).includes(energy)||!TRAINING_MAIN_STROKES.includes(stroke)||!TR_GENERATOR_VARIATIONS[variation]||!TR_GENERATOR_DURATIONS.includes(duration)||![0,12,25,50].includes(pool))throw Error('Lengkapi parameter generator yang valid.');
 if(!pool&&level!=='beginner')throw Error('Pilih panjang kolam 12, 25, atau 50 meter untuk Lanjutan dan Prestasi.');
 let beginner=level==='beginner',light=['recovery','taper'].includes(phase), high=TRAINING_HIGH.includes(energy),d=pool||12,steps=TR_GENERATOR_DRILLS[stroke],order=variation==='balanced'?['kick','pull','coordination']:variation==='coordination'?['coordination','kick','coordination']:[variation,variation,'coordination'];
 let rows=[];
 function add(stage,activity,st,zone,reps,distance,cue,pattern='technique',mode='ready',rest=null){
  let r=rowT(stage,activity,st,zone,reps,distance,null,'',cue,'');r.pattern=pattern;r.mode=mode;r.rest_seconds=rest;rows.push(r);return r
 }
 if(beginner){
  add('warmup','Orientasi, aturan keselamatan, dan gerak ringan','Adaptasi / teknik dasar','TEK',null,null,'Kenali area aman; pendampingan pelatih.');
  add('warmup','Adaptasi air dan keseimbangan','Adaptasi / teknik dasar','TEK',null,null,'Gerak nyaman tanpa memaksa.');
  for(let i=0;i<3;i++){let cat=order[i],name=steps[cat][i===1&&order[0]===order[1]?1:0];add('main',name,stroke,'TEK',2,5,'Area dangkal yang aman; bantuan sesuai kesiapan; kualitas gerak.')}
  if(energy==='REC'||energy==='A1')add('main','Aktivitas ringan pilihan sesuai keterampilan','Campuran',energy,null,null,'Hanya bila sudah nyaman dan siap; pengawasan langsung.','easy');
  add('cooldown','Gerak santai dan refleksi keterampilan','Campuran','REC',null,null,'Tinjau capaian dan kenyamanan.','easy');
 }else{
  add('warmup','Easy swim dan mobilisasi teknik','Campuran','A1',2,d,'Mulai nyaman dan cek kesiapan.','easy','rest',30);
  add('warmup','Drill posisi tubuh dan keseimbangan','Campuran','TEK',2,d,'Kontrol posisi tubuh.','technique','rest',30);
  for(let i=0;i<2;i++){let cat=order[i],name=steps[cat][i===1&&order[0]===order[1]?1:0];add('main',name,stroke,'TEK',light?2:3,d,'Satu cue setiap repetisi; umpan balik pelatih.','technique','rest',30)}
  if(high){
   add('main','Drill ke renang utuh sebagai persiapan teknik',stroke,'TEK',2,d,'Evaluasi kesiapan dan kualitas gerak.','technique','rest',30);
   add('main','Rencana blok '+TRAINING_ZONES[energy].name+' — tinjau pelatih',stroke,energy,null,null,'Cadangan zona khusus; pelatih mengisi repetisi, jarak, target dan pemulihan sesuai evaluasi.',energy==='RP'?'race':'even','rest',null);
  }else{
   let zone=energy==='TEK'?'TEK':energy;
   add('main',energy==='TEK'?steps.coordination[0]:energy==='REC'?'Renang santai pilihan':'Renang ritme terkendali',stroke,zone,light?2:energy==='A2'?4:3,d,phase==='specific'&&energy==='A2'?'Ritme naik ringan dan tetap nyaman, tanpa mengejar kecepatan maksimal.':'Pertahankan kontrol teknik dan kenyamanan.',energy==='TEK'?'technique':energy==='REC'||energy==='A1'?'easy':phase==='specific'?'build':'even','rest',30);
  }
  add('cooldown','Easy swim / pemulihan','Campuran','REC',2,d,'Ritme nyaman sampai selesai.','easy','rest',30);
  add('cooldown','Evaluasi teknik dan respons latihan','Di darat','REC',null,null,'Catat respons dan tindak lanjut.','easy');
 }
 trainingAllocMinutes(duration,rows);
 let meta={duration,energy,variation},vol=input.volume||{target:0,reviewed:0,special:0};
 trainingBudgetValid(vol,level,pool,energy);
 if(vol.target){meta.volume_target_m=vol.target;meta.volume_reviewed_m=vol.reviewed;meta.volume_special_m=vol.special||0;trainingAllocateBudget(rows,meta,pool,level,energy)}
 else if(level!=='beginner'){
  // A period without a coach-reviewed volume is a calendar scaffold, not a prescribed workout.
  for(let r of rows){if(r.stroke!=='Di darat'){r.reps=null;r.distance=null;r.rest_seconds=null;r.mode='ready';r.cue=(r.cue+' Volume dan interval perlu ditetapkan pelatih.').slice(0,300)}}
 }
 let n=TRAINING_ZONES[energy].name,g=stroke==='Campuran'?'gaya campuran':stroke.toLowerCase();
 return {title:(TRAINING_LEVELS[level]+' · '+n+' · '+g).slice(0,120),focus:(g+' · '+energy+' · '+TR_GENERATOR_VARIATIONS[variation]).slice(0,120),goal:'Mengembangkan '+n.toLowerCase()+' melalui '+g+' pada fase '+TRAINING_PHASES[phase].toLowerCase()+'. Utamakan penguasaan teknik, kesiapan dan pemulihan.'+(high?' Blok khusus hanya digunakan setelah evaluasi dan penetapan dosis oleh pelatih.':''),sets:rows,meta};
}
function trainingGeneratorMetaValid(meta,level,phase,pool){if(!meta||typeof meta!=='object'||Array.isArray(meta))throw Error('Data generator tidak valid.');if(!Object.keys(meta).length)return;let keys=Object.keys(meta),allowed=['duration','energy','variation','volume_target_m','volume_reviewed_m','volume_special_m'];if(!TR_GENERATOR_DURATIONS.includes(meta.duration)||!trainingGeneratorZones(level,phase).includes(meta.energy)||!TR_GENERATOR_VARIATIONS[meta.variation]||![3,6].includes(keys.length)||keys.some(k=>!allowed.includes(k)))throw Error('Parameter generator tidak valid.');if(keys.length===6){if(!Number.isInteger(meta.volume_target_m)||meta.volume_target_m<=0||!Number.isInteger(meta.volume_reviewed_m)||!Number.isInteger(meta.volume_special_m))throw Error('Volume generator tidak valid.');trainingBudgetValid({target:meta.volume_target_m,reviewed:meta.volume_reviewed_m,special:meta.volume_special_m},level,pool,meta.energy)}}
function trainingGeneratorConfigChanged(){let d=trainingDraft;if(!d)return;let oldPhase=d.phase;d.pool_length=Number($('trPool').value);d.main_stroke=$('trMainStroke').value;d.phase=$('trPhase').value;let e=$('trEnergy'),old=e.value,z=trainingGeneratorZones(d.level,d.phase);e.innerHTML=trainingGeneratorZoneOptions(d.level,d.phase,oldPhase===d.phase&&z.includes(old)?old:trainingGeneratorDefault(d.level,d.phase));trSmartRenderIfChanged('tr');d.configDirty=!!d.sets.length;trainingSetDraftStatus();trainingRefreshBudgetHint();trainingRenderPB();trainingUpdateTotals()}
function trainingSetDraftStatus(){let sel=$('dialog')?.querySelector?.('[name=status]');if(sel)sel.value='draft'}
function trainingGeneratorLevelChanged(v){let d=trainingDraft;if(!d||!TRAINING_LEVELS[v]||v===d.level)return;if(d.sets.length&&!confirm('Ubah tingkat dan buat ulang rancangan latihan?')){$('trLevel').value=d.level;return}d.level=v;d.sets=[];d.generator_meta={};d.configDirty=false;let budget=$('trBudget');if(budget)budget.innerHTML=trainingBudgetFields(d);if(v==='beginner')d.pb_records=[];$('trPlan').innerHTML=trainingPlanOptions(d.branch_id,v,'');$('trPhase').value=v==='beginner'?'skill':'general';$('trEnergy').innerHTML=trainingGeneratorZoneOptions(v,$('trPhase').value,trainingGeneratorDefault(v,$('trPhase').value));$('trTemplate').innerHTML=trainingTemplateOptions(v,trainingDefaultTemplate(v));trainingGeneratorConfigChanged();trainingRenderRows()}
function trainingGenerateFromForm(force=false){let d=trainingDraft;if(!d)return;if(d.sets.length&&!force&&!confirm('Buat ulang program dari parameter ini? Rincian yang sudah diedit akan diganti.'))return;try{
 let p={level:d.level,pool:Number($('trPool').value),phase:$('trPhase').value,energy:$('trEnergy').value,stroke:$('trMainStroke').value,variation:$('trVariation').value,duration:Number($('trDuration').value),volume:d.level==='beginner'?{target:0,reviewed:0,special:0}:{target:Number($('trVolumeTarget')?.value||0),reviewed:Number($('trVolumeReviewed')?.value||0),special:TRAINING_HIGH.includes($('trEnergy').value)?Number($('trVolumeSpecial')?.value||0):0}};
 let scope=trSmartScope('tr'),reason='',manual=$('trAutoManual')?.checked;
 if(d.level!=='beginner'&&!manual){let picked=trSmartPick(scope,trSmartLoad(scope),p.phase,p.energy,$('trDate').value,db,0,d.id||'');p.volume=picked.volume;reason=picked.reason;}
 if(d.level!=='beginner'&&manual)reason='Acuan manual untuk sesi ini, ditinjau pelatih.';
 validateTrainingPB(cleanTrainingPB(d),d.level);let smart=trSmartSafeGenerate(p),data=smart.gen;
 if(smart.reason)reason=smart.reason;d.smartReason=reason;
 let note=$('dialog').querySelector('[name=notes]');if(note){let keep=note.value.split('\n').filter(x=>!x.startsWith('Sumber V2.15: ')&&!x.startsWith('Spesialisasi: ')&&!x.startsWith('Batas sesi V2.16: ')&&!x.startsWith('V2.16: ')).join('\n').trim();note.value=(('Spesialisasi: '+TR_SMART_EVENTS[scope.event]+'.\n'+(reason?'Sumber V2.15: '+reason+'\n':'')+keep).trim()).slice(0,1500)}
 d.pool_length=p.pool;d.phase=p.phase;d.main_stroke=p.stroke;d.title=data.title;d.goal=data.goal;d.focus=data.focus;d.generator_meta=data.meta;d.sets=data.sets;d.configDirty=false;
 $('trTitle').value=data.title;$('trGoal').value=data.goal;$('trFocus').value=data.focus;trainingSetDraftStatus();
 let detail=$('trDetail');if(detail)detail.open=false;
 trainingRenderRows();trainingRefreshBudgetHint();$('trPreview')?.scrollIntoView?.({behavior:'smooth',block:'start'});toast('Rancangan latihan dibuat. Periksa ringkasan sebelum menyimpan.');
 }catch(e){fail(e)}}
function trainingGeneratorManualTemplate(){if(trainingApplyTemplate()&&trainingDraft){trainingDraft.configDirty=false;trainingDraft.generator_meta={};trainingSetDraftStatus();trainingUpdateTotals()}}
function trainingCompactPlan(d){
 if(!d?.sets?.length)return '<div class="tr-empty"><h3>Rancangan belum dibuat</h3><p>Pilih parameter kelas, panjang kolam dan fokus, kemudian klik Generate Program.</p></div>';
 let t=trainingTotals(d.sets),pending=trainingNeedsVolume(d);
 return trainingQuickWorkoutHeader(d)+'<div class="tr-sheet">'+Object.entries(TRAINING_STAGES).map(([stage,label])=>{
 let rows=d.sets.filter(r=>r.stage===stage),stat=t.stage[stage];
 return '<section class="tr-sheet-stage stage-'+stage+'"><header><h3>'+esc(label)+'</h3><span>'+(pending?'Volume belum ditetapkan':trainingFormatM(stat.meters))+' · '+stat.minutes+' menit</span></header><div class="tr-sheet-table"><table><thead><tr><th>Latihan / fokus</th><th>Dosis</th><th>Zona / intensitas</th><th>Metode & interval</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td><strong>'+(stage==='main'?'Set '+(i+1)+' · ':'')+esc(r.activity||'Belum diberi nama')+'</strong><small>'+esc(r.stroke||'—')+'</small></td><td><b>'+(pending&&r.stroke!=='Di darat'&&!trainingSetDistance(r)?'Tinjau dosis':trainingDose(r))+'</b>'+(trainingSetDistance(r)?'<small>'+trainingFormatM(trainingSetDistance(r))+'</small>':'')+'</td><td>'+trainingZoneChip(r.zone)+trainingIntensityHTML(r)+'</td><td>'+esc(TRAINING_PATTERNS[r.pattern]||'—')+'<small>'+esc(trainingTimingLabel(r))+'</small>'+(trainingTargetCS(r)?'<small>Target '+formatSwimTime(trainingTargetCS(r))+'</small>':'')+(r.target?'<small>'+esc(r.target)+'</small>':'')+(TRAINING_HIGH.includes(r.zone)&&!trainingHasInterval(r)?'<small class="tr-review">Tinjau target dan jeda</small>':'')+trainingPBSetPrint(r,{pb_records:d.pb_records,pool_length:d.pool_length})+'</td></tr>').join('')+'</tbody></table></div></section>'}).join('')+'</div>'
}

/* V2.10: coach-entered volume budget, separate intensity monitoring.
   Budget is a worksheet, not a recommendation or automatic progression. */
const TR_INTENSITY={
 TEK:['Kualitas teknik','Amati posisi, koordinasi dan efisiensi gerak.'],
 REC:['Pemulihan / sangat ringan','Gerak nyaman; evaluasi respons dan kesiapan.'],
 A1:['Aerobik ringan','Ritme nyaman, teknik tetap terjaga.'],
 A2:['Aerobik stabil','Ritme terkendali; pantau konsistensi teknik dan respons.'],
 A3:['Aerobik pengembangan','Beban aerobik lebih tinggi; gunakan evaluasi pelatih.'],
 AT:['Ambang laktat / threshold','Target berdasarkan evaluasi pace/ambang individu, bukan PB saja.'],
 VO2:['Daya aerobik tinggi','Penilaian dan pemulihan ditetapkan pelatih.'],
 AN:['Kerja anaerobik glikolitik','Kategori perencanaan; dosis khusus perlu evaluasi.'],
 SP:['Kecepatan / ATP-PC','Kategori perencanaan; mutu gerak dan pemulihan perlu evaluasi.'],
 RP:['Ritme nomor lomba','Target ritme spesifik nomor; kontribusi energi bergantung nomor.']
};
function trainingRPE(v){if(v===''||v===null||v===undefined)return null;let n=Number(v);return Number.isFinite(n)&&n>=0&&n<=10&&Math.round(n*10)===n*10?n:NaN}
function trainingIntensityText(r){let info=TR_INTENSITY[r.zone]||['—',''];let bits=[info[0]];if(r.rpe_target!==null&&r.rpe_target!==undefined&&r.rpe_target!==''&&!Number.isNaN(trainingRPE(r.rpe_target)))bits.push('RPE target '+r.rpe_target+'/10');if(r.rpe_actual!==null&&r.rpe_actual!==undefined&&r.rpe_actual!==''&&!Number.isNaN(trainingRPE(r.rpe_actual)))bits.push('RPE tercatat '+r.rpe_actual+'/10');if(trainingNum(r.hr_observed))bits.push('HR tercatat '+r.hr_observed+' bpm');return bits.join(' · ')}
function trainingIntensityHTML(r){let q=TR_INTENSITY[r.zone];return '<small class="tr-intensity">'+esc(trainingIntensityText(r))+'</small>'}
function trainingBudgetValues(meta){return {target:meta?.volume_target_m||0,reviewed:meta?.volume_reviewed_m||0,special:meta?.volume_special_m||0}}
function trainingBudgetValid(inputs,level,pool,energy){
 let target=inputs.target??0,reviewed=inputs.reviewed??0,special=inputs.special??0;
 if([target,reviewed,special].some(x=>!Number.isInteger(x)||x<0||x>30000))throw Error('Masukkan volume dalam meter (bilangan bulat).');
 if(!target){if(reviewed||special)throw Error('Isi volume rencana bersama volume pembanding dan cadangan zona khusus.');return;}
 if(level==='beginner')throw Error('Pemula menggunakan alokasi waktu dan teknik; tidak ada penskalaan target meter otomatis.');
 if(![12,25,50].includes(pool)||target%pool||special%pool)throw Error('Volume rencana dan cadangan harus kelipatan panjang kolam.');
 if(!reviewed||target>reviewed)throw Error('Volume rencana harus dalam batas volume sesi sebanding yang telah ditinjau pelatih. Generator tidak menaikkan beban melampaui pembanding.');
 if(TRAINING_HIGH.includes(energy)){if(!special||special>=target)throw Error('Isi cadangan meter untuk blok zona khusus yang akan dirinci sendiri oleh pelatih.');}
 else if(special)throw Error('Cadangan zona khusus hanya digunakan bila fokus zona khusus dipilih.');
}
function trainingAllocateBudget(rows,meta,pool,level,energy){
 let {target,reviewed,special}=trainingBudgetValues(meta);trainingBudgetValid({target,reviewed,special},level,pool,energy);if(!target)return;
 let eligible=rows.filter(r=>!TRAINING_HIGH.includes(r.zone)&&trainingSetDistance(r)&&r.stroke!=='Di darat'),laps=(target-special)/pool;
 if(!eligible.length||laps<eligible.length)throw Error('Volume terukur terlalu kecil untuk seluruh baris latihan. Tinjau kembali parameter.');
 let weights=eligible.map(r=>trainingSetDistance(r)/pool),w=weights.reduce((a,b)=>a+b,0),left=laps-eligible.length;
 let allocations=weights.map((x,i)=>({i,n:1+Math.floor(left*x/w),fraction:left*x/w-Math.floor(left*x/w)}));
 let rem=laps-allocations.reduce((a,b)=>a+b.n,0);let ordered=[...allocations].sort((a,b)=>b.fraction-a.fraction||a.i-b.i);
 for(let i=0;i<rem;i++)ordered[i].n++;
 if(allocations.some(x=>x.n>100))throw Error('Volume melebihi kapasitas pembagian otomatis. Rincikan manual bersama pelatih.');
 eligible.forEach((r,i)=>{let n=allocations[i].n,group=r.zone==='TEK'?1:(n%4===0&&r.stage==='main'?4:n%2===0?2:1);r.reps=n/group;r.distance=pool*group;});
}
function trainingBudgetFields(d){
 let m=trainingBudgetValues(d.generator_meta),cap=typeof trQuickCeilingFromNotes==='function'?trQuickCeilingFromNotes(d.notes):0,disabled=d.level==='beginner';if(!m.target&&cap)m={target:cap,reviewed:cap,special:0};
 if(disabled)return '<div class="tr-volume-box"><b>Volume pemula</b><p>Fokus alokasi waktu, adaptasi dan jarak pendek yang sesuai kesiapan; volume terukur tetap dihitung otomatis.</p></div>';
 return '<details class="tr-volume-box" '+(m.target?'open':'')+'><summary>Volume sesi / ubah rincian anggaran</summary><label class="tr-smart-check"><input id="trAutoManual" type="checkbox" '+(m.target?'checked':'')+' onchange="trainingBudgetChanged()"> Gunakan acuan manual sesi ini (bukan acuan fase tersimpan)</label><p>Sesuaikan anggaran yang ditinjau. Untuk zona khusus, tetapkan cadangan dan isi dosis blok secara manual.</p><div class="tr-volume-grid">'+
 field(d.level==='performance'?'Target volume prestasi (meter)':'Target volume (meter, opsional)','<input id="trVolumeTarget" type="number" min="0" step="1" max="30000" placeholder="Isi target yang ditinjau" value="'+(m.target||'')+'" oninput="trainingBudgetChanged()">')+
 field('Volume sesi pembanding (meter)','<input id="trVolumeReviewed" type="number" min="0" step="1" max="30000" placeholder="Catatan sesi sebanding" value="'+(m.reviewed||'')+'" oninput="trainingBudgetChanged()">')+
 '<div id="trSpecialWrap">'+field('Cadangan zona khusus (meter)','<input id="trVolumeSpecial" type="number" min="0" step="1" max="30000" placeholder="Dosis akan dirinci pelatih" value="'+(m.special||'')+'" oninput="trainingBudgetChanged()">')+'</div></div><small id="trBudgetHint"></small></details>';
}
function trainingBudgetChanged(){let d=trainingDraft;if(!d)return;d.configDirty=!!d.sets.length;trainingSetDraftStatus();trainingRefreshBudgetHint();trainingUpdateTotals()}
function trainingRefreshBudgetHint(){let h=$('trBudgetHint'),w=$('trSpecialWrap'),energy=$('trEnergy')?.value;if(w)w.hidden=!TRAINING_HIGH.includes(energy);if(!h)return;
 if(!$('trAutoManual')?.checked){h.textContent='Mode otomatis: volume menggunakan acuan fase apabila tersedia; jika tidak tersedia, sesi tetap draf.';return;}
 let target=Number($('trVolumeTarget')?.value||0),base=Number($('trVolumeReviewed')?.value||0),special=TRAINING_HIGH.includes(energy)?Number($('trVolumeSpecial')?.value||0):0;
 h.textContent=!target?(trainingDraft?.level==='performance'?'Isi target dan pembanding jika memakai mode manual; tanpa volume sesi tetap draf.':'Tanpa target: sesi tetap draf tanpa target meter.'):!base?'Isi volume sesi pembanding yang sudah ditinjau.':target>base?'Target lebih besar dari volume pembanding: generator tidak menaikkannya.':special?'Cadangan '+special+' m akan tetap belum dialokasikan hingga pelatih menetapkan repetisi/jarak blok khusus.':'Generator membagi anggaran meter ke latihan ringan/teknik yang ada; tinjau kembali alokasi waktu dan pemulihan.';
}
function trainingBudgetSummary(p){let t=trainingTotals(p.sets),m=trainingBudgetValues(p.generator_meta);if(!m.target)return trainingDurationEstimate(p);let high=Object.entries(t.zones).filter(([k])=>TRAINING_HIGH.includes(k)).reduce((a,[,v])=>a+v,0),delta=m.target-t.meters,unverified=p.sets.filter(r=>trainingSetDistance(r)&&!trainingTargetCS(r)).length,warnings=p.sets.filter(r=>trainingNum(r.minutes)&&trainingKnownSeconds(r)>Number(r.minutes)*60).length;return '<div class="tr-budget-result"><div><small>Target ditinjau pelatih</small><b>'+trainingFormatM(m.target)+'</b></div><div><small>Terhitung di tabel</small><b>'+trainingFormatM(t.meters)+'</b></div><div><small>'+(delta>=0?'Selisih target':'Melebihi target')+'</small><b>'+trainingFormatM(Math.abs(delta))+'</b></div>'+(m.special?'<div><small>Zona khusus: dirinci / cadangan</small><b>'+trainingFormatM(high)+' / '+trainingFormatM(m.special)+'</b></div>':'')+'<p>Target adalah anggaran rencana, bukan kewajiban untuk dituntaskan. Alokasi dan respons atlet tetap ditinjau pelatih.</p>'+(warnings?'<p class="tr-review">'+warnings+' baris: alokasi waktu lebih pendek dari target/jeda diketahui. Tinjau rincian.</p>':'')+(unverified?'<p class="notice warn"><b>Estimasi durasi belum lengkap.</b> '+unverified+' set belum memiliki target waktu per repetisi. Volume tetap terhitung; pada editor sesi, isi target waktu dan jeda berdasarkan penilaian pelatih sebelum mengesahkan program.</p>':'')+trainingDurationEstimate(p)+'</div>'}
function trainingZoneSummary(p){let t=trainingTotals(p.sets),keys=Object.keys(TRAINING_ZONES).filter(k=>p.sets.some(r=>r.zone===k));return '<div class="tr-zone-result"><h3>Distribusi volume dan intensitas</h3><div class="tr-zone-list">'+keys.map(k=>{let m=t.zones[k]||0,pct=t.meters?m/t.meters*100:0,pending=TRAINING_HIGH.includes(k)&&p.sets.some(r=>r.zone===k&&(!trainingSetDistance(r)||!trainingHasInterval(r)||!(r.target||trainingTargetCS(r))));return '<div class="tr-zone-item"><div>'+trainingZoneChip(k)+' <strong>'+esc(TR_INTENSITY[k][0])+'</strong></div><div><b>'+(pending&&!m?'Perlu tinjau':trainingFormatM(m))+'</b> <small>'+(pending&&!m?'Belum ditetapkan':pct.toFixed(1)+'%')+'</small></div><div class="tr-zone-track"><i class="zone-'+k+'" style="width:'+Math.min(100,pct)+'%"></i></div><small>'+esc(TR_INTENSITY[k][1])+'</small></div>'}).join('')+'</div><p class="subtle">Persentase dihitung dari jarak yang sudah dirinci, bukan dari waktu atau beban fisiologis aktual. Catat respons dengan RPE, HR jika tersedia, dan kualitas teknik.</p></div>'}
function trainingValidateIntensity(r){for(let k of ['rpe_target','rpe_actual'])if(r[k]!=null&&(typeof r[k]!=='number'||Number.isNaN(trainingRPE(r[k]))))throw Error('RPE harus dalam skala 0–10.');if(r.hr_observed!=null&&(!Number.isInteger(r.hr_observed)||r.hr_observed<1||r.hr_observed>300))throw Error('Masukkan HR terukur dalam bpm.')}
function trainingKnownSeconds(r){let reps=trainingNum(r.reps)||0,t=trainingTargetCS(r)||0,rest=trainingNum(r.rest_seconds)||0,send=trainingNum(r.sendoff_seconds)||0;if(!reps)return 0;return r.mode==='manual'&&send?(reps-1)*send+t/100:reps*t/100+(['rest','sendoff'].includes(r.mode)?(reps-1)*rest:0)}
function trainingValidateBudgetReady(a){let m=trainingBudgetValues(a.p_generator),t=trainingTotals(a.p_sets);if(m.target&&a.p_status==='ready'){let high=Object.entries(t.zones).filter(([k])=>TRAINING_HIGH.includes(k)).reduce((n,[,v])=>n+v,0);if(a.p_sets.some(r=>trainingNum(r.minutes)&&trainingKnownSeconds(r)>Number(r.minutes)*60))throw Error('Alokasi waktu lebih pendek dari target renang dan rest yang diketahui. Tinjau waktu atau dosis, jangan mempersingkat pemulihan secara otomatis.');if(t.meters>m.target||high>m.special)throw Error('Volume terukur melebihi anggaran yang telah ditinjau. Periksa rincian dan target.');}}

/* V2.15 — reusable coach-reviewed reference, scoped to class, course, duration and event.
   No adult-elite mileage or automatic load increase is used. Data generated remains draft.
   Reference profiles are browser-local; saved workouts and target metadata remain cloud records. */
const TR_SMART_EVENTS={mixed:'Umum / multi nomor',sprint:'Sprint (50–100 m)',middle:'Jarak menengah (200–400 m)',distance:'Jarak jauh (800–1500 m)'};
const TR_SMART_PHASES=['general','specific','race','taper','recovery','skill'];
let trSmartCache=new Map();
function trSmartEventFromNotes(notes){let hit=Object.keys(TR_SMART_EVENTS).find(k=>String(notes||'').includes('Spesialisasi: '+TR_SMART_EVENTS[k]+'.'));return hit||'mixed'}
function trSmartScope(prefix){
 let val=id=>$(id)?.value||'',single=prefix==='tr';
 return {branch_id:val(prefix+'Branch'),plan_id:val(prefix+'Plan')||null,level:val(prefix+'Level'),pool:Number(val(prefix+'Pool')),duration:Number(val(prefix+'Duration')),stroke:val(single?'trMainStroke':'tpStroke'),event:val(prefix+'Event')||'mixed'};
}
function trSmartScopeOK(s){return !!s?.branch_id&&['advanced','performance'].includes(s.level)&&[12,25,50].includes(s.pool)&&TR_GENERATOR_DURATIONS.includes(s.duration)&&TRAINING_MAIN_STROKES.includes(s.stroke)&&!!TR_SMART_EVENTS[s.event]}
function trSmartKey(s){let account=typeof session!=='undefined'&&session?.user?.id||'local';let project=typeof BASE!=='undefined'?BASE:'';return 'tsc_v215_volume:'+JSON.stringify([project,account,s.branch_id,s.plan_id||null,s.level,s.pool,s.duration,s.stroke,s.event])}
function trSmartBlank(){return {weekly:0,phases:Object.fromEntries(TR_SMART_PHASES.map(k=>[k,{target:0,reviewed:0,special:0}]))}}
function trSmartValidateProfile(p,s){
 if(!trSmartScopeOK(s)||!p||!p.phases||!Number.isInteger(p.weekly)||p.weekly<1||p.weekly>150000)throw Error('Isi batas volume mingguan yang sudah ditinjau pelatih.');
 let any=false;
 for(let phase of TR_SMART_PHASES){
  let a=p.phases[phase]||{},t=a.target||0,r=a.reviewed||0,h=a.special||0;
  if([t,r,h].some(n=>!Number.isInteger(n)||n<0||n>30000))throw Error('Isi acuan '+TRAINING_PHASES[phase]+' dengan meter bilangan bulat.');
  if(!t){if(r||h)throw Error('Isi target fase '+TRAINING_PHASES[phase]+' atau kosongkan ketiga kolomnya.');continue}
  any=true;
  if(!r||t>r||t>p.weekly)throw Error('Target '+TRAINING_PHASES[phase]+' tidak boleh melampaui pembanding atau batas mingguan yang ditinjau.');
  if(t%s.pool||h%s.pool||h>=t)throw Error('Target/cadangan '+TRAINING_PHASES[phase]+' harus kelipatan panjang kolam; cadangan lebih kecil dari target.');
  if(h&&!trainingGeneratorZones(s.level,phase).some(z=>TRAINING_HIGH.includes(z)))throw Error('Tidak ada zona khusus pada fase '+TRAINING_PHASES[phase]+'.');
 }
 if(!any)throw Error('Isi sekurangnya satu acuan fase yang telah ditinjau.');
 return p;
}
function trSmartLoad(s){
 if(!trSmartScopeOK(s))return null;
 let key=trSmartKey(s),p=trSmartCache.get(key)||null;
 try{let raw=localStorage.getItem(key);if(raw)p=JSON.parse(raw)}catch{}
 if(!p)return null;
 try{return trSmartValidateProfile(p,s)}catch{return null}
}
function trSmartSaveProfile(s,p){trSmartValidateProfile(p,s);let key=trSmartKey(s);trSmartCache.set(key,p);try{localStorage.setItem(key,JSON.stringify(p));return true}catch{return false}}
function trSmartEditor(prefix){
 let s=trSmartScope(prefix);
 if(!trSmartScopeOK(s))return s.level==='beginner'?'<div class="tr-smart-caption">Pemula: susunan teknik dan waktu, tanpa peningkatan jarak otomatis.</div>':'<div class="tr-smart-caption">Pilih cabang, tingkat dan kolam untuk menggunakan acuan fase.</div>';
 let old=trSmartLoad(s),p=old||trSmartBlank();
 let inpSmart=(phase,k,v,label)=>'<input aria-label="'+esc(label+' '+TRAINING_PHASES[phase])+'" id="'+prefix+'Ref_'+phase+'_'+k+'" type="number" min="0" max="30000" step="1" value="'+(v||'')+'" placeholder="—">';
 return '<section class="tr-smart-box"><div class="tr-smart-heading"><div><h3>Acuan volume otomatis</h3><small>'+esc(s.plan_id?pname(s.plan_id):'Semua kelompok pada tingkat ini')+' · '+s.pool+' m · '+s.duration+' menit · '+esc(TR_SMART_EVENTS[s.event])+'</small></div><span class="pill '+(old?'':'amber')+'">'+(old?'Acuan tersedia':'Belum ada acuan')+'</span></div>'+
 '<p>'+(old?'Generator memakai acuan tersimpan sesuai fase. Anda tidak perlu memasukkan meter tiap sesi.':'Tetapkan acuan sekali atau ambil data dari sesi siap sebelumnya. Tanpa acuan, kalender tetap berupa draf tanpa target meter.')+'</p>'+
 '<details '+(old?'':'open')+'><summary>Atur acuan fase / ambil dari riwayat</summary><p>Isi target tiap fase sesuai rencana pelatih, maksimum volume pembanding sesi sebanding, serta batas mingguan yang sudah ditinjau. Kolom cadangan hanya untuk blok khusus yang masih perlu dirinci; tidak ada angka standar elite yang diisikan otomatis.</p>'+
 '<div class="tr-smart-table"><table><thead><tr><th>Fase</th><th>Target (m)</th><th>Pembanding (m)</th><th>Cadangan khusus (m)</th></tr></thead><tbody>'+TR_SMART_PHASES.map(k=>{let a=p.phases[k];return '<tr><th>'+esc(TRAINING_PHASES[k])+'</th><td>'+inpSmart(k,'target',a.target,'Target')+'</td><td>'+inpSmart(k,'reviewed',a.reviewed,'Pembanding')+'</td><td>'+(trainingGeneratorZones(s.level,k).some(z=>TRAINING_HIGH.includes(z))?inpSmart(k,'special',a.special,'Cadangan khusus'):'—')+'</td></tr>'}).join('')+'</tbody></table></div>'+
 field('Batas volume mingguan yang ditinjau (meter)','<input aria-label="Batas volume mingguan yang ditinjau" type="number" id="'+prefix+'RefWeekly" min="1" max="150000" value="'+(p.weekly||'')+'" placeholder="Isi acuan mingguan kelompok">')+
 '<label class="tr-smart-check"><input type="checkbox" id="'+prefix+'RefConfirm"> Pelatih telah meninjau kesesuaian acuan terhadap kelompok, kesiapan, pemulihan dan frekuensi latihan.</label><div class="actions"><button type="button" class="small" onclick="trSmartPrefill(\''+prefix+'\')">Ambil dari sesi siap</button><button type="button" class="small primary" onclick="trSmartSave(\''+prefix+'\')">Simpan acuan</button></div><small id="'+prefix+'RefMessage">Acuan tersimpan di browser ini, menurut akun dan kelompok. Sesi yang disimpan tetap masuk ke database. Mode samaran dapat menghapus acuan setelah ditutup.</small></details></section>';
}
function trSmartRender(prefix){let el=$(prefix+'Smart');if(el){el.dataset.scope=trSmartKey(trSmartScope(prefix));el.innerHTML=trSmartEditor(prefix)}}
function trSmartSave(prefix){try{
 let s=trSmartScope(prefix),p=trSmartBlank(),v=id=>Number($(id)?.value||0);
 if(!$(prefix+'RefConfirm')?.checked)throw Error('Konfirmasikan tinjauan pelatih sebelum menyimpan acuan.');
 p.weekly=v(prefix+'RefWeekly');
 for(let k of TR_SMART_PHASES)for(let j of ['target','reviewed','special'])p.phases[k][j]=v(prefix+'Ref_'+k+'_'+j);
 let saved=trSmartSaveProfile(s,p);trSmartRender(prefix);
 if(prefix==='tp')trPeriodDirty();else trainingBudgetChanged();
 toast(saved?'Acuan volume disimpan pada browser ini.':'Acuan tersedia selama halaman ini terbuka; browser tidak mengizinkan penyimpanan.');
 }catch(e){fail(e)}}
function trSmartGroupMatch(r,s){return r.branch_id===s.branch_id&&(r.plan_id||null)===(s.plan_id||null)&&r.level===s.level}
function trSmartHistory(s,phase,date,data){
 if(!trSmartScopeOK(s)||!validISODate(date))return [];
 return (data.training_sessions||[]).filter(r=>trSmartGroupMatch(r,s)&&r.status==='ready'&&r.phase===phase&&r.session_date<date&&validISODate(r.session_date)&&trDateDiff(r.session_date,date)<=90&&r.pool_length===s.pool&&r.generator_meta?.duration===s.duration&&r.main_stroke===s.stroke&&trSmartEventFromNotes(r.notes)===s.event&&r.coach_id&&r.sets?.length)
 .map(r=>{let t=trainingTotals(r.sets),h=Object.entries(t.zones).filter(([k])=>TRAINING_HIGH.includes(k)).reduce((sum,[k,n])=>sum+n,0);return {date:r.session_date,target:t.meters,reviewed:t.meters,special:h}})
 .filter(r=>r.target>0&&r.target<=30000&&r.target%s.pool===0&&r.special%s.pool===0&&r.special<r.target).sort((a,b)=>b.date.localeCompare(a.date));
}
function trSmartPrefill(prefix){try{
 let s=trSmartScope(prefix),date=$(prefix==='tp'?'tpStart':'trDate')?.value||dateNow(),filled=0;
 for(let phase of TR_SMART_PHASES){
  let hist=trSmartHistory(s,phase,date,db),row=hist[0];if(!row)continue;
  let controls=['target','reviewed','special'].map(k=>$(prefix+'Ref_'+phase+'_'+k));if(controls.some(x=>x?.value))continue;
  ['target','reviewed','special'].forEach((k,i)=>{if(controls[i]&&row[k])controls[i].value=row[k]});filled++;
 }
 let msg=$(prefix+'RefMessage');if(msg)msg.textContent=filled?filled+' fase diisi dari program siap 90 hari terakhir (rencana, bukan bukti seluruh jarak telah dijalani). Tinjau acuan, isi batas mingguan, lalu simpan.':'Tidak ada sesi siap yang cocok atau kolom sudah terisi. Riwayat tidak diambil dari kelompok, kolam, durasi atau spesialisasi lain.';
 }catch(e){fail(e)}}
function trSmartVolume(p,phase,energy){let a=p?.phases?.[phase];if(!a?.target)return {target:0,reviewed:0,special:0};let special=TRAINING_HIGH.includes(energy)?a.special:0;if(TRAINING_HIGH.includes(energy)&&!special)return {target:0,reviewed:0,special:0};return {target:a.target,reviewed:a.reviewed,special}}
function trSmartWeeklyUsed(data,s,date,exclude=''){
 let start=trWeekStart(date),end=trDayAdd(start,6),sum=0,unknown=0;
 for(let r of data.training_sessions||[]){
  if(r.id===exclude||r.branch_id!==s.branch_id||r.level!==s.level||(r.plan_id&&s.plan_id&&r.plan_id!==s.plan_id)||r.session_date<start||r.session_date>end)continue;
  let t=trainingTotals(r.sets),cap=typeof trQuickCeilingFromNotes==='function'?trQuickCeilingFromNotes(r.notes):0;if(!cap&&(trainingNeedsVolume(r)||(!t.meters&&!r.generator_meta?.volume_target_m))){unknown++;continue}
  sum+=Math.max(t.meters,r.generator_meta?.volume_target_m||0,cap);
 }
 return {sum,unknown};
}
function trSmartPick(s,p,phase,energy,date,data,added=0,exclude=''){
 let v=trSmartVolume(p,phase,energy);
 if(!v.target)return {volume:v,reason:!p?'Belum ada acuan kelompok.':TRAINING_HIGH.includes(energy)&&p.phases?.[phase]?.target?'Cadangan fase zona khusus belum ditinjau.':'Acuan fase belum diisi.'};
 let used=trSmartWeeklyUsed(data,s,date,exclude);
 if(used.unknown)return {volume:{target:0,reviewed:0,special:0},reason:'Ada sesi lain pada minggu ini tanpa target volume. Tinjau rencana mingguan.'};
 if(used.sum+added+v.target>p.weekly)return {volume:{target:0,reviewed:0,special:0},reason:'Target akan melampaui batas mingguan yang ditinjau. Sesi dibiarkan tanpa target.'};
 return {volume:v,reason:'Acuan fase kelompok · batas mingguan '+trainingFormatM(p.weekly)+'.'};
}
function trSmartSafeGenerate(input){
 // When the volume cannot be reconciled with the draft's fixed intervals, leave a scaffold
 // rather than remove recovery or present an infeasible schedule as a measured plan.
 let g;
 try{g=trainingGeneratePlan(input)}catch(e){
  if(!input.volume?.target||!/(Volume terukur terlalu kecil|Volume melebihi kapasitas pembagian)/.test(e.message))throw e;
  return {gen:trainingGeneratePlan({...input,volume:{target:0,reviewed:0,special:0}}),reason:e.message+' Sesi dibiarkan tanpa target.'}
 }
 if(input.volume?.target&&g.sets.some(r=>trainingNum(r.minutes)&&trainingKnownSeconds(r)>Number(r.minutes)*60)){
  return {gen:trainingGeneratePlan({...input,volume:{target:0,reviewed:0,special:0}}),reason:'Jeda tercatat saja sudah melampaui alokasi salah satu set. Tinjau acuan/durasi; sistem tidak mempersingkat pemulihan otomatis.'}
 }
 return {gen:g,reason:''};
}

function trSmartRenderIfChanged(prefix){let el=$(prefix+'Smart');if(!el)return;let key=trSmartKey(trSmartScope(prefix));if(el.dataset.scope!==key){if(prefix==='tr'&&el.dataset.scope&&$('trAutoManual'))$('trAutoManual').checked=false;el.dataset.scope=key;trSmartRender(prefix)}}
function trSmartScopeChanged(prefix){trSmartRenderIfChanged(prefix);if(prefix==='tp')trPeriodDirty();else trainingBudgetChanged()}

function trainingQuickWorkoutHeader(p){
 let t=trainingTotals(p.sets),cap=p.generator_meta?.volume_target_m||(typeof trQuickCeilingFromNotes==='function'?trQuickCeilingFromNotes(p.notes):0);
 if(!p.sets?.length)return '';
 return '<div class="tq-workout"><div><b>'+esc(p.title||'Rancangan sesi')+'</b><small>'+esc(TRAINING_PHASES[p.phase]||'Program')+' · '+esc(p.main_stroke||'Campuran')+' · '+(p.status==='ready'?'Ditinjau':'Draf')+'</small></div><div><small>Batas / target volume</small><strong>'+(cap?trainingFormatM(cap):'Belum diisi')+'</strong></div><div><small>Jarak dirinci</small><strong>'+trainingFormatM(t.meters)+'</strong></div><div><small>Alokasi waktu</small><strong>'+t.minutes+' menit</strong></div></div>';
}

function trainingDurationEstimate(p){
 let rows=p.sets||[],swim=rows.filter(r=>r.stroke!=='Di darat'),land=rows.filter(r=>r.stroke==='Di darat');
 let incomplete=swim.some(r=>!trainingSetDistance(r)||!trainingTargetCS(r)||!['rest','sendoff','manual'].includes(r.mode)||!trainingHasInterval(r));
 if(!swim.length||incomplete)return '<p class="muted">Estimasi waktu: menunggu rincian waktu dan jeda. Alokasi menit bukan lama renang aktual.</p>';
 let seconds=swim.reduce((n,r)=>n+trainingKnownSeconds(r),0)+land.reduce((n,r)=>n+(trainingNum(r.minutes)||0)*60,0);
 let duration=Number(p.generator_meta?.duration)||0, min=Math.ceil(seconds/60);
 return '<p class="'+(duration&&seconds>duration*60?'tr-review':'muted')+'"><b>Estimasi minimum: '+min+' menit'+(duration?' / alokasi '+duration+' menit':'')+'.</b> Berdasarkan target dan jeda yang diisi; belum termasuk perpindahan set atau jeda tambahan. '+(duration&&seconds>duration*60?'Melebihi alokasi; tinjau kembali, jangan persingkat pemulihan otomatis.':'Tinjau waktu aktual.')+'</p>';
}
