export interface NetworkNode {
  id: string;
  name: string;
  region: string;
  ip: string;
  x: number; // Percent coordinates for UI topology map
  y: number;
  status: 'active' | 'idle' | 'congested' | 'compromised';
  latency: number; // ms
  bandwidth: number; // Gbps
  packetLoss: number; // percentage
  cpuUsage: number; // %
}

export interface PlaybookStep {
  id: string;
  action: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  logOutput?: string[];
}

export interface AnomalyEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string; // HH:MM:SS format
  code: string; // e.g. "Heuristic_X3", "Sec_Breach?"
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'investigating' | 'acknowledged' | 'resolved' | 'ignored';
  details?: string; // AI generated context
  mitigationPlaybook: PlaybookStep[];
  affectedNodeId?: string;
}

export interface TelemetryMetrics {
  activeNodes: number;
  threatsBlocked: string; // e.g. "28.4k"
  upTime: string; // "99.998%"
  liveLatency: number; // ms
  bandwidthUsage: number[]; // Array of last 7 seconds channels
  packetLossRate: number; // percentage
}

export type ActiveTab = 'dashboard' | 'topology' | 'settings';

export interface ISPConnection {
  id: string;
  name: string;
  gateway: string;
  type: string;
  status: 'active' | 'backup' | 'down';
  bandwidthUsg: number; // in %
  throughput: { rx: number; tx: number; max: number }; // Gbps or Mbps
  latency: number; // ms
  packetLoss: number; // %
}

export interface WifiAP {
  id: string;
  name: string;
  location: string;
  clients: number;
  status: 'active' | 'congested' | 'inactive';
  signal: number; // dBm
  uptime: string;
}

export interface MonitoredUrl {
  id: string;
  name: string;
  url: string;
  category: 'Internal' | 'External' | 'API';
  status: 'online' | 'slow' | 'offline';
  statusCode: number;
  latency: number; // ms
  sslExpiryDays: number;
  lastChecked: string;
}

export interface NetworkInterface {
  name: string;
  status: 'up' | 'down';
  bandwidthUtilization: number; // %
  trafficIn: number; // Mbps
  trafficOut: number; // Mbps
  errorCount: number;
  packetDrops: number;
  speed: string; // e.g. "1 Gbps", "10 Gbps"
}

export interface HardwareDevice {
  id: string;
  name: string; // Hostname
  ip: string;
  type: 'Router' | 'Switch' | 'Firewall' | 'Wireless AP' | 'Server' | 'Printer' | 'UPS' | 'Storage' | 'Virtualization' | 'Cloud';
  status: 'online' | 'warning' | 'offline';
  cpu: number;
  ram: number;
  temp: number;
  uptime: string;
  locationGroup?: string; // Site/Location
  parentDeviceId?: string;
  maintenanceMode?: boolean;
  snmpEnabled?: boolean;
  latency?: number; // Response time in ms

  // GENERAL
  macAddress?: string;
  vendor?: string;
  model?: string;
  serialNumber?: string;
  osVersion?: string;

  // AVAILABILITY & PERFORMANCE
  lastSeen?: string;
  packetLoss?: number;
  diskUsage?: number;
  powerStatus?: 'Normal' | 'Redundant Fail' | 'Battery Backup' | 'Critical';
  fanStatus?: 'Optimal' | 'Warning' | 'Failed';

  // INTERFACES
  interfaces?: NetworkInterface[];

  // DEVICE SPECIFIC METRICS
  // Router
  routingProtocolStatus?: string;
  wanLinkStatus?: string;
  bgpNeighbors?: { neighbor: string; asn: number; status: 'Established' | 'Active' | 'Idle'; uptime: string }[];
  ospfNeighbors?: { neighbor: string; area: string; status: 'Full' | '2-Way' | 'Init' }[];
  routeCount?: number;
  vpnStatus?: string;

  // Switch
  vlans?: { id: number; name: string; status: 'active' | 'suspended' }[];
  ports?: { port: string; status: 'connected' | 'notconnect' | 'disabled'; speed: string; vlan: number }[];
  trunkLinks?: string[];
  stpStatus?: 'Forwarding' | 'Blocking' | 'Disabled';
  macTableSize?: number;

  // Firewall
  activeSessions?: number;
  vpnTunnels?: { name: string; peer: string; status: 'Up' | 'Down'; type: string }[];
  securityEventsCount?: number;
  blockedConnections?: number;
  threatEvents?: { time: string; source: string; target: string; signature: string; severity: string }[];
  haStatus?: 'Active-Active' | 'Active-Passive' | 'Standalone';

  // Wireless AP
  clientsCount?: number;
  channelUtilization?: number;
  signalStrength?: number;
  radioStatus?: string;
  ssids?: { name: string; clients: number; security: string }[];
  roamingEventsCount?: number;

  // Server
  runningServices?: { name: string; status: 'running' | 'stopped'; cpu: number }[];
  processHealth?: string;
  eventLogs?: { type: 'info' | 'warning' | 'error'; source: string; message: string; time: string }[];

  // Printer
  tonerLevels?: { black: number; cyan: number; magenta: number; yellow: number };
  paperStatus?: 'Ready' | 'Tray 1 Empty' | 'Paper Jam' | 'Low Paper';
  printerErrorStatus?: string;
  printQueueSize?: number;

  // UPS
  batteryHealth?: number;
  batteryRuntime?: number;
  inputVoltage?: number;
  outputVoltage?: number;
  loadPercentage?: number;
  powerEvents?: { time: string; event: string; duration: string }[];

  // Storage
  storageCapacity?: string;
  availableSpacePercent?: number;
  raidHealth?: 'Optimal' | 'Degraded' | 'Rebuilding' | 'Failed';
  diskStatus?: 'Healthy' | 'Predictive Failure' | 'Failed';
  controllerHealth?: 'Optimal' | 'Degraded';
  iops?: number;
  throughput?: number;

  // Virtualization
  vmStatus?: { name: string; status: 'running' | 'paused' | 'stopped'; cpu: number; ram: number }[];
  resourceAllocation?: string;
  cpuOvercommit?: number;
  memoryOvercommit?: number;
  datastoreUsage?: { name: string; capacity: string; free: string; percent: number }[];

  // Cloud
  cloudProvider?: 'AWS' | 'Azure' | 'GCP';
  cloudStatus?: string;
  costMetrics?: { monthlyEstimated: number; currentMonth: number; budgetLimit: number };
  securityGroupChanges?: { time: string; user: string; action: string; group: string }[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'employee';
  avatar?: string;
}

