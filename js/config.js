// Shared by the page and the build. Timestamps must include a UTC offset.
export function normalizeEvents(config) {
  const {events, coverEvent, timezone} = config;
  if (!Array.isArray(events) || !events.length) throw Error('No wedding events');
  if (!timezone) throw Error('Missing timezone');
  new Intl.DateTimeFormat('en', {timeZone: timezone});

  const ids = new Set();
  for (const event of events) {
    const {id, start, end, lat, lng} = event;
    if (typeof id !== 'string' || !/^[\w-]+$/.test(id) || ids.has(id)) {
      throw Error('Invalid or duplicate event ID: ' + id);
    }
    ids.add(id);
    if (event.googleMaps) {
      const pin = new URL(event.googleMaps);
      const coordinates = pin.pathname.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/);
      if (pin.origin !== 'https://www.google.com' || !pin.pathname.startsWith('/maps/') ||
          (coordinates && (+coordinates[1] !== lat || +coordinates[2] !== lng))) {
        throw Error('Invalid or inconsistent Google Maps link for ' + id);
      }
    }
    if (![start, end].every(x => /(Z|[+-]\d\d:\d\d)$/.test(x)) ||
        !(Date.parse(end) > Date.parse(start))) {
      throw Error('Invalid times for ' + id);
    }
    if (!Number.isFinite(lat) || Math.abs(lat) > 90 ||
        !Number.isFinite(lng) || Math.abs(lng) > 180) {
      throw Error('Invalid coordinates for ' + id);
    }
  }
  events.sort((a,b) => Date.parse(a.start) - Date.parse(b.start));
  if (!coverEvent) return events[0];
  if (!ids.has(coverEvent)) throw Error('Unknown coverEvent: ' + coverEvent);
  return events.find(event => event.id === coverEvent);
}
