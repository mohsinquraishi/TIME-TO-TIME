import "server-only";
import { FieldPath, FieldValue, Timestamp, type DocumentData, type Query, type DocumentSnapshot } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase/admin";
import { appendAuditEventInTransaction } from "@/lib/audit/audit-event";
import { ApiError } from "@/server/http/errors";
import { assertRecordId, parsePageSize, runIdempotentTransaction } from "@/lib/platform/common";
import { canStartStencilDesign, canTransitionEnquiry, canTransitionItem, calculateQuoteTotals, isAllowedMotorCoverHp, isBulkMotorTransportEligible, isHyderabadCity, remainingToFulfil, type ProductCategory } from "./domain";
import type { z } from "zod";
import * as schema from "./schemas";

type Actor = { actorUid:string; requestId:string; idempotencyKey:string };
type QuoteInput = z.infer<typeof schema.quoteCreateSchema>;
function appendEvent(tx:import("firebase-admin/firestore").Transaction,input:{entityType:string;entityId:string;action:string;summary:string;actorUid:string;requestId:string;eventCollection?:string;eventData?:Record<string,unknown>;activityData?:Record<string,unknown>}){
 const db=getAdminDb();const activity=db.collection("activityEvents").doc();tx.create(activity,{entityType:input.entityType,entityId:input.entityId,action:input.action,summary:input.summary,actorUid:input.actorUid,requestId:input.requestId,occurredAt:FieldValue.serverTimestamp(),...(input.activityData??{}),schemaVersion:1});
 appendAuditEventInTransaction(tx,{entityType:input.entityType,entityId:input.entityId,action:input.action,actorUid:input.actorUid,requestId:input.requestId});
 if(input.eventCollection){const event=db.collection(input.eventCollection).doc();tx.create(event,{entityType:input.entityType,entityId:input.entityId,action:input.action,actorUid:input.actorUid,requestId:input.requestId,occurredAt:FieldValue.serverTimestamp(),...(input.eventData??{}),schemaVersion:1});}
}
function asPlain(doc:{id:string;data():DocumentData|undefined}):Record<string,unknown>&{id:string}{return{id:doc.id,...(doc.data()??{})};}
function aggregateOrderStatus(items:Array<{orderedQuantity:number;cancelledQuantity:number;fulfilledQuantity:number}>){if(!items.length)return "in_progress";const resolved=items.every(item=>item.cancelledQuantity+item.fulfilledQuantity>=item.orderedQuantity);if(!resolved)return "in_progress";return items.every(item=>item.cancelledQuantity===item.orderedQuantity&&item.fulfilledQuantity===0)?"cancelled":"completed";}
function ensureDate(value:string){const date=new Date(value);if(!Number.isFinite(date.getTime()))throw new ApiError("VALIDATION_FAILED");return date;}
function assertAmountTotals(data:Pick<QuoteInput,"lines"|"additionalChargesMinor"|"overallDiscountMinor">){try{return calculateQuoteTotals(data.lines,data.additionalChargesMinor,data.overallDiscountMinor);}catch{throw new ApiError("VALIDATION_FAILED");}}
async function assertQuoteProductPrerequisites(tx:import("firebase-admin/firestore").Transaction,db:ReturnType<typeof getAdminDb>,lines:QuoteInput["lines"],customerId:string,enquiryId:string|undefined){
 const enquiry=enquiryId?await tx.get(db.collection("enquiries").doc(enquiryId)):null;
 if(enquiryId&&(!enquiry?.exists||enquiry.get("customerId")!==customerId||["not_proceeding","converted_to_order"].includes(String(enquiry.get("status")))))throw new ApiError("CONFLICT");
 const requestedCategories=enquiry?.exists?(enquiry.get("productCategories") as string[]??[]):[];
 for(const line of lines){
  const specs=line.specifications??{};
  if(enquiryId&&!requestedCategories.includes(line.productCategory))throw new ApiError("VALIDATION_FAILED");
  if(!enquiryId&&line.productCategory!=="motor_covers")throw new ApiError("VALIDATION_FAILED");
  if(line.productCategory==="motor_covers"&&(typeof specs.hp!=="number"||!isAllowedMotorCoverHp(specs.hp)))throw new ApiError("VALIDATION_FAILED");
  if(line.productCategory==="stencils"){
   if(!enquiryId||!enquiry?.exists||typeof specs.feasibilityId!=="string")throw new ApiError("VALIDATION_FAILED");
   const feasibility=await tx.get(db.collection("stencilFeasibility").doc(specs.feasibilityId));
   if(!feasibility.exists||feasibility.get("enquiryId")!==enquiryId||enquiry.get("latestStencilFeasibilityId")!==feasibility.id||feasibility.get("outcome")==="not_feasible")throw new ApiError("VALIDATION_FAILED");
  }
  if(line.productCategory==="chimneys"){
   if(!enquiryId||typeof specs.measurementVersionId!=="string")throw new ApiError("VALIDATION_FAILED");
   const measurement=await tx.get(db.collection("chimneyMeasurementVersions").doc(specs.measurementVersionId));
   const key=measurement.exists?String(measurement.get("measurementKey")??""):"";
   const head=key?await tx.get(db.collection("chimneyMeasurementHeads").doc(key)):null;
   if(!measurement.exists||!head?.exists||head.get("latestVersionId")!==measurement.id||measurement.get("status")!=="completed"||measurement.get("customerId")!==customerId||measurement.get("enquiryId")!==enquiryId||!isHyderabadCity(String(measurement.get("siteCity")??"")))throw new ApiError("VALIDATION_FAILED");
  }
 }
}
async function assertProductSpecifications(tx:import("firebase-admin/firestore").Transaction,db:ReturnType<typeof getAdminDb>,item:DocumentSnapshot,specifications:Record<string,unknown>){
 const category=String(item.get("productCategory")) as ProductCategory;
 if(category==="motor_covers"){
  if(typeof specifications.hp!=="number"||!isAllowedMotorCoverHp(specifications.hp))throw new ApiError("VALIDATION_FAILED");
  return;
 }
 const orderId=String(item.get("orderId")??"");
 if(!orderId)throw new ApiError("CONFLICT");
 const order=await tx.get(db.collection("orders").doc(orderId));
 if(!order.exists)throw new ApiError("NOT_FOUND");
 if(category==="stencils"){
  const size=specifications.sizeInches;
  const feasibilityId=specifications.feasibilityId;
  if(typeof size!=="number"||!Number.isFinite(size)||size<0.5||(size>24&&specifications.largerSizeRequested!==true)||typeof feasibilityId!=="string")throw new ApiError("VALIDATION_FAILED");
  const enquiryId=String(order.get("enquiryId")??"");
  if(!enquiryId)throw new ApiError("CONFLICT");
  const [enquiry,feasibility]=await Promise.all([
   tx.get(db.collection("enquiries").doc(enquiryId)),
   tx.get(db.collection("stencilFeasibility").doc(feasibilityId)),
  ]);
  if(!enquiry.exists||!feasibility.exists||feasibility.get("enquiryId")!==enquiryId||enquiry.get("latestStencilFeasibilityId")!==feasibility.id||feasibility.get("outcome")==="not_feasible")throw new ApiError("VALIDATION_FAILED");
  return;
 }
 if(category==="chimneys"){
  const measurementVersionId=specifications.measurementVersionId;
  if(typeof measurementVersionId!=="string"||!measurementVersionId)throw new ApiError("VALIDATION_FAILED");
  const measurement=await tx.get(db.collection("chimneyMeasurementVersions").doc(measurementVersionId));
  const key=measurement.exists?String(measurement.get("measurementKey")??""):"";
  const head=key?await tx.get(db.collection("chimneyMeasurementHeads").doc(key)):null;
  const linkedToItem=measurement.exists&&measurement.get("orderItemId")===item.id;
  const linkedToEnquiry=measurement.exists&&measurement.get("enquiryId")===order.get("enquiryId");
  if(!measurement.exists||!head?.exists||head.get("latestVersionId")!==measurement.id||measurement.get("status")!=="completed"||measurement.get("customerId")!==order.get("customerId")||(!linkedToItem&&!linkedToEnquiry)||!isHyderabadCity(String(measurement.get("siteCity")??"")))throw new ApiError("VALIDATION_FAILED");
  return;
 }
 throw new ApiError("VALIDATION_FAILED");
}
function snapshotCustomer(doc:DocumentSnapshot,contact:DocumentSnapshot|null,location:DocumentSnapshot|null){return{customer:{id:doc.id,customerType:doc.get("customerType"),displayName:doc.get("displayName"),businessName:doc.get("businessName")??null,primaryPhone:doc.get("primaryPhone")??null,email:doc.get("email")??null},contact:contact?.exists?{id:contact.id,name:contact.get("name"),role:contact.get("role")??null,phone:contact.get("phone")??null,email:contact.get("email")??null}:null,location:location?.exists?{id:location.id,label:location.get("label"),addressLine1:location.get("addressLine1"),addressLine2:location.get("addressLine2")??null,area:location.get("area")??null,city:location.get("city"),state:location.get("state")??null,postalCode:location.get("postalCode")??null,country:location.get("country")??null,contactName:location.get("contactName")??null,contactPhone:location.get("contactPhone")??null,contactEmail:location.get("contactEmail")??null}:null};}

