import { z } from "zod";
import { ENQUIRY_STATUSES } from "./domain";
const id=z.string().trim().min(1).max(128).regex(/^[A-Za-z0-9._:-]+$/);
const note=z.string().trim().max(2000).optional();
const amount=z.number().int().safe().nonnegative();
const quantity=z.number().int().safe().min(1).max(100000);
export const enquiryTransitionSchema=z.object({toStatus:z.enum(ENQUIRY_STATUSES),reason:z.string().trim().min(1).max(1000).optional()}).strict();
export const enquiryLinkCustomerSchema=z.object({customerId:id}).strict();
export const enquiryAssignSchema=z.object({assignedAdminUid:id.nullable()}).strict();
export const quoteLineSchema=z.object({productCategory:z.enum(["stencils","motor_covers","chimneys"]),description:z.string().trim().min(1).max(500),quantity,unit:z.string().trim().min(1).max(40),unitRateMinor:amount,discountMinor:amount.default(0),specifications:z.record(z.string(),z.unknown()).optional()}).strict();
const quoteBaseSchema=z.object({customerId:id.optional(),enquiryId:id.optional(),contactId:id.optional(),locationId:id.optional(),currencyCode:z.string().trim().regex(/^[A-Z]{3}$/),currencyPrecision:z.union([z.literal(0),z.literal(2),z.literal(3)]),lines:z.array(quoteLineSchema).min(1).max(50),additionalChargesMinor:amount.default(0),overallDiscountMinor:amount.default(0),validUntil:z.string().date().optional(),terms:note}).strict();
function validateProductQuoteLines(value:{enquiryId:string|undefined;lines:Array<z.infer<typeof quoteLineSchema>>},ctx:z.RefinementCtx,requireEnquiry:boolean){for(const [index,line] of value.lines.entries()){const specs=line.specifications??{};if(line.productCategory==="stencils"&&((requireEnquiry&&!value.enquiryId)||typeof specs.feasibilityId!=="string"||typeof specs.sizeInches!=="number"||!Number.isFinite(specs.sizeInches)||specs.sizeInches<0.5||(specs.sizeInches>24&&specs.largerSizeRequested!==true)))ctx.addIssue({code:"custom",path:["lines",index,"specifications"],message:"Stencil quotations require an enquiry, feasibility assessment and size of at least 0.5 inches. Sizes above 24 inches must be marked as requested larger sizes."});if(line.productCategory==="chimneys"&&((requireEnquiry&&!value.enquiryId)||typeof specs.measurementVersionId!=="string"))ctx.addIssue({code:"custom",path:["lines",index,"specifications"],message:"Chimney quotations require an enquiry and completed measurement version."});if(line.productCategory==="motor_covers"&&(typeof specs.hp!=="number"||![0.5,1,1.5,2].includes(specs.hp)))ctx.addIssue({code:"custom",path:["lines",index,"specifications"],message:"Choose a confirmed motor-cover HP variant."});}}
export const quoteCreateSchema=quoteBaseSchema.extend({customerId:id,enquiryId:id.optional(),contactId:id.optional(),locationId:id.optional()}).superRefine((value,ctx)=>validateProductQuoteLines({enquiryId:value.enquiryId,lines:value.lines},ctx,true));
export const quoteRevisionSchema=quoteBaseSchema.omit({customerId:true,enquiryId:true,contactId:true,locationId:true}).extend({reason:z.string().trim().min(1).max(1000)}).strict().superRefine((value,ctx)=>validateProductQuoteLines({enquiryId:undefined,lines:value.lines},ctx,false));

export const quoteDecisionSchema=z.object({decision:z.enum(["approved","rejected"]),method:z.enum(["in_person","phone","whatsapp","email","written","other"]),notes:note,evidenceReference:z.string().trim().max(500).optional()}).strict();
export const quoteIssueSchema=z.object({confirmIssue:z.literal(true)}).strict();
export const orderConvertSchema=z.object({quoteVersionId:id,orderNotes:note}).strict();
export const feasibilitySchema=z.object({outcome:z.enum(["feasible","feasible_with_changes","not_feasible"]),findings:z.string().trim().min(1).max(4000),constraints:note}).strict();
export const chimneyMeasurementSchema=z.object({enquiryId:id.optional(),orderItemId:id.optional(),customerId:id,siteCity:z.string().trim().min(1).max(100),siteAddress:z.string().trim().min(1).max(1000),visitAt:z.string().datetime({offset:true}),unit:z.enum(["mm","cm","inch"]),measurements:z.array(z.object({label:z.string().trim().min(1).max(100),value:z.number().positive().finite().max(100000)}).strict()).min(1).max(40),notes:note}).strict().refine(v=>Boolean(v.enquiryId||v.orderItemId),"A chimney enquiry or order item is required.");
export const itemStageSchema=z.object({toStage:z.string().trim().min(1).max(60),reason:note}).strict();
export const qualityCheckSchema=z.object({result:z.enum(["passed","failed"]),findings:z.string().trim().min(1).max(3000)}).strict();
export const stencilPaymentAttestationSchema=z.object({confirmed:z.literal(true),reference:z.string().trim().min(1).max(200),notes:note}).strict();
export const fulfilmentSchema=z.object({orderId:id,method:z.enum(["collection","delivery"]),fulfilledAt:z.string().datetime({offset:true}),recipient:z.string().trim().min(1).max(160),destination:z.string().trim().min(1).max(1000),items:z.array(z.object({orderItemId:id,quantity}).strict()).min(1).max(30),notes:note,proofReference:z.string().trim().max(500).optional()}).strict();
export const itemCancelSchema=z.object({quantity,reason:z.string().trim().min(1).max(1000)}).strict();
export const itemChangeRequestSchema=z.object({proposedSpecifications:z.record(z.string(),z.unknown()),reason:z.string().trim().min(1).max(1000)}).strict();
export const itemChangeDecisionSchema=z.object({decision:z.enum(["approved","rejected"]),method:z.enum(["in_person","phone","whatsapp","email","written","other"]),notes:note,evidenceReference:z.string().trim().max(500).optional()}).strict();
export const customerMergeSchema=z.object({sourceCustomerId:id,targetCustomerId:id,confirm:z.literal(true)}).strict();

