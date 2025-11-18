# Pet Marketplace Backend

Express.js backend API สำหรับ Pet Marketplace - ระบบตลาดออนไลน์สัตว์เลี้ยง

## 🚀 Features

- **Authentication**: JWT-based authentication
- **Listings Management**: CRUD operations for pet listings
- **Image Upload**: File upload with validation
- **Messaging System**: Chat between buyers and sellers
- **Search & Filter**: Advanced search and filtering
- **Security**: Rate limiting, input validation, CORS

## 📋 Requirements

- Node.js 18+
- PostgreSQL 14+
- npm หรือ yarn

## 🛠️ Installation

1. **Clone และเข้าโฟลเดอร์**
```bash
cd pet-marketplace-backend
npm install
```

2. **ตั้งค่า Database**
```bash
# สร้างฐานข้อมูล PostgreSQL
createdb pet_marketplace

# รัน migration
psql -d pet_marketplace -f migrations/001_create_tables.sql
```

3. **สร้างไฟล์ .env**
```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=pet_marketplace
DB_USER=postgres
DB_PASSWORD=password

JWT_SECRET=your-super-secret-jwt-key-here
```

4. **รันเซิร์ฟเวอร์**
```bash
npm run dev
```

## 📚 API Documentation

### Authentication
```
POST /api/auth/register - สมัครสมาชิก
POST /api/auth/login    - เข้าสู่ระบบ
GET  /api/auth/me       - ดูข้อมูลผู้ใช้
POST /api/auth/logout   - ออกจากระบบ
```

### Listings
```
GET    /api/listings           - ดูสินค้าทั้งหมด (with filters)
POST   /api/listings           - สร้างประกาศใหม่
GET    /api/listings/:id       - ดูประกาศเดี่ยว
PUT    /api/listings/:id       - แก้ไขประกาศ
DELETE /api/listings/:id       - ลบประกาศ
GET    /api/listings/user/my   - ดูประกาศของฉัน
```

### Messages
```
GET  /api/messages/conversations  - ดูบทสนทนาทั้งหมด
GET  /api/messages/:listingId     - ดูข้อความสำหรับประกาศ
POST /api/messages                - ส่งข้อความ
```

### Upload
```
POST /api/upload/image   - อัปโหลดรูปเดี่ยว
POST /api/upload/images  - อัปโหลดรูปหลายรูป
```

### Categories
```
GET /api/categories - ดูหมวดหมู่ทั้งหมด
```

## 🔐 Authentication

ใช้ JWT token ใน Authorization header:
```
Authorization: Bearer <your-token>
```

## 🗃️ Database Schema

```sql
-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(255),
    email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listings table
CREATE TABLE listings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    price DECIMAL(10,2),
    condition VARCHAR(50),
    location VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    views INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Listing Images table
CREATE TABLE listing_images (
    id SERIAL PRIMARY KEY,
    listing_id INTEGER REFERENCES listings(id) ON DELETE CASCADE,
    image_url VARCHAR(255),
    is_primary BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Messages table
CREATE TABLE messages (
    id SERIAL PRIMARY KEY,
    listing_id INTEGER REFERENCES listings(id),
    sender_id INTEGER REFERENCES users(id),
    receiver_id INTEGER REFERENCES users(id),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔧 Development

```bash
# Development mode
npm run dev

# Production mode
npm start

# Run tests
npm test
```

## 📁 Project Structure

```
pet-marketplace-backend/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   └── auth.js              # Authentication middleware
├── routes/
│   ├── auth.js              # Authentication routes
│   ├── listings.js          # Listings routes
│   ├── messages.js          # Messages routes
│   ├── upload.js            # Upload routes
│   └── categories.js        # Categories routes
├── migrations/
│   └── 001_create_tables.sql # Database migrations
├── uploads/                 # Uploaded files
├── server.js                # Main server file
└── package.json
```

## 🚀 Deployment

### Using PM2
```bash
npm install -g pm2
pm2 start server.js --name pet-marketplace-api
```

### Using Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

## 🧪 Testing

```bash
# Unit tests
npm test

# Integration tests
npm run test:integration

# API tests with Postman/Insomnia
```

## 🔒 Security Features

- **Helmet**: Security headers
- **Rate Limiting**: API rate limiting
- **Input Validation**: Request validation
- **CORS**: Cross-origin resource sharing
- **JWT**: Secure authentication
- **bcrypt**: Password hashing

## 📊 Performance

- **Compression**: Gzip compression
- **Database Indexing**: Optimized queries
- **Connection Pooling**: PostgreSQL connection pool
- **File Upload**: Multer with size limits

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit your changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License 