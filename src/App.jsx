import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Bell,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Users,
  Activity,
  Mail,
  Phone,
  Plus,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  List,
  Send,
  MessageSquare,
  Stethoscope,
  FileText,
  Eye,
  Search,
  Filter,
  X,
  ArrowRight,
  Heart,
  Building2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend,
} from "recharts";

/* ─── helpers ─── */
const fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const fmtTime = (d) =>
  new Date(d).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
const fmtDateTime = (d) => `${fmtDate(d)} ${fmtTime(d)}`;
const addHours = (d, h) => new Date(new Date(d).getTime() + h * 3600000);
const diffHours = (a, b) => (new Date(a) - new Date(b)) / 3600000;
const isSameDay = (a, b) => {
  const x = new Date(a),
    y = new Date(b);
  return (
    x.getFullYear() === y.getFullYear() &&
    x.getMonth() === y.getMonth() &&
    x.getDate() === y.getDate()
  );
};
const uid = () => Math.random().toString(36).slice(2, 10);

const DEPARTMENTS = [
  "Cardiology",
  "Orthopedics",
  "Dermatology",
  "Pediatrics",
  "Neurology",
  "General Medicine",
  "Oncology",
  "ENT",
];
const TYPES = ["Checkup", "Follow-up", "Procedure", "Consultation"];
const STATUS_COLORS = {
  confirmed: "bg-emerald-100 text-emerald-800 border-emerald-300",
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  "no-show": "bg-red-100 text-red-800 border-red-300",
  rescheduled: "bg-blue-100 text-blue-800 border-blue-300",
  cancelled: "bg-gray-100 text-gray-600 border-gray-300",
};
const STATUS_DOT = {
  confirmed: "bg-emerald-500",
  pending: "bg-amber-500",
  "no-show": "bg-red-500",
  rescheduled: "bg-blue-500",
  cancelled: "bg-gray-400",
};
const DEPT_COLORS = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#8b5cf6",
  "#3b82f6",
  "#ec4899",
  "#14b8a6",
];

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

function generateSlots(dateStr) {
  const base = new Date(dateStr);
  const slots = [];
  for (let h = 8; h <= 16; h++) {
    for (let m = 0; m < 60; m += 30) {
      const d = new Date(base);
      d.setHours(h, m, 0, 0);
      slots.push(d.toISOString());
    }
  }
  return slots;
}

