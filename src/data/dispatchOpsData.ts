export interface RoutePoint {
  id: string;
  name: string;
  scheduledArrival: string;
  scheduledDeparture: string;
  actualArrival: string;
  actualDeparture: string;
  delayMinutes: number;
  status: "completed" | "delayed" | "on_time";
  distanceFromStartKm: number;
}

export interface DutyMemo {
  id: string;
  duty: string; // "111A"
  serviceRef: string; // "FIRE 101"
  busRegistration: string; // "BR-01PU-0409"
  driver: {
    name: string; // "Driver 1"
    id: string;
    phone: string;
  };
  conductor: {
    name: string; // "Conductor 1"
    id: string;
    phone: string;
  };
  route: string; // "R-01"
  routeDescription: string;
  
  // Odometer & GPS
  odometerStart: number; // 6754
  odometerEnd: number; // 6847
  gpsKm: number; // 95.8
  
  // Battery SOC
  socStart: number; // 97
  socEnd: number; // 53
  
  // Charging section
  charging: {
    location: string; // "Location A"
    gate: string; // "Gate 1"
    charger: string; // "CH-A3 Gun A+B"
    scheduledStart: string; // "11:30"
    scheduledEnd: string; // "12:45"
    actualStart: string; // "11:39"
    actualPowerKw: number; // 89.67
    energyKwh: number; // 1.11
    status: "charging" | "completed" | "scheduled";
  };
  
  // Remarks
  remarks: string; // "conductor delay"
  
  // Readiness state of the bus
  readinessStatus: "Ready" | "Charging" | "Allocated" | "Dispatched" | "Hold" | "Not Ready" | "Returned";
  
  // Status of the trip memo
  tripStatus: "scheduled" | "dispatched" | "in_service" | "closed";
  
  // Route points
  routePoints: RoutePoint[];
  
  // Scanned paper memo source attachment
  scannedMemoAttachment: {
    title: string;
    fileName: string;
    uploadDate: string;
    uploadedBy: string;
    thumbnailUrl: string;
  };
}

export const INITIAL_DUTY_MEMO: DutyMemo = {
  id: "memo-111A",
  duty: "111A",
  serviceRef: "FIRE 101",
  busRegistration: "BR-01PU-0409",
  driver: {
    name: "Driver 1 (Ramesh Kumar)",
    id: "DRV-BR-101",
    phone: "+91 98765 01001",
  },
  conductor: {
    name: "Conductor 1 (Sunil Sharma)",
    id: "CND-BSRTC-409",
    phone: "+91 98765 01002",
  },
  route: "R-01",
  routeDescription: "Depot Gate 1 ↔ Patna Sahib ↔ Gandhi Maidan Loop",
  odometerStart: 6754,
  odometerEnd: 6847,
  gpsKm: 95.8, // 95.8 - 93 = 2.8 km difference (> 2 km triggers validation banner)
  socStart: 97,
  socEnd: 53,
  charging: {
    location: "Location A",
    gate: "Gate 1",
    charger: "CH-A3 Gun A+B",
    scheduledStart: "11:30",
    scheduledEnd: "12:45",
    actualStart: "11:39",
    actualPowerKw: 89.67,
    energyKwh: 1.11,
    status: "charging",
  },
  remarks: "conductor delay",
  readinessStatus: "Ready", // Can be toggled to test "Release for dispatch" condition
  tripStatus: "in_service",
  routePoints: [
    {
      id: "pt-1",
      name: "Depot Gate 1 (Origin)",
      scheduledArrival: "07:10",
      scheduledDeparture: "07:15",
      actualArrival: "07:10",
      actualDeparture: "07:15",
      delayMinutes: 0,
      status: "on_time",
      distanceFromStartKm: 0,
    },
    {
      id: "pt-2",
      name: "Patna Junction Terminal",
      scheduledArrival: "07:55",
      scheduledDeparture: "08:00",
      actualArrival: "07:58",
      actualDeparture: "08:04",
      delayMinutes: 4,
      status: "delayed",
      distanceFromStartKm: 18.5,
    },
    {
      id: "pt-3",
      name: "Gandhi Maidan Interchange",
      scheduledArrival: "08:40",
      scheduledDeparture: "08:45",
      actualArrival: "08:46",
      actualDeparture: "08:52",
      delayMinutes: 7,
      status: "delayed",
      distanceFromStartKm: 38.0,
    },
    {
      id: "pt-4",
      name: "Patna Sahib Gurudwara Stn",
      scheduledArrival: "09:25",
      scheduledDeparture: "09:30",
      actualArrival: "09:36",
      actualDeparture: "09:42",
      delayMinutes: 12,
      status: "delayed",
      distanceFromStartKm: 58.2,
    },
    {
      id: "pt-5",
      name: "Boring Road Crossing",
      scheduledArrival: "10:15",
      scheduledDeparture: "10:20",
      actualArrival: "10:29",
      actualDeparture: "10:35",
      delayMinutes: 15,
      status: "delayed",
      distanceFromStartKm: 76.4,
    },
    {
      id: "pt-6",
      name: "Depot Gate 1 (Trip End)",
      scheduledArrival: "11:10",
      scheduledDeparture: "11:15",
      actualArrival: "11:28",
      actualDeparture: "11:32",
      delayMinutes: 17,
      status: "delayed",
      distanceFromStartKm: 93.0,
    },
  ],
  scannedMemoAttachment: {
    title: "BSRTC Coach Captain Memo (Paper Scan)",
    fileName: "BSRTC_FIRE101_Duty111A_Scan.pdf",
    uploadDate: "22 Oct 2026, 07:18",
    uploadedBy: "Gate 1 Dispatch Desk",
    thumbnailUrl: "/images/bsrtc_memo_thumbnail.png",
  },
};
