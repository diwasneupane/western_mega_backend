# Education Management Backend API

A comprehensive education management system backend built with Node.js, Express.js, and MongoDB. This API provides role-based authentication and management for administrators, teachers, and students with complete CRUD operations, file uploads, and grade management.

## 🚀 Features

- **🔐 Role-based Authentication** (Admin, Teacher, Student)
- **👥 User Management** with comprehensive profile system
- **📚 Course Management** with enrollment capabilities
- **📊 Result Management** with automated GPA calculation
- **📁 File Upload System** (Avatars, Documents, Course Materials)
- **📖 Complete API Documentation** with Swagger UI
- **✅ Input Validation** and comprehensive error handling
- **🎯 RESTful API Design** with proper HTTP status codes
- **🌱 Database Seeding** with sample data for testing

## 🛠 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) with bcrypt
- **File Upload**: Multer with file type validation
- **Documentation**: Swagger/OpenAPI 3.0
- **Validation**: Express-validator with custom middleware
- **Security**: Helmet, CORS, Rate limiting

## 📁 Project Structure

```
education-backend/
├── package.json              # Dependencies and scripts
├── server.js                 # Main server file
├── .env.example             # Environment variables template
├── .gitignore               # Git ignore rules
├── README.md                # Main documentation
├── setup.sh                 # Quick setup script
├── uploads/                 # File upload directory
│   ├── avatars/            # User profile pictures
│   ├── documents/          # User documents
│   └── course-materials/   # Course-related files
├── config/
│   ├── database.js         # Database configuration
│   └── swagger.js          # Swagger/OpenAPI configuration
├── models/
│   ├── User.js             # User authentication model
│   ├── Profile.js          # User profile model
│   ├── Course.js           # Course management model
│   └── Result.js           # Academic results model
├── controllers/
│   ├── authController.js   # Authentication logic
│   ├── userController.js   # User management
│   ├── profileController.js # Profile management
│   ├── courseController.js # Course operations
│   └── resultController.js # Result/grade management
├── routes/
│   ├── authRoutes.js       # Authentication endpoints
│   ├── userRoutes.js       # User CRUD operations
│   ├── profileRoutes.js    # Profile management
│   ├── courseRoutes.js     # Course operations
│   └── resultRoutes.js     # Results and grading
├── middleware/
│   ├── auth.js             # JWT authentication
│   ├── errorHandler.js     # Global error handling
│   ├── validation.js       # Input validation rules
│   └── upload.js           # File upload handling
├── utils/
│   └── helpers.js          # Utility functions
├── seeds/
│   └── seedData.js         # Database seeding script
└── docs/
    └── STUDENT_API.md      # Student-specific API docs
```

## ⚡ Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd education-backend
npm install
```

### 2. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/education_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

### 3. Create Upload Directories

```bash
mkdir -p uploads/avatars uploads/documents uploads/course-materials
```

### 4. Start MongoDB

Make sure MongoDB is running on your system or provide a MongoDB Atlas URI.

### 5. Seed Database (Optional)

```bash
node seeds/seedData.js
```

### 6. Run the Application

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

## 🎯 API Access

Once running, access these endpoints:

- **🏠 API Base**: `http://localhost:3000`
- **📖 Swagger Documentation**: `http://localhost:3000/api-docs`
- **💓 Health Check**: `http://localhost:3000/health`

## 🧪 Sample Credentials

After running the seed script, use these credentials:

| Role        | Email                           | Password    |
| ----------- | ------------------------------- | ----------- |
| **Admin**   | admin@college.edu               | Admin123!   |
| **Teacher** | john.smith@college.edu          | Teacher123! |
| **Student** | alice.brown@student.college.edu | Student123! |

## 📊 Database Schema

### User Model

```javascript
{
  username: String,        // Unique identifier
  email: String,          // Login credential
  password: String,       // Hashed with bcrypt
  role: Enum,            // 'admin', 'teacher', 'student'
  firstName: String,     // User's first name
  lastName: String,      // User's last name
  isActive: Boolean,     // Account status
  lastLogin: Date        // Last login timestamp
}
```