export async function findCustomerDuplicates(customerId:string){
 assertRecordId(customerId);const db=getAdminDb();const customer=await db.collection("customers").doc(customerId).get();if(!customer.exists)throw new ApiError("NOT_FOUND");
 const phone=String(customer.get("normalizedPhone")??"");const name=String(customer.get("normalizedName")??"");const businessName=String(customer.get("normalizedBusinessName")??"");
 const [phoneMatches,nameMatches,businessMatches]=await Promise.all([
  phone?db.collection("customers").where("normalizedPhone","==",phone).limit(11).get():Promise.resolve(null),
  name?db.collection("customers").where("normalizedName","==",name).limit(11).get():Promise.resolve(null),
  businessName?db.collection("customers").where("normalizedBusinessName","==",businessName).limit(11).get():Promise.resolve(null),
 ]);
 const map=new Map<string,{id:string;displayName:string;primaryPhone:string|null;reasons:string[]}>();
 for(const [reason,snap] of [["phone",phoneMatches],["name",nameMatches],["business_name",businessMatches]] as const){for(const doc of snap?.docs??[]){if(doc.id===customerId||doc.get("status")==="merged")continue;const current=map.get(doc.id)??{id:doc.id,displayName:String(doc.get("displayName")??""),primaryPhone:(doc.get("primaryPhone") as string|null)??null,reasons:[]};current.reasons.push(reason);map.set(doc.id,current);}}
 return{sourceCustomerId:customerId,candidates:[...map.values()].slice(0,10)};
}

