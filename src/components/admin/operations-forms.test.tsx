import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  refresh: vi.fn(),
  submit: vi.fn(),
  clear: vi.fn(),
  forPayload: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: mocks.refresh }) }));
vi.mock("./admin-form-utils", () => ({
  submitAdminMutation: mocks.submit,
  useIdempotencyKey: () => ({ clear: mocks.clear, forPayload: mocks.forPayload }),
}));

import {
  ChimneyMeasurementForm,
  CustomerMergeForm,
  FulfilmentForm,
  ItemCancelForm,
  ItemChangeDecisionForm,
  ItemChangeRequestForm,
  QuoteConvertForm,
  QuoteCreateForm,
  QuoteDecisionForm,
  QuoteIssueForm,
} from "./operations-forms";

describe("Phase 10 operational forms", () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.submit.mockResolvedValue(undefined);
    mocks.forPayload.mockReturnValue("phase10-test-idempotency");
  });

  it("builds a validated quote payload from structured product fields", async () => {
    render(
      <QuoteCreateForm
        customers={[{ value: "customer-1", label: "Test customer · +91 90000 00000" }]}
        enquiries={[{ value: "enquiry-1", label: "Test enquiry · new", customerId: "customer-1", status: "new" }]}
      />,
    );

    fireEvent.change(screen.getByLabelText("Customer"), { target: { value: "customer-1" } });
    fireEvent.change(screen.getByLabelText("Currency code (no default)"), { target: { value: "tst" } });
    fireEvent.change(screen.getByLabelText("Currency decimal precision"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Product category"), { target: { value: "motor_covers" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "1 HP motor cover" } });
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "piece" } });
    fireEvent.change(screen.getByLabelText("Unit rate (smallest currency unit)"), { target: { value: "1250" } });
    fireEvent.change(screen.getByLabelText("Motor power"), { target: { value: "1" } });

    fireEvent.submit(screen.getByRole("form", { name: "Create quotation draft" }));

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1));
    const payload = mocks.submit.mock.calls[0]?.[2] as { action: string; data: { currencyCode: string; lines: Array<{ productCategory: string; quantity: number; specifications: { hp: number } }> } };
    expect(payload.action).toBe("quote.create");
    expect(payload.data.currencyCode).toBe("TST");
    expect(payload.data.lines[0]).toMatchObject({ productCategory: "motor_covers", quantity: 2, specifications: { hp: 1 } });
    expect(mocks.clear).toHaveBeenCalledOnce();
    expect(await screen.findByText("Quotation draft created.")).toBeVisible();
  });

  it("keeps quote inputs and reports a recoverable server error", async () => {
    mocks.submit.mockRejectedValueOnce(new Error("Server validation rejected quote."));
    render(
      <QuoteCreateForm
        customers={[{ value: "customer-1", label: "Test customer" }]}
        enquiries={[]}
      />,
    );

    fireEvent.change(screen.getByLabelText("Customer"), { target: { value: "customer-1" } });
    fireEvent.change(screen.getByLabelText("Currency code (no default)"), { target: { value: "TST" } });
    fireEvent.change(screen.getByLabelText("Currency decimal precision"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Product category"), { target: { value: "motor_covers" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Retained description" } });
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Unit"), { target: { value: "piece" } });
    fireEvent.change(screen.getByLabelText("Unit rate (smallest currency unit)"), { target: { value: "1000" } });
    fireEvent.change(screen.getByLabelText("Motor power"), { target: { value: "1" } });

    fireEvent.submit(screen.getByRole("form", { name: "Create quotation draft" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Server validation rejected quote.");
    expect(screen.getByLabelText("Description")).toHaveValue("Retained description");
    expect(mocks.submit).toHaveBeenCalledOnce();
  });

  it("creates chimney measurement versions from labelled measured rows", async () => {
    render(<ChimneyMeasurementForm customerId="customer-1" enquiryId="enquiry-1" orderItemId="item-1" />);

    fireEvent.change(screen.getByLabelText("Site address"), { target: { value: "Test site, Hyderabad" } });
    fireEvent.change(screen.getByLabelText("Actual visit date and time"), { target: { value: "2026-12-24T10:00" } });
    fireEvent.change(screen.getByLabelText("Measurement unit"), { target: { value: "mm" } });
    fireEvent.change(screen.getByLabelText("Dimension label"), { target: { value: "Width" } });
    fireEvent.change(screen.getByLabelText("Measured value"), { target: { value: "1200" } });
    fireEvent.click(screen.getByRole("button", { name: "Add another measurement" }));
    expect(screen.getAllByLabelText("Dimension label")).toHaveLength(2);
    const dimensionLabels = screen.getAllByLabelText("Dimension label");
    const measuredValues = screen.getAllByLabelText("Measured value");
    fireEvent.change(dimensionLabels[1]!, { target: { value: "Height" } });
    fireEvent.change(measuredValues[1]!, { target: { value: "900" } });

    fireEvent.submit(screen.getByRole("form", { name: "Record order-item chimney remeasurement" }));

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1));
    const payload = mocks.submit.mock.calls[0]?.[2] as { action: string; data: { orderItemId: string; measurements: Array<{ label: string; value: number }> } };
    expect(payload.action).toBe("chimney.measurement");
    expect(payload.data.orderItemId).toBe("item-1");
    expect(payload.data.measurements).toEqual([{ label: "Width", value: 1200 }, { label: "Height", value: 900 }]);
  });

  it("requires explicit confirmation before recording fulfilment", async () => {
    render(<FulfilmentForm orderId="order-1" orderItemId="item-1" />);

    fireEvent.change(screen.getByLabelText("Method"), { target: { value: "collection" } });
    fireEvent.change(screen.getByLabelText("Actual date and time"), { target: { value: "2026-12-24T10:00" } });
    fireEvent.change(screen.getByLabelText("Recipient"), { target: { value: "Test recipient" } });
    fireEvent.change(screen.getByLabelText("Destination"), { target: { value: "Shop collection" } });
    fireEvent.change(screen.getByLabelText("Quantity fulfilled"), { target: { value: "1" } });

    fireEvent.submit(screen.getByRole("form", { name: "Record collection or delivery" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm that the collection or delivery has actually taken place");
    expect(mocks.submit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("checkbox", { name: /I confirm this collection or delivery has actually taken place/ }));
    fireEvent.submit(screen.getByRole("form", { name: "Record collection or delivery" }));

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1));
    const payload = mocks.submit.mock.calls[0]?.[2] as { action: string; data: { items: Array<{ orderItemId: string; quantity: number }> } };
    expect(payload.action).toBe("fulfilment.create");
    expect(payload.data.items).toEqual([{ orderItemId: "item-1", quantity: 1 }]);
  });

  it("binds irreversible actions to exact records and requires explicit confirmation", () => {
    const merge = render(<CustomerMergeForm sourceCustomerId="source-1" targetCustomerId="target-1" />);
    expect(screen.getByLabelText("Duplicate/source customer ID")).toHaveValue("source-1");
    expect(screen.getByLabelText("Keep/target customer ID")).toHaveValue("target-1");
    expect(screen.getByLabelText("Confirm merge")).toBeRequired();
    merge.unmount();

    const issue = render(<QuoteIssueForm quoteId="quote-1" versionId="version-7" />);
    expect(screen.getByLabelText("Quote ID")).toHaveValue("quote-1");
    expect(screen.getByLabelText("Version ID")).toHaveValue("version-7");
    expect(screen.getByLabelText("Confirm issue")).toBeRequired();
    issue.unmount();

    const decision = render(<QuoteDecisionForm quoteId="quote-1" versionId="version-7" />);
    expect(screen.getByLabelText("Quote version ID")).toHaveValue("version-7");
    expect(screen.getByLabelText("Confirm recorded customer decision")).toBeRequired();
    decision.unmount();

    const conversion = render(<QuoteConvertForm quoteId="quote-1" versionId="version-7" />);
    expect(screen.getByLabelText("Approved version ID")).toHaveValue("version-7");
    expect(screen.getByLabelText("Confirm order creation")).toBeRequired();
    conversion.unmount();

    const cancellation = render(<ItemCancelForm orderItemId="item-1" />);
    expect(screen.getByLabelText("Order item ID")).toHaveValue("item-1");
    expect(screen.getByLabelText("Confirm quantity cancellation")).toBeRequired();
    cancellation.unmount();

    render(<ItemChangeDecisionForm changeRequestId="change-1" />);
    expect(screen.getByLabelText("Change request ID")).toHaveValue("change-1");
    expect(screen.getByLabelText("Confirm specification change decision")).toBeRequired();
  });

  it("requires explicit confirmation and exact IDs before issuing a quotation version", async () => {
    render(<QuoteIssueForm quoteId="quote-123" versionId="version-7" />);
    expect(screen.getByLabelText("Quote ID")).toHaveValue("quote-123");
    expect(screen.getByLabelText("Version ID")).toHaveValue("version-7");
    fireEvent.submit(screen.getByRole("form", { name: "Issue quotation version" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm issue is required.");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Confirm issue"), { target: { value: "true" } });
    fireEvent.submit(screen.getByRole("form", { name: "Issue quotation version" }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    expect(mocks.submit.mock.calls[0]?.[2]).toMatchObject({ action: "quote.issue", quoteId: "quote-123", quoteVersionId: "version-7", confirmIssue: true });
  });

  it("requires an explicit decision confirmation for the exact quotation version", async () => {
    render(<QuoteDecisionForm quoteId="quote-456" versionId="version-9" />);
    fireEvent.change(screen.getByLabelText("Decision"), { target: { value: "approved" } });
    fireEvent.change(screen.getByLabelText("Approval method"), { target: { value: "phone" } });
    fireEvent.submit(screen.getByRole("form", { name: "Record customer decision for exact version" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm recorded customer decision is required.");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Confirm recorded customer decision"), { target: { value: "true" } });
    fireEvent.submit(screen.getByRole("form", { name: "Record customer decision for exact version" }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    expect(mocks.submit.mock.calls[0]?.[2]).toMatchObject({ action: "quote.decision", quoteId: "quote-456", quoteVersionId: "version-9", decision: "approved", confirmDecision: true, method: "phone" });
  });

  it("requires confirmation before creating an order from the approved quote version", async () => {
    render(<QuoteConvertForm quoteId="quote-789" versionId="version-11" />);
    fireEvent.submit(screen.getByRole("form", { name: "Convert approved quote to order" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm order creation is required.");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Confirm order creation"), { target: { value: "true" } });
    fireEvent.submit(screen.getByRole("form", { name: "Convert approved quote to order" }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    expect(mocks.submit.mock.calls[0]?.[2]).toMatchObject({ action: "quote.convert", quoteId: "quote-789", quoteVersionId: "version-11", confirmConversion: true });
  });

  it("requires confirmation and a reason before cancelling an item quantity", async () => {
    render(<ItemCancelForm orderItemId="item-22" />);
    fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Customer requested cancellation." } });
    fireEvent.submit(screen.getByRole("form", { name: "Cancel item quantity" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm quantity cancellation is required.");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Confirm quantity cancellation"), { target: { value: "true" } });
    fireEvent.submit(screen.getByRole("form", { name: "Cancel item quantity" }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    expect(mocks.submit.mock.calls[0]?.[2]).toMatchObject({ action: "item.cancel", orderItemId: "item-22", quantity: 2, reason: "Customer requested cancellation.", confirmCancellation: true });
  });

  it("requires confirmation of both customer records before a duplicate merge", async () => {
    render(<CustomerMergeForm sourceCustomerId="source-1" targetCustomerId="target-2" />);
    expect(screen.getByLabelText("Duplicate/source customer ID")).toHaveValue("source-1");
    expect(screen.getByLabelText("Keep/target customer ID")).toHaveValue("target-2");
    fireEvent.submit(screen.getByRole("form", { name: "Merge duplicate customer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Confirm merge is required.");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Confirm merge"), { target: { value: "true" } });
    fireEvent.submit(screen.getByRole("form", { name: "Merge duplicate customer" }));
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledOnce());
    expect(mocks.submit.mock.calls[0]?.[2]).toMatchObject({ action: "customer.merge", sourceCustomerId: "source-1", targetCustomerId: "target-2", confirm: true });
  });

  it("offers product-specific fields for specification change requests", async () => {
    render(<ItemChangeRequestForm orderItemId="item-1" category="motor_covers" currentSpecifications={{ hp: 1 }} />);

    expect(screen.getByLabelText("Requested motor power")).toHaveValue("1");
    fireEvent.change(screen.getByLabelText("Requested motor power"), { target: { value: "1.5" } });
    fireEvent.change(screen.getByLabelText("Reason for change"), { target: { value: "Customer requested the confirmed 1.5 HP variant." } });
    fireEvent.submit(screen.getByRole("form", { name: "Request order item specification change" }));

    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1));
    const payload = mocks.submit.mock.calls[0]?.[2] as { action: string; data: { proposedSpecifications: { hp: number } } };
    expect(payload.action).toBe("item.changeRequest");
    expect(payload.data.proposedSpecifications.hp).toBe(1.5);
  });
});
