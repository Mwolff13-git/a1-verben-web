/* Local V18 progress transfer. The host owns the exact learner-state schema. */
export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
const FORMAT = 'a1-verben-lernstand';
const isLevelPayload = state => record(state?.guided) && Object.hasOwn(state.guided,'levelsV1');
const counts = ['completed', 'attempts', 'cursors', 'snapshots'];
const badKeys = new Set(['__proto__', 'prototype', 'constructor']);
const record = v => v !== null && typeof v === 'object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const iso = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;
const mounted = new WeakMap();

function checkGraph(root) {
  let nodes = 0;
  const seen = new Set();
  function visit(value, depth) {
    if (++nodes > 150000 || depth > 24) throw new Error('structure');
    if (value === null || typeof value === 'string' || typeof value === 'boolean' ||
        Number.isFinite(value)) return;
    if ((!record(value) && !Array.isArray(value)) || seen.has(value)) throw new Error('structure');
    seen.add(value);
    for (const key of Object.keys(value)) {
      if (badKeys.has(key)) throw new Error('unsafe key');
      visit(value[key], depth + 1);
    }
    seen.delete(value);
  }
  if (!record(root)) throw new Error('state');
  visit(root, 0);
}

function inspect(payload, validate, context) {
  checkGraph(payload);
  const result = validate(payload, context);
  if (!result || !record(result.summary) ||
      counts.some(key => !Object.prototype.hasOwnProperty.call(result.summary, key) ||
        !Number.isSafeInteger(result.summary[key]) || result.summary[key] < 0)) {
    throw new Error('summary');
  }
  checkGraph(result.state);
  return result;
}

function validDate(value) {
  if (typeof value !== 'string' || !iso.test(value)) return false;
  const d = new Date(value);
  return Number.isFinite(d.getTime()) && d.toISOString() === value;
}

export function createBackup(payload, validate, date = new Date()) {
  const exportedAt = date.toISOString();
  if (!validDate(exportedAt)) throw new Error('date');
  const {state} = inspect(payload, validate,{exportedAt,now:Date.now()});
  const json = JSON.stringify({format: FORMAT, version: isLevelPayload(state) ? 2 : 1, exportedAt, payload: state});
  const bytes = new Blob([json]).size;
  if (bytes > MAX_BACKUP_BYTES) throw new Error('too large');
  return {json, filename: 'a1-verben-lernstand-' + exportedAt.slice(0, 10) + '.json'};
}

export function readBackup(json, validate, {now=Date.now()}={}) {
  if (typeof json !== 'string' || json.length > MAX_BACKUP_BYTES ||
      new Blob([json]).size > MAX_BACKUP_BYTES) throw new Error('too large');
  const doc = JSON.parse(json.replace(/^\uFEFF/, ''));
  if (!record(doc) || Object.keys(doc).sort().join(',') !== 'exportedAt,format,payload,version' ||
      doc.format !== FORMAT || doc.version !== (isLevelPayload(doc.payload) ? 2 : 1) || !validDate(doc.exportedAt)) {
    throw new Error('format');
  }
  const result=inspect(doc.payload, validate,{exportedAt:doc.exportedAt,now});
  if(isLevelPayload(result.state)!==isLevelPayload(doc.payload))throw new Error('levels preservation');
  return {...result, exportedAt: doc.exportedAt};
}

function fileText(file, win) {
  if (typeof file.text === 'function') return file.text();
  return new Promise((resolve, reject) => {
    const reader = new win.FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reader.onabort = () => reject(new Error('file'));
    reader.readAsText(file, 'UTF-8');
  });
}

/**
 * mount: durable element outside rerendered content; read(): plain current app state.
 * validate(raw): {state: validated, rebuilt payload, summary: {completed, attempts, cursors, snapshots}}.
 * apply(state): synchronous fixed-key replacement; must be atomic or roll back and throw.
 * after(): optional synchronous post-commit rerender. Neither read nor validate may write.
 */
