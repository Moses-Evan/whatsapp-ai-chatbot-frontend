import { useMemo, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck2,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock3,
  FileText,
  Mail,
  MessageCircle,
  MessageSquareText,
  Phone,
  Plus,
  Search,
  Send,
  Sparkles,
  Trash2,
  UsersRound,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePortal, type Appointment, type AppointmentStatus } from "@/context/whatsapp-portal/PortalContext";

const navigation = [
  { label: "Overview", path: "/", icon: CalendarCheck2 },
  { label: "Appointments", path: "/appointments", icon: CalendarDays },
  { label: "Messages", path: "/messages", icon: MessageSquareText },
  { label: "Appointment menu", path: "/appointment-menu", icon: ClipboardList },
];

const pageCopy: Record<string, { title: string; description: string }> = {
  "/": { title: "Good morning, User", description: "Here’s what’s happening at your salon today." },
  "/appointments": { title: "Appointments", description: "Manage every booking received through WhatsApp." },
  "/messages": { title: "Messages", description: "Review customer conversations and send a message." },
  "/appointment-menu": { title: "Appointment menu", description: "Manage the salon services customers can book on WhatsApp." },
};

const initials = (name: string) =>
  name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatTime = (date: string) =>
  new Date(date).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const styles: Record<AppointmentStatus, string> = {
    Confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
    Pending: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
    Completed: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
    Cancelled: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  };
  return <Badge variant="outline" className={`font-medium ${styles[status]}`}>{status}</Badge>;
}

