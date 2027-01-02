// What a group's store link adds on top of the shared tagged links (worker/refs.ts): the member benefit.
// group_benefits has a row only for groups the owner changed. No row means the starting extra (GROUP_START).
// @ts-ignore plain JS module shared with the cart page
import {GROUP_START,readBenefit} from '../shop/groups.mjs';
type Stmt={bind:(...a:unknown[])=>Stmt;run:()=>Promise<any>;first:()=>Promise<any>;all:()=>Promise<{results:any[]}>};
type D1={prepare:(q:string)=>Stmt};
const TABLE='CREATE TABLE IF NOT EXISTS group_benefits (code TEXT PRIMARY KEY, benefit TEXT NOT NULL)';

/** The benefit of a live link, 'none' for partners and for any trouble reading it. */
export async function benefitOf(env:{DB?:unknown},ref:{code:string;kind:string}|null):Promise<string>{
  const db=env.DB as D1|undefined;
  if(!db||ref?.kind!=='group') return 'none';
  try{return readBenefit((await db.prepare('SELECT benefit FROM group_benefits WHERE code = ?').bind(ref.code).first())?.benefit??GROUP_START);}
  catch(e){return /no such table/i.test(String(e))?GROUP_START:'none';} // the table is made when the owner first opens the count page
}
export async function allBenefits(db:D1):Promise<Record<string,string>>{
  await db.prepare(TABLE).run();
  return Object.fromEntries((await db.prepare('SELECT code, benefit FROM group_benefits').all()).results.map(r=>[r.code,readBenefit(r.benefit)]));
}
export async function setBenefit(db:D1,code:string,raw:unknown){
  const benefit=readBenefit(raw);
  await db.prepare(TABLE).run();
  await db.prepare("INSERT INTO group_benefits (code, benefit) SELECT code, ? FROM ref_links WHERE code = ? AND kind = 'group' ON CONFLICT(code) DO UPDATE SET benefit = excluded.benefit").bind(benefit,code).run();
}