/* ─── seed data ─── */
function buildSeedData() {
  const doctors = [
    "Dr. Sarah Chen",
    "Dr. James Wilson",
    "Dr. Maria Lopez",
    "Dr. Robert Kim",
    "Dr. Emily Park",
    "Dr. David Osei",
    "Dr. Aisha Patel",
    "Dr. Thomas Reed",
  ];
  const patients = [
    {
      name: "Alice Thompson",
      phone: "(555) 234-0011",
      email: "alice.t@email.com",
    },
    {
      name: "Brian Kowalski",
      phone: "(555) 234-0022",
      email: "brian.k@email.com",
    },
    {
      name: "Carmen Rivera",
      phone: "(555) 234-0033",
      email: "carmen.r@email.com",
    },
    {
      name: "Derek Chang",
      phone: "(555) 234-0044",
      email: "derek.c@email.com",
    },
    {
      name: "Elena Volkov",
      phone: "(555) 234-0055",
      email: "elena.v@email.com",
    },
    {
      name: "Frank Okafor",
      phone: "(555) 234-0066",
      email: "frank.o@email.com",
    },
    {
      name: "Grace Tanaka",
      phone: "(555) 234-0077",
      email: "grace.t@email.com",
    },
    {
      name: "Henry Dubois",
      phone: "(555) 234-0088",
      email: "henry.d@email.com",
    },
    {
      name: "Irene Santos",
      phone: "(555) 234-0099",
      email: "irene.s@email.com",
    },
    {
      name: "Jack Morrison",
      phone: "(555) 234-0100",
      email: "jack.m@email.com",
    },
    {
      name: "Karen Ng",
      phone: "(555) 234-0111",
      email: "karen.n@email.com",
    },
    {
      name: "Liam O'Brien",
      phone: "(555) 234-0122",
      email: "liam.ob@email.com",
    },
  ];
  const statuses = [
    "confirmed",
    "confirmed",
    "confirmed",
    "pending",
    "pending",
    "pending",
    "no-show",
    "rescheduled",
    "pending",
    "confirmed",
    "pending",
    "cancelled",
  ];

  const appts = patients.map((p, i) => {
    const deptIdx = i % DEPARTMENTS.length;
    const hourOffset = i < 4 ? (i + 1) * 6 : i < 8 ? (i - 3) * 24 : (i - 6) * 48;
    const dateTime = addHours(now, hourOffset).toISOString();
    return {
      id: uid(),
      patientName: p.name,
      phone: p.phone,
      email: p.email,
      doctor: doctors[i % doctors.length],
      department: DEPARTMENTS[deptIdx],
      dateTime,
      type: TYPES[i % TYPES.length],
      status: statuses[i],
      reminders: { "72h": i < 6, "24h": i < 4, "2h": i < 2 },
      createdAt: addHours(now, -72).toISOString(),
    };
  });

  const logs = [];
  appts.forEach((a) => {
    if (a.reminders["72h"]) {
      logs.push({
        id: uid(),
        appointmentId: a.id,
        patient: a.patientName,
        channel: Math.random() > 0.5 ? "sms" : "email",
        type: "72h",
        sentAt: addHours(a.dateTime, -72).toISOString(),
        message: `Reminder: Your ${a.type.toLowerCase()} with ${a.doctor} is in 3 days on ${fmtDateTime(a.dateTime)}.`,
      });
    }
    if (a.reminders["24h"]) {
      logs.push({
        id: uid(),
        appointmentId: a.id,
        patient: a.patientName,
        channel: Math.random() > 0.5 ? "email" : "sms",
        type: "24h",
        sentAt: addHours(a.dateTime, -24).toISOString(),
        message: `Reminder: Your appointment with ${a.doctor} is tomorrow at ${fmtTime(a.dateTime)}. Reply CONFIRM, RESCHEDULE, or CANCEL.`,
      });
    }
    if (a.reminders["2h"]) {
      logs.push({
        id: uid(),
        appointmentId: a.id,
        patient: a.patientName,
        channel: "sms",
        type: "2h",
        sentAt: addHours(a.dateTime, -2).toISOString(),
        message: `Final reminder: Your ${a.type.toLowerCase()} with ${a.doctor} starts in 2 hours. ${a.department} dept. Please arrive 15 min early.`,
      });
    }
  });
  logs.sort((a, b) => new Date(b.sentAt) - new Date(a.sentAt));
  return { appts, logs };
}

/* ─── Components ─── */

function Badge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div
        className={`w-11 h-11 rounded-lg flex items-center justify-center ${color}`}
      >
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

