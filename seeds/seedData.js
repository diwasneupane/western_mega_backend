const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Import models
const User = require("../models/User");
const Profile = require("../models/Profile");
const Course = require("../models/Course");
const Result = require("../models/Result");

// Sample data
const seedUsers = [
  // Admin Users
  {
    username: "admin",
    email: "admin@college.edu",
    password: "Admin123!",
    firstName: "System",
    lastName: "Administrator",
    role: "admin",
    isActive: true,
  },
  {
    username: "superadmin",
    email: "superadmin@college.edu",
    password: "Super123!",
    firstName: "Super",
    lastName: "Admin",
    role: "admin",
    isActive: true,
  },

  // Teacher Users
  {
    username: "teacher1",
    email: "john.smith@college.edu",
    password: "Teacher123!",
    firstName: "John",
    lastName: "Smith",
    role: "teacher",
    isActive: true,
  },
  {
    username: "teacher2",
    email: "sarah.johnson@college.edu",
    password: "Teacher123!",
    firstName: "Sarah",
    lastName: "Johnson",
    role: "teacher",
    isActive: true,
  },
  {
    username: "teacher3",
    email: "mike.wilson@college.edu",
    password: "Teacher123!",
    firstName: "Mike",
    lastName: "Wilson",
    role: "teacher",
    isActive: true,
  },

  // Student Users
  {
    username: "student1",
    email: "alice.brown@student.college.edu",
    password: "Student123!",
    firstName: "Alice",
    lastName: "Brown",
    role: "student",
    isActive: true,
  },
  {
    username: "student2",
    email: "bob.davis@student.college.edu",
    password: "Student123!",
    firstName: "Bob",
    lastName: "Davis",
    role: "student",
    isActive: true,
  },
  {
    username: "student3",
    email: "charlie.miller@student.college.edu",
    password: "Student123!",
    firstName: "Charlie",
    lastName: "Miller",
    role: "student",
    isActive: true,
  },
  {
    username: "student4",
    email: "diana.garcia@student.college.edu",
    password: "Student123!",
    firstName: "Diana",
    lastName: "Garcia",
    role: "student",
    isActive: true,
  },
  {
    username: "student5",
    email: "evan.martinez@student.college.edu",
    password: "Student123!",
    firstName: "Evan",
    lastName: "Martinez",
    role: "student",
    isActive: true,
  },
];

const seedCourses = [
  {
    title: "Introduction to Computer Science",
    description:
      "A comprehensive introduction to computer science fundamentals, covering programming basics, algorithms, and data structures.",
    courseCode: "CS101",
    credits: 4,
    duration: 16,
    category: "Computer Science",
    level: "beginner",
    startDate: new Date("2024-01-15"),
    endDate: new Date("2024-05-15"),
    maxStudents: 30,
    syllabus: [
      {
        week: 1,
        topic: "Introduction to Programming",
        description: "Basic programming concepts and syntax",
      },
      {
        week: 2,
        topic: "Variables and Data Types",
        description: "Understanding different data types and variable usage",
      },
      {
        week: 3,
        topic: "Control Structures",
        description: "If statements, loops, and conditional logic",
      },
    ],
    assessments: [
      {
        title: "Midterm Exam",
        type: "exam",
        maxMarks: 100,
        dueDate: new Date("2024-03-15"),
        description: "Comprehensive midterm examination",
      },
      {
        title: "Programming Assignment 1",
        type: "assignment",
        maxMarks: 50,
        dueDate: new Date("2024-02-20"),
        description: "Basic programming exercises",
      },
    ],
  },
  {
    title: "Database Management Systems",
    description:
      "Learn about database design, SQL, and database management concepts.",
    courseCode: "CS201",
    credits: 3,
    duration: 16,
    category: "Computer Science",
    level: "intermediate",
    startDate: new Date("2024-01-15"),
    endDate: new Date("2024-05-15"),
    maxStudents: 25,
    syllabus: [
      {
        week: 1,
        topic: "Database Fundamentals",
        description: "Introduction to database concepts",
      },
      {
        week: 2,
        topic: "Entity-Relationship Model",
        description: "Database design using ER diagrams",
      },
    ],
  },
  {
    title: "Web Development Fundamentals",
    description:
      "Learn HTML, CSS, JavaScript and modern web development practices.",
    courseCode: "CS301",
    credits: 4,
    duration: 16,
    category: "Computer Science",
    level: "intermediate",
    startDate: new Date("2024-02-01"),
    endDate: new Date("2024-06-01"),
    maxStudents: 35,
    syllabus: [
      {
        week: 1,
        topic: "HTML Basics",
        description: "Structure and semantic HTML",
      },
      {
        week: 2,
        topic: "CSS Styling",
        description: "Styling web pages with CSS",
      },
    ],
  },
  {
    title: "Mathematics for Engineers",
    description: "Advanced mathematics concepts for engineering students.",
    courseCode: "MATH101",
    credits: 4,
    duration: 16,
    category: "Mathematics",
    level: "intermediate",
    startDate: new Date("2024-01-10"),
    endDate: new Date("2024-05-10"),
    maxStudents: 40,
  },
  {
    title: "Business Communication",
    description: "Effective communication skills for business professionals.",
    courseCode: "BUS101",
    credits: 2,
    duration: 12,
    category: "Business",
    level: "beginner",
    startDate: new Date("2024-02-15"),
    endDate: new Date("2024-05-15"),
    maxStudents: 50,
  },
];

