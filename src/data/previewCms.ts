import type { CmsSettings } from '../types';

export const PREVIEW_CMS_SETTINGS: CmsSettings = {
  brandName: 'NOTEORBIT',
  tagline: 'Curated digital editions for thoughtful readers.',
  announcement: {
    enabled: true,
    text: '20% off your first order with code ORBIT20.',
    linkText: 'Browse',
    linkPath: '/explore',
  },
  navigation: [
    { label: 'Home', path: '/' },
    { label: 'Explore', path: '/explore' },
    { label: 'Categories', path: '/explore?view=categories' },
    { label: 'Bestsellers', path: '/explore?tag=bestseller' },
    { label: 'About', path: '/pages/about-us' },
  ],
  hero: {
    kicker: 'Independent Digital Bookstore',
    headline: 'Books built for quiet focus and lasting ideas.',
    subheadline:
      'Carefully edited PDF and EPUB editions across strategy, design, finance, psychology, and software craft — delivered securely to your personal library.',
    primaryCtaLabel: 'Explore Books',
    primaryCtaPath: '/explore',
    secondaryCtaLabel: 'Browse Bestsellers',
    secondaryCtaPath: '/explore?tag=bestseller',
    imageUrl: '/src/assets/images/hero_editorial_reading_1797841550266.jpg',
    imageAlt: 'Open digital tablet beside clothbound navy and ivory books on a stone reading desk in soft morning light.',
  },
  promoBanner: {
    kicker: 'Editorial Bundle Offer',
    title: 'Build a sharper reading shelf this quarter.',
    description:
      'Combine any two handbooks from Business, Design, or Engineering and apply code ORBIT20 at checkout for 20% off your order.',
    couponCode: 'ORBIT20',
    ctaLabel: 'Shop Featured Titles',
    ctaPath: '/explore?tag=featured',
  },
  specialOffer: {
    title: 'Welcome to NOTEORBIT',
    subtitle: 'Apply code FIRST100 on any order of ₹500 or more, or ORBIT20 for 20% off.',
    code: 'ORBIT20',
    discountLabel: '20% Off',
    validNote: 'Validated authoritatively by backend coupon service at checkout.',
  },
  contact: {
    email: 'noteorbit.official@gmail.com',
    phone: '+91 80 4120 8840',
    hours: 'Monday – Saturday, 9:30 AM – 6:30 PM IST',
    address: 'Indiranagar, Bengaluru 560038, India',
    social: {
      twitter: 'https://x.com',
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
      youtube: 'https://youtube.com',
    },
  },
  footer: {
    summary:
      'NOTEORBIT is an international digital bookstore dedicated to crisp editing, instant secure delivery, and enduring non-fiction editions.',
    copyright: '© 2026 NOTEORBIT Publishing. All rights reserved.',
  },
  faqs: [
    {
      id: 'faq-1',
      question: 'Which formats do NOTEORBIT eBooks include?',
      answer:
        'Every title ships in both crisp print-ready PDF and reflowable EPUB formats so you can read comfortably on laptops, tablets, phones, and dedicated e-readers.',
    },
    {
      id: 'faq-2',
      question: 'When and how do I receive my purchased eBook?',
      answer:
        'Immediately after our backend verifies your payment transaction, your eBook appears inside My Digital Library with time-limited, secure download links.',
    },
    {
      id: 'faq-3',
      question: 'Which payment methods are supported?',
      answer:
        'Depending on your backend configuration, checkout supports Razorpay, Cashfree, PhonePe Payment Gateway, and UPI. Orders are never marked paid by the browser alone.',
    },
    {
      id: 'faq-4',
      question: 'Can I preview a book before purchasing?',
      answer:
        'Yes. Select Preview Book on any product page that includes sample chapters to inspect the writing quality and structure before adding it to your cart.',
    },
    {
      id: 'faq-5',
      question: 'What is your refund policy for digital editions?',
      answer:
        'If you encounter a corrupted file, duplicate charge, or unverified payment issue, contact support within 7 days with your order number for a prompt review.',
    },
  ],
  testimonials: [
    {
      id: 'test-1',
      name: 'Kavya Krishnan',
      role: 'Operations Lead, Bengaluru',
      quote:
        'Every handbook feels carefully edited rather than padded. I keep my purchased editions synced across both my laptop and tablet.',
      bookTitle: 'Clear Systems',
      rating: 5,
    },
    {
      id: 'test-2',
      name: 'Marco Bellini',
      role: 'Principal Product Designer',
      quote:
        'The typography and grid chapters inside Grid & Proportion are sharper than design books three times the price.',
      bookTitle: 'Grid & Proportion',
      rating: 5,
    },
    {
      id: 'test-3',
      name: 'Devika Iyer',
      role: 'Staff Backend Engineer',
      quote:
        'Clean checkout, honest digital ownership, and genuinely deep engineering writing without fluff.',
      bookTitle: 'Modular Systems',
      rating: 5,
    },
  ],
  pages: {
    'about-us': {
      slug: 'about-us',
      title: 'About NOTEORBIT',
      metaDescription: 'Learn about NOTEORBIT, our editorial standards, and how we craft durable digital books.',
      updatedAt: '2026-11-15',
      sections: [
        {
          heading: 'An independent digital bookstore built for clarity',
          body: 'NOTEORBIT publishes and curates concise, deeply researched eBooks across business strategy, editorial design, finance, psychology, and software engineering. We believe readers deserve fewer bloated 600-page manuals and more thoughtful books you can finish in a weekend and revisit for years.',
        },
        {
          heading: 'Direct ownership and secure delivery',
          body: 'Every purchase lives cleanly inside your personal digital library with backend-verified receipts and time-limited download links. No unnecessary shipping fields, no intrusive ads, and no cluttered reading experience.',
        },
        {
          heading: 'Managed cleanly with our CMS',
          body: 'Storefront headlines, banners, featured shelves, legal pages, and navigation links are designed to reflect updates published from the separate NOTEORBIT Admin Panel via Supabase.',
        },
      ],
    },
    'privacy-policy': {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      metaDescription: 'How NOTEORBIT handles customer account data, orders, and secure eBook downloads.',
      updatedAt: '2026-10-01',
      sections: [
        {
          heading: 'Information we collect',
          body: 'When you register an account or place an order, we collect only the details necessary to deliver your digital books and send verified order notifications: your name, email address, optional phone number for WhatsApp alerts, and order history.',
        },
        {
          heading: 'Payment security',
          body: 'NOTEORBIT never stores raw card numbers or payment gateway secrets in the browser. All transactions are initiated and independently verified through configured server-side payment gateways.',
        },
        {
          heading: 'Protected downloads and privacy',
          body: 'Purchased eBooks are delivered via short-lived, authorized download links generated by the backend. Customers can only access their own orders, profiles, and downloads through Row Level Security policies.',
        },
      ],
    },
    'terms-and-conditions': {
      slug: 'terms-and-conditions',
      title: 'Terms & Conditions',
      metaDescription: 'Terms governing digital book licenses, purchases, and account usage on NOTEORBIT.',
      updatedAt: '2026-10-01',
      sections: [
        {
          heading: 'Personal reading license',
          body: 'Purchasing an eBook grants you a personal, non-transferable license to download and read the digital files on your own devices. Unauthorized redistribution or resale is not permitted.',
        },
        {
          heading: 'Authoritative pricing and coupons',
          body: 'Final order totals, taxes where applicable, and promotional coupon eligibility are always verified by the backend prior to completing payment.',
        },
        {
          heading: 'Account responsibility',
          body: 'Please keep your authentication credentials secure and notify support promptly if you notice any unauthorized account activity.',
        },
      ],
    },
    'refund-policy': {
      slug: 'refund-policy',
      title: 'Refund Policy',
      metaDescription: 'Eligibility and review process for NOTEORBIT digital order refunds.',
      updatedAt: '2026-10-01',
      sections: [
        {
          heading: 'Duplicate or failed transactions',
          body: 'If your account is charged more than once or a payment deducts without producing a verified order, please contact support with your payment reference. Verified duplicate charges are refunded in full.',
        },
        {
          heading: 'Technical delivery issues',
          body: 'If a downloaded PDF or EPUB file appears damaged or fails to open, our support team will issue a fresh verified download link or review a refund request within 7 days of purchase.',
        },
        {
          heading: 'Contact support',
          body: 'Email us at noteorbit.official@gmail.com with your order number and we will respond within one business day.',
        },
      ],
    },
    faq: {
      slug: 'faq',
      title: 'Frequently Asked Questions',
      metaDescription: 'Answers to common questions about formats, payments, coupons, and secure downloads.',
      updatedAt: '2026-11-20',
      sections: [
        {
          heading: 'Reading Formats & Compatibility',
          body: 'All titles include print-ready PDF and reflowable EPUB versions compatible with desktops, tablets, iOS, Android, and standard e-readers.',
        },
        {
          heading: 'Verified Checkout & Delivery',
          body: 'Once your payment gateway transaction is verified by the backend, your books unlock immediately in My Digital Library alongside your receipt.',
        },
      ],
    },
  },
  popup: {
    enabled: false,
    title: 'Take 20% off your first reading bundle',
    message: 'Apply ORBIT20 at checkout across any published digital edition.',
    couponCode: 'ORBIT20',
    ctaLabel: 'Explore Books',
    ctaPath: '/explore',
    delaySeconds: 18,
  },
  branding: {
    navyHex: '#172554',
    royalHex: '#2563EB',
    tealHex: '#14B8A6',
  },
};
