import { randomUUID } from "node:crypto";
import { afterAll,describe,expect,it } from "vitest";
import { getAdminDb } from "@/lib/firebase/admin";
import { createCustomer,createContact,createEnquiry,createLocation,updateCustomer } from "@/lib/platform/service";
import { createStencilFeasibility,createQuote,issueQuote,decideQuote,reviseQuote,convertApprovedQuote,confirmStencilPayment,transitionOrderItem,recordChimneyMeasurement,recordQualityCheck,recordMotorTransport,recordFulfilment,mergeCustomerRecords,cancelOrderItem,createItemChangeRequest,decideItemChangeRequest,transitionEnquiry,linkEnquiryCustomer,assignEnquiry,listAssignableAdmins,listOperations,findCustomerDuplicates } from "./service";
const db=getAdminDb(),actorUid="phase10-"+randomUUID();
const key=()=> "phase10-"+randomUUID();
async function customer(name:string){return createCustomer({data:{customerType:"individual",displayName:name,primaryPhone:"+91 90000 00001"},actorUid,requestId:randomUUID(),idempotencyKey:key()});}
async function enquiry(customerId:string,category:"stencils"|"motor_covers"|"chimneys"){return createEnquiry({data:{customerId,contactName:"Test Contact",contactPhone:"+91 90000 00001",source:"phone",productCategories:[category],initialRequirements:"Phase 10 integration fixture."},actorUid,requestId:randomUUID(),idempotencyKey:key()});}
async function approve(quoteId:string,versionId:string){await issueQuote({quoteId,quoteVersionId:versionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});await decideQuote({quoteId,quoteVersionId:versionId,decision:"approved",method:"in_person",notes:"Approved for integration test.",actorUid,requestId:randomUUID(),idempotencyKey:key()});}
async function quoteFor(customerId:string,enquiryId:string,category:"stencils"|"motor_covers"|"chimneys",specifications:Record<string,unknown>,quantity=1){const created=await createQuote({data:{customerId,enquiryId,currencyCode:"TST",currencyPrecision:2,lines:[{productCategory:category,description:"Test item",quantity,unit:"piece",unitRateMinor:1000,discountMinor:0,specifications}],additionalChargesMinor:0,overallDiscountMinor:0},actorUid,requestId:randomUUID(),idempotencyKey:key()});return created;}
async function items(orderId:string){return (await db.collection("orderItems").where("orderId","==",orderId).get()).docs;}
async function firstItem(orderId:string){const found=await items(orderId);const item=found[0];if(!item)throw new Error("Expected an order item.");return item;}
afterAll(async()=>{
 const cleanup:[string,string][]=[["customers","createdBy"],["customerContacts","createdBy"],["customerLocations","createdBy"],["enquiries","createdBy"],["communications","createdBy"],["attachmentMetadata","uploadedBy"],["admins","createdBy"],["quotes","createdBy"],["quoteVersions","createdBy"],["quoteApprovals","recordedBy"],["orders","createdBy"],["orderItems","createdBy"],["orderItemEvents","actorUid"],["orderItemCancellations","cancelledBy"],["orderItemChangeRequests","requestedBy"],["orderItemChangeDecisions","decidedBy"],["fulfilments","recordedBy"],["qualityChecks","checkedBy"],["stencilFeasibility","createdBy"],["chimneyMeasurementVersions","recordedBy"],["chimneyMeasurementHeads","updatedBy"],["customerMergeEvents","actorUid"],["enquiryStatusEvents","actorUid"],["activityEvents","actorUid"],["auditEvents","actorUid"],["idempotencyRecords","actorUid"]];
 for(const [collection,field] of cleanup){try{const snap=await db.collection(collection).where(field,"==",actorUid).get();for(let i=0;i<snap.docs.length;i+=400){const batch=db.batch();snap.docs.slice(i,i+400).forEach(doc=>batch.delete(doc.ref));await batch.commit();}}catch{/* cleanup must not hide test results */}}
});
describe("Phase 10 CRM, quotation, order and production (Auth + Firestore emulators)",()=>{
 it("snapshots selected customer location and its site contact into the approved order",async()=>{
  const c=await customer("Order Snapshot Customer");
  const location=await createLocation({customerId:c.customerId,data:{label:"Factory",locationType:"factory",city:"Hyderabad",addressLine1:"Test Road",contactName:"Factory Contact",contactPhone:"+91 90000 00003",isDefault:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const q=await createQuote({data:{customerId:c.customerId,locationId:location.locationId,currencyCode:"TST",currencyPrecision:2,lines:[{productCategory:"motor_covers",description:"Snapshot test cover",quantity:1,unit:"piece",unitRateMinor:1000,discountMinor:0,specifications:{hp:1}}],additionalChargesMinor:0,overallDiscountMinor:0},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await approve(q.quoteId,q.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const version=await db.collection("quoteVersions").doc(q.quoteVersionId).get();
  const snapshot=version.get("customerSnapshot") as {location?:{contactName?:string;addressLine1?:string}};
  expect(snapshot.location?.contactName).toBe("Factory Contact");expect(snapshot.location?.addressLine1).toBe("Test Road");
  const savedOrder=await db.collection("orders").doc(order.orderId).get();
  expect((savedOrder.get("customerSnapshot") as {location?:{contactName?:string}}).location?.contactName).toBe("Factory Contact");
 });
 it("paginates CRM lists with bounded stable cursors and filters",async()=>{
  const c=await customer("Pagination Customer");
  const created=await Promise.all([enquiry(c.customerId,"motor_covers"),enquiry(c.customerId,"stencils"),enquiry(c.customerId,"chimneys")]);for(const entry of created)await transitionEnquiry({enquiryId:entry.enquiryId,toStatus:"requirements_pending",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const first=await listOperations("enquiries",{pageSize:"2",cursor:null,status:"requirements_pending"});
  expect(first.items).toHaveLength(2);expect(first.nextCursor).toBeTruthy();
  const second=await listOperations("enquiries",{pageSize:"2",cursor:first.nextCursor,status:"requirements_pending"});
  expect(second.items).toHaveLength(1);
  expect(new Set([...first.items,...second.items].map(item=>item.id)).size).toBe(3);
 });
 it("surfaces exact normalized business-name matches without auto-merging unrelated customers",async()=>{
  const source=await createCustomer({data:{customerType:"individual",displayName:"Person One",primaryPhone:"+91 90000 00101",businessName:"Example Fabrication"},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const match=await createCustomer({data:{customerType:"individual",displayName:"Person Two",primaryPhone:"+91 90000 00102",businessName:"Example Fabrication"},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const unrelated=await createCustomer({data:{customerType:"individual",displayName:"Unrelated",primaryPhone:"+91 90000 00103",businessName:"Different Works"},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const candidates=await findCustomerDuplicates(source.customerId);
  expect(candidates.candidates.find(item=>item.id===match.customerId)?.reasons).toContain("business_name");
  expect(candidates.candidates.some(item=>item.id===unrelated.customerId)).toBe(false);
  expect((await db.collection("customers").doc(source.customerId).get()).get("status")).toBe("active");
 });
 it("stores a site-specific contact on a customer location",async()=>{
  const c=await customer("Location Contact Customer");
  const location=await createLocation({customerId:c.customerId,data:{label:"Chimney site",locationType:"site",city:"Hyderabad",contactName:"Site Contact",contactPhone:"+91 90000 00002",contactEmail:"site@example.test",isDefault:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const saved=await db.collection("customerLocations").doc(location.locationId).get();
  expect(saved.get("contactName")).toBe("Site Contact");expect(saved.get("contactPhone")).toBe("+91 90000 00002");
 });
 it("links an enquiry once and preserves the customer-link audit",async()=>{
  const first=await customer("First Link Customer"),second=await customer("Second Link Customer");
  const e=await createEnquiry({data:{contactName:"Unlinked Contact",contactPhone:"+91 90000 00001",source:"website",productCategories:["motor_covers"],initialRequirements:"Unlinked enquiry fixture."},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await linkEnquiryCustomer({enquiryId:e.enquiryId,customerId:first.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await expect(linkEnquiryCustomer({enquiryId:e.enquiryId,customerId:second.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  expect((await db.collection("enquiries").doc(e.enquiryId).get()).get("customerId")).toBe(first.customerId);
  const activity=await db.collection("activityEvents").where("entityId","==",e.enquiryId).get();
  const linkEvent=activity.docs.find(doc=>doc.get("action")==="enquiry.customer_linked");
  expect(linkEvent?.get("previousCustomerId")).toBe(null);
  expect(linkEvent?.get("customerId")).toBe(first.customerId);
 });
 it("assigns enquiries only to active admins and preserves assignment history",async()=>{
  const c=await customer("Assignment History Customer"),e=await enquiry(c.customerId,"motor_covers");
  const firstAdmin=db.collection("admins").doc(randomUUID()),secondAdmin=db.collection("admins").doc(randomUUID()),inactiveAdmin=db.collection("admins").doc(randomUUID());
  await Promise.all([
   firstAdmin.set({active:true,role:"admin",email:"first-admin@example.invalid",createdBy:actorUid}),
   secondAdmin.set({active:true,role:"admin",email:"second-admin@example.invalid",createdBy:actorUid}),
   inactiveAdmin.set({active:false,role:"admin",email:"inactive-admin@example.invalid",createdBy:actorUid}),
  ]);
  await assignEnquiry({enquiryId:e.enquiryId,assignedAdminUid:firstAdmin.id,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await assignEnquiry({enquiryId:e.enquiryId,assignedAdminUid:secondAdmin.id,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await expect(assignEnquiry({enquiryId:e.enquiryId,assignedAdminUid:inactiveAdmin.id,actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
  const [activity,admins]=await Promise.all([db.collection("activityEvents").where("entityId","==",e.enquiryId).get(),listAssignableAdmins()]);
  const assignments=activity.docs.filter(doc=>doc.get("action")==="enquiry.assigned").sort((a,b)=>a.get("occurredAt").toMillis()-b.get("occurredAt").toMillis());
  expect(assignments).toHaveLength(2);
  expect(assignments[0]?.get("previousAssignedAdminUid")).toBe(null);
  expect(assignments[0]?.get("assignedAdminUid")).toBe(firstAdmin.id);
  expect(assignments[1]?.get("previousAssignedAdminUid")).toBe(firstAdmin.id);
  expect(assignments[1]?.get("assignedAdminUid")).toBe(secondAdmin.id);
  expect(admins.map(admin=>admin.id)).toEqual(expect.arrayContaining([firstAdmin.id,secondAdmin.id]));
 });
 it("enforces enquiry lifecycle against issued and approved quotation state",async()=>{
  const c=await customer("Enquiry Lifecycle Customer"),e=await enquiry(c.customerId,"motor_covers");
  await transitionEnquiry({enquiryId:e.enquiryId,toStatus:"contacted",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionEnquiry({enquiryId:e.enquiryId,toStatus:"quotation_pending",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await expect(transitionEnquiry({enquiryId:e.enquiryId,toStatus:"approved",actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  const q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:1});await issueQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionEnquiry({enquiryId:e.enquiryId,toStatus:"quotation_sent",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionEnquiry({enquiryId:e.enquiryId,toStatus:"awaiting_customer_decision",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await decideQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,decision:"approved",method:"phone",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionEnquiry({enquiryId:e.enquiryId,toStatus:"approved",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect((await db.collection("enquiries").doc(e.enquiryId).get()).get("status")).toBe("converted_to_order");
  expect(order.orderId).toBeTruthy();
  await expect(quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:1})).rejects.toMatchObject({code:"CONFLICT"});
 });
 it("allows only one concurrent customer decision for an issued quote version",async()=>{
  const c=await customer("Concurrent Decision Customer"),e=await enquiry(c.customerId,"motor_covers"),q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:1});
  await issueQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const results=await Promise.allSettled([
   decideQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,decision:"approved",method:"phone",actorUid,requestId:randomUUID(),idempotencyKey:key()}),
   decideQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,decision:"rejected",method:"phone",actorUid,requestId:randomUUID(),idempotencyKey:key()}),
  ]);
  expect(results.filter(result=>result.status==="fulfilled")).toHaveLength(1);
  expect(results.filter(result=>result.status==="rejected")).toHaveLength(1);
 });
 it("rejects conversion replay when the requested version differs from the converted version",async()=>{
  const cst=await customer("Exact Conversion Version Customer"),e=await enquiry(cst.customerId,"motor_covers"),q=await quoteFor(cst.customerId,e.enquiryId,"motor_covers",{hp:1});
  await issueQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await decideQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,decision:"rejected",method:"phone",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const revision=await reviseQuote({quoteId:q.quoteId,data:{currencyCode:"TST",currencyPrecision:2,lines:[{productCategory:"motor_covers",description:"Approved revision",quantity:1,unit:"piece",unitRateMinor:1200,discountMinor:0,specifications:{hp:1.5}}],additionalChargesMinor:0,overallDiscountMinor:0,reason:"Test exact-version conversion."},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await approve(q.quoteId,revision.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:revision.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect(order.orderId).toBeTruthy();
  await expect(convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
 });
 it("revises quotations without changing issued/decided version content",async()=>{
  const c=await customer("Quote Revision Customer"),e=await enquiry(c.customerId,"motor_covers"),q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:1});
  await issueQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await decideQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,decision:"rejected",method:"phone",notes:"Customer declined.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const revision=await reviseQuote({quoteId:q.quoteId,data:{currencyCode:"TST",currencyPrecision:2,lines:[{productCategory:"motor_covers",description:"Revised motor cover",quantity:2,unit:"piece",unitRateMinor:1500,discountMinor:0,specifications:{hp:1.5}}],additionalChargesMinor:0,overallDiscountMinor:0,reason:"Customer changed quantity."},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect(revision.versionNumber).toBe(2);
  expect((await db.collection("quoteVersions").doc(q.quoteVersionId).get()).get("state")).toBe("superseded");expect((await db.collection("quoteApprovals").where("quoteVersionId","==",q.quoteVersionId).get()).size).toBe(1);
  expect((await db.collection("quotes").doc(q.quoteId).get()).get("latestVersionId")).toBe(revision.quoteVersionId);
 });
 it("rejects quote lines outside the enquiry's requested product categories",async()=>{
  const c=await customer("Quote Category Scope Customer"),e=await enquiry(c.customerId,"motor_covers");
  await expect(createQuote({data:{customerId:c.customerId,enquiryId:e.enquiryId,currencyCode:"TST",currencyPrecision:2,lines:[{productCategory:"stencils",description:"Unrequested stencil",quantity:1,unit:"piece",unitRateMinor:1000,discountMinor:0,specifications:{feasibilityId:"not-used",sizeInches:5}}],additionalChargesMinor:0,overallDiscountMinor:0},actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
 });
 it("requires stencil feasibility, exact quote approval and payment attestation before design",async()=>{
  const c=await customer("Stencil Customer"),e=await enquiry(c.customerId,"stencils");
  const f=await createStencilFeasibility({enquiryId:e.enquiryId,outcome:"feasible",findings:"Requested pattern is feasible.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const q=await quoteFor(c.customerId,e.enquiryId,"stencils",{feasibilityId:f.feasibilityId,sizeInches:5});
  await approve(q.quoteId,q.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const item=await firstItem(order.orderId);
  await expect(transitionOrderItem({orderItemId:item.id,toStage:"design_pending",actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  await confirmStencilPayment({orderItemId:item.id,reference:"TEST-PAID",notes:"Test attestation only.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"design_pending",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"designing",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const saved=await db.collection("orderItems").doc(item.id).get();
  expect(saved.get("stage")).toBe("designing");expect(saved.get("paymentConfirmationReference")).toBe("TEST-PAID");
 });
 it("rejects a stale chimney measurement version when a newer site visit is recorded",async()=>{
  const c=await customer("Stale Measurement Customer"),e=await enquiry(c.customerId,"chimneys");
  const m1=await recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Hyderabad",siteAddress:"Site address",visitAt:new Date(Date.now()-7200000).toISOString(),unit:"mm",measurements:[{label:"Length",value:100}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Hyderabad",siteAddress:"Site address",visitAt:new Date(Date.now()-3600000).toISOString(),unit:"mm",measurements:[{label:"Length",value:110}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await expect(quoteFor(c.customerId,e.enquiryId,"chimneys",{measurementVersionId:m1.measurementVersionId})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
 });
 it("requires a completed Hyderabad measurement version before chimney quote issue and manufacture",async()=>{
  const c=await customer("Chimney Customer"),e=await enquiry(c.customerId,"chimneys");
  const m=await recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Hyderabad",siteAddress:"Test address only",visitAt:new Date(Date.now()-3600000).toISOString(),unit:"mm",measurements:[{label:"Test measurement",value:100}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const q=await quoteFor(c.customerId,e.enquiryId,"chimneys",{measurementVersionId:m.measurementVersionId});
  await approve(q.quoteId,q.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const item=await firstItem(order.orderId);expect(item.get("stage")).toBe("measured");
  await expect(createItemChangeRequest({orderItemId:item.id,proposedSpecifications:{measurementVersionId:"stale-measurement"},reason:"Try to attach a stale measurement.",actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
  await expect(recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Hyderabad",siteAddress:"Wrong enquiry-level remeasurement",visitAt:new Date(Date.now()-1800000).toISOString(),unit:"mm",measurements:[{label:"Test",value:120}],actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  const updatedMeasurement=await recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,orderItemId:item.id,siteCity:"Hyderabad",siteAddress:"Updated test site",visitAt:new Date(Date.now()-1800000).toISOString(),unit:"mm",measurements:[{label:"Test measurement",value:110}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const remeasuredItem=await db.collection("orderItems").doc(item.id).get();
  expect(remeasuredItem.get("measurementVersionId")).toBe(updatedMeasurement.measurementVersionId);
  expect((remeasuredItem.get("specifications") as Record<string,unknown>).measurementVersionId).toBe(updatedMeasurement.measurementVersionId);
  expect(remeasuredItem.get("specVersion")).toBe(2);
  await transitionOrderItem({orderItemId:item.id,toStage:"manufacturing",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"quality_check",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordQualityCheck({orderItemId:item.id,result:"passed",findings:"Chimney quality check passed.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect((await db.collection("orderItems").doc(item.id).get()).get("stage")).toBe("ready");
  await recordFulfilment({orderId:order.orderId,method:"collection",fulfilledAt:new Date(Date.now()-1000).toISOString(),recipient:"Test recipient",destination:"Hyderabad shop collection",items:[{orderItemId:item.id,quantity:1}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const fulfilledItem=await db.collection("orderItems").doc(item.id).get();
  expect(fulfilledItem.get("stage")).toBe("completed");
  expect(fulfilledItem.get("fulfilledQuantity")).toBe(1);
  await expect(recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Mumbai",siteAddress:"Outside area",visitAt:new Date(Date.now()-3600000).toISOString(),unit:"mm",measurements:[{label:"Test",value:100}],actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
 });
 it("tracks a mixed-category multi-item order through independent production and fulfilment",async()=>{
  const c=await customer("Mixed Category Customer");
  const e=await createEnquiry({data:{customerId:c.customerId,contactName:"Mixed Contact",contactPhone:"+91 90000 00001",source:"website",productCategories:["stencils","motor_covers","chimneys"],initialRequirements:"Mixed-category integration fixture."},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const feasibility=await createStencilFeasibility({enquiryId:e.enquiryId,outcome:"feasible",findings:"Stencil pattern is feasible.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const measurement=await recordChimneyMeasurement({customerId:c.customerId,enquiryId:e.enquiryId,siteCity:"Hyderabad",siteAddress:"Mixed order site",visitAt:new Date(Date.now()-3600000).toISOString(),unit:"mm",measurements:[{label:"Width",value:1200}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const quote=await createQuote({data:{customerId:c.customerId,enquiryId:e.enquiryId,currencyCode:"TST",currencyPrecision:2,lines:[
   {productCategory:"stencils",description:"Mixed stencil item",quantity:1,unit:"piece",unitRateMinor:1000,discountMinor:0,specifications:{feasibilityId:feasibility.feasibilityId,sizeInches:5}},
   {productCategory:"motor_covers",description:"Mixed motor cover",quantity:1,unit:"piece",unitRateMinor:2000,discountMinor:0,specifications:{hp:1}},
   {productCategory:"chimneys",description:"Mixed custom chimney",quantity:1,unit:"piece",unitRateMinor:3000,discountMinor:0,specifications:{measurementVersionId:measurement.measurementVersionId}},
  ],additionalChargesMinor:0,overallDiscountMinor:0},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await approve(quote.quoteId,quote.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:quote.quoteId,quoteVersionId:quote.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const savedItems=await items(order.orderId);
  expect(savedItems).toHaveLength(3);
  const byCategory=new Map(savedItems.map(item=>[String(item.get("productCategory")),item]));
  const stencil=byCategory.get("stencils"),motor=byCategory.get("motor_covers"),chimney=byCategory.get("chimneys");
  if(!stencil||!motor||!chimney)throw new Error("Mixed order is missing a product category.");
  await confirmStencilPayment({orderItemId:stencil.id,reference:"MIXED-STENCIL-PAID",notes:"Test attestation.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:stencil.id,toStage:"design_pending",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:stencil.id,toStage:"designing",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:stencil.id,toStage:"manufacturing",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:motor.id,toStage:"manufacturing_preparation",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:chimney.id,toStage:"manufacturing",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  for(const item of [stencil,motor,chimney]){
   await transitionOrderItem({orderItemId:item.id,toStage:"quality_check",actorUid,requestId:randomUUID(),idempotencyKey:key()});
   await recordQualityCheck({orderItemId:item.id,result:"passed",findings:"Mixed order quality check passed.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
   await recordFulfilment({orderId:order.orderId,method:"collection",fulfilledAt:new Date(Date.now()-1000).toISOString(),recipient:"Mixed order recipient",destination:"Hyderabad shop collection",items:[{orderItemId:item.id,quantity:1}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  }
  const [finalOrder,finalItems]=await Promise.all([db.collection("orders").doc(order.orderId).get(),items(order.orderId)]);
  expect(finalOrder.get("status")).toBe("completed");
  expect(finalItems.every(item=>item.get("stage")==="completed")).toBe(true);
 });
 it("converts one approved motor-cover quote once and enforces quality, bulk transport and partial fulfilment",async()=>{
  const c=await customer("Motor Customer"),e=await enquiry(c.customerId,"motor_covers"),q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:2},12);await approve(q.quoteId,q.quoteVersionId);
  const [first,second]=await Promise.all([convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()}),convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()})]);
  expect(second.orderId).toBe(first.orderId);const item=await firstItem(first.orderId);
  await expect(createItemChangeRequest({orderItemId:item.id,proposedSpecifications:{hp:3},reason:"Invalid motor rating.",actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"VALIDATION_FAILED"});
  const change=await createItemChangeRequest({orderItemId:item.id,proposedSpecifications:{hp:1.5},reason:"Customer approved a different motor rating.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await decideItemChangeRequest({changeRequestId:change.changeRequestId,decision:"approved",method:"phone",notes:"Customer confirmed change.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect((await db.collection("orderItems").doc(item.id).get()).get("specifications")).toEqual({hp:1.5});
  await transitionOrderItem({orderItemId:item.id,toStage:"manufacturing_preparation",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"quality_check",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordQualityCheck({orderItemId:item.id,result:"failed",findings:"Test failure; rework.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"quality_check",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordQualityCheck({orderItemId:item.id,result:"passed",findings:"Test pass.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordMotorTransport({orderItemId:item.id,provider:"other",customerPaid:true,reference:"TEST-TRANSPORT",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const fulfil=async(qty:number)=>recordFulfilment({orderId:first.orderId,method:"delivery",fulfilledAt:new Date().toISOString(),recipient:"Test recipient",destination:"Test destination",items:[{orderItemId:item.id,quantity:qty}],actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const outcomes=await Promise.allSettled([fulfil(7),fulfil(7)]);
  expect(outcomes.filter(x=>x.status==="fulfilled")).toHaveLength(1);
  expect(outcomes.filter(x=>x.status==="rejected")).toHaveLength(1);
  await fulfil(5);
  const saved=await db.collection("orderItems").doc(item.id).get();
  expect(saved.get("fulfilledQuantity")).toBe(12);expect(saved.get("stage")).toBe("completed");
 });
 it("merges only explicit customers, repoints supported relationships and preserves source tombstone",async()=>{
  const source=await customer("Duplicate Source"),target=await customer("Duplicate Target");
  const e=await enquiry(source.customerId,"motor_covers");
  const result=await mergeCustomerRecords({sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  expect(result.relatedRecordCount).toBeGreaterThan(0);
  expect((await db.collection("enquiries").doc(e.enquiryId).get()).get("customerId")).toBe(target.customerId);
  const old=await db.collection("customers").doc(source.customerId).get();
  expect(old.get("status")).toBe("merged");expect(old.get("mergedIntoCustomerId")).toBe(target.customerId);await expect(updateCustomer({customerId:source.customerId,data:{displayName:"Attempted edit"},actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
 });
 it("replays a customer merge without duplicating its immutable merge event",async()=>{
  const source=await customer("Merge Replay Source"),target=await customer("Merge Replay Target");
  const requestId=randomUUID(),idempotencyKey=key();
  const input={sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId,idempotencyKey};
  const first=await mergeCustomerRecords(input);
  const replay=await mergeCustomerRecords(input);
  expect(first.replayed).toBe(false);
  expect(replay.replayed).toBe(true);
  expect(replay.sourceCustomerId).toBe(source.customerId);
  expect(replay.targetCustomerId).toBe(target.customerId);
  expect((await db.collection("customerMergeEvents").where("sourceCustomerId","==",source.customerId).get()).size).toBe(1);
 });
 it("preserves the target primary contact and default location when merging",async()=>{
  const source=await customer("Primary Source"),target=await customer("Primary Target");
  const sourceContact=await createContact({customerId:source.customerId,data:{name:"Source Primary",phone:"+91 90000 01001",isPrimary:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const targetContact=await createContact({customerId:target.customerId,data:{name:"Target Primary",phone:"+91 90000 01002",isPrimary:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const sourceLocation=await createLocation({customerId:source.customerId,data:{label:"Source default",locationType:"shop",city:"Hyderabad",addressLine1:"Source Road",isDefault:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const targetLocation=await createLocation({customerId:target.customerId,data:{label:"Target default",locationType:"shop",city:"Hyderabad",addressLine1:"Target Road",isDefault:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await mergeCustomerRecords({sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const [primaries,defaults,targetDoc,sourceContactDoc,sourceLocationDoc]=await Promise.all([
   db.collection("customerContacts").where("customerId","==",target.customerId).where("active","==",true).where("isPrimary","==",true).get(),
   db.collection("customerLocations").where("customerId","==",target.customerId).where("active","==",true).where("isDefault","==",true).get(),
   db.collection("customers").doc(target.customerId).get(),
   db.collection("customerContacts").doc(sourceContact.contactId).get(),
   db.collection("customerLocations").doc(sourceLocation.locationId).get(),
  ]);
  expect(primaries.docs.map(doc=>doc.id)).toEqual([targetContact.contactId]);
  expect(defaults.docs.map(doc=>doc.id)).toEqual([targetLocation.locationId]);
  expect(targetDoc.get("primaryContactId")).toBe(targetContact.contactId);
  expect(targetDoc.get("primaryLocationId")).toBe(targetLocation.locationId);
  expect(sourceContactDoc.get("isPrimary")).toBe(false);
  expect(sourceLocationDoc.get("isDefault")).toBe(false);
 });
 it("adopts the source primary contact and default location when the target has none",async()=>{
  const source=await customer("Primary Fallback Source"),target=await customer("Primary Fallback Target");
  const sourceContact=await createContact({customerId:source.customerId,data:{name:"Source Primary",phone:"+91 90000 01101",isPrimary:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const sourceLocation=await createLocation({customerId:source.customerId,data:{label:"Source default",locationType:"site",city:"Hyderabad",addressLine1:"Source Site",isDefault:true},actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await mergeCustomerRecords({sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const [targetDoc,contactDoc,locationDoc]=await Promise.all([
   db.collection("customers").doc(target.customerId).get(),
   db.collection("customerContacts").doc(sourceContact.contactId).get(),
   db.collection("customerLocations").doc(sourceLocation.locationId).get(),
  ]);
  expect(targetDoc.get("primaryContactId")).toBe(sourceContact.contactId);
  expect(targetDoc.get("primaryLocationId")).toBe(sourceLocation.locationId);
  expect(contactDoc.get("customerId")).toBe(target.customerId);
  expect(contactDoc.get("isPrimary")).toBe(true);
  expect(locationDoc.get("customerId")).toBe(target.customerId);
  expect(locationDoc.get("isDefault")).toBe(true);
 });
 it("blocks customer merge while private attachment paths still belong to the source",async()=>{
  const source=await customer("Attachment Source"),target=await customer("Attachment Target");
  await db.collection("attachmentMetadata").add({ownerType:"customer",ownerId:source.customerId,uploadedBy:actorUid,storageObjectPath:"private/customer/source/object",status:"private"});
  await expect(mergeCustomerRecords({sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  expect((await db.collection("customers").doc(source.customerId).get()).get("status")).toBe("active");
 });
 it("refuses customer merges that exceed the bounded related-record cap without partial writes",async()=>{
  const source=await customer("Merge Cap Source"),target=await customer("Merge Cap Target");
  const batchSize=100;for(let offset=0;offset<101;offset+=batchSize){const batch=db.batch();for(let index=offset;index<Math.min(offset+batchSize,101);index++){const ref=db.collection("communications").doc();batch.create(ref,{customerId:source.customerId,createdBy:actorUid,createdAt:new Date(),channel:"phone",direction:"internal",body:"Test fixture"});}await batch.commit();}
  await expect(mergeCustomerRecords({sourceCustomerId:source.customerId,targetCustomerId:target.customerId,actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
  expect((await db.collection("customers").doc(source.customerId).get()).get("status")).toBe("active");
  expect((await db.collection("communications").where("customerId","==",source.customerId).get()).size).toBe(101);
 });
 it("serializes concurrent partial fulfilment and preserves the cancellation remainder",async()=>{
  const c=await customer("Concurrent Fulfilment Customer"),e=await enquiry(c.customerId,"motor_covers"),q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:1},5);
  await approve(q.quoteId,q.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});
  const item=await firstItem(order.orderId);
  await transitionOrderItem({orderItemId:item.id,toStage:"manufacturing_preparation",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await transitionOrderItem({orderItemId:item.id,toStage:"quality_check",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await recordQualityCheck({orderItemId:item.id,result:"passed",findings:"Concurrent fulfilment fixture passed.",actorUid,requestId:randomUUID(),idempotencyKey:key()});

  const fulfilment=(requestId:string)=>recordFulfilment({
   orderId:order.orderId,method:"collection",fulfilledAt:new Date(Date.now()-60_000).toISOString(),
   recipient:"Test recipient",destination:"Shop collection",items:[{orderItemId:item.id,quantity:4}],
   actorUid,requestId,idempotencyKey:key(),
  });
  const attempts=await Promise.allSettled([fulfilment(randomUUID()),fulfilment(randomUUID())]);
  expect(attempts.filter(result=>result.status==="fulfilled")).toHaveLength(1);
  expect(attempts.filter(result=>result.status==="rejected")).toHaveLength(1);
  let savedItem=await db.collection("orderItems").doc(item.id).get();
  expect(savedItem.get("fulfilledQuantity")).toBe(4);
  expect(savedItem.get("cancelledQuantity")).toBe(0);

  await cancelOrderItem({orderItemId:item.id,quantity:1,reason:"Customer cancelled the remaining unit after partial collection.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  savedItem=await db.collection("orderItems").doc(item.id).get();
  expect(savedItem.get("fulfilledQuantity")).toBe(4);
  expect(savedItem.get("cancelledQuantity")).toBe(1);
  expect(savedItem.get("stage")).toBe("completed");
  const savedOrder=await db.collection("orders").doc(order.orderId).get();
  expect(savedOrder.get("status")).toBe("completed");
  await expect(recordFulfilment({
   orderId:order.orderId,method:"collection",fulfilledAt:new Date(Date.now()-60_000).toISOString(),
   recipient:"Test recipient",destination:"Shop collection",items:[{orderItemId:item.id,quantity:1}],
   actorUid,requestId:randomUUID(),idempotencyKey:key(),
  })).rejects.toMatchObject({code:"CONFLICT"});
 });
 it("prevents cancellation beyond the remaining active quantity",async()=>{
  const c=await customer("Cancel Customer"),e=await enquiry(c.customerId,"motor_covers"),q=await quoteFor(c.customerId,e.enquiryId,"motor_covers",{hp:0.5},5);await approve(q.quoteId,q.quoteVersionId);
  const order=await convertApprovedQuote({quoteId:q.quoteId,quoteVersionId:q.quoteVersionId,actorUid,requestId:randomUUID(),idempotencyKey:key()});const item=await firstItem(order.orderId);
  await cancelOrderItem({orderItemId:item.id,quantity:2,reason:"Customer cancelled two units.",actorUid,requestId:randomUUID(),idempotencyKey:key()});
  await expect(cancelOrderItem({orderItemId:item.id,quantity:4,reason:"Too many.",actorUid,requestId:randomUUID(),idempotencyKey:key()})).rejects.toMatchObject({code:"CONFLICT"});
 });
});
