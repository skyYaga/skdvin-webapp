/**
 * Default backend payloads for the mocked e2e suite. Dates are relative to
 * today so the tests never go stale.
 */
import { DateTime } from "luxon";

export const ZONE = "Europe/Berlin";

export const today = () => DateTime.now().setZone(ZONE).startOf("day");
export const isoDate = (dt) => dt.toISODate();

/** A future day with free slots, for the public booking flow. */
export const bookingDay = () => today().plus({ days: 10 });

/** A jumpday in the current month (today), for the admin views. */
export const adminJumpday = () => today();

/** Another day in the current month that has no jumpday yet. */
export const freeDayInCurrentMonth = () => {
  const t = today();
  return t.day < 15 ? t.plus({ days: 3 }) : t.minus({ days: 3 });
};

export const commonSettings = (overrides = {}) => ({
  dropzone: {
    name: "E2E Dropzone",
    email: "info@e2e.example",
    mobile: "0123 456789",
    priceListUrl: "https://e2e.example/prices",
    transportationAgreementUrl: "https://e2e.example/agreement.pdf",
  },
  picAndVidEnabled: false,
  selfAssignmentMode: "READONLY",
  faq: [
    { id: 1, question: "Wie lange dauert ein Tandemsprung?", answer: "Etwa drei Stunden inklusive Einweisung." },
    { id: 2, question: "Gibt es ein Mindestalter?", answer: "Ja, 14 Jahre." },
  ],
  ...overrides,
});

export const adminSettings = () => ({
  id: 1,
  adminSettings: {
    tandemsFrom: "10:00",
    tandemsTo: "13:00",
    interval: "1:00",
    tandemCount: 4,
    picOrVidCount: 2,
    picAndVidCount: 0,
    handcamCount: 1,
  },
});

/** Slots as returned by GET /appointment/slots. */
export const slots = (day = bookingDay()) => [
  { date: isoDate(day), times: ["10:00", "11:30"] },
];

export const slot = (time, overrides = {}) => ({
  time,
  tandemTotal: 4,
  tandemBooked: 0,
  tandemAvailable: 4,
  picOrVidTotal: 2,
  picOrVidBooked: 0,
  picOrVidAvailable: 2,
  picAndVidTotal: 0,
  picAndVidBooked: 0,
  picAndVidAvailable: 0,
  handcamTotal: 1,
  handcamBooked: 0,
  handcamAvailable: 1,
  appointments: [],
  ...overrides,
});

export const jumpday = (day = adminJumpday(), overrides = {}) => ({
  date: isoDate(day),
  jumping: true,
  freeTimes: false,
  slots: [slot("10:00"), slot("11:30")],
  tandemmaster: [],
  videoflyer: [],
  ...overrides,
});

let nextId = 100;

export const appointment = (overrides = {}) => {
  const day = overrides.day || adminJumpday();
  const time = overrides.time || "10:00";
  const { day: _d, time: _t, ...rest } = overrides;
  return {
    appointmentId: nextId++,
    date: DateTime.fromISO(`${isoDate(day)}T${time}`, { zone: ZONE }).toISO(),
    tandem: 1,
    picOrVid: 1,
    picAndVid: 0,
    handcam: 0,
    note: "",
    state: "CONFIRMED",
    customer: {
      firstName: "Erika",
      lastName: "Mustermann",
      email: "erika@e2e.example",
      tel: "0170 1234567",
      zip: "12345",
      city: "Berlin",
      jumpers: [
        { firstName: "Erika", lastName: "Mustermann", dateOfBirth: "1990-05-15", voucher: false },
      ],
    },
    ...rest,
  };
};
