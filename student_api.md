# Student API Documentation

This document contains all the API endpoints that students can access in the Education Management System.

## 🔐 Authentication

All student APIs require a Bearer token in the Authorization header:

```
Authorization: Bearer your_jwt_token_here
```

## 👤 Authentication & Profile

### Login

```http
POST /api/auth/login
```

**Body:**

```json
{
  "identifier": "alice.brown@student.college.edu",
  "password": "Student123!"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "user_id",
      "username": "student1",
      "email": "alice.brown@student.college.edu",
      "firstName": "Alice",
      "lastName": "Brown",
      "role": "student",
      "isActive": true
    },
    "token": "jwt_token_here"
  }
}
```

### Get My Profile

```http
GET /api/auth/me
```

**Response:**

```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "firstName": "Alice",
      "lastName": "Brown",
      "email": "alice.brown@student.college.edu",
      "role": "student",
      "profile": {
        "studentId": "STU123456789",
        "bio": "Computer Science student passionate about web development",
        "currentSemester": 3,
        "enrollmentDate": "2023-09-01",
        "skills": ["JavaScript", "Python", "React"],
        "interests": ["Programming", "AI", "Web Development"]
      }
    }
  }
}
```

### Update Password

```http
PUT /api/auth/update-password
```

**Body:**

```json
{
  "currentPassword": "Student123!",
  "newPassword": "NewPassword123!"
}
```

## 📝 Profile Management

### Get My Profile Details

```http
GET /api/profiles/{my_user_id}
```

**Response:**

```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "profile": {
      "_id": "profile_id",
      "user": {
        "firstName": "Alice",
        "lastName": "Brown",
        "email": "alice.brown@student.college.edu",
        "role": "student"
      },
      "avatar": "uploads/avatars/avatar-123456.jpg",
      "bio": "Computer Science student passionate about web development",
      "dateOfBirth": "2001-05-15",
      "phone": "+1234567890",
      "address": {
        "street": "123 Student St",
        "city": "College Town",
        "state": "CA",
        "country": "USA",
        "zipCode": "12345"
      },
      "socialLinks": {
        "linkedin": "https://linkedin.com/in/alice-brown",
        "github": "https://github.com/alicebrown"
      },
      "studentId": "STU123456789",
      "currentSemester": 3,
      "enrollmentDate": "2023-09-01",
      "skills": ["JavaScript", "Python", "React", "Node.js"],
      "interests": ["Programming", "AI", "Web Development", "Gaming"]
    }
  }
}
```

### Update My Profile

```http
PUT /api/profiles/{my_user_id}
```

**Body:**

```json
{
  "bio": "Updated bio about myself",
  "phone": "+1234567890",
  "dateOfBirth": "2001-05-15",
  "address": {
    "street": "123 New Street",
    "city": "New City",
    "state": "CA",
    "country": "USA",
    "zipCode": "54321"
  },
  "socialLinks": {
    "linkedin": "https://linkedin.com/in/alice-brown",
    "github": "https://github.com/alicebrown",
    "website": "https://alice-portfolio.com"
  },
  "skills": ["JavaScript", "Python", "React", "Node.js", "MongoDB"],
  "interests": ["Programming", "AI", "Web Development", "Gaming", "Music"],
  "currentSemester": 4
}
```

### Upload Avatar

```http
POST /api/profiles/{my_user_id}/avatar
Content-Type: multipart/form-data
```

**Body:**

- `avatar`: Image file (JPEG, PNG, max 10MB)

### Upload Document

```http
POST /api/profiles/{my_user_id}/documents
Content-Type: multipart/form-data
```

**Body:**

- `document`: Document file (PDF, DOC, DOCX, TXT)
- `name`: Document name
- `description`: Document description

## 📚 Courses

### Get All Available Courses

```http
GET /api/courses?page=1&limit=10&level=beginner&category=Computer Science
```

**Query Parameters:**

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `category`: Filter by category
- `level`: beginner, intermediate, advanced
- `search`: Search by title or description
- `status`: upcoming, ongoing, completed

**Response:**

```json
{
  "success": true,
  "message": "Courses retrieved successfully",
  "data": [
    {
      "_id": "course_id",
      "title": "Introduction to Computer Science",
      "description": "A comprehensive introduction to computer science fundamentals",
      "courseCode": "CS101",
      "credits": 4,
      "duration": 16,
      "category": "Computer Science",
      "level": "beginner",
      "startDate": "2024-01-15",
      "endDate": "2024-05-15",
      "teacher": {
        "_id": "teacher_id",
        "firstName": "John",
        "lastName": "Smith",
        "email": "john.smith@college.edu"
      },
      "enrolledCount": 15,
      "maxStudents": 30,
      "status": "ongoing",
      "isActive": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "pages": 3
  }
}
```

### Get Single Course Details

```http
GET /api/courses/{course_id}
```

**Response:**

