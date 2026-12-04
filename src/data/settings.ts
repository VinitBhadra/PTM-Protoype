import type { ComponentType } from "react";
import {
  Users,
  Car,
  Bell,
  UserCheck,
  Building2,
  CalendarClock,
  Megaphone,
  Wrench,
  Package,
  Receipt,
  Route,
  Terminal,
  Code2,
  Fuel,
  Cpu,
  CircleGauge,
  Camera,
  CheckSquare,
  Activity,
  Award,
  Globe,
  Navigation,
  Lock,
  Smartphone,
  CheckCircle2,
  ClipboardList,
  Sliders,
  MessageSquare,
  MapPin,
  Landmark,
  Briefcase,
  Truck,
  ShieldAlert,
  CreditCard,
  Layers,
  UploadCloud,
  ShieldCheck,
  Server,
  Headphones,
  FileCode,
} from "lucide-react";

export type SettingSubItem = {
  id: string;
  name: string;
  description?: string;
};

export type SettingTreeItem = {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  badge?: string;
  route?: string;
  subItems?: SettingSubItem[];
};

export type SettingCategoryNode = {
  category: string;
  label: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
  items: SettingTreeItem[];
};

export const SETTING_CATEGORIES: SettingCategoryNode[] = [
  {
    category: "general",
    label: "General",
    description: "Core fleet administration & access controls",
    icon: Sliders,
    items: [
      {
        id: "users",
        name: "Users",
        category: "general",
        categoryLabel: "General",
        description: "Manage system operators, sub-users, roles & permissions",
      },
      {
        id: "vehicle",
        name: "Vehicle",
        category: "general",
        categoryLabel: "General",
        description: "Fleet objects, trackers, GPS device types & registration",
      },
      {
        id: "alert",
        name: "Alert",
        category: "general",
        categoryLabel: "General",
        description: "Speed, geofence, SOS & sensor notification trigger policies",
      },
      {
        id: "driver",
        name: "Driver",
        category: "general",
        categoryLabel: "General",
        description: "Driver profiles, licenses, RFID badge tags & rosters",
      },
      {
        id: "company",
        name: "Company & Branches",
        category: "general",
        categoryLabel: "General",
        description: "Multi-tier organizational hierarchy and branch units",
      },
    ],
  },
  {
    category: "master",
    label: "Master",
    description: "Central rule engines, APIs, automation & parameters",
    icon: Layers,
    items: [
      {
        id: "master_data",
        name: "Master Data",
        category: "master",
        categoryLabel: "Master",
        description: "Charging locations, chargers, buses cross-reference, duties, and reason codes",
        subItems: [
          {
            id: "locations",
            name: "Charging Locations",
            description: "Gate 1 & Gate 2 depot charging hubs",
          },
          {
            id: "chargers",
            name: "Chargers & Connectors",
            description: "180 kW CCS2 bays, guns & OCPP telemetry status",
          },
          {
            id: "buses",
            name: "Buses (Cross-Reference)",
            description: "Fleet GPS devices, BMS controllers & IC card registry",
          },
          {
            id: "duties",
            name: "Duties",
            description: "Operating routes, shifts & minimum SOC rules",
          },
          {
            id: "reasons",
            name: "Reason Codes",
            description: "Hold, fault & billing settlement reason codes",
          },
        ],
      },
      {
        id: "reminder_rule",
        name: "Reminder Rule",
        category: "master",
        categoryLabel: "Master",
        description: "Maintenance service, insurance renewal & PUC reminders",
      },
      {
        id: "announcement",
        name: "Announcement",
        category: "master",
        categoryLabel: "Master",
        description: "Broadcast notices & system bulletins to fleet operators",
      },
      {
        id: "utilities",
        name: "Utilities",
        category: "master",
        categoryLabel: "Master",
        description: "Unit conversions, timezone formats & global fleet helpers",
      },
      {
        id: "inventory",
        name: "Inventory",
        category: "master",
        categoryLabel: "Master",
        description: "Spare parts, GPS devices, sensors & hardware warehouse",
      },
      {
        id: "expense",
        name: "Expense",
        category: "master",
        categoryLabel: "Master",
        description: "Fuel receipts, toll vouchers & operational expense heads",
      },
      {
        id: "classify_trips",
        name: "Classify Trips",
        category: "master",
        categoryLabel: "Master",
        description: "Automated business vs personal trip tag classifications",
      },
      {
        id: "send_command",
        name: "Send Command",
        category: "master",
        categoryLabel: "Master",
        description: "Remote OTA commands, relay cut-off, ping & device reboot",
      },
      {
        id: "api_configuration",
        name: "API Configuration",
        category: "master",
        categoryLabel: "Master",
        description: "Third-party REST API endpoints, webhooks & auth keys",
      },
      {
        id: "fuel_master",
        name: "Fuel",
        category: "master",
        categoryLabel: "Master",
        description: "Fuel tank profiles, calibration dip charts & sensors",
      },
      {
        id: "predefined_command",
        name: "Predefined Command...",
        category: "master",
        categoryLabel: "Master",
        description: "Reusable command macros & template sequences",
      },
      {
        id: "tire_management",
        name: "Tire Management",
        category: "master",
        categoryLabel: "Master",
        description: "Serial numbers, tread depth tracking & axle mounting logs",
      },
      {
        id: "camera_api",
        name: "Camera API",
        category: "master",
        categoryLabel: "Master",
        description: "ADAS / DMS dashcam streaming feeds & video server setup",
      },
      {
        id: "punch_correction",
        name: "Punch Correction",
        category: "master",
        categoryLabel: "Master",
        description: "Driver attendance clock-in & biometric adjustment logs",
      },
      {
        id: "rag",
        name: "RAG",
        category: "master",
        categoryLabel: "Master",
        description: "Red-Amber-Green risk score scoring matrix & thresholds",
      },
      {
        id: "white_label",
        name: "White Label",
        category: "master",
        categoryLabel: "Master",
        description: "Custom corporate branding, domain, logo & SMTP config",
      },
      {
        id: "path",
        name: "Path",
        category: "master",
        categoryLabel: "Master",
        description: "Fixed corridor boundaries & route adherence fences",
      },
      {
        id: "immobilize_api",
        name: "Immobilize API",
        category: "master",
        categoryLabel: "Master",
        description: "Engine immobilizer protocol commands & security tokens",
      },
      {
        id: "sim_api",
        name: "SIM API",
        category: "master",
        categoryLabel: "Master",
        description: "Telecom carrier SIM balance, roaming & APN endpoints",
      },
      {
        id: "manual_sim_activation",
        name: "Manual SIM Activation...",
        category: "master",
        categoryLabel: "Master",
        description: "ICCID registration, carrier provisioning & data plans",
      },
      {
        id: "job_inspection_approval",
        name: "Job Inspection Approval",
        category: "master",
        categoryLabel: "Master",
        description: "Workflow approvals for pre-trip vehicle inspections",
      },
      {
        id: "activities_configuration",
        name: "Activities Configuration",
        category: "master",
        categoryLabel: "Master",
        description: "Custom event trigger rules & status lifecycle definitions",
      },
      {
        id: "canned_messages",
        name: "Canned Messages",
        category: "master",
        categoryLabel: "Master",
        description: "Two-way quick dispatch messaging text templates",
      },
    ],
  },
  {
    category: "address_geofence",
    label: "Address and Geofence",
    description: "Geofence zones, points of interest & delivery routes",
    icon: MapPin,
    items: [
      {
        id: "geofence",
        name: "Geofence Master",
        category: "address_geofence",
        categoryLabel: "Address and Geofence",
        description: "Polygon, circular & corridor boundary fences",
      },
      {
        id: "poi",
        name: "Points of Interest (POI)",
        category: "address_geofence",
        categoryLabel: "Address and Geofence",
        description: "Customer sites, warehouse hubs, fuel stations & depots",
      },
      {
        id: "address_master",
        name: "Address Master",
        category: "address_geofence",
        categoryLabel: "Address and Geofence",
        description: "Custom landmark aliases & reverse-geocoding lookup rules",
      },
      {
        id: "route_master",
        name: "Route Master",
        category: "address_geofence",
        categoryLabel: "Address and Geofence",
        description: "Standard delivery corridors & deviation toll routes",
      },
      {
        id: "toll_master",
        name: "Toll Master",
        category: "address_geofence",
        categoryLabel: "Address and Geofence",
        description: "Electronic toll plaza locations & FASTag mapping",
      },
    ],
  },
  {
    category: "job",
    label: "Job",
    description: "Dispatch tasks, recurring schedules & assignments",
    icon: Briefcase,
    items: [
      {
        id: "job_category",
        name: "Job Category",
        category: "job",
        categoryLabel: "Job",
        description: "Pickup, delivery, technician maintenance & emergency heads",
      },
      {
        id: "job_list",
        name: "Job List",
        category: "job",
        categoryLabel: "Job",
        description: "Active, dispatched, in-transit & completed task registry",
      },
      {
        id: "recurring_job",
        name: "Recurring Job",
        category: "job",
        categoryLabel: "Job",
        description: "Daily, weekly and periodic automated task scheduler",
      },
      {
        id: "job_allocation",
        name: "Job Allocation",
        category: "job",
        categoryLabel: "Job",
        description: "Automated route-optimized vehicle & driver dispatch",
      },
    ],
  },
  {
    category: "tire",
    label: "Tire",
    description: "Tire serialization, axle patterns & pressure inspection",
    icon: CircleGauge,
    items: [
      {
        id: "tire_brand_size",
        name: "Tire Brand & Size",
        category: "tire",
        categoryLabel: "Tire",
        description: "Manufacturer profiles, rim dimensions & ply ratings",
      },
      {
        id: "axle_config",
        name: "Axle Configuration",
        category: "tire",
        categoryLabel: "Tire",
        description: "4x2, 6x2, 6x4 and multi-axle trailer layout templates",
      },
      {
        id: "tire_pattern",
        name: "Tire Pattern Master",
        category: "tire",
        categoryLabel: "Tire",
        description: "Tread patterns, seasonal profiles & retread tracking",
      },
      {
        id: "tire_inspection_rules",
        name: "Tire Inspection Rules",
        category: "tire",
        categoryLabel: "Tire",
        description: "TPMS threshold alerts & scheduled tread depth audit",
      },
    ],
  },
  {
    category: "trailer",
    label: "Trailer",
    description: "Detachable trailer assets, container types & pairing",
    icon: Truck,
    items: [
      {
        id: "trailer_list",
        name: "Trailer List",
        category: "trailer",
        categoryLabel: "Trailer",
        description: "Reefer, flatbed, tanker & container chassis inventory",
      },
      {
        id: "trailer_type",
        name: "Trailer Type",
        category: "trailer",
        categoryLabel: "Trailer",
        description: "Payload capacity, tare weight & coupling sensor types",
      },
      {
        id: "trailer_pairing",
        name: "Trailer Assignment",
        category: "trailer",
        categoryLabel: "Trailer",
        description: "Prime mover tractor-to-trailer association rules",
      },
    ],
  },
  {
    category: "block",
    label: "Block",
    description: "Immobilization, security quarantine & geo-locks",
    icon: ShieldAlert,
    items: [
      {
        id: "vehicle_block",
        name: "Vehicle Block",
        category: "block",
        categoryLabel: "Block",
        description: "Emergency immobilized vehicle registry & lock control",
      },
      {
        id: "group_block",
        name: "Group Block",
        category: "block",
        categoryLabel: "Block",
        description: "Fleet-wide curfew lockdown & zone containment rules",
      },
    ],
  },
  {
    category: "technician",
    label: "Technician",
    description: "Field service engineers, work orders & QA checks",
    icon: Wrench,
    items: [
      {
        id: "technician_list",
        name: "Technician List",
        category: "technician",
        categoryLabel: "Technician",
        description: "Certified hardware installers, mechanics & technicians",
      },
      {
        id: "task_assignment",
        name: "Task Assignment",
        category: "technician",
        categoryLabel: "Technician",
        description: "Installation tickets, repair routing & SLA tracking",
      },
      {
        id: "installation_qa",
        name: "Installation Checklist",
        category: "technician",
        categoryLabel: "Technician",
        description: "GPS wire tapping, calibration verification & QA photos",
      },
    ],
  },
  {
    category: "billing",
    label: "Billing",
    description: "SaaS subscriptions, invoices & payment gateways",
    icon: CreditCard,
    items: [
      {
        id: "plans",
        name: "Subscription Plans",
        category: "billing",
        categoryLabel: "Billing",
        description: "Per-device active license tiers and renewal schedules",
      },
      {
        id: "invoices",
        name: "Invoices & Statements",
        category: "billing",
        categoryLabel: "Billing",
        description: "Monthly tax invoices, credit notes & usage statements",
      },
      {
        id: "payment_gateway",
        name: "Payment Gateway",
        category: "billing",
        categoryLabel: "Billing",
        description: "Stripe, Razorpay, auto-debit cards & wire transfer config",
      },
    ],
  },
  {
    category: "parts_master",
    label: "Parts Master",
    description: "Spare parts catalog, consumables & suppliers",
    icon: Package,
    items: [
      {
        id: "parts_list",
        name: "Parts Master List",
        category: "parts_master",
        categoryLabel: "Parts Master",
        description: "Brake pads, filters, batteries & mechanical spares",
      },
      {
        id: "part_categories",
        name: "Part Categories",
        category: "parts_master",
        categoryLabel: "Parts Master",
        description: "Consumable classification & minimum stock thresholds",
      },
      {
        id: "vendor_master",
        name: "Vendor Supplier Master",
        category: "parts_master",
        categoryLabel: "Parts Master",
        description: "OEM supplier agreements, part pricing & warranty terms",
      },
    ],
  },
  {
    category: "bulk_action",
    label: "Bulk Action",
    description: "Batch import, mass OTA configuration & exports",
    icon: UploadCloud,
    items: [
      {
        id: "bulk_vehicle_import",
        name: "Bulk Vehicle Import",
        category: "bulk_action",
        categoryLabel: "Bulk Action",
        description: "Excel / CSV batch upload of vehicles and GPS trackers",
      },
      {
        id: "bulk_driver_import",
        name: "Bulk Driver Import",
        category: "bulk_action",
        categoryLabel: "Bulk Action",
        description: "Mass driver roster import with license & RFID data",
      },
      {
        id: "bulk_device_config",
        name: "Bulk Device Configuration",
        category: "bulk_action",
        categoryLabel: "Bulk Action",
        description: "Batch OTA firmware & server IP/port parameter push",
      },
      {
        id: "bulk_tagging",
        name: "Bulk Tagging & Groups",
        category: "bulk_action",
        categoryLabel: "Bulk Action",
        description: "Mass fleet asset tagging and branch reallocation",
      },
    ],
  },
  {
    category: "compliance",
    label: "Government Compliance",
    description: "AIS 140, emergency police SOS & Vahan sync",
    icon: ShieldCheck,
    items: [
      {
        id: "ais140_config",
        name: "AIS 140 Configuration",
        category: "compliance",
        categoryLabel: "Government Compliance",
        description: "Certified VLT device keys, CDAC backend & panic buttons",
      },
      {
        id: "emergency_response",
        name: "Emergency Response System",
        category: "compliance",
        categoryLabel: "Government Compliance",
        description: "Police control room (112) live emergency SOS telemetry",
      },
      {
        id: "state_portals",
        name: "State Compliance Portals",
        category: "compliance",
        categoryLabel: "Government Compliance",
        description: "Vahan / Sarathi state transport department gateway feed",
      },
    ],
  },
  {
    category: "customized",
    label: "Customized",
    description: "Dynamic fields, custom layouts & visual tags",
    icon: Sliders,
    items: [
      {
        id: "custom_fields",
        name: "Custom Fields",
        category: "customized",
        categoryLabel: "Customized",
        description: "User-defined custom text, number & date fields on assets",
      },
      {
        id: "custom_layouts",
        name: "Custom Layouts",
        category: "customized",
        categoryLabel: "Customized",
        description: "Tailored report views, telemetry column templates",
      },
      {
        id: "custom_tags",
        name: "Custom Badges & Tags",
        category: "customized",
        categoryLabel: "Customized",
        description: "Color-coded visual categorization labels",
      },
    ],
  },
  {
    category: "system",
    label: "System",
    description: "System logs, global preferences, backup & 2FA",
    icon: Server,
    items: [
      {
        id: "system_logs",
        name: "System Logs & Audit Trail",
        category: "system",
        categoryLabel: "System",
        description: "User login records, security events & configuration audit",
      },
      {
        id: "global_preferences",
        name: "Global Preferences",
        category: "system",
        categoryLabel: "System",
        description: "Units of measure (km/mi, °C/°F), language & date formats",
      },
      {
        id: "backup_restore",
        name: "Backup & Restore",
        category: "system",
        categoryLabel: "System",
        description: "Automated daily snapshots and configuration exports",
      },
      {
        id: "security_2fa",
        name: "Security & 2FA",
        category: "system",
        categoryLabel: "System",
        description: "Two-factor authentication, password policies & timeouts",
      },
    ],
  },
  {
    category: "fuel",
    label: "Fuel",
    description: "Fuel sensor calibration, tank shape & theft rules",
    icon: Fuel,
    items: [
      {
        id: "fuel_calibration",
        name: "Fuel Calibration Chart",
        category: "fuel",
        categoryLabel: "Fuel",
        description: "Multi-point dip chart calibration for capacitive sensors",
      },
      {
        id: "fuel_tank_master",
        name: "Fuel Tank Master",
        category: "fuel",
        categoryLabel: "Fuel",
        description: "Cylindrical, rectangular & dual tank geometric profiles",
      },
      {
        id: "theft_detection",
        name: "Theft Detection Rules",
        category: "fuel",
        categoryLabel: "Fuel",
        description: "Sudden level drop thresholds & siphon alert filters",
      },
    ],
  },
  {
    category: "developers",
    label: "Developers",
    description: "REST API keys, webhooks, OpenAPI docs & SDKs",
    icon: Code2,
    items: [
      {
        id: "webhooks",
        name: "Webhooks",
        category: "developers",
        categoryLabel: "Developers",
        description: "Real-time HTTP push triggers for telemetry & alerts",
      },
      {
        id: "api_tokens",
        name: "API Tokens",
        category: "developers",
        categoryLabel: "Developers",
        description: "Bearer tokens, rate-limits & permission scopes",
      },
      {
        id: "api_docs",
        name: "API Documentation",
        category: "developers",
        categoryLabel: "Developers",
        description: "Interactive Swagger / OpenAPI 3.0 specification",
      },
      {
        id: "sdks",
        name: "SDKs & Client Libraries",
        category: "developers",
        categoryLabel: "Developers",
        description: "Official JavaScript, Python, Go & Java developer libraries",
      },
    ],
  },
  {
    category: "cs",
    label: "CS",
    description: "Customer support tickets, SLA tiers & feedback",
    icon: Headphones,
    items: [
      {
        id: "ticket_master",
        name: "Ticket Master",
        category: "cs",
        categoryLabel: "CS",
        description: "SLA escalation matrices, support categories & agents",
      },
      {
        id: "faq_config",
        name: "FAQ & Knowledge Base",
        category: "cs",
        categoryLabel: "CS",
        description: "Self-help articles, step-by-step videos & diagnostics",
      },
      {
        id: "feedback_setup",
        name: "Feedback Setup",
        category: "cs",
        categoryLabel: "CS",
        description: "In-app CSAT / NPS surveys and feedback collection",
      },
    ],
  },
];

export const ALL_SETTINGS: SettingTreeItem[] = SETTING_CATEGORIES.flatMap(
  (c) => c.items,
);

export const SETTING_CATEGORY_GROUPS = [
  {
    groupLabel: "CORE CONFIGURATION",
    categoryKeys: ["general", "master", "customized", "system"],
  },
  {
    groupLabel: "FLEET & ASSETS",
    categoryKeys: ["address_geofence", "trailer", "tire", "fuel", "block"],
  },
  {
    groupLabel: "OPERATIONS & FIELD",
    categoryKeys: ["job", "technician", "parts_master", "bulk_action"],
  },
  {
    groupLabel: "GOVERNANCE & INTEGRATION",
    categoryKeys: ["compliance", "billing", "developers", "cs"],
  },
];

export function findSetting(id?: string | null): SettingTreeItem | undefined {
  if (!id) return undefined;
  return ALL_SETTINGS.find((s) => s.id === id);
}
