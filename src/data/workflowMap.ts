/*
 * Workflow Map data. The ONLY file that holds content for the feature: capabilities, tools, features,
 * business types and their stages. Read by src/lib/workflowMap/* (pure logic) and the /workflow-map page.
 *
 * CONSTRAINT: adding a business type, adding a tool, or upgrading a type from "basic" to "full" is a
 * change to THIS FILE ONLY. No component or logic change. src/data/workflowMap.test.ts guards the links.
 *
 * Markers used below:
 *   TODO(owner)  a number or claim only the owner may supply. Left as null on purpose. Do not guess.
 *   REVIEW       copy or structure proposed by Claude, needs the owner's sign off.
 *
 * WHY: no vendor plan claims are written here. Tool capabilities are category level (what kind of job
 * the tool does). Anything about what a specific plan includes goes in Feature.availabilityNote, by the owner.
 */

const TODO = null; // WHY: one greppable name for every value the owner still has to fill in.

export type StageKind = "runs-itself" | "ai-drafts" | "you-handle";
export type Depth = "full" | "basic";

// What users see for each stage kind. The words "workflow" and "agent" never appear in the UI.
export const STAGE_KIND_LABEL: Record<StageKind, string> = {
  "runs-itself": "Runs on its own",
  "ai-drafts": "AI drafts you approve",
  "you-handle": "You handle this",
};

export interface Capability {
  id: string;
  label: string;
}

export interface Tool {
  id: string;
  name: string;
  /** What kind of job the tool does. Used when the tool has no feature list. */
  capabilities: string[];
  /** Monthly price "from", in dollars. null until the owner fills it in. */
  priceFrom: number | null;
  /** Plain words about how the price works, for example "per user". null until filled in. */
  priceNote: string | null;
  /** Eligible to be suggested in an Add stage. */
  recommended: boolean;
  /** Lowercase fragments matched against platform names from the site auditor (prefill). */
  platformAliases?: string[];
}

export interface Feature {
  id: string;
  toolId: string;
  name: string;
  capability: string;
  availabilityNote: string | null;
  /** true means the card says "may cost extra on your plan". It never says free. */
  mayCostExtra: boolean;
  sourceUrl: string | null;
  /** ISO date (YYYY-MM-DD) the source was last checked. */
  checkedDate: string | null;
  /** One sentence, in the owner's voice. */
  myTake: string | null;
}

export interface Stage {
  id: string;
  title: string;
  kind: StageKind;
  /** The one capability this stage needs. */
  capability: string;
  /** Two sentences, plain English. */
  description: string;
  /** What the owner still does by hand at this stage. */
  ownerDoes: string;
  /** No off the shelf tool does this. Resolves to Build. */
  customOnly?: boolean;
}

export interface SliderDef {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  /** null until the owner fills it in. The UI falls back to min. */
  default: number | null;
}

export interface BusinessType {
  id: string;
  label: string;
  examples: string[];
  depth: Depth;
  /** Max 6, in lifecycle order. */
  stages: Stage[];
  /** Tool chips shown for this type, in display order. */
  toolIds: string[];
  /**
   * [0] is a dollar value per item, [1] is a count per week.
   * Upside per month = [0] x [1] x WEEKS_PER_MONTH x recovery rate.
   */
  sliders: [SliderDef, SliderDef];
  /** Share of lost items won back, 0 to 1. null until the owner fills it in. */
  recovery: { low: number | null; high: number | null };
}

export const MAX_STAGES = 6;
export const WEEKS_PER_MONTH = 52 / 12;

// TODO(owner): date you last checked every tool price, as YYYY-MM-DD. Shown in the UI.
export const PRICE_CHECKED_DATE: string | null = TODO;

// REVIEW: slider bounds are UI limits, shared by every type. Defaults are TODO(owner) per type.
const VALUE_SLIDER = { min: 0, max: 10000, step: 50 };
const COUNT_SLIDER = { min: 0, max: 50, step: 1 };

