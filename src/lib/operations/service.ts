import "server-only";
import { FieldPath, FieldValue, Timestamp, type DocumentData, type Query, type QueryDocumentSnapshot, type DocumentSnapshot } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { appendAuditEventInTransaction } from "@/lib/audit/audit-event";
import { ApiError } from "@/server/http/errors";
import { assertRecordId, parsePageSize, runIdempotentTransaction } from "@/lib/platform/common";
import { canStartStencilDesign, canTransitionEnquiry, canTransitionItem, calculateQuoteTotals, isAllowedMotorCoverHp, isHyderabadCity, remainingToFulfil, type ProductCategory } from "./domain";
import type { z } from "zod";
import * as schema from "./schemas";

type Actor = { actorUid:string; requestId:string; idempotencyKey:string };
type QuoteInput = z.infer<typeof schema.quoteCreateSchema>;
function appendEvent(tx:import("firebase-admin/firestore").Transaction,input:{entityType:string;entityId:string;action:string;summary:string;actorUid:string;requestId:string;eventCollection?:string;eventData?:Record<string,unknown>}){
 const db=getAdminDb();const activity=db.collection("activityEvents").doc();tx.create(activity,{entityType:input.entityType,entityId:input.entityId,action:input.action,summary:input.summary,actorUid:input.actorUid,requestId:input.requestId,occurredAt:FieldValue.serverTimestamp(),schemaVersion:1});
 appendAuditEventInTransaction(tx,{entityType:input.entityType,entityId:input.entityId,action:input.action,actorUid:input.actorUid,requestId:input.requestId});
 if(input.eventCollection){const event=db.collection(input.eventCollection).doc();tx.create(event,{entityType:input.entityType,entityId:input.entityId,action:input.action,actorUid:input.actorUid,requestId:input.requestId,occurredAt:FieldValue.serverTimestamp(),...(input.eventData??{}),schemaVersion:1});}
}
function asPlain(doc:QueryDocumentSnapshot<DocumentData>){return{id:doc.id,...doc.data()};}
function aggregateOrderStatus(items:Array<{orderedQuantity:number;cancelledQuantity:number;fulfilledQuantity:number}>){if(!items.length)return "in_progress";const resolved=items.every(item=>item.cancelledQuantity+item.fulfilledQuantity>=item.orderedQuantity);if(!resolved)return "in_progress";return items.every(item=>item.cancelledQuantity===item.orderedQuantity&&item.fulfilledQuantity===0)?"cancelled":"completed";}
function ensureDate(value:string){const date=new Date(value);if(!Number.isFinite(date.getTime()))throw new ApiError("VALIDATION_FAILED");return date;}
function assertAmountTotals(data:QuoteInput){try{return calculateQuoteTotals(data.lines,data.additionalChargesMinor,data.overallDiscountMinor);}catch{throw new ApiError("VALIDATION_FAILED");}}
function snapshotCustomer(doc:DocumentSnapshot){return{id:doc.id,customerType:doc.get("customerType"),displayName:doc.get("displayName"),businessName:doc.get("businessName")??null,primaryPhone:doc.get("primaryPhone")??null,email:doc.get("email")??null};}

export async function findCustomerDuplicates(customerId:string){
 assertRecordId(customerId);const db=getAdminDb();const customer=await db.collection("customers").doc(customerId).get();if(!customer.exists)throw new ApiError("NOT_FOUND");
 const phone=String(customer.get("normalizedPhone")??"");const name=String(customer.get("normalizedName")??"");
 const [phoneMatches,nameMatches]=await Promise.all([
  phone?db.collection("customers").where("normalizedPhone","==",phone).limit(11).get():Promise.resolve(null),
  name?db.collection("customers").where("normalizedName","==",name).limit(11).get():Promise.resolve(null),
 ]);
 const map=new Map<string,{id:string;displayName:string;primaryPhone:string|null;reasons:string[]}>();
 for(const [reason,snap] of [["phone",phoneMatches],["name",nameMatches]] as const){for(const doc of snap?.docs??[]){if(doc.id===customerId||doc.get("status")==="merged")continue;const current=map.get(doc.id)??{id:doc.id,displayName:String(doc.get("displayName")??""),primaryPhone:(doc.get("primaryPhone") as string|null)??null,reasons:[]};current.reasons.push(reason);map.set(doc.id,current);}}
 return{sourceCustomerId:customerId,candidates:[...map.values()].slice(0,10)};
}

