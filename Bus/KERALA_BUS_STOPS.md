# Kerala Bus Stops - Complete List

## 🚏 All Available Bus Stops

The system now includes **17 bus stops** along the Kerala route. These stops will be available in the registration form dropdown.

---

## 📍 Bus Stop Details

### 1. Mookkannoor
- **Stop Code:** MKR01
- **Location:** 10.1500°N, 76.3500°E
- **Address:** Mookkannoor, Kerala

### 2. Kokkunney
- **Stop Code:** KKN01
- **Location:** 10.1600°N, 76.3600°E
- **Address:** Kokkunney, Kerala

### 3. Angamaly
- **Stop Code:** ANG01
- **Location:** 10.1910°N, 76.3870°E
- **Address:** Angamaly, Kerala

### 4. Karukutty
- **Stop Code:** KRK01
- **Location:** 10.1750°N, 76.3750°E
- **Address:** Karukutty, Kerala

### 5. Nedumbassery
- **Stop Code:** NDB01
- **Location:** 10.1520°N, 76.3910°E
- **Address:** Nedumbassery, Kerala
- **Note:** Near Cochin International Airport

### 6. Manjapra
- **Stop Code:** MJP01
- **Location:** 10.0200°N, 76.4800°E
- **Address:** Manjapra, Kerala

### 7. Vappala
- **Stop Code:** VPL01
- **Location:** 10.1100°N, 76.3900°E
- **Address:** Vappala, Kerala

### 8. Puliyanam
- **Stop Code:** PLY01
- **Location:** 10.1300°N, 76.4000°E
- **Address:** Puliyanam, Kerala

### 9. Kidangoor
- **Stop Code:** KDG01
- **Location:** 10.1400°N, 76.4100°E
- **Address:** Kidangoor, Kerala

### 10. Kalady
- **Stop Code:** KLD01
- **Location:** 10.1670°N, 76.4500°E
- **Address:** Kalady, Kerala
- **Note:** Birthplace of Adi Shankaracharya

### 11. Malayattoor
- **Stop Code:** MLY01
- **Location:** 10.1800°N, 76.5200°E
- **Address:** Malayattoor, Kerala
- **Note:** Famous pilgrimage center

### 12. Thumboormuzhi
- **Stop Code:** TMZ01
- **Location:** 10.2900°N, 76.5800°E
- **Address:** Thumboormuzhi, Kerala
- **Note:** Scenic location with butterfly garden

### 13. Athirappilly
- **Stop Code:** ATH01
- **Location:** 10.2850°N, 76.5700°E
- **Address:** Athirappilly, Kerala
- **Note:** Near Athirappilly Waterfalls

### 14. Vazhachal
- **Stop Code:** VZC01
- **Location:** 10.3100°N, 76.5900°E
- **Address:** Vazhachal, Kerala
- **Note:** Near Vazhachal Waterfalls

### 15. Paniyeli Poru
- **Stop Code:** PNP01
- **Location:** 10.2700°N, 76.5500°E
- **Address:** Paniyeli Poru, Kerala

### 16. Illithodu
- **Stop Code:** ILT01
- **Location:** 10.2600°N, 76.5400°E
- **Address:** Illithodu, Kerala

### 17. Angamaly Church
- **Stop Code:** ANC01
- **Location:** 10.1920°N, 76.3880°E
- **Address:** Angamaly Church, Kerala
- **Note:** Near St. George Forane Church

---

## 🗺️ Route Map

The bus route covers major locations in Ernakulam district, Kerala:

```
Mookkannoor → Kokkunney → Angamaly → Karukutty → Nedumbassery
    ↓
Manjapra → Vappala → Puliyanam → Kidangoor → Kalady
    ↓
Malayattoor → Thumboormuzhi → Athirappilly → Vazhachal
    ↓
Paniyeli Poru → Illithodu → Angamaly Church
```

---

## 📱 How Students Select Stops

### During Registration:

1. Student fills registration form
2. Reaches "Preferred Bus Stop" dropdown
3. Sees all 17 stops listed as:
   ```
   Mookkannoor (MKR01)
   Kokkunney (KKN01)
   Angamaly (ANG01)
   Karukutty (KRK01)
   Nedumbassery (NDB01)
   Manjapra (MJP01)
   Vappala (VPL01)
   Puliyanam (PLY01)
   Kidangoor (KDG01)
   Kalady (KLD01)
   Malayattoor (MLY01)
   Thumboormuzhi (TMZ01)
   Athirappilly (ATH01)
   Vazhachal (VZC01)
   Paniyeli Poru (PNP01)
   Illithodu (ILT01)
   Angamaly Church (ANC01)
   ```
4. Selects nearest stop
5. Registration complete with stop preference saved

---

## 🚌 Bus Details

**Bus Name:** Kerala Express  
**Bus Number:** BUS001  
**Capacity:** 40 students  
**Route:** All 17 stops  
**Starting Point:** Angamaly (Central location)

---

## 🎯 Usage in System

### For Students:
- Select preferred stop during registration
- View stop on live location map
- See stop in profile

### For Warden:
- See student's preferred stop during seat allocation
- Can confirm or change stop if needed
- Allocate students to appropriate bus based on stop

### For Driver:
- View students grouped by stops
- See stop locations on route
- Navigate to each stop in sequence

### For Admin:
- View all stops with student count
- Add new stops if needed
- Manage stop locations and details

---

## 📊 Stop Statistics (After Seeding)

After running `npm run seed`, the database will have:
- ✅ 17 bus stops created
- ✅ All stops assigned to Kerala Express bus route
- ✅ Sample students assigned to various stops
- ✅ GPS coordinates for all stops
- ✅ Stops available in registration dropdown

---

## 🔄 To Apply These Changes

1. **Run the seed script:**
   ```bash
   npm run seed
   ```

2. **This will:**
   - Clear existing data
   - Create all 17 Kerala bus stops
   - Create Kerala Express bus with these stops
   - Create sample users
   - Assign students to various stops

3. **Test registration:**
   - Go to http://localhost:3000/register
   - Select role: Student
   - Fill details
   - See all 17 stops in "Preferred Bus Stop" dropdown
   - Select your nearest stop
   - Complete registration

---

## 📍 GPS Coordinates Reference

All coordinates are in decimal degrees format (WGS84):

| Stop Name | Latitude | Longitude |
|-----------|----------|-----------|
| Mookkannoor | 10.1500 | 76.3500 |
| Kokkunney | 10.1600 | 76.3600 |
| Angamaly | 10.1910 | 76.3870 |
| Karukutty | 10.1750 | 76.3750 |
| Nedumbassery | 10.1520 | 76.3910 |
| Manjapra | 10.0200 | 76.4800 |
| Vappala | 10.1100 | 76.3900 |
| Puliyanam | 10.1300 | 76.4000 |
| Kidangoor | 10.1400 | 76.4100 |
| Kalady | 10.1670 | 76.4500 |
| Malayattoor | 10.1800 | 76.5200 |
| Thumboormuzhi | 10.2900 | 76.5800 |
| Athirappilly | 10.2850 | 76.5700 |
| Vazhachal | 10.3100 | 76.5900 |
| Paniyeli Poru | 10.2700 | 76.5500 |
| Illithodu | 10.2600 | 76.5400 |
| Angamaly Church | 10.1920 | 76.3880 |

---

## ✅ All Set!

Your College Bus Tracker now has all Kerala bus stops integrated. Students can select their nearest stop during registration, and the system will use this information for:

- Seat allocation by warden
- Route planning
- Live location tracking
- Attendance management by stop

**Ready to use! 🎉**
