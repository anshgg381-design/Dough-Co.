export const siteImages = {
  logoBadge: 'assets/aistudio/images_6acbbc21.jpeg',
  heroStorefront: 'assets/aistudio/images__1__ab49a1e8.jpeg',
  heroTakeaway:
    'assets/aistudio/imgi_33_858088570_17949135600347467_3931433580537218318_n_50fca20d.jpg',
  heroPizza: 'assets/images/zomato/zomato-cover.jpeg',
  storefront: 'assets/aistudio/unnamed_e566e6b1.webp',
  interiorBar: 'assets/aistudio/unnamed__1__b2fb7931.webp',
  diningCorner: 'assets/aistudio/unnamed__2__3113b3a6.webp',
  tableSetting: 'assets/aistudio/unnamed__3__fae16493.webp',
  ratatouilleCigars: 'assets/images/zomato/ratatouille-cigars.jpeg',
  portobelloFries: 'assets/images/zomato/signature-portobello-fries.jpeg',
  burrataSalad: 'assets/images/zomato/burrata-and-rocket-salad.jpeg',
  truffleMushroomSpaghetti:
    'assets/images/zomato/truffle-wild-mushroom-spaghetti-pasta.jpg',
};

export const siteConfig = {
  name: 'Dough & Co.',
  descriptor: 'Pizzeria, taqueria and coffee bar',
  address: {
    line1: '230-R, Ground Floor, next to IDFC Bank',
    line2: 'Near Ram Lal Chowk, Model Town, Panipat, Haryana 132103',
    full: '230-R, Ground Floor, next to IDFC Bank, near Ram Lal Chowk, Model Town, Panipat, Haryana 132103',
    oneLine: '230-R, Ground Floor, next to IDFC Bank, Model Town, Panipat',
    streetAddress:
      '230-R, Ground Floor, next to IDFC Bank, near Ram Lal Chowk, Model Town',
    city: 'Panipat',
    state: 'Haryana',
    postalCode: '132103',
    country: 'IN',
  },
  phone: {
    display: '+91 90508 10270',
    href: 'tel:+919050810270',
    whatsappNumber: '919050810270',
  },
  instagram: {
    handle: '@doughandco_india',
    url: 'https://www.instagram.com/doughandco_india/?hl=en',
  },
  links: {
    maps: 'https://share.google/Fdg0BCh6dNpIWOQpK',
    zomato: 'https://www.zomato.com/panipat/dough-co-model-town/order',
    instagram: 'https://www.instagram.com/doughandco_india/?hl=en',
    menuPdf: 'assets/aistudio/_Dough___Co._Menu__1__compressed_d243a0ba.pdf',
    menuPdfFilename: 'Dough-and-Co-Menu.pdf',
  },
  hours: {
    timeZone: 'Asia/Kolkata',
    schedule: [
      {
        id: 'weekday',
        days: 'Mon–Thu',
        openHour: 12,
        openMinute: 0,
        closeHour: 23,
        closeMinute: 0,
        display: '12:00 PM–11:00 PM',
        openDisplay: '12:00 PM',
        closeDisplay: '11:00 PM',
        schemaDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '12:00',
        closes: '23:00',
      },
      {
        id: 'weekend',
        days: 'Fri–Sun',
        openHour: 12,
        openMinute: 0,
        closeHour: 24,
        closeMinute: 0,
        display: '12:00 PM–12:00 AM',
        openDisplay: '12:00 PM',
        closeDisplay: '12:00 AM',
        schemaDays: ['Friday', 'Saturday', 'Sunday'],
        opens: '12:00',
        closes: '00:00',
      },
    ],
  },
  navLinks: [
    { label: 'Menu', href: 'menu.html' },
    { label: 'Half & Half', href: '#half-and-half' },
    { label: 'Our space', href: '#our-space' },
    { label: 'Visit', href: '#visit' },
  ],
  seo: {
    title: 'Dough & Co. — Pizzeria, Taqueria and Coffee Bar | Model Town, Panipat',
    description:
      'Dough & Co. is a pizzeria, taqueria and coffee bar at 230-R, Ground Floor, next to IDFC Bank, near Ram Lal Chowk, Model Town, Panipat.',
    menuTitle: 'Menu — Dough & Co. | Model Town, Panipat',
    menuDescription:
      'Full menu and prices for Dough & Co. in Model Town, Panipat — pizzas, tacos, pasta, small plates, burgers, coffee and drinks.',
  },
};

export function buildRestaurantJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: siteConfig.name,
    description: `${siteConfig.name} — ${siteConfig.descriptor} in Model Town, Panipat.`,
    telephone: siteConfig.phone.display,
    priceRange: '₹₹',
    servesCuisine: ['Italian', 'Pizza', 'Mexican', 'Cafe'],
    address: {
      '@type': 'PostalAddress',
      streetAddress: siteConfig.address.streetAddress,
      addressLocality: siteConfig.address.city,
      addressRegion: siteConfig.address.state,
      postalCode: siteConfig.address.postalCode,
      addressCountry: siteConfig.address.country,
    },
    openingHoursSpecification: siteConfig.hours.schedule.map((row) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [...row.schemaDays],
      opens: row.opens,
      closes: row.closes,
    })),
    sameAs: [siteConfig.links.instagram, siteConfig.links.zomato],
    hasMap: siteConfig.links.maps,
    acceptsReservations: true,
  };
}
