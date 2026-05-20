const express = require('express');
const sql = require('mssql');
const cors = require('cors');
const app = express();

app.use(express.json());
app.use(cors());

// Cấu hình dùng tài khoản SA để dứt điểm lỗi "Login failed for user ''"
const config = {
    server: 'localhost', 
    database: 'SneakerStore',
    user: 'sa',           
    password: '123456',   
    port: 1433,
    options: {
        encrypt: false, 
        trustServerCertificate: true,
        connectTimeout: 30000,
        enableArithAbort: true
    }
};

app.post('/login', async (req, res) => {
    try {
        console.log("-----------------------------------------");
        console.log("📩 Đang xử lý đăng nhập cho:", req.body.email);
        
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input('email', sql.NVarChar, req.body.email)
            .input('pass', sql.NVarChar, req.body.password)
            .query("SELECT HoTen, VaiTro FROM NguoiDung WHERE Email = @email AND MatKhau = @pass");

        if (result.recordset.length > 0) {
            const user = result.recordset[0];
            console.log(`✅ THÀNH CÔNG: Chào ${user.HoTen}`);
            res.json({ success: true, user: user });
        } else {
            console.log("❌ THẤT BẠI: Sai Email hoặc Mật khẩu");
            res.json({ success: false, message: "Sai tài khoản hoặc mật khẩu" });
        }
    } catch (err) {
        console.error("🔥 LỖI SQL:", err.message);
        res.status(500).json({ success: false, message: err.message });
    } finally {
        sql.close();
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log("===============================================");
    console.log(`🚀 SERVER SNEAKER ĐANG CHẠY MƯỢT MÀ`);
    console.log(`🔗 Link API: http://localhost:${PORT}/login`);
    console.log("===============================================");
});