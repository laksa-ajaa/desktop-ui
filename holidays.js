'use strict';

// Transcribed from the attachments to the signed joint ministerial decrees.
const holidaySources = {
  2026: 'https://www.kemenkopmk.go.id/pemerintah-tetapkan-17-hari-libur-nasional-dan-8-hari-cuti-bersama-tahun-2026',
  2027: 'https://kemenkopmk.go.id/surat-keputusan-bersama-menteri-agama-menteri-ketenagakerjaan-dan-menteri-pan-rb-tentang-hari-libur',
};

const indonesiaHolidays = Object.fromEntries([
  [2026, 'libur', {
    '01-01': "New Year's Day", '01-16': "Isra and Mi’raj", '02-17': "Lunar New Year",
    '03-19': "Nyepi (Balinese Day of Silence)", '03-21': "Eid al-Fitr", '03-22': "Eid al-Fitr",
    '04-03': "Good Friday", '04-05': "Easter Sunday", '05-01': "International Workers’ Day",
    '05-14': "Ascension Day", '05-27': "Eid al-Adha", '05-31': "Vesak",
    '06-01': "Pancasila Day", '06-16': "Islamic New Year", '08-17': "Independence Day",
    '08-25': "Prophet Muhammad’s Birthday", '12-25': "Christmas",
  }],
  [2026, 'cuti', {
    '02-16': "Lunar New Year", '03-18': "Nyepi (Balinese Day of Silence)", '03-20': "Eid al-Fitr",
    '03-23': "Eid al-Fitr", '03-24': "Eid al-Fitr", '05-15': "Ascension Day",
    '05-28': "Eid al-Adha", '12-24': "Christmas",
  }],
  [2027, 'libur', {
    '01-01': "New Year's Day", '01-05': "Isra and Mi’raj", '02-06': "Lunar New Year",
    '03-08': "Nyepi (Balinese Day of Silence)", '03-10': "Eid al-Fitr", '03-11': "Eid al-Fitr",
    '03-26': "Good Friday", '03-28': "Easter Sunday", '05-01': "International Workers’ Day",
    '05-06': "Ascension Day", '05-17': "Eid al-Adha", '05-20': "Vesak",
    '06-01': "Pancasila Day", '06-06': "Islamic New Year", '08-15': "Prophet Muhammad’s Birthday",
    '08-17': "Independence Day", '12-25': "Christmas", '12-26': "Isra and Mi’raj",
  }],
  [2027, 'cuti', {
    '02-05': "Lunar New Year", '03-09': "Eid al-Fitr", '03-12': "Eid al-Fitr",
    '03-15': "Eid al-Fitr", '03-25': "Good Friday", '05-18': "Eid al-Adha",
    '05-19': "Vesak", '12-24': "Christmas",
  }],
].flatMap(([year, type, dates]) => Object.entries(dates).map(([day, name]) => [`${year}-${day}`, { type, name }])));