export function attachBackup({mount, read, validate, apply, after,ensureBank,coordinate,receiverSnapshot=()=>JSON.stringify(read())}) {
  if (!mount || [read, validate, apply].some(fn => typeof fn !== 'function') ||
      (after != null && typeof after !== 'function')) throw new TypeError('backup adapter');
  if (mounted.has(mount)) return mounted.get(mount);
  const doc = mount.ownerDocument;
  const win = doc.defaultView;
  const make = (tag, parent) => {
    const element = doc.createElement(tag);
    parent.appendChild(element);
    return element;
  };
  function phrase(element, de, zh) {
    element.textContent = '';
    const first = make('span', element);
    first.lang = 'de';
    first.textContent = de;
    const second = make('span', element);
    second.lang = 'zh-Hans';
    second.textContent = ' / ' + zh;
  }
  function button(parent, de, zh) {
    const element = make('button', parent);
    element.type = 'button';
    phrase(element, de, zh);
    return element;
  }

  const box = make('div', mount);
  box.className = 'v18-backup';
  const row = make('div', box);
  row.className = 'toolbar v18-backup-actions';
  row.style.flexWrap = 'wrap';
  const save = button(row, 'Lernstand exportieren', '导出学习进度');
  const choose = button(row, 'Lernstand importieren', '导入学习进度');
  const input = make('input', row);
  input.type = 'file';
  input.accept = '.json,application/json';
  input.hidden = true;
  const status = make('p', box);
  status.setAttribute('role', 'status');
  status.hidden = true;

  const preview = make('section', box);
  preview.className = 'card v18-backup-preview';
  preview.hidden = true;
  const title = make('h2', preview);
  title.tabIndex = -1;
  phrase(title, 'Vorschau: Lernstand ersetzen', '预览：替换学习进度');
  const dateLine = make('p', preview);
  const tally = make('ul', preview);
  const totals = counts.map(() => make('li', tally));
  const warning = make('p', preview);
  // The old payload remains replacement-only; the optional analytics extension
  // is additive and never changes manual selection or ordinary scores.
  function explainReplacement(mergeInsights,replaceLevels) {
    phrase(warning,
      'Der Lernstand und enthaltene Wiederholungsmarkierungen werden ersetzt. Sichere den bisherigen Stand bei Bedarf zuerst. '+
      (mergeInsights?'Die Auswertung von Erstantworten und der Wiederholungsplan werden ohne doppelte Einträge zusammengeführt.':
        'Der Ersatz führt keine Lernstände zusammen. Eine vorhandene Erstantwort-Auswertung und der Wiederholungsplan bleiben erhalten.')+
      (replaceLevels?' Der Fortschritt für Level 1 bis 3 wird ebenfalls ersetzt.':' Bestehender Levelfortschritt bleibt erhalten.'),
      '学习进度和备份中包含的手动复习标记将被替换。如需保留，请先导出。'+
      (mergeInsights?'首次作答分析和复习计划会合并，重复记录不会再次计入。':
        '两份进度不会合并；现有的首次作答分析和复习计划会保留。')+
      (replaceLevels?'第 1 至 3 级的进度也将被替换。':'现有的级别进度会保留。'));
  }
  const decide = make('div', preview);
  decide.className = 'toolbar v18-backup-actions';
  decide.style.flexWrap = 'wrap';
  const cancel = button(decide, 'Abbrechen', '取消');
  const accept = button(decide, 'Lernstand jetzt ersetzen', '立即替换学习进度');
  let selected = null;
  let generation = 0, alive=true, committed=false;
  function clear() {
    generation++;
    committed=false;
    selected = null;
    preview.hidden = true;
    accept.disabled=false;
    input.value = '';
  }
  function announce(de, zh) {
    status.hidden = false;
    phrase(status, de, zh);
  }

  save.addEventListener('click', async () => {
    if(!alive)return;
    const downloadTicket=generation;
    let link, url;
    try {
      if(ensureBank)await ensureBank();
      let backup;
      if(coordinate){
        const result=await coordinate(()=>{try{return {ok:true,backup:createBackup(read(),validate)};}catch(error){return {ok:false,error};}});
        if(!result?.ok)throw result?.error??Error('Backup unavailable');
        backup=result.backup;
      }else backup=createBackup(read(),validate);
      if(!alive||downloadTicket!==generation)return;
      url = win.URL.createObjectURL(new Blob([backup.json], {type: 'application/json'}));
      link = make('a', box);
      link.hidden = true;
      link.href = url;
      link.download = backup.filename;
      link.click();
      announce('Download gestartet. Die Datei bleibt bei dir.', '已开始下载。文件仅保存在你的设备上。');
    } catch {
      if(alive&&downloadTicket===generation)announce('Der Lernstand konnte nicht exportiert werden.', '无法导出学习进度。');
    } finally {
      if (link) link.remove();
      if (url) win.setTimeout(() => win.URL.revokeObjectURL(url), 60000);
    }
  });
  choose.addEventListener('click', () => {
    if(!alive||committed)return;
    clear();
    status.hidden = true;
    input.click();
  });
  input.addEventListener('change', async () => {
    if(!alive||committed)return;
    const file = input.files && input.files[0];
    clear();
    if (!file) return;
    if (!Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_BACKUP_BYTES) {
      announce('Die Datei ist leer oder größer als 2 MiB.', '文件为空或超过 2 MiB。');
      return;
    }
    const ticket = generation;
    let candidate,receiver;
    try {
      if(ensureBank)await ensureBank();
      candidate = readBackup(await fileText(file, win), validate);
      receiver=receiverSnapshot();
    } catch {
      if (alive&&ticket === generation) announce(
        'Keine gültige Sicherung dieser App. Dein Lernstand bleibt unverändert.',
        '这不是此应用的有效备份。你的学习进度未更改。');
      return;
    }
    if (!alive||ticket !== generation) return;
    const date = new Date(candidate.exportedAt);
    phrase(dateLine, 'Exportiert: ' + date.toLocaleString('de-DE'), '导出时间：' + date.toLocaleString('zh-CN'));
    const labels = [['Abgeschlossene Einträge', '已完成的条目'], ['Versuche', '答题记录'],
      ['Gespeicherte Positionen', '已保存的学习位置'], ['Angefangene Runden', '未完成的练习轮次']];
    counts.forEach((key, i) => {
      phrase(totals[i], labels[i][0] + ': ' + candidate.summary[key], labels[i][1] + '：' + candidate.summary[key]);
    });
    explainReplacement(!!candidate.state.guided?.insightsV1,isLevelPayload(candidate.state));
    selected = {state:candidate.state,receiver};
    status.hidden = true;
    preview.hidden = false;
    title.focus();
  });
  function cancelPreview() {
    if(!alive||committed)return;
    clear();
    choose.focus();
    announce('Import abgebrochen. Nichts wurde geändert.', '已取消导入，未更改任何内容。');
  }
  cancel.addEventListener('click', cancelPreview);
  preview.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      cancelPreview();
    }
  });
  accept.addEventListener('click', async () => {
    if (!alive||committed||!selected) return;
    const {state,receiver}=selected;
    // Keep preview/cancel controls while waiting; duplicate confirmation
    // cannot queue a second import, and choosing/cancelling/destroying
    // invalidates the uncommitted operation before it reaches localStorage.
    const ticket=generation;
    selected=null;
    accept.disabled=true;
    announce('Warte auf das Speichern. Du kannst den Import noch abbrechen.', '正在等待保存，你仍可取消导入。');
    const current=()=>alive&&ticket===generation;
    const operation=()=>{
      if(!current())return {ok:false,reason:'cancelled'};
      try{
        if(receiverSnapshot()!==receiver)return {ok:false,reason:'changed'};
        apply(state);
        committed=true;
        return {ok:true};
      }catch(error){return {ok:false,error};}
    };
    let result;
    try{result=coordinate?await coordinate(operation):operation();}
    catch(error){result={ok:false,error};}
    if(!current())return;
    accept.disabled=false;
    if(!result?.ok){
      clear();choose.focus();
      if(result?.reason==='changed'){
        announce('Der Lernstand hat sich seit der Vorschau geändert. Wähle die Datei erneut aus.', '预览后学习进度已发生变化，请重新选择文件。');
        return;
      }
      if(result?.error?.code==='rollback'){
        announce('Speichern fehlgeschlagen. Der vorherige Lernstand konnte nicht vollständig wiederhergestellt werden.','保存失败，未能完整恢复原来的学习进度。');return;
      }
      announce('Speichern fehlgeschlagen. Der bisherige Lernstand wurde nicht ersetzt.',
        '保存失败，原有学习进度未被替换。');
      return;
    }
    clear();choose.focus();
    try {
      if (after) after();
      announce('Lernstand ersetzt.', '学习进度已替换。');
    } catch {
      announce('Lernstand gespeichert. Lade die Seite neu, um ihn anzuzeigen.',
        '学习进度已保存。请重新加载页面查看。');
    }
  });

  const handle = {destroy() {
    alive=false;
    clear();
    box.remove();
    mounted.delete(mount);
  }};
  mounted.set(mount, handle);
  return handle;
}