export async function mergeCustomerRecords(input:{sourceCustomerId:string;targetCustomerId:string}&Actor){
 const {sourceCustomerId,targetCustomerId}=input;
 assertRecordId(sourceCustomerId);assertRecordId(targetCustomerId);
 if(sourceCustomerId===targetCustomerId)throw new ApiError("VALIDATION_FAILED");
 const db=getAdminDb();
 const sourceRef=db.collection("customers").doc(sourceCustomerId);
 const targetRef=db.collection("customers").doc(targetCustomerId);
 const result=await runIdempotentTransaction({
  db,actorUid:input.actorUid,operation:"customer.merge",idempotencyKey:input.idempotencyKey,
  requestId:input.requestId,payload:{sourceCustomerId,targetCustomerId},
  execute:async tx=>{
   const [source,target]=await Promise.all([tx.get(sourceRef),tx.get(targetRef)]);
   if(!source.exists||!target.exists)throw new ApiError("NOT_FOUND");
   if(source.get("status")==="merged"||target.get("status")!=="active")throw new ApiError("CONFLICT");
   const collections=["customerContacts","customerLocations","enquiries","communications","followUps","quotes","orders"] as const;
   const [
    snapshots,attachments,sourcePrimaryContacts,targetPrimaryContacts,
    sourceDefaultLocations,targetDefaultLocations,
   ]=await Promise.all([
    Promise.all(collections.map(name=>tx.get(db.collection(name).where("customerId","==",sourceCustomerId).limit(101)))),
    tx.get(db.collection("attachmentMetadata").where("ownerType","==","customer").where("ownerId","==",sourceCustomerId).limit(1)),
    tx.get(db.collection("customerContacts").where("customerId","==",sourceCustomerId).where("active","==",true).where("isPrimary","==",true).limit(2)),
    tx.get(db.collection("customerContacts").where("customerId","==",targetCustomerId).where("active","==",true).where("isPrimary","==",true).limit(2)),
    tx.get(db.collection("customerLocations").where("customerId","==",sourceCustomerId).where("active","==",true).where("isDefault","==",true).limit(2)),
    tx.get(db.collection("customerLocations").where("customerId","==",targetCustomerId).where("active","==",true).where("isDefault","==",true).limit(2)),
   ]);
   const refs=snapshots.flatMap(s=>s.docs.map(d=>({ref:d.ref,collection:d.ref.parent.id})));
   if(refs.length>100||!attachments.empty||sourcePrimaryContacts.size>1||targetPrimaryContacts.size>1||sourceDefaultLocations.size>1||targetDefaultLocations.size>1)throw new ApiError("CONFLICT");
   const sourcePrimaryContactId=sourcePrimaryContacts.docs[0]?.id;
   const targetPrimaryContactId=targetPrimaryContacts.docs[0]?.id;
   const sourceDefaultLocationId=sourceDefaultLocations.docs[0]?.id;
   const targetDefaultLocationId=targetDefaultLocations.docs[0]?.id;
   for(const item of refs){
    const patch:Record<string,unknown>={customerId:targetCustomerId,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,mergedFromCustomerId:sourceCustomerId};
    if(item.collection==="customerContacts"&&item.ref.id===sourcePrimaryContactId)patch.isPrimary=!targetPrimaryContactId;
    if(item.collection==="customerLocations"&&item.ref.id===sourceDefaultLocationId)patch.isDefault=!targetDefaultLocationId;
    tx.update(item.ref,patch);
   }
   const nextPrimaryContactId=targetPrimaryContactId??sourcePrimaryContactId??null;
   const nextPrimaryLocationId=targetDefaultLocationId??sourceDefaultLocationId??null;
   const targetPatch:Record<string,unknown>={updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,primaryContactId:nextPrimaryContactId??FieldValue.delete(),primaryLocationId:nextPrimaryLocationId??FieldValue.delete()};
   tx.update(targetRef,targetPatch);
   tx.update(sourceRef,{status:"merged",mergedIntoCustomerId:targetCustomerId,mergedAt:FieldValue.serverTimestamp(),mergedBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
   appendEvent(tx,{entityType:"customer",entityId:targetCustomerId,action:"customer.merged",summary:"Customer records merged",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"customerMergeEvents",eventData:{sourceCustomerId,targetCustomerId,relatedRecordCount:refs.length,primaryContactId:nextPrimaryContactId,primaryLocationId:nextPrimaryLocationId}});
   return{sourceCustomerId,targetCustomerId,relatedRecordCount:refs.length};
  },
 });
 return{...result.value,replayed:result.replayed};
}

export async function transitionEnquiry(input:{enquiryId:string;toStatus:string;reason?:string|undefined}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),ref=db.collection("enquiries").doc(input.enquiryId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.transition:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{toStatus:input.toStatus,reason:input.reason??null},execute:async tx=>{
  const snap=await tx.get(ref);if(!snap.exists)throw new ApiError("NOT_FOUND");const from=String(snap.get("status")??"new");
  if(input.toStatus==="converted_to_order"||!canTransitionEnquiry(from as never,input.toStatus as never))throw new ApiError("CONFLICT");
  if(input.toStatus==="not_proceeding"&&!input.reason?.trim())throw new ApiError("VALIDATION_FAILED");
  if(input.toStatus==="quotation_sent"||input.toStatus==="approved"){
   const quotes=await tx.get(db.collection("quotes").where("enquiryId","==",input.enquiryId).limit(50));
   const required=input.toStatus==="approved"?["approved","converted"]:["issued","approved","converted"];
   if(!quotes.docs.some(quote=>required.includes(String(quote.get("status")))))throw new ApiError("CONFLICT");
  }
  tx.update(ref,{status:input.toStatus,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,...(input.toStatus==="not_proceeding"?{closureReason:input.reason,closedAt:FieldValue.serverTimestamp(),closedBy:input.actorUid}:{})});
  appendEvent(tx,{entityType:"enquiry",entityId:ref.id,action:"enquiry.status_changed",summary:`Enquiry status changed to ${input.toStatus}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"enquiryStatusEvents",eventData:{fromStatus:from,toStatus:input.toStatus,reason:input.reason??null}});
  return{enquiryId:ref.id,fromStatus:from,toStatus:input.toStatus};
 }});return{...result.value,replayed:result.replayed};
}

export async function linkEnquiryCustomer(input:{enquiryId:string;customerId:string}&Actor){
 assertRecordId(input.enquiryId);assertRecordId(input.customerId);const db=getAdminDb(),enquiryRef=db.collection("enquiries").doc(input.enquiryId),customerRef=db.collection("customers").doc(input.customerId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.linkCustomer:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{customerId:input.customerId},execute:async tx=>{
  const [enquiry,customer]=await Promise.all([tx.get(enquiryRef),tx.get(customerRef)]);if(!enquiry.exists||!customer.exists)throw new ApiError("NOT_FOUND");if(customer.get("status")!=="active")throw new ApiError("CONFLICT");const previousCustomerId=enquiry.get("customerId")??null;if(previousCustomerId&&previousCustomerId!==customerRef.id)throw new ApiError("CONFLICT");
  tx.update(enquiryRef,{customerId:customerRef.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:enquiryRef.id,action:"enquiry.customer_linked",summary:"Enquiry linked to customer",actorUid:input.actorUid,requestId:input.requestId,activityData:{previousCustomerId,customerId:customerRef.id}});
  return{enquiryId:enquiryRef.id,customerId:customerRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function assignEnquiry(input:{enquiryId:string;assignedAdminUid:string|null}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),ref=db.collection("enquiries").doc(input.enquiryId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`enquiry.assign:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{assignedAdminUid:input.assignedAdminUid},execute:async tx=>{
  const reads=[tx.get(ref),...(input.assignedAdminUid?[tx.get(db.collection("admins").doc(input.assignedAdminUid))]:[])];const docs=await Promise.all(reads);const enquiry=docs[0];if(!enquiry||!enquiry.exists)throw new ApiError("NOT_FOUND");if(input.assignedAdminUid){const admin=docs[1];if(!admin?.exists||admin.get("active")!==true||admin.get("role")!=="admin")throw new ApiError("VALIDATION_FAILED");}const previousAssignedAdminUid=enquiry.get("assignedAdminUid")??null;
  tx.update(ref,{assignedAdminUid:input.assignedAdminUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:ref.id,action:"enquiry.assigned",summary:"Enquiry assignment updated",actorUid:input.actorUid,requestId:input.requestId,activityData:{previousAssignedAdminUid,assignedAdminUid:input.assignedAdminUid}});
  return{enquiryId:ref.id,assignedAdminUid:input.assignedAdminUid};
 }});return{...result.value,replayed:result.replayed};
}

export async function createStencilFeasibility(input:{enquiryId:string;outcome:string;findings:string;constraints?:string|undefined}&Actor){
 assertRecordId(input.enquiryId);const db=getAdminDb(),enquiryRef=db.collection("enquiries").doc(input.enquiryId),ref=db.collection("stencilFeasibility").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`stencil.feasibility:${input.enquiryId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{outcome:input.outcome,findings:input.findings,constraints:input.constraints??null},execute:async tx=>{
  const enquiry=await tx.get(enquiryRef);if(!enquiry.exists)throw new ApiError("NOT_FOUND");if(!(enquiry.get("productCategories") as string[]??[]).includes("stencils"))throw new ApiError("VALIDATION_FAILED");
  tx.create(ref,{enquiryId:input.enquiryId,customerId:enquiry.get("customerId")??null,outcome:input.outcome,findings:input.findings,...(input.constraints?{constraints:input.constraints}:{}),reviewedAt:FieldValue.serverTimestamp(),reviewedBy:input.actorUid,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});tx.update(enquiryRef,{latestStencilFeasibilityId:ref.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"enquiry",entityId:input.enquiryId,action:"stencil.feasibility_recorded",summary:"Stencil feasibility assessment recorded",actorUid:input.actorUid,requestId:input.requestId});
  return{feasibilityId:ref.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function createQuote(input:{data:QuoteInput}&Actor){
 const db=getAdminDb(),customerRef=db.collection("customers").doc(input.data.customerId),enquiryRef=input.data.enquiryId?db.collection("enquiries").doc(input.data.enquiryId):null,contactRef=input.data.contactId?db.collection("customerContacts").doc(input.data.contactId):null,locationRef=input.data.locationId?db.collection("customerLocations").doc(input.data.locationId):null,quoteRef=db.collection("quotes").doc(),versionRef=db.collection("quoteVersions").doc();
 const totals=assertAmountTotals(input.data);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:"quote.create",idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:input.data,execute:async tx=>{
  const [customer,enquiry,contact,location]=await Promise.all([tx.get(customerRef),enquiryRef?tx.get(enquiryRef):Promise.resolve(null),contactRef?tx.get(contactRef):Promise.resolve(null),locationRef?tx.get(locationRef):Promise.resolve(null)]);
  if(!customer.exists||customer.get("status")!=="active")throw new ApiError("NOT_FOUND");
  if(enquiryRef&&(!enquiry||!enquiry.exists||enquiry.get("customerId")!==customerRef.id))throw new ApiError("VALIDATION_FAILED");
  if(enquiry?.exists&&["not_proceeding","converted_to_order"].includes(String(enquiry.get("status"))))throw new ApiError("CONFLICT");
  await assertQuoteProductPrerequisites(tx,db,input.data.lines,customerRef.id,input.data.enquiryId);
  if(contactRef&&(!contact||!contact.exists||contact.get("customerId")!==customerRef.id||contact.get("active")!==true))throw new ApiError("VALIDATION_FAILED");
  if(locationRef&&(!location||!location.exists||location.get("customerId")!==customerRef.id||location.get("active")!==true))throw new ApiError("VALIDATION_FAILED");
  if(contactRef&&locationRef&&contact&&contact.exists&&contact.get("locationId")&&contact.get("locationId")!==locationRef.id)throw new ApiError("VALIDATION_FAILED");
  tx.create(quoteRef,{customerId:customerRef.id,enquiryId:input.data.enquiryId??null,contactId:input.data.contactId??null,locationId:input.data.locationId??null,latestVersionId:versionRef.id,latestVersionNumber:1,status:"draft",createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,schemaVersion:1});
  tx.create(versionRef,{quoteId:quoteRef.id,versionNumber:1,state:"draft",currencyCode:input.data.currencyCode,currencyPrecision:input.data.currencyPrecision,lines:input.data.lines,additionalChargesMinor:input.data.additionalChargesMinor,...totals,validUntil:input.data.validUntil??null,terms:input.data.terms??null,customerSnapshot:snapshotCustomer(customer,contact,location),enquiryId:input.data.enquiryId??null,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:"quote.created",summary:"Quotation draft created",actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id,versionNumber:1};
 }});return{...result.value,replayed:result.replayed};
}

export async function reviseQuote(input:{quoteId:string;data:z.infer<typeof schema.quoteRevisionSchema>}&Actor){
 assertRecordId(input.quoteId);const db=getAdminDb(),quoteRef=db.collection("quotes").doc(input.quoteId),versionRef=db.collection("quoteVersions").doc();
 const totals=assertAmountTotals(input.data);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`quote.revise:${input.quoteId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:input.data,execute:async tx=>{
  const quote=await tx.get(quoteRef);if(!quote.exists||quote.get("status")==="converted")throw new ApiError("NOT_FOUND");
  const previousId=String(quote.get("latestVersionId"));const previousRef=db.collection("quoteVersions").doc(previousId);const previous=await tx.get(previousRef);
  if(!previous.exists||previous.get("state")==="draft")throw new ApiError("CONFLICT");
  await assertQuoteProductPrerequisites(tx,db,input.data.lines,String(quote.get("customerId")),typeof quote.get("enquiryId")==="string"?String(quote.get("enquiryId")):undefined);
  const number=Number(quote.get("latestVersionNumber"))+1;
  tx.update(previousRef,{state:"superseded",supersededByVersionId:versionRef.id});
  tx.create(versionRef,{quoteId:quoteRef.id,versionNumber:number,state:"draft",currencyCode:input.data.currencyCode,currencyPrecision:input.data.currencyPrecision,lines:input.data.lines,additionalChargesMinor:input.data.additionalChargesMinor,...totals,validUntil:input.data.validUntil??null,terms:input.data.terms??null,customerSnapshot:previous.get("customerSnapshot"),enquiryId:quote.get("enquiryId")??null,previousVersionId:previous.id,revisionReason:input.data.reason,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,schemaVersion:1});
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
  if(enquiry?.exists&&["not_proceeding","converted_to_order"].includes(String(enquiry.get("status"))))throw new ApiError("CONFLICT");
  await assertQuoteProductPrerequisites(tx,db,version.get("lines") as QuoteInput["lines"],String(quote.get("customerId")),typeof enquiryId==="string"?enquiryId:undefined);
  const checks=await Promise.all(lines.map(line=>{const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;if(line.productCategory==="stencils"&&specs.feasibilityId)return tx.get(db.collection("stencilFeasibility").doc(String(specs.feasibilityId)));if(line.productCategory==="chimneys"&&specs.measurementVersionId)return tx.get(db.collection("chimneyMeasurementVersions").doc(String(specs.measurementVersionId)));return Promise.resolve(null);}));
  const measurementHeads=await Promise.all(checks.map(check=>check?.exists&&typeof check.get("measurementKey")==="string"?tx.get(db.collection("chimneyMeasurementHeads").doc(String(check.get("measurementKey")))):Promise.resolve(null)));
  for(let i=0;i<lines.length;i++){const line=lines[i];if(!line)throw new ApiError("VALIDATION_FAILED");const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;if(line.productCategory==="motor_covers"&&(typeof specs.hp!=="number"||!isAllowedMotorCoverHp(specs.hp)))throw new ApiError("VALIDATION_FAILED");if(line.productCategory==="stencils"){const check=checks[i];if(!check?.exists||check.get("outcome")==="not_feasible"||check.get("enquiryId")!==enquiryId||enquiry?.get("latestStencilFeasibilityId")!==check.id)throw new ApiError("VALIDATION_FAILED");}if(line.productCategory==="chimneys"){const check=checks[i],head=measurementHeads[i];if(!check?.exists||!head?.exists||head.get("latestVersionId")!==check.id||check.get("status")!=="completed"||check.get("customerId")!==quote.get("customerId")||check.get("enquiryId")!==enquiryId||!isHyderabadCity(String(check.get("siteCity")??"")))throw new ApiError("VALIDATION_FAILED");}}
  tx.update(versionRef,{state:"issued",issuedAt:FieldValue.serverTimestamp(),issuedBy:input.actorUid});tx.update(quoteRef,{status:"issued",updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:"quote.issued",summary:`Quotation version ${version.get("versionNumber")} issued`,actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id};
 }});return{...result.value,replayed:result.replayed};
}


export async function decideQuote(input:{quoteId:string;quoteVersionId:string;decision:"approved"|"rejected";method:string;notes?:string|undefined;evidenceReference?:string|undefined}&Actor){
 assertRecordId(input.quoteId);assertRecordId(input.quoteVersionId);const db=getAdminDb(),quoteRef=db.collection("quotes").doc(input.quoteId),versionRef=db.collection("quoteVersions").doc(input.quoteVersionId),decisionRef=db.collection("quoteApprovals").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`quote.decision:${input.quoteVersionId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null},execute:async tx=>{
  const [quote,version]=await Promise.all([tx.get(quoteRef),tx.get(versionRef)]);if(!quote.exists||!version.exists||version.get("quoteId")!==quoteRef.id)throw new ApiError("NOT_FOUND");if(version.get("state")!=="issued"||quote.get("latestVersionId")!==versionRef.id)throw new ApiError("CONFLICT");
  const enquiryId=quote.get("enquiryId");if(typeof enquiryId==="string"){const enquiry=await tx.get(db.collection("enquiries").doc(enquiryId));if(!enquiry.exists||["not_proceeding","converted_to_order"].includes(String(enquiry.get("status"))))throw new ApiError("CONFLICT");}
  await assertQuoteProductPrerequisites(tx,db,version.get("lines") as QuoteInput["lines"],String(quote.get("customerId")),typeof enquiryId==="string"?enquiryId:undefined);
  const validUntil=version.get("validUntil") as string|null;const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());if(validUntil&&validUntil<today)throw new ApiError("CONFLICT");
  tx.create(decisionRef,{quoteId:quoteRef.id,quoteVersionId:versionRef.id,decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null,recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid,schemaVersion:1});
  tx.update(versionRef,{state:input.decision,decisionRecordId:decisionRef.id});tx.update(quoteRef,{status:input.decision,approvedVersionId:input.decision==="approved"?versionRef.id:FieldValue.delete(),updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"quote",entityId:quoteRef.id,action:`quote.${input.decision}`,summary:`Quotation version ${version.get("versionNumber")} ${input.decision}`,actorUid:input.actorUid,requestId:input.requestId});
  return{quoteId:quoteRef.id,quoteVersionId:versionRef.id,decisionRecordId:decisionRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function convertApprovedQuote(input:{quoteId:string;quoteVersionId:string;orderNotes?:string|undefined}&Actor){
 assertRecordId(input.quoteId);assertRecordId(input.quoteVersionId);const db=getAdminDb(),quoteRef=db.collection("quotes").doc(input.quoteId),versionRef=db.collection("quoteVersions").doc(input.quoteVersionId),orderRef=db.collection("orders").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`quote.convert:${input.quoteVersionId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{quoteVersionId:input.quoteVersionId,orderNotes:input.orderNotes??null},execute:async tx=>{
  const [quote,version]=await Promise.all([tx.get(quoteRef),tx.get(versionRef)]);if(!quote.exists||!version.exists||version.get("quoteId")!==quoteRef.id)throw new ApiError("NOT_FOUND");
  const existing=quote.get("convertedOrderId");if(existing){const existingOrder=await tx.get(db.collection("orders").doc(String(existing)));if(!existingOrder.exists||existingOrder.get("quoteVersionId")!==versionRef.id)throw new ApiError("CONFLICT");return{orderId:String(existing),replayed:true};}
  if(quote.get("latestVersionId")!==versionRef.id||quote.get("approvedVersionId")!==versionRef.id||version.get("state")!=="approved")throw new ApiError("CONFLICT");
  const lines=version.get("lines") as Array<Record<string,unknown>>;if(!Array.isArray(lines)||!lines.length||lines.length>50)throw new ApiError("VALIDATION_FAILED");
  const enquiryId=quote.get("enquiryId");const enquiryRef=typeof enquiryId==="string"?db.collection("enquiries").doc(enquiryId):null;const enquiry=enquiryRef?await tx.get(enquiryRef):null;if(enquiry?.exists&&["not_proceeding","converted_to_order"].includes(String(enquiry.get("status"))))throw new ApiError("CONFLICT");
  await assertQuoteProductPrerequisites(tx,db,version.get("lines") as QuoteInput["lines"],String(quote.get("customerId")),typeof enquiryId==="string"?enquiryId:undefined);
  const measurements=await Promise.all(lines.map(line=>{const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;return line.productCategory==="chimneys"&&specs.measurementVersionId?tx.get(db.collection("chimneyMeasurementVersions").doc(String(specs.measurementVersionId))):Promise.resolve(null);}));
  const measurementHeads=await Promise.all(measurements.map(check=>check?.exists&&typeof check.get("measurementKey")==="string"?tx.get(db.collection("chimneyMeasurementHeads").doc(String(check.get("measurementKey")))):Promise.resolve(null)));
  const feasibility=await Promise.all(lines.map(line=>{const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;return line.productCategory==="stencils"&&specs.feasibilityId?tx.get(db.collection("stencilFeasibility").doc(String(specs.feasibilityId))):Promise.resolve(null);}));
  for(let i=0;i<lines.length;i++){const line=lines[i];if(!line)throw new ApiError("VALIDATION_FAILED");const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;if(line.productCategory==="motor_covers"&&(typeof specs.hp!=="number"||!isAllowedMotorCoverHp(specs.hp)))throw new ApiError("VALIDATION_FAILED");if(line.productCategory==="stencils"){const check=feasibility[i];if(!check?.exists||check.get("outcome")==="not_feasible"||check.get("enquiryId")!==enquiryId||enquiry?.get("latestStencilFeasibilityId")!==check.id)throw new ApiError("VALIDATION_FAILED");}if(line.productCategory==="chimneys"){const check=measurements[i],head=measurementHeads[i];if(!check?.exists||!head?.exists||head.get("latestVersionId")!==check.id||check.get("status")!=="completed"||check.get("customerId")!==quote.get("customerId")||check.get("enquiryId")!==enquiryId||!isHyderabadCity(String(check.get("siteCity")??"")))throw new ApiError("VALIDATION_FAILED");}}
  const itemRefs=lines.map(()=>db.collection("orderItems").doc());
  tx.create(orderRef,{quoteId:quoteRef.id,quoteVersionId:versionRef.id,customerId:quote.get("customerId"),contactId:quote.get("contactId")??null,locationId:quote.get("locationId")??null,enquiryId:enquiryId??null,source:enquiry?.get("source")??null,customerSnapshot:version.get("customerSnapshot"),currencyCode:version.get("currencyCode"),currencyPrecision:version.get("currencyPrecision"),quoteTotalMinor:version.get("totalMinor"),status:"in_progress",notes:input.orderNotes??null,createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,schemaVersion:1});
  for(let i=0;i<lines.length;i++){const line=lines[i];const itemRef=itemRefs[i];if(!line||!itemRef)throw new ApiError("VALIDATION_FAILED");const category=String(line.productCategory) as ProductCategory;const specs=(line.specifications&&typeof line.specifications==="object"?line.specifications:{}) as Record<string,unknown>;const initialStage=category==="stencils"?"quotation_approval":category==="motor_covers"?"order_confirmed":"measured";tx.create(itemRef,{orderId:orderRef.id,quoteLineIndex:i,productCategory:category,description:line.description,quantity:line.quantity,unit:line.unit,specifications:specs,stage:initialStage,orderedQuantity:line.quantity,cancelledQuantity:0,fulfilledQuantity:0,specVersion:1,approvedQuoteVersionId:versionRef.id,...(category==="chimneys"?{measurementVersionId:specs.measurementVersionId}:{}),createdAt:FieldValue.serverTimestamp(),createdBy:input.actorUid,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid,schemaVersion:1});}
  tx.update(quoteRef,{status:"converted",convertedOrderId:orderRef.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  if(enquiry?.exists&&enquiryRef){const previousStatus=String(enquiry.get("status")??"new");tx.update(enquiryRef,{status:"converted_to_order",updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});appendEvent(tx,{entityType:"enquiry",entityId:enquiryRef.id,action:"enquiry.status_changed",summary:"Enquiry converted to order",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"enquiryStatusEvents",eventData:{fromStatus:previousStatus,toStatus:"converted_to_order",reason:"Approved quotation converted to order."}});}
  appendEvent(tx,{entityType:"order",entityId:orderRef.id,action:"order.created_from_quote",summary:"Approved quotation converted to order",actorUid:input.actorUid,requestId:input.requestId});
  return{orderId:orderRef.id,quoteId:quoteRef.id,quoteVersionId:versionRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function recordChimneyMeasurement(input:z.infer<typeof schema.chimneyMeasurementSchema>&Actor){
 const db=getAdminDb();if(!isHyderabadCity(input.siteCity))throw new ApiError("VALIDATION_FAILED");const visitDate=ensureDate(input.visitAt);if(visitDate.getTime()>Date.now())throw new ApiError("VALIDATION_FAILED");const customerRef=db.collection("customers").doc(input.customerId);const headId=input.orderItemId?`item_${input.orderItemId}`:`enquiry_${input.enquiryId}`;const headRef=db.collection("chimneyMeasurementHeads").doc(headId),versionRef=db.collection("chimneyMeasurementVersions").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`chimney.measurement:${headId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{enquiryId:input.enquiryId??null,orderItemId:input.orderItemId??null,customerId:input.customerId,siteCity:input.siteCity,siteAddress:input.siteAddress,visitAt:input.visitAt,unit:input.unit,measurements:input.measurements,notes:input.notes??null},execute:async tx=>{
  const [head,item,enquiry,customer]=await Promise.all([tx.get(headRef),input.orderItemId?tx.get(db.collection("orderItems").doc(input.orderItemId)):Promise.resolve(null),input.enquiryId?tx.get(db.collection("enquiries").doc(input.enquiryId)):Promise.resolve(null),tx.get(customerRef)]);
  if(!customer.exists||customer.get("status")!=="active")throw new ApiError("NOT_FOUND");
  if(input.orderItemId&&(!item?.exists||item?.get("productCategory")!=="chimneys"||!["measurement_pending","measured"].includes(String(item?.get("stage")))))throw new ApiError("NOT_FOUND");
  if(input.enquiryId&&(!enquiry?.exists||!(enquiry?.get("productCategories") as string[]??[]).includes("chimneys")||(enquiry?.get("customerId")&&enquiry?.get("customerId")!==input.customerId)))throw new ApiError("NOT_FOUND");
  if(input.enquiryId&&!input.orderItemId&&["converted_to_order","not_proceeding"].includes(String(enquiry?.get("status"))))throw new ApiError("CONFLICT");
  if(item?.exists){const order=await tx.get(db.collection("orders").doc(String(item.get("orderId"))));if(!order.exists||order.get("customerId")!==input.customerId||(input.enquiryId&&order.get("enquiryId")!==input.enquiryId))throw new ApiError("VALIDATION_FAILED");}
  const versionNumber=Number(head.get("latestVersionNumber")??0)+1;
  tx.create(versionRef,{measurementKey:headId,versionNumber,customerId:input.customerId,enquiryId:input.enquiryId??null,orderItemId:input.orderItemId??null,siteCity:input.siteCity,siteAddress:input.siteAddress,visitAt:Timestamp.fromDate(visitDate),unit:input.unit,measurements:input.measurements,notes:input.notes??null,status:"completed",recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid,schemaVersion:1});
  tx.set(headRef,{latestVersionNumber:versionNumber,latestVersionId:versionRef.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid},{merge:true});
  if(item?.exists){const specifications=(item.get("specifications")??{}) as Record<string,unknown>;tx.update(item.ref,{measurementVersionId:versionRef.id,specifications:{...specifications,measurementVersionId:versionRef.id},specVersion:Number(item.get("specVersion")??1)+1,stage:"measured",updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});appendEvent(tx,{entityType:"orderItem",entityId:item.id,action:"chimney.measurement_completed",summary:"Chimney site measurement completed",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{toStage:"measured",measurementVersionId:versionRef.id}});}
  appendEvent(tx,{entityType:"customer",entityId:input.customerId,action:"chimney.measurement_recorded",summary:"Chimney site measurement recorded",actorUid:input.actorUid,requestId:input.requestId});
  return{measurementVersionId:versionRef.id,versionNumber};
 }});return{...result.value,replayed:result.replayed};
}

export async function confirmStencilPayment(input:{orderItemId:string;reference:string;notes?:string|undefined}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`stencil.payment-attestation:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{reference:input.reference,notes:input.notes??null},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists||item.get("productCategory")!=="stencils")throw new ApiError("NOT_FOUND");if(item.get("stage")!=="quotation_approval"||!item.get("approvedQuoteVersionId"))throw new ApiError("CONFLICT");
  const version=await tx.get(db.collection("quoteVersions").doc(String(item.get("approvedQuoteVersionId"))));if(!version.exists||version.get("state")!=="approved")throw new ApiError("CONFLICT");
  tx.update(ref,{paymentConfirmedAt:FieldValue.serverTimestamp(),paymentConfirmedBy:input.actorUid,paymentConfirmationReference:input.reference,paymentConfirmationNotes:input.notes??null,stage:"payment_confirmation",updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:"stencil.payment_attested",summary:"Administrator recorded payment confirmation (not a finance ledger entry)",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{toStage:"payment_confirmation"}});
  return{orderItemId:ref.id,paymentConfirmed:true};
 }});return{...result.value,replayed:result.replayed};
}

export async function transitionOrderItem(input:{orderItemId:string;toStage:string;reason?:string|undefined}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.stage:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{toStage:input.toStage,reason:input.reason??null},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists)throw new ApiError("NOT_FOUND");const category=String(item.get("productCategory")) as ProductCategory;const from=String(item.get("stage"));
  if(!canTransitionItem(category,from,input.toStage)||input.toStage==="payment_confirmation"||input.toStage==="ready"||input.toStage==="ready_for_collection"||input.toStage==="delivery_arranged"||input.toStage==="completed")throw new ApiError("CONFLICT");
  if(category==="stencils"&&input.toStage==="designing"&&!canStartStencilDesign({approvedQuoteVersionId:String(item.get("approvedQuoteVersionId")??"")||null,paymentConfirmedAt:item.get("paymentConfirmedAt")}))throw new ApiError("CONFLICT");
  if(category==="chimneys"&&input.toStage==="manufacturing"){const id=String(item.get("measurementVersionId")??"");const measurement=id?await tx.get(db.collection("chimneyMeasurementVersions").doc(id)):null;const key=measurement?.exists?String(measurement.get("measurementKey")??""):"";const head=key?await tx.get(db.collection("chimneyMeasurementHeads").doc(key)):null;if(!measurement?.exists||!head?.exists||head.get("latestVersionId")!==id||measurement.get("status")!=="completed"||!isHyderabadCity(String(measurement.get("siteCity")??"")))throw new ApiError("CONFLICT");}
  tx.update(ref,{stage:input.toStage,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:"orderItem.stage_changed",summary:`Production stage changed to ${input.toStage}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{fromStage:from,toStage:input.toStage,reason:input.reason??null}});
  return{orderItemId:ref.id,fromStage:from,toStage:input.toStage};
 }});return{...result.value,replayed:result.replayed};
}

export async function recordQualityCheck(input:{orderItemId:string;result:"passed"|"failed";findings:string}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId),qualityRef=db.collection("qualityChecks").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.quality:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{result:input.result,findings:input.findings},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists||item.get("stage")!=="quality_check")throw new ApiError("CONFLICT");const category=String(item.get("productCategory")) as ProductCategory;
  const next=input.result==="passed"?(category==="stencils"?"ready":category==="motor_covers"?"ready_for_collection":"ready"):(category==="stencils"?"manufacturing":category==="motor_covers"?"manufacturing_preparation":"manufacturing");
  tx.create(qualityRef,{orderItemId:ref.id,result:input.result,findings:input.findings,checkedAt:FieldValue.serverTimestamp(),checkedBy:input.actorUid,schemaVersion:1});
  tx.update(ref,{stage:next,lastQualityCheckId:qualityRef.id,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:input.result==="passed"?"quality.passed":"quality.failed",summary:input.result==="passed"?"Quality check passed":"Quality check failed; item returned for rework",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{fromStage:"quality_check",toStage:next,qualityCheckId:qualityRef.id,findings:input.findings}});
  return{orderItemId:ref.id,qualityCheckId:qualityRef.id,nextStage:next};
 }});return{...result.value,replayed:result.replayed};
}

export async function recordMotorTransport(input:{orderItemId:string;provider:"porter"|"other";customerPaid:true;reference?:string|undefined;notes?:string|undefined}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),ref=db.collection("orderItems").doc(input.orderItemId);
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`motor.transport:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{provider:input.provider,customerPaid:input.customerPaid,reference:input.reference??null,notes:input.notes??null},execute:async tx=>{
  const item=await tx.get(ref);if(!item.exists||item.get("productCategory")!=="motor_covers")throw new ApiError("NOT_FOUND");if(!isBulkMotorTransportEligible(Number(item.get("orderedQuantity")))||item.get("stage")!=="ready_for_collection")throw new ApiError("CONFLICT");
  tx.update(ref,{stage:"delivery_arranged",transportArrangement:{provider:input.provider,customerPaid:true,reference:input.reference??null,notes:input.notes??null,recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid},updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid});
  appendEvent(tx,{entityType:"orderItem",entityId:ref.id,action:"motor.transport_arranged",summary:"Customer-paid bulk transport manually recorded",actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{provider:input.provider,customerPaid:true}});
  return{orderItemId:ref.id,stage:"delivery_arranged"};
 }});return{...result.value,replayed:result.replayed};
}

export async function createItemChangeRequest(input:{orderItemId:string;proposedSpecifications:Record<string,unknown>;reason:string}&Actor){
 assertRecordId(input.orderItemId);const db=getAdminDb(),itemRef=db.collection("orderItems").doc(input.orderItemId),requestRef=db.collection("orderItemChangeRequests").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.change-request:${input.orderItemId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{proposedSpecifications:input.proposedSpecifications,reason:input.reason},execute:async tx=>{
  const item=await tx.get(itemRef);if(!item.exists||item.get("stage")==="completed"||item.get("stage")==="cancelled")throw new ApiError("CONFLICT");
  await assertProductSpecifications(tx,db,item,input.proposedSpecifications);
  const pending=await tx.get(db.collection("orderItemChangeRequests").where("orderItemId","==",itemRef.id).where("status","==","pending").limit(1));if(!pending.empty)throw new ApiError("CONFLICT");
  tx.create(requestRef,{orderItemId:itemRef.id,orderId:item.get("orderId"),baseSpecVersion:Number(item.get("specVersion")??1),currentSpecifications:item.get("specifications")??{},proposedSpecifications:input.proposedSpecifications,reason:input.reason,status:"pending",requestedAt:FieldValue.serverTimestamp(),requestedBy:input.actorUid,schemaVersion:1});
  appendEvent(tx,{entityType:"orderItem",entityId:itemRef.id,action:"orderItem.change_requested",summary:"Specification change requested",actorUid:input.actorUid,requestId:input.requestId});
  return{changeRequestId:requestRef.id,orderItemId:itemRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function decideItemChangeRequest(input:{changeRequestId:string;decision:"approved"|"rejected";method:string;notes?:string|undefined;evidenceReference?:string|undefined}&Actor){
 assertRecordId(input.changeRequestId);const db=getAdminDb(),requestRef=db.collection("orderItemChangeRequests").doc(input.changeRequestId),decisionRef=db.collection("orderItemChangeDecisions").doc();
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`orderItem.change-decision:${input.changeRequestId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null},execute:async tx=>{
  const request=await tx.get(requestRef);if(!request.exists||request.get("status")!=="pending")throw new ApiError("CONFLICT");const itemRef=db.collection("orderItems").doc(String(request.get("orderItemId")));const item=await tx.get(itemRef);if(!item.exists)throw new ApiError("NOT_FOUND");if(item.get("stage")==="completed"||item.get("stage")==="cancelled"||Number(item.get("specVersion")??1)!==Number(request.get("baseSpecVersion")??1))throw new ApiError("CONFLICT");
  const proposedSpecifications=request.get("proposedSpecifications") as Record<string,unknown>;
  if(input.decision==="approved")await assertProductSpecifications(tx,db,item,proposedSpecifications);
  tx.create(decisionRef,{changeRequestId:requestRef.id,orderItemId:itemRef.id,decision:input.decision,method:input.method,notes:input.notes??null,evidenceReference:input.evidenceReference??null,decidedAt:FieldValue.serverTimestamp(),decidedBy:input.actorUid,schemaVersion:1});
  tx.update(requestRef,{status:input.decision,decisionRecordId:decisionRef.id,decidedAt:FieldValue.serverTimestamp(),decidedBy:input.actorUid,decisionMethod:input.method,decisionNotes:input.notes??null,decisionEvidenceReference:input.evidenceReference??null});
  if(input.decision==="approved"){const patch:Record<string,unknown>={specifications:proposedSpecifications,specVersion:Number(item.get("specVersion")??1)+1,updatedAt:FieldValue.serverTimestamp(),updatedBy:input.actorUid};if(item.get("productCategory")==="chimneys")patch.measurementVersionId=proposedSpecifications.measurementVersionId;tx.update(itemRef,patch);}
  appendEvent(tx,{entityType:"orderItem",entityId:itemRef.id,action:`orderItem.change_${input.decision}`,summary:`Specification change ${input.decision}`,actorUid:input.actorUid,requestId:input.requestId,eventCollection:"orderItemEvents",eventData:{changeRequestId:requestRef.id,decision:input.decision,decisionRecordId:decisionRef.id}});
  return{changeRequestId:requestRef.id,decisionRecordId:decisionRef.id};
 }});return{...result.value,replayed:result.replayed};
}

export async function listOperations(resource:"quotes"|"orders"|"production"|"enquiries",params:{pageSize:string|null;cursor:string|null;status?:string|null}){
 const db=getAdminDb();const pageSize=parsePageSize(params.pageSize);const collection=resource==="quotes"?"quotes":resource==="orders"?"orders":resource==="production"?"orderItems":"enquiries";let query:Query<DocumentData>=db.collection(collection);
 if(params.status){const allowed=["draft","issued","approved","rejected","converted","in_progress","completed","cancelled","new","contacted","requirements_pending","feasibility_checking","quotation_pending","quotation_sent","awaiting_customer_decision","approved","converted_to_order","not_proceeding","requirements_received","payment_confirmation","design_pending","designing","design_approval","manufacturing","quality_check","ready","order_confirmed","manufacturing_preparation","ready_for_collection","delivery_arranged","measurement_pending","measured"];if(!allowed.includes(params.status))throw new ApiError("INVALID_REQUEST");query=query.where(resource==="production"?"stage":"status", "==", params.status);}
 query=query.orderBy("updatedAt","desc").orderBy(FieldPath.documentId(),"desc");
 if(params.cursor){if(params.cursor.length>1024)throw new ApiError("INVALID_REQUEST");try{const c=JSON.parse(Buffer.from(params.cursor,"base64url").toString()) as {time:number;id:string};if(!Number.isFinite(c.time)||typeof c.id!=="string")throw new Error();query=query.startAfter(Timestamp.fromMillis(c.time),c.id);}catch{throw new ApiError("INVALID_REQUEST");}}
 const snap=await query.limit(pageSize+1).get();const hasMore=snap.docs.length>pageSize;const docs=hasMore?snap.docs.slice(0,pageSize):snap.docs;const last=docs.at(-1);let items=docs.map(asPlain);if(resource==="quotes"){const customers=await Promise.all(items.map(item=>db.collection("customers").doc(String(item.customerId)).get()));items=items.map((item,index)=>({...item,customerDisplayName:customers[index]?.get("displayName")??null,customerPhone:customers[index]?.get("primaryPhone")??null}));}return{items,hasMore,nextCursor:hasMore&&last?Buffer.from(JSON.stringify({time:(last.get("updatedAt") as Timestamp).toMillis(),id:last.id})).toString("base64url"):null};
}

export async function getQuoteDetail(quoteId:string){
 assertRecordId(quoteId);const db=getAdminDb();const ref=db.collection("quotes").doc(quoteId);const quote=await ref.get();if(!quote.exists)throw new ApiError("NOT_FOUND");
 const [versions,decisions]=await Promise.all([
  db.collection("quoteVersions").where("quoteId","==",quoteId).orderBy("versionNumber","desc").limit(25).get(),
  db.collection("quoteApprovals").where("quoteId","==",quoteId).orderBy("recordedAt","desc").limit(25).get(),
 ]);
 return{quote:asPlain(quote),versions:versions.docs.map(asPlain),decisions:decisions.docs.map(asPlain)};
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
 return{order:asPlain(order),items:items.docs.map((item,index)=>({...asPlain(item),events:histories[index]?.docs.map(asPlain)??[],changeRequests:changeRequests[index]?.docs.map(asPlain)??[]} as Record<string,unknown>&{id:string})),fulfilments:fulfilments.docs.map(asPlain)};
}

export async function listAssignableAdmins(){const snapshot=await getAdminDb().collection("admins").where("active","==",true).limit(5).get();return snapshot.docs.filter(doc=>doc.get("role")==="admin").map(doc=>({id:doc.id,email:String(doc.get("email")??""),displayName:String(doc.get("displayName")??"")}));}
export async function listEnquiryStatusHistory(enquiryId:string){assertRecordId(enquiryId);const snap=await getAdminDb().collection("enquiryStatusEvents").where("entityId","==",enquiryId).orderBy("occurredAt","desc").limit(50).get();return snap.docs.map(asPlain);}
export async function listChimneyMeasurementsForEnquiry(enquiryId:string){assertRecordId(enquiryId);const snap=await getAdminDb().collection("chimneyMeasurementVersions").where("enquiryId","==",enquiryId).orderBy("versionNumber","desc").limit(25).get();return snap.docs.map(asPlain);}export async function recordFulfilment(input:z.infer<typeof schema.fulfilmentSchema>&Actor){
 const fulfilledDate=ensureDate(input.fulfilledAt);if(fulfilledDate.getTime()>Date.now())throw new ApiError("VALIDATION_FAILED");
 const db=getAdminDb(),fulfilmentRef=db.collection("fulfilments").doc();const unique=new Set(input.items.map(x=>x.orderItemId));if(unique.size!==input.items.length)throw new ApiError("VALIDATION_FAILED");
 const result=await runIdempotentTransaction({db,actorUid:input.actorUid,operation:`fulfilment.create:${input.orderId}`,idempotencyKey:input.idempotencyKey,requestId:input.requestId,payload:{orderId:input.orderId,method:input.method,fulfilledAt:input.fulfilledAt,recipient:input.recipient,destination:input.destination,items:input.items,notes:input.notes??null,proofReference:input.proofReference??null},execute:async tx=>{
  const orderRef=db.collection("orders").doc(input.orderId);const order=await tx.get(orderRef);if(!order.exists)throw new ApiError("NOT_FOUND");
  const allItems=await tx.get(db.collection("orderItems").where("orderId","==",input.orderId).limit(51));if(allItems.size>50)throw new ApiError("CONFLICT");
  const byId=new Map(allItems.docs.map(doc=>[doc.id,doc]));
  for(const line of input.items){const item=byId.get(line.orderItemId);if(!item)throw new ApiError("VALIDATION_FAILED");const category=String(item.get("productCategory"));const stage=String(item.get("stage"));if(!(stage==="ready"||stage==="ready_for_collection"||stage==="delivery_arranged"||stage==="completed"))throw new ApiError("CONFLICT");if(category==="motor_covers"&&input.method==="delivery"&&stage!=="delivery_arranged")throw new ApiError("CONFLICT");if(category==="motor_covers"&&input.method==="collection"&&stage!=="ready_for_collection"&&stage!=="completed")throw new ApiError("CONFLICT");const remaining=remainingToFulfil(Number(item.get("orderedQuantity")),Number(item.get("cancelledQuantity")??0),Number(item.get("fulfilledQuantity")??0));if(line.quantity>remaining)throw new ApiError("CONFLICT");}
  tx.create(fulfilmentRef,{orderId:input.orderId,method:input.method,fulfilledAt:Timestamp.fromDate(fulfilledDate),recipient:input.recipient,destination:input.destination,items:input.items,notes:input.notes??null,proofReference:input.proofReference??null,recordedAt:FieldValue.serverTimestamp(),recordedBy:input.actorUid,schemaVersion:1});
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