function PageHeader({ path }: { path: string }) {
  const { title, description } = pageCopy[path] ?? pageCopy["/"];
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="mb-1 flex items-center gap-2 text-sm text-muted-foreground">
          <span>Workspace</span><ChevronRight className="size-3.5" /><span className="text-foreground">{path === "/" ? "Overview" : title}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-1 flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          <span className="size-2 rounded-full bg-emerald-500" />
          WhatsApp Business
        </div>
        {path !== "/messages" && (
          <Button onClick={() => navigate("/messages")} className="gap-2">
            <MessageCircle className="size-4" /> Send a message
          </Button>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  trend,
  icon: Icon,
  tint,
}: {
  label: string;
  value: string;
  trend: string;
  icon: typeof CalendarDays;
  tint: string;
}) {
  return (
    <Card className="gap-0">
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
          </div>
          <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tint}`}>
            <Icon className="size-5" />
          </span>
        </div>
        <p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
          <ArrowUpRight className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="font-medium text-emerald-700 dark:text-emerald-400">{trend}</span> vs last month
        </p>
      </CardContent>
    </Card>
  );
}

function AppointmentDetails({
  appointment,
  onClose,
  onStatusChange,
}: {
  appointment: Appointment | null;
  onClose: () => void;
  onStatusChange: (status: AppointmentStatus) => void;
}) {
  return (
    <Dialog open={Boolean(appointment)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        {appointment && (
          <>
            <DialogHeader>
              <div className="flex items-start justify-between gap-4 pr-6">
                <div>
                  <DialogTitle className="text-xl">{appointment.customer}</DialogTitle>
                  <DialogDescription className="mt-1">{appointment.id} · Booked via WhatsApp</DialogDescription>
                </div>
                <StatusBadge status={appointment.status} />
              </div>
            </DialogHeader>
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <DetailField icon={CalendarDays} label="Date" value={formatDate(appointment.date)} />
              <DetailField icon={Clock3} label="Time & duration" value={`${appointment.time} · ${appointment.duration} min`} />
              <DetailField icon={ClipboardList} label="Appointment" value={appointment.service} />
              <DetailField icon={Phone} label="Phone" value={appointment.phone} />
              <DetailField icon={Mail} label="Email" value={appointment.email} />
              <DetailField icon={MessageCircle} label="Booking source" value={appointment.source} />
            </div>
            <div className="rounded-xl bg-muted/50 p-4">
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">Customer notes</p>
              <p className="text-sm">{appointment.notes || "No notes added."}</p>
            </div>
            {appointment.status !== "Completed" && appointment.status !== "Cancelled" && (
              <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
                {appointment.status === "Pending" && (
                  <Button variant="outline" onClick={() => onStatusChange("Confirmed")} className="gap-2">
                    <Check className="size-4" /> Confirm booking
                  </Button>
                )}
                <Button variant="outline" onClick={() => onStatusChange("Cancelled")}>Cancel booking</Button>
                <Button onClick={() => onStatusChange("Completed")}>Mark completed</Button>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function DetailField({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><Icon className="size-4" /></span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words text-sm font-medium">{value}</p>
      </div>
    </div>
  );
}

function AppointmentTable({
  appointments,
  onSelect,
}: {
  appointments: Appointment[];
  onSelect: (appointment: Appointment) => void;
}) {
  if (!appointments.length) {
    return <div className="p-10 text-center text-sm text-muted-foreground">No appointments match your search.</div>;
  }

  return (
    <>
      <div className="divide-y p-4 xl:hidden">
        {appointments.map((appointment) => (
          <article key={appointment.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="size-9 shrink-0"><AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{initials(appointment.customer)}</AvatarFallback></Avatar>
                <div className="min-w-0"><p className="truncate text-sm font-medium">{appointment.customer}</p><p className="truncate text-xs text-muted-foreground">{appointment.phone}</p></div>
              </div>
              <StatusBadge status={appointment.status} />
            </div>
            <div className="flex items-end justify-between gap-3 pl-12">
              <div><p className="text-sm font-medium">{appointment.service}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(appointment.date)} · {appointment.time}</p></div>
              <Button variant="outline" size="sm" onClick={() => onSelect(appointment)}>Details</Button>
            </div>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-muted/30 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Appointment</th>
              <th className="px-5 py-3 font-medium">Date & time</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium"><span className="sr-only">Details</span></th>
            </tr>
          </thead>
          <tbody className="divide-y">
          {appointments.map((appointment) => (
            <tr key={appointment.id} className="transition-colors hover:bg-muted/30">
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">
                  <Avatar className="size-9"><AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{initials(appointment.customer)}</AvatarFallback></Avatar>
                  <div><p className="font-medium">{appointment.customer}</p><p className="text-xs text-muted-foreground">{appointment.phone}</p></div>
                </div>
              </td>
              <td className="px-5 py-4"><p className="font-medium">{appointment.service}</p><p className="text-xs text-muted-foreground">{appointment.duration} min</p></td>
              <td className="px-5 py-4"><p>{formatDate(appointment.date)}</p><p className="text-xs text-muted-foreground">{appointment.time}</p></td>
              <td className="px-5 py-4"><StatusBadge status={appointment.status} /></td>
              <td className="px-5 py-4 text-right"><Button variant="ghost" size="sm" onClick={() => onSelect(appointment)}>View details <ChevronRight className="ml-1 size-4" /></Button></td>
            </tr>
          ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function AppointmentsPage() {
  const { appointments, updateAppointmentStatus } = usePortal();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selected, setSelected] = useState<Appointment | null>(null);
  const filtered = appointments.filter((appointment) => {
    const matchesQuery = `${appointment.customer} ${appointment.phone} ${appointment.service}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (statusFilter === "All" || appointment.status === statusFilter);
  });

  const changeStatus = (status: AppointmentStatus) => {
    if (!selected) return;
    updateAppointmentStatus(selected.id, status);
    setSelected({ ...selected, status });
  };

  return (
    <>
      <Card className="gap-0">
        <CardHeader className="flex flex-col gap-4 border-b sm:flex-row sm:items-center sm:justify-between">
          <div><CardTitle>All appointments</CardTitle><p className="mt-1 text-sm text-muted-foreground">{appointments.length} bookings from your WhatsApp assistant</p></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers..." className="h-9 pl-9 sm:w-56" />
            </div>
            <select aria-label="Filter appointments by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm dark:[color-scheme:dark]">
              {["All", "Confirmed", "Pending", "Completed", "Cancelled"].map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
        </CardHeader>
        <AppointmentTable appointments={filtered} onSelect={setSelected} />
      </Card>
      <AppointmentDetails appointment={selected} onClose={() => setSelected(null)} onStatusChange={changeStatus} />
    </>
  );
}