### Profile Model

```javascript
{
  user: ObjectId,              // Reference to User
  avatar: String,              // Profile picture path
  bio: String,                 // Personal description
  dateOfBirth: Date,          // Birth date
  phone: String,              // Contact number
  address: Object,            // Complete address
  socialLinks: Object,        // LinkedIn, GitHub, etc.

  // Student-specific
  studentId: String,          // Unique student identifier
  enrollmentDate: Date,       // When student enrolled
  currentSemester: Number,    // Current semester (1-10)

  // Teacher-specific
  employeeId: String,         // Unique employee identifier
  department: String,         // Teaching department
  qualification: String,      // Educational background
  experience: Number,         // Years of experience

  // Common fields
  skills: [String],           // List of skills
  interests: [String],        // Personal interests
  documents: [Object]         // Uploaded documents
}
```

### Course Model

```javascript
{
  title: String,              // Course name
  description: String,        // Detailed description
  courseCode: String,         // Unique course identifier
  credits: Number,            // Credit hours (1-10)
  duration: Number,           // Duration in weeks
  teacher: ObjectId,          // Reference to teacher
  category: String,           // Course category
  level: Enum,               // 'beginner', 'intermediate', 'advanced'
  startDate: Date,           // Course start date
  endDate: Date,             // Course end date
  maxStudents: Number,       // Maximum enrollment capacity
  enrolledStudents: [Object], // Enrolled students with status
  syllabus: [Object],        // Weekly topics and descriptions
  assessments: [Object],     // Assignments, exams, projects
  materials: [Object],       // Course materials and resources
  isActive: Boolean          // Course availability status
}
```

### Result Model

```javascript
{
  student: ObjectId,          // Reference to student
  course: ObjectId,           // Reference to course
  assessments: [Object],      // Individual assessment results
  overallGrade: String,       // Final letter grade (A+ to F)
  overallPercentage: Number,  // Final percentage (0-100)
  totalMarks: Number,         // Total marks obtained
  maxTotalMarks: Number,      // Maximum possible marks
  semester: Number,           // Semester number (1-10)
  academicYear: String,       // Format: "2024-2025"
  status: Enum,              // 'pass', 'fail', 'incomplete'
  completionDate: Date,      // When course was completed
  remarks: String            // Additional comments
}
```

## 🔗 API Endpoints Overview

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-password` - Change password
- `POST /api/auth/logout` - Logout user

### User Management (Admin)

- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/role/:role` - Get users by role
- `PATCH /api/users/:id/toggle-status` - Activate/deactivate user

### Profile Management

- `GET /api/profiles/:id` - Get user profile
- `PUT /api/profiles/:id` - Update profile
- `POST /api/profiles/:id/avatar` - Upload profile picture
- `DELETE /api/profiles/:id/avatar` - Remove profile picture
- `POST /api/profiles/:id/documents` - Upload document
- `DELETE /api/profiles/:id/documents/:documentId` - Delete document

### Course Management

