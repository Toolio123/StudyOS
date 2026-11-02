import { z } from 'zod';
import { createEmptyCard, fsrs, Rating, type Card as FSRSCard, type Grade } from 'ts-fsrs';

export const ALGORITHM = 'ts-fsrs@5.2.3 / FSRS-6';
export const scheduler = fsrs({request_retention:0.9, enable_fuzz:false});
const id = z.string().uuid();
const iso = z.string().datetime();
const text = z.string().trim().min(1).max(20000);
const finite = z.number().finite().nonnegative();
export const stateSchema = z.object({due:iso,stability:finite,difficulty:z.number().min(0).max(10),elapsed_days:finite,scheduled_days:finite,reps:z.number().int().nonnegative(),lapses:z.number().int().nonnegative(),learning_steps:z.number().int().nonnegative(),state:z.number().int().min(0).max(3),last_review:iso.optional()});
export type Schedule = z.infer<typeof stateSchema>;
export const projectSchema = z.object({id,title:text,description:z.string().max(20000),createdAt:iso});
export const cardSchema = z.object({id,projectId:id,front:text,back:text,tags:z.array(z.string().max(100)).max(100),createdAt:iso,schedule:stateSchema});
export const reviewSchema = z.object({id,cardId:id,projectId:id,at:iso,rating:z.number().int().min(1).max(4),algorithm:z.literal(ALGORITHM),before:stateSchema,after:stateSchema});
export function validDay(value:string) { const date=new Date(`${value}T12:00:00Z`); return Number.isFinite(+date) && date.toISOString().slice(0,10)===value; }
export const examSchema = z.object({id,projectId:id,title:text,date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(validDay,'Ungültiger Kalendertag'),createdAt:iso});
export type Project = z.infer<typeof projectSchema>;
export type StudyCard = z.infer<typeof cardSchema>;
export type Review = z.infer<typeof reviewSchema>;
export type Exam = z.infer<typeof examSchema>;
export function storeState(card:FSRSCard):Schedule {return stateSchema.parse({...card,due:card.due.toISOString(),last_review:card.last_review?.toISOString()});}
export function loadState(card:Schedule):FSRSCard {return {...card,due:new Date(card.due),last_review:card.last_review?new Date(card.last_review):undefined};}
export function newSchedule(now=new Date()) {return storeState(createEmptyCard(now));}
export function nextSchedule(card:Schedule,rating:number,now=new Date()) {
  if (![Rating.Again,Rating.Hard,Rating.Good,Rating.Easy].includes(rating)) throw new Error('Ungültige Bewertung.');
  if (card.last_review && +now<+new Date(card.last_review)) throw new Error('Die Uhr liegt vor der letzten Wiederholung. Bitte Systemzeit prüfen.');
  return storeState(scheduler.next(loadState(card),now,rating as Grade).card);
}
export function localDay(now=new Date()) {return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;}
export const backupSchema=z.object({format:z.literal('StudyOS'),version:z.literal(1),exportedAt:iso,projects:z.array(projectSchema).max(10000),cards:z.array(cardSchema).max(100000),reviews:z.array(reviewSchema).max(500000),exams:z.array(examSchema).max(10000)});
export type Backup=z.infer<typeof backupSchema>;
export function validateBackup(input:unknown):Backup {
  const data=backupSchema.parse(input);
  for(const rows of [data.projects,data.cards,data.reviews,data.exams]) {if(new Set(rows.map(x=>x.id)).size!==rows.length) throw new Error('Doppelte IDs im Backup.');}
  const projects=new Set(data.projects.map(x=>x.id)); const cards=new Map(data.cards.map(x=>[x.id,x]));
  for(const row of [...data.cards,...data.exams,...data.reviews]) if(!projects.has(row.projectId)) throw new Error('Projektverweis fehlt.');
  for(const review of data.reviews) if(cards.get(review.cardId)?.projectId!==review.projectId) throw new Error('Kartenverweis fehlt oder ist widersprüchlich.');
  return data;
}
export type TSVCard={front:string;back:string;tags:string[]};
export function parseTSV(source:string):TSVCard[] {
  const rows:TSVCard[]=[];
  for(const [index,line] of source.replace(/^\uFEFF/,'').split(/\r?\n/).entries()) {
    if(!line.trim()) continue;
    if(line.startsWith('#')) {if(/^#html:(true|1)/i.test(line)) throw new Error('Bitte in Anki ohne HTML exportieren.'); continue;}
    const fields=line.split('\t');
    if(fields.length<2||fields.length>3||!fields[0].trim()||!fields[1].trim()) throw new Error(`Zeile ${index+1}: Erwartet werden Frage, Antwort und optional Tags, durch Tab getrennt.`);
    rows.push({front:text.parse(fields[0]),back:text.parse(fields[1]),tags:(fields[2]??'').trim().split(/\s+/).filter(Boolean)});
  }
  if(!rows.length) throw new Error('Keine Textkarten gefunden.');
  if(rows.length>10000) throw new Error('Maximal 10 000 Karten pro Textimport.');
  return rows;
}
export function exportTSV(cards:StudyCard[]) {
  const clean=(s:string)=>s.replace(/[\t\r\n]+/g,' ');
  return '#separator:Tab\n#html:false\n#tags column:3\n'+cards.map(c=>[clean(c.front),clean(c.back),c.tags.map(clean).join(' ')].join('\t')).join('\n');
}
