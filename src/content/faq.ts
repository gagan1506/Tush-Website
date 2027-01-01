export type FaqItem = { id: string; question: string; answer: string };

export const faq: FaqItem[] = [
  {
    id: "shipping",
    question: "How long does merch shipping take?",
    answer:
      "Every item is printed on demand. Production takes 4-7 working days, then delivery within India takes 3-6 working days. Orders over Rs. 1,999 ship free; otherwise a flat Rs. 99 applies. You receive a tracking number by email the moment your package leaves the printer, and you can follow it anytime from your order page.",
  },
  {
    id: "returns",
    question: "What is the returns and exchange policy?",
    answer:
      "Because each piece is made to order we cannot accept returns for change of mind. If an item arrives damaged, misprinted or in the wrong size, email us within 7 days of delivery with your order number and a photo and we will reprint or refund it at no cost to you.",
  },
  {
    id: "tour-dates",
    question: "Where can I find upcoming tour dates?",
    answer:
      "Tour dates are announced first on our Instagram and in the newsletter, then listed with ticket links on the home page. For private events, festivals and college fests, use the booking form on the Contact page.",
  },
  {
    id: "sizing",
    question: "How do the shirts and hoodies fit?",
    answer:
      "Tees are a relaxed unisex fit in 240 GSM cotton; hoodies are a regular fit in brushed fleece. If you are between sizes, size down for a closer fit. Exact chest and length measurements are listed on each product page.",
  },
  {
    id: "licensing",
    question: "Can I use Tushara music in my film, video or project?",
    answer:
      "Yes, we love hearing our music in other people's stories. Non-commercial student films can usually use tracks free with credit. For commercial sync licensing, advertising or broadcast, choose \"Sync / Licensing\" in the contact form and our management will reply with terms.",
  },
];
