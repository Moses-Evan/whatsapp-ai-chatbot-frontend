import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type AppointmentStatus = "Confirmed" | "Pending" | "Completed" | "Cancelled";

export interface Appointment {
  id: string;
  customer: string;
  phone: string;
  email: string;
  service: string;
  date: string;
  time: string;
  duration: number;
  status: AppointmentStatus;
  notes: string;
  source: "WhatsApp";
}

export interface PortalMessage {
  id: string;
  customer: string;
  phone: string;
  text: string;
  createdAt: string;
  direction: "outgoing" | "incoming";
  status: "Sent" | "Delivered" | "Read";
}

export interface AppointmentService {
  id: string;
  name: string;
  duration: number;
  price: number;
  description: string;
}

let portalIdSequence = 0;
const nextPortalId = (prefix: string) => `${prefix}-${Date.now()}-${++portalIdSequence}`;

interface PortalContextValue {
  appointments: Appointment[];
  messages: PortalMessage[];
  services: AppointmentService[];
  addMessage: (customer: string, phone: string, text: string) => void;
  addService: (service: Omit<AppointmentService, "id">) => void;
  removeService: (serviceId: string) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
}

const dateInDays = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
};

const initialAppointments: Appointment[] = [
  {
    id: "APT-2048",
    customer: "Priya Krishnan",
    phone: "+91 98765 43210",
    email: "priya.krishnan@example.com",
    service: "Hair spa",
    date: dateInDays(0),
    time: "10:30 AM",
    duration: 45,
    status: "Confirmed",
    notes: "Prefers a gentle, fragrance-free hair mask.",
    source: "WhatsApp",
  },
  {
    id: "APT-2047",
    customer: "Arjun Subramanian",
    phone: "+91 98403 76521",
    email: "arjun.subramanian@example.com",
    service: "Men's haircut",
    date: dateInDays(0),
    time: "11:15 AM",
    duration: 30,
    status: "Pending",
    notes: "Requested a short fade.",
    source: "WhatsApp",
  },
  {
    id: "APT-2046",
    customer: "Kavya Raman",
    phone: "+91 97910 23456",
    email: "kavya.raman@example.com",
    service: "Hair coloring",
    date: dateInDays(1),
    time: "09:00 AM",
    duration: 60,
    status: "Confirmed",
    notes: "Would like a warm brown shade. Patch test requested.",
    source: "WhatsApp",
  },
  {
    id: "APT-2045",
    customer: "Divya Balaji",
    phone: "+91 99401 67890",
    email: "divya.balaji@example.com",
    service: "Bridal makeup",
    date: dateInDays(1),
    time: "01:30 PM",
    duration: 45,
    status: "Confirmed",
    notes: "Bridal trial. Event date: 18 January.",
    source: "WhatsApp",
  },
  {
    id: "APT-2044",
    customer: "Meenakshi Rajan",
    phone: "+91 98840 12345",
    email: "meenakshi.rajan@example.com",
    service: "Haircut & styling",
    date: dateInDays(-1),
    time: "02:00 PM",
    duration: 30,
    status: "Completed",
    notes: "Shoulder-length layers. Customer was happy with the result.",
    source: "WhatsApp",
  },
  {
    id: "APT-2043",
    customer: "Nithya Kumar",
    phone: "+91 99620 45678",
    email: "nithya.kumar@example.com",
    service: "Hair spa",
    date: dateInDays(3),
    time: "03:15 PM",
    duration: 60,
    status: "Pending",
    notes: "Waiting for customer confirmation.",
    source: "WhatsApp",
  },
];

const initialMessages: PortalMessage[] = [
  {
    id: "MSG-01",
    customer: "Priya Krishnan",
    phone: "+91 98765 43210",
    text: "Hi Priya, your hair spa appointment is confirmed for today at 10:30 AM. We look forward to seeing you!",
    createdAt: new Date(Date.now() - 8 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Read",
  },
  {
    id: "MSG-02",
    customer: "Priya Krishnan",
    phone: "+91 98765 43210",
    text: "Thank you! I'll be there a few minutes early.",
    createdAt: new Date(Date.now() - 6 * 60_000).toISOString(),
    direction: "incoming",
    status: "Read",
  },
  {
    id: "MSG-03",
    customer: "Arjun Subramanian",
    phone: "+91 98403 76521",
    text: "Hi Arjun, your men's haircut is booked for today at 11:15 AM. Reply here if you need to reschedule.",
    createdAt: new Date(Date.now() - 32 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Delivered",
  },
  {
    id: "MSG-04",
    customer: "Kavya Raman",
    phone: "+91 97910 23456",
    text: "Kavya, your hair coloring appointment is confirmed for tomorrow at 9:00 AM.",
    createdAt: new Date(Date.now() - 75 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Delivered",
  },
  {
    id: "MSG-05",
    customer: "Divya Balaji",
    phone: "+91 99401 67890",
    text: "Could you share the bridal makeup package details before my trial?",
    createdAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    direction: "incoming",
    status: "Read",
  },
  {
    id: "MSG-06",
    customer: "Meenakshi Rajan",
    phone: "+91 98840 12345",
    text: "A quick reminder: your haircut and styling appointment is today at 2:00 PM.",
    createdAt: new Date(Date.now() - 4 * 60 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Sent",
  },
  {
    id: "MSG-07",
    customer: "Nithya Kumar",
    phone: "+91 99620 45678",
    text: "Hi Nithya, your hair spa is booked for this weekend. Reply if you'd like to choose another time.",
    createdAt: new Date(Date.now() - 3 * 60 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Delivered",
  },
];

const initialServices: AppointmentService[] = [
  {
    id: "SRV-01",
    name: "Haircut & styling",
    duration: 45,
    price: 800,
    description: "A personalised cut, wash and finish styled just for you.",
  },
  {
    id: "SRV-02",
    name: "Men's haircut",
    duration: 30,
    price: 500,
    description: "A fresh cut and clean finish from our stylists.",
  },
  {
    id: "SRV-03",
    name: "Hair spa",
    duration: 60,
    price: 1500,
    description: "A nourishing treatment with a relaxing scalp massage.",
  },
  {
    id: "SRV-04",
    name: "Hair coloring",
    duration: 120,
    price: 3500,
    description: "Refresh your look with a custom colour consultation and application.",
  },
  {
    id: "SRV-05",
    name: "Bridal makeup",
    duration: 180,
    price: 8500,
    description: "A bridal makeup session with a trial and personalised look.",
  },
];

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [messages, setMessages] = useState(initialMessages);
  const [services, setServices] = useState(initialServices);

  const value = useMemo<PortalContextValue>(
    () => ({
      appointments,
      messages,
      services,
      addMessage: (customer, phone, text) => {
        const message: PortalMessage = {
          id: nextPortalId("MSG"),
          customer,
          phone,
          text,
          createdAt: new Date().toISOString(),
          direction: "outgoing",
          status: "Sent",
        };
        setMessages((current) => [...current, message]);
      },
      addService: (service) => {
        const newService: AppointmentService = { ...service, id: nextPortalId("SRV") };
        setServices((current) => [...current, newService]);
      },
      removeService: (serviceId) => {
        setServices((current) => current.filter((service) => service.id !== serviceId));
      },
      updateAppointmentStatus: (id, status) => {
        setAppointments((current) =>
          current.map((appointment) =>
            appointment.id === id ? { ...appointment, status } : appointment,
          ),
        );
      },
    }),
    [appointments, messages, services],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const context = useContext(PortalContext);
  if (!context) {
    throw new Error("usePortal must be used within a PortalProvider");
  }
  return context;
}
