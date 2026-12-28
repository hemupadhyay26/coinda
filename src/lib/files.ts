import type { Data } from './box';
import { dayNo, today, ymd } from './dates';

type Given = 'shared' | 'saved' | false;

/** Shares the file on a phone, or downloads it. Returns false if the person cancelled. */
async function giveFile(name: string, type: string, content: BlobPart, share = true): Promise<Given> {
  const file = new File([content], name, { type });
  if (share && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  return 'saved';
}

export const giveBackup = (data: Data) => giveFile(`coinda-${today()}.json`, 'application/json', JSON.stringify(data));

export const givePicture = (picture: Blob, share: boolean) => giveFile('coinda-box-full.png', 'image/png', picture, share);

/** A calendar file with a daily reminder until day 100. time is "HH:MM". */
export function reminderFile(time: string, start: string | null, now = new Date()): string {
  const left = start ? Math.max(1, 101 - dayNo(start, ymd(now))) : 100;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Coinda//EN', 'BEGIN:VEVENT', `UID:coinda-${now.getTime()}@reminder`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${ymd(now).replace(/-/g, '')}T${time.replace(':', '')}00`,
    'DURATION:PT5M', `RRULE:FREQ=DAILY;COUNT=${left}`, 'SUMMARY:Put money in my Coinda box',
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Put money in my Coinda box', 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
export const giveReminder = (time: string, start: string | null) => giveFile('coinda-reminder.ics', 'text/calendar', reminderFile(time, start));