function Modal({ open, onClose, title, children, wide }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        className={`relative bg-white rounded-2xl shadow-2xl ${wide ? "max-w-2xl" : "max-w-lg"} w-full max-h-[90vh] overflow-auto`}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/* ── New Appointment Form ── */
function AppointmentForm({ onSubmit, onClose }) {
  const [form, setForm] = useState({
    patientName: "",
    phone: "",
    email: "",
    doctor: "",
    department: DEPARTMENTS[0],
    date: "",
    time: "09:00",
    type: TYPES[0],
  });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const handleSubmit = (e) => {
    e.preventDefault();
    const dt = new Date(`${form.date}T${form.time}`);
    onSubmit({
      id: uid(),
      patientName: form.patientName,
      phone: form.phone,
      email: form.email,
      doctor: form.doctor,
      department: form.department,
      dateTime: dt.toISOString(),
      type: form.type,
      status: "pending",
      reminders: { "72h": false, "24h": false, "2h": false },
      createdAt: new Date().toISOString(),
    });
  };
  const inputCls =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all";
  const labelCls = "block text-sm font-medium text-gray-700 mb-1";
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Patient Name *</label>
          <input
            required
            className={inputCls}
            value={form.patientName}
            onChange={set("patientName")}
            placeholder="Full name"
          />
        </div>
        <div>
          <label className={labelCls}>Doctor *</label>
          <input
            required
            className={inputCls}
            value={form.doctor}
            onChange={set("doctor")}
            placeholder="Dr. ..."
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Phone</label>
          <input
            className={inputCls}
            value={form.phone}
            onChange={set("phone")}
            placeholder="(555) 000-0000"
          />
        </div>
        <div>
          <label className={labelCls}>Email</label>
          <input
            type="email"
            className={inputCls}
            value={form.email}
            onChange={set("email")}
            placeholder="patient@email.com"
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Department</label>
          <select className={inputCls} value={form.department} onChange={set("department")}>
            {DEPARTMENTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Type</label>
          <select className={inputCls} value={form.type} onChange={set("type")}>
            {TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Date *</label>
          <input
            required
            type="date"
            className={inputCls}
            value={form.date}
            onChange={set("date")}
          />
        </div>
        <div>
          <label className={labelCls}>Time *</label>
          <input
            required
            type="time"
            className={inputCls}
            value={form.time}
            onChange={set("time")}
          />
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2.5 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
        >
          <Plus size={16} /> Create Appointment
        </button>
      </div>
    </form>
  );
}

/* ── Reschedule Picker ── */
function ReschedulePicker({ appointment, onPick, onClose }) {
  const [selectedDate, setSelectedDate] = useState(
    new Date(appointment.dateTime).toISOString().split("T")[0]
  );
  const slots = generateSlots(selectedDate);
  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
        Rescheduling <span className="font-semibold">{appointment.patientName}</span>'s{" "}
        {appointment.type.toLowerCase()} with {appointment.doctor}.
      </p>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Pick a date</label>
        <input
          type="date"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm w-full focus:ring-2 focus:ring-blue-500 outline-none"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Available time slots</label>
        <div className="grid grid-cols-4 gap-2 max-h-48 overflow-auto">
          {slots.map((s) => (
            <button
              key={s}
              onClick={() => onPick(s)}
              className="px-3 py-2 text-xs font-medium rounded-lg border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-gray-700"
            >
              {fmtTime(s)}
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

/* ── Calendar View ── */
function CalendarView({ appointments }) {
  const [viewDate, setViewDate] = useState(new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  const prev = () => setViewDate(new Date(year, month - 1, 1));
  const next = () => setViewDate(new Date(year, month + 1, 1));
  const monthLabel = viewDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <button onClick={prev} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronLeft size={18} />
        </button>
        <h3 className="font-bold text-gray-900">{monthLabel}</h3>
        <button onClick={next} className="p-1.5 rounded-lg hover:bg-gray-100">
          <ChevronRight size={18} />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 py-2 border-b border-gray-50">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d}>{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day, i) => {
          if (day === null)
            return <div key={`e${i}`} className="h-24 border-b border-r border-gray-50" />;
          const cellDate = new Date(year, month, day);
          const dayAppts = appointments.filter((a) => isSameDay(a.dateTime, cellDate));
          const isToday = isSameDay(cellDate, now);
          return (
            <div
              key={day}
              className={`h-24 border-b border-r border-gray-50 p-1.5 ${isToday ? "bg-indigo-50/50" : ""}`}
            >
              <span
                className={`text-xs font-semibold ${isToday ? "bg-indigo-600 text-white w-6 h-6 rounded-full flex items-center justify-center" : "text-gray-500"}`}
              >
                {day}
              </span>
              <div className="mt-1 space-y-0.5 overflow-auto max-h-14">
                {dayAppts.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    className={`text-[10px] px-1.5 py-0.5 rounded truncate font-medium ${STATUS_COLORS[a.status]}`}
                  >
                    {fmtTime(a.dateTime)} {a.patientName.split(" ")[0]}
                  </div>
                ))}
                {dayAppts.length > 3 && (
                  <div className="text-[10px] text-gray-400 pl-1">
                    +{dayAppts.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── MAIN APP ─── */
export default function CareAlert() {
  const [seed] = useState(() => buildSeedData());
  const [appointments, setAppointments] = useState(seed.appts);
  const [logs, setLogs] = useState(seed.logs);
  const [tab, setTab] = useState("dashboard");
  const [showNewAppt, setShowNewAppt] = useState(false);
  const [rescheduleAppt, setRescheduleAppt] = useState(null);
  const [search, setSearch] = useState("");
  const [detailAppt, setDetailAppt] = useState(null);

  /* auto no-show check */
  useEffect(() => {
    const timer = setInterval(() => {
      setAppointments((prev) =>
        prev.map((a) => {
          if (
            a.status === "pending" &&
            new Date(a.dateTime) < new Date() &&
            diffHours(new Date(), a.dateTime) > 0.5
          ) {
            return { ...a, status: "no-show" };
          }
          return a;
        })
      );
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  /* reminder queue simulation */
  const reminderQueue = useMemo(() => {
    const queue = [];
    appointments.forEach((a) => {
      if (a.status === "cancelled" || a.status === "no-show") return;
      const dt = new Date(a.dateTime);
      const hrs = diffHours(dt, new Date());
      if (!a.reminders["72h"] && hrs <= 72 && hrs > 24)
        queue.push({ ...a, reminderType: "72h", dueIn: `${Math.round(hrs - 24)}h` });
      if (!a.reminders["24h"] && hrs <= 24 && hrs > 2)
        queue.push({ ...a, reminderType: "24h", dueIn: `${Math.round(hrs - 2)}h` });
      if (!a.reminders["2h"] && hrs <= 2 && hrs > 0)
        queue.push({ ...a, reminderType: "2h", dueIn: `${Math.round(hrs * 60)}m` });
    });
    queue.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    return queue;
  }, [appointments]);

  const addLog = useCallback(
    (appt, type, channel) => {
      const messages = {
        "72h": `Reminder: Your ${appt.type.toLowerCase()} with ${appt.doctor} is in 3 days on ${fmtDateTime(appt.dateTime)}.`,
        "24h": `Reminder: Your appointment with ${appt.doctor} is tomorrow at ${fmtTime(appt.dateTime)}. Reply CONFIRM, RESCHEDULE, or CANCEL.`,
        "2h": `Final reminder: Your ${appt.type.toLowerCase()} with ${appt.doctor} starts in 2 hours. ${appt.department} dept. Please arrive 15 min early.`,
      };
      setLogs((prev) => [
        {
          id: uid(),
          appointmentId: appt.id,
          patient: appt.patientName,
          channel,
          type,
          sentAt: new Date().toISOString(),
          message: messages[type],
        },
        ...prev,
      ]);
    },
    []
  );

  const sendReminder = useCallback(
    (apptId, type) => {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === apptId
            ? { ...a, reminders: { ...a.reminders, [type]: true } }
            : a
        )
      );
      const appt = appointments.find((a) => a.id === apptId);
      if (appt) {
        addLog(appt, type, Math.random() > 0.5 ? "sms" : "email");
      }
    },
    [appointments, addLog]
  );

  const respondToAppt = useCallback(
    (apptId, response) => {
      if (response === "reschedule") {
        const appt = appointments.find((a) => a.id === apptId);
        setRescheduleAppt(appt);
        return;
      }
      setAppointments((prev) =>
        prev.map((a) => {
          if (a.id !== apptId) return a;
          const statusMap = {
            confirm: "confirmed",
            cancel: "cancelled",
            "no-response": "pending",
          };
          return { ...a, status: statusMap[response] || a.status };
        })
      );
      const appt = appointments.find((a) => a.id === apptId);
      if (appt && response !== "no-response") {
        setLogs((prev) => [
          {
            id: uid(),
            appointmentId: apptId,
            patient: appt.patientName,
            channel: "sms",
            type: "response",
            sentAt: new Date().toISOString(),
            message: `Patient responded: ${response.toUpperCase()}`,
          },
          ...prev,
        ]);
      }
    },
    [appointments]
  );

  const handleReschedule = useCallback(
    (newDateTime) => {
      if (!rescheduleAppt) return;
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === rescheduleAppt.id
            ? {
                ...a,
                dateTime: newDateTime,
                status: "rescheduled",
                reminders: { "72h": false, "24h": false, "2h": false },
              }
            : a
        )
      );
      setLogs((prev) => [
        {
          id: uid(),
          appointmentId: rescheduleAppt.id,
          patient: rescheduleAppt.patientName,
          channel: "email",
          type: "reschedule",
          sentAt: new Date().toISOString(),
          message: `Appointment rescheduled to ${fmtDateTime(newDateTime)}. Confirmation sent.`,
        },
        ...prev,
      ]);
      setRescheduleAppt(null);
    },
    [rescheduleAppt]
  );

  const handleNewAppt = useCallback((appt) => {
    setAppointments((prev) => [...prev, appt]);
    setShowNewAppt(false);
  }, []);

  /* stats */
  const stats = useMemo(() => {
    const total = appointments.length;
    const confirmed = appointments.filter((a) => a.status === "confirmed").length;
    const pending = appointments.filter((a) => a.status === "pending").length;
    const noShows = appointments.filter((a) => a.status === "no-show").length;
    const noShowRate = total > 0 ? ((noShows / total) * 100).toFixed(1) : 0;

    const deptMap = {};
    appointments.forEach((a) => {
      deptMap[a.department] = (deptMap[a.department] || 0) + 1;
    });
    const deptData = Object.entries(deptMap).map(([name, value]) => ({
      name: name.length > 10 ? name.slice(0, 10) + "." : name,
      value,
    }));

    const dayMap = {};
    for (let i = -3; i <= 7; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      dayMap[label] = 0;
    }
    appointments.forEach((a) => {
      const d = new Date(a.dateTime);
      const label = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
      if (dayMap[label] !== undefined) dayMap[label]++;
    });
    const volumeData = Object.entries(dayMap).map(([day, count]) => ({
      day,
      count,
    }));

    return { total, confirmed, pending, noShows, noShowRate, deptData, volumeData };
  }, [appointments]);

  const filteredAppts = useMemo(() => {
    if (!search) return [...appointments].sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    const q = search.toLowerCase();
    return appointments
      .filter(
        (a) =>
          a.patientName.toLowerCase().includes(q) ||
          a.doctor.toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q) ||
          a.status.includes(q)
      )
      .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
  }, [appointments, search]);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "appointments", label: "Appointments", icon: CalendarIcon },
    { id: "reminders", label: "Reminders", icon: Bell },
    { id: "messages", label: "Message Log", icon: MessageSquare },
    { id: "calendar", label: "Calendar", icon: CalendarIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Heart size={18} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">CareAlert</h1>
                <p className="text-[10px] text-gray-400 -mt-0.5 font-medium tracking-wide uppercase">
                  Appointment Automation
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  placeholder="Search patients, doctors..."
                  className="pl-9 pr-4 py-2 text-sm rounded-lg border border-gray-200 w-64 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <button
                onClick={() => setShowNewAppt(true)}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
              >
                <Plus size={16} /> New Appointment
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Nav tabs */}
      <nav className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    active
                      ? "border-indigo-600 text-indigo-600"
                      : "border-transparent text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                  {item.id === "reminders" && reminderQueue.length > 0 && (
                    <span className="ml-1 bg-amber-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {reminderQueue.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* ── Dashboard ── */}
        {tab === "dashboard" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={CalendarIcon}
                label="Total Appointments"
                value={stats.total}
                sub="All time"
                color="bg-indigo-500"
              />
              <StatCard
                icon={CheckCircle}
                label="Confirmed"
                value={stats.confirmed}
                sub={`${((stats.confirmed / Math.max(stats.total, 1)) * 100).toFixed(0)}% rate`}
                color="bg-emerald-500"
              />
              <StatCard
                icon={Clock}
                label="Pending"
                value={stats.pending}
                sub="Awaiting response"
                color="bg-amber-500"
              />
              <StatCard
                icon={AlertTriangle}
                label="No-Show Rate"
                value={`${stats.noShowRate}%`}
                sub={`${stats.noShows} no-shows`}
                color="bg-red-500"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* volume chart */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Activity size={18} className="text-indigo-500" />
                  Appointment Volume
                </h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={stats.volumeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                        fontSize: "12px",
                      }}
                    />
                    <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* dept breakdown */}
              <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Building2 size={18} className="text-indigo-500" />
                  By Department
                </h3>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={stats.deptData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                    >
                      {stats.deptData.map((_, i) => (
                        <Cell
                          key={i}
                          fill={DEPT_COLORS[i % DEPT_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: "8px",
                        border: "1px solid #e5e7eb",
                        fontSize: "12px",
                      }}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: "11px" }}
                      iconType="circle"
                      iconSize={8}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* upcoming list */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <List size={18} className="text-indigo-500" />
                  Upcoming Appointments
                </h3>
              </div>
              <div className="divide-y divide-gray-50">
                {filteredAppts
                  .filter((a) => new Date(a.dateTime) >= new Date() && a.status !== "cancelled")
                  .slice(0, 8)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => setDetailAppt(a)}
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-1 h-10 rounded-full ${STATUS_DOT[a.status]}`}
                        />
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {a.patientName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {a.doctor} &middot; {a.department}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-800">
                            {fmtDate(a.dateTime)}
                          </p>
                          <p className="text-xs text-gray-400">{fmtTime(a.dateTime)}</p>
                        </div>
                        <Badge status={a.status} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Appointments ── */}
        {tab === "appointments" && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900">All Appointments ({filteredAppts.length})</h3>
              <div className="flex gap-2">
                {["all", "confirmed", "pending", "no-show", "rescheduled", "cancelled"].map(
                  (f) => (
                    <button
                      key={f}
                      onClick={() => setSearch(f === "all" ? "" : f)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        (f === "all" && !search) || search === f
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      {f.charAt(0).toUpperCase() + f.slice(1).replace("-", " ")}
                    </button>
                  )
                )}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <th className="px-5 py-3">Patient</th>
                    <th className="px-5 py-3">Doctor / Dept</th>
                    <th className="px-5 py-3">Date & Time</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Reminders</th>
                    <th className="px-5 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredAppts.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3">
                        <p className="text-sm font-semibold text-gray-900">{a.patientName}</p>
                        <p className="text-xs text-gray-400">{a.email}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-sm text-gray-800">{a.doctor}</p>
                        <p className="text-xs text-gray-400">{a.department}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-sm text-gray-800">{fmtDate(a.dateTime)}</p>
                        <p className="text-xs text-gray-400">{fmtTime(a.dateTime)}</p>
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-sm text-gray-700">{a.type}</span>
                      </td>
                      <td className="px-5 py-3">
                        <Badge status={a.status} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1">
                          {["72h", "24h", "2h"].map((r) => (
                            <span
                              key={r}
                              className={`w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold ${
                                a.reminders[r]
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-gray-100 text-gray-400"
                              }`}
                              title={`${r} reminder ${a.reminders[r] ? "sent" : "not sent"}`}
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-1">
                          <button
                            onClick={() => respondToAppt(a.id, "confirm")}
                            className="p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600 transition-colors"
                            title="Confirm"
                          >
                            <CheckCircle size={16} />
                          </button>
                          <button
                            onClick={() => respondToAppt(a.id, "reschedule")}
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors"
                            title="Reschedule"
                          >
                            <RefreshCw size={16} />
                          </button>
                          <button
                            onClick={() => respondToAppt(a.id, "cancel")}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"
                            title="Cancel"
                          >
                            <XCircle size={16} />
                          </button>
                          <button
                            onClick={() => setDetailAppt(a)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
                            title="Details"
                          >
                            <Eye size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Reminders ── */}
        {tab === "reminders" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <Bell size={18} className="text-amber-500" />
                  Reminder Queue ({reminderQueue.length} pending)
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Click "Send" to simulate sending the reminder via SMS or email.
                </p>
              </div>
              {reminderQueue.length === 0 ? (
                <div className="px-5 py-12 text-center text-gray-400">
                  <Bell size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">All reminders are up to date</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {reminderQueue.map((r) => (
                    <div
                      key={`${r.id}-${r.reminderType}`}
                      className="px-5 py-3.5 flex items-center justify-between hover:bg-amber-50/30 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                          <Clock size={18} className="text-amber-600" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {r.patientName}{" "}
                            <span className="font-normal text-gray-400">
                              — {r.reminderType} reminder
                            </span>
                          </p>
                          <p className="text-xs text-gray-500">
                            {r.doctor} &middot; {fmtDateTime(r.dateTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-amber-600 font-semibold bg-amber-50 px-2 py-1 rounded">
                          Due in {r.dueIn}
                        </span>
                        <button
                          onClick={() => sendReminder(r.id, r.reminderType)}
                          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          <Send size={13} /> Send
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Patient Response Simulator */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900 flex items-center gap-2">
                  <MessageSquare size={18} className="text-blue-500" />
                  Patient Response Simulator
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Simulate how patients respond to reminders.
                </p>
              </div>
              <div className="divide-y divide-gray-50">
                {appointments
                  .filter((a) => a.status === "pending" || a.status === "rescheduled")
                  .slice(0, 6)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="px-5 py-3.5 flex items-center justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {a.patientName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {a.doctor} &middot; {fmtDateTime(a.dateTime)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => respondToAppt(a.id, "confirm")}
                          className="px-3 py-1.5 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => respondToAppt(a.id, "reschedule")}
                          className="px-3 py-1.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          Reschedule
                        </button>
                        <button
                          onClick={() => respondToAppt(a.id, "cancel")}
                          className="px-3 py-1.5 text-xs font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => respondToAppt(a.id, "no-response")}
                          className="px-3 py-1.5 text-xs font-medium bg-gray-100 text-gray-500 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          No Response
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Messages ── */}
        {tab === "messages" && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <MessageSquare size={18} className="text-indigo-500" />
                Message Log ({logs.length} messages)
              </h3>
            </div>
            <div className="divide-y divide-gray-50 max-h-[70vh] overflow-auto">
              {logs.map((l) => (
                <div key={l.id} className="px-5 py-3.5 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        l.channel === "sms"
                          ? "bg-green-100"
                          : l.type === "response"
                          ? "bg-purple-100"
                          : "bg-blue-100"
                      }`}
                    >
                      {l.channel === "sms" ? (
                        <Phone size={16} className="text-green-600" />
                      ) : l.type === "response" ? (
                        <MessageSquare size={16} className="text-purple-600" />
                      ) : (
                        <Mail size={16} className="text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-semibold text-gray-900">
                          {l.patient}
                        </span>
                        <span
                          className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            l.channel === "sms"
                              ? "bg-green-100 text-green-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {l.channel}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium uppercase bg-gray-50 px-1.5 py-0.5 rounded">
                          {l.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 leading-relaxed">{l.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{fmtDateTime(l.sentAt)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Calendar ── */}
        {tab === "calendar" && <CalendarView appointments={appointments} />}
      </main>

      {/* ── Modals ── */}
      <Modal
        open={showNewAppt}
        onClose={() => setShowNewAppt(false)}
        title="New Appointment"
        wide
      >
        <AppointmentForm
          onSubmit={handleNewAppt}
          onClose={() => setShowNewAppt(false)}
        />
      </Modal>

      <Modal
        open={!!rescheduleAppt}
        onClose={() => setRescheduleAppt(null)}
        title="Reschedule Appointment"
        wide
      >
        {rescheduleAppt && (
          <ReschedulePicker
            appointment={rescheduleAppt}
            onPick={handleReschedule}
            onClose={() => setRescheduleAppt(null)}
          />
        )}
      </Modal>

      <Modal
        open={!!detailAppt}
        onClose={() => setDetailAppt(null)}
        title="Appointment Details"
      >
        {detailAppt && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                <Users size={22} className="text-indigo-600" />
              </div>
              <div>
                <p className="text-lg font-bold text-gray-900">{detailAppt.patientName}</p>
                <Badge status={detailAppt.status} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Phone</p>
                <p className="text-gray-800">{detailAppt.phone || "—"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Email</p>
                <p className="text-gray-800">{detailAppt.email || "—"}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Doctor</p>
                <p className="text-gray-800">{detailAppt.doctor}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Department</p>
                <p className="text-gray-800">{detailAppt.department}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Date & Time</p>
                <p className="text-gray-800">{fmtDateTime(detailAppt.dateTime)}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs font-medium mb-0.5">Type</p>
                <p className="text-gray-800">{detailAppt.type}</p>
              </div>
            </div>
            <div>
              <p className="text-gray-400 text-xs font-medium mb-2">Reminders Sent</p>
              <div className="flex gap-2">
                {["72h", "24h", "2h"].map((r) => (
                  <span
                    key={r}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                      detailAppt.reminders[r]
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {r} {detailAppt.reminders[r] ? "Sent" : "Not sent"}
                  </span>
                ))}
              </div>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <p className="text-gray-400 text-xs font-medium mb-2">Patient Response</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    respondToAppt(detailAppt.id, "confirm");
                    setDetailAppt((p) => (p ? { ...p, status: "confirmed" } : null));
                  }}
                  className="px-3 py-2 text-xs font-medium bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
                >
                  Confirm
                </button>
                <button
                  onClick={() => {
                    respondToAppt(detailAppt.id, "reschedule");
                    setDetailAppt(null);
                  }}
                  className="px-3 py-2 text-xs font-medium bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                >
                  Reschedule
                </button>
                <button
                  onClick={() => {
                    respondToAppt(detailAppt.id, "cancel");
                    setDetailAppt((p) => (p ? { ...p, status: "cancelled" } : null));
                  }}
                  className="px-3 py-2 text-xs font-medium bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
