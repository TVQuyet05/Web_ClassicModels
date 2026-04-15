# ClassicModels Analytics Dashboard

Một ứng dụng web full-stack nhỏ gọn giúp tìm kiếm, phân tích thống kê và trực quan hóa dữ liệu từ cơ sở dữ liệu mẫu **ClassicModels** (MySQL).

## 🚀 Tính năng chính

1. **Tìm kiếm (Search):** Tìm kiếm đơn hàng theo tên khách hàng và lọc theo khoảng thời gian.
2. **Phân tích thống kê (Aggregation):**
   - Thống kê doanh thu theo khách hàng (Top 10).
   - Thống kê doanh thu theo thời gian (Tháng/Năm).
   - Thống kê doanh thu theo sản phẩm.
3. **Bảng Pivot (Pivot Table):** Xử lý và hiển thị dữ liệu doanh thu dạng pivot (Khách hàng × Tháng).
4. **Trực quan hóa (Data Visualization):** Sử dụng thư viện Chart.js để vẽ biểu đồ cột (Bar Chart) và biểu đồ đường (Line Chart) sinh động, trực quan.

## 🛠️ Công nghệ sử dụng

**Backend:**
- **[FastAPI](https://fastapi.tiangolo.com/):** Web framework hiện đại, tốc độ cao để xây dựng API con.
- **[SQLAlchemy](https://www.sqlalchemy.org/):** ORM mạnh mẽ để truy vấn Database.
- **[Pydantic](https://docs.pydantic.dev/):** Kiểm tra và xác thực dữ liệu (schemas).
- **[PyMySQL](https://pymysql.readthedocs.io/) & [Cryptography](https://cryptography.io/):** MySQL driver hỗ trợ `caching_sha2_password` auth.

**Frontend:**
- **HTML/CSS/Vanilla JavaScript:** Xây dựng giao diện cơ bản, sạch sẽ.
- **[Chart.js](https://www.chartjs.org/):** Vẽ đồ thị.
- **[Jinja2](https://jinja.palletsprojects.com/):** Template engine được tích hợp để render HTML trực tiếp từ FastAPI.

**Database:**
- **MySQL:** Chạy thông qua Docker với dữ liệu của ClassicModels.

## 📂 Cấu trúc thư mục
```text
Classic_model_Statistic/
├── app/
│   ├── api/          # Định nghĩa các Route, RESTful API
│   ├── crud/         # Logic thao tác và truy vấn cơ sở dữ liệu
│   ├── models/       # Định nghĩa các mô hình bảng (SQLAlchemy)
│   ├── schemas/      # Định nghĩa dạng dữ liệu Input/Output (Pydantic)
│   ├── services/     # Tầng xử lý nghiệp vụ (Format Data, Pivot)
│   ├── database.py   # Cấu hình kết nối MySQL và cấp phát Session
│   └── main.py       # Điểm bắt đầu (Entry point) của ứng dụng
├── frontend/
│   ├── static/       # Chứa JS, CSS tĩnh
│   └── templates/    # Chứa file HTML (Jinja2)
├── .gitignore
├── requirements.txt  # Danh sách thư viện cần thiết
└── README.md
```

## ⚙️ Hướng dẫn cài đặt và chạy ứng dụng

**Bước 1: Chuẩn bị Cơ sở dữ liệu**
- Đảm bảo MySQL server (hoặc Docker) đang chạy tại `localhost:3306`.
- Tài khoản: `root` / Mật khẩu: `123456`.
- Phải có sẵn Database tên là `classicmodels` cùng dữ liệu chuẩn.

**Bước 2: Cài đặt thư viện**
Tạo môi trường ảo (Virtual Environment hoặc Conda) sau đó chạy:
```bash
pip install -r requirements.txt
```

**Bước 3: Khởi động Server**
```bash
uvicorn app.main:app --reload
```

**Bước 4: Trải nghiệm**
- Giao diện Dashboard chính: [http://localhost:8000](http://localhost:8000)
- Tương tác với API (Swagger UI): [http://localhost:8000/docs](http://localhost:8000/docs)
