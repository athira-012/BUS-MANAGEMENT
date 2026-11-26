# 🔧 Create .env File - REQUIRED STEP

## ⚠️ Your server is crashing because the `.env` file is missing!

### Step 1: Create the .env file

**Option A: Using Command Line (PowerShell)**
```powershell
cd c:\Users\ASUS\Desktop\Bus
New-Item -Path ".env" -ItemType File -Force
```

**Option B: Using File Explorer**
1. Navigate to `c:\Users\ASUS\Desktop\Bus`
2. Right-click → New → Text Document
3. Rename it to `.env` (remove the .txt extension)
   - If you can't see file extensions, enable them in File Explorer → View → File name extensions

### Step 2: Add Configuration to .env

Open the `.env` file in any text editor and paste this content:

```env
# MongoDB Connection - REPLACE <db_password> with your actual MongoDB Atlas password
MONGODB_URI=mongodb+srv://devuvijayan:<db_password>@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0

# JWT Secret - Use a strong random string
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345

# Server Port
PORT=5000

# Node Environment
NODE_ENV=development
```

### Step 3: Replace `<db_password>` with your actual password

⚠️ **CRITICAL:** In the `MONGODB_URI` line, replace `<db_password>` with your actual MongoDB Atlas password.

Example:
```env
# If your password is "MyPass123"
MONGODB_URI=mongodb+srv://devuvijayan:MyPass123@cluster0.dtq9lpi.mongodb.net/busTckr?retryWrites=true&w=majority&appName=Cluster0
```

### Step 4: Verify MongoDB Atlas Settings

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Navigate to your cluster → Network Access
3. **Add your IP address** or use `0.0.0.0/0` (allows all IPs - for development only)
4. Verify your database user credentials

### Step 5: Save and Run

After creating the `.env` file with correct credentials:

```powershell
npm run dev:full
```

---

## ✅ What I Fixed

1. **Admin Restriction** - Only ONE admin can register now
2. **Better Error Messages** - Clear MongoDB connection troubleshooting
3. **Faster Timeout** - Connection fails faster (5s instead of 30s)

---

## 🔍 How to Check if .env Exists

```powershell
cd c:\Users\ASUS\Desktop\Bus
Get-ChildItem -Force .env
```

If it shows the file, you're good! If not, create it using Step 1 above.
