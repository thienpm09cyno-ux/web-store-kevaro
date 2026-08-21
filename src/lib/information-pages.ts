export type InformationSection = {
  id: string;
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export type InformationPageContent = {
  eyebrow: "Company" | "Help" | "Legal";
  title: string;
  description: string;
  sections: InformationSection[];
};

export const informationPages = {
  about: {
    eyebrow: "Company",
    title: "About",
    description:
      "KEVARO creates premium everyday apparel for personal expression, with a focus on considered fit, comfort, and lasting simplicity.",
    sections: [
      {
        id: "story",
        title: "Our Story",
        paragraphs: [
          "KEVARO is an American streetwear label built around a simple idea: the pieces worn most often should feel deliberate. We design wardrobe foundations that balance graphic identity with an understated, modern silhouette.",
          "Each release is shaped to move easily between work, weekends, and the everyday moments that make a personal style.",
        ],
      },
      {
        id: "approach",
        title: "Our Approach",
        items: [
          "Comfort-first fits with clean, versatile proportions.",
          "Focused collections designed to work together across seasons.",
          "Clear product details so customers can choose with confidence.",
        ],
      },
      {
        id: "promise",
        title: "Our Promise",
        paragraphs: [
          "We aim to make every KEVARO interaction straightforward, from discovering a product to understanding its fit, materials, care, and availability.",
        ],
      },
    ],
  },
  accessibility: {
    eyebrow: "Legal",
    title: "Accessibility",
    description:
      "KEVARO is committed to making its digital shopping experience usable by as many people as possible.",
    sections: [
      {
        id: "commitment",
        title: "Our Commitment",
        paragraphs: [
          "We work to support keyboard navigation, visible focus states, semantic structure, readable contrast, descriptive labels, and reduced-motion preferences across the storefront.",
        ],
      },
      {
        id: "standards",
        title: "Standards",
        paragraphs: [
          "Our ongoing target is alignment with the Web Content Accessibility Guidelines at the AA level. Accessibility is reviewed as the site, catalog, and customer workflows evolve.",
        ],
      },
      {
        id: "feedback",
        title: "Feedback",
        paragraphs: [
          "If a part of the site prevents you from completing a task, use the Contact page and include the page address, the issue encountered, and the assistive technology or browser involved. We will use that detail to investigate.",
        ],
      },
    ],
  },
  careers: {
    eyebrow: "Company",
    title: "Careers",
    description:
      "KEVARO is building a thoughtful apparel company around strong product judgment, clear communication, and respect for the customer.",
    sections: [
      {
        id: "openings",
        title: "Open Roles",
        paragraphs: [
          "There are no open positions at this time. Future opportunities will be published on this page with the role scope, location, and application process.",
        ],
      },
      {
        id: "values",
        title: "How We Work",
        items: [
          "Start with the customer and the real problem in front of us.",
          "Value craft, clarity, and follow-through over unnecessary complexity.",
          "Build an inclusive environment where useful disagreement is welcome.",
        ],
      },
      {
        id: "applications",
        title: "Applications",
        paragraphs: [
          "KEVARO does not request payment, banking credentials, or sensitive identity documents during an initial application. Applications are accepted only for roles listed here.",
        ],
      },
    ],
  },
  contact: {
    eyebrow: "Help",
    title: "Contact",
    description:
      "Get support with an order, product details, sizing, shipping, returns, or an accessibility issue.",
    sections: [
      {
        id: "orders",
        title: "Order Support",
        paragraphs: [
          "For help with an existing order, reply to your KEVARO order confirmation so the order reference remains attached to your request. Include the item and a concise description of what you need.",
        ],
      },
      {
        id: "products",
        title: "Product Questions",
        paragraphs: [
          "For fit and product questions, include the product name, preferred size, and the measurements or fit comparison that would help us give a useful answer.",
        ],
      },
      {
        id: "response",
        title: "Response Time",
        paragraphs: [
          "Customer requests are reviewed during regular United States business days. Sending one complete message helps us respond accurately and avoids duplicate support threads.",
        ],
      },
    ],
  },
  faq: {
    eyebrow: "Help",
    title: "FAQ",
    description:
      "Straightforward answers about KEVARO products, availability, orders, shipping, and returns.",
    sections: [
      {
        id: "availability",
        title: "Is inventory live?",
        paragraphs: [
          "Yes. Product and variant availability shown in the storefront comes from the KEVARO catalog. A size or color that cannot be selected is not currently available.",
        ],
      },
      {
        id: "sizing",
        title: "How do I choose a size?",
        paragraphs: [
          "Use the measurements on the Size Guide and compare them with a similar garment you already own. Product-specific fit notes take priority when they are shown.",
        ],
      },
      {
        id: "changes",
        title: "Can an order be changed?",
        paragraphs: [
          "Orders begin processing quickly. Reply to the order confirmation as soon as possible; a change or cancellation cannot be guaranteed after processing starts.",
        ],
      },
      {
        id: "returns",
        title: "What can be returned?",
        paragraphs: [
          "Eligible items must be unworn, unwashed, and returned with their original tags. Final-sale items and worn or damaged goods are not eligible unless the item arrived defective.",
        ],
      },
    ],
  },
  journal: {
    eyebrow: "Company",
    title: "Journal",
    description:
      "Notes on fit, care, and building an everyday wardrobe with fewer, more useful pieces.",
    sections: [
      {
        id: "oversized-fit",
        title: "Understanding an oversized fit",
        paragraphs: [
          "An oversized tee uses extra room through the chest, shoulders, and body to create shape without relying on a larger conventional size. Choose your usual size for the intended silhouette; size down only when you want a closer fit.",
        ],
      },
      {
        id: "care",
        title: "Care that protects shape",
        paragraphs: [
          "Wash graphic apparel inside out with similar colors, use a cool cycle, and avoid high dryer heat. These small choices help preserve print detail, surface feel, and the original dimensions of the garment.",
        ],
      },
      {
        id: "rotation",
        title: "Building a useful rotation",
        paragraphs: [
          "A reliable wardrobe starts with repeatable combinations. Balance one expressive graphic piece with clean layers and familiar proportions, then adjust color and texture rather than rebuilding the outfit from scratch.",
        ],
      },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    description:
      "This policy explains the information KEVARO may process when you browse the storefront, contact support, or place an order.",
    sections: [
      {
        id: "collection",
        title: "Information Collected",
        items: [
          "Contact, delivery, and transaction details provided during an order or support request.",
          "Product interactions, cart activity, device data, and essential technical logs needed to operate and protect the storefront.",
          "Communication preferences when you actively subscribe or make a selection.",
        ],
      },
      {
        id: "use",
        title: "How It Is Used",
        paragraphs: [
          "Information is used to provide requested services, fulfill and support orders, maintain security, improve the shopping experience, meet legal obligations, and communicate where permission or another lawful basis applies.",
        ],
      },
      {
        id: "sharing",
        title: "Service Providers",
        paragraphs: [
          "Information may be shared with providers that support commerce operations such as hosting, fulfillment, delivery, analytics, fraud prevention, and customer support. They receive only the information needed for their role.",
        ],
      },
      {
        id: "choices",
        title: "Your Choices",
        paragraphs: [
          "You may use the Contact page to request access, correction, or deletion where applicable. Some records may be retained when required for transactions, security, disputes, or legal compliance.",
        ],
      },
    ],
  },
  shippingReturns: {
    eyebrow: "Help",
    title: "Shipping & Returns",
    description:
      "What to expect after placing a KEVARO order and how to prepare an eligible return.",
    sections: [
      {
        id: "processing",
        title: "Order Processing",
        paragraphs: [
          "Available shipping methods, costs, and delivery estimates are shown during checkout. Delivery estimates begin after an order is processed and are not guarantees.",
        ],
      },
      {
        id: "tracking",
        title: "Tracking",
        paragraphs: [
          "When tracking is available, it is sent with the shipping confirmation. Carrier scans can take time to appear after a label is created.",
        ],
      },
      {
        id: "returns",
        title: "Return Condition",
        paragraphs: [
          "Eligible returns must be unworn, unwashed, free from fragrance or damage, and include original tags. Return approval and instructions must be requested through the Contact page before sending an item.",
        ],
      },
      {
        id: "issues",
        title: "Damaged or Incorrect Items",
        paragraphs: [
          "Report a damaged, defective, or incorrect item promptly by replying to the order confirmation. Include clear photos of the product, packaging, and shipping label so the issue can be reviewed.",
        ],
      },
    ],
  },
  sizeGuide: {
    eyebrow: "Help",
    title: "Size Guide",
    description:
      "Use garment measurements and product-specific fit notes to choose the KEVARO size that matches your preferred silhouette.",
    sections: [
      {
        id: "measure",
        title: "How to Measure",
        items: [
          "Chest: measure straight across the garment one inch below the armholes, then double the result.",
          "Length: measure from the highest shoulder point to the bottom hem.",
          "Sleeve: measure from the shoulder seam to the end of the sleeve.",
        ],
      },
      {
        id: "fit",
        title: "Choosing Your Fit",
        paragraphs: [
          "Compare the product measurements with a garment that already fits the way you prefer. For an intended oversized silhouette, start with your usual size. Choose one size down for a closer shape when product availability allows.",
        ],
      },
      {
        id: "variation",
        title: "Measurement Notes",
        paragraphs: [
          "Small variations can occur between garments and production runs. Product-specific measurements and fit notes, when shown, take priority over general guidance.",
        ],
      },
    ],
  },
  sustainability: {
    eyebrow: "Company",
    title: "Sustainability",
    description:
      "KEVARO approaches sustainability as ongoing product and operational work, not a finished claim.",
    sections: [
      {
        id: "design",
        title: "Design for Rewear",
        paragraphs: [
          "We focus on versatile silhouettes, clear care guidance, and collections designed to remain useful beyond a single moment or trend.",
        ],
      },
      {
        id: "information",
        title: "Product Information",
        paragraphs: [
          "Material and care details are presented at product level when supplied by the catalog. We avoid making environmental claims that are not supported by specific product or supplier evidence.",
        ],
      },
      {
        id: "progress",
        title: "Continued Progress",
        items: [
          "Improve the completeness and traceability of product material data.",
          "Review packaging and fulfillment choices as operations grow.",
          "Publish measurable commitments when the underlying data can support them.",
        ],
      },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    description:
      "These terms govern use of the KEVARO storefront and purchases made through it.",
    sections: [
      {
        id: "store",
        title: "Using the Store",
        paragraphs: [
          "You may use the storefront for lawful personal shopping. You may not interfere with site operation, attempt unauthorized access, misuse automated systems, or use KEVARO content in a way that violates applicable rights.",
        ],
      },
      {
        id: "orders",
        title: "Products and Orders",
        paragraphs: [
          "Product availability, descriptions, and prices may change. An order submission is an offer to purchase and may be declined or canceled for inventory, pricing, payment, fraud-prevention, or fulfillment reasons.",
        ],
      },
      {
        id: "content",
        title: "Intellectual Property",
        paragraphs: [
          "KEVARO names, graphics, photography, product designs, copy, and site materials are protected by applicable intellectual property laws and may not be reproduced or commercially used without permission.",
        ],
      },
      {
        id: "liability",
        title: "Responsibility",
        paragraphs: [
          "The storefront is provided subject to applicable law. Nothing in these terms excludes rights or remedies that cannot legally be limited. Use the Contact page for questions about an order or these terms.",
        ],
      },
    ],
  },
} satisfies Record<string, InformationPageContent>;