// Seed function
async function seedDatabase() {
  try {
    console.log("🌱 Starting database seeding...");

    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/education_db"
    );
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await User.deleteMany({});
    await Profile.deleteMany({});
    await Course.deleteMany({});
    await Result.deleteMany({});

    // Seed Users
    console.log("👥 Seeding users...");
    const users = [];
    for (const userData of seedUsers) {
      const user = new User(userData);
      await user.save();
      users.push(user);
    }
    console.log(`✅ Created ${users.length} users`);

    // Create profiles for all users
    console.log("📝 Creating profiles...");
    let profileCount = 0;
    for (const user of users) {
      const profileData = {
        user: user._id,
        bio: `This is ${user.firstName} ${user.lastName}'s profile.`,
      };

      if (user.role === "student") {
        profileData.studentId = `STU${Date.now() + profileCount}`;
        profileData.enrollmentDate = new Date();
        profileData.currentSemester = Math.floor(Math.random() * 8) + 1;
        profileData.skills = ["JavaScript", "Python", "Problem Solving"];
        profileData.interests = ["Programming", "Technology", "Gaming"];
        profileData.address = {
          city: "Sample City",
          state: "Sample State",
          country: "Sample Country",
          zipCode: "12345",
        };
      } else if (user.role === "teacher") {
        profileData.employeeId = `EMP${Date.now() + profileCount}`;
        profileData.department = user.firstName.includes("John")
          ? "Computer Science"
          : user.firstName.includes("Sarah")
          ? "Mathematics"
          : "Business";
        profileData.qualification = "PhD in Computer Science";
        profileData.experience = Math.floor(Math.random() * 15) + 5;
        profileData.skills = ["Teaching", "Research", "Programming"];
      }

      const profile = new Profile(profileData);
      await profile.save();
      profileCount++;
    }
    console.log(`✅ Created ${profileCount} profiles`);

    // Seed Courses and assign teachers
    console.log("📚 Seeding courses...");
    const teachers = users.filter((user) => user.role === "teacher");
    const students = users.filter((user) => user.role === "student");

    const courses = [];
    for (let i = 0; i < seedCourses.length; i++) {
      const courseData = {
        ...seedCourses[i],
        teacher: teachers[i % teachers.length]._id,
      };

      // Enroll some students
      const enrolledStudents = [];
      const numStudentsToEnroll = Math.min(
        students.length,
        Math.floor(Math.random() * 5) + 2
      );

      for (let j = 0; j < numStudentsToEnroll; j++) {
        enrolledStudents.push({
          student: students[j]._id,
          enrolledDate: new Date(),
          status: "active",
        });
      }
      courseData.enrolledStudents = enrolledStudents;

      const course = new Course(courseData);
      await course.save();
      courses.push(course);
    }
    console.log(`✅ Created ${courses.length} courses`);

    // Seed Results for enrolled students
    console.log("📊 Seeding results...");
    let resultCount = 0;

    for (const course of courses) {
      for (const enrollment of course.enrolledStudents) {
        const assessments = [
          {
            assessmentId: new mongoose.Types.ObjectId(),
            title: "Assignment 1",
            type: "assignment",
            obtainedMarks: Math.floor(Math.random() * 20) + 30, // 30-50
            maxMarks: 50,
            feedback: "Good work, keep it up!",
          },
          {
            assessmentId: new mongoose.Types.ObjectId(),
            title: "Midterm Exam",
            type: "exam",
            obtainedMarks: Math.floor(Math.random() * 30) + 60, // 60-90
            maxMarks: 100,
            feedback: "Excellent performance in the midterm examination.",
          },
          {
            assessmentId: new mongoose.Types.ObjectId(),
            title: "Final Project",
            type: "project",
            obtainedMarks: Math.floor(Math.random() * 25) + 35, // 35-60
            maxMarks: 75,
            feedback: "Creative approach to problem solving.",
          },
        ];

        const result = new Result({
          student: enrollment.student,
          course: course._id,
          assessments: assessments,
          semester: Math.floor(Math.random() * 2) + 1, // 1 or 2
          academicYear: "2024-2025",
          remarks: "Student shows good progress in the course.",
        });

        await result.save();
        resultCount++;
      }
    }
    console.log(`✅ Created ${resultCount} results`);

    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📋 Dummy Credentials:");
    console.log("👨‍💼 Admin: admin@college.edu / Admin123!");
    console.log("👩‍🏫 Teacher: john.smith@college.edu / Teacher123!");
    console.log("🎓 Student: alice.brown@student.college.edu / Student123!");
    console.log("\n📊 Seeding Summary:");
    console.log(`   Users: ${users.length}`);
    console.log(`   Profiles: ${profileCount}`);
    console.log(`   Courses: ${courses.length}`);
    console.log(`   Results: ${resultCount}`);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    await mongoose.connection.close();
    console.log("🔌 Database connection closed");
    process.exit(0);
  }
}

// Run seeding if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase, seedUsers, seedCourses };
