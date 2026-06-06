export type Appointment = {
  client: string;
  service: string;
  staff: string;
  time: string;
  status: "Confirmed" | "Pending" | "Reminder sent";
};

export type StaffAvailability = {
  name: string;
  status: "Available" | "Busy" | "Off today";
  nextSlot: string;
};

export type Service = {
  name: string;
  duration: string;
  price: string;
  staff: string;
};

export type Client = {
  name: string;
  phone: string;
  nextVisit: string;
  visits: number;
};

export const todaysAppointments: Appointment[] = [
  {
    client: "Mia Carter",
    service: "Haircut",
    staff: "Elena",
    time: "10:00",
    status: "Confirmed",
  },
  {
    client: "Ava Stone",
    service: "Color refresh",
    staff: "Nora",
    time: "13:30",
    status: "Reminder sent",
  },
  {
    client: "Lina Fox",
    service: "Blow dry",
    staff: "Elena",
    time: "16:00",
    status: "Pending",
  },
];

export const upcomingAppointments: Appointment[] = [
  {
    client: "Olivia Reed",
    service: "Lash lift",
    staff: "Nora",
    time: "Tomorrow, 11:00",
    status: "Confirmed",
  },
  {
    client: "Emma Lee",
    service: "Manicure",
    staff: "Sofia",
    time: "Friday, 15:00",
    status: "Confirmed",
  },
];

export const staffAvailability: StaffAvailability[] = [
  { name: "Elena", status: "Available", nextSlot: "14:30" },
  { name: "Nora", status: "Busy", nextSlot: "17:00" },
  { name: "Sofia", status: "Off today", nextSlot: "Tomorrow" },
];

export const services: Service[] = [
  { name: "Haircut", duration: "45 min", price: "€35", staff: "Elena" },
  {
    name: "Color refresh",
    duration: "90 min",
    price: "€80",
    staff: "Elena, Nora",
  },
  { name: "Lash lift", duration: "50 min", price: "€45", staff: "Nora" },
  { name: "Manicure", duration: "40 min", price: "€30", staff: "Sofia" },
];

export const clients: Client[] = [
  {
    name: "Mia Carter",
    phone: "+49 170 000 100",
    nextVisit: "Today, 10:00",
    visits: 4,
  },
  {
    name: "Ava Stone",
    phone: "+49 170 000 200",
    nextVisit: "Today, 13:30",
    visits: 2,
  },
  {
    name: "Olivia Reed",
    phone: "+49 170 000 300",
    nextVisit: "Tomorrow, 11:00",
    visits: 1,
  },
];