- `GET /api/courses` - List all courses
- `POST /api/courses` - Create new course
- `GET /api/courses/:id` - Get course details
- `PUT /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete course
- `POST /api/courses/:id/enroll` - Enroll student
- `DELETE /api/courses/:id/students/:studentId` - Remove student
- `GET /api/courses/teacher/:teacherId` - Get teacher's courses
- `GET /api/courses/student/:studentId/enrolled` - Get student's courses

### Results & Grading

- `GET /api/results` - List all results
- `POST /api/results` - Create result
- `GET /api/results/:id` - Get result details
- `PUT /api/results/:id` - Update result
- `DELETE /api/results/:id` - Delete result
- `GET /api/results/student/:studentId` - Get student results
- `GET /api/results/course/:courseId` - Get course results
- `POST /api/results/:id/assessments` - Add assessment
- `GET /api/results/student/:studentId/gpa` - Calculate GPA

## 👨‍🎓 Student-Specific APIs

For detailed student API documentation, see [Student API Documentation](docs/STUDENT_API.md)

## 🔒 Security Features

- **JWT Authentication** with secure token generation
- **Password Hashing** using bcrypt with salt rounds
- **Role-based Access Control** with middleware protection
- **Input Validation** using express-validator
- **File Upload Security** with type and size restrictions
- **Rate Limiting** to prevent abuse (100 requests/15min)
- **CORS Configuration** for cross-origin requests
- **Security Headers** using Helmet
- **Error Handling** without sensitive data exposure

## 📁 File Upload System

The system supports secure file uploads with the following features:

### Supported File Types

- **Avatars**: JPEG, PNG images (max 10MB)
- **Documents**: PDF, DOC, DOCX, TXT files (max 10MB)
- **Course Materials**: Various formats including documents, images, videos

### Upload Directories

- `uploads/avatars/` - User profile pictures
- `uploads/documents/` - User documents (transcripts, certificates)
- `uploads/course-materials/` - Course-related files

### Security Features

- File type validation based on MIME types
- File size limits to prevent abuse
- Unique filename generation to prevent conflicts
- Path sanitization to prevent directory traversal

## 🧪 Testing & Development

### Database Seeding

The seed script creates realistic test data:

- **10 Users**: 2 admins, 3 teachers, 5 students
- **Complete Profiles**: Role-specific information
- **5 Courses**: Various subjects and difficulty levels
- **Realistic Results**: Multiple assessments with grades

```bash
# Run seeding
node seeds/seedData.js

# Clear database and reseed
node seeds/seedData.js
```

### API Testing

1. **Start the server**: `npm run dev`
2. **Open Swagger UI**: `http://localhost:3000/api-docs`
3. **Login with sample credentials**
4. **Copy JWT token** from login response
5. **Use "Authorize" button** in Swagger UI to set token
6. **Test endpoints** directly in the browser

## 🎯 Grade Calculation System

### Automatic Grade Assignment

- **A+ (95-100%)**: Exceptional performance
- **A (90-94%)**: Excellent performance
- **A- (85-89%)**: Very good performance
- **B+ (80-84%)**: Good performance
- **B (75-79%)**: Satisfactory performance
- **B- (70-74%)**: Fair performance
- **C+ (65-69%)**: Below average
- **C (60-64%)**: Poor performance
- **C- (55-59%)**: Very poor performance
- **D (40-54%)**: Minimal passing
- **F (0-39%)**: Failing grade

### GPA Calculation

- **4.0 Scale**: A+=4.0, A=4.0, A-=3.7, B+=3.3, B=3.0, etc.
- **Credit-weighted**: Takes course credits into account
- **Semester-based**: Calculate GPA per semester
- **Cumulative**: Overall GPA across all semesters

## 🚀 Deployment

### Environment Setup

```bash
# Production environment
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb://your-production-db
JWT_SECRET=your-super-secure-secret-key
```

### Production Considerations

- Use environment variables for all sensitive data
- Enable MongoDB authentication
- Set up proper logging
- Configure reverse proxy (nginx)
- Enable HTTPS
- Set up monitoring and health checks
- Regular database backups

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Development Guidelines

- Follow RESTful API conventions
- Add comprehensive tests for new features
- Update documentation for API changes
- Use consistent error handling
- Implement proper validation for all inputs
- Follow the existing code structure and naming conventions

## 📞 Support

- **Documentation**: Full Swagger documentation at `/api-docs`
- **Student APIs**: Detailed guide in `docs/STUDENT_API.md`
- **Issues**: Report bugs and feature requests via GitHub Issues
- **Email**: support@your-institution.edu

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Express.js team for the excellent web framework
- MongoDB team for the flexible database
- Swagger team for API documentation tools
- All contributors who helped improve this project

---

**Made with ❤️ for educational institutions worldwide**
