import Dexie, { type Table } from 'dexie';
import { ALGORITHM, projectSchema, cardSchema, examSchema, newSchedule, nextSchedule, validateBackup, type Project, type StudyCard, type Review, type Exam, type Backup, type TSVCard } from './core';

export class StudyDB extends Dexie {
  projects!:Table<Project,string>; cards!:Table<StudyCard,string>; reviews!:Table<Review,string>; exams!:Table<Exam,string>;
  constructor(name='StudyOS') {super(name);this.version(1).stores({projects:'id,createdAt',cards:'id,projectId,schedule.due',reviews:'id,cardId,projectId,at',exams:'id,projectId,date'});}
}
export const db=new StudyDB();
export async function addProject(title:string,description:string,database=db) {const row=projectSchema.parse({id:crypto.randomUUID(),title,description,createdAt:new Date().toISOString()}); await database.projects.add(row);return row;}
export async function addCard(projectId:string,front:string,back:string,tags:string[]=[],database=db) {
  const row=cardSchema.parse({id:crypto.randomUUID(),projectId,front,back,tags,createdAt:new Date().toISOString(),schedule:newSchedule()});
  await database.transaction('rw',database.projects,database.cards,async()=>{if(!await database.projects.get(projectId)) throw new Error('Bitte zuerst ein Projekt anlegen.');await database.cards.add(row);});return row;
}
export async function addExam(projectId:string,title:string,date:string,database=db) {
  const row=examSchema.parse({id:crypto.randomUUID(),projectId,title,date,createdAt:new Date().toISOString()});
  await database.transaction('rw',database.projects,database.exams,async()=>{if(!await database.projects.get(projectId)) throw new Error('Projekt fehlt.');await database.exams.add(row);});
}
export async function reviewCard(id:string,rating:number,expectedReps:number,now=new Date(),database=db) {
  return database.transaction('rw',database.cards,database.reviews,async()=>{
    const card=await database.cards.get(id);if(!card) throw new Error('Karte fehlt.');
    if(card.schedule.reps!==expectedReps) throw new Error('Diese Karte wurde bereits bewertet. Bitte neu laden.');
    if(+new Date(card.schedule.due)>+now) throw new Error('Diese Karte ist noch nicht fällig.');
    const after=nextSchedule(card.schedule,rating,now);
    const event:Review={id:crypto.randomUUID(),cardId:id,projectId:card.projectId,at:now.toISOString(),rating,algorithm:ALGORITHM,before:card.schedule,after};
    await database.reviews.add(event);await database.cards.update(id,{schedule:after});return event;
  });
}
export async function makeBackup(database=db):Promise<Backup> {
  return database.transaction('r',database.tables,async()=>({format:'StudyOS',version:1,exportedAt:new Date().toISOString(),projects:await database.projects.toArray(),cards:await database.cards.toArray(),reviews:await database.reviews.toArray(),exams:await database.exams.toArray()}));
}
export async function restoreBackup(input:unknown,database=db) {
  const data=validateBackup(input);
  await database.transaction('rw',database.tables,async()=>{
    for(const table of database.tables) if(await table.count()) throw new Error('Wiederherstellung ist in dieser Version nur in einer leeren StudyOS-Datenbank möglich. Bestehende Daten bleiben erhalten.');
    await database.projects.bulkAdd(data.projects);await database.cards.bulkAdd(data.cards);await database.reviews.bulkAdd(data.reviews);await database.exams.bulkAdd(data.exams);
  });
}
export async function importTSV(projectId:string,rows:TSVCard[],database=db) {
  return database.transaction('rw',database.projects,database.cards,async()=>{
    if(!await database.projects.get(projectId)) throw new Error('Projekt fehlt.');
    const existing=await database.cards.where('projectId').equals(projectId).toArray();
    const keys=new Set(existing.map(c=>JSON.stringify([c.front,c.back])));let added=0;
    for(const row of rows) {const key=JSON.stringify([row.front,row.back]);if(keys.has(key)) continue;
      await database.cards.add(cardSchema.parse({...row,id:crypto.randomUUID(),projectId,createdAt:new Date().toISOString(),schedule:newSchedule()}));keys.add(key);added++;
    }return added;
  });
}
