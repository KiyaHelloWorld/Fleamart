import { toManilaDate } from "./format";
import type { EventType, FleaEvent, SlotStatus } from "./types";

// Made-up bazaars for demo mode. Dates are counted from today, so the demo never goes stale.
export const isDemo = () => process.env.DEMO_MODE === "true";

type Sample = {
  name: string; organizer: string; type: EventType; city: string; venue: string;
  day: number; days?: number; hours: [string, string]; fee: [number | null, number | null];
  applyBy: number | null; slots?: SlotStatus; needs: string[];
};

const SAMPLES: Sample[] = [
  { name: "Kanto Collective Market", organizer: "Kanto Collective", type: "mixed", city: "Quezon City", venue: "Sample Covered Court", day: -1, days: 3, hours: ["10:00", "21:00"], fee: [1500, 2500], applyBy: -5, slots: "closed", needs: ["DTI permit", "Valid ID"] },
  { name: "Ukay Finds Flea", organizer: "Second Rack PH", type: "thrift", city: "Pasig", venue: "Riverside Parking Lot", day: 2, hours: ["08:00", "17:00"], fee: [500, null], applyBy: 1, slots: "almost_full", needs: ["Own clothing rack", "Valid ID"] },
  { name: "Merienda Night Market", organizer: "Merienda Club", type: "food", city: "Marikina", venue: "Riverbanks Open Grounds", day: 3, days: 2, hours: ["16:00", "23:00"], fee: [1800, 2800], applyBy: 2, needs: ["Sanitary permit", "Health card", "Own fire extinguisher"] },
  { name: "Handmade Here", organizer: "Gawang Kamay Guild", type: "crafts", city: "Makati", venue: "Sample Park Pavilion", day: 5, hours: ["10:00", "20:00"], fee: [1200, null], applyBy: 3, needs: ["Handmade items only", "Photos of your products"] },
  { name: "Tita Finds Bazaar", organizer: "Tita Finds", type: "mixed", city: "Parañaque", venue: "Village Clubhouse", day: 7, days: 2, hours: ["09:00", "19:00"], fee: [800, 1500], applyBy: 4, slots: "almost_full", needs: ["DTI permit"] },
  { name: "Vinyl and Vintage Swap", organizer: "Lumang Tugtugin", type: "thrift", city: "Manila", venue: "Old Warehouse Hall", day: 9, hours: ["11:00", "20:00"], fee: [700, 1000], applyBy: 6, needs: ["Pre-loved items only"] },
  { name: "Lutong Bahay Fair", organizer: "Home Cooks Manila", type: "food", city: "San Juan", venue: "Barangay Hall Grounds", day: 10, hours: ["09:00", "18:00"], fee: [1000, 1600], applyBy: 7, needs: ["Sanitary permit", "Food samples for tasting"] },
  { name: "Campus Makers Pop-up", organizer: "Student Makers Network", type: "crafts", city: "Quezon City", venue: "Sample University Lobby", day: 12, days: 3, hours: ["09:00", "17:00"], fee: [300, 600], applyBy: 8, needs: ["Student or alumni ID"] },
  { name: "Payday Market", organizer: "Payday Markets", type: "mixed", city: "Taguig", venue: "Office Tower Atrium", day: 14, days: 3, hours: ["10:00", "21:00"], fee: [3500, 5000], applyBy: 9, needs: ["DTI or SEC registration", "Official receipts"] },
  { name: "Tiangge sa Tabing Dagat", organizer: "Baywalk Vendors Group", type: "mixed", city: "Pasay", venue: "Bayside Open Lot", day: 16, days: 2, hours: ["15:00", "23:00"], fee: [900, 1400], applyBy: 12, needs: ["Own tent and lights"] },
  { name: "Free Table Flea", organizer: "Barangay Youth Council", type: "thrift", city: "Las Piñas", venue: "Community Plaza", day: 17, hours: ["07:00", "15:00"], fee: [0, null], applyBy: 14, slots: "almost_full", needs: ["Bring your own table"] },
  { name: "Gift Giving Market", organizer: "Paper Hearts PH", type: "seasonal_event", city: "Mandaluyong", venue: "Mall Activity Center", day: 20, days: 5, hours: ["10:00", "21:00"], fee: [4000, 6500], applyBy: 13, needs: ["DTI permit", "Product photos", "Card payments accepted"] },
  { name: "Plant and Pot Fair", organizer: "Halamanan Friends", type: "crafts", city: "Muntinlupa", venue: "Garden Center Lawn", day: 22, days: 2, hours: ["08:00", "18:00"], fee: [1000, 1800], applyBy: 16, needs: ["Plants, pots or garden items only"] },
  { name: "Street Food Social", organizer: "Kalye Eats", type: "food", city: "Caloocan", venue: "City Side Street", day: 24, hours: ["16:00", "23:30"], fee: [1500, null], applyBy: 18, needs: ["Sanitary permit", "Health card"] },
  { name: "Town Fiesta Bazaar", organizer: "Fiesta Committee", type: "seasonal_event", city: "Malabon", venue: "Town Plaza", day: 27, days: 3, hours: ["09:00", "22:00"], fee: [600, 1200], applyBy: 21, needs: ["Valid ID", "Barangay clearance"] },
  { name: "Baby and Kids Preloved Sale", organizer: "Nanay Swap Circle", type: "thrift", city: "Valenzuela", venue: "Sample Gym", day: 30, hours: ["09:00", "16:00"], fee: [400, 700], applyBy: 25, needs: ["Clean, working items only"] },
  { name: "Rooftop Season Opener", organizer: "Payday Markets", type: "seasonal_event", city: "Taguig", venue: "Rooftop Garden", day: 41, days: 2, hours: ["13:00", "22:00"], fee: [2500, 3800], applyBy: 33, needs: ["DTI permit", "Product photos"] },
  { name: "Art Lane Market", organizer: "Gawang Kamay Guild", type: "crafts", city: "Manila", venue: "Heritage Street", day: 48, days: 2, hours: ["10:00", "19:00"], fee: [null, null], applyBy: null, needs: [] },
];

const DAY = 24 * 60 * 60 * 1000;
const clock = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`;
};

export function demoEvents(now: Date): FleaEvent[] {
  const today = toManilaDate(now);
  const at = (day: number, time: string) => new Date(Date.parse(`${today}T${time}:00+08:00`) + day * DAY);

  return SAMPLES.map((s) => {
    const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const days = s.days ?? 1;
    return {
      id: `demo-${slug}`, slug, name: s.name, organizer: s.organizer, type: s.type,
      region: "Metro Manila", city: s.city, venue: s.venue,
      startAt: at(s.day, s.hours[0]),
      endAt: at(s.day + days - 1, s.hours[1]),
      dailyHours: days > 1 ? `${clock(s.hours[0])} to ${clock(s.hours[1])} each day` : null,
      feeMin: s.fee[0], feeMax: s.fee[1],
      applyDeadline: s.applyBy === null ? null : at(s.applyBy, "23:59"),
      slotStatus: s.slots ?? "open", requirements: s.needs,
      applyUrl: null, socialUrl: null, imageUrls: [], status: "approved",
    };
  });
}
