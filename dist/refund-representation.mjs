import {calendarMonthsAfter,parseCalendarDate} from './service-calendar.mjs';

export function refundRepresentationReference({signed,registered,cancelled='',fileChanged='',verified}={}){
 if(verified!==true||![signed,registered].every(parseCalendarDate))throw new RangeError('Verify the signed and registered dates for the primary refund representation.');
 const start=signed>registered?signed:registered;
 const anniversary=calendarMonthsAfter(start,24);
 if(!anniversary)throw new RangeError('Enter dates within the supported calendar range.');
 const events=[['cancellation',cancelled],['file-type change',fileChanged]].filter(([,date])=>date);
 if(events.some(([,date])=>!parseCalendarDate(date)||date<start))throw new RangeError('Check the cancellation and file-change dates against the start date.');
 const reference=events.map(([,date])=>date).concat(anniversary).sort()[0];
 return {start,anniversary,reference,events:events.filter(([,date])=>date===reference).map(([label])=>label)};
}
