/** Approved coordinator contacts, shown on the Contact page at every screen size. */
export interface CoordinatorPerson {
  name: string;
  whatsappDisplay: string;
  whatsappHref: string;
  email: string;
}

export const STUDENT_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DHRUV SOIN",
    whatsappDisplay: "+91 95608 55503",
    whatsappHref: "https://wa.me/919560855503",
    email: "24dtsa22@kristujayanti.com",
  },
  {
    name: "EMY ELIZABETH OOMMEN",
    whatsappDisplay: "+91 94970 52528",
    whatsappHref: "https://wa.me/919497052528",
    email: "24bcya47@kristujayanti.com",
  },
];

export const FACULTY_COORDINATORS: readonly CoordinatorPerson[] = [
  {
    name: "DR SHIVA PRASAD M S",
    whatsappDisplay: "+91 81057 67212",
    whatsappHref: "https://wa.me/918105767212",
    email: "shiva.pms@kristujayanti.com",
  },
  {
    name: "MS RITIKA M VYAS",
    whatsappDisplay: "+91 96327 02981",
    whatsappHref: "https://wa.me/919632702981",
    email: "ritika.s@kristujayanti.com",
  },
];
