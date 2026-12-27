/* V2.13 — calendar and multi-session drafting with editable starter technique/recovery doses. */
const TR_PERIOD_DAYS=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const TR_PERIOD_MODES={end:'Sampai tanggal akhir',count:'Berdasarkan jumlah sesi',target:'Sebelum tanggal target / evaluasi'};
const TR_PERIOD_MAX_SESSIONS=120,TR_PERIOD_MAX_DAYS=366;
let trainingPeriodPreview=null,trainingPeriodSelected='';
// Automatic planning windows, not a prescribed load progression.
function trPhaseRanges(level,n){
 if(level==='beginner'||n<4)return [{phase:level==='beginner'?'skill':'general',from:1,to:n,label:level==='beginner'?'Pembentukan keterampilan':'Persiapan umum'}];
 let a=Math.max(1,Math.floor(n*4/10)),b=Math.max(1,Math.floor(n*3/10)),c=Math.max(1,Math.floor(n*2/10));
 return [{phase:'general',from:1,to:a,label:'Persiapan umum'},{phase:'specific',from:a+1,to:a+b,label:'Persiapan khusus'},{phase:'race',from:a+b+1,to:a+b+c,label:'Pra pertandingan'},{phase:'taper',from:a+b+c+1,to:n,label:'Pertandingan utama · persiapan akhir'}];
}
function trPhaseFor(level,n,i){return trPhaseRanges(level,n).find(r=>i>=r.from&&i<=r.to)}
function trPhaseEnergy(level,r,i,event='mixed'){
 if(r.phase==='skill')return 'TEK';
 if(r.phase==='general')return (event==='sprint'?i%2===1:i%3===1)?'TEK':'A1';
 if(r.phase==='specific')return event==='sprint'?(i===r.to?'RP':i%2===1?'TEK':'A2'):i===r.to?'AT':'A2';
 if(r.phase==='race')return i%2?'RP':event==='distance'?'A2':'TEK';
 return i===r.to?'REC':'TEK';
}
function trPeriodGate(p,s){
 if(!p?.auto_phase)return true;let r=trPhaseRanges(p.level,p.planned_count),ix=r.findIndex(x=>s.series_no>=x.from&&s.series_no<=x.to);
 return ix<=0||!!p.phase_reviews?.[r[ix-1].phase];
}
function trPeriodVolume(rows){
 let meters=0,target=0,pending=0,unplanned=0,special=0,focusCount=0;
 for(let r of rows){let sets=r.sets||[],cap=trQuickCeilingFromNotes(r.notes);if(trainingNeedsVolume(r)){unplanned++;if(cap){target+=cap;meters+=trainingTotals(sets).meters;}}else{let t=trainingTotals(sets);meters+=t.meters;target+=r.generator_meta?.volume_target_m||cap||t.meters;special+=r.generator_meta?.volume_special_m||0;}if(TRAINING_HIGH.includes(r.generator_meta?.energy))focusCount++;pending+=sets.filter(x=>(TRAINING_HIGH.includes(x.zone)&&(!trainingSetDistance(x)||!trainingHasInterval(x)||!(x.target||trainingTargetCS(x))))||(!trainingSetDistance(x)&&!trainingNum(x.minutes))).length;}
 return {meters,target,pending,unplanned,special,focusCount};
}
function trPeriodVolumeLabel(rows){if(!rows.length)return 'Belum ada sesi';let {meters,target,pending,unplanned}=trPeriodVolume(rows);return (target?trainingFormatM(target)+' batas/target · '+trainingFormatM(meters)+' dirinci':meters?trainingFormatM(meters):'Volume belum ditetapkan')+(unplanned?' · '+unplanned+' sesi perlu penetapan dosis':'')+(pending?' · '+pending+' blok perlu ditinjau':'');}
function trPhaseStrip(p,preview=false,forPrint=false,rows=[]){
 if(!p.auto_phase)return '';
 let ranges=trPhaseRanges(p.level,p.planned_count);
 return '<div class="phase-strip">'+ranges.map((r,i)=>{
  let done=!!p.phase_reviews?.[r.phase],blocked=i>0&&!p.phase_reviews?.[ranges[i-1].phase];
  let subset=rows.filter(s=>s.series_no>=r.from&&s.series_no<=r.to),desc=Array.from(new Set(subset.map(s=>s.generator_meta?.energy).filter(Boolean))).join(' · ')||'Tinjau tujuan sesi';
  return '<div class="phase-window phase-'+r.phase+'"><small>Sesi '+r.from+(r.to!==r.from?'–'+r.to:'')+'</small><b>'+esc(r.label)+'</b><small>'+desc+'</small><small class="phase-volume">'+esc(trPeriodVolumeLabel(rows.filter(s=>s.series_no>=r.from&&s.series_no<=r.to)))+'</small>'+(!preview&&!forPrint?'<span class="pill '+(done?'':blocked?'amber':'gray')+'">'+(done?'Ditinjau':blocked?'Menunggu fase sebelumnya':'Tinjau fase')+'</span>'+(!done&&!blocked?'<button type="button" class="small" onclick="trReviewPhase(\''+p.id+'\',\''+r.phase+'\')">Catat evaluasi</button>':''):'')+'</div>'
 }).join('')+'</div>';
}
function trReviewPhase(id,phase){
 let p=byId('training_periods',id);if(!p?.auto_phase)return;
 let r=trPhaseRanges(p.level,p.planned_count).find(x=>x.phase===phase);if(!r)return;
 form('Evaluasi '+r.label,field('Catatan evaluasi pelatih','<textarea name="note" required minlength="5" maxlength="1000" rows="4" placeholder="Catat perkembangan teknik, kesiapan, dan keputusan pelatih."></textarea>','span2')+'<label class="span2 review-confirm"><input name="confirmed" type="checkbox" required> Pelatih telah menilai kesiapan dan menyetujui peninjauan fase berikutnya.</label>',async f=>{if(!f.get('confirmed'))throw Error('Konfirmasi evaluasi diperlukan.');await rpc('review_period_phase_v212',{p_id:id,p_phase:phase,p_note:f.get('note').trim()});},'Simpan evaluasi');
}