```json
{
  "success": true,
  "message": "Course retrieved successfully",
  "data": {
    "course": {
      "_id": "course_id",
      "title": "Introduction to Computer Science",
      "description": "A comprehensive introduction to computer science fundamentals",
      "courseCode": "CS101",
      "credits": 4,
      "duration": 16,
      "category": "Computer Science",
      "level": "beginner",
      "startDate": "2024-01-15",
      "endDate": "2024-05-15",
      "teacher": {
        "firstName": "John",
        "lastName": "Smith",
        "email": "john.smith@college.edu"
      },
      "syllabus": [
        {
          "week": 1,
          "topic": "Introduction to Programming",
          "description": "Basic programming concepts and syntax"
        },
        {
          "week": 2,
          "topic": "Variables and Data Types",
          "description": "Understanding different data types"
        }
      ],
      "assessments": [
        {
          "title": "Midterm Exam",
          "type": "exam",
          "maxMarks": 100,
          "dueDate": "2024-03-15",
          "description": "Comprehensive midterm examination"
        }
      ],
      "materials": [
        {
          "title": "Course Textbook",
          "type": "pdf",
          "url": "uploads/materials/textbook.pdf"
        }
      ]
    }
  }
}
```

### Get My Enrolled Courses

```http
GET /api/courses/student/{my_user_id}/enrolled?status=active
```

**Query Parameters:**

- `status`: active, completed, dropped
- `page`: Page number
- `limit`: Items per page

**Response:**

```json
{
  "success": true,
  "message": "Enrolled courses retrieved successfully",
  "data": [
    {
      "_id": "course_id",
      "title": "Introduction to Computer Science",
      "courseCode": "CS101",
      "credits": 4,
      "teacher": {
        "firstName": "John",
        "lastName": "Smith"
      },
      "startDate": "2024-01-15",
      "endDate": "2024-05-15",
      "status": "ongoing"
    }
  ]
}
```

## 📊 Results & Grades

### Get My Results

```http
GET /api/results/student/{my_user_id}?semester=1&academicYear=2024-2025
```

**Query Parameters:**

- `semester`: Filter by semester (1-10)
- `academicYear`: Filter by academic year (YYYY-YYYY)
- `status`: pass, fail, incomplete
- `page`: Page number
- `limit`: Items per page

**Response:**

```json
{
  "success": true,
  "message": "Student results retrieved successfully",
  "data": [
    {
      "_id": "result_id",
      "course": {
        "_id": "course_id",
        "title": "Introduction to Computer Science",
        "courseCode": "CS101",
        "credits": 4
      },
      "assessments": [
        {
          "title": "Assignment 1",
          "type": "assignment",
          "obtainedMarks": 45,
          "maxMarks": 50,
          "percentage": 90,
          "grade": "A",
          "submittedDate": "2024-02-20",
          "feedback": "Excellent work! Great understanding of concepts."
        },
        {
          "title": "Midterm Exam",
          "type": "exam",
          "obtainedMarks": 85,
          "maxMarks": 100,
          "percentage": 85,
          "grade": "A-",
          "submittedDate": "2024-03-15",
          "feedback": "Good performance, minor areas for improvement."
        }
      ],
      "overallGrade": "A-",
      "overallPercentage": 87,
      "totalMarks": 130,
      "maxTotalMarks": 150,
      "semester": 1,
      "academicYear": "2024-2025",
      "status": "pass",
      "remarks": "Excellent progress throughout the semester."
    }
  ]
}
```

### Get Single Result Details

```http
GET /api/results/{result_id}
```

**Note:** Students can only access their own results.

### Calculate My GPA

```http
GET /api/results/student/{my_user_id}/gpa?semester=1&academicYear=2024-2025
```

**Response:**

```json
{
  "success": true,
  "message": "GPA calculated successfully",
  "data": {
    "gpa": 3.67,
    "semester": 1,
    "academicYear": "2024-2025"
  }
}
```

## 🔍 Additional Student Features

### Search Courses

```http
GET /api/courses?search=computer&level=beginner
```

### Get Course by Teacher

```http
GET /api/courses/teacher/{teacher_id}
```

### View Teachers (Read-only)

```http
GET /api/users/role/teacher
```

## 📱 Common Response Formats

### Success Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "meta": { ... }
}
```

### Error Response

```json
{
  "success": false,
  "error": "Error message here"
}
```

### Validation Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email",
      "value": "invalid-email"
    }
  ]
}
```

## 🚨 Important Notes

1. **Authentication Required**: All APIs require a valid JWT token
2. **Rate Limiting**: Maximum 100 requests per 15 minutes per IP
3. **File Upload Limits**: Maximum 10MB per file
4. **Pagination**: Most list endpoints support pagination
5. **Data Access**: Students can only access their own data
6. **CORS Enabled**: Cross-origin requests are supported

## 🧪 Testing with Sample Data

Use these credentials to test the student APIs:

```json
{
  "email": "alice.brown@student.college.edu",
  "password": "Student123!"
}
```

After login, use the returned JWT token for all subsequent requests.
