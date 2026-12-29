
export const bus205Stops = [
  {
    id: 1,
    name: "Maruti Nagar Chouraha",
    lat: 22.754949490423275,
    lng: 75.87403354940183,
  },
  {
    id: 2,
    name: "Sanger Square (Clerk Colony)",
    lat: 22.74982931629635,
    lng: 75.87423341988907,
  },
  {
    id: 3,
    name: "ITI Chouraha",
    lat: 22.752350246821475,
    lng: 75.86957655005438,
  },
  {
    id: 4,
    name: "Gori Nagar Main Road",
    lat: 22.75450141527707,
    lng: 75.86983779505591,
  },
  {
    id: 5,
    name: "Devnarayan",
    lat: 22.758748605238775,
    lng: 75.87015547879639,
  },
  {
    id: 6,
    name: "Sawariya Sweets",
    lat: 22.762439192639057,
    lng: 75.87047120794284,
  },
  {
    id: 7,
    name: "MR 10 Chouraha",
    lat: 22.764423458007844,
    lng: 75.8711542992269,
  },
  {
    id: 8,
    name: "Heera Nagar Chouraha",
    lat: 22.75957577411782,
    lng: 75.87569372681712,
  },
  {
    id: 9,
    name: "Bapat Chouraha",
    lat: 22.754531711772437,
    lng: 75.8800848536786,
  },
  {
    id: 10,
    name: "Vijay Nagar",
    lat: 22.751369338395104,
    lng: 75.89422044013533,
  },
  {
    id: 11,
    name: "Hotel Radisson",
    lat: 22.749554439362058,
    lng: 75.90310127582066,
  },
];

// College / Acropolis route waypoints
// These are not passenger stops.
export const bus205CollegeWaypoints = [
  {
    id: 12,
    name: "BOI Bank",
    lat: 22.745130779171003,
    lng: 75.92904747170539,
  },
  {
    id: 13,
    name: "Road Waypoint",
    lat: 22.749913546977147,
    lng: 75.93039582912876,
  },
  {
    id: 14,
    name: "Acropolis Bypass Route",
    lat: 22.81781301337053,
    lng: 75.93827785931315,
  },
  {
    id: 15,
    name: "Acropolis Bus Entry",
    lat: 22.81815759974722,
    lng: 75.94387926711183,
  },
  {
    id: 16,
    name: "Acropolis Bus Ground",
    lat: 22.818642885254796,
    lng: 75.94402937872559,
  },
];

// Morning: Maruti Nagar -> College
export const morningStops = [...bus205Stops];

// Evening: College -> Hotel Radisson -> Vijay Nagar
// -> Bapat Chouraha -> Maruti Nagar -> ... -> Heera Nagar
export const eveningStops = [
  bus205Stops[10], // 11 - Hotel Radisson
  bus205Stops[9],  // 10 - Vijay Nagar
  bus205Stops[8],  // 9 - Bapat Chouraha
  bus205Stops[0],  // 1 - Maruti Nagar
  bus205Stops[1],  // 2 - Sanger Square
  bus205Stops[2],  // 3 - ITI Chouraha
  bus205Stops[3],  // 4 - Gori Nagar
  bus205Stops[4],  // 5 - Devnarayan
  bus205Stops[5],  // 6 - Sawariya Sweets
  bus205Stops[6],  // 7 - MR 10
  bus205Stops[7],  // 8 - Heera Nagar
];

// Complete Morning OSRM waypoint order
export const morningRoutePoints = [
  ...morningStops,
  ...bus205CollegeWaypoints,
];

// Complete Evening OSRM waypoint order
export const eveningRoutePoints = [
  ...[...bus205CollegeWaypoints].reverse(),
  ...eveningStops,
];

// Keep old export working for existing components
export const bus205RoutePoints = morningRoutePoints;
