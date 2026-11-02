import { describe,it,expect } from 'vitest';
import { newSchedule,nextSchedule,parseTSV,exportTSV,validateBackup,localDay,validDay } from './core';
describe('Wiederholungsplanung',()=>{
  const now=new Date('2026-11-02T12:00:00Z');
  it('plant echte FSRS-Zustände ohne Eingabe zu verändern',()=>{const card=newSchedule(now);const good=nextSchedule(card,3,now);const again=nextSchedule(card,1,now);expect(card.reps).toBe(0);expect(good.reps).toBe(1);expect(+new Date(good.due)).toBeGreaterThan(+now);expect(+new Date(good.due)).toBeGreaterThanOrEqual(+new Date(again.due));expect(good.stability).toBeGreaterThan(0);});
  it('JSON-Zustände können erneut bewertet werden',()=>{const first=nextSchedule(newSchedule(now),3,now);const restored=JSON.parse(JSON.stringify(first));expect(nextSchedule(restored,3,new Date(first.due)).reps).toBe(2);});
  it('weist ungültige Ratings und rückwärts laufende Uhr ab',()=>{expect(()=>nextSchedule(newSchedule(now),0,now)).toThrow();const state=nextSchedule(newSchedule(now),3,now);expect(()=>nextSchedule(state,3,new Date('2020-01-01'))).toThrow();});
});
describe('Austausch und Datenprüfung',()=>{
  it('liest UTF-8-Anki-Text mit Headern und Tags',()=>{expect(parseTSV('\uFEFF#separator:Tab\r\n#html:false\r\nFrage ä\tAntwort ö\tmathe basis')).toEqual([{front:'Frage ä',back:'Antwort ö',tags:['mathe','basis']}]);});
  it('meldet kaputte Zeilen und HTML-Dateien',()=>{expect(()=>parseTSV('Frage ohne Antwort')).toThrow('Zeile 1');expect(()=>parseTSV('#html:true\nF\tA')).toThrow('HTML');});
  it('exportiert Text mit Anki-Headern',()=>{expect(exportTSV([])).toContain('#html:false');});
  it('weist fremde Backup-Versionen ab',()=>{expect(()=>validateBackup({format:'StudyOS',version:999})).toThrow();});
  it('behandelt Prüfungstage als echte Kalenderdaten',()=>{expect(validDay('2026-02-30')).toBe(false);expect(validDay('2028-02-29')).toBe(true);const d=new Date(2026,10,2,23,59);expect(localDay(d)).toBe('2026-11-02');});
});