export const CAPABILITIES: Capability[] = [
  { id: "call-answering", label: "Answering calls" },
  { id: "texting", label: "Texting customers" },
  { id: "scheduling", label: "Scheduling jobs" },
  { id: "online-booking", label: "Online booking" },
  { id: "reminders", label: "Appointment reminders" },
  { id: "invoicing", label: "Invoicing" },
  { id: "payments", label: "Taking payments" },
  { id: "reviews", label: "Asking for reviews" },
  { id: "crm", label: "Tracking contacts" },
  { id: "lead-capture", label: "Capturing inquiries" },
  { id: "proposals", label: "Proposals" },
  { id: "contracts", label: "Contracts and signatures" },
  { id: "email-marketing", label: "Email to customers" },
  { id: "online-store", label: "Online store" },
  { id: "order-fulfillment", label: "Shipping and fulfillment" },
  // Custom only capabilities: no tool provides these, stages that use them are flagged customOnly.
  { id: "client-delivery", label: "Client delivery" },
  { id: "deliverable-tracking", label: "Deliverable tracking" },
];

/*
 * REVIEW: tool list and capability tagging are proposals. `recommended` decides which tool an Add stage
 * suggests; check that each capability has the tool you would actually point a client to.
 * Prices are TODO(owner). No logos, names as text only.
 */