export const motorTransportSchema=z.object({provider:z.enum(["porter","other"]),customerPaid:z.literal(true),reference:z.string().trim().max(200).optional(),notes:note}).strict();
export const operationsCommandSchema=z.discriminatedUnion("action",[
 z.object({action:z.literal("enquiry.transition"),enquiryId:id,toStatus:z.enum(ENQUIRY_STATUSES),reason:z.string().trim().min(1).max(1000).optional()}).strict(),
 z.object({action:z.literal("enquiry.linkCustomer"),enquiryId:id,customerId:id}).strict(),
 z.object({action:z.literal("enquiry.assign"),enquiryId:id,assignedAdminUid:id.nullable()}).strict(),
 z.object({action:z.literal("customer.merge"),sourceCustomerId:id,targetCustomerId:id,confirm:z.literal(true)}).strict(),
 z.object({action:z.literal("quote.create"),data:quoteCreateSchema}).strict(),
 z.object({action:z.literal("quote.revise"),quoteId:id,data:quoteRevisionSchema}).strict(),
 z.object({action:z.literal("quote.issue"),quoteId:id,quoteVersionId:id,confirmIssue:z.literal(true)}).strict(),
 z.object({action:z.literal("quote.decision"),quoteId:id,quoteVersionId:id,decision:z.enum(["approved","rejected"]),confirmDecision:z.literal(true),method:z.enum(["in_person","phone","whatsapp","email","written","other"]),notes:note,evidenceReference:z.string().trim().max(500).optional()}).strict(),
 z.object({action:z.literal("quote.convert"),quoteId:id,quoteVersionId:id,confirmConversion:z.literal(true),orderNotes:note}).strict(),
 z.object({action:z.literal("stencil.feasibility"),enquiryId:id,outcome:z.enum(["feasible","feasible_with_changes","not_feasible"]),findings:z.string().trim().min(1).max(4000),constraints:note}).strict(),
 z.object({action:z.literal("stencil.payment"),orderItemId:id,confirmed:z.literal(true),reference:z.string().trim().min(1).max(200),notes:note}).strict(),
 z.object({action:z.literal("chimney.measurement"),data:chimneyMeasurementSchema}).strict(),
 z.object({action:z.literal("item.stage"),orderItemId:id,toStage:z.string().trim().min(1).max(60),reason:note}).strict(),
 z.object({action:z.literal("item.quality"),orderItemId:id,result:z.enum(["passed","failed"]),findings:z.string().trim().min(1).max(3000)}).strict(),
 z.object({action:z.literal("item.cancel"),orderItemId:id,quantity,reason:z.string().trim().min(1).max(1000),confirmCancellation:z.literal(true)}).strict(),
 z.object({action:z.literal("fulfilment.create"),data:fulfilmentSchema,confirmFulfilment:z.literal(true)}).strict(),
 z.object({action:z.literal("motor.transport"),orderItemId:id,provider:z.enum(["porter","other"]),customerPaid:z.literal(true),confirmArrangement:z.literal(true),reference:z.string().trim().max(200).optional(),notes:note}).strict(),
 z.object({action:z.literal("item.changeRequest"),orderItemId:id,proposedSpecifications:z.record(z.string(),z.unknown()),reason:z.string().trim().min(1).max(1000)}).strict(),
 z.object({action:z.literal("item.changeDecision"),changeRequestId:id,decision:z.enum(["approved","rejected"]),confirmDecision:z.literal(true),method:z.enum(["in_person","phone","whatsapp","email","written","other"]),notes:note,evidenceReference:z.string().trim().max(500).optional()}).strict(),
]);