function trDayAdd(date,n){let d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function trDayOf(date){return (new Date(date+'T00:00:00Z').getUTCDay()+6)%7+1}
function trDateDiff(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000)}
function trWeekStart(date){return trDayAdd(date,1-trDayOf(date))}
function trPeriodSchedule(p){
 if(!validISODate(p.start_date)||!TR_PERIOD_MODES[p.mode])throw Error('Isi tanggal mulai dan jenis periode.');
 let days=p.weekdays;
 if(!Array.isArray(days)||days.length<1||days.length>5||new Set(days).size!==days.length||days.some(n=>!Number.isInteger(n)||n<1||n>7))throw Error('Pilih 1–5 hari latihan yang berbeda.');
 if(p.mode==='target'&&!validISODate(p.target_date))throw Error('Isi tanggal target.');
 let limit=p.mode==='count'?trDayAdd(p.start_date,TR_PERIOD_MAX_DAYS-1):p.mode==='target'?trDayAdd(p.target_date,-1):p.end_date;
 if(!validISODate(limit)||limit<p.start_date||trDateDiff(p.start_date,limit)>=TR_PERIOD_MAX_DAYS)throw Error('Tanggal akhir harus pada/setelah tanggal mulai, dengan rentang maksimal 366 hari. Hari target tidak termasuk.');
 if(p.mode==='count'&&(!Number.isInteger(p.planned_count)||p.planned_count<1||p.planned_count>TR_PERIOD_MAX_SESSIONS))throw Error('Jumlah sesi harus 1–120.');
 let dates=[];
 for(let d=p.start_date;d<=limit;d=trDayAdd(d,1)){
  if(days.includes(trDayOf(d)))dates.push(d);
  if(p.mode==='count'&&dates.length===p.planned_count)break;
  if(dates.length>TR_PERIOD_MAX_SESSIONS)throw Error('Periode melebihi 120 sesi; pendekkan rentang atau buat periode terpisah.');
 }
 if(!dates.length)throw Error('Tidak ada hari latihan yang cocok dalam rentang ini.');
 if(p.mode==='count'&&dates.length!==p.planned_count)throw Error('Jumlah sesi tidak tercapai dalam 366 hari; ubah periode.');
 return {dates,end_date:p.mode==='count'?dates.at(-1):limit,first:dates[0],last:dates.at(-1)};
}
function trPeriodValidate(p,sessions,data){
 let cal=trPeriodSchedule(p);
 if(!p.title?.trim()||p.title.length>120||!p.goal?.trim()||p.goal.length>800||!TRAINING_LEVELS[p.level]||!data.branches.some(b=>b.id===p.branch_id&&b.active))throw Error('Lengkapi cabang, judul, tingkat dan tujuan periode.');
 if(p.end_date!==cal.end_date||p.planned_count!==cal.dates.length||!Array.isArray(sessions)||sessions.length!==cal.dates.length)throw Error('Kalender sesi tidak sesuai dengan rencana periode.');
 sessions.forEach((s,i)=>{
  if(s.p_id!==null||s.p_branch!==p.branch_id||s.p_level!==p.level||s.p_date!==cal.dates[i]||s.p_status!=='draft'||(p.auto_phase&&s.p_phase!==trPhaseFor(p.level,p.planned_count,i+1).phase))throw Error('Identitas sesi tidak sesuai periode.');
  validateTrainingPayload(s,data);
 });
 return cal;
}
function trPeriodField(id,label,v,type='text',extra=''){return field(label,inp(id,v,'id="'+id+'" type="'+type+'" '+extra))}
function trPeriodForm(level='beginner',single=false){
 let b=db.branches.find(x=>x.active&&(branch==='all'||x.id===branch));if(!b)return toast('Pilih cabang aktif.',true);
 if(!TRAINING_LEVELS[level])level='beginner';trainingPeriodPreview=null;
 let start=dateNow(), mode=single?'single':'target',freq=single?1:2;
 let html=field('Jenis program','<select id="tpMode" onchange="trPeriodMode()">'+trainingOptions({single:'Satu sesi — pilih tujuan sendiri',count:'Periode — jumlah sesi',target:'Periode — menuju kompetisi',end:'Periode — sampai tanggal akhir'},mode)+'</select>','span2')+
 '<section class="span2 tq-step"><h3 id="tpGoalHeading">Tujuan latihan</h3><p id="tpGoalIntro"></p>'+
 '<textarea id="tpGoal" rows="2" maxlength="600" placeholder="Contoh: teknik gaya bebas dan threshold" aria-label="Tujuan latihan bebas"></textarea>'+trQuickGoalHTML(level)+'<small id="tpFocusHint" aria-live="polite"></small></section>'+
 field('Cabang','<select id="tpBranch" required onchange="trPeriodBranch()">'+branchOptions(b.id,false,true)+'</select>')+
 field('Tingkat','<select id="tpLevel" onchange="trPeriodLevel()">'+trainingOptions(TRAINING_LEVELS,level)+'</select>')+
 field('Kelas / kelompok','<select id="tpPlan">'+trainingPlanOptions(b.id,level,'')+'</select>')+
 field('Pelatih','<select id="tpCoach">'+trainingCoachOptions(b.id,'')+'</select>')+
 field('Gaya utama','<select id="tpStroke">'+trainingOptions(Object.fromEntries(TRAINING_MAIN_STROKES.map(x=>[x,x])),'Campuran')+'</select>')+
 field('Spesialisasi nomor','<select id="tpEvent">'+trainingOptions(TR_SMART_EVENTS,'mixed')+'</select>')+
 field('Panjang kolam','<select id="tpPool">'+[12,25,50,0].map(n=>'<option value="'+n+'" '+(n===25?'selected':'')+'>'+(n?n+' meter':'Area belajar')+'</option>').join('')+'</select>')+
 field('Durasi sesi','<select id="tpDuration">'+TR_GENERATOR_DURATIONS.map(n=>'<option value="'+n+'" '+(n===(level==='performance'?90:45)?'selected':'')+'>'+n+' menit</option>').join('')+'</select>')+
 '<section id="tpVolumeBox" class="span2 tq-step tq-volume"><h3>Volume latihan</h3><div class="tq-volume-row">'+
 field('Target total volume per sesi (meter)','<input id="tpVolume" type="number" min="0" step="1" max="30000" placeholder="Isi meter yang sudah ditinjau">')+
 '<div id="tpSpecialWrap">'+field('Cadangan blok zona khusus (opsional, meter)','<input id="tpSpecialVolume" type="number" min="0" step="1" max="30000" placeholder="Ditetapkan pelatih">')+'</div></div>'+
 '<small id="tpWeeklyHint"></small><details class="tq-optional"><summary>Pengaturan tambahan volume</summary>'+field('Batas volume tapering / pemulihan (opsional, meter)','<input id="tpLightVolume" type="number" min="0" step="1" max="30000" placeholder="Bila sudah ditinjau">')+'</details>'+
 '<label class="tq-confirm"><input type="checkbox" id="tpConfirm"> Pelatih telah meninjau batas sesi dan mingguan berdasarkan kebiasaan, kesiapan dan pemulihan kelompok.</label><small>Fokus zona khusus tetap berupa draf; dosis, pace dan jeda ditentukan pelatih.</small></section>'+
 '<section class="span2 tq-step"><h3>Jadwal latihan</h3><div class="tq-calendar">'+
 trPeriodField('tpStart','Tanggal mulai',start,'date','required')+
 '<div id="tpEndWrap">'+trPeriodField('tpEnd','Tanggal akhir (termasuk)',trDayAdd(start,27),'date','required')+'</div>'+
 '<div id="tpCountWrap">'+trPeriodField('tpCount','Jumlah sesi',single?1:8,'number','min="1" max="120" step="1"')+'</div>'+
 '<div id="tpTargetWrap">'+trPeriodField('tpTarget','Tanggal kompetisi / evaluasi',trDayAdd(start,28),'date')+'</div>'+
 '<div id="tpFreqWrap">'+field('Frekuensi latihan','<select id="tpFrequency" onchange="trPeriodFrequency()">'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(n===freq?'selected':'')+'>'+n+' kali / minggu</option>').join('')+'</select>')+'</div>'+
 '<div class="span2 field" id="tpDaysWrap"><label>Hari latihan</label><div class="tp-days">'+TR_PERIOD_DAYS.map((n,i)=>'<label><input type="checkbox" name="tpDay" value="'+(i+1)+'" '+([1,4].includes(i+1)&&!single||single&&trDayOf(start)===i+1?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div><small class="muted" id="tpDayHint">Pilih '+freq+' hari.</small></div></div></section>'+
 '<details class="span2 tq-optional"><summary>Judul dan variasi (opsional)</summary><div class="tq-calendar">'+field('Nama program',inp('title','','id="tpTitle" maxlength="120" placeholder="Otomatis berdasarkan tujuan"'))+
 field('Variasi sesi','<select id="tpVariation"><option value="rotate">Otomatis</option>'+trainingOptions(TR_GENERATOR_VARIATIONS,'')+'</select>')+'</div></details>'+
 '<div class="span2 tr-generate-bar tq-generate"><div><b>Susun program</b><small>Kalender dan struktur sesi dibuat sebagai draf. Hari kompetisi tidak dijadwalkan sebagai latihan.</small></div><button type="button" class="primary" onclick="trPeriodGenerate()">Generate Program</button></div>'+
 '<div class="span2 notice warn" id="tpError" role="alert" hidden></div><div class="span2" id="tpPreview">'+empty('Program belum dibuat.')+'</div>';
 form('Generator Program Latihan · V2.16.2',html,async()=>{
  if(!trainingPeriodPreview)throw Error('Klik Generate Program terlebih dahulu.');
  let sig=JSON.stringify(trPeriodRead());if(sig!==trainingPeriodPreview.signature)throw Error('Parameter berubah. Generate ulang sebelum menyimpan.');
  const {period,sessions}=trainingPeriodPreview;
  trPeriodValidate(period,sessions,db);
  let id=await rpc('save_training_period_v212',{p_period:period,p_sessions:sessions});
  trainingPeriodSelected=id;month=months(period.start_date);trainingFilter='all';trainingPeriodPreview=null;
 },'Simpan sebagai draf');
 $('dialog').classList.add('training-modal','tq-modal');
 $('dialog').querySelector('form').addEventListener('change',trQuickControls);
 $('dialog').querySelector('form').addEventListener('input',e=>{if(['tpGoal','tpTitle','tpVolume','tpLightVolume','tpSpecialVolume'].includes(e.target?.id))trQuickControls()});
 trPeriodMode();trQuickControls();
}
function trPeriodDirty(){let error=$('tpError');if(error){error.hidden=true;error.textContent=''}if(trainingPeriodPreview){trainingPeriodPreview=null;let p=$('tpPreview');if(p)p.innerHTML=empty('Parameter berubah. Klik Generate Program untuk memperbarui kalender.');}}
function trPeriodBranch(){let level=$('tpLevel').value,b=$('tpBranch').value;$('tpPlan').innerHTML=trainingPlanOptions(b,level,'');$('tpCoach').innerHTML=trainingCoachOptions(b,'');trQuickControls();trPeriodDirty()}
function trPeriodLevel(reset=true){let level=$('tpLevel').value;if(reset)trPeriodBranch();}
function trPeriodMode(){
 let mode=$('tpMode').value,single=mode==='single';
 for(let [m,id] of [['end','tpEnd'],['count','tpCount'],['target','tpTarget']]){
  $(id+'Wrap').hidden=mode!==m;$(id).disabled=mode!==m;$(id).required=mode===m;
 }
 $('tpFreqWrap').hidden=single;$('tpDaysWrap').hidden=single;
 if(single){$('tpFrequency').value='1';trPeriodFrequency()}
 trQuickControls();
}
function trPeriodFrequency(){
 let n=Number($('tpFrequency').value),choices={1:[1],2:[1,4],3:[1,3,5],4:[1,2,4,6],5:[1,2,3,5,6]};
 $('dialog').querySelectorAll('[name=tpDay]').forEach(c=>c.checked=choices[n].includes(Number(c.value)));$('tpDayHint').textContent='Pilih '+n+' hari; pola awal dapat diubah.';trPeriodDirty()
}
function trPeriodRead(){
 let v=id=>$(id).value,rawMode=v('tpMode'),single=rawMode==='single',mode=single?'count':rawMode,start=v('tpStart'),level=v('tpLevel'),typed=v('tpGoal').trim(),goals=single?trQuickGoalList(level,trQuickChecked(),typed):trQuickAutoGoals(level);
 let weekdays=single?[trDayOf(start)]:Array.from($('dialog').querySelectorAll('[name=tpDay]:checked')).map(x=>Number(x.value)),goal=single?trQuickGoalText(goals,typed):('Periodisasi otomatis — fokus tiap fase ditinjau pelatih'+(typed?' — '+typed:'')).slice(0,800);
 let title=v('tpTitle').trim()||((single?(goals.map(z=>TR_QUICK_GOALS[z]).join(' + ')||'Program latihan'):'Program periode otomatis')+' · '+v('tpStroke'));
 return {branch_id:v('tpBranch'),level,plan_id:v('tpPlan')||null,coach_id:v('tpCoach')||null,title:title.slice(0,120),goal,start_date:start,mode,end_date:mode==='end'?v('tpEnd'):null,target_date:mode==='target'?v('tpTarget'):null,planned_count:mode==='count'?(single?1:Number(v('tpCount'))):null,frequency:single?1:Number(v('tpFrequency')),weekdays,pool:Number(v('tpPool')),stroke:v('tpStroke'),duration:Number(v('tpDuration')),variation:v('tpVariation'),event:v('tpEvent')||'mixed',quick:{goals,typed,auto:!single,manualSingle:single,volume:level==='beginner'?0:Number(v('tpVolume')||0),light:level==='beginner'?0:Number(v('tpLightVolume')||0),special:level==='beginner'||$('tpSpecialVolume').disabled?0:Number(v('tpSpecialVolume')||0),confirmed:$('tpConfirm').checked}};
}
function trPeriodBuild(input,data,id=U()){
 if(input.weekdays.length!==input.frequency)throw Error('Jumlah hari yang dicentang harus sama dengan frekuensi.');
 if(!input.title.trim()||!input.goal.trim())throw Error('Pilih atau isi tujuan periode.');
 if(input.quick)return trQuickBuild(input,data,id);
 let cal=trPeriodSchedule(input),period={id,branch_id:input.branch_id,level:input.level,title:input.title,goal:input.goal,start_date:input.start_date,end_date:cal.end_date,target_date:input.target_date,mode:input.mode,weekdays:input.weekdays,planned_count:cal.dates.length,auto_phase:true,phase_reviews:{}};
 let scope={branch_id:input.branch_id,plan_id:input.plan_id||null,level:input.level,pool:input.pool,duration:input.duration,stroke:input.stroke,event:input.event||'mixed'};
 let ref=input.smart_profile||null;if(ref)trSmartValidateProfile(ref,scope);
 let weeklyAdded=new Map();
 let sessions=cal.dates.map((date,i)=>{
  let variation=input.variation==='rotate'?['kick','pull','coordination','balanced'][i%4]:input.variation;
  let r=trPhaseFor(input.level,cal.dates.length,i+1),phase=r.phase,energy=trPhaseEnergy(input.level,r,i+1,scope.event);
  let week=trWeekStart(date),added=weeklyAdded.get(week)||0,picked=input.level==='beginner'?{volume:{target:0,reviewed:0,special:0},reason:'Fokus adaptasi dan teknik.'}:trSmartPick(scope,ref,phase,energy,date,data,added);
  let smart=trSmartSafeGenerate({level:input.level,phase,energy,stroke:input.stroke,variation,duration:input.duration,pool:input.pool,volume:picked.volume}),gen=smart.gen;
  weeklyAdded.set(week,added+(gen.meta.volume_target_m||0));
  let source=smart.reason||picked.reason;
  let sets=gen.sets.map(r=>TRAINING_HIGH.includes(r.zone)
    ? {...r,reps:null,distance:null,rest_seconds:null,sendoff_seconds:null,target_time_cs:null,target:'',mode:'ready',interval:'',cue:'Perlu ditetapkan pelatih: dosis, target, jeda dan kesiapan individu.'}
    : {...r});
  return {p_id:null,p_branch:input.branch_id,p_plan:input.plan_id,p_coach:input.coach_id,p_level:input.level,p_date:date,p_pool:input.pool,p_title:('Sesi '+(i+1)+' · '+energy+' · '+TR_GENERATOR_VARIATIONS[variation]+' · '+input.stroke).slice(0,120),p_goal:gen.goal,p_focus:gen.focus,p_phase:phase,p_main_stroke:input.stroke,p_pb:[],p_sets:cleanTrainingSets(sets),p_notes:('Spesialisasi: '+TR_SMART_EVENTS[scope.event]+'.\nSumber V2.15: '+source+'\n'+(i+1===r.to?'Evaluasi akhir fase.':'')),p_status:'draft',p_generator:gen.meta}
 });
 trPeriodValidate(period,sessions,data);return {period,sessions,signature:JSON.stringify(input)};
}
function trPeriodGenerate(){try{let error=$('tpError');if(error){error.hidden=true;error.textContent=''}
 trainingPeriodPreview=trPeriodBuild(trPeriodRead(),db);
 let p=trainingPeriodPreview.period,ss=trainingPeriodPreview.sessions,selection=JSON.parse(trainingPeriodPreview.signature).quick?.goals||[],shown=new Set(ss.flatMap(s=>s.p_sets.map(r=>r.zone))),missing=JSON.parse(trainingPeriodPreview.signature).quick?.auto?[]:selection.filter(z=>!shown.has(z));
 $('tpPreview').innerHTML=(missing.length?'<div class="tr-volume-pending"><b>Fokus belum masuk kalender: '+esc(missing.map(z=>TR_QUICK_GOALS[z]).join(' · '))+'</b> Periksa pemilihan tujuan, fase dan jumlah sesi; kalender tidak memaksakan zona khusus pada setiap sesi.</div>':'')+trPeriodSummary(p,ss.map(trPeriodDraftRow),true)+
 '<div class="tp-preview-details" id="tpDetail"></div>';
 $('tpPreview').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){trainingPeriodPreview=null;let error=$('tpError');if(error){error.textContent=e.message||String(e);error.hidden=false;error.scrollIntoView?.({block:'nearest'})}else fail(e)}}
function trPeriodDraftRow(s,i){return {id:'',series_no:i+1,session_date:s.p_date,title:s.p_title,focus:s.p_focus,phase:s.p_phase,level:s.p_level,status:'draft',sets:s.p_sets,generator_meta:s.p_generator,main_stroke:s.p_main_stroke,pool_length:s.p_pool,pb_records:[],notes:s.p_notes}}
function trPeriodPreviewSession(i){let s=trainingPeriodPreview?.sessions[i];if(!s)return;let r=trPeriodDraftRow(s,i);$('tpDetail').innerHTML='<div class="card"><h3>'+esc(r.title)+' · '+dateFmt(r.session_date)+'</h3>'+trainingVolumeNotice(r)+(r.notes?'<p class="tr-smart-caption">'+esc(r.notes)+'</p>':'')+trainingCompactPlan(r)+trainingBudgetSummary(r)+trainingZoneSummary(r)+'<p class="muted">Volume rancangan: '+esc(trPeriodVolumeLabel([r]))+'. Setelah disimpan, pilih Edit untuk menyesuaikan dosis. Alokasi waktu meliputi istirahat dan umpan balik.</p></div>';$('tpDetail').scrollIntoView({behavior:'smooth',block:'start'})}
function trPeriodRows(id){return db.training_sessions.filter(s=>s.series_id===id).sort((a,b)=>a.session_date.localeCompare(b.session_date)||a.series_no-b.series_no)}
function trPeriodSummary(p,rows,preview=false,forPrint=false){
 let weeks=new Map();rows.forEach(r=>{let key=trWeekStart(r.session_date);if(!weeks.has(key))weeks.set(key,[]);weeks.get(key).push(r)});
 let ready=rows.filter(r=>r.status==='ready').length,volume=trPeriodVolume(rows),total=volume.target;
 let weekHtml=Array.from(weeks.entries()).map(([w,rr])=>{
  let m=trPeriodVolumeLabel(rr);
  return '<section class="tp-week"><div class="tp-week-head"><h3>'+dateFmt(w)+' – '+dateFmt(trDayAdd(w,6))+'</h3><span>'+rr.length+' sesi · '+esc(m)+'</span></div>'+
  table(['Sesi / tanggal','Fokus / fase','Jarak · durasi','Status',...(!forPrint?['Tindakan']:[])],rr.map(r=>'<tr><td><b>Sesi '+r.series_no+'</b><small>'+TR_PERIOD_DAYS[trDayOf(r.session_date)-1]+', '+dateFmt(r.session_date)+'</small></td><td><b>'+esc(r.title)+'</b><small>'+esc(TRAINING_PHASES[r.phase])+'</small>'+(trainingNeedsVolume(r)&&r.notes?'<small>'+esc(r.notes.split('\n').find(x=>x.startsWith('V2.16: ')||x.startsWith('Sumber V2.15: '))?.replace(/^(V2.16: |Sumber V2.15: )/,'')||'')+'</small>':'')+'</td><td>'+esc(trPeriodVolumeLabel([r]))+'<small>'+esc(r.generator_meta?.duration||'—')+' menit rencana</small></td><td>'+trainingStatus(r)+'</td>'+(!forPrint?'<td><div class="actions">'+(preview? '<button type="button" class="small" onclick="trPeriodPreviewSession('+(r.series_no-1)+')">Lihat rincian</button>' :button('Lihat',"viewTraining('"+r.id+"')",'small')+button('Edit',"openTraining('"+r.id+"')",'small')+button('PDF',"printTraining('"+r.id+"')",'small')+button('Hapus',"deleteTraining('"+r.id+"')",'small danger'))+'</div></td>':'')+'</tr>'))+'</section>'
 }).join('');
 return '<div class="tp-summary"><div class="tp-summary-title"><h2>'+esc(p.title)+'</h2><p>'+esc(p.goal)+'</p><small>'+esc(bname(p.branch_id))+' · '+esc(TRAINING_LEVELS[p.level])+' · '+dateFmt(p.start_date)+' – '+dateFmt(p.end_date)+(p.target_date?' · Target '+dateFmt(p.target_date):'')+'</small></div>'+trPhaseStrip(p,preview,forPrint,rows)+'<div class="tp-metrics"><div><small>Sesi direncanakan</small><b>'+p.planned_count+'</b></div><div><small>Sesi tersedia</small><b>'+rows.length+'</b></div><div><small>Ditinjau / siap</small><b>'+ready+'</b></div><div><small>Total target volume / batas</small><b>'+(total?trainingFormatM(total):'Belum ada target')+'</b><small>'+ (trainingFormatM(volume.meters)+' dirinci · '+(volume.unplanned?volume.unplanned+' sesi perlu penetapan dosis':volume.pending?volume.pending+' blok perlu ditinjau':'Tinjau sebelum digunakan'))+'</small></div></div><p class="muted">'+p.weekdays.length+' hari/minggu: '+p.weekdays.map(n=>TR_PERIOD_DAYS[n-1]).join(', ')+'. Jumlah sesi berdasarkan tanggal kalender, termasuk minggu parsial. '+(preview?'Rancangan draf; belum disimpan.':'Jadwal awal tetap tersimpan meskipun sesi diedit atau dihapus.')+'</p>'+trSmartWeeklyChart(weeks)+weekHtml+'</div>'
}
function trPeriodCards(){
 let all=(db.training_periods||[]).filter(selected).sort((a,b)=>b.start_date.localeCompare(a.start_date)||b.created_at.localeCompare(a.created_at));
 let chosen=all.find(p=>p.id===trainingPeriodSelected);
 let cards=all.map(p=>{let rows=trPeriodRows(p.id);return '<div class="tp-card"><div><h3>'+esc(p.title)+'</h3><p>'+esc(bname(p.branch_id))+' · '+esc(TRAINING_LEVELS[p.level])+'</p><small>'+dateFmt(p.start_date)+' – '+dateFmt(p.end_date)+' · '+p.weekdays.length+'x/minggu</small></div><div><strong>'+rows.length+' / '+p.planned_count+'</strong><small>sesi tersimpan</small></div><div class="actions">'+button(chosen?.id===p.id?'Sedang dibuka':'Buka periode',"trPeriodSelect('"+p.id+"')",'small primary')+button('Cetak jadwal',"trPeriodPrint('"+p.id+"')",'small')+'</div></div>'}).join('');
 return '<div class="card tp-panel"><div class="cardhead"><div><h2>Program periode</h2><p class="muted">Semua periode lintas bulan yang dapat diakses.</p></div>'+button('+ Buat periode','trPeriodForm()','primary')+'</div>'+(cards||empty('Belum ada program periode. Buat kalender untuk beberapa sesi sekaligus.'))+'</div>'+
 (chosen?'<div class="card tp-panel" id="tpSelected"><div class="cardhead"><h2>Rincian periode</h2><div class="actions">'+button('Cetak kalender',"trPeriodPrint('"+chosen.id+"')",'primary')+button('Cetak semua sesi',"trPeriodPrintAll('"+chosen.id+"')")+button('Tutup periode','trPeriodSelect(\'\')')+'</div></div>'+trPeriodSummary(chosen,trPeriodRows(chosen.id))+'</div>':'');
}
function trPeriodSelect(id){trainingPeriodSelected=id;render();if(id)$('tpSelected')?.scrollIntoView({behavior:'smooth',block:'start'})}
function trPeriodPrint(id){let p=byId('training_periods',id);if(p)printDoc('Kalender Program Latihan',trPeriodSummary(p,trPeriodRows(id),false,true),p.title)}
function trPeriodPrintAll(id){let p=byId('training_periods',id);if(!p)return;let rows=trPeriodRows(id);if(!rows.length)return toast('Tidak ada sesi untuk dicetak.',true);if(rows.length>20&&!confirm('Cetak '+rows.length+' sesi? Dokumen bisa panjang.'))return;printDoc('Program Latihan Periode',trPeriodSummary(p,rows,false,true)+rows.map(r=>'<div class="tp-print-session"><div class="tp-session-label">Sesi '+r.series_no+' · '+dateFmt(r.session_date)+'</div>'+trainingDoc(r)+'</div>').join(''),p.title)}

function trSmartWeeklyChart(weeks){
 let rows=Array.from(weeks,([w,rr])=>({w,n:rr.length,...trPeriodVolume(rr)})),max=Math.max(1,...rows.map(r=>Math.max(r.target,r.meters)));
 return '<section class="tr-smart-chart"><h3>Profil volume dan fokus latihan mingguan</h3><div class="tr-smart-legend"><span><i></i> Jarak sudah dirinci</span><span><i></i> Target belum dirinci</span></div>'+rows.map(r=>{
  let total=Math.max(r.target,r.meters),draw=100*r.meters/max,gap=Math.max(0,100*(total-r.meters)/max);
  return '<div class="tr-smart-week"><div><b>'+dateFmt(r.w)+'</b><small>'+r.n+' sesi</small></div><div><div class="tr-smart-meter"><i style="width:'+draw+'%"></i><i style="width:'+gap+'%"></i></div><small>'+esc(r.target?trainingFormatM(r.target)+' target · '+trainingFormatM(r.meters)+' dirinci':'Target belum ditetapkan')+(r.unplanned?' · '+r.unplanned+' sesi perlu penetapan dosis':'')+'</small></div><div><b>'+r.focusCount+' / '+r.n+'</b><small>Fokus zona khusus</small></div></div>'
 }).join('')+'<p class="subtle">Meter mengacu pada rancangan, bukan jarak yang telah ditempuh. Jumlah sesi fokus khusus menunjukkan pilihan zona, bukan ukuran intensitas fisiologis. Draf tanpa target tidak dianggap nol beban.</p></section>';
}

/* V2.16 — quick planning worksheet. Local keyword matching, not an AI service.
   Volumes are user-entered reviewed ceilings; special-zone doses never generated. */
const TR_QUICK_GOALS={TEK:'Teknik',A1:'A1 · Aerobik ringan',A2:'A2 · Aerobik stabil',A3:'A3 · Aerobik pengembangan',AT:'AT · Threshold',VO2:'MVO₂max',SP:'SP · Kecepatan',RP:'Race pace',REC:'Pemulihan'};
const TR_QUICK_KEYS=Object.keys(TR_QUICK_GOALS);
const TR_QUICK_LIMIT_PREFIX='Batas sesi V2.16: ';
function trQuickRecognize(s){
 let x=String(s||'').normalize('NFKC').toLowerCase().replace(/₂/g,'2');
 let goals=new Set();
 const terms={TEK:/\b(teknik|technique|drill|skill|streamline|koordinasi|evf)\b/,A1:/\b(a1|aerob(?:ik|ic) (?:dasar|ringan))\b/,A2:/\b(a2|aerob(?:ik|ic) stabil)\b/,A3:/\b(a3|aerob(?:ik|ic) pengembangan)\b/,AT:/\b(at|th?reshold|ambang(?: laktat)?)\b/,VO2:/\b(?:m?vo\s*2\s*max|m?vo\s*2)\b/,SP:/\b(sp|kecepatan|speed|sprint)\b/,RP:/\b(race[ -]?pace|rp[0-9]*|pace lomba)\b/,REC:/\b(rec|recovery|pemulihan|taper(?:ing)?)\b/};
 for(let z of TR_QUICK_KEYS)if(terms[z].test(x))goals.add(z);
 if(/\ba1\s*[-–—/]\s*a3\b/.test(x)){['A1','A2','A3'].forEach(z=>goals.add(z));}
 return TR_QUICK_KEYS.filter(z=>goals.has(z));
}
function trQuickGoalList(level,checked,typed){
 let allowed=trainingZonesFor(level,'main'),goals=TR_QUICK_KEYS.filter(z=>(checked.includes(z)||trQuickRecognize(typed).includes(z))&&allowed.includes(z));
 return goals;
}
function trQuickGoalHTML(level){
 return '<div class="tq-goal-grid" id="tpFocusGrid">'+TR_QUICK_KEYS.map(z=>'<label class="tq-goal"><input type="checkbox" name="tpFocus" value="'+z+'" '+(z==='TEK'?'checked':'')+(trainingZonesFor(level,'main').includes(z)?'':' disabled')+'><span>'+esc(TR_QUICK_GOALS[z])+'</span></label>').join('')+'</div>';
}
function trQuickAutoGoals(level){
 return TR_QUICK_KEYS.filter(z=>trainingZonesFor(level,'main').includes(z));
}
function trQuickPhaseHint(level){
 if(level==='beginner')return 'Pembentukan keterampilan: teknik, adaptasi dan pemulihan.';
 let allowed=trQuickAutoGoals(level),labels=z=>z.filter(k=>allowed.includes(k)).map(k=>TR_QUICK_GOALS[k]).join(' · ');
 return 'Fokus draf per fase: Persiapan umum — '+labels(['TEK','A1','A2'])+'; Persiapan khusus — '+labels(['A2','A3','AT','VO2'])+'; Pra pertandingan — '+labels(['SP','RP','TEK'])+'; Persiapan akhir — '+labels(['TEK','REC'])+'. Tidak semua kategori wajib digunakan. Dosis zona khusus belum ditetapkan; pelatih meninjau fase dan kesiapan.';
}
function trQuickChecked(){return Array.from($('dialog').querySelectorAll('[name=tpFocus]:checked:not(:disabled)')).map(x=>x.value)}
function trQuickControls(){
 let lev=$('tpLevel').value,allowed=trainingZonesFor(lev,'main'),single=$('tpMode').value==='single';
 $('tpFocusGrid').hidden=!single; $('tpFocusGrid').style&&($('tpFocusGrid').style.display=single?'':'none');
 $('tpGoalHeading').textContent=single?'Pilih tujuan sesi':'Fokus periode otomatis';
 $('tpGoalIntro').textContent=single?'Pilih satu zona utama; boleh digabung dengan Teknik.':'Zona tidak perlu dicentang. Fase dan rancangan fokus berubah sepanjang kalender. Isian teks hanya catatan tujuan.';
 $('tpGoal').placeholder=single?'Contoh: teknik gaya bebas dan A1':'Opsional: tujuan kompetisi atau catatan pelatih';
 for(let el of $('dialog').querySelectorAll('[name=tpFocus]')){
  el.disabled=!allowed.includes(el.value);if(el.disabled)el.checked=false
 }
 let typed=$('tpGoal').value,goals=single?trQuickGoalList(lev,trQuickChecked(),typed):trQuickAutoGoals(lev),ignored=trQuickRecognize(typed).filter(z=>!allowed.includes(z));
 $('tpFocusHint').textContent=single?((goals.length?'Tujuan dipilih: '+goals.map(z=>TR_QUICK_GOALS[z]).join(' · '):'Pilih tujuan atau ketik kata kunci.')+(ignored.length?' · Tidak tersedia pada tingkat ini: '+ignored.join(', '):'')):trQuickPhaseHint(lev);
 let beginner=lev==='beginner';
 $('tpVolumeBox').hidden=beginner;
 for(const id of ['tpVolume','tpLightVolume','tpSpecialVolume','tpConfirm'])$(id).disabled=beginner;
 $('tpSpecialWrap').hidden=beginner||!single||!goals.some(z=>TRAINING_HIGH.includes(z));
 $('tpSpecialVolume').disabled=beginner||!single||!goals.some(z=>TRAINING_HIGH.includes(z));
 let freq=$('tpMode').value==='single'?1:Number($('tpFrequency').value),v=Number($('tpVolume').value||0);
 $('tpWeeklyHint').textContent=!beginner&&v>0&&Number.isInteger(v)?'Batas minggu dari rencana ini: '+trainingFormatM(v*freq)+' ('+freq+' sesi). Pastikan sesuai riwayat dan kesiapan kelompok.':'Isi batas volume per sesi yang telah ditinjau; sistem tidak menentukan angka baku.';
 trPeriodDirty();
}
function trQuickGoalText(goals,typed){
 let lbl=goals.map(z=>TR_QUICK_GOALS[z]).join(' + ');
 return (lbl+(typed.trim()?' — '+typed.trim():'')).slice(0,800);
}
function trQuickCeilingFromNotes(notes){
 let m=String(notes||'').match(/^Batas sesi V2\.16: ([0-9]{1,5}) m$/m);
 return m&&+m[1]<=30000?+m[1]:0;
}
function trQuickValidate(input,goals){
 const q=input.quick||{};
 if(!Array.isArray(goals)||!goals.length||goals.some(z=>!TR_QUICK_KEYS.includes(z)||!trainingZonesFor(input.level,'main').includes(z)))throw Error('Pilih minimal satu tujuan yang sesuai tingkat.');
 if(q.manualSingle&&goals.filter(z=>z!=='TEK').length>1)throw Error('Satu sesi: pilih satu zona utama. Teknik boleh digabung.');
 if(!TRAINING_MAIN_STROKES.includes(input.stroke)||!TR_GENERATOR_DURATIONS.includes(input.duration)||!TR_SMART_EVENTS[input.event]||![0,12,25,50].includes(input.pool))throw Error('Pilih parameter sesi yang valid.');
 if(input.level==='beginner')return;
 if(![12,25,50].includes(input.pool))throw Error('Pilih panjang kolam.');
 const nums=[q.volume,q.light,q.special];
 if(nums.some(n=>!Number.isInteger(n)||n<0||n>30000||n%input.pool))throw Error('Volume harus berupa bilangan bulat, kelipatan panjang kolam.');
 if(!q.volume)throw Error('Isi batas volume sesi (meter) yang sudah ditinjau pelatih.');
 if(q.light>q.volume||q.special>=q.volume)throw Error('Batas persiapan akhir tidak boleh melebihi batas sesi; cadangan khusus harus lebih kecil dari batas sesi.');
 if(!q.confirmed)throw Error('Konfirmasi bahwa pelatih telah meninjau volume serta frekuensi kelompok.');
}
function trQuickMainZone(input,range,i,week,usedHigh,count){
 let selected=input.quick.goals,phase=range.phase,allow=trainingGeneratorZones(input.level,phase);
 let primary=selected.filter(z=>z!=='TEK'&&z!=='REC'),short=count<4;
 let candidates;
 if(input.quick.manualSingle)return primary[0]||(selected.includes('REC')?'REC':'TEK');
 if(input.quick.auto){
  if(input.level==='beginner')return 'TEK';
  if(phase==='taper'||phase==='recovery')return 'REC';
  let pos=i-range.from;
  if(phase==='general')return ['A1','TEK','A2','A1'][pos%4];
  let focus=phase==='specific'?['A3','AT','VO2']:['RP','SP'];
  // Prefer event-relevant preview labels. No work dose is derived for these labels.
  if(phase==='race'&&input.event==='sprint')focus=['SP','RP'];
  focus=focus.filter(z=>allow.includes(z));
  if(focus.length&&!usedHigh.has(week)){
   let done=input.quick.autoFocusUsed||[];
   let next=focus.find(z=>!done.includes(z))||focus[0];
   return next;
  }
  return ['A1','TEK','A2'][pos%3];
 }
 if(input.level==='beginner')return selected.includes('A1')?'A1':selected.includes('REC')?'REC':'TEK';
 if(phase==='taper'||phase==='recovery')return selected.includes('TEK')&&i!==range.to?'TEK':'REC';
 // In a longer period reserve specialized planning for later phases; do not create new high goals.
 if(phase==='general'&&!short)candidates=primary.filter(z=>['A1','A2'].includes(z));
 else candidates=primary.filter(z=>allow.includes(z));
 if(candidates.length){
  let z=candidates[(i-range.from)%candidates.length];
  if(!TRAINING_HIGH.includes(z))return z;
  // A high-focus card is an undosed draft, not a prescription. Avoid stacking them.
  if(!usedHigh.has(week))return z;
  let lighter=candidates.find(x=>!TRAINING_HIGH.includes(x));if(lighter)return lighter;
 }
 return selected.includes('TEK')?'TEK':selected.includes('REC')?'REC':'A1';
}
function trQuickBuild(input,data,id){
 let q=input.quick,goals=q.goals;
 trQuickValidate(input,goals);
 let cal=trPeriodSchedule(input);
 let period={id,branch_id:input.branch_id,level:input.level,title:input.title,goal:input.goal,start_date:input.start_date,end_date:cal.end_date,target_date:input.target_date,mode:input.mode,weekdays:input.weekdays,planned_count:cal.dates.length,auto_phase:true,phase_reviews:{}};
 let added=new Map(),usedHigh=new Set(),focusUsed=[],weekly=q.volume*input.frequency,scope={...input};
 for(let prior of data.training_sessions||[]){if(prior.branch_id===scope.branch_id&&prior.level===scope.level&&(!prior.plan_id||!scope.plan_id||prior.plan_id===scope.plan_id)&&validISODate(prior.session_date)&&(TRAINING_HIGH.includes(prior.generator_meta?.energy)||prior.sets?.some(r=>TRAINING_HIGH.includes(r.zone))))usedHigh.add(trWeekStart(prior.session_date));}
 let sessions=cal.dates.map((date,index)=>{
  let i=index+1,range=trPhaseFor(input.level,cal.dates.length,i),phase=range.phase,week=trWeekStart(date);
  let energy=trQuickMainZone({...input,quick:{...q,autoFocusUsed:focusUsed}},range,i,week,usedHigh,cal.dates.length),high=TRAINING_HIGH.includes(energy);
  if(high){usedHigh.add(week);focusUsed.push(energy)}
  let variation=input.variation==='rotate'?['balanced','kick','pull','coordination'][index%4]:input.variation;
  let ceiling=input.level==='beginner'?0:phase==='taper'||phase==='recovery'?q.light:q.volume;
  let original=ceiling,volume={target:0,reviewed:0,special:0},reason='',prior=trSmartWeeklyUsed(data,scope,date),already=added.get(week)||0;
  if(ceiling&&(prior.unknown||prior.sum+already+ceiling>weekly)){
   reason=prior.unknown?'Ada sesi lain tanpa batas yang ditinjau pada minggu ini.':'Batas mingguan rencana akan terlampaui oleh sesi lain.';
   ceiling=0;
  }
  if(input.level==='beginner')reason='Fokus adaptasi dan teknik sesuai kesiapan.';
  else if(!ceiling&&!reason)reason='Batas persiapan akhir belum diisi; tinjau saat mendekati target.';
  else if(high&&(!q.special||q.auto))reason='Batas sesi dicatat. Fokus zona khusus adalah draf; pelatih menetapkan alokasi jarak dan dosis.';
  else if(ceiling){
   let special=high?q.special:0;
   if(special>=ceiling)reason='Cadangan blok khusus tidak sesuai batas sesi.';
   else volume={target:ceiling,reviewed:ceiling,special};
  }
  let smart=trSmartSafeGenerate({level:input.level,phase,energy,stroke:input.stroke,variation,duration:input.duration,pool:input.pool,volume});
  if(smart.reason)reason=smart.reason;
  let gen=smart.gen;
  if(ceiling)added.set(week,already+ceiling);
  let notes=['Spesialisasi: '+TR_SMART_EVENTS[input.event]+'.',ceiling?TR_QUICK_LIMIT_PREFIX+ceiling+' m':'',reason?'V2.16: '+reason:'V2.16: Batas sesi berasal dari input yang ditinjau, bukan angka baku.',original&&!ceiling?'Batas diminta '+original+' m belum dialokasikan.':'',i===range.to?'Evaluasi akhir fase.':''].filter(Boolean).join('\n');
  let sets=gen.sets.map(r=>TRAINING_HIGH.includes(r.zone)?{...r,reps:null,distance:null,rest_seconds:null,sendoff_seconds:null,target_time_cs:null,target:'',mode:'ready',interval:'',cue:'Pelatih menetapkan dosis, pace, dan pemulihan blok khusus.'}:{...r});
  let focus=TR_QUICK_GOALS[energy],named=goals.includes('TEK')&&energy!=='TEK'?'Teknik + '+focus:focus;
  return {p_id:null,p_branch:input.branch_id,p_plan:input.plan_id,p_coach:input.coach_id,p_level:input.level,p_date:date,p_pool:input.pool,p_title:('Sesi '+i+' · '+named+' · '+input.stroke).slice(0,120),p_goal:(named+' — '+gen.goal+(q.typed?' Tujuan: '+q.typed:'')).slice(0,800),p_focus:(named+' · '+input.stroke).slice(0,120),p_phase:phase,p_main_stroke:input.stroke,p_pb:[],p_sets:cleanTrainingSets(sets),p_notes:notes,p_status:'draft',p_generator:gen.meta};
 });
 trPeriodValidate(period,sessions,data);
 return {period,sessions,signature:JSON.stringify(input)};
}
