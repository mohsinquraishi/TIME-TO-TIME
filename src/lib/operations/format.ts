export function formatOperationTimestamp(value:unknown):string{
 let date:Date|null=null;
 if(value instanceof Date)date=value;
 else if(typeof value==="string"){const parsed=new Date(value);if(Number.isFinite(parsed.getTime()))date=parsed;}
 else if(value&&typeof value==="object"){
  const candidate=value as {toDate?:()=>Date;seconds?:number;_seconds?:number};
  if(typeof candidate.toDate==="function"){const parsed=candidate.toDate();if(parsed instanceof Date&&Number.isFinite(parsed.getTime()))date=parsed;}
  else{const seconds=typeof candidate.seconds==="number"?candidate.seconds:candidate._seconds;if(typeof seconds==="number"&&Number.isFinite(seconds))date=new Date(seconds*1000);}
 }
 if(!date)return "Time unavailable";
 return new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(date);
}