export const TOOLS: Tool[] = [
  { id: "jobber", name: "Jobber", capabilities: ["scheduling", "invoicing", "payments", "texting", "reviews", "crm"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "housecall-pro", name: "Housecall Pro", capabilities: ["scheduling", "invoicing", "payments", "texting", "reviews", "crm"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "quickbooks", name: "QuickBooks", capabilities: ["invoicing", "payments"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "square", name: "Square", capabilities: ["payments", "invoicing", "online-booking", "reminders"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "smith-ai", name: "Smith.ai", capabilities: ["call-answering"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "podium", name: "Podium", capabilities: ["texting", "reviews"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "google-business-profile", name: "Google Business Profile", capabilities: ["reviews"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "acuity", name: "Acuity Scheduling", capabilities: ["online-booking", "reminders", "payments"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "calendly", name: "Calendly", capabilities: ["online-booking", "reminders"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "vagaro", name: "Vagaro", capabilities: ["online-booking", "reminders", "payments"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "fresha", name: "Fresha", capabilities: ["online-booking", "reminders", "payments"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "mailchimp", name: "Mailchimp", capabilities: ["email-marketing", "lead-capture"], priceFrom: TODO, priceNote: TODO, recommended: true, platformAliases: ["mailchimp"] },
  { id: "klaviyo", name: "Klaviyo", capabilities: ["email-marketing"], priceFrom: TODO, priceNote: TODO, recommended: false, platformAliases: ["klaviyo"] },
  { id: "honeybook", name: "HoneyBook", capabilities: ["lead-capture", "proposals", "contracts", "invoicing", "payments", "crm"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "dubsado", name: "Dubsado", capabilities: ["lead-capture", "proposals", "contracts", "invoicing", "payments", "crm"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "pandadoc", name: "PandaDoc", capabilities: ["proposals", "contracts"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "docusign", name: "DocuSign", capabilities: ["contracts"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "notion", name: "Notion", capabilities: ["crm"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "hubspot", name: "HubSpot", capabilities: ["crm", "lead-capture", "email-marketing"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "paypal", name: "PayPal", capabilities: ["invoicing", "payments"], priceFrom: TODO, priceNote: TODO, recommended: false },
  { id: "stripe", name: "Stripe", capabilities: ["payments", "invoicing"], priceFrom: TODO, priceNote: TODO, recommended: true },
  { id: "shopify", name: "Shopify", capabilities: ["online-store", "payments", "order-fulfillment"], priceFrom: TODO, priceNote: TODO, recommended: true, platformAliases: ["shopify"] },
  { id: "wix", name: "Wix", capabilities: ["online-store", "payments", "lead-capture"], priceFrom: TODO, priceNote: TODO, recommended: false, platformAliases: ["wix"] },
  { id: "squarespace", name: "Squarespace", capabilities: ["online-store", "payments", "lead-capture"], priceFrom: TODO, priceNote: TODO, recommended: false, platformAliases: ["squarespace"] },
  { id: "woocommerce", name: "WooCommerce", capabilities: ["online-store", "payments"], priceFrom: TODO, priceNote: TODO, recommended: false, platformAliases: ["woocommerce", "woo commerce"] },
  { id: "shipstation", name: "ShipStation", capabilities: ["order-fulfillment"], priceFrom: TODO, priceNote: TODO, recommended: false },
];

/*
 * Feature lists exist for Jobber, Housecall Pro and QuickBooks only (version one).
 * REVIEW: feature NAMES are generic descriptions of the kind of switch, not verified against vendor docs.
 * Until you set sourceUrl and checkedDate, treat each as unverified.
 * mayCostExtra is true as the safe default, so the card never implies a feature is free.
 * TODO(owner): availabilityNote, sourceUrl, checkedDate, myTake, and confirm mayCostExtra for every feature.
 * Questions shown to the user are the first 3 features of a tool whose capability a stage needs, in this order.
 */
export const FEATURES: Feature[] = [
  { id: "jobber-online-booking", toolId: "jobber", name: "Online booking for customers", capability: "scheduling", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "jobber-invoice-followups", toolId: "jobber", name: "Automatic invoice follow ups", capability: "invoicing", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "jobber-review-requests", toolId: "jobber", name: "Automatic review requests", capability: "reviews", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "hcp-online-booking", toolId: "housecall-pro", name: "Online booking for customers", capability: "scheduling", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "hcp-invoice-followups", toolId: "housecall-pro", name: "Automatic invoice follow ups", capability: "invoicing", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "hcp-review-requests", toolId: "housecall-pro", name: "Automatic review requests", capability: "reviews", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  { id: "qb-invoice-reminders", toolId: "quickbooks", name: "Automatic invoice reminders", capability: "invoicing", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
  // Not needed by any Jobs stage, so it is never asked. Kept to show the "only relevant features" rule.
  { id: "qb-payment-links", toolId: "quickbooks", name: "Online payment links on invoices", capability: "payments", availabilityNote: TODO, mayCostExtra: true, sourceUrl: TODO, checkedDate: TODO, myTake: TODO },
];

/*
 * REVIEW: everything below is proposed copy. Stage descriptions are two sentences each and make no
 * promises about results. Types: runs-itself, ai-drafts (owner approves), you-handle.
 * TODO(owner): slider `default` and `recovery` for every type.
 */
export const BUSINESS_TYPES: BusinessType[] = [
  {
    id: "jobs",
    label: "Jobs and service calls",
    examples: ["Plumbers", "Electricians", "Cleaners"],
    depth: "full",
    toolIds: ["jobber", "housecall-pro", "quickbooks", "square", "podium", "smith-ai", "google-business-profile", "mailchimp"],
    sliders: [
      { id: "job-value", label: "Average job value", ...VALUE_SLIDER, default: TODO },
      { id: "missed-calls", label: "Missed calls per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "call",
        title: "A customer calls",
        kind: "runs-itself",
        capability: "call-answering",
        description: "Every call gets picked up, even when you are on a job. The caller's name, number and what they need are saved in one place.",
        ownerDoes: "Call back anyone who needs a person, and decide which jobs to take.",
      },
      {
        id: "job",
        title: "The job gets booked",
        kind: "runs-itself",
        capability: "scheduling",
        description: "The customer picks a time that works and it lands on your calendar. They get a confirmation without you typing it.",
        ownerDoes: "Show up, do the work, and handle anything that changes on the day.",
      },
      {
        id: "invoice",
        title: "The invoice goes out",
        kind: "ai-drafts",
        capability: "invoicing",
        description: "An invoice is drafted from the finished job and waits for your OK. Once you approve it, it goes to the customer and gets followed up if it is unpaid.",
        ownerDoes: "Check the amount and approve it, and take the call if a customer disputes it.",
      },
      {
        id: "review",
        title: "A review is requested",
        kind: "runs-itself",
        capability: "reviews",
        description: "A short message asks the customer for a review after the job. New reviews show up in one place.",
        ownerDoes: "Reply to the reviews, especially the unhappy ones.",
      },
    ],
  },
  {
    id: "appointments",
    label: "Appointments",
    examples: ["Salons", "Dental offices", "Personal trainers"],
    depth: "basic",
    toolIds: ["acuity", "calendly", "square", "vagaro", "fresha", "mailchimp"],
    sliders: [
      { id: "visit-value", label: "Average appointment value", ...VALUE_SLIDER, default: TODO },
      { id: "empty-slots", label: "Missed or empty appointments per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "booking",
        title: "The customer books",
        kind: "runs-itself",
        capability: "online-booking",
        description: "Customers pick an open time from your link, at any hour. The booking lands on your calendar with their details.",
        ownerDoes: "Keep your open hours current and help anyone who needs a custom time.",
      },
      {
        id: "reminder",
        title: "A reminder goes out",
        kind: "runs-itself",
        capability: "reminders",
        description: "A reminder reaches the customer before the visit. They can confirm or cancel from the message.",
        ownerDoes: "Fill any slot that opens up from a cancellation.",
      },
      {
        id: "visit",
        title: "The visit",
        kind: "you-handle",
        capability: "payments",
        description: "You do the appointment and the customer pays in person or online. The payment is recorded for you.",
        ownerDoes: "Do the appointment and make sure payment is taken.",
      },
      {
        id: "rebook",
        title: "The customer is invited back",
        kind: "ai-drafts",
        capability: "texting",
        description: "A message inviting the customer to book their next visit is drafted for you. You read it and approve it before it sends.",
        ownerDoes: "Approve or edit the message and answer any replies.",
      },
    ],
  },
  {
    id: "clients",
    label: "Clients and projects",
    examples: ["Consultants", "Designers", "Accountants"],
    depth: "basic",
    toolIds: ["honeybook", "dubsado", "pandadoc", "quickbooks", "calendly", "mailchimp"],
    sliders: [
      { id: "project-value", label: "Average project value", ...VALUE_SLIDER, default: TODO },
      { id: "cold-inquiries", label: "Inquiries that go cold per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "inquiry",
        title: "An inquiry comes in",
        kind: "runs-itself",
        capability: "lead-capture",
        description: "A form on your site collects what the person needs and how to reach them. Their answers are saved so nothing sits in an inbox.",
        ownerDoes: "Read the inquiry and decide if it is a fit.",
      },
      {
        id: "proposal",
        title: "A proposal is sent",
        kind: "ai-drafts",
        capability: "proposals",
        description: "A first proposal is drafted from their answers and waits for your review. Once you approve it, they can accept it online.",
        ownerDoes: "Set the scope and price and approve the draft.",
      },
      {
        id: "delivery",
        title: "The work is delivered",
        kind: "you-handle",
        capability: "client-delivery",
        customOnly: true,
        description: "You do the work and keep the client updated along the way. Off the shelf tools only cover part of how you deliver, so this step is built around your own process.",
        ownerDoes: "Do the work and send the client updates.",
      },
      {
        id: "renewal",
        title: "The client comes back",
        kind: "ai-drafts",
        capability: "crm",
        description: "A check-in is drafted for you when a project ends or a renewal date gets close. You approve it before it sends.",
        ownerDoes: "Approve the check-in and talk with the client about what is next.",
      },
    ],
  },
  {
    id: "audience",
    label: "Audience and brand deals",
    examples: ["Creators", "Podcasters", "Newsletter writers"],
    depth: "basic",
    toolIds: ["notion", "docusign", "paypal", "stripe", "quickbooks", "mailchimp"],
    sliders: [
      { id: "deal-value", label: "Average deal value", ...VALUE_SLIDER, default: TODO },
      { id: "unanswered-pitches", label: "Unanswered brand inquiries per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "pitch",
        title: "A brand pitch arrives",
        kind: "ai-drafts",
        capability: "crm",
        description: "Each pitch is logged in one place with the brand's details. A reply is drafted for you to review.",
        ownerDoes: "Decide which brands fit your audience and approve the reply.",
      },
      {
        id: "deal",
        title: "The deal is agreed",
        kind: "you-handle",
        capability: "contracts",
        description: "You settle the terms and the agreement is signed online. The signed copy is saved with the brand's record.",
        ownerDoes: "Negotiate the terms and decide what you will and will not promote.",
      },
      {
        id: "deliverable",
        title: "The deliverable is made",
        kind: "you-handle",
        capability: "deliverable-tracking",
        customOnly: true,
        description: "You create the posts, videos or episodes each deal calls for. Tracking every brand's dates, approvals and links across deals is where a custom tool helps.",
        ownerDoes: "Create the content and send it to the brand for approval.",
      },
      {
        id: "payment",
        title: "The brand pays",
        kind: "runs-itself",
        capability: "invoicing",
        description: "An invoice goes to the brand once the work is approved. Unpaid invoices get a reminder.",
        ownerDoes: "Confirm the payment arrived.",
      },
    ],
  },
  {
    id: "products",
    label: "Products",
    examples: ["Online shops", "Boutiques", "Makers"],
    depth: "basic",
    toolIds: ["shopify", "wix", "squarespace", "woocommerce", "klaviyo", "mailchimp", "shipstation", "stripe"],
    sliders: [
      { id: "order-value", label: "Average order value", ...VALUE_SLIDER, default: TODO },
      { id: "lapsed-buyers", label: "Customers who do not come back, per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "visitor",
        title: "A visitor shows interest",
        kind: "runs-itself",
        capability: "email-marketing",
        description: "People who are not ready to buy can leave their email for updates. They are added to a list you can write to later.",
        ownerDoes: "Decide what to send and how often.",
      },
      {
        id: "order",
        title: "An order is placed",
        kind: "runs-itself",
        capability: "online-store",
        description: "The customer picks products, pays online and gets a receipt. The order shows up in one list for you.",
        ownerDoes: "Keep products, prices and stock up to date.",
      },
      {
        id: "fulfill",
        title: "The order is shipped",
        kind: "runs-itself",
        capability: "order-fulfillment",
        description: "Shipping labels and tracking are created from the order. The customer gets their tracking details without you sending them.",
        ownerDoes: "Pack the box and hand it to the carrier.",
      },
      {
        id: "repeat",
        title: "The customer orders again",
        kind: "ai-drafts",
        capability: "email-marketing",
        description: "A message to past buyers is drafted for you, for example when a product is back in stock. You approve it before it goes out.",
        ownerDoes: "Approve the message and decide what to offer.",
      },
    ],
  },
  {
    id: "other",
    label: "Something else",
    examples: ["Gyms and studios", "Rentals", "Event hosts"],
    depth: "basic",
    toolIds: ["square", "stripe", "hubspot", "mailchimp", "quickbooks", "calendly"],
    sliders: [
      { id: "sale-value", label: "Average sale value", ...VALUE_SLIDER, default: TODO },
      { id: "slipped-leads", label: "Leads that slip away per week", ...COUNT_SLIDER, default: TODO },
    ],
    recovery: { low: TODO, high: TODO },
    stages: [
      {
        id: "lead",
        title: "A lead comes in",
        kind: "runs-itself",
        capability: "lead-capture",
        description: "People who are interested leave their details through a form. Each lead is saved in one place.",
        ownerDoes: "Reach out to leads and decide who is a good fit.",
      },
      {
        id: "sale",
        title: "The sale is made",
        kind: "you-handle",
        capability: "payments",
        description: "You agree the sale with the customer and they pay online or in person. The payment is recorded for you.",
        ownerDoes: "Close the sale and deliver what they bought.",
      },
      {
        id: "followup",
        title: "You follow up",
        kind: "ai-drafts",
        capability: "email-marketing",
        description: "A follow up message is drafted for you after the sale. You approve it before it goes to the customer.",
        ownerDoes: "Approve or edit the message and answer replies.",
      },
    ],
  },
];