function OverviewPage() {
  const { appointments, messages } = usePortal();
  const navigate = useNavigate();
  const upcoming = appointments.filter((appointment) => appointment.status === "Confirmed" || appointment.status === "Pending").slice(0, 4);
  const recentMessages = [...messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Appointments this month" value="128" trend="+12.8%" icon={CalendarDays} tint="bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300" />
        <StatCard label="Messages sent" value="1,284" trend="+8.2%" icon={MessageSquareText} tint="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" />
        <StatCard label="Active customers" value="342" trend="+4.6%" icon={UsersRound} tint="bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300" />
        <StatCard label="Booking rate" value="68.4%" trend="+2.1%" icon={BadgeCheck} tint="bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.9fr)]">
        <Card className="gap-0">
          <CardHeader className="flex-row items-center justify-between border-b">
            <div><CardTitle>Upcoming appointments</CardTitle><p className="mt-1 text-sm text-muted-foreground">Your next bookings from WhatsApp</p></div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/appointments")}>View all <ArrowRight className="ml-1 size-4" /></Button>
          </CardHeader>
          <CardContent className="divide-y px-5">
            {upcoming.map((appointment) => (
              <div key={appointment.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10"><AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{initials(appointment.customer)}</AvatarFallback></Avatar>
                  <div className="min-w-0"><p className="truncate font-medium">{appointment.customer}</p><p className="truncate text-sm text-muted-foreground">{appointment.service}</p></div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <div className="text-sm sm:text-right"><p className="font-medium">{formatDate(appointment.date)}</p><p className="text-xs text-muted-foreground">{appointment.time}</p></div>
                  <StatusBadge status={appointment.status} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="gap-0">
          <CardHeader className="flex-row items-center justify-between border-b">
            <div><CardTitle>Recent messages</CardTitle><p className="mt-1 text-sm text-muted-foreground">Latest customer activity</p></div>
            <Button variant="ghost" size="sm" onClick={() => navigate("/messages")}>Inbox <ArrowRight className="ml-1 size-4" /></Button>
          </CardHeader>
          <CardContent className="divide-y px-4">
            {recentMessages.map((message) => (
              <button key={message.id} onClick={() => navigate("/messages")} className="flex w-full items-start gap-3 py-4 text-left">
                <Avatar className="size-9"><AvatarFallback className="bg-slate-100 text-xs font-medium dark:bg-slate-800">{initials(message.customer)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium">{message.customer}</span><span className="shrink-0 text-[11px] text-muted-foreground">{formatTime(message.createdAt)}</span></span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">{message.direction === "outgoing" ? <ArrowUpRight className="size-3 text-emerald-600 dark:text-emerald-400" /> : <ArrowDownLeft className="size-3 text-sky-600 dark:text-sky-400" />}<span className="truncate">{message.text}</span></span>
                </span>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/30">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-background text-emerald-700 dark:text-emerald-300"><Sparkles className="size-5" /></span>
            <div><p className="font-semibold">Set up your salon appointment menu</p><p className="mt-1 text-sm text-muted-foreground">Choose the services and prices customers can browse on WhatsApp.</p></div>
          </div>
          <Button variant="outline" onClick={() => navigate("/appointment-menu")} className="shrink-0 gap-2 border-emerald-300 bg-background dark:border-emerald-800">Set up menu <ArrowRight className="size-4" /></Button>
        </CardContent>
      </Card>
    </div>
  );
}

interface Conversation {
  customer: string;
  phone: string;
  latest: string;
  lastMessage: string;
  unread: number;
}

function MessagesPage() {
  const { messages, addMessage } = usePortal();
  const conversations = useMemo(() => {
    const grouped = new Map<string, Conversation>();
    for (const message of [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
      const current = grouped.get(message.phone);
      grouped.set(message.phone, {
        customer: message.customer,
        phone: message.phone,
        latest: message.createdAt,
        lastMessage: message.text,
        unread: current?.unread ?? 0,
      });
    }
    return [...grouped.values()].sort((a, b) => b.latest.localeCompare(a.latest));
  }, [messages]);
  const [selectedPhone, setSelectedPhone] = useState("");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState("");
  const selectedConversation = conversations.find((conversation) => conversation.phone === selectedPhone) ?? conversations[0];
  const activePhone = selectedConversation?.phone ?? "";
  const conversationMessages = messages
    .filter((message) => message.phone === activePhone)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const filteredConversations = conversations.filter((conversation) =>
    `${conversation.customer} ${conversation.phone}`.toLowerCase().includes(query.toLowerCase()),
  );

  const sendMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedConversation) return;
    addMessage(selectedConversation.customer, selectedConversation.phone, text);
    setDraft("");
  };

  return (
    <Card className="gap-0 overflow-hidden">
      <div className="grid min-h-[620px] lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="border-b lg:border-b-0 lg:border-r">
          <div className="border-b p-4">
            <div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold">Inbox</h2><p className="text-xs text-muted-foreground">{conversations.length} conversations</p></div><Badge variant="secondary">{messages.length} messages</Badge></div>
            <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search customers..." className="h-9 pl-9" /></div>
          </div>
          <div className="max-h-[260px] overflow-y-auto lg:max-h-[540px]">
            {filteredConversations.map((conversation) => (
              <button key={conversation.phone} onClick={() => setSelectedPhone(conversation.phone)} className={`flex w-full items-start gap-3 border-b p-4 text-left transition-colors ${conversation.phone === activePhone ? "bg-emerald-50/70 dark:bg-emerald-950/40" : "hover:bg-muted/50"}`}>
                <Avatar className="size-10 shrink-0"><AvatarFallback className="bg-slate-100 text-xs font-medium dark:bg-slate-800">{initials(conversation.customer)}</AvatarFallback></Avatar>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium">{conversation.customer}</span><span className="shrink-0 text-[10px] text-muted-foreground">{formatTime(conversation.latest)}</span></span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">{conversation.lastMessage}</span>
                </span>
              </button>
            ))}
            {!filteredConversations.length && <p className="p-5 text-center text-sm text-muted-foreground">No conversations found.</p>}
          </div>
        </aside>

        <section className="flex min-h-[500px] flex-col">
          {selectedConversation ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b p-4">
                <div className="flex min-w-0 items-center gap-3"><Avatar className="size-10"><AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{initials(selectedConversation.customer)}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate font-medium">{selectedConversation.customer}</p><p className="truncate text-xs text-muted-foreground">{selectedConversation.phone}</p></div></div>
                <span className="hidden items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 sm:flex"><span className="size-2 rounded-full bg-emerald-500" /> WhatsApp</span>
              </div>
              <div className="flex-1 space-y-4 overflow-y-auto bg-muted/20 p-4 sm:p-6">
                <p className="mx-auto w-fit rounded-full bg-background px-3 py-1 text-[11px] text-muted-foreground">Conversation history</p>
                {conversationMessages.map((message) => (
                  <div key={message.id} className={`flex ${message.direction === "outgoing" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[75%] ${message.direction === "outgoing" ? "rounded-br-sm bg-emerald-600 text-white" : "rounded-bl-sm border bg-background"}`}>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
                      <p className={`mt-2 flex items-center justify-end gap-1 text-[10px] ${message.direction === "outgoing" ? "text-emerald-100" : "text-muted-foreground"}`}>{formatTime(message.createdAt)} {message.direction === "outgoing" && <><span>{message.status}</span><CheckCircle2 className="size-3" /></>}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendMessage} className="border-t p-3 sm:p-4">
                <div className="flex items-end gap-2">
                  <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} rows={2} placeholder="Write a custom message..." className="min-h-11 resize-none" aria-label="Custom message" />
                  <Button type="submit" size="icon" aria-label="Send message" disabled={!draft.trim()} className="size-11 shrink-0 bg-emerald-600 hover:bg-emerald-700"><Send className="size-4" /></Button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-muted-foreground">Select a conversation to view its messages.</div>
          )}
        </section>
      </div>
    </Card>
  );
}

function AppointmentMenuPage() {
  const { services, addService, removeService } = usePortal();
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("30");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  const addMenuService = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = name.trim();
    if (!title) return;
    addService({
      name: title,
      duration: Number(duration),
      price: Number(price) || 0,
      description: description.trim(),
    });
    setName("");
    setDuration("30");
    setPrice("");
    setDescription("");
    setSaved(false);
  };

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.8fr)]">
      <div className="space-y-5">
        <Card className="gap-0">
          <CardHeader className="border-b">
            <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"><ClipboardList className="size-5" /></span>
              <div><CardTitle>Services customers can book</CardTitle><p className="mt-1 text-sm text-muted-foreground">These options will appear in your WhatsApp appointment menu.</p></div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 p-4 sm:p-5">
            {services.map((service) => (
              <div key={service.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"><CalendarCheck2 className="size-5" /></span>
                <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="font-medium">{service.name}</p><Badge variant="secondary">{service.duration} min</Badge></div><p className="mt-1 text-sm text-muted-foreground">{service.description || "No description added."}</p></div>
                <div className="flex items-center justify-between gap-3 sm:justify-end"><span className="font-semibold">{service.price ? formatPrice(service.price) : "Free"}</span><Button variant="ghost" size="icon" onClick={() => { removeService(service.id); setSaved(false); }} aria-label={`Remove ${service.name}`} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></Button></div>
              </div>
            ))}
            {!services.length && <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">Add your first service to build the menu.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="size-4" /> Add a service</CardTitle><p className="text-sm text-muted-foreground">Add a bookable option to the customer menu.</p></CardHeader>
          <CardContent>
            <form onSubmit={addMenuService} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="service-name">Service name</Label><Input id="service-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Hair spa" required /></div>
              <div className="space-y-2"><Label htmlFor="service-duration">Duration</Label><select id="service-duration" value={duration} onChange={(event) => setDuration(event.target.value)} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm dark:[color-scheme:dark]"><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="45">45 minutes</option><option value="60">60 minutes</option><option value="90">90 minutes</option></select></div>
              <div className="space-y-2"><Label htmlFor="service-price">Price (INR)</Label><div className="relative"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span><Input id="service-price" type="number" min="0" step="1" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0" className="pl-9" /></div></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="service-description">Short description</Label><Textarea id="service-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Help customers choose the right appointment." rows={2} /></div>
              <div className="flex justify-end sm:col-span-2"><Button type="submit" className="gap-2"><Plus className="size-4" /> Add to menu</Button></div>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-5">
        <Card className="gap-0">
          <CardHeader className="border-b"><div className="flex items-center justify-between gap-3"><div><CardTitle>WhatsApp preview</CardTitle><p className="mt-1 text-sm text-muted-foreground">How your menu appears to a customer</p></div><MessageCircle className="size-5 text-emerald-600" /></div></CardHeader>
          <CardContent className="p-4">
            <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/40">
              <div className="mb-3 flex items-center gap-2 text-xs font-medium text-emerald-900 dark:text-emerald-100"><span className="flex size-7 items-center justify-center rounded-full bg-emerald-700 text-white">V</span> Vino Tech</div>
              <div className="rounded-xl rounded-tl-sm bg-card p-3 text-card-foreground shadow-sm">
                <p className="text-sm font-semibold">Book an appointment</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Choose a salon service to get started. We’ll help you find a time that works.</p>
                <div className="mt-3 space-y-2">
                  {services.map((service, index) => (
                    <div key={service.id} className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2">
                      <span className="flex min-w-0 items-center gap-2 text-xs font-medium"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">{index + 1}</span><span className="truncate">{service.name}</span></span>
                      <span className="shrink-0 text-[10px] text-muted-foreground">{service.duration}m · {service.price ? formatPrice(service.price) : "Free"}</span>
                    </div>
                  ))}
                  {!services.length && <p className="py-2 text-center text-xs text-muted-foreground">Your services will appear here.</p>}
                </div>
                <button type="button" className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-200 py-2 text-xs font-semibold text-emerald-800 dark:border-emerald-900 dark:text-emerald-300"><CalendarDays className="size-3.5" /> Choose a time</button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Publishing</CardTitle><p className="text-sm text-muted-foreground">Control availability of the salon’s WhatsApp appointment menu.</p></CardHeader>
          <CardContent className="space-y-4">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border p-3">
              <input type="checkbox" checked={enabled} onChange={(event) => { setEnabled(event.target.checked); setSaved(false); }} className="mt-1 size-4 accent-emerald-600" />
              <span><span className="block text-sm font-medium">Enable appointment menu</span><span className="mt-1 block text-xs text-muted-foreground">Allow customers to browse services and request a booking.</span></span>
            </label>
            <Button onClick={() => setSaved(true)} className="w-full gap-2"><CheckCircle2 className="size-4" /> Save menu</Button>
            {saved && <p role="status" className="text-center text-xs font-medium text-emerald-700 dark:text-emerald-400">{enabled ? "Menu saved successfully." : "Menu saved as inactive."}</p>}
            <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground"><FileText className="mt-0.5 size-4 shrink-0" /> Customers can browse these services and request an available time through WhatsApp.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function WhatsAppPortal() {
  const { pathname } = useLocation();
  const currentPath = pageCopy[pathname] ? pathname : "/";

  return (
    <div className="space-y-6 pb-2">
      <PageHeader path={currentPath} />
      <nav aria-label="Portal sections" className="grid grid-cols-2 gap-1 border-b pb-2 sm:flex sm:overflow-visible sm:pb-0">
        {navigation.map(({ label, path, icon: Icon }) => (
          <Link key={path} to={path} className={`flex min-w-0 items-center gap-2 border-b-2 px-2 py-2 text-xs font-medium transition-colors sm:shrink-0 sm:px-3 sm:py-2.5 sm:text-sm ${currentPath === path ? "border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <Icon className="size-4" /> {label}
          </Link>
        ))}
      </nav>
      {currentPath === "/" && <OverviewPage />}
      {currentPath === "/appointments" && <AppointmentsPage />}
      {currentPath === "/messages" && <MessagesPage />}
      {currentPath === "/appointment-menu" && <AppointmentMenuPage />}
    </div>
  );
}
