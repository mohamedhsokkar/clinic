import { useEffect, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import arLocale from "@fullcalendar/core/locales/ar";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useNavigate } from "react-router-dom";

import { getPatients } from "../../api/patientApi";
import AddVisitModal from "../visits/components/AddVisitModal";

import { getVisits, updateVisitSchedule } from "../../api/visitApi";
import { useLanguage } from "../../context/LanguageContext";

const DEFAULT_VISIT_DURATION_MINUTES = 15;

const addMinutes = (date, minutes) => {
    return new Date(date.getTime() + minutes * 60 * 1000);
};

const getEventDurationMinutes = (event) => {
    if (!event.start || !event.end) return DEFAULT_VISIT_DURATION_MINUTES;

    return Math.max(
        DEFAULT_VISIT_DURATION_MINUTES,
        Math.round((event.end.getTime() - event.start.getTime()) / 60000)
    );
};

const BookingPage = () => {
    const { language, isRTL, t } = useLanguage();
    const [events, setEvents] = useState([]);
    const [error, setError] = useState("");
    const [patients, setPatients] = useState([]);
    const [isAddVisitOpen, setIsAddVisitOpen] = useState(false);
    const [selectedDate, setSelectedDate] = useState("");
    
    const navigate = useNavigate();

    const loadData = async () => {
        try {
            setError("");
            const [visits, patientsData] = await Promise.all([
                getVisits(),
                getPatients(),
            ]);

            const calendarEvents = (Array.isArray(visits) ? visits : []).map((visit) => ({
                id: visit._id,
                title: `${visit.patientId?.name || t("booking.fallbackPatient")} - ${visit.visitType}`,
                start: visit.visitDate,
                end: addMinutes(
                    new Date(visit.visitDate),
                    Number(visit.durationMinutes || DEFAULT_VISIT_DURATION_MINUTES)
                ).toISOString(),
                editable: ["booked", "paid"].includes(visit.status),
                durationEditable: ["booked", "paid"].includes(visit.status),
                extendedProps: { visit },
            }));

            setEvents(calendarEvents);
            setPatients(Array.isArray(patientsData) ? patientsData : []);
        } catch (err) {
            setError(err.response?.data?.message || t("booking.failedLoad"));
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleDateClick = (info) => {
        const localDate = info.dateStr.slice(0, 16);

        setSelectedDate(localDate);
        setIsAddVisitOpen(true);
    };

    const handleEventClick = (info) => {
        navigate(`/visits/${info.event.id}`);
    };

    const persistEventSchedule = async (info) => {
        try {
            await updateVisitSchedule(info.event.id, {
                visitDate: info.event.start.toISOString(),
                durationMinutes: getEventDurationMinutes(info.event),
            });

            await loadData();
        } catch (err) {
            info.revert();
            setError(err.response?.data?.message || t("booking.failedUpdate"));
        }
    };

    return (
        <div>
            <h1>{t("common.booking")}</h1>
            <p style={styles.subtitle}>{t("booking.subtitle")}</p>

            {error && <p style={styles.error}>{error}</p>}

            <div style={styles.card} className="table-scroll">
                <FullCalendar
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    locale={language === "ar" ? arLocale : "en"}
                    direction={isRTL ? "rtl" : "ltr"}
                    initialView="timeGridWeek"
                    headerToolbar={{
                        left: "prev,next today",
                        center: "title",
                        right: "dayGridMonth,timeGridWeek,timeGridDay",
                    }}
                    events={events}
                    dateClick={handleDateClick}
                    eventClick={handleEventClick}
                    eventDrop={persistEventSchedule}
                    eventResize={persistEventSchedule}
                    editable={true}
                    eventStartEditable={true}
                    eventDurationEditable={true}
                    allDaySlot={false}
                    selectable={true}
                    nowIndicator={true}
                    height="auto"
                    slotMinTime="12:00:00"
                    slotMaxTime="24:00:00"
                    slotDuration="00:15:00"
                />
            </div>
            <AddVisitModal
                isOpen={isAddVisitOpen}
                onClose={() => setIsAddVisitOpen(false)}
                patients={patients}
                initialVisitDate={selectedDate}
                onVisitCreated={loadData}
            />
        </div>
    );
};

const styles = {
    subtitle: {
        color: "var(--text-muted)",
    },
    card: {
        background: "var(--surface)",
        padding: "20px",
        borderRadius: "8px",
        marginTop: "20px",
        border: "1px solid var(--border)",
        boxShadow: "none",
    },
    error: {
        color: "#b91c1c",
    },
};

export default BookingPage;
