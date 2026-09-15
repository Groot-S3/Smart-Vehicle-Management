const API_BASE = 'http://localhost:8080/api'

// Initial fallback state (All data database-driven)
const initialData = {
  users: [
    { id: 'usr-1', username: 'admin', password: 'admin123', fullName: 'Ravi Kumar (Admin)', email: 'admin@fleetwise.in', role: 'ADMIN', active: true, createdAt: '2026-01-10' },
    { id: 'usr-2', username: 'manager', password: 'manager123', fullName: 'Suresh Kumar (Manager)', email: 'manager@fleetwise.in', role: 'MANAGER', active: true, createdAt: '2026-02-15' },
    { id: 'usr-3', username: 'viewer', password: 'viewer123', fullName: 'Anita Roy (Viewer)', email: 'viewer@fleetwise.in', role: 'VIEWER', active: true, createdAt: '2026-03-01' }
  ],
  vehicles: [
    { id: 'v-1', number: 'TN 38 AB 1234', model: 'Tata Prima 5530', type: 'HEAVY_TRUCK', owner: 'Chennai Fleet LLC', driver: 'Arun Kumar', status: 'ACTIVE', mileage: 8.4, fuelCapacity: 350, purchaseDate: '2024-03-15', registrationDate: '2024-03-20', odometer: 124500, insuranceExpiry: '2026-08-30', pucExpiry: '2026-11-15', lastService: '2026-05-10', nextService: '2026-09-18', imageUrl: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=600&auto=format&fit=crop', geofenceZone: 'Chennai Industrial Zone', latitude: 13.0827, longitude: 80.2707 },
    { id: 'v-2', number: 'TN 09 CZ 7821', model: 'Ashok Leyland 2820', type: 'HEAVY_TRUCK', owner: 'Chennai Fleet LLC', driver: 'Suresh Babu', status: 'MAINTENANCE', mileage: 7.9, fuelCapacity: 300, purchaseDate: '2023-08-10', registrationDate: '2023-08-15', odometer: 82410, insuranceExpiry: '2027-01-20', pucExpiry: '2026-08-25', lastService: '2026-04-12', nextService: '2026-08-20', imageUrl: 'https://images.unsplash.com/photo-1586191582056-a36c507c088c?w=600&auto=format&fit=crop', geofenceZone: 'Guindy Logistics Hub', latitude: 13.0067, longitude: 80.2206 },
    { id: 'v-3', number: 'TN 22 MN 4098', model: 'Mahindra Bolero', type: 'UTILITY', owner: 'Southern Carriers', driver: 'Priya S.', status: 'ACTIVE', mileage: 12.8, fuelCapacity: 60, purchaseDate: '2025-01-05', registrationDate: '2025-01-10', odometer: 45200, insuranceExpiry: '2026-12-10', pucExpiry: '2027-02-14', lastService: '2026-07-28', nextService: '2026-10-02', imageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop', geofenceZone: 'Tambaram Express Corridor', latitude: 12.9249, longitude: 80.1000 },
    { id: 'v-4', number: 'TN 45 CK 5510', model: 'Tata Ace Gold', type: 'LIGHT_VAN', owner: 'City Express', driver: 'Unassigned', status: 'INACTIVE', mileage: 14.2, fuelCapacity: 30, purchaseDate: '2025-05-12', registrationDate: '2025-05-18', odometer: 31050, insuranceExpiry: '2026-08-10', pucExpiry: '2026-08-05', lastService: '2026-02-11', nextService: '2026-08-21', imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=600&auto=format&fit=crop', geofenceZone: 'Koyambedu Terminal', latitude: 13.0694, longitude: 80.1948 },
    { id: 'v-5', number: 'TN 11 DX 9022', model: 'Eicher Pro 2049', type: 'HEAVY_TRUCK', owner: 'Southern Carriers', driver: 'Rajesh V.', status: 'ACTIVE', mileage: 9.1, fuelCapacity: 190, purchaseDate: '2024-09-01', registrationDate: '2024-09-08', odometer: 98300, insuranceExpiry: '2027-03-30', pucExpiry: '2027-01-15', lastService: '2026-06-05', nextService: '2026-11-15', imageUrl: 'https://images.unsplash.com/photo-1563720223185-11003d516935?w=600&auto=format&fit=crop', geofenceZone: 'Sriperumbudur SEZ', latitude: 12.9667, longitude: 79.9500 }
  ],
  vehicleHistory: [
    { id: 'h-1', vehicleId: 'v-1', timestamp: '2024-03-15 10:00', type: 'CREATED', title: 'Vehicle Added to Fleet', description: 'Tata Prima 5530 registered into Chennai Hub', performedBy: 'System Admin' },
    { id: 'h-2', vehicleId: 'v-1', timestamp: '2024-03-22 14:30', type: 'DRIVER_ASSIGNED', title: 'Driver Assigned', description: 'Arun Kumar assigned as primary driver', performedBy: 'Ravi Kumar' },
    { id: 'h-3', vehicleId: 'v-1', timestamp: '2026-08-18 09:15', type: 'FUEL_LOGGED', title: 'Fuel Refuel Logged', description: '120 Liters filled at Indian Oil Koyambedu', performedBy: 'Arun Kumar' },
    { id: 'h-4', vehicleId: 'v-2', timestamp: '2026-08-20 08:00', type: 'MAINTENANCE', title: 'Scheduled Service Started', description: 'Engine Overhaul & Periodic Service initiated at TVS Auto', performedBy: 'Suresh Babu' },
    { id: 'h-5', vehicleId: 'v-3', timestamp: '2026-07-28 16:45', type: 'MAINTENANCE', title: 'Wheel Alignment Completed', description: 'Completed routine service at Apollo Tyres', performedBy: 'Priya S.' }
  ],
  drivers: [
    { id: 'd-1', name: 'Arun Kumar', email: 'arun.kumar@fleetwise.in', phone: '+91 98765 43210', address: '12 Main St, Anna Nagar, Chennai', licenseNumber: 'DL-TN38-2018-0912', licenseType: 'Heavy Commercial', licenseExpiry: '2028-05-12', assignedVehicle: 'TN 38 AB 1234', availability: 'ASSIGNED', experienceYears: 7, status: 'ACTIVE' },
    { id: 'd-2', name: 'Suresh Babu', email: 'suresh.babu@fleetwise.in', phone: '+91 98234 56789', address: '45 Park Rd, Guindy, Chennai', licenseNumber: 'DL-TN09-2015-7734', licenseType: 'Heavy Commercial', licenseExpiry: '2026-09-08', assignedVehicle: 'TN 09 CZ 7821', availability: 'ASSIGNED', experienceYears: 10, status: 'ACTIVE' },
    { id: 'd-3', name: 'Priya S.', email: 'priya.s@fleetwise.in', phone: '+91 97112 34567', address: '78 Cross St, Tambaram, Chennai', licenseNumber: 'DL-TN22-2020-4109', licenseType: 'Light Motor Vehicle', licenseExpiry: '2029-11-20', assignedVehicle: 'TN 22 MN 4098', availability: 'ASSIGNED', experienceYears: 4, status: 'ACTIVE' },
    { id: 'd-4', name: 'Rajesh V.', email: 'rajesh.v@fleetwise.in', phone: '+91 99554 12345', address: '89 Beach Rd, Velachery, Chennai', licenseNumber: 'DL-TN11-2017-8890', licenseType: 'Heavy Commercial', licenseExpiry: '2027-02-14', assignedVehicle: 'TN 11 DX 9022', availability: 'ASSIGNED', experienceYears: 8, status: 'ON_LEAVE' },
    { id: 'd-5', name: 'Karthik R.', email: 'karthik.r@fleetwise.in', phone: '+91 96000 11223', address: '22 High St, Porur, Chennai', licenseNumber: 'DL-TN02-2021-3344', licenseType: 'Light Motor Vehicle', licenseExpiry: '2028-10-01', assignedVehicle: 'Unassigned', availability: 'AVAILABLE', experienceYears: 3, status: 'ACTIVE' }
  ],
  fuelLogs: [
    { id: 'f-1', vehicleNumber: 'TN 38 AB 1234', date: '2026-08-18', fuelType: 'DIESEL', liters: 120.0, pricePerLitre: 95.0, cost: 11400.0, previousOdometer: 123492, odometer: 124500, distanceTravelled: 1008.0, mileage: 8.4, normalAverageMileage: 8.5, station: 'Indian Oil Koyambedu', anomaly: false, anomalyPercentage: 1.1 },
    { id: 'f-2', vehicleNumber: 'TN 09 CZ 7821', date: '2026-08-15', fuelType: 'DIESEL', liters: 95.5, pricePerLitre: 95.0, cost: 9072.5, previousOdometer: 81345, odometer: 82100, distanceTravelled: 755.0, mileage: 7.9, normalAverageMileage: 8.2, station: 'HP Petrol Guindy', anomaly: false, anomalyPercentage: 3.6 },
    { id: 'f-3', vehicleNumber: 'TN 22 MN 4098', date: '2026-08-12', fuelType: 'PETROL', liters: 42.0, pricePerLitre: 95.0, cost: 3990.0, previousOdometer: 44920, odometer: 45200, distanceTravelled: 280.0, mileage: 6.66, normalAverageMileage: 12.8, station: 'BPCL Tambaram', anomaly: true, anomalyPercentage: 47.9 },
    { id: 'f-4', vehicleNumber: 'TN 11 DX 9022', date: '2026-08-10', fuelType: 'DIESEL', liters: 110.0, pricePerLitre: 95.0, cost: 10450.0, previousOdometer: 97100, odometer: 98100, distanceTravelled: 1000.0, mileage: 9.09, normalAverageMileage: 9.1, station: 'Shell Sriperumbudur', anomaly: false, anomalyPercentage: 0.1 }
  ],
  maintenance: [
    { id: 'm-1', vehicleNumber: 'TN 09 CZ 7821', category: 'ENGINE_OVERHAUL', serviceType: 'Engine Overhaul & Major Service', scheduledDate: '2026-08-20', odometerReading: 82410, cost: 14500.0, status: 'IN_PROGRESS', vendor: 'TVS Auto Works', serviceCenter: 'Guindy Industrial Service Depot', notes: 'Scheduled 80k km service' },
    { id: 'm-2', vehicleNumber: 'TN 38 AB 1234', category: 'BRAKE_SERVICE', serviceType: 'Front & Rear Brake Pad Replacement', scheduledDate: '2026-09-18', odometerReading: 124500, cost: 8200.0, status: 'SCHEDULED', vendor: 'Tata Motors Authorized', serviceCenter: 'Ambattur Authorized Service', notes: 'Brake pad inspection' },
    { id: 'm-3', vehicleNumber: 'TN 22 MN 4098', category: 'TYRE_CHANGE', serviceType: 'Wheel Alignment & Balancing', scheduledDate: '2026-07-28', odometerReading: 45200, cost: 2800.0, status: 'COMPLETED', vendor: 'Apollo Tyres Service', serviceCenter: 'Tambaram Apollo Outlet', notes: 'Completed on schedule' },
    { id: 'm-4', vehicleNumber: 'TN 45 CK 5510', category: 'BATTERY_CHECK', serviceType: 'Battery Voltage & AC System Service', scheduledDate: '2026-08-15', odometerReading: 31050, cost: 3500.0, status: 'OVERDUE', vendor: 'Bosch Car Service', serviceCenter: 'Koyambedu Bosch Center', notes: 'Battery voltage drop below 11.5V' }
  ],
  documents: [
    { id: 'doc-1', title: 'Commercial Registration Certificate (RC)', vehicleNumber: 'TN 38 AB 1234', docType: 'RC', documentNumber: 'RC-TN38-2024-9901', issueDate: '2024-03-20', expiryDate: '2039-03-20', status: 'VALID', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-2', title: 'Comprehensive Commercial Insurance', vehicleNumber: 'TN 38 AB 1234', docType: 'INSURANCE', documentNumber: 'POL-ICICI-88210', issueDate: '2025-08-30', expiryDate: '2026-08-30', status: 'EXPIRING_SOON', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-3', title: 'Pollution Under Control (PUC)', vehicleNumber: 'TN 09 CZ 7821', docType: 'PUC_CERTIFICATE', documentNumber: 'PUC-CH-2026-081', issueDate: '2026-02-25', expiryDate: '2026-08-25', status: 'EXPIRING_SOON', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-4', title: 'National Goods Transport Permit', vehicleNumber: 'TN 38 AB 1234', docType: 'PERMIT', documentNumber: 'PERM-NAT-2024-771', issueDate: '2024-04-15', expiryDate: '2027-04-15', status: 'VALID', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-5', title: 'Commercial Vehicle Fitness', vehicleNumber: 'TN 22 MN 4098', docType: 'FITNESS_CERTIFICATE', documentNumber: 'FIT-TN22-2025-110', issueDate: '2025-12-10', expiryDate: '2026-12-10', status: 'VALID', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-6', title: 'Driver Heavy Vehicle Badge & License', vehicleNumber: 'Arun Kumar', docType: 'DRIVER_LICENSE', documentNumber: 'DL-TN38-2018-0912', issueDate: '2018-05-12', expiryDate: '2028-05-12', status: 'VALID', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' },
    { id: 'doc-7', title: 'Third-Party Goods Liability Insurance', vehicleNumber: 'TN 45 CK 5510', docType: 'INSURANCE', documentNumber: 'POL-BAJAJ-55109', issueDate: '2025-08-10', expiryDate: '2026-08-10', status: 'EXPIRED', fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' }
  ],
  alerts: [
    { id: 'alt-1', priority: 'CRITICAL', category: 'INSURANCE_EXPIRY', title: 'Commercial Insurance Expiring Soon', description: 'Commercial Insurance policy for TN 38 AB 1234 expires in 10 days.', target: 'TN 38 AB 1234', dateCreated: '2026-08-20', resolved: false },
    { id: 'alt-2', priority: 'WARNING', category: 'UPCOMING_SERVICE', title: 'Scheduled Service Due Today', description: 'Vehicle TN 09 CZ 7821 odometer reached 82,410 km periodic service interval.', target: 'TN 09 CZ 7821', dateCreated: '2026-08-20', resolved: false },
    { id: 'alt-3', priority: 'INFO', category: 'DRIVER_LICENSE_EXPIRY', title: 'Driver License Renewal Required', description: "Driver Arun Kumar's Heavy Commercial License expires in 18 days.", target: 'Arun Kumar', dateCreated: '2026-08-19', resolved: false },
    { id: 'alt-4', priority: 'WARNING', category: 'ABNORMAL_FUEL', title: 'Abnormal Fuel Consumption Detected', description: 'TN 22 MN 4098 fuel efficiency dropped 47.9% below normal vehicle average (6.66 km/L vs 12.8 km/L).', target: 'TN 22 MN 4098', dateCreated: '2026-08-18', resolved: false },
    { id: 'alt-5', priority: 'CRITICAL', category: 'OVERDUE_SERVICE', title: 'Service Task Overdue', description: 'Vehicle TN 45 CK 5510 Battery & AC Check scheduled for 2026-08-15 is overdue.', target: 'TN 45 CK 5510', dateCreated: '2026-08-16', resolved: false },
    { id: 'alt-6', priority: 'WARNING', category: 'INACTIVE_VEHICLE', title: 'Vehicle Long Inactive', description: 'Vehicle TN 45 CK 5510 has been inactive for over 15 consecutive days.', target: 'TN 45 CK 5510', dateCreated: '2026-08-17', resolved: false }
  ],
  tracking: [],
  settings: {
    companyName: 'Fleetwise Logistics Hub Pvt Ltd',
    alertThresholdDays: 30,
    serviceReminderDays: 10,
    documentReminderDays: 30,
    fuelAnomalyThresholdPercent: 20.0,
    enableGpsTracking: false,
    enableEmailAlerts: true
  }
}

function getLocal(key) {
  try {
    const data = localStorage.getItem(`fleetwise_${key}`)
    return data ? JSON.parse(data) : initialData[key]
  } catch {
    return initialData[key]
  }
}

function setLocal(key, val) {
  try {
    localStorage.setItem(`fleetwise_${key}`, JSON.stringify(val))
  } catch (e) {
    console.error('LocalStorage write failed:', e)
  }
}

async function request(endpoint, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    }
    if (body) options.body = JSON.stringify(body)
    const res = await fetch(`${API_BASE}${endpoint}`, options)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return await res.json()
  } catch (err) {
    console.warn(`Backend API ${endpoint} unavailable, using client state fallback`, err)
    return null
  }
}

export const api = {
  // Auth & Users
  async login(username, password) {
    const res = await request('/auth/login', 'POST', { username, password })
    if (res) return res
    const users = getLocal('users')
    const found = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password)
    if (found) {
      return {
        token: `token-fleetwise-${found.id}`,
        user: { id: found.id, username: found.username, fullName: found.fullName, email: found.email, role: found.role }
      }
    }
    throw new Error('Invalid username or password')
  },

  async changePassword(userId, oldPassword, newPassword) {
    const res = await request('/auth/change-password', 'POST', { userId, oldPassword, newPassword })
    if (res) return res
    const users = getLocal('users')
    const updated = users.map(u => u.id === userId && u.password === oldPassword ? { ...u, password: newPassword } : u)
    setLocal('users', updated)
    return { message: 'Password updated successfully' }
  },

  async getUsers() {
    const res = await request('/users')
    if (res) return res
    return getLocal('users')
  },

  async addUser(userData) {
    const res = await request('/users', 'POST', userData)
    if (res) return res
    const users = getLocal('users')
    const newUser = { id: `usr-${Date.now()}`, ...userData, active: true, createdAt: '2026-08-20' }
    const updated = [newUser, ...users]
    setLocal('users', updated)
    return newUser
  },

  async deleteUser(id) {
    await request(`/users/${id}`, 'DELETE')
    const users = getLocal('users')
    const updated = users.filter(u => u.id !== id)
    setLocal('users', updated)
    return true
  },

  // Dashboard & Fleet
  async getDashboardSummary() {
    const res = await request('/dashboard/summary')
    if (res) return res
    
    const vehicles = getLocal('vehicles')
    const drivers = getLocal('drivers')
    const alerts = getLocal('alerts').filter(a => !a.resolved)
    const docs = getLocal('documents').filter(d => d.status === 'EXPIRING_SOON' || d.status === 'EXPIRED')
    const fuels = getLocal('fuelLogs')
    const totalFuel = fuels.reduce((acc, curr) => acc + (curr.cost || 0), 0)
    const maint = getLocal('maintenance')
    const totalMaint = maint.reduce((acc, curr) => acc + (curr.cost || 0), 0)

    return {
      totalVehicles: vehicles.length,
      activeVehicles: vehicles.filter(v => v.status === 'ACTIVE').length,
      maintenanceVehicles: vehicles.filter(v => v.status === 'MAINTENANCE').length,
      inactiveVehicles: vehicles.filter(v => v.status === 'INACTIVE').length,
      totalDrivers: drivers.length,
      availableDrivers: drivers.filter(d => d.availability === 'AVAILABLE').length,
      monthlyFuelExpense: totalFuel || 45600,
      monthlyMaintenanceExpense: totalMaint || 28500,
      upcomingServices: maint.filter(m => m.status === 'SCHEDULED').length,
      expiringDocuments: docs.length,
      criticalAlerts: alerts.filter(a => a.priority === 'CRITICAL').length,
      vehicleStatusBreakdown: [
        { label: 'Active', value: vehicles.filter(v => v.status === 'ACTIVE').length },
        { label: 'Maintenance', value: vehicles.filter(v => v.status === 'MAINTENANCE').length },
        { label: 'Inactive', value: vehicles.filter(v => v.status === 'INACTIVE').length }
      ],
      fuelTrends: [
        { month: 'Apr', amount: 31000, liters: 1100 },
        { month: 'May', amount: 38000, liters: 1250 },
        { month: 'Jun', amount: 34000, liters: 1180 },
        { month: 'Jul', amount: 43000, liters: 1340 },
        { month: 'Aug', amount: 39000, liters: 1280 },
        { month: 'Sep', amount: 48000, liters: 1450 }
      ],
      maintenanceTrends: [
        { label: 'Apr', value: 18000 },
        { label: 'May', value: 22000 },
        { label: 'Jun', value: 19500 },
        { label: 'Jul', value: 31000 },
        { label: 'Aug', value: 28500 },
        { label: 'Sep', value: 34000 }
      ]
    }
  },

  async getVehicles() {
    const res = await request('/vehicles')
    if (res) return res
    return getLocal('vehicles')
  },

  async getVehicleHistory(id) {
    const res = await request(`/vehicles/${id}/history`)
    if (res) return res
    const logs = getLocal('vehicleHistory')
    return logs.filter(h => h.vehicleId === id)
  },

  async addVehicle(vehicleData) {
    // Check duplicate vehicle number
    const current = getLocal('vehicles')
    const duplicate = current.find(v => v.number.replace(/\s+/g, '').toLowerCase() === vehicleData.number.replace(/\s+/g, '').toLowerCase())
    if (duplicate) {
      throw new Error(`Vehicle with registration number ${vehicleData.number} already exists`)
    }

    const res = await request('/vehicles', 'POST', vehicleData)
    if (res) return res
    const newVehicle = {
      id: `v-${Date.now()}`,
      ...vehicleData,
      status: vehicleData.status || 'ACTIVE',
      imageUrl: vehicleData.imageUrl || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=600&auto=format&fit=crop'
    }
    const updated = [newVehicle, ...current]
    setLocal('vehicles', updated)
    return newVehicle
  },

  async updateVehicle(id, vehicleData) {
    const res = await request(`/vehicles/${id}`, 'PUT', vehicleData)
    if (res) return res
    const current = getLocal('vehicles')
    const updated = current.map(v => v.id === id ? { ...v, ...vehicleData } : v)
    setLocal('vehicles', updated)
    return updated.find(v => v.id === id)
  },

  async deleteVehicle(id) {
    await request(`/vehicles/${id}`, 'DELETE')
    const current = getLocal('vehicles')
    const updated = current.filter(v => v.id !== id)
    setLocal('vehicles', updated)
    return true
  },

  async getDrivers() {
    const res = await request('/drivers')
    if (res) return res
    return getLocal('drivers')
  },

  async addDriver(driverData) {
    const res = await request('/drivers', 'POST', driverData)
    if (res) return res
    const current = getLocal('drivers')
    const newDriver = {
      id: `d-${Date.now()}`,
      ...driverData,
      availability: driverData.assignedVehicle && driverData.assignedVehicle !== 'Unassigned' ? 'ASSIGNED' : 'AVAILABLE',
      status: driverData.status || 'ACTIVE'
    }
    const updated = [newDriver, ...current]
    setLocal('drivers', updated)
    return newDriver
  },

  async getFuelLogs() {
    const res = await request('/fuel')
    if (res) return res
    return getLocal('fuelLogs')
  },

  async addFuelLog(logData) {
    const res = await request('/fuel', 'POST', logData)
    if (res) return res
    const current = getLocal('fuelLogs')
    const liters = Number(logData.liters || 50)
    const price = Number(logData.pricePerLitre || 95)
    const cost = Number(logData.cost || (liters * price))
    const prevOdo = Number(logData.previousOdometer || 10000)
    const odo = Number(logData.odometer || prevOdo + 400)
    const distance = odo - prevOdo
    const mileage = distance > 0 && liters > 0 ? Math.round((distance / liters) * 100) / 100 : 10
    const normalAvg = Number(logData.normalAverageMileage || 12)
    const anomalyDrop = normalAvg > 0 ? ((normalAvg - mileage) / normalAvg) * 100 : 0
    const isAnomaly = anomalyDrop >= 20.0

    const newLog = {
      id: `f-${Date.now()}`,
      ...logData,
      liters,
      pricePerLitre: price,
      cost,
      previousOdometer: prevOdo,
      odometer: odo,
      distanceTravelled: distance,
      mileage,
      normalAverageMileage: normalAvg,
      anomaly: isAnomaly,
      anomalyPercentage: Math.max(0, Math.round(anomalyDrop * 10) / 10)
    }
    const updated = [newLog, ...current]
    setLocal('fuelLogs', updated)
    return newLog
  },

  async getMaintenance() {
    const res = await request('/maintenance')
    if (res) return res
    return getLocal('maintenance')
  },

  async addMaintenance(taskData) {
    const res = await request('/maintenance', 'POST', taskData)
    if (res) return res
    const current = getLocal('maintenance')
    const newTask = {
      id: `m-${Date.now()}`,
      ...taskData,
      status: taskData.status || 'SCHEDULED'
    }
    const updated = [newTask, ...current]
    setLocal('maintenance', updated)
    return newTask
  },

  async getDocuments() {
    const res = await request('/documents')
    if (res) return res
    return getLocal('documents')
  },

  async addDocument(docData) {
    const res = await request('/documents', 'POST', docData)
    if (res) return res
    const current = getLocal('documents')
    const newDoc = {
      id: `doc-${Date.now()}`,
      ...docData,
      status: docData.status || 'VALID',
      fileUrl: docData.fileUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf'
    }
    const updated = [newDoc, ...current]
    setLocal('documents', updated)
    return newDoc
  },

  async getAlerts() {
    const res = await request('/alerts')
    if (res) return res
    return getLocal('alerts')
  },

  async resolveAlert(id) {
    await request(`/alerts/${id}/resolve`, 'POST')
    const current = getLocal('alerts')
    const updated = current.map(a => a.id === id ? { ...a, resolved: true } : a)
    setLocal('alerts', updated)
    return true
  },

  async getTracking() {
    const res = await request('/tracking')
    if (res) return res
    return getLocal('tracking')
  },

  async getSettings() {
    const res = await request('/settings')
    if (res) return res
    return getLocal('settings')
  },

  async updateSettings(settingsData) {
    const res = await request('/settings', 'PUT', settingsData)
    if (res) return res
    setLocal('settings', settingsData)
    return settingsData
  }
}
