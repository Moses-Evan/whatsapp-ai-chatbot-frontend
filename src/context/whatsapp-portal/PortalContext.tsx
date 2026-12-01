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
    customer: "Olivia Rhye",
    phone: "+1 (415) 555-0132",
    email: "olivia.rhye@example.com",
    service: "Consultation",
    date: dateInDays(0),
    time: "10:30 AM",
    duration: 45,
    status: "Confirmed",
    notes: "Customer asked what to prepare before the session.",
    source: "WhatsApp",
  },
  {
    id: "APT-2047",
    customer: "Phoenix Baker",
    phone: "+1 (415) 555-0168",
    email: "phoenix.baker@example.com",
    service: "Follow-up session",
    date: dateInDays(0),
    time: "11:15 AM",
    duration: 30,
    status: "Pending",
    notes: "Prefers a morning appointment.",
    source: "WhatsApp",
  },
  {
    id: "APT-2046",
    customer: "Lana Steiner",
    phone: "+1 (415) 555-0184",
    email: "lana.steiner@example.com",
    service: "Strategy session",
    date: dateInDays(1),
    time: "09:00 AM",
    duration: 60,
    status: "Confirmed",
    notes: "Please allow extra time for the first visit.",
    source: "WhatsApp",
  },
  {
    id: "APT-2045",
    customer: "Demi Wilkinson",
    phone: "+1 (415) 555-0191",
    email: "demi.wilkinson@example.com",
    service: "Consultation",
    date: dateInDays(1),
    time: "01:30 PM",
    duration: 45,
    status: "Confirmed",
    notes: "Booking requested through the appointment menu.",
    source: "WhatsApp",
  },
  {
    id: "APT-2044",
    customer: "Candice Wu",
    phone: "+1 (415) 555-0173",
    email: "candice.wu@example.com",
    service: "Follow-up session",
    date: dateInDays(-1),
    time: "02:00 PM",
    duration: 30,
    status: "Completed",
    notes: "Follow-up completed.",
    source: "WhatsApp",
  },
  {
    id: "APT-2043",
    customer: "Natali Craig",
    phone: "+1 (415) 555-0116",
    email: "natali.craig@example.com",
    service: "Strategy session",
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
    customer: "Olivia Rhye",
    phone: "+1 (415) 555-0132",
    text: "Your consultation is confirmed for today at 10:30 AM. Reply here if you need to make a change.",
    createdAt: new Date(Date.now() - 8 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Read",
  },
  {
    id: "MSG-02",
    customer: "Olivia Rhye",
    phone: "+1 (415) 555-0132",
    text: "Thanks! Is there parking nearby?",
    createdAt: new Date(Date.now() - 6 * 60_000).toISOString(),
    direction: "incoming",
    status: "Read",
  },
  {
    id: "MSG-03",
    customer: "Phoenix Baker",
    phone: "+1 (415) 555-0168",
    text: "Hi Phoenix, we received your appointment request. Please confirm your preferred time.",
    createdAt: new Date(Date.now() - 32 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Delivered",
  },
  {
    id: "MSG-04",
    customer: "Lana Steiner",
    phone: "+1 (415) 555-0184",
    text: "Here are the available appointment options for this week. Choose a time that works for you.",
    createdAt: new Date(Date.now() - 75 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Delivered",
  },
  {
    id: "MSG-05",
    customer: "Demi Wilkinson",
    phone: "+1 (415) 555-0191",
    text: "I'd like to book a consultation for tomorrow afternoon.",
    createdAt: new Date(Date.now() - 2 * 60 * 60_000).toISOString(),
    direction: "incoming",
    status: "Read",
  },
  {
    id: "MSG-06",
    customer: "Candice Wu",
    phone: "+1 (415) 555-0173",
    text: "A reminder: your follow-up visit is scheduled for today at 2:00 PM.",
    createdAt: new Date(Date.now() - 4 * 60 * 60_000).toISOString(),
    direction: "outgoing",
    status: "Sent",
  },
];

const initialServices: AppointmentService[] = [
  {
    id: "SRV-01",
    name: "Consultation",
    duration: 45,
    price: 85,
    description: "A first visit to understand your needs and recommend next steps.",
  },
  {
    id: "SRV-02",
    name: "Follow-up session",
    duration: 30,
    price: 55,
    description: "A focused follow-up with your specialist.",
  },
  {
    id: "SRV-03",
    name: "Strategy session",
    duration: 60,
    price: 110,
    description: "A comprehensive wellness appointment.",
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
        setMessages((current) => [
          ...current,
          {
            id: `MSG-${Date.now()}`,
            customer,
            phone,
            text,
            createdAt: new Date().toISOString(),
            direction: "outgoing",
            status: "Sent",
          },
        ]);
      },
      addService: (service) => {
        setServices((current) => [
          ...current,
          { ...service, id: `SRV-${Date.now()}` },
        ]);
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
