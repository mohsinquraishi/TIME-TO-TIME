import { withAdminApi } from "@/lib/auth/with-admin-api";
import { readIdempotencyKey } from "@/lib/platform/common";
import { readJsonBody } from "@/server/http/json";
import { jsonSuccess } from "@/server/http/handler";
import { operationsCommandSchema } from "@/lib/operations/schemas";
import {
 assignEnquiry, cancelOrderItem, confirmStencilPayment, convertApprovedQuote, createQuote, createStencilFeasibility,
 decideQuote, findCustomerDuplicates, issueQuote, linkEnquiryCustomer, listOperations, mergeCustomerRecords,
 recordChimneyMeasurement, recordFulfilment, recordQualityCheck, reviseQuote, transitionEnquiry, transitionOrderItem,
} from "@/lib/operations/service";
export const runtime="nodejs";

export const GET=withAdminApi(async(request,context)=>{
 const url=new URL(request.url);const resource=url.searchParams.get("resource");
 if(resource==="duplicates"){const customerId=url.searchParams.get("customerId");if(!customerId)throw new Error("Customer ID is required.");return jsonSuccess(await findCustomerDuplicates(customerId),context);}
 if(resource!=="quotes"&&resource!=="orders"&&resource!=="production"&&resource!=="enquiries")throw new Error("Invalid operations resource.");
 return jsonSuccess(await listOperations(resource,{pageSize:url.searchParams.get("pageSize"),cursor:url.searchParams.get("cursor"),status:url.searchParams.get("status")}),context);
});

export const POST=withAdminApi(async(request,context,admin)=>{
 const command=await readJsonBody(request,operationsCommandSchema);const idempotencyKey=readIdempotencyKey(request);const actor={actorUid:admin.uid,requestId:context.requestId,idempotencyKey};
 let result:Record<string,unknown>;
 switch(command.action){
  case "enquiry.transition":result=await transitionEnquiry({...command,...actor});break;
  case "enquiry.linkCustomer":result=await linkEnquiryCustomer({...command,...actor});break;
  case "enquiry.assign":result=await assignEnquiry({...command,...actor});break;
  case "customer.merge":result=await mergeCustomerRecords({...command,...actor});break;
  case "quote.create":result=await createQuote({data:command.data,...actor});break;
  case "quote.revise":result=await reviseQuote({quoteId:command.quoteId,data:command.data,...actor});break;
  case "quote.issue":result=await issueQuote({quoteId:command.quoteId,quoteVersionId:command.quoteVersionId,...actor});break;
  case "quote.decision":result=await decideQuote({...command,...actor});break;
  case "quote.convert":result=await convertApprovedQuote({...command,...actor});break;
  case "stencil.feasibility":result=await createStencilFeasibility({...command,...actor});break;
  case "stencil.payment":result=await confirmStencilPayment({...command,...actor});break;
  case "chimney.measurement":result=await recordChimneyMeasurement({...command.data,...actor});break;
  case "item.stage":result=await transitionOrderItem({...command,...actor});break;
  case "item.quality":result=await recordQualityCheck({...command,...actor});break;
  case "item.cancel":result=await cancelOrderItem({...command,...actor});break;
  case "fulfilment.create":result=await recordFulfilment({...command.data,...actor});break;
 }
 return jsonSuccess(result,context,("replayed" in result&&result.replayed===true)?200:201);
});
