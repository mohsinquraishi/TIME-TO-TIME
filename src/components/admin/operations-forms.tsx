"use client";
import { useState,type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button,Notice } from "@/components/ui/primitives";
import { submitAdminMutation,useIdempotencyKey } from "./admin-form-utils";
import styles from "./forms.module.css";

type Field={name:string;label:string;kind?:"text"|"number"|"textarea"|"select"|"select-number"|"confirm"|"json";required?:boolean;placeholder?:string;options?:Array<{value:string;label:string}>;defaultValue?:string;hint?:string;min?:number;max?:number};
type Props={action:string;fields:Field[];title:string;submitLabel:string;successText?:string};
function setPath(target:Record<string,unknown>,path:string,value:unknown){const parts=path.split(".");let current=target;for(let i=0;i<parts.length-1;i++){const key=parts[i];if(!key)return;const existing=current[key];if(!existing||typeof existing!=="object"||Array.isArray(existing))current[key]={};current=current[key] as Record<string,unknown>;}const last=parts[parts.length-1];if(last)current[last]=value;}
export function OperationCommandForm({action,fields,title,submitLabel,successText="Saved successfully."}:Props){
 const router=useRouter(),idempotency=useIdempotencyKey();const [values,setValues]=useState<Record<string,string>>(()=>Object.fromEntries(fields.map(field=>[field.name,field.defaultValue??""])));const [fieldErrors,setFieldErrors]=useState<Record<string,string>>({});const [busy,setBusy]=useState(false);const [error,setError]=useState<string|null>(null);const [success,setSuccess]=useState<string|null>(null);
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);setError(null);setSuccess(null);const payload:Record<string,unknown>={action};const invalid:Record<string,string>={};for(const field of fields){const raw=values[field.name]??"";if(field.required&&!raw.trim()){invalid[field.name]=field.label+" is required.";continue;}if(!raw.trim())continue;let value:unknown=raw;if(field.kind==="number"||field.kind==="select-number"){value=Number(raw);if(!Number.isSafeInteger(value)||Number(value)<0){invalid[field.name]=field.label+" must be a non-negative whole number.";continue;}}else if(field.kind==="confirm"){value=raw.trim().toLowerCase()==="true";if(value!==true){invalid[field.name]="Type true to confirm this action.";continue;}}else if(field.kind==="json"){try{value=JSON.parse(raw) as unknown;}catch{invalid[field.name]=field.label+" must contain valid JSON.";continue;}}setPath(payload,field.name,value);}setFieldErrors(invalid);if(Object.keys(invalid).length){setBusy(false);return;}try{await submitAdminMutation("/api/admin/operations","POST",payload,idempotency.forPayload(payload));idempotency.clear();setSuccess(successText);router.refresh();}catch(cause){setError(cause instanceof Error?cause.message:"The operation could not be completed.");}finally{setBusy(false);}}
 function update(field:Field,value:string){setValues(old=>({...old,[field.name]:value}));setFieldErrors(old=>{const next={...old};delete next[field.name];return next;});}
 return (
  <form className={styles.form} onSubmit={submit} aria-label={title}>
   <h3>{title}</h3>
   <div className={styles.grid}>
    {fields.map(field=>{
     const fieldId="operation-"+field.name.replaceAll(".","-");
     const invalid=Boolean(fieldErrors[field.name]);
     const descriptionId=invalid?fieldId+"-error":undefined;
     return (
      <div className={styles.field} key={field.name}>
       <label htmlFor={fieldId}>{field.label}</label>
       {field.kind==="select"||field.kind==="select-number"?
        <select id={fieldId} required={field.required} aria-invalid={invalid} aria-describedby={descriptionId} value={values[field.name]??""} onChange={event=>update(field,event.target.value)}>
         <option value="">Select…</option>
         {field.options?.map(option=><option key={option.value} value={option.value}>{option.label}</option>)}
        </select>:
        field.kind==="textarea"||field.kind==="json"?
         <textarea id={fieldId} required={field.required} aria-invalid={invalid} aria-describedby={descriptionId} value={values[field.name]??""} placeholder={field.placeholder} onChange={event=>update(field,event.target.value)} spellCheck={field.kind!=="json"}/>:
         <input id={fieldId} required={field.required} aria-invalid={invalid} aria-describedby={descriptionId} type={field.kind==="number"?"number":"text"} min={field.min} max={field.max} value={values[field.name]??""} placeholder={field.placeholder} onChange={event=>update(field,event.target.value)}/>}
       {invalid?<small id={fieldId+"-error"} role="alert">{fieldErrors[field.name]}</small>:field.hint?<small>{field.hint}</small>:null}
      </div>
     );
    })}
   </div>
   {error?<Notice tone="error">{error}</Notice>:null}
   {success?<Notice tone="success">{success}</Notice>:null}
   <Button type="submit" disabled={busy}>{busy?"Saving…":submitLabel}</Button>
  </form>
 );
}