export async function mergeCustomerRecords(input:{sourceCustomerId:string;targetCustomerId:string}&Actor){
 const {sourceCustomerId,targetCustomerId}=input;assertRecordId(sourceCustomerId);assertRecordId(targetCustomerId);if(sourceCustomerId===targetCustomerId)throw new ApiError("VALIDATION_FAILED");
 const db=getAdminDb();const sourceRef=db.collection("customers").doc(sourceCustomerId);const targetRef=db.collection("customers").doc(targetCustomerId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:"customer.merge",idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{sourceCustomerId,targetCustomerId},execute:async tx=>{
  const [source,target]=await Promise.all([tx.get(sourceRef),tx.get(targetRef)]);if(!source.exists||!target.exists)throw new ApiError("NOT_FOUND");if(source.get("status")==="merged"||target.get("status")!=="active")throw new ApiError("CONFLICT");
  const collections=["customerContacts","customerLocations","enquiries","communications","followUps","quotes","orders"] as const;
  const snapshots=await Promise.all(collections.map(name=>tx.get(db.collection(name).where("customerId","==",sourceCustomerId).limit(101))));
  const refs=snapshots.flatMap(s=>s.docs.map(d=>({ref:d.ref,collection:d.ref.parent.id})));
  if(refs.length>100)throw new ApiError("CONFLICT");
  for(const item of refs)tx.update(item.ref,{customerId:targetCustomerId,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,mergedFromCustomerId:sourceCustomerId});
  tx.update(sourceRef,{status:"merged",mergedIntoCustomerId:targetCustomerId,mergedAt:FieldValue.serverTimestamp(),mergedBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"customer",entityId:targetCustomerId,action:"customer.merged",summary:"Customer records merged",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"customerMergeEvents",eventData:{sourceCustomerId,targetCustomerId,relatedRecordCount:refs.length}});
  return{sourceCustomerId,targetCustomerId,relatedRecordCount:refs.length};
 }});return{...result.value,replayed:result.replayed};
}

