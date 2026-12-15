// Bruglat Core Engine — NL / BE / DE 2027 Official Public Holidays, Bridge-Days (Brugdagen/Brückentage) & RFC-5545 iCal Generator

export const HOLIDAYS_2027 = {
  NL: [
    { date: '2027-01-01', name: 'Nieuwjaarsdag' },
    { date: '2027-03-28', name: 'Eerste Paasdag' },
    { date: '2027-03-29', name: 'Tweede Paasdag' },
    { date: '2027-04-27', name: 'Koningsdag' },
    { date: '2027-05-05', name: 'Bevrijdingsdag' },
    { date: '2027-05-06', name: 'Hemelvaartsdag' },
    { date: '2027-05-16', name: 'Eerste Pinksterdag' },
    { date: '2027-05-17', name: 'Tweede Pinksterdag' },
    { date: '2027-12-25', name: 'Eerste Kerstdag' },
    { date: '2027-12-26', name: 'Tweede Kerstdag' }
  ],
  DE: [
    { date: '2027-01-01', name: 'Neujahrstag' },
    { date: '2027-03-26', name: 'Karfreitag' },
    { date: '2027-03-29', name: 'Ostermontag' },
    { date: '2027-05-01', name: 'Tag der Arbeit' },
    { date: '2027-05-06', name: 'Christi Himmelfahrt' },
    { date: '2027-05-17', name: 'Pfingstmontag' },
    { date: '2027-10-03', name: 'Tag der Deutschen Einheit' },
    { date: '2027-12-25', name: '1. Weihnachtstag' },
    { date: '2027-12-26', name: '2. Weihnachtstag' }
  ],
  BE: [
    { date: '2027-01-01', name: 'Nieuwjaar / Jour de l\'An' },
    { date: '2027-03-29', name: 'Paasmaandag' },
    { date: '2027-05-01', name: 'Dag van de Arbeid' },
    { date: '2027-05-06', name: 'O.L.H. Hemelvaart' },
    { date: '2027-05-17', name: 'Pinkstermaandag' },
    { date: '2027-07-21', name: 'Nationale Feestdag' },
    { date: '2027-08-15', name: 'O.L.V. Hemelvaart' },
    { date: '2027-11-01', name: 'Allerheiligen' },
    { date: '2027-11-11', name: 'Wapenstilstand' },
    { date: '2027-12-25', name: 'Kerstmis' }
  ]
};

export function findBridgeDays(country = 'NL') {
  const list = HOLIDAYS_2027[country] || HOLIDAYS_2027.NL;
  const bridges = [];
  for (const h of list) {
    const dt = new Date(`${h.date}T00:00:00Z`);
    const dow = dt.getUTCDay(); // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
    if (dow === 4) { // Thursday holiday -> take Friday off = 4-day weekend!
      const fri = new Date(dt.getTime() + 86400000).toISOString().slice(0, 10);
      bridges.push({ holiday: h.name, holidayDate: h.date, takeOffDate: fri, leaveDays: 1, totalDaysOff: 4, ratio: '4×' });
    } else if (dow === 2) { // Tuesday holiday -> take Monday off = 4-day weekend!
      const mon = new Date(dt.getTime() - 86400000).toISOString().slice(0, 10);
      bridges.push({ holiday: h.name, holidayDate: h.date, takeOffDate: mon, leaveDays: 1, totalDaysOff: 4, ratio: '4×' });
    }
  }
  return bridges;
}

export function buildIcal(country = 'NL') {
  const list = HOLIDAYS_2027[country] || HOLIDAYS_2027.NL;
  const events = list.map((h, i) => {
    const d = h.date.replace(/-/g, '');
    return `BEGIN:VEVENT\r\nUID:bruglat-2027-${country}-${i}@bruglat.app\r\nDTSTART;VALUE=DATE:${d}\r\nSUMMARY:${h.name} (${country})\r\nEND:VEVENT`;
  }).join('\r\n');
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Bruglat//EU Holidays 2027//EN\r\n${events}\r\nEND:VCALENDAR\r\n`;
}