export function EnquiryTransitionForm({enquiryId,currentStatus}:{enquiryId:string;currentStatus:string}){const transitions:Record<string,string[]>={new:["contacted","requirements_pending","not_proceeding"],contacted:["requirements_pending","feasibility_checking","quotation_pending","not_proceeding"],requirements_pending:["contacted","feasibility_checking","quotation_pending","not_proceeding"],feasibility_checking:["requirements_pending","quotation_pending","not_proceeding"],quotation_pending:["quotation_sent","not_proceeding"],quotation_sent:["awaiting_customer_decision","quotation_pending","not_proceeding"],awaiting_customer_decision:["approved","quotation_pending","not_proceeding"],approved:["not_proceeding"]};const options=(transitions[currentStatus]??[]).map(value=>({value,label:value.replaceAll("_"," ")}));if(!options.length)return null;return <OperationCommandForm action="enquiry.transition" title="Update enquiry stage" submitLabel="Save stage" successText="Enquiry stage updated." fields={[{name:"enquiryId",label:"Enquiry ID",defaultValue:enquiryId,required:true},{name:"toStatus",label:"Next stage",kind:"select",required:true,options},{name:"reason",label:"Reason (required when not proceeding)",kind:"textarea"}]}/>;}
export function EnquiryAssignForm({enquiryId,admins,currentAdminUid}:{enquiryId:string;admins:Array<{value:string;label:string}>;currentAdminUid?:string}){return <OperationCommandForm action="enquiry.assign" title="Assign enquiry" submitLabel="Save assignment" fields={[{name:"enquiryId",label:"Enquiry ID",defaultValue:enquiryId,required:true},{name:"assignedAdminUid",label:"Assign to administrator",kind:"select",required:true,defaultValue:currentAdminUid??"",options:admins}]}/>;}
export function EnquiryLinkCustomerForm({enquiryId,customers}:{enquiryId:string;customers:Array<{value:string;label:string}>}){return <OperationCommandForm action="enquiry.linkCustomer" title="Link to existing customer" submitLabel="Link customer" fields={[{name:"enquiryId",label:"Enquiry ID",defaultValue:enquiryId,required:true},{name:"customerId",label:"Customer",kind:"select",required:true,options:customers}]}/>;}
export function CustomerMergeForm({sourceCustomerId,targetCustomerId}:{sourceCustomerId:string;targetCustomerId:string}){return <OperationCommandForm action="customer.merge" title="Merge duplicate customer" submitLabel="Confirm merge" fields={[{name:"sourceCustomerId",label:"Duplicate/source customer ID",defaultValue:sourceCustomerId,required:true},{name:"targetCustomerId",label:"Keep/target customer ID",defaultValue:targetCustomerId,required:true},{name:"confirm",label:"Confirm merge",kind:"confirm",required:true,placeholder:"Type true"}]}/>;}
type QuoteDraftLine={productCategory:""|"stencils"|"motor_covers"|"chimneys";description:string;quantity:string;unit:string;unitRateMinor:string;discountMinor:string;hp:string;feasibilityId:string;sizeInches:string;largerSizeRequested:boolean;measurementVersionId:string};
function newQuoteDraftLine():QuoteDraftLine{return{productCategory:"",description:"",quantity:"",unit:"",unitRateMinor:"",discountMinor:"0",hp:"",feasibilityId:"",sizeInches:"",largerSizeRequested:false,measurementVersionId:""};}
export function QuoteCreateForm({customers,enquiries}:{customers:Array<{value:string;label:string}>;enquiries:Array<{value:string;label:string;customerId:string|null;status:string}>}){
 const router=useRouter(),idempotency=useIdempotencyKey();
 const [customerId,setCustomerId]=useState(""),[enquiryId,setEnquiryId]=useState(""),[contactId,setContactId]=useState(""),[locationId,setLocationId]=useState("");
 const [currencyCode,setCurrencyCode]=useState(""),[currencyPrecision,setCurrencyPrecision]=useState(""),[additionalChargesMinor,setAdditionalChargesMinor]=useState("0"),[overallDiscountMinor,setOverallDiscountMinor]=useState("0"),[validUntil,setValidUntil]=useState(""),[terms,setTerms]=useState("");
 const [lines,setLines]=useState<QuoteDraftLine[]>([newQuoteDraftLine()]),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[success,setSuccess]=useState<string|null>(null);
 const availableEnquiries=enquiries.filter(item=>item.customerId===customerId&&!["not_proceeding","converted_to_order"].includes(item.status));
 function updateLine(index:number,patch:Partial<QuoteDraftLine>){setLines(old=>old.map((line,i)=>i===index?{...line,...patch}:line));}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setError(null);setSuccess(null);
  try{
   if(!customerId)throw new Error("Choose an active customer.");
   const code=currencyCode.trim().toUpperCase();if(!/^[A-Z]{3}$/.test(code))throw new Error("Enter the owner-approved three-letter currency code.");
   const precision=Number(currencyPrecision);if(![0,2,3].includes(precision))throw new Error("Choose the currency decimal precision.");
   if(!lines.length)throw new Error("Add at least one quotation item.");
   const parsedLines=lines.map((line,index)=>{
    if(!line.productCategory)throw new Error(`Choose a product category for item ${index+1}.`);if(!line.description.trim()||!line.unit.trim())throw new Error(`Complete the description and unit for item ${index+1}.`);
    const quantity=Number(line.quantity),unitRateMinor=Number(line.unitRateMinor),discountMinor=line.discountMinor.trim()?Number(line.discountMinor):0;
    if(!Number.isSafeInteger(quantity)||quantity<1)throw new Error(`Item ${index+1}: quantity must be a positive whole number.`);
    if(!Number.isSafeInteger(unitRateMinor)||unitRateMinor<0)throw new Error(`Item ${index+1}: enter the actual agreed unit rate in smallest currency unit.`);
    if(!Number.isSafeInteger(discountMinor)||discountMinor<0||discountMinor>quantity*unitRateMinor)throw new Error(`Item ${index+1}: discount must be a valid non-negative amount not exceeding the line value.`);
    const specifications:Record<string,unknown>={};
    if(line.productCategory==="motor_covers"){
     const hp=Number(line.hp);if(![0.5,1,1.5,2].includes(hp))throw new Error(`Item ${index+1}: choose 0.5, 1, 1.5 or 2 HP.`);specifications.hp=hp;
    }else if(line.productCategory==="stencils"){
     const sizeInches=Number(line.sizeInches);if(!line.feasibilityId.trim()||!Number.isFinite(sizeInches)||sizeInches<0.5||(sizeInches>24&&!line.largerSizeRequested))throw new Error(`Item ${index+1}: enter the current feasibility ID and a valid stencil size; sizes above 24 inches must be marked as a larger-size request.`);specifications.feasibilityId=line.feasibilityId.trim();specifications.sizeInches=sizeInches;if(line.largerSizeRequested)specifications.largerSizeRequested=true;
    }else if(line.productCategory==="chimneys"){
     if(!line.measurementVersionId.trim())throw new Error(`Item ${index+1}: enter the completed Hyderabad chimney measurement version ID.`);specifications.measurementVersionId=line.measurementVersionId.trim();
    }else{throw new Error(`Item ${index+1}: choose a valid product category.`);}
    return{productCategory:line.productCategory,description:line.description.trim(),quantity,unit:line.unit.trim(),unitRateMinor,discountMinor,specifications};
   });
   if(parsedLines.some(line=>line.productCategory!=="motor_covers")&&!enquiryId)throw new Error("Select the linked enquiry for stencil and chimney quotations.");
   const charges=Number(additionalChargesMinor),discount=Number(overallDiscountMinor);if(!Number.isSafeInteger(charges)||charges<0||!Number.isSafeInteger(discount)||discount<0)throw new Error("Additional charges and overall discount must be non-negative whole minor-unit amounts.");
   const payload={action:"quote.create",data:{customerId,...(enquiryId?{enquiryId}:{}),...(contactId.trim()?{contactId:contactId.trim()}:{}),...(locationId.trim()?{locationId:locationId.trim()}:{}),currencyCode:code,currencyPrecision:precision,lines:parsedLines,additionalChargesMinor:charges,overallDiscountMinor:discount,...(validUntil?{validUntil}:{}),...(terms.trim()?{terms:terms.trim()}:{})}};
   setBusy(true);await submitAdminMutation("/api/admin/operations","POST",payload,idempotency.forPayload(payload));idempotency.clear();setSuccess("Quotation draft created.");router.refresh();
  }catch(cause){setError(cause instanceof Error?cause.message:"The quotation could not be created.");}
  finally{setBusy(false);}
 }
 return <form className={styles.form} onSubmit={submit} aria-label="Create quotation draft">
  <h3>Create quotation draft</h3>
  <div className={styles.grid}>
   <label className={styles.field}>Customer<select required value={customerId} onChange={event=>{setCustomerId(event.target.value);setEnquiryId("");}}><option value="">Select active customer…</option>{customers.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
   <label className={styles.field}>Related enquiry (required for stencil/chimney)<select value={enquiryId} onChange={event=>setEnquiryId(event.target.value)}><option value="">No linked enquiry / direct motor-cover quote</option>{availableEnquiries.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
   <label className={styles.field}>Customer contact ID (optional)<input value={contactId} onChange={event=>setContactId(event.target.value)} placeholder="Optional internal contact ID"/></label>
   <label className={styles.field}>Customer location ID (optional)<input value={locationId} onChange={event=>setLocationId(event.target.value)} placeholder="Optional internal location ID"/></label>
   <label className={styles.field}>Currency code (no default)<input value={currencyCode} onChange={event=>setCurrencyCode(event.target.value.toUpperCase())} maxLength={3} required placeholder="Owner-approved 3-letter code"/></label>
   <label className={styles.field}>Currency decimal precision<select required value={currencyPrecision} onChange={event=>setCurrencyPrecision(event.target.value)}><option value="">Select precision…</option><option value="0">0 decimals</option><option value="2">2 decimals</option><option value="3">3 decimals</option></select></label>
  </div>
  <section aria-label="Quotation items"><h4>Quotation items</h4>{lines.map((line,index)=><fieldset className={styles.form} key={index}><legend>Item {index+1}</legend><div className={styles.grid}>
   <label className={styles.field}>Product category<select value={line.productCategory} onChange={event=>updateLine(index,{productCategory:event.target.value as QuoteDraftLine["productCategory"]})}><option value="">Select category…</option><option value="motor_covers">Motor cover</option><option value="stencils">GI-sheet stencil</option><option value="chimneys">Custom chimney</option></select></label>
   <label className={styles.field}>Description<input required value={line.description} onChange={event=>updateLine(index,{description:event.target.value})} maxLength={500}/></label>
   <label className={styles.field}>Quantity<input type="number" min={1} step={1} required value={line.quantity} onChange={event=>updateLine(index,{quantity:event.target.value})}/></label>
   <label className={styles.field}>Unit<input required value={line.unit} onChange={event=>updateLine(index,{unit:event.target.value})} maxLength={40} placeholder="piece, set, etc."/></label>
   <label className={styles.field}>Unit rate (smallest currency unit)<input type="number" min={0} step={1} required value={line.unitRateMinor} onChange={event=>updateLine(index,{unitRateMinor:event.target.value})}/></label>
   <label className={styles.field}>Line discount (smallest currency unit)<input type="number" min={0} step={1} value={line.discountMinor} onChange={event=>updateLine(index,{discountMinor:event.target.value})}/></label>
   {line.productCategory==="motor_covers"?<label className={styles.field}>Motor power<select required value={line.hp} onChange={event=>updateLine(index,{hp:event.target.value})}><option value="">Select HP…</option>{["0.5","1","1.5","2"].map(value=><option key={value} value={value}>{value} HP</option>)}</select></label>:null}
   {line.productCategory==="stencils"?<><label className={styles.field}>Latest feasibility record ID<input required value={line.feasibilityId} onChange={event=>updateLine(index,{feasibilityId:event.target.value})}/></label><label className={styles.field}>Stencil size (inches)<input type="number" min={0.5} step="0.1" required value={line.sizeInches} onChange={event=>updateLine(index,{sizeInches:event.target.value})}/></label><label className={styles.checkbox}><input type="checkbox" checked={line.largerSizeRequested} onChange={event=>updateLine(index,{largerSizeRequested:event.target.checked})}/> Larger-than-24-inch size requested</label></>:null}
   {line.productCategory==="chimneys"?<label className={styles.field}>Latest completed Hyderabad measurement version ID<input required value={line.measurementVersionId} onChange={event=>updateLine(index,{measurementVersionId:event.target.value})}/></label>:null}
  </div>{lines.length>1?<button type="button" onClick={()=>setLines(old=>old.filter((_,i)=>i!==index))}>Remove item</button>:null}</fieldset>)}
  <button type="button" onClick={()=>setLines(old=>[...old,newQuoteDraftLine()])}>Add another item</button></section>
  <div className={styles.grid}>
   <label className={styles.field}>Additional charges (smallest currency unit)<input type="number" min={0} step={1} value={additionalChargesMinor} onChange={event=>setAdditionalChargesMinor(event.target.value)}/></label>
   <label className={styles.field}>Overall discount (smallest currency unit)<input type="number" min={0} step={1} value={overallDiscountMinor} onChange={event=>setOverallDiscountMinor(event.target.value)}/></label>
   <label className={styles.field}>Valid until<input type="date" value={validUntil} onChange={event=>setValidUntil(event.target.value)}/></label>
   <label className={styles.field}>Commercial terms entered by admin<textarea value={terms} onChange={event=>setTerms(event.target.value)} maxLength={2000}/></label>
  </div>
  {error?<p role="alert">{error}</p>:null}{success?<Notice tone="success">{success}</Notice>:null}
  <Button type="submit" disabled={busy||customers.length===0}>{busy?"Saving…":"Create quotation draft"}</Button>
 </form>;
}
export function QuoteRevisionForm({quoteId,currentVersion}:{quoteId:string;currentVersion:Record<string,unknown>}){return <OperationCommandForm action="quote.revise" title="Create a new quotation version" submitLabel="Create revision" successText="New quotation draft version created." fields={[{name:"quoteId",label:"Quote ID",defaultValue:quoteId,required:true},{name:"data.currencyCode",label:"Currency code (3 letters)",defaultValue:String(currentVersion.currencyCode??""),required:true},{name:"data.currencyPrecision",label:"Currency decimal precision",kind:"select-number",defaultValue:String(currentVersion.currencyPrecision??""),required:true,options:[{value:"0",label:"0 decimals"},{value:"2",label:"2 decimals"},{value:"3",label:"3 decimals"}]},{name:"data.lines",label:"Revised quotation lines (edit the current version)",kind:"json",required:true,defaultValue:JSON.stringify(currentVersion.lines??[],null,2)??"[]"},{name:"data.additionalChargesMinor",label:"Additional charges (smallest currency unit)",kind:"number",defaultValue:String(currentVersion.additionalChargesMinor??0),min:0},{name:"data.overallDiscountMinor",label:"Overall discount (smallest currency unit)",kind:"number",defaultValue:String(currentVersion.overallDiscountMinor??0),min:0},{name:"data.validUntil",label:"Valid until (YYYY-MM-DD)",defaultValue:typeof currentVersion.validUntil==="string"?currentVersion.validUntil:""},{name:"data.terms",label:"Commercial terms",kind:"textarea",defaultValue:typeof currentVersion.terms==="string"?currentVersion.terms:""},{name:"data.reason",label:"Revision reason",kind:"textarea",required:true}]}/>;}
export function QuoteIssueForm({quoteId,versionId}:{quoteId:string;versionId:string}){return <OperationCommandForm action="quote.issue" title="Issue quotation version" submitLabel="Issue version" fields={[{name:"quoteId",label:"Quote ID",defaultValue:quoteId,required:true},{name:"quoteVersionId",label:"Version ID",defaultValue:versionId,required:true},{name:"confirmIssue",label:"Confirm issue",kind:"confirm",required:true,placeholder:"Type true"}]}/>;}
export function QuoteDecisionForm({quoteId,versionId}:{quoteId:string;versionId:string}){return <OperationCommandForm action="quote.decision" title="Record customer decision for exact version" submitLabel="Record decision" fields={[{name:"quoteId",label:"Quote ID",defaultValue:quoteId,required:true},{name:"quoteVersionId",label:"Quote version ID",defaultValue:versionId,required:true},{name:"decision",label:"Decision",kind:"select",required:true,options:[{value:"approved",label:"Approved"},{value:"rejected",label:"Rejected"}]},{name:"confirmDecision",label:"Confirm recorded customer decision",kind:"confirm",required:true,placeholder:"Type true"},{name:"method",label:"Approval method",kind:"select",required:true,options:["in_person","phone","whatsapp","email","written","other"].map(value=>({value,label:value.replaceAll("_"," ")}))},{name:"notes",label:"Notes",kind:"textarea"},{name:"evidenceReference",label:"Evidence reference (if available)"}]}/>;}
export function QuoteConvertForm({quoteId,versionId}:{quoteId:string;versionId:string}){return <OperationCommandForm action="quote.convert" title="Convert approved quote to order" submitLabel="Create order" fields={[{name:"quoteId",label:"Quote ID",defaultValue:quoteId,required:true},{name:"quoteVersionId",label:"Approved version ID",defaultValue:versionId,required:true},{name:"confirmConversion",label:"Confirm order creation",kind:"confirm",required:true,placeholder:"Type true"},{name:"orderNotes",label:"Order notes",kind:"textarea"}]}/>;}
export function FeasibilityForm({enquiryId}:{enquiryId:string}){return <OperationCommandForm action="stencil.feasibility" title="Record stencil feasibility" submitLabel="Save assessment" fields={[{name:"enquiryId",label:"Enquiry ID",defaultValue:enquiryId,required:true},{name:"outcome",label:"Outcome",kind:"select",required:true,options:[{value:"feasible",label:"Feasible"},{value:"feasible_with_changes",label:"Feasible with changes"},{value:"not_feasible",label:"Not feasible"}]},{name:"findings",label:"Assessment findings",kind:"textarea",required:true},{name:"constraints",label:"Constraints",kind:"textarea"}]}/>;}
type ChimneyMeasurementRow={label:string;value:string};
export function ChimneyMeasurementForm({customerId,enquiryId,orderItemId}:{customerId:string;enquiryId:string;orderItemId?:string}){
 const router=useRouter(),idempotency=useIdempotencyKey();
 const [siteCity,setSiteCity]=useState("Hyderabad"),[siteAddress,setSiteAddress]=useState(""),[visitAt,setVisitAt]=useState(""),[unit,setUnit]=useState(""),[notes,setNotes]=useState("");
 const [measurements,setMeasurements]=useState<ChimneyMeasurementRow[]>([{label:"",value:""}]),[busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[success,setSuccess]=useState<string|null>(null);
 function updateMeasurement(index:number,patch:Partial<ChimneyMeasurementRow>){setMeasurements(old=>old.map((row,i)=>i===index?{...row,...patch}:row));}
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError(null);setSuccess(null);
  try{
   const date=new Date(visitAt);if(!visitAt||!Number.isFinite(date.getTime()))throw new Error("Enter the actual site-visit date and time.");
   if(!siteCity.trim()||!siteAddress.trim())throw new Error("Enter the measured site's city and address.");
   if(!unit)throw new Error("Choose the unit used for these measurements.");
   if(!measurements.length)throw new Error("Add at least one actual measurement.");
   const values=measurements.map((row,index)=>{const value=Number(row.value);if(!row.label.trim()||!Number.isFinite(value)||value<=0||value>100000)throw new Error(`Measurement ${index+1}: enter a label and an actual positive value.`);return{label:row.label.trim(),value};});
   const data={customerId,enquiryId,...(orderItemId?{orderItemId}:{}),siteCity:siteCity.trim(),siteAddress:siteAddress.trim(),visitAt:date.toISOString(),unit,measurements:values,...(notes.trim()?{notes:notes.trim()}:{})};
   const payload={action:"chimney.measurement",data};
   await submitAdminMutation("/api/admin/operations","POST",payload,idempotency.forPayload(payload));idempotency.clear();setSuccess("Measurement version saved.");router.refresh();
  }catch(cause){setError(cause instanceof Error?cause.message:"The measurement could not be saved.");}
  finally{setBusy(false);}
 }
 return <form className={styles.form} onSubmit={submit} aria-label={orderItemId?"Record order-item chimney remeasurement":"Record Hyderabad chimney site measurement"}>
  <h3>{orderItemId?"Record order-item remeasurement":"Record Hyderabad site measurement"}</h3>
  <div className={styles.grid}>
   <label className={styles.field}>Site city<input required value={siteCity} onChange={event=>setSiteCity(event.target.value)} maxLength={100}/></label>
   <label className={styles.field}>Site address<input required value={siteAddress} onChange={event=>setSiteAddress(event.target.value)} maxLength={1000}/></label>
   <label className={styles.field}>Actual visit date and time<input type="datetime-local" required value={visitAt} onChange={event=>setVisitAt(event.target.value)}/></label>
   <label className={styles.field}>Measurement unit<select required value={unit} onChange={event=>setUnit(event.target.value)}><option value="">Select unit…</option><option value="mm">Millimetres</option><option value="cm">Centimetres</option><option value="inch">Inches</option></select></label>
  </div>
  <section aria-label="Measured dimensions"><h4>Measured dimensions</h4>{measurements.map((row,index)=><fieldset className={styles.fieldset} key={index}><legend>Measurement {index+1}</legend><label className={styles.field}>Dimension label<input required value={row.label} onChange={event=>updateMeasurement(index,{label:event.target.value})} maxLength={100} placeholder="Enter the actual dimension name"/></label><label className={styles.field}>Measured value<input type="number" required min="0.000001" max={100000} step="any" value={row.value} onChange={event=>updateMeasurement(index,{value:event.target.value})}/></label>{measurements.length>1?<button type="button" onClick={()=>setMeasurements(old=>old.filter((_,i)=>i!==index))}>Remove measurement</button>:null}</fieldset>)}<button type="button" onClick={()=>setMeasurements(old=>[...old,{label:"",value:""}])} disabled={measurements.length>=40}>Add another measurement</button></section>
  <label className={styles.field}>Notes (optional)<textarea value={notes} onChange={event=>setNotes(event.target.value)} maxLength={2000}/></label>
  {error?<p role="alert">{error}</p>:null}{success?<Notice tone="success">{success}</Notice>:null}
  <Button type="submit" disabled={busy}>{busy?"Saving…":"Save measurement version"}</Button>
 </form>;
}
export function StencilPaymentForm({orderItemId}:{orderItemId:string}){return <OperationCommandForm action="stencil.payment" title="Admin-confirmed payment gate (not a finance entry)" submitLabel="Record confirmation" fields={[{name:"orderItemId",label:"Order item ID",defaultValue:orderItemId,required:true},{name:"confirmed",label:"Confirm payment received",kind:"confirm",required:true,placeholder:"Type true"},{name:"reference",label:"Actual reference recorded by admin",required:true},{name:"notes",label:"Notes",kind:"textarea"}]}/>;}
export function ItemStageForm({orderItemId,category,stage}:{orderItemId:string;category:string;stage:string}){const next:Record<string,Record<string,string[]>>={stencils:{payment_confirmation:["design_pending"],design_pending:["designing"],designing:["design_approval","manufacturing"],design_approval:["manufacturing"],manufacturing:["quality_check"]},motor_covers:{order_confirmed:["manufacturing_preparation"],manufacturing_preparation:["quality_check"]},chimneys:{measured:["manufacturing"],manufacturing:["quality_check"]}};const options=(next[category]?.[stage]??[]).map(value=>({value,label:value.replaceAll("_"," ")}));if(!options.length)return null;return <OperationCommandForm action="item.stage" title="Advance production stage" submitLabel="Advance stage" fields={[{name:"orderItemId",label:"Order item ID",defaultValue:orderItemId,required:true},{name:"toStage",label:"Next permitted stage",kind:"select",required:true,options},{name:"reason",label:"Reason",kind:"textarea"}]}/>;}
export function QualityCheckForm({orderItemId}:{orderItemId:string}){return <OperationCommandForm action="item.quality" title="Record quality check" submitLabel="Save quality result" fields={[{name:"orderItemId",label:"Order item ID",defaultValue:orderItemId,required:true},{name:"result",label:"Result",kind:"select",required:true,options:[{value:"passed",label:"Passed"},{value:"failed",label:"Failed — send to rework"}]},{name:"findings",label:"Findings",kind:"textarea",required:true}]}/>;}
export function MotorTransportForm({orderItemId}:{orderItemId:string}){return <OperationCommandForm action="motor.transport" title="Arrange customer-paid bulk transport" submitLabel="Record transport" fields={[{name:"orderItemId",label:"Order item ID",defaultValue:orderItemId,required:true},{name:"provider",label:"Provider",kind:"select",required:true,options:[{value:"porter",label:"Porter (manually arranged)"},{value:"other",label:"Other manual transport"}]},{name:"customerPaid",label:"Customer pays transport",kind:"confirm",required:true,placeholder:"Type true"},{name:"confirmArrangement",label:"Confirm manual transport arrangement",kind:"confirm",required:true,placeholder:"Type true"},{name:"reference",label:"Transport reference"},{name:"notes",label:"Notes",kind:"textarea"}]}/>;}
export function ItemCancelForm({orderItemId}:{orderItemId:string}){return <OperationCommandForm action="item.cancel" title="Cancel item quantity" submitLabel="Record cancellation" fields={[{name:"orderItemId",label:"Order item ID",defaultValue:orderItemId,required:true},{name:"quantity",label:"Quantity",kind:"number",required:true,min:1},{name:"reason",label:"Reason",kind:"textarea",required:true},{name:"confirmCancellation",label:"Confirm quantity cancellation",kind:"confirm",required:true,placeholder:"Type true"}]}/>;}
export function ItemChangeRequestForm({orderItemId,category,currentSpecifications}:{orderItemId:string;category:string;currentSpecifications:Record<string,unknown>}){
 const router=useRouter(),idempotency=useIdempotencyKey();
 const [hp,setHp]=useState(String(currentSpecifications.hp??"")),[feasibilityId,setFeasibilityId]=useState(String(currentSpecifications.feasibilityId??"")),[sizeInches,setSizeInches]=useState(String(currentSpecifications.sizeInches??"")),[largerSizeRequested,setLargerSizeRequested]=useState(currentSpecifications.largerSizeRequested===true),[measurementVersionId,setMeasurementVersionId]=useState(String(currentSpecifications.measurementVersionId??"")),[reason,setReason]=useState("");
 const [busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[success,setSuccess]=useState<string|null>(null);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError(null);setSuccess(null);
  try{
   let proposedSpecifications:Record<string,unknown>;
   if(category==="motor_covers"){const value=Number(hp);if(![0.5,1,1.5,2].includes(value))throw new Error("Choose a confirmed motor-cover HP variant.");proposedSpecifications={hp:value};}
   else if(category==="stencils"){const size=Number(sizeInches);if(!feasibilityId.trim()||!Number.isFinite(size)||size<0.5||(size>24&&!largerSizeRequested))throw new Error("Enter the current feasibility record and a valid stencil size.");proposedSpecifications={feasibilityId:feasibilityId.trim(),sizeInches:size,...(largerSizeRequested?{largerSizeRequested:true}:{})};}
   else if(category==="chimneys"){if(!measurementVersionId.trim())throw new Error("Enter the completed current Hyderabad measurement version ID.");proposedSpecifications={measurementVersionId:measurementVersionId.trim()};}
   else throw new Error("This product category cannot use the specification-change workflow.");
   if(!reason.trim())throw new Error("Enter the reason for the requested change.");
   const payload={action:"item.changeRequest",data:{orderItemId,proposedSpecifications,reason:reason.trim()}};
   await submitAdminMutation("/api/admin/operations","POST",payload,idempotency.forPayload(payload));idempotency.clear();setSuccess("Specification change request recorded.");router.refresh();
  }catch(cause){setError(cause instanceof Error?cause.message:"The change request could not be saved.");}
  finally{setBusy(false);}
 }
 return <form className={styles.form} onSubmit={submit} aria-label="Request order item specification change"><h3>Request specification change</h3>
  {category==="motor_covers"?<label className={styles.field}>Requested motor power<select required value={hp} onChange={event=>setHp(event.target.value)}><option value="">Select HP…</option>{["0.5","1","1.5","2"].map(value=><option key={value} value={value}>{value} HP</option>)}</select></label>:null}
  {category==="stencils"?<div className={styles.grid}><label className={styles.field}>Latest feasibility record ID<input required value={feasibilityId} onChange={event=>setFeasibilityId(event.target.value)}/></label><label className={styles.field}>Requested size (inches)<input type="number" min={0.5} step="0.1" required value={sizeInches} onChange={event=>setSizeInches(event.target.value)}/></label><label className={styles.checkbox}><input type="checkbox" checked={largerSizeRequested} onChange={event=>setLargerSizeRequested(event.target.checked)}/> Larger-than-24-inch size requested</label></div>:null}
  {category==="chimneys"?<label className={styles.field}>Latest completed Hyderabad measurement version ID<input required value={measurementVersionId} onChange={event=>setMeasurementVersionId(event.target.value)}/></label>:null}
  <label className={styles.field}>Reason for change<textarea required value={reason} onChange={event=>setReason(event.target.value)} maxLength={2000}/></label>
  {error?<p role="alert">{error}</p>:null}{success?<Notice tone="success">{success}</Notice>:null}
  <Button type="submit" disabled={busy}>{busy?"Saving…":"Submit change request"}</Button>
 </form>;
}
export function ItemChangeDecisionForm({changeRequestId}:{changeRequestId:string}){return <OperationCommandForm action="item.changeDecision" title="Decide specification change" submitLabel="Record customer decision" fields={[{name:"changeRequestId",label:"Change request ID",defaultValue:changeRequestId,required:true},{name:"decision",label:"Decision",kind:"select",required:true,options:[{value:"approved",label:"Approved"},{value:"rejected",label:"Rejected"}]},{name:"confirmDecision",label:"Confirm specification change decision",kind:"confirm",required:true,placeholder:"Type true"},{name:"method",label:"Customer approval method",kind:"select",required:true,options:["in_person","phone","whatsapp","email","written","other"].map(value=>({value,label:value.replaceAll("_"," ")}))},{name:"notes",label:"Notes",kind:"textarea"},{name:"evidenceReference",label:"Evidence reference"}]}/>;}
export function FulfilmentForm({orderId,orderItemId}:{orderId:string;orderItemId:string}){
 const router=useRouter(),idempotency=useIdempotencyKey();
 const [method,setMethod]=useState(""),[fulfilledAt,setFulfilledAt]=useState(""),[recipient,setRecipient]=useState(""),[destination,setDestination]=useState(""),[quantity,setQuantity]=useState(""),[notes,setNotes]=useState(""),[proofReference,setProofReference]=useState(""),[confirmed,setConfirmed]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState<string|null>(null),[success,setSuccess]=useState<string|null>(null);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError(null);setSuccess(null);
  try{
   const qty=Number(quantity),date=new Date(fulfilledAt);
   if(!Number.isSafeInteger(qty)||qty<1)throw new Error("Enter a positive whole quantity.");
   if(!fulfilledAt||!Number.isFinite(date.getTime()))throw new Error("Enter the actual collection or delivery date and time.");
   if(!method)throw new Error("Choose collection or delivery.");
   if(!recipient.trim()||!destination.trim())throw new Error("Enter the recipient and destination.");
   if(!confirmed)throw new Error("Confirm that the collection or delivery has actually taken place.");
   const data={orderId,method,fulfilledAt:date.toISOString(),recipient:recipient.trim(),destination:destination.trim(),items:[{orderItemId,quantity:qty}],...(notes.trim()?{notes:notes.trim()}:{}),...(proofReference.trim()?{proofReference:proofReference.trim()}:{})};
   const payload={action:"fulfilment.create",data,confirmFulfilment:true};
   await submitAdminMutation("/api/admin/operations","POST",payload,idempotency.forPayload(payload));idempotency.clear();setSuccess("Fulfilment recorded.");router.refresh();
  }catch(cause){setError(cause instanceof Error?cause.message:"Fulfilment could not be recorded.");}
  finally{setBusy(false);}
 }
 return <form className={styles.form} onSubmit={submit} aria-label="Record collection or delivery">
  <h3>Record collection or delivery</h3><div className={styles.grid}>
   <label className={styles.field}>Method<select required value={method} onChange={event=>setMethod(event.target.value)}><option value="">Choose method…</option><option value="collection">Shop collection</option><option value="delivery">Delivery</option></select></label>
   <label className={styles.field}>Actual date and time<input type="datetime-local" required value={fulfilledAt} onChange={event=>setFulfilledAt(event.target.value)}/></label>
   <label className={styles.field}>Recipient<input required value={recipient} onChange={event=>setRecipient(event.target.value)} maxLength={200}/></label>
   <label className={styles.field}>Destination<input required value={destination} onChange={event=>setDestination(event.target.value)} maxLength={500}/></label>
   <label className={styles.field}>Quantity fulfilled<input type="number" required min={1} step={1} value={quantity} onChange={event=>setQuantity(event.target.value)}/></label>
   <label className={styles.field}>Proof reference (optional)<input value={proofReference} onChange={event=>setProofReference(event.target.value)} maxLength={500}/></label>
   <label className={styles.field}>Notes (optional)<textarea value={notes} onChange={event=>setNotes(event.target.value)} maxLength={2000}/></label>
  </div>
  <label className={styles.checkbox}><input type="checkbox" required checked={confirmed} onChange={event=>setConfirmed(event.target.checked)}/> I confirm this collection or delivery has actually taken place.</label>
  {error?<p role="alert">{error}</p>:null}{success?<Notice tone="success">{success}</Notice>:null}
  <Button type="submit" disabled={busy}>{busy?"Saving…":"Record fulfilment"}</Button>
 </form>;
}