export async function transitionEnquiry(input:{enquiryId:string;toStatus:string;reason?:string}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),ref=db.collection("enquiries").doc(input.enquiryId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.transition:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{toStatus:input.toStatus,reason:input.reason??null},execute:async tx=>{
  const snap=await tx.get(ref);if(!snap.exists)throw new ApiError("NOT_FOUND");const from=String(snap.get("status")??"new");
  if(!canTransitionEnquiry(from as never,input.toStatus as never))throw new ApiError("CONFLICT");
  if(input.toStatus==="not_proceeding"&&!input.reason?.trim())throw new ApiError("VALIDATION_FAILED");
  tx.update(ref,{status:input.toStatus,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,...(input.toStatus==="not_proceeding"?{closureReason:input.reason,closedAt:FieldValue.serverTimestamp(),closedBy:input.actorUid}:{})});
  appendEvent(tx,{entityType:"enquiry",entityId:ref.id,action:"enquiry.status_changed",summary:`Enquiry status changed to ${input.toStatus}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"enquiryStatusEvents",eventData:{fromStatus:from,toStatus:input.toStatus,reason:input.reason??null}});
  return{enquiryId:ref.id,fromStatus:from,toStatus:input.toStatus};
 }});return{...result.value,replayed:result.replayed};
}

export async function linkEnquiryCustomer(input:{enquiryId:string;customerId:string}&Actor){
 assertRecordId(input.enquiryId);assertRecordId(input.customerId);const db=getAdminDb(),enquiryRef=db.collection("enquiries").doc(input.enquiryId),customerRef=db.collection("customers").doc(input.customerId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.linkCustomer:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{customerId:input.customerId},execute:async tx=>{
  const [enquiry,customer]=await Promise.all([tx.get(enquiryRef),tx.get(customerRef)]);if(!enquiry.exists||!customer.exists)throw new ApiError("NOT_FOUND");if(customer.get("status")!=="active")throw new ApiError("CONFLICT");
  tx.update(enquiryRef,{customerId:customerRef.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:enquiryRef.id,action:"enquiry.customer_linked",summary:"Enquiry linked to customer",actorUid:input.actorUid,requestId:input.requestId});
  return{enquiryId:enquiryRef.id,customerId:customerRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function assignEnquiry(input:{enquiryId:string;assignedAdminUid:string|null}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),ref=db.collection("enquiries").doc(input.enquiryId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.assign:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{assignedAdminUid:input.assignedAdminUid},execute:async tx=>{
  const reads=[tx.get(ref),...(input.assignedAdminUid?[tx.get(db.collection("admins").doc(input.assignedAdminUid))]:[])];const docs=await Promise.all(reads);const enquiry=docs[0];if(!enquiry.exists)throw new ApiError("NOT_FOUND");if(input.assignedAdminUid){const admin=docs[1];if(!admin?.exists||admin.get("active")!==true)throw new ApiError("VALIDATION_FAILED");}
  tx.update(ref,{assignedAdminUid:input.assignedAdminUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:ref.id,action:"enquiry.assigned",summary:"Enquiry assignment updated",actorUid:input.actorUid,requestId:input.requestId});
  return{enquiryId:ref.id,assignedAdminUid:input.assignedAdminUid};
 }});return{...result.value,replayed:result.replayed};
}

export async function createStencilFeasibility(input:{enquiryId:string;outcome:string;findings:string;constraints?:string}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),enquiryRef=db.collection("enquiries").doc(input.enquiryId),ref=db.collection("stencilFeasibility").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`stencil.feasibility:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{outcome:input.outcome,findings:input.findings,constraints:input.constraints??null},execute:async tx=>{
  const enquiry=await tx.get(enquiryRef);if(!enquiry.exists)throw new ApiError("NOT_FOUND");if(!(enquiry.get("productCategories") as string[]??[]).includes("stencils"))throw new ApiError("VALIDATION_FAILED");
  tx.create(ref,{enquiryId:input.enquiryId,customerId:enquiry.get("customerId")??null,outcome:input.outcome,findings:input.findings,...(input.constraints?{constraints:input.constraints}:{}),reviewedAt:FieldValue.serverTimestamp(),reviewedBy:input.actorUid,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});tx.update(enquiryRef,{latestStencilFeasibilityId:ref.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:input.enquiryId,action:"stencil.feasibility_recorded",summary:"Stencil feasibility assessment recorded",actorUid:input.actorUid,requestId:input.requestId});
  return{feasibilityId:ref.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function createQuote(input:{data:QuoteInput}&Actor){
 const db=getAdminDb(),customerRef=db.collection("customers").doc(input.data.customerId),enquiryRef=input.data.enquiryId?db.collection("enquiries").doc(input.data.enquiryId):null,quoteRef=db.collection("quotes").doc(),versionRef=db.collection("quoteVersions").doc();
 const totals=assertAmountTotals(input.data);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:"quote.create",idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:input.data,execute:async tx=>{
  const [customer,enquiry]=await Promise.all([tx.get(customerRef),enquiryRef?tx.get(enquiryRef):Promise.resolve(null)]);if(!customer.exists||customer.get("status")!=="active")throw new ApiError("NOT_FOUND");if(enquiryRef&&(!enquiry?.exists||enquiry?.get("customerId")!==customerRef.id))throw new ApiError("VALIDATION_FAILED");
  tx.create(quoteRef,{customerId:customerRef.id,enquiryId:input.data.enquiryId??null,latestVersionId:versionRef.id,latestVersionNumber:1,status:"draft",createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,schemaVersion:1});
  tx.create(versionRef,{quoteId:quoteRef.id,versionNumber:1,state:"draft",currencyCode:input.data.currencyCode,currencyPrecision:input.data.currencyPrecision,lines:input.data.lines,additionalChargesMinor:input.data.additionalChargesMinor,overallDiscountMinor:input.data.overallDiscountMinor,...totals,validUntil:input.data.validUntil??null,terms:input.data.terms??null,customerSnapshot:snapshotCustomer(customer),enquiryId:input.data.enquiryId??null,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:"quote.created",summary:"Quotation draft created",actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id,versionNumber:1};
 }});return{...result.value,replayed:result.replayed};
}

export async function reviseQuote(input:{quoteId:string;data:z.infer<typeof schema.quoteRevisionSchema>}&Actor){
 assertRecordId(input.quoteId);const db=getAdminDb(),quoteRef=db.collection("quotes").doc(input.quoteId),versionRef=db.collection("quoteVersions").doc();
 const totals=assertAmountTotals(input.data as QuoteInput);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`quote.revise:${input.quoteId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:input.data,execute:async tx=>{
  const quote=await tx.get(quoteRef);if(!quote.exists||quote.get("status")==="converted")throw new ApiError("NOT_FOUND");
  const previousId=String(quote.get("latestVersionId"));const previousRef=db.collection("quoteVersions").doc(previousId);const previous=await tx.get(previousRef);
  if(!previous.exists||previous.get("state")==="draft")throw new ApiError("CONFLICT");
  const number=Number(quote.get("latestVersionNumber"))+1;
  tx.create(versionRef,{quoteId:quoteRef.id,versionNumber:number,state:"draft",currencyCode:input.data.currencyCode,currencyPrecision:input.data.currencyPrecision,lines:input.data.lines,additionalChargesMinor:input.data.additionalChargesMinor,overallDiscountMinor:input.data.overallDiscountMinor,...totals,validUntil:input.data.validUntil??null,terms:input.data.terms??null,customerSnapshot:previous.get("customerSnapshot"),enquiryId:quote.get("enquiryId")??null,previousVersionId:previous.id,revisionReason:input.data.reason,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});
  tx.update(quoteRef,{latestVersionId:versionRef.id,latestVersionNumber:number,status:"draft",approvedVersionId:FieldValue.delete(),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:"quote.revised",summary:`Quotation revised to version ${number}`,actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id,versionNumber:number};
 }});return{...result.value,replayed:result.replayed};
}

export async function issueQuote(input:{quoteId:string;quoteVersionId:string}&Actor){
 assertRecordId(input.quoteId);assertRecordId(input.quoteVersionId);const db=getAdminDb(),quoteRef=db.collection("quotes").doc(input.quoteId),versionRef=db.collection("quoteVersions").doc(input.quoteVersionId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`quote.issue:${input.quoteVersionId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{quoteId:input.quoteId,quoteVersionId:input.quoteVersionId},execute:async tx=>{
  const [quote,version]=await Promise.all([tx.get(quoteRef),tx.get(versionRef)]);if(!quote.exists||!version.exists||version.get("quoteId")!==quoteRef.id)throw new ApiError("NOT_FOUND");if(quote.get("latestVersionId")!==versionRef.id||version.get("state")!=="draft")throw new ApiError("CONFLICT");
  const validUntil=version.get("validUntil") as string|null;const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());if(validUntil&&validUntil<today)throw new ApiError("VALIDATION_FAILED");
  const lines=version.get("lines") as Array<Record<string,unknown>>;if(!Array.isArray(lines)||!lines.length||lines.length>50)throw new ApiError("VALIDATION_FAILED");
  const enquiryId=quote.get("enquiryId");const enquiryRef=typeof enquiryId==="string"?db.collection("enquiries").doc(enquiryId):null;const enquiry=enquiryRef?await tx.get(enquiryRef):null;
  const checks=await Promise.all(lines.map(line=>{const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;if(line.productCategory==="stencils"&&specs.feasibilityId)return tx.get(db.collection("stencilFeasibility").doc(String(specs.feasibilityId)));if(line.productCategory==="chimneys"&&specs.measurementVersionId)return tx.get(db.collection("chimneyMeasurementVersions").doc(String(specs.measurementVersionId)));return Promise.resolve(null);}));
  for(let i=0;i<lines.length;i++){const line=lines[i],specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;if(line.productCategory==="motor_covers"&&(typeof specs.hp!=="number"||!isAllowedMotorCoverHp(specs.hp)))throw new ApiError("VALIDATION_FAILED");if(line.productCategory==="stencils"){const check=checks[i];if(!check?.exists||check.get("outcome")==="not_feasible"||check.get("enquiryId")!==enquiryId||enquiry?.get("latestStencilFeasibilityId")!==check.id)throw new ApiError("VALIDATION_FAILED");}if(line.productCategory==="chimneys"){const check=checks[i];if(!check?.exists||check.get("status")!=="completed"||check.get("customerId")!==quote.get("customerId")||check.get("enquiryId")!==enquiryId||!isHyderabadCity(String(check.get("siteCity")??"")))throw new ApiError("VALIDATION_FAILED");}}
  tx.update(versionRef,{state:"issued",issuedAt:FieldValue.serverTimestamp(),issuedBy:input.actorUid});tx.update(quoteRef,{status:"issued",updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:"quote.issued",summary:`Quotation version ${version.get("versionNumber")} issued`,actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id};
 }});return{...result.value,replayed:result.replayed};
}


export async function recordMotorTransport(input:{orderItemId:string;provider:"porter"|"other";customerPaid:true;reference?:string;notes?:string}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`motor.transport:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{provider:input.provider,customerPaid:input.customerPaid,reference:input.reference??null,notes:input.notes??null},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists||item.get("productCategory")!=="motor_covers")throw new ApiError("NOT_FOUND");if(Number(item.get("orderedQuantity"))<=10||item.get("stage")!=="ready_for_collection")throw new ApiError("CONFLICT");
  tx.update(ref,{stage:"delivery_arranged",transportArrangement:{provider:input.provider,customerPaid:true,reference:input.reference??null,notes:input.notes??null,recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid},updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:"motor.transport_arranged",summary:"Customer-paid bulk transport manually recorded",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{provider:input.provider,customerPaid:true}});
  return{orderItemId:ref.id,stage:"delivery_arranged"};
 }});return{...result.value,replayed:result.replayed};
}

export async function createItemChangeRequest(input:{orderItemId:string;proposedSpecifications:Record<string,unknown>;reason:string}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),itemRef=db.collection("orderItems").doc(input.orderItemId),requestRef=db.collection("orderItemChangeRequests").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.change-request:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{proposedSpecifications:input.proposedSpecifications,reason:input.reason},execute:async tx=>{
  const item=await tx.get(itemRef);if(!item.exists||item.get("stage")==="completed"||item.get("stage")==="cancelled")throw new ApiError("CONFLICT");
  const pending=await tx.get(db.collection("orderItemChangeRequests").where("orderItemId","==",itemRef.id).where("status","==","pending").limit(1));if(!pending.empty)throw new ApiError("CONFLICT");
  tx.create(requestRef,{orderItemId:itemRef.id,orderId:item.get("orderId"),baseSpecVersion:Number(item.get("specVersion")??1),currentSpecifications:item.get("specifications")??{},proposedSpecifications:input.proposedSpecifications,reason:input.reason,status:"pending",requestedAt:FieldValue.serverTimestamp(),requestedBy:input.actorUid,schemaVersion:1});
  appendEvent(tx,{entityType:"orderItem",entityId:itemRef.id,action:"orderItem.change_requested",summary:"Specification change requested",actorUid:input.actorUid,requestId:input.requestId});
  return{changeRequestId:requestRef.id,orderItemId:itemRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function decideItemChangeRequest(input:{changeRequestId:string;decision:"approved"|"rejected";method:string;notes?:string;evidenceReference?:string}&Actor){
 assertRecordId(input.changeRequestId);const db=getAdminDb(),requestRef=db.collection("orderItemChangeRequests").doc(input.changeRequestId),decisionRef=db.collection("orderItemChangeDecisions").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.change-decision:${input.changeRequestId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null},execute:async tx=>{
  const request=await tx.get(requestRef);if(!request.exists||request.get("status")!=="pending")throw new ApiError("CONFLICT");const itemRef=db.collection("orderItems").doc(String(request.get("orderItemId")));const item=await tx.get(itemRef);if(!item.exists)throw new ApiError("NOT_FOUND");if(item.get("stage")==="completed"||Number(item.get("specVersion")??1)!==Number(request.get("baseSpecVersion")??1))throw new ApiError("CONFLICT");
  tx.create(decisionRef,{changeRequestId:requestRef.id,orderItemId:itemRef.id,decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null,decidedAt:FieldValue.serverTimestamp(),decidedBy:input.actorUid,schemaVersion:1});
  tx.update(requestRef,{status:input.decision,decisionRecordId:decisionRef.id});
  if(input.decision==="approved")tx.update(itemRef,{specifications:request.get("proposedSpecifications"),specVersion:Number(item.get("specVersion")??1)+1,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:itemRef.id,action:`orderItem.change_${input.decision}`,summary:`Specification change ${input.decision}`,actorUid:input.actorUid,requestId:input.requestId});
  return{changeRequestId:requestRef.id,decisionRecordId:decisionRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function listOperations(resource:"quotes"|"orders"|"production"|"enquiries",params:{pageSize:string|null;cursor:string|null;status?:string|null}){
 const db=getAdminDb();const pageSize=parsePageSize(params.pageSize);const collection=resource==="quotes"?"quotes":resource==="orders"?"orders":resource==="production"?"orderItems":"enquiries";let query:Query<DocumentData>=db.collection(collection);
 if(params.status){if(!["draft","issued","approved","rejected","converted","in_progress","completed","cancelled","new","contacted","requirements_pending","feasibility_checking","quotation_pending","quotation_sent","awaiting_customer_decision","not_proceeding"].includes(params.status))throw new ApiError("INVALID_REQUEST");query=query.where("status","==",params.status);}
 query=query.orderBy("updatedAt","desc").orderBy(FieldPath.documentId(),"desc");
 if(params.cursor){if(params.cursor.length>1024)throw new ApiError("INVALID_REQUEST");try{const c=JSON.parse(Buffer.from(params.cursor,"base64url").toString()) as {time:number;id:string};if(!Number.isFinite(c.time)||typeof c.id!=="string")throw new Error();query=query.startAfter(Timestamp.fromMillis(c.time),c.id);}catch{throw new ApiError("INVALID_REQUEST");}}
 const snap=await query.limit(pageSize+1).get();const hasMore=snap.docs.length>pageSize;const docs=hasMore?snap.docs.slice(0,pageSize):snap.docs;const last=docs.at(-1);return{items:docs.map(asPlain),hasMore,nextCursor:hasMore&&last?Buffer.from(JSON.stringify({time:(last.get("updatedAt") as Timestamp).toMillis(),id:last.id})).toString("base64url"):null};
}

export async function getQuoteDetail(quoteId:string){
 assertRecordId(quoteId);const db=getAdminDb();const ref=db.collection("quotes").doc(quoteId);const quote=await ref.get();if(!quote.exists)throw new ApiError("NOT_FOUND");
 const [versions,decisions]=await Promise.all([
  db.collection("quoteVersions").where("quoteId","==",quoteId).orderBy("versionNumber","desc").limit(25).get(),
  db.collection("quoteApprovals").where("quoteId","==",quoteId).orderBy("recordedAt","desc").limit(25).get(),
 ]);
 return{quote:{id:quote.id,...quote.data()},versions:versions.docs.map(asPlain),decisions:decisions.docs.map(asPlain)};
}
export async function getOrderDetail(orderId:string){
 assertRecordId(orderId);const db=getAdminDb();const ref=db.collection("orders").doc(orderId);const order=await ref.get();if(!order.exists)throw new ApiError("NOT_FOUND");
 const [items,fulfilments]=await Promise.all([
  db.collection("orderItems").where("orderId","==",orderId).orderBy("createdAt","asc").limit(100).get(),
  db.collection("fulfilments").where("orderId","==",orderId).orderBy("fulfilledAt","desc").limit(50).get(),
 ]);
 const [histories,changeRequests]=await Promise.all([
  Promise.all(items.docs.map(item=>db.collection("orderItemEvents").where("entityId","==",item.id).orderBy("occurredAt","desc").limit(25).get())),
  Promise.all(items.docs.map(item=>db.collection("orderItemChangeRequests").where("orderItemId","==",item.id).orderBy("requestedAt","desc").limit(20).get())),
 ]);
 return{order:{id:order.id,...order.data()},items:items.docs.map((item,index)=>({...asPlain(item),events:histories[index].docs.map(asPlain),changeRequests:changeRequests[index].docs.map(asPlain)})),fulfilments:fulfilments.docs.map(asPlain)};
}

export async function listEnquiryStatusHistory(enquiryId:string){assertRecordId(enquiryId);const snap=await getAdminDb().collection("enquiryStatusEvents").where("entityId","==",enquiryId).orderBy("occurredAt","desc").limit(50).get();return snap.docs.map(asPlain);}
export async function listChimneyMeasurementsForEnquiry(enquiryId:string){assertRecordId(enquiryId);const snap=await getAdminDb().collection("chimneyMeasurementVersions").where("enquiryId","==",enquiryId).orderBy("versionNumber","desc").limit(25).get();return snap.docs.map(asPlain);}export async function recordFulfilment(input:z.infer<typeof schema.fulfilmentSchema>&Actor){
 const db=getAdminDb(),fulfilmentRef=db.collection("fulfilments").doc();const unique=new Set(input.items.map(x=>x.orderItemId));if(unique.size!==input.items.length)throw new ApiError("VALIDATION_FAILED");
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`fulfilment.create:${input.orderId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:input,execute:async tx=>{
  const orderRef=db.collection("orders").doc(input.orderId);const order=await tx.get(orderRef);if(!order.exists)throw new ApiError("NOT_FOUND");
  const allItems=await tx.get(db.collection("orderItems").where("orderId","==",input.orderId).limit(51));if(allItems.size>50)throw new ApiError("CONFLICT");
  const byId=new Map(allItems.docs.map(doc=>[doc.id,doc]));
  for(const line of input.items){const item=byId.get(line.orderItemId);if(!item)throw new ApiError("VALIDATION_FAILED");const category=String(item.get("productCategory"));const stage=String(item.get("stage"));if(!(stage==="ready"||stage==="ready_for_collection"||stage==="ready_for_delivery"||stage==="delivery_arranged"||stage==="completed"))throw new ApiError("CONFLICT");if(category==="motor_covers"&&input.method==="delivery"&&stage!=="delivery_arranged")throw new ApiError("CONFLICT");if(category==="motor_covers"&&input.method==="collection"&&stage!=="ready_for_collection"&&stage!=="completed")throw new ApiError("CONFLICT");if(category==="chimneys"&&input.method!=="delivery")throw new ApiError("CONFLICT");const remaining=remainingToFulfil(Number(item.get("orderedQuantity")),Number(item.get("cancelledQuantity")??0),Number(item.get("fulfilledQuantity")??0));if(line.quantity>remaining)throw new ApiError("CONFLICT");}
  tx.create(fulfilmentRef,{orderId:input.orderId,method:input.method,fulfilledAt:Timestamp.fromDate(ensureDate(input.fulfilledAt)),recipient:input.recipient,destination:input.destination,items:input.items,notes:input.notes??null,proofReference:input.proofReference??null,recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid,schemaVersion:1});
  const future=allItems.docs.map(item=>{const line=input.items.find(entry=>entry.orderItemId===item.id);return{orderedQuantity:Number(item.get("orderedQuantity")),cancelledQuantity:Number(item.get("cancelledQuantity")??0),fulfilledQuantity:Number(item.get("fulfilledQuantity")??0)+(line?.quantity??0)};});
  for(const line of input.items){const item=byId.get(line.orderItemId)!;const fulfilled=Number(item.get("fulfilledQuantity")??0)+line.quantity;const cancelled=Number(item.get("cancelledQuantity")??0),ordered=Number(item.get("orderedQuantity"));const complete=fulfilled+cancelled===ordered;tx.update(item.ref,{fulfilledQuantity:fulfilled,...(complete?{stage:"completed",completedAt:FieldValue.serverTimestamp()}:{}),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});appendEvent(tx,{entityType:"orderItem",entityId:item.id,action:"fulfilment.recorded",summary:`Fulfilled ${line.quantity} ${String(item.get("unit"))}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{quantity:line.quantity,fulfilmentId:fulfilmentRef.id}});}
  tx.update(orderRef,{status:aggregateOrderStatus(future),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"order",entityId:input.orderId,action:"fulfilment.recorded",summary:"Order fulfilment recorded",actorUid:input.actorUid,requestId:input.requestId});
  return{fulfilmentId:fulfilmentRef.id,orderId:input.orderId};
 }});return{...result.value,replayed:result.replayed};
}
export async function cancelOrderItem(input:{orderItemId:string;quantity:number;reason:string}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId),cancelRef=db.collection("orderItemCancellations").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.cancel:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{quantity:input.quantity,reason:input.reason},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists)throw new ApiError("NOT_FOUND");const orderRef=db.collection("orders").doc(String(item.get("orderId")));const order=await tx.get(orderRef);if(!order.exists)throw new ApiError("NOT_FOUND");
  const allItems=await tx.get(db.collection("orderItems").where("orderId","==",String(item.get("orderId"))).limit(51));if(allItems.size>50)throw new ApiError("CONFLICT");
  const remaining=remainingToFulfil(Number(item.get("orderedQuantity")),Number(item.get("cancelledQuantity")??0),Number(item.get("fulfilledQuantity")??0));if(input.quantity>remaining)throw new ApiError("CONFLICT");
  tx.create(cancelRef,{orderItemId:ref.id,quantity:input.quantity,reason:input.reason,cancelledAt:FieldValue.serverTimestamp(),cancelledBy:input.actorUid,schemaVersion:1});
  const future=allItems.docs.map(doc=>({orderedQuantity:Number(doc.get("orderedQuantity")),cancelledQuantity:Number(doc.get("cancelledQuantity")??0)+(doc.id===ref.id?input.quantity:0),fulfilledQuantity:Number(doc.get("fulfilledQuantity")??0)}));
  const nextCancelled=Number(item.get("cancelledQuantity")??0)+input.quantity,ordered=Number(item.get("orderedQuantity")),fulfilled=Number(item.get("fulfilledQuantity")??0),resolved=nextCancelled+fulfilled===ordered;
  tx.update(ref,{cancelledQuantity:nextCancelled,...(resolved?{stage:fulfilled>0?"completed":"cancelled"}:{}),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  tx.update(orderRef,{status:aggregateOrderStatus(future),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:"orderItem.quantity_cancelled",summary:`Cancelled ${input.quantity} ${String(item.get("unit"))}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{quantity:input.quantity,reason:input.reason}});
  return{orderItemId:ref.id,cancelledQuantity:input.quantity};
 }});return{...result.value,replayed:result.replayed};
}

